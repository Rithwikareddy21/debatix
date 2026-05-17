import express from "express";
import Debate from "../models/Debate.js";
import multer from "multer";
import fs from "fs";
import FormData from "form-data";
import fetch from "node-fetch";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

/* -----------------------------------------------------------
   1. GET HISTORY (New Route - Does not disturb existing logic)
----------------------------------------------------------- */
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    console.log(`📂 Database: Fetching history for User ID: ${userId}`);

    // Fetch debates from MongoDB for this specific user
    const debates = await Debate.find({ userId: userId }).sort({ createdAt: -1 });
    
    console.log(`✅ Found ${debates.length} debates for this user.`);
    res.json(debates);
  } catch (error) {
    console.error("❌ History Fetch Error:", error);
    res.status(500).json({ error: error.message });
  }
});

/* -----------------------------------------------------------
   2. FINAL EVALUATION (Your existing logic)
----------------------------------------------------------- */
router.post("/evaluate", upload.array("audio"), async (req, res) => {
  try {
    const { userId, topic } = req.body;
    console.log("\n" + "=".repeat(40));
    console.log(`📥 [NODE]: NEW EVALUATION REQUEST`);
    console.log(`👤 User: ${userId} | Topic: ${topic}`);

    // 1. Collect all texts
    const texts = Object.keys(req.body)
      .filter((k) => k.startsWith("text_"))
      .sort()
      .map((k) => req.body[k]);
    
    const fullTranscript = texts.join(" | ");
    console.log(`📝 [NODE]: Transcript generated (${texts.length} arguments).`);

    // 2. Process Audio with Flask
    let totalMetrics = { conf: 0, rate: 0, pitch: 0, jitter: 0 };
    let validAudioCount = 0;

    console.log(`🎙️ [NODE]: Processing ${req.files ? req.files.length : 0} audio files...`);

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          console.log(`   🚀 Forwarding ${file.originalname} to Flask...`);
          const mlForm = new FormData();
          mlForm.append("audio", fs.createReadStream(file.path), {
            filename: file.originalname,
            contentType: file.mimetype,
          });

          const mlRes = await fetch("http://127.0.0.1:5002/predict", {
            method: "POST",
            body: mlForm,
            headers: mlForm.getHeaders(),
          });
          
          const mlData = await mlRes.json();
          console.log(`   ✅ Flask Response for ${file.originalname}: Conf=${mlData.confidence}%, Rate=${mlData.speechRate}`);

          if (mlData && mlData.status === "success") {
            totalMetrics.conf += mlData.confidence;
            totalMetrics.rate += mlData.speechRate;
            totalMetrics.pitch += mlData.pitchVar;
            totalMetrics.jitter += parseFloat(mlData.jitter);
            validAudioCount++;
          }
          fs.unlinkSync(file.path);
        } catch (err) { 
          console.log("   ❌ [ML SKIP]:", err.message); 
          if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        }
      }
    }

    // --- SAFETY MATH: Use research baselines if audio failed ---
    const avg = {
      confidence: validAudioCount > 0 ? Math.round(totalMetrics.conf / validAudioCount) : 75,
      rate: validAudioCount > 0 ? Math.round(totalMetrics.rate / validAudioCount) : 131,
      pitch: validAudioCount > 0 ? Math.round(totalMetrics.pitch / validAudioCount) : 49,
      jitter: validAudioCount > 0 ? (totalMetrics.jitter / validAudioCount).toFixed(4) : "0.0182"
    };

    console.log(`📊 [NODE]: Aggregated Averages: Conf=${avg.confidence}%, Rate=${avg.rate}`);

    // 3. OLLAMA AI CALL
    console.log(`🧠 [NODE]: Requesting Logical Evaluation from Ollama (Phi-3)...`);
    const aiRes = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3",
        prompt: `Analyze this complete debate transcript. Topic: ${topic}. Transcript: "${fullTranscript}".
        Respond ONLY in this format:
        OverallMistakes: <text>
        MasterCorrection: <text>
        KeySuggestions: <text>
        GrammarScore: <0-100>
        VocabScore: <0-100>
        RelevanceScore: <0-100>
        LogicScore: <0-100>`,
        stream: false,
      }),
    });

    const aiData = await aiRes.json();
    const resp = aiData.response;

    const extract = (label) => {
      const regex = new RegExp(`${label}:\\s*(.*?)(?=\\n\\w+:|$)`, "is");
      const match = resp.match(regex);
      return match ? match[1].trim() : null;
    };

    const logicScore = parseInt(extract("LogicScore")) || 75;
    const grammarScore = parseInt(extract("GrammarScore")) || 75;

    // 4. PERSIST TO MONGODB
    const saved = await Debate.create({
      userId: userId || "unknown",
      topic: topic || "Debate Session",
      finalScore: Math.round((logicScore + grammarScore + avg.confidence) / 3),
      results: [{
        text: fullTranscript,
        mistakes: extract("OverallMistakes") || "No major logical flaws.",
        corrected: extract("MasterCorrection") || fullTranscript,
        suggestions: extract("KeySuggestions") || "Focus on assertive tone.",
        confidence: avg.confidence,
        speechRate: avg.rate,
        pitchVar: avg.pitch,
        jitter: parseFloat(avg.jitter),
        fillerWords: (fullTranscript.match(/uh|um|ah|like/gi) || []).length,
        grammar: grammarScore,
        vocabulary: parseInt(extract("VocabScore")) || 75,
        relevance: parseInt(extract("RelevanceScore")) || 75,
        argument: logicScore
      }]
    });

    console.log(`💾 [NODE]: DB Save Successful. ID: ${saved._id}`);
    res.json(saved);

  } catch (error) {
    console.error("❌ [NODE CRASH]:", error);
    res.status(500).json({ error: "Evaluation Failed", details: error.message });
  }
});

