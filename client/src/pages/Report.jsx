import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import { useDebate } from "../context/DebateContext";

function Report() {
  const navigate = useNavigate();
  const { report, resetDebate } = useDebate();

  if (!report) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p>Finalizing Analysis...</p>
    </div>
  );

  const data = report.results[0]; 

  // 1. Performance Scores (Logic, Grammar, etc.)
  const scoreItems = [
    { label: "Logic", val: data.argument, icon: "🧠", color: "#7209b7" },
    { label: "Confidence", val: data.confidence, icon: "🎤", color: "#4361ee" },
    { label: "Grammar", val: data.grammar, icon: "📝", color: "#4cc9f0" },
    { label: "Relevance", val: data.relevance, icon: "🎯", color: "#f72585" },
  ];

  // 2. Scientific Metrics (The "Mam's Table" Data)
  const researchMetrics = [
    { label: "Speech Rate", val: data.speechRate, unit: " WPM", icon: "⚡" },
    { label: "Pitch Variation", val: data.pitchVar, unit: " Hz", icon: "📈" },
    { label: "Vocal Jitter", val: data.jitter, unit: "", icon: "〰️" },
    { label: "Filler Words", val: data.fillerWords, unit: "", icon: "🚫" },
  ];

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content report-page">
        
        {/* HEADER */}
        <div className="report-header">
          <div className="report-title-area">
            <span className="report-badge">SESSION COMPLETE</span>
            <h1>Performance Analysis</h1>
            <p>Topic: <strong>{report.topic}</strong></p>
          </div>
        </div>

        {/* TOP SECTION: BIG GRADE + CATEGORY BARS */}
        <div className="report-summary-grid">
          <div className="card score-main-card">
            <div className="score-circle-container">
              <span className="score-label">OVERALL GRADE</span>
              <div className="big-score">{report.finalScore}</div>
              <div className="score-scale">out of 100</div>
            </div>
          </div>

          <div className="category-scores">
            {scoreItems.map((item) => (
              <div className="card mini-score-card" key={item.label}>
                <div className="mini-card-top">
                  <span className="mini-icon">{item.icon}</span>
                  <div className="mini-text">
                     <p>{item.label}</p>
                     <h3>{item.val}%</h3>
                  </div>
                </div>
                <div className="mini-progress-bg">
                   <div 
                     className="mini-progress-fill" 
                     style={{ width: `${item.val}%`, background: item.color }}
                   ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ✅ NEW: ACOUSTIC ANALYTICS (RESEARCH METRICS) */}
        <div className="research-section-header">
           <h3>📊 Acoustic Research Metrics</h3>
           <p>Objective numerical analysis extracted from voice signal processing.</p>
        </div>
        <div className="research-grid">
          {researchMetrics.map((m) => (
            <div className="card research-card" key={m.label}>
              <div className="res-icon-box">{m.icon}</div>
              <div className="res-data">
                <span className="res-label">{m.label}</span>
                <span className="res-value">{m.val}{m.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* QUALITATIVE FEEDBACK */}
        <div className="card feedback-master-card">
          <div className="feedback-section">
            <h3 className="red-title"><span>❌</span> Areas for Improvement</h3>
            <div className="feedback-text-box">{data.mistakes}</div>
          </div>
          
          <div className="feedback-section">
            <h3 className="green-title"><span>✅</span> Perfected Summary</h3>
            <div className="corrected-box">
              <p>"{data.corrected}"</p>
            </div>
          </div>

          <div className="feedback-section">
            <h3 className="blue-title"><span>💡</span> Coach's Suggestions</h3>
            <div className="feedback-text-box">{data.suggestions}</div>
          </div>
        </div>

        <div className="report-footer">
          <button className="primary-dash-btn" onClick={() => { resetDebate(); navigate("/dashboard"); }}>
            ← Back to Dashboard
          </button>
        </div>

      </div>
    </div>
  );
}

export default Report;