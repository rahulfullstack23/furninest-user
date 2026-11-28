import Header from "../components/Header";
import Footer from "../components/Footer";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import "./Profile.css";

function ProfileContent() {
  const { user, logout } = useAuth();
  return <><Header /><main className="container page-container"><div className="page-heading compact-heading"><p className="eyebrow dark">YOUR ACCOUNT</p><h1>Hello, {user.name}</h1><p>Manage your FurniNest account.</p></div><div className="profile-grid"><Link to="/orders" className="profile-tile"><b>My orders</b><span>View order history and status</span></Link><Link to="/addresses" className="profile-tile"><b>My addresses</b><span>Manage delivery addresses</span></Link><div className="profile-tile"><b>Email address</b><span>{user.email}</span></div><button className="profile-tile profile-logout" onClick={logout}><b>Sign out</b><span>Log out of this device</span></button></div></main><Footer /></>;
}
export default function Profile() { return <ProtectedRoute><ProfileContent /></ProtectedRoute>; }
