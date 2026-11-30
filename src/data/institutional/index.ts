import type { InstitutionalSlug, PublicationStatus } from "@/types/institutional";

export const institutionalRegistry: Record<InstitutionalSlug, PublicationStatus> = {
  "a-propos": "published",
  contact: "draft",
  faq: "published",
  livraison: "published",
  retours: "published",
  cgv: "draft",
  "mentions-legales": "draft",
  confidentialite: "draft",
};

export function isPublished(slug: InstitutionalSlug): boolean {
  return institutionalRegistry[slug] === "published";
}

export function getPublishedSlugs(): InstitutionalSlug[] {
  return (Object.keys(institutionalRegistry) as InstitutionalSlug[]).filter(isPublished);
}
