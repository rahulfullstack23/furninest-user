import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { ArrowRight, Truck, ShieldCheck, Headphones } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import CategoryTile from "../components/CategoryTile";
import { listCollection } from "../services/realtimeDatabaseService";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

const banners = [
  { eyebrow: "MAKE ROOM FOR BETTER LIVING", title: "Comfort begins at home.", copy: "Discover furniture made for everyday moments.", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85", cta: "Explore collection" },
  { eyebrow: "A LITTLE MORE YOU", title: "Spaces with personality.", copy: "Find the pieces that make your space feel yours.", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=85", cta: "Shop furniture" },
  { eyebrow: "DESIGNED FOR SLOW MORNINGS", title: "Settle into comfort.", copy: "Bring warmth, texture and ease into every room.", image: "https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=1800&q=85", cta: "Find your favourite" },
];

export default function Home() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([listCollection("categories"), listCollection("products")])
      .then(([cats, prods]) => {
        if (!active) return;
        const activeCats = cats.filter((c) => c.active !== false);
        const activeProducts = prods.filter((p) => p.active !== false);
        const categoryMap = Object.fromEntries(activeCats.map((c) => [c.id, c.name]));
        setCategories(activeCats);
        setProducts(activeProducts.map((p) => ({ ...p, categoryName: categoryMap[p.categoryId] || "" })).slice(0, 8));
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  return <>
    <Header />
    <main>
      <section className="hero-section">
        <Swiper modules={[Autoplay, Navigation, Pagination]} navigation pagination={{ clickable: true }} autoplay={{ delay: 4500, disableOnInteraction: false }} loop>
          {banners.map((banner) => <SwiperSlide key={banner.title}>
            <div className="hero-slide" style={{ backgroundImage: `linear-gradient(90deg, rgba(20,31,25,.72), rgba(20,31,25,.12)), url("${banner.image}")` }}>
              <div className="container hero-content">
                <p className="eyebrow">{banner.eyebrow}</p>
                <h1>{banner.title}</h1><p>{banner.copy}</p>
                <Link className="btn-light-custom" to="/products">{banner.cta} <ArrowRight size={17} /></Link>
              </div>
            </div>
          </SwiperSlide>)}
        </Swiper>
      </section>

      <section className="benefits container">
        <div><Truck /><span><b>Delivery options</b><small>Convenience at your door</small></span></div>
        <div><ShieldCheck /><span><b>Thoughtful quality</b><small>Made for everyday living</small></span></div>
        <div><Headphones /><span><b>Here to help</b><small>Support when you need it</small></span></div>
      </section>

      <section className="section container">
        <div className="section-heading"><div><p className="eyebrow dark">FIND YOUR STYLE</p><h2>Shop by category</h2><p>Explore pieces for every corner of your home.</p></div><Link to="/products" className="text-link">View all <ArrowRight size={16} /></Link></div>
        {categories.length ? <div className="category-grid">{categories.slice(0, 6).map((category) => <CategoryTile key={category.id} category={category} />)}</div> : <div className="notice">{loading ? "Loading categories…" : "No categories found. Add categories in Firestore to display them here."}</div>}
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="section-heading"><div><p className="eyebrow dark">MADE FOR YOUR HOME</p><h2>Featured furniture</h2><p>Good design, useful details and everyday comfort.</p></div><Link to="/products" className="text-link">Shop all products <ArrowRight size={16} /></Link></div>
          {error && <div className="alert alert-warning">{error}</div>}
          {loading ? <div className="loading-state">Loading furniture…</div> : products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="notice">No products available yet. Add products using the FurniNest Admin project.</div>}
        </div>
      </section>

      <section className="home-callout container">
        <div><p className="eyebrow">A HOME THAT FEELS LIKE YOU</p><h2>Make space for<br />what matters.</h2><Link to="/products" className="btn-light-custom">Explore the collection <ArrowRight size={17} /></Link></div>
        <img src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85" alt="Warm contemporary living room" loading="lazy" />
      </section>
    </main>
    <Footer />
  </>;
}
