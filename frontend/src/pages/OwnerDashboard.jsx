import { useEffect, useState } from "react";
import api from "../api";
import StarRating from "../components/StarRating";
import PasswordForm from "../components/PasswordForm";

export default function OwnerDashboard() {
  const [data, setData] = useState({ stores: [], ratings: [] });
  const [error, setError] = useState("");
  useEffect(() => { api.get("/stores/owner/dashboard").then(({ data }) => setData(data)).catch(() => setError("Unable to load your store dashboard.")); }, []);

  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">OWNER INSIGHTS</span><h1>Your store performance</h1><p>Understand how customers are rating your store.</p></div><span className="date-chip">Live rating summary</span></div>
      {error && <div className="alert-error">{error}</div>}
      <div className="owner-store-grid">
        {data.stores.map(store => <div className="owner-store-card" key={store.id}><div className="store-symbol">⌂</div><div><h3>{store.name}</h3><p>{store.ratingCount} customer ratings</p></div><div className="owner-score"><strong>{Number(store.averageRating).toFixed(2)}</strong><StarRating value={Math.round(store.averageRating)} /></div></div>)}
        {!data.stores.length && <div className="panel">No store has been assigned to your account yet. Please contact the administrator.</div>}
      </div>
      <div className="panel table-panel">
        <div className="panel-heading"><div><h3>Customer feedback</h3><p>People who submitted a rating for your store.</p></div><span className="count-chip">{data.ratings.length} ratings</span></div>
        <div className="table-scroll"><table><thead><tr><th>Customer</th><th>Email</th><th>Store</th><th>Rating</th><th>Last updated</th></tr></thead><tbody>
          {data.ratings.map((rating, index) => <tr key={`${rating.storeId}-${rating.userEmail}-${index}`}><td className="primary-cell">{rating.userName}</td><td>{rating.userEmail}</td><td>{rating.storeName}</td><td><StarRating value={rating.rating} /></td><td>{new Date(rating.updatedAt).toLocaleDateString()}</td></tr>)}
          {!data.ratings.length && <tr><td colSpan="5" className="empty-cell">No customer ratings have been submitted yet.</td></tr>}
        </tbody></table></div>
      </div>
      <PasswordForm />
    </>
  );
}
