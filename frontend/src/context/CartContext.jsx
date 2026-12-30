import React, { createContext, useCallback, useContext, useState } from 'react';

const CartContext = createContext();

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('tomspeed_cart'));
    if (!Array.isArray(saved)) return [];
    return saved.filter(i => typeof i?.id === 'string' && typeof i.nama === 'string' &&
      Number.isSafeInteger(i.harga) && i.harga > 0 && Number.isSafeInteger(i.stok) && i.stok > 0 &&
      Number.isSafeInteger(i.quantity) && i.quantity > 0)
      .map(i => ({ ...i, quantity: Math.min(i.quantity, i.stok) }));
  } catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  const save = useCallback(next => {
    setItems(next);
    try {
      localStorage.setItem('tomspeed_cart', JSON.stringify(next));
    } catch { /* Private browsing can disable storage. */ }
  }, []);

  const addItem = (product) => {
    const existing = items.find(i => i.id === product.id);
    if ((existing?.quantity ?? 0) >= product.stok) return;
    save(existing
      ? items.map(i => i.id === product.id ? { ...product, quantity: i.quantity + 1 } : i)
      : [...items, { ...product, quantity: 1 }]);
  };

  const removeItem = (productId) => {
    save(items.filter(i => i.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) { removeItem(productId); return; }
    save(items.map(i => i.id === productId ? { ...i, quantity: Math.min(quantity, i.stok) } : i));
  };

  const confirmPayment = useCallback(sessionId => {
    try {
      const pending = JSON.parse(sessionStorage.getItem('tomspeed_checkout'));
      if (pending?.sessionId !== sessionId) return;
      sessionStorage.removeItem('tomspeed_checkout');
      // A return from Stripe must never erase a newer cart from another tab.
      const current = readCart();
      save(JSON.stringify(pending.items) === JSON.stringify(current) ? [] : current);
    } catch { /* Keep the cart if the checkout snapshot cannot be verified. */ }
  }, [save]);

  const total = items.reduce((sum, i) => sum + i.harga * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, confirmPayment, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
