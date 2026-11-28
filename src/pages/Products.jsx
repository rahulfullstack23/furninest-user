import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import { listCollection } from "../services/realtimeDatabaseService";
import "./Products.css";

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const search = params.get("search") || "";
  const category = params.get("category") || "";

  useEffect(() => {
    let active = true;
    Promise.all([listCollection("products"), listCollection("categories")])
      .then(([p, c]) => {
        if (!active) return;
        setProducts(p.filter((x) => x.active !== false));
        setCategories(c.filter((x) => x.active !== false));
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const categoryDoc = categories.find((c) => c.id === category || c.slug === category);
    return products.filter((p) => {
      const matchesCategory = !category || p.categoryId === category || p.categoryId === categoryDoc?.id;
      const term = search.toLowerCase();
      const matchesSearch = !term || `${p.name} ${p.description || ""}`.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    }).map((p) => ({ ...p, categoryName: categories.find((c) => c.id === p.categoryId)?.name || "" }));
  }, [products, categories, category, search]);

  return <>
    <Header />
    <main className="container page-container">
      <div className="page-heading"><p className="eyebrow dark">THE FURNINEST COLLECTION</p><h1>{category ? categories.find((c) => c.id === category || c.slug === category)?.name || "Category furniture" : "All furniture"}</h1><p>Find the right pieces to make your space feel like home.</p></div>
      <div className="catalog-toolbar">
        <div className="filter-chips">
          <button className={!category ? "chip active" : "chip"} onClick={() => setParams(search ? { search } : {})}>All</button>
          {categories.map((c) => <button key={c.id} className={category === c.id || category === c.slug ? "chip active" : "chip"} onClick={() => setParams({ ...(search ? { search } : {}), category: c.slug || c.id })}>{c.name}</button>)}
        </div>
        <span>{filtered.length} products</span>
      </div>
      {error && <div className="alert alert-warning">{error}</div>}
      {loading ? <div className="loading-state">Loading products…</div> : filtered.length ? <div className="product-grid catalog-grid">{filtered.map((p) => <ProductCard key={p.id} product={p} />)}</div> : <div className="empty-state"><h2>No products found</h2><p>Try another category or search term.</p><button className="btn-primary-custom" onClick={() => setParams({})}>Clear filters</button></div>}
    </main>
    <Footer />
  </>;
}
