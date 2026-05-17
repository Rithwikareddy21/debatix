import Sidebar from "../components/Sidebar";
import { useDebate } from "../context/DebateContext";
import { useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Radar, PieChart, Pie, Cell, AreaChart, Area
} from "recharts";

function Statistics() {
  const { debateHistory } = useDebate();

  const COLORS = ["#2563eb", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

  // --- DATA PROCESSING ---
  const stats = useMemo(() => {
    if (!debateHistory.length) return null;

    const getAvg = (results, key) => {
      if (!results || results.length === 0) return 0;
      return results.reduce((acc, r) => acc + (r[key] || 0), 0) / results.length;
    };

    // 1. Progression Data (Area Chart)
    const progression = [...debateHistory].reverse().map((d, i) => ({
      name: `Debate ${i + 1}`,
      score: d.finalScore,
      arguments: d.results?.length || 0
    }));

    // 2. Skill Profile (Radar Chart - Average across all debates)
    const totalGrammar = debateHistory.reduce((acc, d) => acc + getAvg(d.results, "grammar"), 0) / debateHistory.length;
    const totalVocab = debateHistory.reduce((acc, d) => acc + getAvg(d.results, "vocabulary"), 0) / debateHistory.length;
    const totalRelevance = debateHistory.reduce((acc, d) => acc + getAvg(d.results, "relevance"), 0) / debateHistory.length;
    const totalConfidence = debateHistory.reduce((acc, d) => acc + getAvg(d.results, "confidence"), 0) / debateHistory.length;
    const totalLogic = debateHistory.reduce((acc, d) => acc + getAvg(d.results, "argument"), 0) / debateHistory.length;

    const skillProfile = [
      { subject: 'Grammar', A: totalGrammar, fullMark: 100 },
      { subject: 'Vocabulary', A: totalVocab, fullMark: 100 },
      { subject: 'Relevance', A: totalRelevance, fullMark: 100 },
      { subject: 'Confidence', A: totalConfidence, fullMark: 100 },
      { subject: 'Logic', A: totalLogic, fullMark: 100 },
    ];

    // 3. Confidence Distribution (Pie Chart)
    const dist = { High: 0, Medium: 0, Low: 0 };
    debateHistory.forEach(d => {
      const avgConf = getAvg(d.results, "confidence");
      if (avgConf > 75) dist.High++;
      else if (avgConf > 55) dist.Medium++;
      else dist.Low++;
    });

    const confidenceDist = [
      { name: 'High Confidence', value: dist.High },
      { name: 'Medium Confidence', value: dist.Medium },
      { name: 'Low Confidence', value: dist.Low },
    ];

    return { progression, skillProfile, confidenceDist, avgScore: Math.round(debateHistory.reduce((acc, d) => acc + d.finalScore, 0) / debateHistory.length) };
  }, [debateHistory]);

  if (debateHistory.length === 0) {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="main-content"><h1>Analytics</h1><p>No debates completed yet. Start your first debate to see insights!</p></div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content stats-page">
        <h1>Performance Analytics</h1>
        <p className="subtitle">Detailed breakdown of your debating skills</p>

        {/* TOP SUMMARY CARDS */}
        <div className="stats-grid" style={{ marginBottom: '30px' }}>
          <div className="stat-card">
            <h2>{stats.avgScore}%</h2>
            <p>Overall Career Score</p>
          </div>
          <div className="stat-card">
            <h2>{debateHistory.length}</h2>
            <p>Total Debates</p>
          </div>
          <div className="stat-card">
            <h2>{Math.max(...debateHistory.map(d => d.finalScore))}%</h2>
            <p>Best Performance</p>
          </div>
        </div>

        <div className="charts-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          
          {/* SKILL RADAR */}
          <div className="card chart-card">
            <h3>Skill Profile (Average)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={stats.skillProfile}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar name="Skills" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* CONFIDENCE PIE */}
          <div className="card chart-card">
            <h3>Confidence Consistency</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={stats.confidenceDist} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {stats.confidenceDist.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* PROGRESS AREA CHART */}
          <div className="card chart-card" style={{ gridColumn: 'span 2' }}>
            <h3>Score Progression & Volume</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={stats.progression}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#2563eb" fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* AI ANALYTIC REPORT */}
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <h3>🧠 AI Career Insight</h3>
            <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '10px', marginTop: '10px' }}>
              <p>Based on your last <b>{debateHistory.length}</b> debates:</p>
              <ul style={{ marginTop: '10px', lineHeight: '1.8' }}>
                <li>✅ <b>Strength:</b> Your highest average skill is <b>{stats.skillProfile.sort((a,b) => b.A - a.A)[0].subject}</b>.</li>
                <li>⚠️ <b>Focus Area:</b> Try to improve your <b>{stats.skillProfile.sort((a,b) => a.A - b.A)[0].subject}</b> score.</li>
                <li>📈 <b>Trend:</b> You are performing {stats.progression[stats.progression.length-1].score > stats.avgScore ? "above" : "at"} your average in your latest session.</li>
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Statistics;