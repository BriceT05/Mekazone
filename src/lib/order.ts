import { formatPrice } from "@/lib/format";
import { getUnitPrice, isSoldOut, type Product } from "@/types/product";
import { whatsappHref, type SiteSettings } from "@/types/settings";

/** La commande est ouverte dès qu'un numéro WhatsApp et un vrai produit en stock existent. */
export function canOrder(settings: SiteSettings, products: Product[]): boolean {
  return Boolean(settings.whatsapp) && products.some(isOrderable);
}

/** Un produit d'exemple a un prix fictif : il ne part jamais dans une commande. */
export function isOrderable(product: Product): boolean {
  return product.kind === "real" && !isSoldOut(product);
}

/** Lien WhatsApp avec le contenu du panier déjà écrit ; null si rien n'est commandable. */
export function orderHref(whatsapp: string, lines: { product: Product; quantity: number }[]): string | null {
  const orderable = lines.filter((line) => isOrderable(line.product));
  if (!whatsapp || orderable.length === 0) return null;
  const price = (amount: number) => formatPrice(amount).replace(/\s/g, " ");
  const amount = (line: (typeof orderable)[number]) => (getUnitPrice(line.product)?.amount ?? 0) * line.quantity;
  const message = [
    "Bonjour MEKAZONE, je souhaite commander :",
    "",
    ...orderable.map((line) => `- ${line.quantity} x ${line.product.title} : ${price(amount(line))}`),
    "",
    `Total hors livraison : ${price(orderable.reduce((sum, line) => sum + amount(line), 0))}`,
    "",
    "Mon nom : ",
    "Mon adresse de livraison : ",
  ].join("\n");
  return `${whatsappHref(whatsapp)}?text=${encodeURIComponent(message)}`;
}
