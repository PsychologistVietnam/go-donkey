import { useContext, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { loginAdmin, getCurrentUser } from "./authApi";
import { AdminAuthContext } from "./adminAuthContext";
import logo from "../../assets/images/home/sitelogo-optimized.png";
import "./Admin.css";

export default function AdminLogin() {
  const { session, setSession, isRestoring } = useContext(AdminAuthContext);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pending = useRef(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending.current) return;
    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    pending.current = true;
    setMessage("");
    setIsSubmitting(true);
    try {
      const result = await loginAdmin(username, password);
      const user = await getCurrentUser(result.accessToken);
      if (!user.roles?.includes("admin")) throw new Error("This account does not have Admin access.");
      setSession({ accessToken: result.accessToken, user });
    } catch (error) {
      setMessage(error.message);
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  if (isRestoring) return <main className="admin-login"><p className="admin-notice" role="status">Checking your session...</p></main>;
  if (session) return <Navigate to="/admin/posts" replace />;
  return (
    <main className="admin-login">
      <section className="admin-login__intro">
        <Link to="/"><img src={logo} alt="GoDonkey.org — home" /></Link>
        <div><h1>Every story<br />is a step forward.</h1>
          <p>Share the journey, the people we meet and the moments that bring HOPE.</p></div>
        <Link to="/">Back to Go Donkey</Link>
      </section>
      <section className="admin-login__form">
        <h2>Welcome back</h2><p>Sign in to manage stories from the journey.</p>
        <form onSubmit={handleSubmit} aria-busy={isSubmitting}>
          <label htmlFor="username">Username</label>
          <input id="username" name="username" autoComplete="username" maxLength={50} required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" maxLength={128} required />
          <button className="admin-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
          <p className="admin-error" role="alert">{message}</p>
        </form>
        <p className="admin-muted">For Go Donkey administrators.</p>
      </section>
    </main>
  );
}
