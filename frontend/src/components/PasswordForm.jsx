import { useState } from "react";
import api from "../api";

export default function PasswordForm() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async event => {
    event.preventDefault();
    setMessage(""); setError("");
    try {
      const { data } = await api.put("/auth/password", form);
      setMessage(data.message);
      setForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update password.");
    }
  };

  return (
    <form className="panel password-panel" onSubmit={submit}>
      <div className="panel-heading"><div><h3>Update password</h3><p>Keep your account secure with a strong password.</p></div></div>
      <label>Current password<input type="password" value={form.currentPassword} onChange={e => setForm({ ...form, currentPassword: e.target.value })} required /></label>
      <label>New password<input type="password" minLength="8" maxLength="16" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} required /></label>
      <small className="hint">8–16 characters, at least one uppercase letter and one special character.</small>
      <button className="button button-dark">Save new password</button>
      {message && <p className="success-text">{message}</p>}
      {error && <p className="error-text">{error}</p>}
    </form>
  );
}
