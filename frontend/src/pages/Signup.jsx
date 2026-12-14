import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async event => {
    event.preventDefault(); setError(""); setBusy(true);
    try { await signup(form); navigate("/dashboard"); }
    catch (err) {
      const errors = err.response?.data?.errors;
      setError(errors?.map(item => item.message).join(" ") || err.response?.data?.message || "Registration failed.");
    } finally { setBusy(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-brand"><span className="brand-mark">R</span> RateNest</div>
        <div className="visual-copy"><span className="eyebrow">YOUR VOICE MATTERS</span><h1>Every rating<br />makes the<br /><em>community better.</em></h1><p>Join a community that values honest feedback and better local experiences.</p></div>
        <div className="visual-footer">Discover. Rate. Make a difference.</div>
      </div>
      <div className="auth-form-wrap">
        <form className="auth-form signup-form" onSubmit={submit}>
          <span className="eyebrow">GET STARTED</span><h2>Create your account</h2><p className="muted">Join RateNest as a customer.</p>
          <label>Full name<input minLength="20" maxLength="60" placeholder="Your full name (20–60 characters)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email address<input type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Address<textarea maxLength="400" rows="2" placeholder="Your address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></label>
          <label>Password<input type="password" minLength="8" maxLength="16" placeholder="8–16 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></label>
          <small className="hint">Include at least one uppercase letter and one special character.</small>
          {error && <div className="alert-error">{error}</div>}
          <button className="button button-dark full" disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </form>
      </div>
    </div>
  );
}