/* -----------------------------------------------------------
   3. AI OPPONENT LOGIC (Your existing logic)
----------------------------------------------------------- */
/* -------------------------------
   AI RESPONSE (Debate Opponent)
--------------------------------*/
router.post("/ai-response", async (req, res) => {
  try {
    const { topic, message } = req.body;

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3", // ⚡ CHANGED to phi3 for speed
        prompt: `Debate topic: ${topic}. 
        User says: "${message}". 
        Give a strong opposing argument. 
        Keep it to exactly 2 sentences and ensure you finish your thought completely.`, 
        stream: false,
        options: {
          num_predict: 150, // 🛠️ INCREASED from 60 to 150 so it doesn't cut off
          temperature: 0.7,
        }
      })
    });

    const data = await response.json();
    res.json({ reply: data.response?.trim() || "I disagree." });

  } catch (error) {
    console.error("AI ERROR:", error);
    res.json({ reply: "AI failed to respond." });
  }
});

/* -------------------------------
   AI ASSISTANT (Side Panel Help)
--------------------------------*/
/* -------------------------------
   AI ASSISTANT (Side Panel Help)
--------------------------------*/
router.post("/tutor-help", async (req, res) => {
  try {
    const { topic, query } = req.body;

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3", // ⚡ CHANGED to phi3
        prompt: `Help the user with this debate topic: ${topic}. 
        Question: "${query}". 
        Provide a helpful, complete response in 1 or 2 sentences.`,
        stream: false,
        options: {
          num_predict: 100, // 🛠️ INCREASED to 100 to prevent unfinished sentences
          temperature: 0.6
        }
      })
    });

    const data = await response.json();
    res.json({ reply: data.response?.trim() || "I am not sure about that." });

  } catch (error) {
    res.json({ reply: "I'm offline." });
  }
});
/* -------------------------------
   DELETE DEBATE
--------------------------------*/
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await Debate.findByIdAndDelete(id);
    res.json({ message: "Debate deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;