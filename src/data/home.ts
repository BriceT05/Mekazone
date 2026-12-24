import type { Category } from "@/types/category";
import type { Product } from "@/types/product";
import type { SiteSettings } from "@/types/settings";

// Contenus de la page d'accueil, structurés selon la maquette de référence
// (cahier des charges « maquette exacte », blocs A à I).
//
// Règle éditoriale : la mise en page reprend la maquette, mais aucun texte ne promet
// un délai, une garantie, un moyen de paiement, une promotion ou une coordonnée
// non confirmés (cahier § 0 et § 11, lots D2.5 / D2.6bis).

export type IconName =
  | "truck"
  | "shield-check"
  | "headset"
  | "check"
  | "package"
  | "credit-card"
  | "map-pin"
  | "user"
  | "cart"
  | "search"
  | "menu"
  | "filter"
  | "chevron-down"
  | "arrow-right"
  | "close"
  | "plus"
  | "minus"
  | "trash";

export type InfoItem = {
  icon: IconName;
  title: string;
  text?: string;
};

/** A. Barre supérieure — le téléphone remplace la mention d'attente dès qu'il est saisi dans l'admin. */
export function getTopBarItems(settings: SiteSettings, open: boolean): InfoItem[] {
  const number = settings.phone || settings.whatsapp;
  return [
    { icon: "truck", title: "Livraison au Sénégal" },
    { icon: "shield-check", title: open ? "Commande sur WhatsApp" : "Boutique en préparation" },
    { icon: "headset", title: number ? `Service client : ${number}` : "Service client : bientôt disponible" },
  ];
}

/** D. Bannière hero. */
export const heroContent = {
  brandStart: "MEKA",
  brandEnd: "ZONE",
  title: "Votre partenaire pièces détachées",
  universes: ["Automobile", "Moto", "Électronique", "Accessoires", "Quincaillerie"],
  cta: "Découvrir la boutique",
  ctaHref: "/boutique",
  imageAlt: "Voiture de sport rouge dans la pénombre, phares allumés",
};

/** E. Bandeau de réassurance (sous le hero) : informations réelles si elles sont saisies. */
export function getReassuranceItems(settings: SiteSettings): InfoItem[] {
  const zones = settings.delivery_zones.map((zone) => zone.name);
  return [
    {
      icon: "truck",
      title: "Livraison au Sénégal",
      text:
        zones.length === 0
          ? "Zones et tarifs bientôt publiés"
          : zones.length > 2
            ? `${zones.slice(0, 2).join(", ")} et d'autres zones`
            : zones.join(" et "),
    },
    {
      icon: "shield-check",
      title: "Paiement",
      text: settings.payment_methods.join(", ") || "Moyens de paiement à confirmer",
    },
    {
      icon: "headset",
      title: "Service client",
      text: settings.phone || settings.whatsapp || settings.email || "Coordonnées bientôt publiées",
    },
    { icon: "check", title: "Produits sélectionnés", text: "Pour l'auto, la moto et la tech" },
  ];
}

/** F. Petite bannière sous la liste des catégories : filtre les pièces automobiles. */
export const sidebarPromo = {
  title: "Freinage et roues",
  text: "Les pièces auto de la sélection.",
  cta: "Voir les pièces auto",
  category: "automobile",
  image: "/images/products/demo/disque-frein.webp",
};

/** H. Bandeau d'avantages inférieur. */
export const advantageItems: InfoItem[] = [
  { icon: "package", title: "5 univers", text: "de l'auto à la quincaillerie" },
  { icon: "check", title: "Pièces choisies", text: "par univers et par usage" },
  { icon: "credit-card", title: "Prix en FCFA", text: "affichés clairement" },
  { icon: "map-pin", title: "Pour le Sénégal", text: "particuliers et garages" },
];

/** Les 5 catégories fixées par le project owner. Les slugs sont aussi contrôlés en base (products.category). */
export const homeCategories: Category[] = [
  {
    slug: "automobile",
    label: "Automobile",
    icon: "/icons/categories/automobile.svg",
    image: "/images/categories/automobile-800x600.jpg",
  },
  {
    slug: "moto",
    label: "Moto",
    icon: "/icons/categories/moto.svg",
    image: "/images/categories/moto-800x600.jpg",
  },
  {
    slug: "electronique",
    label: "Électronique",
    hint: "Téléphone, tablette, ordinateur, frigo…",
    icon: "/icons/categories/electronique.svg",
    image: "/images/categories/electronique-800x600.jpg",
  },
  {
    slug: "accessoires",
    label: "Accessoires et composants",
    hint: "Chargeur, fil…",
    icon: "/icons/categories/accessoires.svg",
    image: "/images/categories/composants-800x600.jpg",
  },
  {
    slug: "quincaillerie",
    label: "Quincaillerie",
    hint: "Tout ce que vend une quincaillerie",
    icon: "/icons/categories/quincaillerie.svg",
    image: "/images/categories/quincaillerie-800x600.jpg",
  },
];

// G. Produits populaires — exemples de présentation.
// Données de démonstration : photos d'illustration libres de droits (voir
// docs/assets-licences.md), noms génériques et prix fictifs, à remplacer par le
// catalogue réel après confirmation (cahier § 5).
function demo(
  file: string,
  title: string,
  category: string,
  amount: number,
  imageAlt: string,
  keywords: string[],
): Product {
  return {
    id: `demo-${file}`,
    slug: file,
    title,
    category,
    kind: "demo",
    image: `/images/products/demo/${file}.webp`,
    imageAlt,
    keywords,
    demoPrice: { amount },
  };
}

export const homeProducts: Product[] = [
  demo("disque-frein", "Disque de frein ventilé", "automobile", 45000, "Disque de frein percé et rainuré", ["frein", "freinage", "disque", "voiture"]),
  demo("roue-alliage", "Roue complète, jante alliage", "automobile", 95000, "Roue avec pneu et jante en alliage à dix branches", ["pneu", "pneumatique", "roue", "jante", "voiture"]),
  demo("casque-moto", "Casque moto intégral", "moto", 38000, "Casque moto intégral noir, visière ouverte", ["casque", "protection", "équipement", "motard"]),
  demo("smartphone", "Smartphone pliable", "electronique", 155000, "Smartphone noir vu de dos", ["téléphone", "smartphone", "android", "mobile"]),
  demo("coffret-douilles", "Clé à cliquet et douilles", "quincaillerie", 28000, "Clé à cliquet, douilles et embouts", ["outil", "outillage", "cliquet", "douille", "atelier"]),
  demo("cles-mixtes", "Jeu de clés mixtes", "quincaillerie", 18000, "Lot de clés mixtes en acier", ["outil", "outillage", "clé", "atelier"]),
  demo("barrette-memoire", "Barrette mémoire portable", "accessoires", 22000, "Barrette de mémoire vive pour ordinateur portable", ["ram", "mémoire", "ordinateur", "pc", "sodimm"]),
  demo("souris-sans-fil", "Souris sans fil ergonomique", "accessoires", 15000, "Souris d'ordinateur noire ergonomique", ["souris", "ordinateur", "pc", "bureau"]),
];

export function getCategoryLabel(slug: string): string {
  return homeCategories.find((category) => category.slug === slug)?.label ?? slug;
}
