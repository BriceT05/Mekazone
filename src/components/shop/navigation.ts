"use client";

import type { useRouter } from "next/navigation";
import { applyChanges, SHOP_PATH, type FilterChanges } from "@/lib/catalog";

type Router = ReturnType<typeof useRouter>;

export const PRODUCTS_ANCHOR_ID = "produits";

/** Écrit les filtres dans l'adresse de la boutique, sans recharger ni remplir l'historique. */
export function replaceShopFilters(changes: FilterChanges): string {
  const search = applyChanges(window.location.search, changes);
  window.history.replaceState(null, "", search ? `${SHOP_PATH}?${search}` : SHOP_PATH);
  return search;
}

/** Amène l'utilisateur sur la grille des produits de l'accueil. */
export function goToProducts(router: Router, pathname: string) {
  if (pathname !== "/") {
    router.push(`/#${PRODUCTS_ANCHOR_ID}`);
    return;
  }
  const target = document.getElementById(PRODUCTS_ANCHOR_ID);
  if (!target) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
