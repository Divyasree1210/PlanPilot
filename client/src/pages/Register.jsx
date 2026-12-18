import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../context/AuthContext.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" , phone: ""});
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
      await register(form.name, form.email, form.password,form.phone);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <aside className="auth-aside">
        <Link className="auth-brand" to="/register">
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
          <p className="auth-eyebrow">GET STARTED</p>
          <h1>Create your account</h1>
          <p className="auth-description">
            A few details and you’ll be ready to organize your tasks.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field" htmlFor="register-name">
              Name
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>

            <label className="auth-field" htmlFor="register-email">
              Email
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>
            <label className="auth-field" htmlFor="register-phone">
  Phone number (optional)
  <input
    id="register-phone"
    name="phone"
    type="tel"
    autoComplete="tel"
    placeholder="Your phone number"
    value={form.phone}
    onChange={handleChange}
  />
</label>

            <label className="auth-field" htmlFor="register-password">
              Password
              <input
    id="register-password"
    name="password"
    type="password"
    autoComplete="new-password"
    placeholder="Create a strong password"
    value={form.password}
    onChange={handleChange}
    minLength={8}
    pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}"
    title="Use at least 8 characters, including uppercase and lowercase letters, a number, and a special character."
    required
  />
  <small className="password-hint">
    At least 8 characters, with an uppercase letter, a lowercase letter, a
    number, and a special character.
  </small>
</label>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
          <p className="auth-privacy">Your account details stay private.</p>
        </div>
      </section>
    </main>
  );
}