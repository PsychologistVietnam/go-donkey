import { useContext } from "react";
import { Link, Navigate, NavLink, Outlet } from "react-router-dom";
import { AdminAuthContext } from "./adminAuthContext";
import logo from "../../assets/images/home/sitelogo-optimized.png";
import "./Admin.css";

export default function AdminLayout() {
  const { session, setSession, isRestoring } = useContext(AdminAuthContext);
  if (isRestoring) return <main className="admin-shell"><p className="admin-notice" role="status">Checking your session...</p></main>;
  if (!session) return <Navigate to="/admin/login" replace />;
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin/posts" aria-label="Go Donkey Admin"><img src={logo} alt="GoDonkey.org" /></Link>
        <p className="admin-sidebar__caption">The editorial desk</p>
        <nav aria-label="Administration">
          <NavLink to="/admin/posts">Posts</NavLink>
          <Link to="/admin/posts/new">New story</Link>
          <Link to="/">View website</Link>
        </nav>
        <div className="admin-sidebar__account">
          <strong>{session.user.username}</strong><span>Administrator</span>
          <button type="button" onClick={() => setSession(null)}>Sign out</button>
        </div>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}
