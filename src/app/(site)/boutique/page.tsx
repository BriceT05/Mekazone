import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/content/Breadcrumb";
import { Boutique, BoutiqueFromUrl } from "@/components/shop/Boutique";
import { Container } from "@/components/ui/Container";
import { SHOP_PATH } from "@/lib/catalog";

const description = "Tous les produits MEKAZONE, à filtrer par catégorie, prix et disponibilité.";

export const metadata: Metadata = {
  title: "Boutique",
  description,
  // Les versions filtrées de la page ne comptent que pour une seule dans Google.
  alternates: { canonical: SHOP_PATH },
  openGraph: {
    title: "Boutique",
    description,
    url: SHOP_PATH,
    siteName: "MEKAZONE",
    type: "website",
    locale: "fr_SN",
    images: [{ url: "/og/og-accueil.jpg", width: 1200, height: 630, alt: "MEKAZONE" }],
  },
};

export default function BoutiquePage() {
  return (
    <div className="overflow-x-clip pb-14 md:pb-20">
      <div className="bg-noir pb-7 text-white md:pb-9">
        <Container size="wide">
          <Breadcrumb items={[{ label: "Accueil", href: "/" }, { label: "Boutique" }]} />
          <h1 className="mt-3 font-wide text-[2.1rem] font-extrabold italic leading-[1.05] tracking-[-0.02em] md:text-[3.25rem]">
            Boutique
          </h1>
        </Container>
      </div>
      <Container size="wide" className="pt-6 md:pt-8">
        <Suspense fallback={<Boutique urlSearch="" />}>
          <BoutiqueFromUrl />
        </Suspense>
      </Container>
    </div>
  );
}
