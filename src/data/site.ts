import { homeCategories } from "@/data/home";

// Contenu fixe du Footer. Coordonnées, réseaux, livraison et paiements viennent de l'admin
// (site_settings) : une information non saisie n'est pas affichée.

export type FooterLink = {
  label: string;
  href: string;
};

export const brand = {
  name: "MEKAZONE",
  // Déclinaison claire dérivée du logo officiel : éléments noirs recolorisés en blanc,
  // emblème rouge conservé, géométrie et transparence du master inchangées.
  // Master intact : public/images/branding/mekazone-logo-transparent.png
  logo: {
    src: "/brand/logo-horizontal-light.png",
    width: 1800,
    height: 595,
    // Le logo officiel contient déjà « AUTO • MOTO • ATELIER • HIGH-TECH » :
    // aucun slogan n'est ajouté ici.
  },
  description:
    "Pièces, accessoires et équipements sélectionnés pour l'automobile, la moto, les machines, l'informatique et la téléphonie.",
};

export const footerShopLinks: FooterLink[] = [
  { label: "Accueil", href: "/" },
  { label: "Nos catégories", href: "/#categories-heading" },
  { label: "Sélection de produits", href: "/#products-heading" },
];

// Libellés courts du Footer ; les hrefs sont dérivés des catégories réelles
// (mêmes ancres que le Header) pour qu'ils ne puissent pas diverger.
const footerCategoryLabels: Record<string, string> = {
  machines: "Machines",
  accessoires: "Accessoires",
};

export const footerCategoryLinks: FooterLink[] = homeCategories.map((category) => ({
  label: footerCategoryLabels[category.slug] ?? category.label,
  href: `/#category-${category.slug}`,
}));

export const footerDelivery = {
  title: "Livraison",
  // Formulations validées en D2.6bis / D2.8 : aucun délai, tarif, gratuité ni garantie.
  note: "Marché visé : Sénégal",
  status: "Boutique en ligne en préparation",
};

export const footerCopyright = "© 2026 MEKAZONE";

export const footerContactSectionLabel = "Contact";
