import { Link, useLocation } from "react-router-dom";
import { useUser, SignedIn, UserButton } from "@clerk/clerk-react";

function Sidebar() {
  const { user } = useUser();
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: "📊" },
    { name: "Debate", path: "/debate-setup", icon: "🎙️" },
    { name: "History", path: "/history", icon: "🕒" },
    { name: "Statistics", path: "/statistics", icon: "📈" },
    { name: "Profile", path: "/profile", icon: "👤" },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <span className="logo-icon">🎙️</span>
        <span className="logo-text">DEBATIX</span>
      </div>
      
      <div className="sidebar-user-card">
        <p>Welcome back,</p>
        <h4>{user?.firstName} 👋</h4>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <Link 
            key={item.path} 
            to={item.path} 
            className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <SignedIn>
          <div className="clerk-user-wrapper">
            <UserButton afterSignOutUrl="/" showName={true} />
          </div>
        </SignedIn>
      </div>
    </div>
  );
}

export default Sidebar;