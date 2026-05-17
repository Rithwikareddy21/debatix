import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useDebate } from "../context/DebateContext";

function DebateSetup() {
  const navigate = useNavigate();
  const { startDebate } = useDebate();

  const [selectedTopic, setSelectedTopic] = useState("");
  const [personality, setPersonality] = useState("Balanced");
  const [focus, setFocus] = useState("Logic & Confidence");

  const handleStart = () => {
    if (!selectedTopic.trim()) {
      alert("Please select or enter a topic first.");
      return;
    }
    startDebate({ topic: selectedTopic, personality, focus });
    navigate("/debate");
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content setup-wrapper">
        <div className="setup-header">
          <h1>Configure Debate Arena</h1>
          <p>Set the stage for your AI-powered argumentation practice.</p>
        </div>

        <div className="setup-grid">
          
          {/* LEFT: TOPIC & TRENDING */}
          <div className="setup-card main-topic-card">
            <div className="section-title">
              <span className="step-num">01</span>
              <h3>Choose your Debate Topic</h3>
            </div>
            
            <div className="topic-input-box">
              <input
                type="text"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                placeholder="Enter a custom topic or select a trending one..."
              />
            </div>

            <div className="trending-grid">
              {[
                "Is AI a threat to humanity?",
                "Universal Basic Income benefits",
                "Remote work vs Office culture",
                "Regulation of Social Media",
                "Climate change accountability"
              ].map(t => (
                <div 
                  key={t} 
                  className={`topic-chip ${selectedTopic === t ? 'active' : ''}`}
                  onClick={() => setSelectedTopic(t)}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: AI BEHAVIOR & FOCUS */}
          <div className="setup-sidebar">
            <div className="setup-card">
              <div className="section-title">
                <span className="step-num">02</span>
                <h3>AI Personality</h3>
              </div>
              <div className="personality-grid">
                {[
                  { id: 'Balanced', icon: '⚖️' },
                  { id: 'Aggressive', icon: '🔥' },
                  { id: 'Socratic', icon: '🎓' }
                ].map(p => (
                  <div 
                    key={p.id} 
                    className={`p-item ${personality === p.id ? 'active' : ''}`}
                    onClick={() => setPersonality(p.id)}
                  >
                    <span className="icon">{p.icon}</span>
                    <span>{p.id}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="setup-card">
              <div className="section-title">
                <span className="step-num">03</span>
                <h3>Grading Focus</h3>
              </div>
              <p className="small-text">What should the AI prioritize during evaluation?</p>
              <select className="setup-select" value={focus} onChange={(e) => setFocus(e.target.value)}>
                <option>Logic & Argument Strength</option>
                <option>Voice Confidence & Tone</option>
                <option>Grammar & Vocabulary</option>
                <option>Balanced Evaluation</option>
              </select>
            </div>

            <button className="btn-launch-arena" onClick={handleStart}>
              Launch Debate Arena →
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default DebateSetup;