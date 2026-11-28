import { Link } from "react-router-dom";
export default function EmptyState({ title, message, action = "Explore furniture", to = "/products" }) {
  return <div className="empty-state"><div className="empty-icon">✦</div><h2>{title}</h2><p>{message}</p><Link className="btn-primary-custom" to={to}>{action}</Link></div>;
}
