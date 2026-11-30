import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/content/Breadcrumb";
import { FaqAccordion } from "@/components/content/FaqAccordion";
import { InfoPanel } from "@/components/content/InfoPanel";
import { PageHeader } from "@/components/content/PageHeader";
import { RelatedLinks } from "@/components/content/RelatedLinks";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Retrouvez les informations disponibles sur MEKAZONE, ses univers de produits et l'état de préparation de sa boutique en ligne au Sénégal.",
};

const faqGroups = [
  {
    title: "MEKAZONE et la boutique",
    items: [
      {
        question: "Qu'est-ce que MEKAZONE ?",
        answer: (
          <>
            <p>
              MEKAZONE est une boutique e-commerce mono-vendeur en préparation,
              consacrée aux pièces détachées, accessoires et équipements pour
              l&apos;automobile, la moto, les machines, l&apos;informatique et la
              téléphonie.
            </p>
            <p className="mt-3">
              Le positionnement présenté est celui de pièces, accessoires et
              équipements sélectionnés pour les passionnés et les professionnels.
            </p>
          </>
        ),
      },
      {
        question: "La boutique est-elle déjà ouverte ?",
        answer: (
          <p>
            Non. La boutique en ligne est en cours de préparation. Les
            informations commerciales sont publiées au fur et à mesure de leur
            confirmation.
          </p>
        ),
      },
      {
        question: "Quand la boutique sera-t-elle disponible ?",
        answer: (
          <p>
            Aucune date d&apos;ouverture n&apos;est confirmée à ce jour. Le statut
            de la boutique est mis à jour au fur et à mesure de la confirmation
            des informations commerciales.
          </p>
        ),
      },
      {
        question: "Quel est le marché visé par MEKAZONE ?",
        answer: (
          <p>
            MEKAZONE vise une clientèle au Sénégal : particuliers, mécaniciens,
            garages, techniciens, entreprises et revendeurs.
          </p>
        ),
      },
    ],
  },
  {
    title: "Produits et catalogue",
    items: [
      {
        question: "Quels univers de produits sont prévus ?",
        answer: (
          <p>
            Les univers prévus sont : Automobile, Moto, Machines et équipements,
            Informatique, Téléphonie, Accessoires et composants.
          </p>
        ),
      },
      {
        question: "Les produits affichés sont-ils déjà en vente ?",
        answer: (
          <p>
            Non. Les visuels et références affichés sont des exemples de
            présentation. La publication réelle dépend de la confirmation du
            catalogue, des prix et des stocks.
          </p>
        ),
      },
      {
        question: "Les prix affichés sont-ils définitifs ?",
        answer: (
          <p>
            Aucun prix réel n&apos;est publié à ce stade. Les produits présentés
            sont des exemples de présentation.
          </p>
        ),
      },
      {
        question: "Les produits présentés sont-ils disponibles en stock ?",
        answer: (
          <p>
            Aucun stock n&apos;est confirmé à ce jour. Les produits présentés sont
            des exemples de présentation.
          </p>
        ),
      },
      {
        question: "MEKAZONE dispose-t-il d'avis clients ?",
        answer: (
          <p>
            Aucun avis client n&apos;est publié. Les visuels de démonstration ne
            présentent pas d&apos;avis.
          </p>
        ),
      },
    ],
  },
  {
    title: "Commande, paiement, livraison et retours",
    items: [
      {
        question: "Peut-on passer commande aujourd'hui ?",
        answer: (
          <p>
            Non. Aucune procédure de commande n&apos;est actuellement disponible.
            La boutique est en préparation.
          </p>
        ),
      },
      {
        question: "Peut-on créer un compte client ?",
        answer: (
          <p>
            Non. La création de compte client n&apos;est pas encore disponible et
            relève d&apos;une étape ultérieure.
          </p>
        ),
      },
      {
        question: "Quels moyens de paiement sont acceptés ?",
        answer: (
          <p>
            Aucun moyen de paiement n&apos;est actuellement confirmé ni annoncé
            comme disponible. Le cahier des charges prévoit l&apos;étude de Wave,
            Orange Money, carte bancaire ou paiement à la livraison selon
            l&apos;éligibilité réelle.
          </p>
        ),
      },
      {
        question: "MEKAZONE livre-t-il déjà ?",
        answer: (
          <p>
            Le Sénégal est le marché visé. Les zones de livraison précises, les
            frais et les délais ne sont pas encore confirmés, et aucune
            livraison n&apos;est présentée comme opérationnelle.
          </p>
        ),
      },
      {
        question: "Quels sont les frais et délais de livraison ?",
        answer: (
          <p>
            Aucun frais ni délai de livraison n&apos;est confirmé à ce jour. Les
            modalités applicables seront communiquées lorsqu&apos;elles auront été
            établies et confirmées. Consultez la
            page{" "}
            <Link
              href="/livraison"
              className="font-medium text-bordeaux underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordeaux"
            >
              Livraison
            </Link>{" "}
            pour l&apos;état actuel des informations.
          </p>
        ),
      },
      {
        question: "Les retours et remboursements sont-ils possibles ?",
        answer: (
          <p>
            Les conditions de retour et de remboursement ne sont pas encore
            confirmées. Consultez la page{" "}
            <Link
              href="/retours"
              className="font-medium text-bordeaux underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bordeaux"
            >
              Retours et remboursements
            </Link>{" "}
            pour l&apos;état actuel des informations.
          </p>
        ),
      },
      {
        question: "Les produits sont-ils garantis ?",
        answer: (
          <p>
            Les conditions de garantie applicables ne sont pas encore confirmées.
          </p>
        ),
      },
    ],
  },
  {
    title: "Contact et pages institutionnelles",
    items: [
      {
        question: "Comment contacter MEKAZONE ?",
        answer: (
          <p>
            Aucune coordonnée n&apos;est confirmée à ce jour. Les informations de
            contact seront publiées après confirmation.
          </p>
        ),
      },
      {
        question: "Les pages CGV et mentions légales sont-elles disponibles ?",
        answer: (
          <p>
            Les pages CGV et mentions légales sont en préparation. Elles seront
            publiées après validation des informations légales.
          </p>
        ),
      },
      {
        question: "Où trouver les informations déjà publiées ?",
        answer: (
          <p>
            La page À propos présente les informations vérifiées sur MEKAZONE, et
            l&apos;accueil présente les univers de produits et le statut de la
            boutique.
          </p>
        ),
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "FAQ" }]} />
      <PageHeader
        eyebrow="MEKAZONE"
        title="Questions fréquentes"
        intro="Retrouvez les informations disponibles sur MEKAZONE, ses univers de produits et l'état de préparation de sa boutique en ligne au Sénégal."
      />
      <InfoPanel title="Statut de la boutique" tone="info">
        La boutique en ligne est en cours de préparation. Les informations
        commerciales sont publiées au fur et à mesure de leur confirmation.
      </InfoPanel>
      {faqGroups.map((group) => (
        <section key={group.title} className="mt-8">
          <h2 className="font-heading text-xl font-bold text-noir md:text-2xl">
            {group.title}
          </h2>
          <FaqAccordion items={group.items} className="mt-4" />
        </section>
      ))}
      <RelatedLinks
        links={[
          { label: "À propos", href: "/a-propos" },
          { label: "Accueil", href: "/" },
          { label: "Nos catégories", href: "/#categories-heading" },
        ]}
      />
    </>
  );
}
