import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { homeProducts } from "@/data/home";
import { productSlug } from "@/lib/product-url";
import { getSupabaseConfig, productImageUrl } from "@/lib/supabase/config";
import type { Product } from "@/types/product";
import { emptySettings, type SiteSettings } from "@/types/settings";

export const SHOP_TAG = "shop";

export const SETTINGS_COLUMNS =
  "phone,whatsapp,email,address,hours,facebook,instagram,tiktok,delivery_zones,delivery_note,payment_methods,payment_note";

export type ShopData = { products: Product[]; settings: SiteSettings };

/**
 * Données publiques du site, gardées en cache et rafraîchies dès qu'un admin enregistre.
 * Une erreur de lecture est remontée (et non masquée par les exemples) : la dernière
 * version valide des pages reste alors servie.
 */
export async function getShopData(): Promise<ShopData> {
  "use cache";
  cacheTag(SHOP_TAG);
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) return { products: homeProducts, settings: emptySettings };

  const supabase = createClient(config.url, config.key, { auth: { persistSession: false } });
  const [products, settings] = await Promise.all([
    supabase
      .from("products")
      .select("id,name,category,price,promo_price,image_path,in_stock,is_demo")
      .eq("is_visible", true)
      .order("created_at", { ascending: false })
      .limit(500),
    supabase.from("site_settings").select(SETTINGS_COLUMNS).single(),
  ]);
  if (products.error) throw new Error(`Lecture des produits : ${products.error.message}`);
  if (settings.error) throw new Error(`Lecture des informations : ${settings.error.message}`);

  return {
    products: products.data.map((row): Product => {
      const base = {
        id: row.id,
        slug: productSlug(row.name, row.id),
        title: row.name,
        category: row.category,
        image: productImageUrl(row.image_path),
      };
      if (row.is_demo) return { ...base, kind: "demo", demoPrice: { amount: row.price } };
      return {
        ...base,
        kind: "real",
        price: { amount: row.price },
        promoPrice: row.promo_price ? { amount: row.promo_price } : undefined,
        availability: row.in_stock ? "in_stock" : "out_of_stock",
      };
    }),
    settings: settings.data as SiteSettings,
  };
}

export type ProductDetails = { description: string; gallery: string[] };

/** Texte et photos de la page produit : lus à part pour ne pas alourdir toutes les pages. */
export async function getProductDetails(id: string): Promise<ProductDetails> {
  "use cache";
  cacheTag(SHOP_TAG);
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) return { description: "", gallery: [] };
  const supabase = createClient(config.url, config.key, { auth: { persistSession: false } });
  const { data, error } = await supabase.from("products").select("description,gallery").eq("id", id).maybeSingle();
  if (error) throw new Error(`Lecture du produit : ${error.message}`);
  return { description: data?.description ?? "", gallery: (data?.gallery ?? []).map(productImageUrl) };
}
