import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const navigate = useNavigate();
  const { login, resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setInfoMessage("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      await login(trimmedEmail, password);
      navigate("/app");
    } catch (err: unknown) {
      console.error("Login error:", err);
      const firebaseError = err as { code?: string };
      switch (firebaseError.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
          setError("Incorrect email or password.");
          break;
        case "auth/user-not-found":
          setError("No account exists with this email address.");
          break;
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;
        case "auth/too-many-requests":
          setError("Too many login attempts. Please try again later.");
          break;
        default:
          setError("Unable to sign in. Please verify your credentials and try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setInfoMessage("");
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address above to request a password reset.");
      return;
    }

    try {
      setLoading(true);
      await resetPassword(trimmedEmail);
      setInfoMessage(`Password reset link sent to ${trimmedEmail}. Please check your inbox.`);
    } catch (err: unknown) {
      console.error("Reset password error:", err);
      setError("Unable to send password reset email. Please ensure the email address is valid.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-back">
          ← Back to AlphaVision
        </Link>

        <div className="auth-brand">
          <div className="auth-logo">A</div>
          <div>
            <h1>AlphaVision</h1>
            <span>AI</span>
          </div>
        </div>

        <div className="auth-heading">
          <span>WELCOME BACK</span>
          <h2>Sign in to AlphaVision.</h2>
          <p>Continue to your Indian market intelligence workspace.</p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {infoMessage && <div className="auth-success" style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "12px", borderRadius: "8px", fontSize: "14px", marginBottom: "16px" }}>{infoMessage}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
              required
            />
          </div>

          <div className="auth-field">
            <div className="auth-label-row">
              <label htmlFor="login-password">Password</label>
              <button
                type="button"
                className="auth-link-button"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                Forgot password?
              </button>
            </div>

            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;