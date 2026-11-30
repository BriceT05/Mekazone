import type { Metadata } from "next";

import { Breadcrumb } from "@/components/content/Breadcrumb";
import { InfoPanel } from "@/components/content/InfoPanel";
import { PageHeader } from "@/components/content/PageHeader";
import { Prose } from "@/components/content/Prose";
import { RelatedLinks } from "@/components/content/RelatedLinks";

export const metadata: Metadata = {
  title: "Retours et remboursements",
  description:
    "Informations sur l'état de préparation des conditions de retour et de remboursement MEKAZONE. Aucune politique commerciale de retour n'est confirmée à ce jour.",
};

export default function RetoursPage() {
  return (
    <>
      <Breadcrumb
        items={[{ label: "Accueil", href: "/" }, { label: "Retours et remboursements" }]}
      />
      <PageHeader
        eyebrow="MEKAZONE"
        title="Retours et remboursements"
        intro="La boutique est en préparation. Les conditions de retour, d'échange et de remboursement seront communiquées après validation."
      />
      <InfoPanel title="Statut de la boutique" tone="info">
        La boutique en ligne est en cours de préparation. Aucune commande réelle
        ne peut être passée actuellement. Les informations commerciales sont
        publiées au fur et à mesure de leur confirmation.
      </InfoPanel>
      <Prose className="mt-8">
        <h2 className="font-heading text-xl font-bold text-noir md:text-2xl">
          Aucune politique commerciale de retour publiée
        </h2>
        <p>
          Aucune politique commerciale de retour, d&apos;échange ou de
          remboursement n&apos;est confirmée à ce jour. L&apos;absence actuelle
          d&apos;une politique commerciale publiée ne supprime pas les droits
          éventuellement applicables au consommateur. Les conditions
          contractuelles et les garanties applicables feront l&apos;objet des
          vérifications nécessaires avant toute publication juridique.
        </p>

        <h2 className="mt-8 font-heading text-xl font-bold text-noir md:text-2xl">
          Éléments non confirmés
        </h2>
        <p>
          Les points suivants ne sont pas établis et ne sont présentés comme
          applicables à aucune commande :
        </p>
        <ul className="list-disc pl-5">
          <li>délai de retour ou de rétractation ;</li>
          <li>conditions d&apos;état et d&apos;emballage ;</li>
          <li>produits exclus ;</li>
          <li>procédure de déclaration et d&apos;expédition ;</li>
          <li>frais de retour ;</li>
          <li>adresse de retour ;</li>
          <li>délai et moyen de remboursement ;</li>
          <li>échange plutôt que remboursement ;</li>
          <li>garanties commerciales ;</li>
          <li>
            articulation avec les garanties légales et fabricant.
          </li>
        </ul>

        <h2 className="mt-8 font-heading text-xl font-bold text-noir md:text-2xl">
          Informations communiquées après confirmation
        </h2>
        <p>
          Lorsque les conditions de retour auront été établies et validées, les
          informations suivantes pourront être communiquées :
        </p>
        <ul className="list-disc pl-5">
          <li>délai et conditions de retour ;</li>
          <li>produits exclus ;</li>
          <li>procédure étape par étape ;</li>
          <li>frais de retour ;</li>
          <li>modalités de remboursement ;</li>
          <li>conditions d&apos;échange ;</li>
          <li>garanties applicables.</li>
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
      </Prose>
      <RelatedLinks
        links={[
          { label: "À propos", href: "/a-propos" },
          { label: "FAQ", href: "/faq" },
          { label: "Livraison", href: "/livraison" },
          { label: "Accueil", href: "/" },
        ]}
      />
    </>
  );
}
