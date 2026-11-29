export type InstitutionalSlug =
  | "a-propos"
  | "contact"
  | "faq"
  | "livraison"
  | "retours"
  | "cgv"
  | "mentions-legales"
  | "confidentialite";

export type PublicationStatus = "draft" | "review" | "published" | "archived";

export type InstitutionalEntry = {
  slug: InstitutionalSlug;
  status: PublicationStatus;
};
