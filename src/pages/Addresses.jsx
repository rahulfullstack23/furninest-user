import { useEffect, useState } from "react";
import { Plus, MapPin, Trash2 } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";
import { deleteDocument, listUserAddresses, saveUserAddress } from "../services/realtimeDatabaseService";
import "./Addresses.css";

function AddressContent() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({ fullName: user.name || "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try { setAddresses(await listUserAddresses(user.uid, user.idToken)); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [user.uid]);

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError("");
    try {
      await saveUserAddress(user.uid, form, user.idToken);
      setForm({ fullName: user.name || "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "" });
      await load();
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this saved address?")) return;
    try { await deleteDocument(`users/${user.uid}/addresses/${id}`, user.idToken); setAddresses((a) => a.filter((x) => x.id !== id)); }
    catch (e) { setError(e.message); }
  };

  return <><Header /><main className="container page-container"><div className="page-heading compact-heading"><p className="eyebrow dark">DELIVERY DETAILS</p><h1>My addresses</h1><p>Save the places where you'd like your furniture delivered.</p></div>
    {error && <div className="form-error">{error}</div>}
    <div className="address-layout"><form className="panel-card address-form" onSubmit={submit}><h2><Plus size={19} /> Add a new address</h2>
      <label>Full name<input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></label>
      <label>Phone number<input required inputMode="tel" pattern="[0-9]{10}" title="Enter a 10 digit phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
      <label>Address line 1<input required value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} /></label>
      <label>Address line 2 (optional)<input value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} /></label>
      <div className="form-two"><label>City<input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label><label>State<input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></label></div>
      <label>PIN code<input required inputMode="numeric" pattern="[0-9]{6}" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} /></label>
      <button className="btn-primary-custom" disabled={saving}>{saving ? "Saving…" : "Save address"}</button>
    </form><div className="saved-addresses"><h2>Saved addresses</h2>{loading ? <p>Loading addresses…</p> : addresses.length ? addresses.map((a) => <article className="saved-address" key={a.id}><div><MapPin size={18} /><b>{a.fullName}</b></div><p>{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} - {a.pincode}</p><small>{a.phone}</small><button className="remove-button" onClick={() => remove(a.id)}><Trash2 size={15} /> Delete</button></article>) : <div className="notice">You haven't saved an address yet.</div>}</div></div>
  </main><Footer /></>;
}
export default function Addresses() { return <ProtectedRoute><AddressContent /></ProtectedRoute>; }
