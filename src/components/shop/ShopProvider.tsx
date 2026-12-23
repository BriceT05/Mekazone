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
import { homeProducts } from "@/data/home";
import { getUnitPrice, type Product } from "@/types/product";

// État partagé de la boutique de démonstration : panier (persisté dans le navigateur),
// recherche et filtre de catégorie. Aucune donnée n'est envoyée à un serveur et aucune
// commande ne peut être passée : c'est une démonstration des parcours de la maquette.

const STORAGE_KEY = "mekazone-demo-cart";
const MAX_QUANTITY = 99;

export type CartLine = { product: Product; quantity: number };

type ShopContextValue = {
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

const productsById = new Map(homeProducts.map((product) => [product.id, product]));

function readStoredCart(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const result: Record<string, number> = {};
    for (const [id, quantity] of Object.entries(parsed)) {
      // Seuls les produits connus et des quantités entières valides sont conservés.
      if (productsById.has(id) && Number.isInteger(quantity) && (quantity as number) > 0) {
        result[id] = Math.min(quantity as number, MAX_QUANTITY);
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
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
    setQuantities(readStoredCart());
    setHydrated(true);
  }, []);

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
    if (!product) return;
    setQuantities((current) => ({
      ...current,
      [productId]: Math.min((current[productId] ?? 0) + 1, MAX_QUANTITY),
    }));
    setAnnouncement(`${product.title} ajouté au panier.`);
    setLastAdded((previous) => ({ product, key: (previous?.key ?? 0) + 1 }));
  }, []);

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
  }, []);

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
  }, [quantities, addToCart, setQuantity, removeFromCart, cartOpen, query, category, announcement, lastAdded, clearLastAdded]);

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
