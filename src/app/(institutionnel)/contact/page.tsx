import type { Metadata } from "next";

import { Breadcrumb } from "@/components/content/Breadcrumb";
import { InfoPanel } from "@/components/content/InfoPanel";
import { PageHeader } from "@/components/content/PageHeader";
import { Prose } from "@/components/content/Prose";
import { RelatedLinks } from "@/components/content/RelatedLinks";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "MEKAZONE — informations sur l'état de préparation du service client. Les coordonnées de contact ne sont pas encore publiées ; vous pouvez consulter les pages publiées du site.",
};

export default function ContactPage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Contact" }]} />
      <PageHeader
        eyebrow="MEKAZONE"
        title="Contact"
        intro="Le service client de MEKAZONE est en cours de préparation. Les coordonnées de contact officielles ne sont pas encore publiées."
      />
      <InfoPanel title="Service client en préparation" tone="info">
        À ce stade, aucune coordonnée de contact officielle n&apos;est publiée : pas
        d&apos;adresse e-mail de contact, pas de numéro de téléphone, pas de
        WhatsApp, pas d&apos;adresse de service client, pas d&apos;horaire ou de
        délai de réponse. Ces informations seront communiquées lorsqu&apos;elles
        auront été établies et confirmées.
      </InfoPanel>
      <Prose className="mt-8">
        <h2 className="font-heading text-xl font-bold text-noir md:text-2xl">
          Ce que vous pouvez consulter aujourd&apos;hui
        </h2>
        <p>
          En attendant que le service client soit opérationnel, les informations
          déjà publiées peuvent répondre à certaines de vos questions.
        </p>
        <ul className="list-disc pl-5">
          <li>l&apos;identité de MEKAZONE et son projet : page À propos ;</li>
          <li>les questions récurrentes sur la boutique et ses préparatifs : FAQ ;</li>
          <li>
            les informations communiquées sur la livraison : page Livraison ;
          </li>
          <li>les informations communiquées sur les retours : page Retours.</li>
        </ul>
        <p>
          Ces pages existent et sont accessibles, mais elles ne constituent pas une
          prise de contact avec un service client opérationnel.
        </p>

        <h2 className="mt-8 font-heading text-xl font-bold text-noir md:text-2xl">
          Ce qui sera communiqué quand les coordonnées seront confirmées
        </h2>
        <ul className="list-disc pl-5">
          <li>une adresse e-mail de contact ;</li>
          <li>un numéro de téléphone de contact ;</li>
          <li>un numéro WhatsApp, le cas échéant ;</li>
          <li>une adresse de service client ;</li>
          <li>les horaires et le délai de réponse habituel.</li>
        </ul>
        <p>
          Ces informations seront publiées uniquement une fois confirmées. Aucune
          adresse, aucun numéro et aucun horaire ne sera inventé en attendant.
        </p>
      </Prose>
      <RelatedLinks
        links={[
          { label: "À propos", href: "/a-propos" },
          { label: "FAQ", href: "/faq" },
          { label: "Livraison", href: "/livraison" },
          { label: "Retours et remboursements", href: "/retours" },
          { label: "Accueil", href: "/" },
        ]}
      />
    </>
  );
}
