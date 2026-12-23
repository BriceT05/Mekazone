"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getUnitPrice, isSoldOut, type Product } from "@/types/product";

// État partagé de la boutique : produits, panier (persisté dans le navigateur), recherche
// et filtre de catégorie. Aucune commande ne peut encore être passée.

const STORAGE_KEY = "mekazone-demo-cart";
const MAX_QUANTITY = 99;

export type CartLine = { product: Product; quantity: number };

type ShopContextValue = {
  products: Product[];
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  addToCart: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  category: string | null;
  setCategory: (slug: string | null) => void;
  /** Message annoncé aux lecteurs d'écran (région aria-live). */
  announcement: string;
  /** Dernier produit ajouté : alimente la confirmation visuelle. */
  lastAdded: { product: Product; key: number } | null;
  clearLastAdded: () => void;
};

const ShopContext = createContext<ShopContextValue | null>(null);

function readStoredCart(productsById: Map<string, Product>): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const result: Record<string, number> = {};
    for (const [id, quantity] of Object.entries(parsed)) {
      // Seuls les produits encore en vente et des quantités entières valides sont conservés.
      const product = productsById.get(id);
      if (product && !isSoldOut(product) && Number.isInteger(quantity) && (quantity as number) > 0) {
        result[id] = Math.min(quantity as number, MAX_QUANTITY);
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function ShopProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const productsById = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [lastAdded, setLastAdded] = useState<ShopContextValue["lastAdded"]>(null);
  const clearLastAdded = useCallback(() => setLastAdded(null), []);

  // Lecture différée après l'hydratation : le rendu serveur et le premier rendu
  // client restent identiques (panier vide), puis le panier stocké est restauré.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronisation unique avec localStorage
    setQuantities(readStoredCart(productsById));
    setHydrated(true);
  }, [productsById]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      // Stockage indisponible (navigation privée, quota) : le panier reste en mémoire.
    }
  }, [quantities, hydrated]);

  const addToCart = useCallback((productId: string) => {
    const product = productsById.get(productId);
    if (!product || isSoldOut(product)) return;
    setQuantities((current) => ({
      ...current,
      [productId]: Math.min((current[productId] ?? 0) + 1, MAX_QUANTITY),
    }));
    setAnnouncement(`${product.title} ajouté au panier.`);
    setLastAdded((previous) => ({ product, key: (previous?.key ?? 0) + 1 }));
  }, [productsById]);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setQuantities((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[productId];
      else next[productId] = Math.min(Math.floor(quantity), MAX_QUANTITY);
      return next;
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    const product = productsById.get(productId);
    setQuantities((current) => {
      const next = { ...current };
      delete next[productId];
      return next;
    });
    if (product) setAnnouncement(`${product.title} retiré du panier.`);
  }, [productsById]);

  const value = useMemo<ShopContextValue>(() => {
    const lines: CartLine[] = [];
    for (const [id, quantity] of Object.entries(quantities)) {
      const product = productsById.get(id);
      if (product) lines.push({ product, quantity });
    }
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = lines.reduce(
      (sum, line) => sum + (getUnitPrice(line.product)?.amount ?? 0) * line.quantity,
      0,
    );
    return {
      products,
      lines,
      itemCount,
      subtotal,
      addToCart,
      setQuantity,
      removeFromCart,
      cartOpen,
      setCartOpen,
      query,
      setQuery,
      category,
      setCategory,
      announcement,
      lastAdded,
      clearLastAdded,
    };
  }, [products, productsById, quantities, addToCart, setQuantity, removeFromCart, cartOpen, query, category, announcement, lastAdded, clearLastAdded]);

  return (
    <ShopContext.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite" data-live-region>
        {announcement}
      </p>
    </ShopContext.Provider>
  );
}

export function useShop(): ShopContextValue {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop doit être utilisé dans <ShopProvider>.");
  return context;
}

/** Normalise un texte pour la recherche : minuscules, sans accents. */
export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}
