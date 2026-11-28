import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import EmptyState from "../components/EmptyState";
import { useCart } from "../context/CartContext";
import "./Cart.css";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

export default function Cart() {
  const { items, total, updateQuantity, removeFromCart } = useCart();
  return <><Header /><main className="container page-container">
    <div className="page-heading compact-heading"><p className="eyebrow dark">YOUR SELECTION</p><h1>Shopping cart</h1></div>
    {!items.length ? <EmptyState title="Your cart is waiting" message="Find something lovely for your home." /> : <div className="cart-layout">
      <div className="cart-list">{items.map((item) => <article className="cart-item" key={item.id}>
        {item.image ? <img src={item.image} alt={item.name} /> : <div className="cart-placeholder">FN</div>}
        <div className="cart-item-info"><Link to={`/product/${item.id}`}>{item.name}</Link><strong>{money(item.price)}</strong><small>{item.availableQuantity} available</small></div>
        <div className="cart-item-controls"><div className="quantity-control"><button onClick={() => updateQuantity(item.id, item.cartQuantity - 1)}><Minus size={14} /></button><span>{item.cartQuantity}</span><button onClick={() => updateQuantity(item.id, item.cartQuantity + 1)}><Plus size={14} /></button></div><button className="remove-button" onClick={() => removeFromCart(item.id)}><Trash2 size={16} /> Remove</button></div>
      </article>)}</div>
      <aside className="summary-card"><h2>Order summary</h2><div><span>Subtotal</span><b>{money(total)}</b></div><div><span>Delivery</span><b>Calculated at checkout</b></div><hr /><div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div><Link to="/checkout" className="btn-primary-custom w-100 justify-center">Continue to checkout</Link><p className="muted tiny"><ShoppingBag size={14} /> Cash on Delivery available</p></aside>
    </div>}
  </main><Footer /></>;
}
