import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface CartItem {
  id: string;
  name_en: string;
  name_ar: string;
  price: number;
  currency: string;
  image_url: string | null;
  qty: number;
  stock: number;
}

interface Ctx {
  items: CartItem[];
  add: (i: Omit<CartItem, "qty">, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
}

const CartContext = createContext<Ctx | null>(null);
const KEY = "shop_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(KEY) : null;
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<Ctx>(() => ({
    items,
    add: (i, qty = 1) => setItems((prev) => {
      const ex = prev.find((p) => p.id === i.id);
      if (ex) return prev.map((p) => p.id === i.id ? { ...p, qty: Math.min(p.stock, p.qty + qty) } : p);
      return [...prev, { ...i, qty: Math.min(i.stock, qty) }];
    }),
    remove: (id) => setItems((p) => p.filter((x) => x.id !== id)),
    setQty: (id, qty) => setItems((p) => p.map((x) => x.id === id ? { ...x, qty: Math.max(1, Math.min(x.stock, qty)) } : x)),
    clear: () => setItems([]),
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: items.reduce((s, i) => s + i.qty * Number(i.price), 0),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
