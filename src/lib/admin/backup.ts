import "server-only";
import { getCategoryLabel } from "@/data/home";
import { requireAdmin } from "@/lib/admin/auth";
import type { ZipEntry } from "@/lib/admin/zip";
import { productSlug } from "@/lib/product-url";
import { SETTINGS_COLUMNS } from "@/lib/shop-data";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";

const COLUMNS =
  "id,name,category,price,promo_price,in_stock,is_visible,is_demo,image_path,description,gallery,created_at,updated_at";
const PAGE = 500;
const PARALLEL_PHOTOS = 6;

type Row = {
  id: string;
  name: string;
  category: string;
  price: number;
  promo_price: number | null;
  in_stock: boolean;
  is_visible: boolean;
  is_demo: boolean;
  image_path: string | null;
  description: string;
  gallery: string[];
  created_at: string;
  updated_at: string;
};

/** Texte entre guillemets ; une apostrophe évite qu'Excel prenne « =… » ou « -… » pour un calcul. */
const cell = (value: string | number | null) => {
  const text = String(value ?? "");
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

function toCsv(rows: Row[], photoNames: Map<string, string>): string {
  const lines = rows.map((row) => [
    row.name,
    getCategoryLabel(row.category),
    row.price,
    row.promo_price,
    row.in_stock ? "Oui" : "Non",
    row.is_visible ? "Oui" : "Non",
    row.description,
    photosOf(row).map((path) => photoNames.get(path)).join(", "),
  ]);
  const titles = ["Nom", "Catégorie", "Prix (FCFA)", "Prix en promotion (FCFA)", "En stock", "Visible", "Description", "Photos"];
  // BOM et points-virgules : Excel en français ouvre le fichier avec les accents et les colonnes.
  return `\uFEFF${[titles, ...lines].map((line) => line.map(cell).join(";")).join("\r\n")}\r\n`;
}

/** Photos envoyées depuis l'admin ; celles livrées avec le site (« /images/… ») n'ont pas besoin de copie. */
const photosOf = (row: Row) =>
  [row.image_path, ...row.gallery].filter((path): path is string => Boolean(path) && !path!.startsWith("/"));

/** Lit toute la boutique avant l'envoi : une erreur de lecture ne donne jamais un fichier incomplet. */
export async function prepareBackup(): Promise<AsyncGenerator<ZipEntry>> {
  const { supabase } = await requireAdmin();
  const settings = await supabase.from("site_settings").select(SETTINGS_COLUMNS).single();
  if (settings.error) throw new Error(settings.error.message);

  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("products").select(COLUMNS).order("created_at").order("id").range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data as Row[]));
    if (data.length < PAGE) break;
  }

  const photoNames = new Map<string, string>();
  for (const row of rows) {
    photosOf(row).forEach((path, index) => {
      photoNames.set(path, `photos/${productSlug(row.name, row.id)}-${index + 1}.${path.split(".").pop()}`);
    });
  }

  async function* entries(): AsyncGenerator<ZipEntry> {
    const file = (name: string, text: string): ZipEntry => ({ name, data: Buffer.from(text) });
    yield file("produits.csv", toCsv(rows, photoNames));
    yield file(
      "restauration.json",
      JSON.stringify({ version: 1, products: rows, settings: settings.data, photos: Object.fromEntries(photoNames) }, null, 2),
    );
    const missing: string[] = [];
    const photos = [...photoNames];
    for (let start = 0; start < photos.length; start += PARALLEL_PHOTOS) {
      const batch = await Promise.all(
        photos.slice(start, start + PARALLEL_PHOTOS).map(async ([path, name]) => {
          const { data } = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).download(path);
          return { name, data: data && new Uint8Array(await data.arrayBuffer()) };
        }),
      );
      for (const { name, data } of batch) {
        if (data) yield { name, data };
        else missing.push(name);
      }
    }
    if (missing.length > 0) {
      yield file("PHOTOS-MANQUANTES.txt", `Ces photos n'ont pas pu être copiées. Refaites la sauvegarde.\r\n\r\n${missing.join("\r\n")}\r\n`);
    }
  }
  return entries();
}
