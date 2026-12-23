"use client";

import type { useRouter } from "next/navigation";

type Router = ReturnType<typeof useRouter>;

export const PRODUCTS_ANCHOR_ID = "produits";

/** Amène l'utilisateur sur la grille des produits, depuis n'importe quelle page. */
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
