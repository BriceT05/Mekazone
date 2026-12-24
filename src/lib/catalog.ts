import { getCategoryLabel, homeCategories } from "@/data/home";
import { getUnitPrice, isSoldOut, type Product } from "@/types/product";

// Recherche, filtres et tri des produits : logique pure, partagée par l'accueil et la boutique.
// Les filtres vivent dans l'adresse (/boutique?categorie=…&tri=…) pour pouvoir être partagés.

export const SHOP_PATH = "/boutique";

export const sortOptions = [
  { value: "", label: "Les plus récents" },
  { value: "prix-croissant", label: "Prix : du moins cher au plus cher" },
  { value: "prix-decroissant", label: "Prix : du plus cher au moins cher" },
  { value: "nom", label: "Nom : de A à Z" },
] as const;

export type ShopFilters = {
  query: string;
  category: string | null;
  min: number | null;
  max: number | null;
  promo: boolean;
  available: boolean;
  sort: string;
};

/** Changements à écrire dans l'adresse ; `null` retire le filtre. */
export type FilterChanges = Partial<Record<"q" | "categorie" | "min" | "max" | "promo" | "dispo" | "tri", string | null>>;

/** Normalise un texte pour la recherche : minuscules, sans accents. */
export function normalizeSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

export function matchesSearch(product: Product, query: string): boolean {
  const words = normalizeSearch(query);
  if (!words) return true;
  const haystack = normalizeSearch(
    [product.title, getCategoryLabel(product.category), ...(product.keywords ?? [])].join(" "),
  );
  return words.split(/\s+/).every((word) => haystack.includes(word));
}

function readPrice(value: string | null): number | null {
  return value && /^\d{1,9}$/.test(value) ? Number(value) : null;
}

/** Lit les filtres de l'adresse ; une valeur inconnue est ignorée. */
export function readFilters(search: string): ShopFilters {
  const params = new URLSearchParams(search);
  const category = params.get("categorie");
  const sort = params.get("tri") ?? "";
  return {
    query: params.get("q") ?? "",
    category: homeCategories.some((item) => item.slug === category) ? category : null,
    min: readPrice(params.get("min")),
    max: readPrice(params.get("max")),
    promo: params.get("promo") === "1",
    available: params.get("dispo") === "1",
    sort: sortOptions.some((option) => option.value === sort) ? sort : "",
  };
}

export function applyChanges(search: string, changes: FilterChanges): string {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(changes)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  return params.toString();
}

export function shopHref(changes: FilterChanges = {}): string {
  const search = applyChanges("", changes);
  return search ? `${SHOP_PATH}?${search}` : SHOP_PATH;
}

export function isOnPromo(product: Product): boolean {
  return product.kind === "real" && Boolean(product.promoPrice);
}

export function filterProducts(products: Product[], filters: ShopFilters): Product[] {
  const found = products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false;
    if (filters.promo && !isOnPromo(product)) return false;
    if (filters.available && isSoldOut(product)) return false;
    if (filters.min !== null || filters.max !== null) {
      const price = getUnitPrice(product)?.amount;
      if (price === undefined || price < (filters.min ?? 0) || price > (filters.max ?? Infinity)) return false;
    }
    return matchesSearch(product, filters.query);
  });
  if (filters.sort === "nom") return found.sort((a, b) => a.title.localeCompare(b.title, "fr"));
  if (filters.sort === "prix-croissant" || filters.sort === "prix-decroissant") {
    const direction = filters.sort === "prix-croissant" ? 1 : -1;
    // Un produit sans prix passe toujours à la fin.
    const missing = direction * Infinity;
    return found
      .map((product) => ({ product, price: getUnitPrice(product)?.amount ?? missing }))
      .sort((a, b) => (a.price === b.price ? 0 : direction * (a.price - b.price)))
      .map((item) => item.product);
  }
  return found;
}
