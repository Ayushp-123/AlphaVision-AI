import {
  useState,
  type FormEvent,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function SignupPage() {
  const navigate = useNavigate();

  const { signup } = useAuth();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError("");

    const trimmedEmail =
      email.trim();

    if (
      !trimmedEmail ||
      !password ||
      !confirmPassword
    ) {
      setError(
        "Please fill in all fields.",
      );

      return;
    }

    if (password.length < 6) {
      setError(
        "Password must contain at least 6 characters.",
      );

      return;
    }

    if (
      password !== confirmPassword
    ) {
      setError(
        "Passwords do not match.",
      );

      return;
    }

    try {
      setLoading(true);

      await signup(
        trimmedEmail,
        password,
      );

      navigate("/app");
    } catch (error: unknown) {
      console.error(
        "Signup error:",
        error,
      );

      const firebaseError =
        error as {
          code?: string;
        };

      switch (
        firebaseError.code
      ) {
        case "auth/email-already-in-use":
          setError(
            "An account already exists with this email.",
          );
          break;

        case "auth/invalid-email":
          setError(
            "Please enter a valid email address.",
          );
          break;

        case "auth/weak-password":
          setError(
            "Password is too weak. Use at least 6 characters.",
          );
          break;

        default:
          setError(
            "Unable to create your account. Please try again.",
          );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">

        <Link
          to="/"
          className="auth-back"
        >
          ← Back to AlphaVision
        </Link>

        <div className="auth-brand">

          <div className="auth-logo">
            A
          </div>

          <div>
            <h1>
              AlphaVision
            </h1>

            <span>
              AI
            </span>
          </div>

        </div>

        <div className="auth-heading">

          <span>
            GET STARTED
          </span>

          <h2>
            Create your
            <br />
            AlphaVision account.
          </h2>

          <p>
            Build your personal workspace for
            researching the Indian market.
          </p>

        </div>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          <div className="auth-field">

            <label htmlFor="signup-email">
              Email
            </label>

            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(
                  event.target.value,
                )
              }
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
            />

          </div>

          <div className="auth-field">

            <label htmlFor="signup-password">
              Password
            </label>

            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value,
                )
              }
              placeholder="Create a password"
              autoComplete="new-password"
              disabled={loading}
            />

          </div>

          <div className="auth-field">

            <label htmlFor="signup-confirm-password">
              Confirm password
            </label>

            <input
              id="signup-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(
                  event.target.value,
                )
              }
              placeholder="Re-enter your password"
              autoComplete="new-password"
              disabled={loading}
            />

          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Creating account..."
              : "Create account"}
          </button>

        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <p className="auth-switch">

          Already have an account?{" "}

          <Link to="/login">
            Sign in
          </Link>

        </p>

      </section>
    </main>
  );
}

export default SignupPage;