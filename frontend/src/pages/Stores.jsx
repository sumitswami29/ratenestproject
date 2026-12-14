import { useEffect, useState } from "react";
import api from "../api";
import StarRating from "../components/StarRating";
import PasswordForm from "../components/PasswordForm";

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");
  const [drafts, setDrafts] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = () => api.get("/stores", { params: { search, sortBy, order } }).then(({ data }) => setStores(data.stores));
  useEffect(() => { load().catch(() => setError("Unable to load stores.")); }, [search, sortBy, order]);

  const rate = async store => {
    const rating = drafts[store.id] ?? store.userRating;
    if (!rating) return setError("Choose a star rating before submitting.");
    setError(""); setMessage("");
    try {
      const { data } = await api.post(`/stores/${store.id}/ratings`, { rating });
      setMessage(data.message); load();
    } catch (err) { setError(err.response?.data?.message || "Could not save rating."); }
  };

  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">DISCOVER LOCAL</span><h1>Explore stores</h1><p>Find a store, see what others think and share your experience.</p></div><span className="date-chip">Your opinion counts</span></div>
      <div className="store-tools"><div className="search-box"><span>⌕</span><input placeholder="Search by store name or address..." value={search} onChange={e => setSearch(e.target.value)} /></div><select value={sortBy} onChange={e => setSortBy(e.target.value)}><option value="name">Sort by name</option><option value="address">Sort by address</option><option value="rating">Sort by rating</option></select><button className="button button-light" onClick={() => setOrder(order === "asc" ? "desc" : "asc")}>{order === "asc" ? "↑ A–Z" : "↓ Z–A"}</button></div>
      {message && <div className="alert-success">{message}</div>}{error && <div className="alert-error">{error}</div>}
      <div className="store-grid">
        {stores.map(store => <article className="store-card" key={store.id}>
          <div className="store-card-top"><div className="store-symbol">⌂</div><span className="store-tag">VERIFIED LISTING</span></div>
          <h3>{store.name}</h3><p className="store-address">⌖ {store.address}</p>
          <div className="rating-summary"><div><strong>{Number(store.averageRating).toFixed(1)}</strong><span>/ 5</span></div><StarRating value={Math.round(store.averageRating)} /><small>{store.ratingCount} {store.ratingCount === 1 ? "review" : "reviews"}</small></div>
          <div className="your-rating"><div><strong>Your rating</strong><small>{store.userRating ? "You have rated this store" : "Share your experience"}</small></div><StarRating value={drafts[store.id] ?? store.userRating ?? 0} interactive onChange={value => setDrafts({ ...drafts, [store.id]: value })} /></div>
          <button className="button button-dark full" onClick={() => rate(store)}>{store.userRating ? "Update your rating" : "Submit rating"}</button>
        </article>)}
        {!stores.length && <div className="empty-state">No stores found. Try a different search.</div>}
      </div>
      <div className="section-title"><div><h2>Account security</h2><p>Change your password whenever you need to.</p></div></div>
      <PasswordForm />
    </>
  );
}
