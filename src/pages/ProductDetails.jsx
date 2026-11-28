import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ShoppingCart, ArrowLeft, CheckCircle2 } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { getDocument, listCollection } from "../services/realtimeDatabaseService";
import { useCart } from "../context/CartContext";
import "./ProductDetails.css";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getDocument(`products/${id}`), listCollection("categories")])
      .then(([p, cats]) => {
        if (!active) return;
        setProduct(p);
        setCategoryName(cats.find((c) => c.id === p.categoryId)?.name || "Furniture");
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  const images = product?.images?.length ? product.images : product?.image ? [product.image] : [];
  const stock = Number(product?.quantity || 0);

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return <>
    <Header />
    <main className="container page-container">
      <Link to="/products" className="back-link"><ArrowLeft size={16} /> Back to furniture</Link>
      {loading ? <div className="loading-state">Loading product…</div> : error ? <div className="alert alert-warning">{error}</div> : product ? <div className="detail-layout">
        <div className="detail-gallery">
          <div className="detail-main-image">{images[selectedImage] ? <img src={images[selectedImage]} alt={product.name} /> : <div className="image-placeholder">FurniNest</div>}</div>
          {images.length > 1 && <div className="thumbnail-row">{images.map((img, i) => <button key={img + i} className={selectedImage === i ? "thumbnail selected" : "thumbnail"} onClick={() => setSelectedImage(i)}><img src={img} alt={`${product.name} view ${i + 1}`} /></button>)}</div>}
        </div>
        <div className="detail-copy">
          <p className="eyebrow dark">{categoryName}</p>
          <h1>{product.name}</h1>
          <div className="detail-price">{money(product.price)}</div>
          <p className={stock > 0 ? "in-text" : "out-text"}>{stock > 0 ? `${stock} units available` : "Out of stock"}</p>
          <p className="detail-description">{product.description || "Thoughtfully designed furniture for everyday comfort and lasting use."}</p>
          <div className="detail-meta"><span><CheckCircle2 size={17} /> Cash on Delivery available</span><span><CheckCircle2 size={17} /> Designed for everyday living</span></div>
          {stock > 0 && <div className="purchase-row">
            <div className="quantity-control"><button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button><span>{quantity}</span><button onClick={() => setQuantity((q) => Math.min(stock, q + 1))}>+</button></div>
            <button className="btn-primary-custom" onClick={handleAdd}><ShoppingCart size={18} /> Add to cart</button>
          </div>}
          {added && <p className="success-message">Added to your cart!</p>}
        </div>
      </div> : <div className="empty-state"><h2>Product not found</h2><Link to="/products" className="btn-primary-custom">Browse furniture</Link></div>}
    </main>
    <Footer />
  </>;
}
