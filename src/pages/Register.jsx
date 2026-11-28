import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import "./Register.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setLoading(true);
    try { await register(name.trim(), email.trim(), password); navigate("/"); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return <><Header /><main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <p className="eyebrow dark">JOIN OUR COMMUNITY</p><h1>Create account</h1><p className="muted">A more comfortable home starts here.</p>
    <label>Full name<input autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" /></label>
    <label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
    <label>Password<input type="password" autoComplete="new-password" minLength="6" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label>
    <label>Confirm password<input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter password" /></label>
    {error && <div className="form-error">{error}</div>}
    <button className="btn-primary-custom w-100" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
    <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
  </form></main><Footer /></>;
}
