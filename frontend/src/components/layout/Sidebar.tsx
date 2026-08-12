type SidebarProps = {
  activeItem?: string;
};

const menuItems = [
  {
    icon: "⌂",
    label: "Overview",
  },
  {
    icon: "▥",
    label: "Markets",
  },
  {
    icon: "☆",
    label: "Watchlist",
  },
  {
    icon: "✦",
    label: "AI Insights",
  },
];

function Sidebar({
  activeItem = "Overview",
}: SidebarProps) {
  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          A
        </div>

        <div>
          <strong>AlphaVision</strong>
          <span>AI</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">
          WORKSPACE
        </p>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.label}
              className={
                activeItem === item.label
                  ? "sidebar-item active"
                  : "sidebar-item"
              }
              type="button"
            >
              <span className="sidebar-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button
          className="sidebar-item"
          type="button"
        >
          <span className="sidebar-icon">
            ⚙
          </span>

          <span>Settings</span>
        </button>

        <div className="sidebar-user">
          <div className="user-avatar">
            A
          </div>

          <div className="user-info">
            <strong>User Account</strong>
            <span>Free Plan</span>
          </div>

          <span className="user-menu">
            ⋮
          </span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;