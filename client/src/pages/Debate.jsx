import Sidebar from "../components/Sidebar";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDebate } from "../context/DebateContext";

function Debate() {
  const navigate = useNavigate();
  const { topic, messages, addMessage, endDebate, isDebateActive } = useDebate();

  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [tutorInput, setTutorInput] = useState("");
  const [tutorMessages, setTutorMessages] = useState([
    { sender: "ai", text: "I'm your AI Assistant. Need help with a definition or a counter-point?" }
  ]);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const tempAudioRef = useRef(null);
  
  const chatEndRef = useRef(null);
  const tutorEndRef = useRef(null);

  const scrollToBottom = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => { scrollToBottom(chatEndRef); }, [messages, isAiTyping]);
  useEffect(() => { scrollToBottom(tutorEndRef); }, [tutorMessages]);

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInputText(transcript);
    };
     recognition.onerror = (event) => {
      console.error("Speech Recognition Error:", event.error);
    };
    
    recognitionRef.current = recognition;
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      mediaRecorder.start();
      recognitionRef.current?.start();
      setIsRecording(true);
    } catch (err) { console.error(err); }
  };

  const stopRecording = () => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current) return resolve(null);
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        tempAudioRef.current = audioBlob;
        resolve(audioBlob);
      };
      mediaRecorderRef.current.stop();
      recognitionRef.current?.stop();
      setIsRecording(false);
    });
  };

 const handleMic = async () => {
    if (!isRecording) {
      await startRecording();
    } else {
      // ✅ We await the stopRecording to ensure the Blob is created
      const blob = await stopRecording();
      console.log("🎤 Mic stopped, Blob size:", blob?.size);
    }
  };

 const handleSend = async () => {
    if (!inputText.trim()) return;

    // ✅ If the user hits send while recording, stop and wait for audio
    if (isRecording) {
      await stopRecording();
    }

    const currentText = inputText;
    const currentAudio = tempAudioRef.current; // Get the blob saved by stopRecording

    console.log("📤 Sending message with audio:", !!currentAudio);

    addMessage({ 
      sender: "user", 
      text: currentText, 
      audioBlob: currentAudio || null 
    });

    // Reset for next turn
    setInputText("");
    tempAudioRef.current = null; 
    setIsAiTyping(true);

    try {
      const res = await fetch("http://localhost:5000/api/debates/ai-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, message: currentText })
      });
      const data = await res.json();
      setIsAiTyping(false);
      addMessage({ sender: "ai", text: data.reply || "I disagree." });
      speak(data.reply);
    } catch (err) {
      setIsAiTyping(false);
      console.error(err);
    }
  };

  const handleTutorSearch = async () => {
    if (!tutorInput.trim()) return;
    const query = tutorInput;
    setTutorMessages(prev => [...prev, { sender: "user", text: query }]);
    setTutorInput("");
    try {
      const res = await fetch("http://localhost:5000/api/debates/tutor-help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, query })
      });
      const data = await res.json();
      setTutorMessages(prev => [...prev, { sender: "ai", text: data.reply }]);
    } catch (err) { console.error(err); }
  };

 const handleEndDebate = async () => {
    setIsAnalyzing(true); 

    // ✅ Ensure recorder is off
    if (isRecording) {
      await stopRecording();
    }

    console.log("🏁 Finalizing debate... Sending all messages to analysis.");
    
    const result = await endDebate(); // This calls the context function
    if (result) {
      navigate("/report");
    } else {
      setIsAnalyzing(false); 
      alert("Report generation failed. Please try again.");
    }
  };

  return (
    <div className="app-layout">
      {isAnalyzing && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <h2>Generating Analysis...</h2>
          <p>Evaluating voice confidence and argument quality.</p>
        </div>
      )}

      <Sidebar />

      <div className="main-content debate-view">
        <div className="debate-container-grid">
          
          {/* MAIN CHAT AREA */}
          <div className="chat-interface card">
            <div className="chat-header-pro">
              <span className="live-indicator">● LIVE DEBATE</span>
              <h1>{topic || "Select a Topic"}</h1>
            </div>

            <div className="messages-container">
              {messages.map((msg, i) => (
                <div key={i} className={`bubble-wrapper ${msg.sender}`}>
                  <div className="bubble-label">{msg.sender === 'ai' ? 'Opponent' : 'You'}</div>
                  <div className="bubble-content">
                    {msg.text}
                  </div>
                </div>
              ))}
              {isAiTyping && (
                <div className="bubble-wrapper ai">
                   <div className="bubble-content typing">AI is formulating a counter-argument...</div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-footer-input">
              <button 
                className={`mic-btn-circle ${isRecording ? 'is-recording' : ''}`} 
                onClick={handleMic}
                title={isRecording ? "Stop Recording" : "Start Speaking"}
              >
                {isRecording ? "⏹" : "🎤"}
              </button>
              <textarea 
                value={inputText} 
                onChange={(e) => setInputText(e.target.value)} 
                placeholder="Populate your argument via voice or typing..."
                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              />
              <div className="action-buttons">
                <button className="btn-send" onClick={handleSend} disabled={!inputText.trim()}>Send</button>
                <button className="btn-finish" onClick={handleEndDebate}>End Debate</button>
              </div>
            </div>
          </div>
{/* SIDEBAR ASSISTANT */}
<div className="assistant-panel card">
  <div className="assistant-header">
    <div className="asst-title-group">
      <span className="asst-icon">💡</span>
      <div>
        <h4>AI Assistant</h4>
        <span className="status-tag"><span className="dot"></span> Online</span>
      </div>
    </div>
  </div>

  <div className="assistant-messages">
    {tutorMessages.map((msg, i) => (
      <div key={i} className={`asst-bubble-wrapper ${msg.sender}`}>
        <div className="asst-bubble">
          {msg.text}
        </div>
      </div>
    ))}
    <div ref={tutorEndRef} />
  </div>

  <div className="assistant-footer">
    <div className="asst-input-container">
      <input 
        value={tutorInput} 
        onChange={(e) => setTutorInput(e.target.value)} 
        placeholder="Ask for a hint..." 
        onKeyPress={(e) => e.key === 'Enter' && handleTutorSearch()} 
      />
      <button className="asst-send-btn" onClick={handleTutorSearch} title="Send Query">
        <span className="btn-arrow">→</span>
      </button>
    </div>
  </div>
</div>

        </div>
      </div>
    </div>
  );
}

export default Debate;