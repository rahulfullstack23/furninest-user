import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const CART_KEY = "furninest_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(saved)
        ? saved.filter((item) =>
          item && item.id != null &&
          Number.isFinite(Number(item.cartQuantity)) &&
          Number.isFinite(Number(item.availableQuantity)))
        : [];
    }
    catch { return []; }
  });

  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(items)), [items]);

  const addToCart = (product, quantity = 1) => {
    setItems((current) => {
      const found = current.find((item) => item.id === product.id);
      const available = Math.max(0, Number(product.quantity || 0));
      const requestedQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
      if (available < 1) return current;
      if (found) {
        return current.map((item) => item.id === product.id
          ? { ...item, cartQuantity: Math.min(available, Number(item.cartQuantity) + requestedQuantity) }
          : item);
      }
      return [...current, {
        id: product.id,
        name: product.name,
        price: Number(product.price || 0),
        image: product.images?.[0] || product.image || "",
        availableQuantity: available,
        cartQuantity: Math.min(available, requestedQuantity),
      }];
    });
  };

  const updateQuantity = (id, quantity) => {
    setItems((current) => current.map((item) => item.id === id
      ? { ...item, cartQuantity: Math.max(1, Math.min(item.availableQuantity, Number(quantity) || 1)) }
      : item));
  };

  const removeFromCart = (id) => setItems((current) => current.filter((item) => item.id !== id));
  const clearCart = () => setItems([]);
  const count = items.reduce((sum, item) => sum + item.cartQuantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.cartQuantity, 0);

  const value = useMemo(() => ({
    items, count, total, addToCart, updateQuantity, removeFromCart, clearCart,
  }), [items, count, total]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
