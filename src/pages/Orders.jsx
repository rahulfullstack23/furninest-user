import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { listUserOrders } from "../services/realtimeDatabaseService";
import "./Orders.css";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

function OrdersContent() {
  const { user } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    listUserOrders(user.uid, user.idToken).then(setOrders).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [user.uid]);
  return <><Header /><main className="container page-container"><div className="page-heading compact-heading"><p className="eyebrow dark">YOUR FURNITURE JOURNEY</p><h1>My orders</h1><p>Keep track of your FurniNest purchases.</p></div>
    {location.state?.placed && <div className="success-banner">Your order has been placed successfully. Thank you for shopping with FurniNest!</div>}
    {error && <div className="form-error">{error}</div>}
    {loading ? <div className="loading-state">Loading your orders…</div> : orders.length ? <div className="orders-list">{orders.map((order) => <article className="order-card" key={order.id}><div className="order-top"><div><small>ORDER ID</small><b>{order.id}</b></div><span className={`status-pill ${String(order.orderStatus).toLowerCase().replaceAll(" ", "-")}`}>{order.orderStatus || "Order Placed"}</span></div><div className="order-products">{(order.products || []).map((p) => <div key={p.productId}><span>{p.name} × {p.quantity}</span><b>{money(p.price * p.quantity)}</b></div>)}</div><div className="order-bottom"><span>{new Date(order.createdAt).toLocaleString("en-IN")} · Cash on Delivery</span><strong>{money(order.totalAmount)}</strong></div><p className="order-address">Deliver to: {order.address?.fullName}, {order.address?.line1}, {order.address?.city}, {order.address?.pincode}</p></article>)}</div> : <div className="empty-state"><h2>No orders yet</h2><p>Your placed orders will appear here.</p><Link to="/products" className="btn-primary-custom">Explore furniture</Link></div>}
  </main><Footer /></>;
}
export default function Orders() { return <ProtectedRoute><OrdersContent /></ProtectedRoute>; }
