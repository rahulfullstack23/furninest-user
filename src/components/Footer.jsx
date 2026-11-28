import { Link } from "react-router-dom";
import { Armchair, Instagram, Facebook, Mail, Phone } from "lucide-react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand brand-light"><span className="brand-mark"><Armchair size={25} /></span><span>furni<span>Nest</span><small>FURNITURE FOR LIVING</small></span></Link>
          <p>Thoughtfully designed furniture for the moments that make a house a home.</p>
        </div>
        <div><h4>Explore</h4><Link to="/products">All furniture</Link><Link to="/products?category=wardrobes">Wardrobes</Link><Link to="/products?category=sofas">Sofas</Link></div>
        <div><h4>Customer care</h4><Link to="/orders">Track orders</Link><Link to="/addresses">Saved addresses</Link><Link to="/login">My account</Link></div>
        <div><h4>Get in touch</h4><p><Mail size={15} /> hello@furninest.example</p><p><Phone size={15} /> +91 00000 00000</p><div className="socials"><Instagram /><Facebook /></div></div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} FurniNest. Demo e-commerce project.</div>
    </footer>
  );
}
