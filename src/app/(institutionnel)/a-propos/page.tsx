import type { Metadata } from "next";

import { Breadcrumb } from "@/components/content/Breadcrumb";
import { InfoPanel } from "@/components/content/InfoPanel";
import { PageHeader } from "@/components/content/PageHeader";
import { Prose } from "@/components/content/Prose";
import { RelatedLinks } from "@/components/content/RelatedLinks";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "MEKAZONE : pièces, accessoires et équipements pour l’automobile, la moto, les machines, l’informatique et la téléphonie. Boutique en ligne en préparation.",
};

export default function AProposPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "À propos" }]} />
      <PageHeader
        eyebrow="MEKAZONE"
        title="À propos de MEKAZONE"
        intro="MEKAZONE est une boutique e-commerce mono-vendeur en préparation, consacrée aux pièces détachées, accessoires et équipements pour l’automobile, la moto, les machines, l’informatique et la téléphonie."
      />
      <Prose>
        <p>
          Le positionnement présenté est celui de pièces, accessoires et équipements
          sélectionnés pour les passionnés et les professionnels.
        </p>
        <p>
          Le cahier des charges vise une clientèle au Sénégal : particuliers,
          mécaniciens, garages, techniciens, entreprises et revendeurs.
        </p>
        <p>
          Les univers présentés sont : Automobile, Moto, Machines et équipements,
          Informatique, Téléphonie, Accessoires et composants.
        </p>
      </Prose>
      <InfoPanel title="Statut de la boutique" tone="info">
        La boutique en ligne est en cours de préparation. Les informations
        commerciales (coordonnées, livraison, retours, paiements) seront publiées
        au fur et à mesure de leur confirmation.
      </InfoPanel>
      <RelatedLinks
        links={[
          { label: "Accueil", href: "/" },
          { label: "Nos catégories", href: "/#categories-heading" },
        ]}
      />
    </>
  );
}
