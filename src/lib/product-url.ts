import type { Product } from "@/types/product";

/** « Batterie 12V 70Ah » → « batterie-12v-70ah-1a2b3c4d » : lisible, et unique grâce à la fin. */
export function productSlug(name: string, id: string): string {
  const words = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return [words, id.slice(0, 8)].filter(Boolean).join("-");
}

export const productHref = (product: Pick<Product, "slug">) => `/produit/${product.slug}`;

/** Un lien déjà partagé reste valable après un changement de nom : la fin suffit à retrouver le produit. */
export function findProduct(products: Product[], slug: string): Product | undefined {
  const exact = products.find((product) => product.slug === slug);
  if (exact) return exact;
  const shortId = /(?:^|-)([0-9a-f]{8})$/.exec(slug)?.[1];
  return shortId ? products.find((product) => product.id.startsWith(`${shortId}-`)) : undefined;
}
