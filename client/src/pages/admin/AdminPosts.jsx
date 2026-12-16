import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminAuthContext } from "./adminAuthContext";
import { fetchAdminPosts } from "./adminApi";

const labels = { draft: "Draft", published: "Published", archived: "Archived" };

export default function AdminPosts() {
  const { session, setSession } = useContext(AdminAuthContext);
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminPosts(page, session.accessToken, controller.signal).then((data) => {
      if (!controller.signal.aborted) { setResult(data); setError(""); }
    }).catch((err) => {
      if (controller.signal.aborted) return;
      if (err.status === 401 || err.status === 403) setSession(null);
      else setError(err.message);
    });
    return () => controller.abort();
  }, [page, attempt, session.accessToken, setSession]);

  const loading = !error && (!result || result.pagination.page !== page);
  const posts = result?.posts.filter((post) => filter === "all" || post.status === filter) ?? [];
  return (
    <>
      <header className="admin-page-heading"><div><p className="admin-muted">Go Donkey / Editorial</p>
        <h1>Stories from the journey</h1><p>Make every story count before sharing it with the world.</p></div>
        <Link className="admin-button" to="/admin/posts/new">+ New story</Link></header>
      <div className="admin-toolbar"><p>{result ? `${result.pagination.total} ${result.pagination.total === 1 ? "post" : "posts"}` : "Post list"}</p>
        <label>Filter this page <select value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">All statuses</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label></div>
      {error ? <div className="admin-notice" role="alert"><p>{error}</p><button onClick={() => { setError(""); setResult(null); setAttempt((value) => value + 1); }}>Try again</button></div>
        : loading ? <p className="admin-notice" role="status">Loading posts...</p>
        : posts.length === 0 ? <div className="admin-notice"><h2>No stories here yet</h2><p>Choose another status or start a new story.</p><Link to="/admin/posts/new">New story</Link></div>
        : <div className="admin-post-list">{posts.map((post) => <article className="admin-post-row" key={post.id}>
          {post.image ? <img src={post.image} alt="" loading="lazy" /> : <div className="admin-post-row__placeholder">Go Donkey</div>}
          <div className="admin-post-row__body"><span className={`admin-badge admin-badge--${post.status}`}>{labels[post.status]}</span>
            <h2><Link to={`/admin/posts/${post.id}`}>{post.title}</Link></h2><p>{post.excerpt || "No excerpt yet."}</p>
            <span className="admin-muted">Updated {new Date(post.updatedAt).toLocaleDateString("en-GB")}</span></div>
          <Link className="admin-button admin-button--secondary" to={`/admin/posts/${post.id}`}>Edit</Link>
        </article>)}</div>}
      {result && <nav className="admin-pagination" aria-label="Post pagination">
        <button disabled={page === 1 || loading} onClick={() => setPage((value) => value - 1)}>Previous</button>
        <span>Page {page} / {Math.max(1, result.pagination.totalPages)}</span>
        <button disabled={page >= result.pagination.totalPages || loading} onClick={() => setPage((value) => value + 1)}>Next</button>
      </nav>}
    </>
  );
}
