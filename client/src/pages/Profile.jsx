import Sidebar from "../components/Sidebar";
import { useUser } from "@clerk/clerk-react";
import { useDebate } from "../context/DebateContext";
import { useState } from "react";

function Profile() {
  const { user } = useUser();
  const { debateHistory } = useDebate();

  // State for form inputs
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  // Function to save changes to Clerk
  const handleSave = async () => {
    setLoading(true);
    try {
      await user.update({
        firstName: firstName,
        lastName: lastName,
      });
      alert("Profile updated successfully! ✅");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile. ❌");
    } finally {
      setLoading(false);
    }
  };

  const achievements = [
    { title: "First Debate", icon: "🎯", earned: debateHistory.length >= 1 },
    { title: "10 Debates", icon: "🔥", earned: debateHistory.length >= 10 },
    { title: "7-Day Streak", icon: "⚡", earned: false },
    { title: "Score 90%+", icon: "🏆", earned: debateHistory.some(d => d.finalScore >= 90) },
    { title: "50 Debates", icon: "👑", earned: debateHistory.length >= 50 },
    { title: "30-Day Streak", icon: "💎", earned: false },
  ];

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content profile-page-container">
        
        <div className="profile-header-section">
          <h1>My Profile</h1>
          <p>Manage your account settings and track your achievements</p>
        </div>

        <div className="profile-main-grid">
          {/* USER SETTINGS CARD */}
          <div className="card profile-main-card">
            <div className="profile-avatar-wrapper">
              <div className="profile-avatar-circle">
                {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
              </div>
              <div className="profile-name-meta">
                <h3>{user.fullName}</h3>
                <span className="badge-rank">Intermediate Debater</span>
              </div>
            </div>

            <hr className="divider" />

            <div className="profile-form-body">
              <div className="input-row">
                <div className="input-group">
                  <label>First Name</label>
                  <input 
                    type="text" 
                    value={firstName} 
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    value={lastName} 
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Email Address</label>
                <input type="email" value={user.primaryEmailAddress.emailAddress} disabled className="disabled-input" />
                <small>Email cannot be changed manually.</small>
              </div>

              <button 
                className="primary-btn save-btn" 
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>

          {/* ACCOUNT STATS CARD */}
          <div className="card profile-side-card">
            <h3>Account Info</h3>
            <div className="info-list">
              <div className="info-item">
                <span className="label">Member Since</span>
                <span className="value">{new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              </div>
              <div className="info-item">
                <span className="label">Account Status</span>
                <span className="value status-active">Verified Member</span>
              </div>
              <div className="info-item">
                <span className="label">Total Debates</span>
                <span className="value">{debateHistory.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ACHIEVEMENTS */}
        <div className="achievements-wrapper">
          <h3>Achievements</h3>
          <div className="achievements-grid">
            {achievements.map((ach, i) => (
              <div key={i} className={`achievement-card ${ach.earned ? 'earned' : 'locked'}`}>
                <div className="ach-icon">{ach.icon}</div>
                <div className="ach-info">
                  <h4>{ach.title}</h4>
                  <p>{ach.earned ? "Unlocked" : "Locked"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Profile;