import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

// The cart lives in the browser (saved in localStorage so a refresh does not empty it).
// Only when the student presses "Place order" does it go to the server.
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')) || []; } catch { return []; }
  });

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(items)); }, [items]);

  const add = (item) =>
    setItems((cur) => {
      const found = cur.find((i) => i.id === item.id);
      if (found) return cur.map((i) => (i.id === item.id ? { ...i, qty: Math.min(i.qty + 1, 20) } : i));
      return [...cur, { id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl, qty: 1 }];
    });

  // qty 0 removes the item
  const setQty = (id, qty) =>
    setItems((cur) => cur.flatMap((i) => (i.id !== id ? [i] : qty < 1 ? [] : [{ ...i, qty: Math.min(qty, 20) }])));

  const remove = (id) => setItems((cur) => cur.filter((i) => i.id !== id));
  const clear = () => setItems([]);

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, total, count }}>
      {children}
    </CartContext.Provider>
  );
}
