import { useEffect, useState } from "react";
import api from "../api";

const blank = { name: "", email: "", address: "", password: "", role: "USER" };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [form, setForm] = useState(blank);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => api.get("/admin/users", { params: { search, role, sortBy, order } }).then(({ data }) => setUsers(data.users));
  useEffect(() => { load().catch(() => setError("Unable to load users.")); }, [search, role, sortBy, order]);

  const create = async event => {
    event.preventDefault(); setMessage(""); setError("");
    try {
      const { data } = await api.post("/admin/users", form);
      setMessage(data.message); setForm(blank); load();
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(errors?.map(item => item.message).join(" ") || err.response?.data?.message || "Could not create user.");
    }
  };

  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">DIRECTORY</span><h1>User management</h1><p>Create accounts and review platform users.</p></div><span className="count-chip">{users.length} users shown</span></div>
      <div className="panel">
        <div className="panel-heading"><div><h3>Create a user</h3><p>Admin, customer or store-owner account.</p></div></div>
        <form className="form-grid" onSubmit={create}>
          <label>Full name<input minLength="20" maxLength="60" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Email<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Address<input maxLength="400" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></label>
          <label>Password<input type="password" minLength="8" maxLength="16" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></label>
          <label>Role<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option value="USER">Normal User</option><option value="OWNER">Store Owner</option><option value="ADMIN">Administrator</option></select></label>
          <div className="form-action"><button className="button button-dark">Create user</button></div>
        </form>
        {message && <p className="success-text">{message}</p>}{error && <p className="error-text">{error}</p>}
      </div>
      <div className="panel table-panel">
        <div className="panel-heading"><div><h3>All users</h3><p>Search and sort by user information.</p></div></div>
        <div className="toolbar"><input placeholder="Search name, email or address..." value={search} onChange={e => setSearch(e.target.value)} /><select value={role} onChange={e => setRole(e.target.value)}><option value="">All roles</option><option value="ADMIN">Admin</option><option value="USER">Normal user</option><option value="OWNER">Store owner</option></select><select value={sortBy} onChange={e => setSortBy(e.target.value)}><option value="name">Sort: Name</option><option value="email">Sort: Email</option><option value="address">Sort: Address</option><option value="role">Sort: Role</option></select><button className="button button-light" onClick={() => setOrder(order === "asc" ? "desc" : "asc")}>{order === "asc" ? "↑ Ascending" : "↓ Descending"}</button></div>
        <div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Role</th><th>Store rating</th></tr></thead><tbody>
          {users.map(user => <tr key={user.id}><td className="primary-cell">{user.name}</td><td>{user.email}</td><td>{user.address}</td><td><span className={`role-pill ${user.role.toLowerCase()}`}>{user.role}</span></td><td>{user.role === "OWNER" ? `${user.storeRating} / 5` : "—"}</td></tr>)}
          {!users.length && <tr><td colSpan="5" className="empty-cell">No users match your search.</td></tr>}
        </tbody></table></div>
      </div>
    </>
  );
}
