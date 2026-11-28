import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { createOrder, listUserAddresses } from "../services/realtimeDatabaseService";
import "./Checkout.css";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

function CheckoutContent() {
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  const [addresses, setAddresses] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    listUserAddresses(user.uid, user.idToken)
      .then((data) => { setAddresses(data); if (data[0]) setSelected(data[0].id); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user.uid]);

  const placeOrder = async () => {
    const address = addresses.find((a) => a.id === selected);
    if (!items.length) return setError("Your cart is empty.");
    if (!address) return setError("Please add and select a delivery address first.");
    if (items.some((item) => item.cartQuantity > item.availableQuantity)) return setError("One or more items exceed the available quantity. Please update your cart.");
    setPlacing(true); setError("");
    try {
      const order = {
        userId: user.uid,
        customerName: user.name,
        customerEmail: user.email,
        products: items.map(({ id, name, price, cartQuantity, image }) => ({ productId: id, name, price, quantity: cartQuantity, image })),
        totalAmount: total,
        address: {
          fullName: address.fullName, phone: address.phone, line1: address.line1,
          line2: address.line2 || "", city: address.city, state: address.state, pincode: address.pincode,
        },
        paymentMethod: "COD",
        paymentStatus: "Pending",
        orderStatus: "Order Placed",
        createdAt: new Date().toISOString(),
      };
      await createOrder(order, user.idToken);
      clearCart();
      navigate("/orders", { state: { placed: true } });
    } catch (e) { setError(e.message); }
    finally { setPlacing(false); }
  };

  return <><Header /><main className="container page-container"><div className="page-heading compact-heading"><p className="eyebrow dark">ALMOST HOME</p><h1>Checkout</h1><p>Confirm your delivery address and place your order.</p></div>
    {!items.length ? <div className="notice">Your cart is empty. <Link to="/products">Browse furniture</Link></div> : <div className="checkout-layout"><section className="panel-card"><div className="panel-title"><h2>Delivery address</h2><Link to="/addresses">Manage addresses</Link></div>
      {loading ? <p>Loading saved addresses…</p> : addresses.length ? <div className="address-options">{addresses.map((a) => <label className={selected === a.id ? "address-option selected" : "address-option"} key={a.id}><input type="radio" name="address" checked={selected === a.id} onChange={() => setSelected(a.id)} /><span><b>{a.fullName}</b><small>{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} - {a.pincode}</small><small>{a.phone}</small></span></label>)}</div> : <div className="notice">Add a delivery address before placing your order. <Link to="/addresses">Add address</Link></div>}
      <div className="payment-box"><b>Payment method</b><div><span className="cod-icon">₹</span><span><strong>Cash on Delivery</strong><small>Pay when your order arrives.</small></span><b className="selected-label">Selected</b></div></div>
    </section><aside className="summary-card"><h2>Order summary</h2>{items.map((item) => <div className="summary-line" key={item.id}><span>{item.name} × {item.cartQuantity}</span><b>{money(item.price * item.cartQuantity)}</b></div>)}<hr /><div className="summary-total"><span>Total payable</span><strong>{money(total)}</strong></div>{error && <div className="form-error">{error}</div>}<button className="btn-primary-custom w-100 justify-center" onClick={placeOrder} disabled={placing || loading || !addresses.length}>{placing ? "Placing order…" : "Place COD order"}</button><p className="muted tiny">By placing this order, you confirm the delivery details above.</p></aside></div>}
  </main><Footer /></>;
}
export default function Checkout() { return <ProtectedRoute><CheckoutContent /></ProtectedRoute>; }
