import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await login(email.trim(), password); navigate(location.state?.from || "/"); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return <><Header /><main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow dark">WELCOME BACK</p><h1>Sign in</h1><p className="muted">Access your FurniNest account.</p>
    <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /></label>
    {error && <div className="form-error">{error}</div>}
    <button className="btn-primary-custom w-100" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
    <p className="auth-switch">New to FurniNest? <Link to="/register">Create an account</Link></p>
  </form></main><Footer /></>;
}
