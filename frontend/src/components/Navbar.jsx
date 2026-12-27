
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  Users,
  Menu,
  X
} from "lucide-react";

import useAuth from "../hooks/useAuth";

function Navbar() {
  const navigate = useNavigate();

  const { user, isAuthenticated } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { name: "Home", path: "/" },
    { name: "Live Scores", path: "/live-scores" },
    { name: "Schedule", path: "/schedule" },
    { name: "Results", path: "/results" },
    { name: "Teams", path: "/teams" }
  ];

  return (
    <header className="topbar">
      <NavLink
        to="/"
        className="brand"
        onClick={() => setMenuOpen(false)}
      >
        <span className="brand-icon">
          <Activity size={23} />
        </span>

        <span>
          <strong>
            KRiK<span>BUZZ</span>
          </strong>
          <small>LIVE CRICKET CENTRE</small>
        </span>
      </NavLink>

      <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`}>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            className={({ isActive }) =>
              isActive ? "nav-active" : ""
            }
            onClick={() => setMenuOpen(false)}
          >
            {link.name}
          </NavLink>
        ))}
      </nav>

      <div className="header-actions">
        <button
          className="icon-btn"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>

        {isAuthenticated ? (
          <button
            className="login-btn"
            onClick={() => {
              setMenuOpen(false);
              navigate("/profile");
            }}
          >
            <Users size={16} />
            {user?.name || "My Account"}
          </button>
        ) : (
          <button
            className="login-btn"
            onClick={() => {
              setMenuOpen(false);
              navigate("/login");
            }}
          >
            <Users size={16} />
            Sign In
          </button>
        )}

        <button
          className="mobile-menu icon-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export default Navbar;
