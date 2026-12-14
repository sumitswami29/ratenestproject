import { useEffect, useState } from "react";
import api from "../api";

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [form, setForm] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadStores = () => api.get("/admin/stores", { params: { search, sortBy, order } }).then(({ data }) => setStores(data.stores));
  useEffect(() => {
    loadStores().catch(() => setError("Unable to load stores."));
    api.get("/admin/users", { params: { role: "OWNER" } }).then(({ data }) => setOwners(data.users));
  }, [search, sortBy, order]);

  const create = async event => {
    event.preventDefault(); setMessage(""); setError("");
    try {
      const { data } = await api.post("/admin/stores", { ...form, ownerId: Number(form.ownerId) });
      setMessage(data.message); setForm({ name: "", email: "", address: "", ownerId: "" }); loadStores();
    } catch (err) {
      setError(err.response?.data?.errors?.map(item => item.message).join(" ") || err.response?.data?.message || "Could not create store.");
    }
  };

  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">DIRECTORY</span><h1>Store management</h1><p>Add stores and monitor their community ratings.</p></div><span className="count-chip">{stores.length} stores shown</span></div>
      <div className="panel">
        <div className="panel-heading"><div><h3>Register a store</h3><p>Each store must be assigned to an existing store-owner account.</p></div></div>
        <form className="form-grid" onSubmit={create}>
          <label>Store name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Store email<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Address<input maxLength="400" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required /></label>
          <label>Store owner<select value={form.ownerId} onChange={e => setForm({ ...form, ownerId: e.target.value })} required><option value="">Choose an owner</option>{owners.map(owner => <option key={owner.id} value={owner.id}>{owner.name} — {owner.email}</option>)}</select></label>
          <div className="form-action"><button className="button button-dark">Add store</button></div>
        </form>
        {message && <p className="success-text">{message}</p>}{error && <p className="error-text">{error}</p>}
      </div>
      <div className="panel table-panel">
        <div className="panel-heading"><div><h3>Registered stores</h3><p>Ratings update as customers submit feedback.</p></div></div>
        <div className="toolbar"><input placeholder="Search store name, email or address..." value={search} onChange={e => setSearch(e.target.value)} /><select value={sortBy} onChange={e => setSortBy(e.target.value)}><option value="name">Sort: Name</option><option value="email">Sort: Email</option><option value="address">Sort: Address</option><option value="rating">Sort: Rating</option></select><button className="button button-light" onClick={() => setOrder(order === "asc" ? "desc" : "asc")}>{order === "asc" ? "↑ Ascending" : "↓ Descending"}</button></div>
        <div className="table-scroll"><table><thead><tr><th>Store</th><th>Email</th><th>Address</th><th>Owner</th><th>Average rating</th><th>Ratings</th></tr></thead><tbody>
          {stores.map(store => <tr key={store.id}><td className="primary-cell">{store.name}</td><td>{store.email}</td><td>{store.address}</td><td>{store.ownerName}</td><td><strong>{store.averageRating} / 5</strong></td><td>{store.ratingCount}</td></tr>)}
          {!stores.length && <tr><td colSpan="6" className="empty-cell">No stores found.</td></tr>}
        </tbody></table></div>
      </div>
    </>
  );
}
