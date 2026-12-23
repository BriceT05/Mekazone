"use client";

import { flushSync } from "react-dom";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Applique un changement d'état dans une transition de vue (si le navigateur le permet). */
export function withViewTransition(update: () => void) {
  if (reducedMotion() || typeof document.startViewTransition !== "function") {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}

/** Fait voler la photo du produit jusqu'au bouton Panier visible à l'écran. */
export function flyToCart(source: HTMLElement | null) {
  if (!source || reducedMotion()) return;
  const from = source.getBoundingClientRect();
  const target = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]"))
    .map((element) => element.getBoundingClientRect())
    .find((rect) => rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight);
  if (!target) return;

  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: "0",
    zIndex: "70",
    pointerEvents: "none",
  });
  document.body.append(ghost);

  const dx = target.left + target.width / 2 - (from.left + from.width / 2);
  const dy = target.top + target.height / 2 - (from.top + from.height / 2);
  ghost
    .animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.75 - 40}px) scale(0.5)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0.3 },
      ],
      { duration: 700, easing: "cubic-bezier(0.45, 0, 0.3, 1)" },
    )
    .finished.catch(() => undefined)
    .finally(() => ghost.remove());
}
