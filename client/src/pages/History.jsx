import Sidebar from "../components/Sidebar";
import { useDebate } from "../context/DebateContext";
import { useNavigate } from "react-router-dom";

function History() {
  const { debateHistory, setReport, deleteDebate } = useDebate(); 
  const navigate = useNavigate();

  const handleViewReport = (item) => {
    setReport(item);
    navigate("/report");
  };

  // Helper to color-code scores
  const getScoreClass = (score) => {
    if (score >= 80) return "score-high";
    if (score >= 50) return "score-mid";
    return "score-low";
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content history-page">
        <div className="history-header">
          <h1>Debate History</h1>
          <p>Review your past performances and track your growth.</p>
        </div>

        {debateHistory.length === 0 ? (
          <div className="card empty-history">
            <p>No debates found in your account. Start a new session to see it here!</p>
          </div>
        ) : (
          <div className="history-grid">
            {debateHistory.map((item) => (
              <div key={item._id} className="history-item-card">
                <div className="history-main-info">
                  <div className={`score-circle ${getScoreClass(item.finalScore)}`}>
                    {item.finalScore}%
                  </div>
                  <div className="topic-details">
                    <h3>{item.topic}</h3>
                    <div className="meta-info">
                      <span>📅 {new Date(item.createdAt).toLocaleDateString()}</span>
                      <span>⏰ {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>💬 {item.results?.length || 0} Arguments</span>
                    </div>
                  </div>
                </div>

                <div className="history-actions">
                  <button 
                    className="view-btn" 
                    onClick={() => handleViewReport(item)}
                  >
                    View Analysis
                  </button>
                  <button 
                    className="delete-icon-btn" 
                    onClick={() => deleteDebate(item._id)}
                    title="Delete Record"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default History;