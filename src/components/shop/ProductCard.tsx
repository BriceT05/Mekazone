"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { flyToCart } from "@/components/shop/motion";
import { useShop } from "@/components/shop/ShopProvider";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { productHref } from "@/lib/product-url";
import { getUnitPrice, isSoldOut, type Product } from "@/types/product";

/** Carte produit : toute la carte ouvre la page du produit, sauf le bouton du panier. */
export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useShop();
  const [justAdded, setJustAdded] = useState(0);
  const photoRef = useRef<HTMLDivElement>(null);
  const price = getUnitPrice(product);
  const promo = product.kind === "real" && product.promoPrice ? product : null;
  const soldOut = isSoldOut(product);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(0), 1600);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg bg-white ring-1 ring-gris-fonce/15 transition-shadow duration-300 hover:shadow-elevated">
      <div className="relative bg-white p-4 sm:p-5">
        <div ref={photoRef} className="relative aspect-square w-full">
          <Image
            src={product.image}
            alt={product.imageAlt ?? product.title}
            fill
            sizes="(min-width: 1280px) 240px, (min-width: 768px) 30vw, 45vw"
            className={cn(
              "object-contain transition-transform duration-500 ease-out-strong group-hover:-translate-y-1.5 group-hover:scale-[1.04] motion-reduce:transition-none",
              // Photos détourées du site seulement : sur une photo envoyée, l'ombre dessinerait un cadre.
              product.image.startsWith("/images/products/") && "drop-shadow-[0_14px_12px_rgb(0_0_0/0.22)]",
            )}
          />
        </div>
        {product.kind === "demo" ? (
          <span className="absolute right-3 top-3 rounded-sm bg-rouge px-2 py-0.5 text-xs font-bold text-white">
            Démo
          </span>
        ) : null}
        {soldOut || promo ? (
          <span className={cn("absolute right-3 top-3 rounded-sm px-2 py-0.5 text-xs font-bold text-white", soldOut ? "bg-gris-fonce" : "bg-rouge")}>
            {soldOut ? "Épuisé" : "Promo"}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="font-body text-sm font-medium leading-snug tracking-normal text-noir sm:text-[15px]">
          <Link href={productHref(product)} className="after:absolute after:inset-0 after:z-[1] after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-bordeaux">
            {product.title}
          </Link>
        </h3>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          <span className="font-heading text-lg font-bold text-bordeaux sm:text-xl">
            {price ? formatPrice(price.amount) : "Prix à venir"}
          </span>
          {product.kind === "demo" && price ? <span className="text-xs text-gris-fonce">prix démo</span> : null}
          {promo ? (
            <s className="text-sm text-gris-fonce">
              <span className="sr-only">Ancien prix : </span>
              {formatPrice(promo.price.amount)}
            </s>
          ) : null}
        </p>
        <button
          type="button"
          disabled={soldOut}
          aria-label={soldOut ? `Épuisé : ${product.title}` : `Ajouter au panier : ${product.title}`}
          onClick={() => {
            flyToCart(photoRef.current);
            addToCart(product.id);
            setJustAdded((value) => value + 1);
          }}
          className={cn(
            "pressable relative z-[2] mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md text-[13px] font-semibold text-white sm:text-sm",
            soldOut ? "cursor-not-allowed bg-gris-fonce/60" : justAdded ? "bg-noir" : "bg-bordeaux hover:bg-rouge",
          )}
        >
          {soldOut ? null : <Icon name={justAdded ? "check" : "cart"} className="h-4 w-4 max-[399px]:hidden" />}
          {soldOut ? "Épuisé" : justAdded ? "Ajouté" : "Ajouter au panier"}
        </button>
      </div>
    </article>
  );
}
