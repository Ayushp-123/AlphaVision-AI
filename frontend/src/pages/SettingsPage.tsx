import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [message, setMessage] = useState("");

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setMessage("Unable to log out. Please try again.");
    }
  }

  return (
    <main className="app-page">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Account details and workspace preferences.</p>
        </div>
      </div>

      {/* Account Details */}
      <section className="settings-panel">
        <div className="panel-heading-row">
          <h2>Account Details</h2>
        </div>

        <div className="settings-row">
          <div>
            <span>Email</span>
            <strong>{user?.email ?? "Not available"}</strong>
          </div>
          <span className="status-pill positive">Verified</span>
        </div>

        <div className="settings-row">
          <div>
            <span>Plan</span>
            <strong>Research Tier</strong>
          </div>
          <span className="status-pill neutral">Active</span>
        </div>
      </section>

      {/* Workspace Preferences */}
      <section className="settings-panel">
        <div className="panel-heading-row">
          <h2>Preferences</h2>
        </div>

        <div className="settings-row">
          <div>
            <span>Theme</span>
            <strong>Light (Calm Minimal)</strong>
          </div>
          <span className="status-pill neutral">Active</span>
        </div>

        <div className="settings-row">
          <div>
            <span>Default Exchange</span>
            <strong>National Stock Exchange (NSE)</strong>
          </div>
          <span className="status-pill neutral">NSE</span>
        </div>

        <div className="settings-row">
          <div>
            <span>Currency</span>
            <strong>Indian Rupee (₹ INR)</strong>
          </div>
          <span className="status-pill neutral">INR</span>
        </div>
      </section>

      {/* Logout */}
      <section className="settings-panel">
        <div className="panel-heading-row">
          <div>
            <h2>Sign Out</h2>
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#6b7280" }}>
              End your active AlphaVision session on this browser.
            </p>
          </div>
          <button
            type="button"
            className="secondary-button-sm"
            style={{ color: "#dc2626", borderColor: "#fecaca" }}
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </section>

      {message && (
        <div className="error-card" style={{ marginTop: "16px" }}>
          <strong>Error</strong>
          <p>{message}</p>
        </div>
      )}
    </main>
  );
}

export default SettingsPage;