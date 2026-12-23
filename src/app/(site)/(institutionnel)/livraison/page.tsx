import type { Metadata } from "next";

import { Breadcrumb } from "@/components/content/Breadcrumb";
import { InfoPanel } from "@/components/content/InfoPanel";
import { PageHeader } from "@/components/content/PageHeader";
import { Prose } from "@/components/content/Prose";
import { RelatedLinks } from "@/components/content/RelatedLinks";
import { formatPrice } from "@/lib/format";
import { getShopData } from "@/lib/shop-data";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getShopData();
  return {
    title: "Livraison",
    description: settings.delivery_zones.length
      ? "Zones, prix et délais de livraison MEKAZONE au Sénégal."
      : "Livraison MEKAZONE : les zones, frais et délais ne sont pas encore confirmés.",
  };
}

export default async function LivraisonPage() {
  const { settings } = await getShopData();
  const zones = settings.delivery_zones;
  return (
    <>
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Livraison" }]} />
      <PageHeader
        title="Livraison"
        intro={
          zones.length
            ? "Où nous livrons, à quel prix et en combien de temps."
            : "La boutique en ligne est en préparation. Les modalités de livraison seront communiquées lorsqu'elles auront été établies."
        }
      />
      {zones.length ? (
        <table className="mb-8 w-full max-w-3xl border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-noir text-sm text-gris-fonce">
              <th scope="col" className="py-3 pr-3 font-semibold">Zone</th>
              <th scope="col" className="py-3 pr-3 font-semibold">Prix</th>
              <th scope="col" className="py-3 font-semibold">Délai</th>
            </tr>
          </thead>
          <tbody>
            {zones.map((zone, index) => (
              <tr key={index} className="border-b border-gris-fonce/15">
                <th scope="row" className="py-4 pr-3 font-semibold text-noir">{zone.name}</th>
                <td className="py-4 pr-3 font-semibold text-bordeaux">
                  {zone.price === null ? "Sur demande" : zone.price === 0 ? "Gratuit" : formatPrice(zone.price)}
                </td>
                <td className="py-4 text-gris-fonce">{zone.delay || "À confirmer"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      {settings.delivery_note ? (
        <p className="mb-8 max-w-3xl whitespace-pre-line text-base leading-relaxed text-noir">{settings.delivery_note}</p>
      ) : null}
      <InfoPanel title="Statut de la boutique" tone="info">
        La boutique en ligne est en cours de préparation. Aucune commande réelle
        ne peut être passée actuellement. Les informations commerciales sont
        publiées au fur et à mesure de leur confirmation.
      </InfoPanel>
      {zones.length ? null : <Prose className="mt-8">
        <h2 className="font-heading text-xl font-bold text-noir md:text-2xl">
          Marché visé
        </h2>
        <p>
          MEKAZONE vise le marché sénégalais. Le Sénégal est le marché visé par
          la boutique ; cela ne signifie pas que la livraison est déjà
          opérationnelle ni que l&apos;ensemble du territoire est desservi.
        </p>

        <h2 className="mt-8 font-heading text-xl font-bold text-noir md:text-2xl">
          État des informations de livraison
        </h2>
        <p>
          Aucune information logistique n&apos;est confirmée à ce jour. Les
          éléments suivants restent à établir :
        </p>
        <ul className="list-disc pl-5">
          <li>zones de livraison précisément desservies ;</li>
          <li>frais de livraison ;</li>
          <li>délais de livraison ;</li>
          <li>transporteur ou prestataire logistique ;</li>
          <li>mode de livraison à domicile, en point relais ou en retrait ;</li>
          <li>modalités de suivi des colis ;</li>
          <li>
            procédure en cas d&apos;absence, de retard ou de colis endommagé.
          </li>
        </ul>

        <h2 className="mt-8 font-heading text-xl font-bold text-noir md:text-2xl">
          Informations communiquées après confirmation
        </h2>
        <p>
          Lorsque les modalités de livraison auront été établies, les
          informations suivantes pourront être communiquées :
        </p>
        <ul className="list-disc pl-5">
          <li>zones desservies ;</li>
          <li>frais par zone et éventuel seuil de gratuité ;</li>
          <li>délais exprimés en clair ;</li>
          <li>modes de livraison disponibles ;</li>
          <li>transporteur ou partenaire logistique ;</li>
          <li>modalités de suivi ;</li>
          <li>procédure applicable en cas de problème.</li>
        </ul>
        <p>
          Ces éléments ne constituent pas des prestations garanties tant qu&apos;ils
          n&apos;ont pas été confirmés et publiés.
        </p>

        <h2 className="mt-8 font-heading text-xl font-bold text-noir md:text-2xl">
          Informations déjà disponibles
        </h2>
        <p>
          La page À propos présente les informations vérifiées sur MEKAZONE, et
          la FAQ répond aux questions disponibles sur la boutique, les produits
          et l&apos;état de préparation.
        </p>
      </Prose>}
      <RelatedLinks
        links={[
          { label: "À propos", href: "/a-propos" },
          { label: "FAQ", href: "/faq" },
          { label: "Retours et remboursements", href: "/retours" },
          { label: "Accueil", href: "/" },
        ]}
      />
    </>
  );
}
