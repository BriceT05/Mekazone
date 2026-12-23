"use client";

import { useCallback, useId, useRef } from "react";
import Image from "next/image";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { isOrderable, orderHref } from "@/lib/order";
import { getUnitPrice } from "@/types/product";
import { useShop } from "./ShopProvider";

// Vert foncé : texte blanc lisible (le vert clair de WhatsApp ne contraste pas assez).
const orderClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0f7050] text-base font-semibold text-white";

function WhatsAppIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 20.5l1.3-4.3a8.6 8.6 0 1 1 3.2 3.1z" />
      <path d="M9 8.3c-.8 3 3.700 7.400 6.700 6.700l.6-1.700-2.100-1-.9.9c-1.100-.5-2-1.400-2.500-2.500l.9-.9-1-2.100z" />
    </svg>
  );
}

/** Panier : quantités modifiables, total et commande par WhatsApp. */
export function CartDrawer({ whatsapp }: { whatsapp: string }) {
  const { cartOpen, setCartOpen } = useShop();
  if (!cartOpen) return null;
  return <CartDrawerPanel whatsapp={whatsapp} onClose={() => setCartOpen(false)} />;
}

function CartDrawerPanel({ whatsapp, onClose }: { whatsapp: string; onClose: () => void }) {
  const { lines, itemCount, subtotal, setQuantity, removeFromCart } = useShop();
  const href = orderHref(whatsapp, lines);
  const hasDemo = lines.some(({ product }) => product.kind === "demo");
  // Même total que dans le message : les exemples ne comptent pas.
  const orderTotal = lines
    .filter(({ product }) => isOrderable(product))
    .reduce((sum, { product, quantity }) => sum + (getUnitPrice(product)?.amount ?? 0) * quantity, 0);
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
            <span className="text-sm font-medium text-gris-fonce">{href ? "Total hors livraison" : "Sous-total"}</span>
            <span className="font-heading text-xl font-bold text-noir">{formatPrice(href ? orderTotal : subtotal)}</span>
          </div>
          <p className="text-xs leading-relaxed text-gris-fonce">
            {!whatsapp
              ? "La commande en ligne n'est pas encore ouverte."
              : href
                ? "Votre message est déjà écrit : il vous reste à l'envoyer. Nous confirmons ensuite la disponibilité, la livraison et le paiement."
                : null}
            {hasDemo ? " Les produits « démo » sont des exemples : ils ne peuvent pas être commandés." : null}
          </p>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={cn(orderClass, "pressable hover:bg-[#0d5f43]")}>
              <WhatsAppIcon /> Commander sur WhatsApp
            </a>
          ) : (
            <button type="button" disabled className={cn(orderClass, "cursor-not-allowed opacity-60")}>
              {whatsapp ? <><WhatsAppIcon /> Commander sur WhatsApp</> : "Commander — bientôt disponible"}
            </button>
          )}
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
