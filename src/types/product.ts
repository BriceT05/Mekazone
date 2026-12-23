export type Price = {
  amount: number;
  currency?: string;
};

export type ProductAvailability = "in_stock" | "out_of_stock";

export type ProductBase = {
  id: string;
  slug: string;
  title: string;
  category: string;
  image: string;
  imageAlt?: string;
  /** Référence ou mots-clés supplémentaires utilisés par la recherche. */
  keywords?: string[];
};

/**
 * Produit de démonstration : prix indicatif clairement signalé comme fictif,
 * jamais de note, d'avis, de promotion ni de stock (cahier des charges § 5 et § 11).
 */
export type DemoProduct = ProductBase & {
  kind: "demo";
  demoPrice?: Price;
};

export type RealProduct = ProductBase & {
  kind: "real";
  price: Price;
  promoPrice?: Price;
  badge?: string;
  rating?: number;
  reviewCount?: number;
  availability: ProductAvailability;
};

export type Product = DemoProduct | RealProduct;

/** Prix unitaire affichable d'un produit (prix promo, prix réel ou prix démo). */
export function getUnitPrice(product: Product): Price | undefined {
  if (product.kind === "real") return product.promoPrice ?? product.price;
  return product.demoPrice;
}

export function isSoldOut(product: Product): boolean {
  return product.kind === "real" && product.availability === "out_of_stock";
}
