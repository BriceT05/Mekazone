"use client";

import { useEffect, useState } from "react";
import { flyToCart } from "@/components/shop/motion";
import { useShop } from "@/components/shop/ShopProvider";
import { Icon } from "@/components/ui/Icon";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";

const secondary =
  "pressable inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 text-sm font-semibold text-noir ring-1 ring-inset ring-gris-fonce/35 hover:bg-gris-clair";

export function ProductActions({ id, title, soldOut, questionHref }: {
  id: string;
  title: string;
  soldOut: boolean;
  questionHref: string | null;
}) {
  const { addToCart } = useShop();
  const [added, setAdded] = useState(0);
  const [shared, setShared] = useState("");

  useEffect(() => {
    if (!added && !shared) return;
    const timer = window.setTimeout(() => {
      setAdded(0);
      setShared("");
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [added, shared]);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setShared("Lien copié");
      }
    } catch (error) {
      // Fermer la fenêtre de partage n'est pas une erreur.
      if ((error as Error).name !== "AbortError") setShared("Copie impossible");
    }
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={soldOut}
        onClick={(event) => {
          flyToCart(event.currentTarget.closest("[data-product]")?.querySelector<HTMLElement>("[data-product-photo]") ?? null);
          addToCart(id);
          setAdded((value) => value + 1);
        }}
        className={cn(
          "pressable inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-md text-base font-semibold text-white",
          soldOut ? "cursor-not-allowed bg-gris-fonce/60" : added ? "bg-noir" : "bg-bordeaux hover:bg-rouge",
        )}
      >
        {soldOut ? null : <Icon name={added ? "check" : "cart"} />}
        {soldOut ? "Épuisé" : added ? "Ajouté au panier" : "Ajouter au panier"}
      </button>
      <div className="flex flex-wrap gap-3">
        {questionHref ? (
          <a href={questionHref} target="_blank" rel="noopener noreferrer" className={secondary}>
            <WhatsAppIcon /> Poser une question
          </a>
        ) : null}
        <button type="button" onClick={share} className={secondary}>
          <span aria-live="polite">{shared || "Partager"}</span>
        </button>
      </div>
    </div>
  );
}
