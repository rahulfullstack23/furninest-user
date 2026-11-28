import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Armchair, Search, ShoppingBag, UserRound, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./Header.css";

export default function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/products?search=${encodeURIComponent(search.trim())}`);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="top-strip">Thoughtful furniture. Comfortable living. Free delivery on selected products.</div>
      <div className="container header-main">
        <button className="mobile-menu icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <Link to="/" className="brand">
          <span className="brand-mark"><Armchair size={25} /></span>
          <span>furni<span>Nest</span><small>FURNITURE FOR LIVING</small></span>
        </Link>
        <form className="header-search" onSubmit={submitSearch}>
          <Search size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search sofas, wardrobes, tables..." aria-label="Search products" />
          <button type="submit">Search</button>
        </form>
        <div className="header-actions">
          {user ? (
            <div className="account-actions">
              <Link to="/profile" className="header-link"><UserRound size={18} /><span>Hi, {user.name.split(" ")[0]}</span></Link>
              <button className="header-link logout-button" onClick={logout}><LogOut size={17} /><span>Logout</span></button>
            </div>
          ) : (
            <Link to="/login" className="header-link"><UserRound size={19} /><span>Login / Register</span></Link>
          )}
          <Link to="/cart" className="cart-link" aria-label={`Cart with ${count} items`}>
            <ShoppingBag size={21} /><span>Cart</span><b>{count}</b>
          </Link>
        </div>
      </div>
      <nav className={`nav-bar ${menuOpen ? "nav-open" : ""}`}>
        <div className="container nav-inner">
          <NavLink to="/" onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/products" onClick={() => setMenuOpen(false)}>All Furniture</NavLink>
          <NavLink to="/addresses" onClick={() => setMenuOpen(false)}>My Addresses</NavLink>
          <NavLink to="/orders" onClick={() => setMenuOpen(false)}>My Orders</NavLink>
          {user?.isAdmin && <NavLink to="/admin" onClick={() => setMenuOpen(false)}>Catalog Admin</NavLink>}
        </div>
      </nav>
    </header>
  );
}
