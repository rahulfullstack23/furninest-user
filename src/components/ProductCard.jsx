import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import "./ProductCard.css";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const image = product.images?.[0] || product.image || "";
  const outOfStock = Number(product.quantity || 0) <= 0;

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-image-wrap">
        {image ? <img src={image} alt={product.name} loading="lazy" /> : <div className="image-placeholder"><span>FurniNest</span></div>}
        {outOfStock && <span className="stock-ribbon">Out of stock</span>}
      </Link>
      <div className="product-info">
        <p className="product-category">{product.categoryName || "Furniture"}</p>
        <Link to={`/product/${product.id}`} className="product-name">{product.name}</Link>
        <div className="product-card-bottom">
          <strong>{money(product.price)}</strong>
          <button className="add-icon-button" disabled={outOfStock} onClick={() => addToCart(product)} aria-label={`Add ${product.name} to cart`}><ShoppingCart size={17} /></button>
        </div>
        <small className={outOfStock ? "out-text" : "in-text"}>{outOfStock ? "Currently unavailable" : `${product.quantity} available`}</small>
      </div>
    </article>
  );
}
