import { InfoPanel } from "@/components/content/InfoPanel";
import { canOrder } from "@/lib/order";
import { getShopData } from "@/lib/shop-data";

/** État de la boutique, identique sur toutes les pages d'information. */
export async function ShopStatus({ className }: { className?: string }) {
  const { products, settings } = await getShopData();
  return canOrder(settings, products) ? (
    <InfoPanel title="Comment commander ?" className={className}>
      Ajoutez vos produits au panier, puis choisissez « Commander sur WhatsApp ». Nous confirmons avec vous la
      disponibilité, la livraison et le paiement.
    </InfoPanel>
  ) : (
    <InfoPanel title="Statut de la boutique" className={className}>
      La boutique en ligne est en cours de préparation. Aucune commande ne peut être passée actuellement.
    </InfoPanel>
  );
}
