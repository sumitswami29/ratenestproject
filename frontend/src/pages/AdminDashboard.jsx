import { useEffect, useState } from "react";
import api from "../api";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [error, setError] = useState("");
  useEffect(() => { api.get("/admin/dashboard").then(({ data }) => setStats(data)).catch(() => setError("Could not load dashboard statistics.")); }, []);
  return (
    <>
      <div className="page-heading"><div><span className="eyebrow">ADMIN OVERVIEW</span><h1>Dashboard</h1><p>Monitor the platform and manage its community.</p></div><span className="date-chip">Platform insights</span></div>
      {error && <div className="alert-error">{error}</div>}
      <div className="stats-grid">
        <Stat label="Total users" value={stats.totalUsers} icon="♙" tone="lavender" />
        <Stat label="Registered stores" value={stats.totalStores} icon="⌂" tone="mint" />
        <Stat label="Ratings submitted" value={stats.totalRatings} icon="★" tone="peach" />
      </div>
      <div className="section-title"><div><h2>Quick actions</h2><p>Jump into platform management.</p></div></div>
      <div className="quick-grid">
        <Link className="quick-card" to="/admin/users"><span className="quick-icon lavender">♙</span><h3>Manage users</h3><p>View users, administrators and store owners.</p><span className="text-link">Open user directory →</span></Link>
        <Link className="quick-card" to="/admin/stores"><span className="quick-icon mint">⌂</span><h3>Manage stores</h3><p>Review registered stores and their ratings.</p><span className="text-link">Open store directory →</span></Link>
      </div>
    </>
  );
}

function Stat({ label, value, icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div><p>{label}</p><strong>{value.toLocaleString()}</strong><small>Across the platform</small></div></div>;
}
