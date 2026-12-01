import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  id: string;
  nombre: string;
  precio: number;
  q: number;
  stock: number;
  categoria: string;
  imagen: string | null;
};

type CartContextValue = {
  cart: CartItem[];
  count: number;
  total: number;
  add: (item: Omit<CartItem, "q">, toast?: (msg: string) => void) => void;
  setQty: (id: string, delta: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "olivia-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setCart(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart, ready]);

  const add = useCallback(
    (item: Omit<CartItem, "q">, toast?: (msg: string) => void) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === item.id);
        if (existing) {
          if (existing.q >= item.stock) {
            toast?.("Sin stock suficiente");
            return prev;
          }
          toast?.("Agregado al carrito");
          return prev.map((i) =>
            i.id === item.id ? { ...i, q: i.q + 1, stock: item.stock } : i,
          );
        }
        if (item.stock < 1) {
          toast?.("Sin stock");
          return prev;
        }
        toast?.("Agregado al carrito");
        return [...prev, { ...item, q: 1 }];
      });
    },
    [],
  );

  const setQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.id !== id) return i;
          const next = i.q + delta;
          if (delta > 0 && next > i.stock) return i;
          return { ...i, q: next };
        })
        .filter((i) => i.q > 0),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => setCart([]), []);

  const count = cart.reduce((s, i) => s + i.q, 0);
  const total = cart.reduce((s, i) => s + i.precio * i.q, 0);

  return (
    <CartContext.Provider
      value={{ cart, count, total, add, setQty, remove, clear }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
