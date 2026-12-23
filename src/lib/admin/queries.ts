import "server-only";
import { requireAdmin } from "@/lib/admin/auth";
import { SETTINGS_COLUMNS } from "@/lib/shop-data";
import { productImageUrl } from "@/lib/supabase/config";
import type { AdminProduct } from "@/components/admin/ProductForm";
import type { SiteSettings } from "@/types/settings";

const COLUMNS = "id,name,category,price,promo_price,in_stock,is_visible,is_demo,image_path,description,gallery";

type Row = Omit<AdminProduct, "imageUrl" | "gallery"> & { image_path: string | null; gallery: string[] };

const toProduct = ({ image_path, gallery, ...row }: Row): AdminProduct => ({
  ...row,
  imageUrl: image_path ? productImageUrl(image_path) : null,
  gallery: gallery.map((path) => ({ path, url: productImageUrl(path) })),
});

export async function listProducts(): Promise<AdminProduct[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products").select(COLUMNS).order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  return (data as Row[]).map(toProduct);
}

export async function getProduct(id: string): Promise<AdminProduct | null> {
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabase.from("products").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toProduct(data as Row) : null;
}

export async function getSettings(): Promise<SiteSettings> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select(SETTINGS_COLUMNS).single();
  if (error) throw new Error(error.message);
  return data as SiteSettings;
}
