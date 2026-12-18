import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../context/AuthContext.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <aside className="auth-aside">
        <Link className="auth-brand" to="/login">
          PlanPilot<span>.</span>
        </Link>

        <div className="auth-aside-copy">
          <p className="auth-eyebrow">A LITTLE MORE FOCUS</p>
          <h2>Make room for the work that matters.</h2>
          <p>Keep your daily tasks in one place and make steady progress at your own pace.</p>
        </div>

        <p className="auth-aside-footer">Plan your day. One step at a time.</p>
      </aside>

      <section className="auth-content">
        <div className="auth-card">
          <p className="auth-eyebrow">WELCOME BACK</p>
          <h1>Sign in to PlanPilot</h1>
          <p className="auth-description">
            Enter your account details to continue planning your day.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field" htmlFor="login-email">
              Email
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>

            <label className="auth-field" htmlFor="login-password">
              Password
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </label>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="auth-switch">
            New to PlanPilot? <Link to="/register">Create an account</Link>
          </p>
          <p className="auth-privacy">Your account details stay private.</p>
        </div>
      </section>
    </main>
  );
}