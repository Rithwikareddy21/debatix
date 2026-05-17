import { Routes, Route, Link, useNavigate } from "react-router-dom";
import {
  SignedIn,
  SignedOut,
  RedirectToSignIn
} from "@clerk/clerk-react";

// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import DebateSetup from "./pages/DebateSetup";
import Debate from "./pages/Debate";
import Report from "./pages/Report";
import History from "./pages/History";
import Statistics from "./pages/Statistics";
import Profile from "./pages/Profile";

// --- PROFESSIONAL LANDING PAGE ---
function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing-wrapper">
      <nav className="nav-container">
        <div className="nav-logo">🎙️ DEBATIX</div>
        <div className="nav-auth-group">
          <SignedOut>
            <Link to="/login" className="login-link-btn">Login</Link>
            <Link to="/signup" className="signup-link-btn">Get Started</Link>
          </SignedOut>
          <SignedIn>
            <Link to="/dashboard" className="signup-link-btn">Go to Dashboard</Link>
          </SignedIn>
        </div>
      </nav>

      <header className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">✨ The Future of Debate Practice</div>
          <h1>Master the Art of <span>Debating</span></h1>
          <p>
            The world's first AI-powered platform for competitive argumentation. 
            Improve your logic, tone, and confidence with real-time feedback.
          </p>
          <div className="hero-actions">
            <button className="btn-primary-lg" onClick={() => navigate("/signup")}>
              Get Started Free →
            </button>
            <button className="btn-secondary-lg">Watch Demo</button>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="mockup-container">
             <div className="mockup-header">
                <span className="dot"></span> Topic: Climate Change Policy
             </div>
             <div className="mockup-chat">
                <div className="m-bubble ai">The economy must remain the priority...</div>
                <div className="m-bubble user">But sustainable growth is the only way...</div>
             </div>
             <div className="mockup-stats">
                <div className="m-stat"><span>Confidence</span> 92%</div>
                <div className="m-stat"><span>Logic</span> 88%</div>
             </div>
          </div>
        </div>
      </header>

      <section className="features-section">
        <div className="section-intro">
           <h2>Everything you need to <span>Excel</span></h2>
           <p>Comprehensive tools designed to transform you into a confident speaker.</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="f-icon">🧠</div>
            <h3>AI Debate Partner</h3>
            <p>Debate against a logic-driven AI that challenges every point you make.</p>
          </div>
          <div className="feature-card">
            <div className="f-icon">🎤</div>
            <h3>Voice Analysis</h3>
            <p>Our custom ML model analyzes your tone to detect emotional confidence.</p>
          </div>
          <div className="feature-card">
            <div className="f-icon">📊</div>
            <h3>Deep Analytics</h3>
            <p>Receive line-by-line corrections on your grammar and logic.</p>
          </div>
          <div className="feature-card">
            <div className="f-icon">🏆</div>
            <h3>Track Growth</h3>
            <p>Earn badges and watch your career score rise as you improve.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

// --- ✅ PROTECTED ROUTE COMPONENT (FIXED) ---
function ProtectedRoute({ children }) {
  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  );
}

// --- MAIN APP ROUTING ---
function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/debate-setup"
        element={
          <ProtectedRoute>
            <DebateSetup />
          </ProtectedRoute>
        }
      />

      <Route
        path="/debate"
        element={
          <ProtectedRoute>
            <Debate />
          </ProtectedRoute>
        }
      />

      <Route
        path="/report"
        element={
          <ProtectedRoute>
            <Report />
          </ProtectedRoute>
        }
      />

      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        }
      />

      <Route
        path="/statistics"
        element={
          <ProtectedRoute>
            <Statistics />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;