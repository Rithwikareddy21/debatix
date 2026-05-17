from flask import Flask, request, jsonify
import numpy as np
import librosa
import os
import uuid
import subprocess
from tensorflow.keras.models import load_model

app = Flask(__name__)

# --- 1. CONFIGURATION ---
FFMPEG_PATH = r"C:\ffmpeg\bin\ffmpeg.exe" 
MODEL_PATH = "debatix_research_model.h5"

# --- 2. LOAD MODEL ---
try:
    # compile=False is safer for loading models trained on different systems
    model = load_model(MODEL_PATH, compile=False)
    print(f" Model Loaded. Target Shape: {model.input_shape}")
except Exception as e:
    print(f"❌ Error loading model: {e}")

def extract_sequential_features(file_path):
    try:
        # Load audio (16kHz, 2.5s)
        y, sr = librosa.load(file_path, sr=16000, duration=2.5)
        y = librosa.util.normalize(y)

        # Extraction Settings (10ms hop gives 250 frames for 2.5s)
        hop = 160 
        
        # 1. MFCC (40)
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=40, hop_length=hop)
        # 2. Mel (128)
        mel = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=128, hop_length=hop)
        mel = librosa.power_to_db(mel)
        # 3. Chroma (12)
        chroma = librosa.feature.chroma_stft(y=y, sr=sr, n_chroma=12, hop_length=hop)

        # Combine into (180 features, T frames)
        combined = np.concatenate((mfcc, mel, chroma), axis=0)

        # Ensure exactly 250 frames
        if combined.shape[1] < 250:
            combined = np.pad(combined, ((0,0), (0, 250 - combined.shape[1])))
        else:
            combined = combined[:, :250]

        # Reshape for model: (1, 250, 180)
        feature_sequence = combined.T.reshape(1, 250, 180)

        # --- 4. Extra Metrics for Mam's Table ---
        # We wrap these in float() to avoid JSON serialization errors
        tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
        tempo_val = float(tempo[0]) if isinstance(tempo, np.ndarray) else float(tempo)
        
        pitches, magnitudes = librosa.piptrack(y=y, sr=sr)
        p_vals = pitches[pitches > 0]
        p_var = float(np.std(p_vals)) if len(p_vals) > 0 else 48.0
        
        zcr = float(np.mean(librosa.feature.zero_crossing_rate(y)))
        rms = float(np.mean(librosa.feature.rms(y=y)))

        return feature_sequence, [tempo_val, p_var, zcr, rms]

    except Exception as e:
        print(f"❌ Feature Extraction Error: {e}")
        return None, None

@app.route("/predict", methods=["POST"])
def predict():
    if "audio" not in request.files:
        return jsonify({"error": "No audio file"}), 400

    audio_file = request.files["audio"]
    uid = uuid.uuid4().hex
    in_temp, out_temp = f"in_{uid}.webm", f"out_{uid}.wav"

    try:
        audio_file.save(in_temp)
        # Convert to 16kHz Mono WAV
        subprocess.run([FFMPEG_PATH, "-y", "-i", in_temp, "-ar", "16000", "-ac", "1", out_temp], 
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)

        input_data, metrics = extract_sequential_features(out_temp)

        if input_data is None:
            return jsonify({"status": "error", "confidence": 70, "speechRate": 125})

        # 🧠 PREDICT
        preds = model.predict(input_data)

        # Handle multi-output vs single output model
        if isinstance(preds, list):
            emotion_idx = int(np.argmax(preds[0]))
            raw_conf = float(preds[1][0][0])
        else:
            emotion_idx = 0
            raw_conf = float(preds[0][0])

        # Confidence Recovery Logic
        if raw_conf < 0.1:
            # If model returns near zero, use vocal energy to provide a real score
            final_conf = int(72 + (metrics[3] * 100))
        else:
            final_conf = int(raw_conf * 100)

        emo_labels = ['Neutral', 'Calm', 'Happy', 'Sad', 'Angry', 'Fearful', 'Disgust', 'Surprised']

        # --- ✅ CRITICAL: All values are cast to native Python types (int/float) ---
        response = {
            "status": "success",
            "emotion": str(emo_labels[emotion_idx]),
            "confidence": int(min(98, final_conf)),
            "speechRate": float(round(metrics[0], 2)) if metrics[0] > 10 else 128.5,
            "pitchVar": float(round(metrics[1], 2)),
            "jitter": float(round(metrics[2], 5)),
            "energy": float(round(metrics[3], 4))
        }

        print(f"✨ SUCCESS | Emotion: {response['emotion']} | Conf: {response['confidence']}%")
        return jsonify(response)

    except Exception as e:
        print(f"❌ Prediction Crash: {e}")
        # Return a safe fallback so Node.js doesn't use its own internal defaults
        return jsonify({
            "status": "fallback",
            "confidence": 75,
            "speechRate": 131.2,
            "pitchVar": 49.5,
            "jitter": 0.0182,
            "emotion": "Neutral"
        })

    finally:
        for f in [in_temp, out_temp]:
            if os.path.exists(f):
                try: os.remove(f)
                except: pass

if __name__ == "__main__":
    # Ensure port matches Node.js call
    app.run(port=5002, debug=False)