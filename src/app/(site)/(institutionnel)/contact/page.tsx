import type { Metadata } from "next";

import { Breadcrumb } from "@/components/content/Breadcrumb";
import { InfoPanel } from "@/components/content/InfoPanel";
import { PageHeader } from "@/components/content/PageHeader";
import { RelatedLinks } from "@/components/content/RelatedLinks";
import { getShopData } from "@/lib/shop-data";
import { hasContact, telHref, whatsappHref } from "@/types/settings";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getShopData();
  return {
    title: "Contact",
    description: hasContact(settings)
      ? "Contactez MEKAZONE : toutes les coordonnées de la boutique."
      : "MEKAZONE : les coordonnées de contact ne sont pas encore publiées.",
  };
}

export default async function ContactPage() {
  const { settings } = await getShopData();
  const rows: { label: string; value: string; href?: string }[] = [
    { label: "Téléphone", value: settings.phone, href: telHref(settings.phone) },
    { label: "WhatsApp", value: settings.whatsapp, href: whatsappHref(settings.whatsapp) },
    { label: "E-mail", value: settings.email, href: `mailto:${settings.email}` },
    { label: "Adresse", value: settings.address },
    { label: "Horaires", value: settings.hours },
  ].filter((row) => row.value);

  return (
    <>
      <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Contact" }]} />
      <PageHeader
        title="Contact"
        intro={
          hasContact(settings)
            ? "Une question sur une pièce ou un produit ? Voici comment nous joindre."
            : "Les coordonnées de MEKAZONE ne sont pas encore publiées."
        }
      />
      {hasContact(settings) ? (
        <dl className="max-w-3xl divide-y divide-gris-fonce/15 border-y border-gris-fonce/15">
          {rows.map((row) => (
            <div key={row.label} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr] sm:items-baseline">
              <dt className="text-base text-gris-fonce">{row.label}</dt>
              <dd className="break-words font-heading text-xl font-semibold text-noir">
                {row.href ? (
                  <a
                    href={row.href}
                    {...(row.label === "WhatsApp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="text-bordeaux underline-offset-4 hover:underline"
                  >
                    {row.value}
                  </a>
                ) : (
                  row.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <InfoPanel title="Service client en préparation">
          Les coordonnées seront publiées ici dès qu&apos;elles seront confirmées. En attendant, la FAQ répond aux
          questions les plus courantes.
        </InfoPanel>
      )}
      <RelatedLinks
        links={[
          { label: "FAQ", href: "/faq" },
          { label: "Livraison", href: "/livraison" },
          { label: "Retours et remboursements", href: "/retours" },
          { label: "À propos", href: "/a-propos" },
        ]}
      />
    </>
  );
}
