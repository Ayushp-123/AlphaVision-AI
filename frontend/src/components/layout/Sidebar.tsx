import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

const menuItems = [
  {
    icon: "⌂",
    label: "Overview",
    path: "/app",
  },
  {
    icon: "📈",
    label: "Stock Analysis",
    path: "/app/stocks",
  },
  {
    icon: "▥",
    label: "Markets",
    path: "/app/markets",
  },
  {
    icon: "☆",
    label: "Watchlist",
    path: "/app/watchlist",
  },
  {
    icon: "✦",
    label: "AI Insights",
    path: "/app/ai",
  },
];

function Sidebar() {
  const navigate = useNavigate();

  const {
    user,
    logout,
  } = useAuth();

  const email =
    user?.email ?? "User Account";

  const avatarLetter =
    email.charAt(0).toUpperCase() || "A";

  async function handleLogout() {
    try {
      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch (error) {
      console.error(
        "Logout failed:",
        error,
      );
    }
  }

  return (
    <aside className="app-sidebar">

      {/* Brand */}
      <div className="sidebar-brand">

        <div className="sidebar-logo">
          A
        </div>

        <div>
          <strong>
            AlphaVision
          </strong>

          <span>
            AI
          </span>
        </div>

      </div>

      {/* Main navigation */}
      <div className="sidebar-section">

        <p className="sidebar-label">
          WORKSPACE
        </p>

        <nav className="sidebar-nav">

          {menuItems.map(
            (item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={
                  item.path === "/app"
                }
                className={({ isActive }) =>
                  isActive
                    ? "sidebar-item active"
                    : "sidebar-item"
                }
              >
                <span className="sidebar-icon">
                  {item.icon}
                </span>

                <span>
                  {item.label}
                </span>
              </NavLink>
            ),
          )}

        </nav>

      </div>

      {/* Bottom area */}
      <div className="sidebar-bottom">

        {/* Settings */}
        <NavLink
          to="/app/settings"
          className={({ isActive }) =>
            isActive
              ? "sidebar-item active"
              : "sidebar-item"
          }
        >
          <span className="sidebar-icon">
            ⚙
          </span>

          <span>
            Settings
          </span>
        </NavLink>

        {/* User */}
        <div className="sidebar-user">

          <div className="user-avatar">
            {avatarLetter}
          </div>

          <div className="user-info">
            <strong title={email}>
              {email}
            </strong>

            <span>
              Free Plan
            </span>
          </div>

          <button
            type="button"
            className="user-menu"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
          >
            ↪
          </button>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;