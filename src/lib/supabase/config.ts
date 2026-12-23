/** Adresse et clé publique du projet Supabase. La clé secrète n'est jamais utilisée par le site. */
export function getSupabaseConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return url && key ? { url, key } : null;
}

export const PRODUCT_IMAGES_BUCKET = "product-images";

/** `image_path` désigne une photo envoyée depuis l'admin, ou un fichier livré avec le site. */
export function productImageUrl(path: string | null): string {
  if (!path) return "/images/illustrations/produit-sans-photo.svg";
  if (path.startsWith("/")) return path;
  return `${getSupabaseConfig()?.url}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${path}`;
}
