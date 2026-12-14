import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async event => {
    event.preventDefault(); setError(""); setBusy(true);
    try { await login(form); navigate("/dashboard"); }
    catch (err) { setError(err.response?.data?.message || "Login failed. Please try again."); }
    finally { setBusy(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-brand"><span className="brand-mark">R</span> RateNest</div>
        <div className="visual-copy"><span className="eyebrow">THE COMMUNITY SCORE</span><h1>Good choices<br />start with<br /><em>real reviews.</em></h1><p>Discover trusted local stores and share the experiences that help everyone shop smarter.</p></div>
        <div className="visual-footer">A better way to find your next favorite store.</div>
      </div>
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <span className="eyebrow">WELCOME BACK</span><h2>Sign in to RateNest</h2><p className="muted">Use your account credentials to continue.</p>
          <label>Email address<input type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></label>
          {error && <div className="alert-error">{error}</div>}
          <button className="button button-dark full" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
          <p className="auth-switch">New to RateNest? <Link to="/signup">Create an account</Link></p>
        </form>
      </div>
    </div>
  );
}
