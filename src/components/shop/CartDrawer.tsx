"use client";

import { useCallback, useId, useRef } from "react";
import Image from "next/image";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { formatPrice } from "@/lib/format";
import { getUnitPrice } from "@/types/product";
import { useShop } from "./ShopProvider";

/** Panier : quantités modifiables, sous-total, aucune commande possible. */
export function CartDrawer() {
  const { cartOpen, setCartOpen } = useShop();
  if (!cartOpen) return null;
  return <CartDrawerPanel onClose={() => setCartOpen(false)} />;
}

function CartDrawerPanel({ onClose }: { onClose: () => void }) {
  const { lines, itemCount, subtotal, setQuantity, removeFromCart } = useShop();
  const id = useId();
  // Le déclencheur est l'élément qui avait le focus à l'ouverture (bouton Panier ou
  // bouton « Ajouter au panier ») : le focus y revient à la fermeture.
  const triggerRef = useRef<HTMLElement | null>(
    typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null,
  );
  const close = useCallback(() => onClose(), [onClose]);

  return (
    <Drawer
      id={id}
      title={`Panier (${itemCount})`}
      side="right"
      onClose={close}
      triggerRef={triggerRef}
      footer={
        <div className="space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-gris-fonce">Sous-total</span>
            <span className="font-heading text-xl font-bold text-noir">{formatPrice(subtotal)}</span>
          </div>
          <p className="text-xs leading-relaxed text-gris-fonce">
            La commande en ligne n&apos;est pas encore ouverte.
            {lines.some(({ product }) => product.kind === "demo") ? " Les produits « démo » ont un prix fictif." : null}
          </p>
          <button
            type="button"
            disabled
            className="inline-flex h-12 w-full items-center justify-center rounded-md bg-bordeaux text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            Commander — bientôt disponible
          </button>
        </div>
      }
    >
      {lines.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <Image src="/images/illustrations/empty-cart.svg" alt="" width={160} height={160} />
          <p className="mt-4 font-heading text-lg font-bold text-noir">Votre panier est vide</p>
          <p className="mt-1 text-sm text-gris-fonce">
            Ajoutez des produits depuis l&apos;accueil.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-gris-fonce/10">
          {lines.map(({ product, quantity }) => {
            const unit = getUnitPrice(product)?.amount ?? 0;
            return (
              <li key={product.id} className="flex gap-4 p-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-gris-fonce/10 bg-white">
                  <Image src={product.image} alt="" fill sizes="80px" className="object-contain p-2" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-sm font-semibold leading-snug text-noir">{product.title}</p>
                  <p className="mt-0.5 text-xs text-gris-fonce">{formatPrice(unit)}
                    {product.kind === "demo" ? " (prix démo)" : null}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-md border border-gris-fonce/20">
                      <button
                        type="button"
                        aria-label={`Diminuer la quantité de ${product.title}`}
                        onClick={() => setQuantity(product.id, quantity - 1)}
                        className="inline-flex h-9 w-9 items-center justify-center text-noir hover:bg-gris-clair"
                      >
                        <Icon name="minus" className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
                        <span className="sr-only">Quantité : </span>
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Augmenter la quantité de ${product.title}`}
                        onClick={() => setQuantity(product.id, quantity + 1)}
                        className="inline-flex h-9 w-9 items-center justify-center text-noir hover:bg-gris-clair"
                      >
                        <Icon name="plus" className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Retirer ${product.title} du panier`}
                      onClick={() => removeFromCart(product.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md text-gris-fonce hover:bg-gris-clair hover:text-bordeaux"
                    >
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Drawer>
  );
}
