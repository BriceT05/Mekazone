"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { useShop } from "./ShopProvider";

const VISIBLE_MS = 4500;

/**
 * Confirmation d'ajout au panier. L'annonce aux lecteurs d'écran passe par la région
 * aria-live du ShopProvider : ce bloc est donc purement visuel, avec un raccourci.
 */
export function CartToast() {
  const { lastAdded, clearLastAdded, cartOpen, setCartOpen } = useShop();

  useEffect(() => {
    if (!lastAdded) return;
    const timer = window.setTimeout(clearLastAdded, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [lastAdded, clearLastAdded]);

  if (!lastAdded || cartOpen) return null;
  const { product, key } = lastAdded;

  return (
    <div
      key={key}
      className="toast-in fixed inset-x-4 bottom-5 z-50 mx-auto flex max-w-md items-center gap-3 rounded-lg bg-noir p-3 text-white shadow-elevated ring-1 ring-white/15 sm:left-6 sm:right-auto sm:mx-0 sm:w-[26rem]"
    >
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-gris-clair">
        <Image src={product.image} alt="" fill sizes="56px" className="object-contain p-1" />
      </span>
      <span className="min-w-0 flex-1 text-sm leading-snug">
        <span className="block truncate font-semibold">{product.title}</span>
        <span className="flex items-center gap-1.5 text-white/80">
          <Icon name="check" className="h-4 w-4" /> Ajouté au panier
        </span>
      </span>
      <button
        type="button"
        onClick={() => {
          clearLastAdded();
          setCartOpen(true);
        }}
        className="pressable h-11 shrink-0 rounded-full bg-bordeaux px-4 text-sm font-semibold hover:bg-rouge focus-visible:outline-white"
      >
        Voir le panier
      </button>
    </div>
  );
}
