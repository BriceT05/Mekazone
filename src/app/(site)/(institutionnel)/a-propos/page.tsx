import type { Metadata } from "next";

import { Breadcrumb } from "@/components/content/Breadcrumb";
import { PageHeader } from "@/components/content/PageHeader";
import { Prose } from "@/components/content/Prose";
import { RelatedLinks } from "@/components/content/RelatedLinks";
import { ShopStatus } from "@/components/content/ShopStatus";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "MEKAZONE : pièces et accessoires pour l’auto et la moto, électronique et quincaillerie.",
};

export default function AProposPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "À propos" }]} />
      <PageHeader
        title="À propos de MEKAZONE"
        intro="MEKAZONE est une boutique e-commerce mono-vendeur consacrée aux pièces et accessoires pour l’auto et la moto, à l’électronique et à la quincaillerie."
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
          Les univers présentés sont : Automobile, Moto, Électronique,
          Accessoires et composants, Quincaillerie.
        </p>
      </Prose>
      <ShopStatus className="mt-10" />
      <RelatedLinks
        links={[
          { label: "Accueil", href: "/" },
          { label: "Nos catégories", href: "/#categories-heading" },
        ]}
      />
    </>
  );
}
