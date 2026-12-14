import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">R</span><span>RateNest</span></div>
        <div className="side-caption">WORKSPACE</div>
        {user?.role === "ADMIN" && <>
          <NavLink to="/admin" end className="nav-item">▦ <span>Overview</span></NavLink>
          <NavLink to="/admin/stores" className="nav-item">⌂ <span>Stores</span></NavLink>
          <NavLink to="/admin/users" className="nav-item">♙ <span>Users</span></NavLink>
        </>}
        {user?.role === "USER" && <NavLink to="/stores" className="nav-item">⌕ <span>Explore stores</span></NavLink>}
        {user?.role === "OWNER" && <NavLink to="/owner" className="nav-item">▦ <span>My store</span></NavLink>}
        <div className="side-bottom">
          <div className="profile-mini">
            <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="profile-text"><strong>{user?.name}</strong><small>{user?.role}</small></div>
          </div>
          <button className="nav-item logout-button" onClick={signOut}>↪ <span>Log out</span></button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div><span className="topbar-label">STORE RATING PLATFORM</span><strong>{user?.role === "ADMIN" ? "Administration" : user?.role === "OWNER" ? "Owner workspace" : "Customer workspace"}</strong></div>
          <div className="topbar-right"><span className="status-dot"></span> Account active</div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
