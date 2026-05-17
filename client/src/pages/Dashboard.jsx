import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import { useDebate } from "../context/DebateContext";
import { useMemo } from "react";

function Dashboard() {
  const navigate = useNavigate();
  const { debateHistory } = useDebate();

  const totalDebates = debateHistory.length;
  
  const averageScore = useMemo(() => {
    if (totalDebates === 0) return 0;
    const sum = debateHistory.reduce((acc, item) => acc + (item.finalScore || 0), 0);
    return Math.round(sum / totalDebates);
  }, [debateHistory]);

  const totalArguments = useMemo(() => {
    return debateHistory.reduce((acc, item) => acc + (item.results?.length || 0), 0);
  }, [debateHistory]);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content dashboard-view">
        
        {/* HEADER SECTION */}
        <header className="dash-header">
          <div>
            <h1>Welcome back, Debater! 🚀</h1>
            <p>You've completed {totalDebates} debates so far. Keep sharpening your logic!</p>
          </div>
          <button className="primary-dash-btn" onClick={() => navigate("/debate-setup")}>
            + Start New Debate
          </button>
        </header>

        {/* STATS GRID - REDESIGNED */}
        <div className="dash-stats-grid">
          <div className="dash-stat-card blue">
            <div className="stat-icon">🎙️</div>
            <div className="stat-info">
              <p>Total Debates</p>
              <h2>{totalDebates}</h2>
            </div>
          </div>
          
          <div className="dash-stat-card purple">
            <div className="stat-icon">📈</div>
            <div className="stat-info">
              <p>Average Score</p>
              <h2>{averageScore}%</h2>
            </div>
          </div>

          <div className="dash-stat-card green">
            <div className="stat-icon">💬</div>
            <div className="stat-info">
              <p>Total Arguments</p>
              <h2>{totalArguments}</h2>
            </div>
          </div>

          <div className="dash-stat-card orange">
            <div className="stat-icon">🏆</div>
            <div className="stat-info">
              <p>Best Score</p>
              <h2>{totalDebates > 0 ? Math.max(...debateHistory.map(d => d.finalScore)) : 0}%</h2>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="dash-main-layout">
          
          {/* RECENT ACTIVITY */}
          <div className="card dash-recent-card">
            <div className="card-header-flex">
              <h3>Recent Activity</h3>
              <button className="text-link-btn" onClick={() => navigate("/history")}>View All</button>
            </div>
            
            <div className="activity-list">
              {debateHistory.length === 0 ? (
                <p className="empty-msg">No debates yet. Time to start your first one!</p>
              ) : (
                debateHistory.slice(0, 4).map((item) => (
                  <div key={item._id} className="activity-row">
                    <div className="activity-main">
                      <div className="topic-indicator"></div>
                      <h4>{item.topic}</h4>
                    </div>
                    <div className="activity-meta">
                      <span className="date-tag">{new Date(item.createdAt).toLocaleDateString()}</span>
<span className={`score-tag ${
  item.finalScore >= 80 ? 'high' : 
  item.finalScore >= 50 ? 'mid' : 'low'
}`}>
  {item.finalScore}%
</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* QUICK HELP / TIPS CARD */}
          <div className="dash-side-column">
            <div className="card tip-card">
               <span className="tip-badge">Pro Tip</span>
               <h4>Improve your Score</h4>
               <p>The AI rewards logical transitions like "Furthermore" and "Conversely". Try using them in your next session!</p>
            </div>
            
            <div className="card goal-card">
               <h3>Weekly Goal</h3>
               <div className="progress-container">
                  <div className="progress-text">
                    <span>{debateHistory.filter(d => {
                      const dDate = new Date(d.createdAt);
                      const now = new Date();
                      return dDate > new Date(now.setDate(now.getDate() - 7));
                    }).length} / 5</span>
                    <span>debates this week</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${(debateHistory.length / 5) * 100}%` }}></div>
                  </div>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Dashboard;