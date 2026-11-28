import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import {
  createDocument,
  deleteDocument,
  listCollection,
  setDocument,
} from "../services/realtimeDatabaseService";
import "./Admin.css";

const emptyProduct = {
  name: "",
  categoryId: "",
  description: "",
  price: "",
  quantity: "",
  images: "",
  active: true,
};

const emptyCategory = {
  name: "",
  slug: "",
  image: "",
  active: true,
};

function CatalogManager() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [editingProductId, setEditingProductId] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      listCollection("products", user.idToken),
      listCollection("categories", user.idToken),
    ])
      .then(([loadedProducts, loadedCategories]) => {
        if (!active) return;
        setProducts(loadedProducts);
        setCategories(loadedCategories);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user.idToken]);

  const resetProductForm = () => {
    setEditingProductId("");
    setProductForm(emptyProduct);
  };

  const resetCategoryForm = () => {
    setEditingCategoryId("");
    setCategoryForm(emptyCategory);
  };

  const submitProduct = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const values = {
      name: productForm.name.trim(),
      categoryId: productForm.categoryId,
      description: productForm.description.trim(),
      price: Number(productForm.price),
      quantity: Number(productForm.quantity),
      images: productForm.images.split(/\r?\n/).map((image) => image.trim()).filter(Boolean),
      active: productForm.active,
    };

    try {
      if (editingProductId) {
        await setDocument(`products/${editingProductId}`, values, user.idToken);
        setProducts((current) => current.map((product) =>
          product.id === editingProductId ? { ...product, ...values } : product));
        setMessage("Product updated.");
      } else {
        const created = await createDocument("products", values, user.idToken);
        setProducts((current) => [{ ...values, id: created.id }, ...current]);
        setMessage("Product added.");
      }
      resetProductForm();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const values = {
      name: categoryForm.name.trim(),
      slug: categoryForm.slug.trim(),
      image: categoryForm.image.trim(),
      active: categoryForm.active,
    };

    try {
      if (editingCategoryId) {
        await setDocument(`categories/${editingCategoryId}`, values, user.idToken);
        setCategories((current) => current.map((category) =>
          category.id === editingCategoryId ? { ...category, ...values } : category));
        setMessage("Category updated.");
      } else {
        const created = await createDocument("categories", values, user.idToken);
        setCategories((current) => [{ ...values, id: created.id }, ...current]);
        setMessage("Category added.");
      }
      resetCategoryForm();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeProduct = async (product) => {
    if (!window.confirm(`Permanently delete "${product.name}"?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await deleteDocument(`products/${product.id}`, user.idToken);
      setProducts((current) => current.filter((item) => item.id !== product.id));
      if (editingProductId === product.id) resetProductForm();
      setMessage("Product deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  };

  const removeCategory = async (category) => {
    const linkedProducts = products.filter((product) => product.categoryId === category.id);
    if (linkedProducts.length) {
      setError("Reassign or delete this category's products before deleting the category.");
      setMessage("");
      return;
    }
    if (!window.confirm(`Permanently delete "${category.name}"?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await deleteDocument(`categories/${category.id}`, user.idToken);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      if (editingCategoryId === category.id) resetCategoryForm();
      setMessage("Category deleted.");
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  };

  const editProduct = (product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name || "",
      categoryId: product.categoryId || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      quantity: String(product.quantity ?? ""),
      images: Array.isArray(product.images)
        ? product.images.join("\n")
        : product.image || product.images || "",
      active: product.active !== false,
    });
    setError("");
    setMessage("");
  };

  const editCategory = (category) => {
    setEditingCategoryId(category.id);
    setCategoryForm({
      name: category.name || "",
      slug: category.slug || "",
      image: category.image || "",
      active: category.active !== false,
    });
    setError("");
    setMessage("");
  };

  return (
    <>
      <div className="page-heading compact-heading">
        <p className="eyebrow dark">STORE MANAGEMENT</p>
        <h1>Catalog admin</h1>
        <p>Manage the products and categories shown in your store.</p>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      {message && <div className="admin-success" role="status">{message}</div>}
      {loading ? <div className="loading-state">Loading catalog…</div> : (
        <div className="admin-grid">
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <h2>{editingProductId ? "Edit product" : "Add product"}</h2>
              <span>{products.length} total</span>
            </div>
            <form className="admin-form" onSubmit={submitProduct}>
              <label className="admin-field">Product name
                <input required value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} />
              </label>
              <label className="admin-field">Category
                <select required value={productForm.categoryId} onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value })}>
                  <option value="">Select a category</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>
              <label className="admin-field">Description
                <textarea rows="3" value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} />
              </label>
              <div className="admin-form-row">
                <label className="admin-field">Price (INR)
                  <input required type="number" min="0" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} />
                </label>
                <label className="admin-field">Stock quantity
                  <input required type="number" min="0" step="1" value={productForm.quantity} onChange={(event) => setProductForm({ ...productForm, quantity: event.target.value })} />
                </label>
              </div>
              <label className="admin-field">Image URLs (one per line)
                <textarea rows="3" value={productForm.images} onChange={(event) => setProductForm({ ...productForm, images: event.target.value })} placeholder="https://example.com/product.jpg" />
              </label>
              <label className="admin-checkbox">
                <input type="checkbox" checked={productForm.active} onChange={(event) => setProductForm({ ...productForm, active: event.target.checked })} />
                Visible in storefront
              </label>
              <div className="admin-form-actions">
                <button className="btn-primary-custom" disabled={busy || !categories.length}>
                  {busy ? "Saving…" : editingProductId ? "Save product" : "Add product"}
                </button>
                {editingProductId && <button type="button" className="admin-secondary-button" onClick={resetProductForm}>Cancel edit</button>}
              </div>
              {!categories.length && <p className="admin-hint">Add a category before creating products.</p>}
            </form>

            <h3 className="admin-list-heading">Products</h3>
            {products.length ? <div className="admin-record-list">
              {products.map((product) => (
                <article className="admin-record" key={product.id}>
                  <div className="admin-record-details">
                    <strong>{product.name}</strong>
                    <span>{categories.find((category) => category.id === product.categoryId)?.name || "Unassigned category"}</span>
                    <small>{Number(product.quantity || 0)} in stock · {product.active === false ? "Hidden" : "Visible"}</small>
                  </div>
                  <div className="admin-record-actions">
                    <button type="button" className="admin-icon-button" onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`} disabled={busy}><Pencil size={16} /></button>
                    <button type="button" className="admin-icon-button danger" onClick={() => removeProduct(product)} aria-label={`Delete ${product.name}`} disabled={busy}><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
            </div> : <p className="admin-empty">No products added yet.</p>}
          </section>

          <section className="admin-panel">
            <div className="admin-panel-heading">
              <h2>{editingCategoryId ? "Edit category" : "Add category"}</h2>
              <span>{categories.length} total</span>
            </div>
            <form className="admin-form" onSubmit={submitCategory}>
              <label className="admin-field">Category name
                <input required value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} />
              </label>
              <label className="admin-field">URL slug
                <input required value={categoryForm.slug} onChange={(event) => setCategoryForm({ ...categoryForm, slug: event.target.value })} placeholder="e.g. living-room" />
              </label>
              <label className="admin-field">Image URL
                <input type="url" value={categoryForm.image} onChange={(event) => setCategoryForm({ ...categoryForm, image: event.target.value })} />
              </label>
              <label className="admin-checkbox">
                <input type="checkbox" checked={categoryForm.active} onChange={(event) => setCategoryForm({ ...categoryForm, active: event.target.checked })} />
                Visible in storefront
              </label>
              <div className="admin-form-actions">
                <button className="btn-primary-custom" disabled={busy}>
                  {busy ? "Saving…" : editingCategoryId ? "Save category" : "Add category"}
                </button>
                {editingCategoryId && <button type="button" className="admin-secondary-button" onClick={resetCategoryForm}>Cancel edit</button>}
              </div>
            </form>

            <h3 className="admin-list-heading">Categories</h3>
            {categories.length ? <div className="admin-record-list">
              {categories.map((category) => (
                <article className="admin-record" key={category.id}>
                  <div className="admin-record-details">
                    <strong>{category.name}</strong>
                    <span>/{category.slug || category.id}</span>
                    <small>{category.active === false ? "Hidden" : "Visible"}</small>
                  </div>
                  <div className="admin-record-actions">
                    <button type="button" className="admin-icon-button" onClick={() => editCategory(category)} aria-label={`Edit ${category.name}`} disabled={busy}><Pencil size={16} /></button>
                    <button type="button" className="admin-icon-button danger" onClick={() => removeCategory(category)} aria-label={`Delete ${category.name}`} disabled={busy}><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
            </div> : <p className="admin-empty">No categories added yet.</p>}
          </section>
        </div>
      )}
    </>
  );
}

export default function Admin() {
  const { user } = useAuth();
  return (
    <ProtectedRoute>
      <Header />
      <main className="container page-container">
        {user?.isAdmin ? <CatalogManager /> : (
          <div className="admin-access-denied">
            <h1>Admin access required</h1>
            <p>This account does not have the Firebase <code>admin</code> custom claim.</p>
          </div>
        )}
      </main>
      <Footer />
    </ProtectedRoute>
  );
}
