import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function SettingsPage() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [message, setMessage] =
    useState("");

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

      setMessage(
        "Unable to log out. Please try again.",
      );
    }
  }

  return (
    <main className="app-page">

      <div className="page-header">

        <div>
          <span className="section-label">
            ACCOUNT
          </span>

          <h1>
            Settings
          </h1>

          <p>
            Manage your AlphaVision account
            and application preferences.
          </p>
        </div>

      </div>

      {/* Account */}
      <section className="settings-panel">

        <div className="settings-panel-header">

          <div>
            <span className="section-label">
              PROFILE
            </span>

            <h2>
              Account
            </h2>
          </div>

          <div className="settings-avatar">
            {(
              user?.email?.charAt(0) ??
              "A"
            ).toUpperCase()}
          </div>

        </div>

        <div className="settings-row">

          <div>
            <span>
              Email
            </span>

            <strong>
              {user?.email ??
                "Not available"}
            </strong>
          </div>

          <span className="settings-status">
            Verified account
          </span>

        </div>

        <div className="settings-row">

          <div>
            <span>
              Plan
            </span>

            <strong>
              Free Plan
            </strong>
          </div>

          <span className="settings-status">
            Active
          </span>

        </div>

      </section>

      {/* Preferences */}
      <section className="settings-panel">

        <div className="settings-panel-header">

          <div>
            <span className="section-label">
              PREFERENCES
            </span>

            <h2>
              Workspace
            </h2>
          </div>

        </div>

        <div className="settings-row">

          <div>
            <span>
              Theme
            </span>

            <strong>
              Light
            </strong>
          </div>

          <span className="settings-badge">
            Default
          </span>

        </div>

        <div className="settings-row">

          <div>
            <span>
              Market
            </span>

            <strong>
              Indian Market
            </strong>
          </div>

          <span className="settings-badge">
            NSE
          </span>

        </div>

        <div className="settings-row">

          <div>
            <span>
              Default currency
            </span>

            <strong>
              INR (₹)
            </strong>
          </div>

          <span className="settings-badge">
            India
          </span>

        </div>

      </section>

      {/* Security */}
      <section className="settings-panel">

        <div className="settings-panel-header">

          <div>
            <span className="section-label">
              SECURITY
            </span>

            <h2>
              Account Security
            </h2>
          </div>

        </div>

        <div className="settings-row">

          <div>
            <span>
              Authentication
            </span>

            <strong>
              Email & Password
            </strong>
          </div>

          <span className="settings-status">
            Firebase
          </span>

        </div>

      </section>

      {/* Logout */}
      <section className="settings-danger">

        <div>
          <span className="section-label">
            SESSION
          </span>

          <h2>
            Sign out
          </h2>

          <p>
            Sign out of your current
            AlphaVision account on this device.
          </p>
        </div>

        <button
          type="button"
          className="settings-logout"
          onClick={handleLogout}
        >
          Log out
        </button>

      </section>

      {message && (
        <div className="error-card">
          <strong>
            Something went wrong
          </strong>

          <p>
            {message}
          </p>
        </div>
      )}

    </main>
  );
}

export default SettingsPage;