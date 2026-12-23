"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { readContact, readDelivery, readPayment, readProduct, type Errors } from "@/lib/admin/validate";
import { SHOP_TAG } from "@/lib/shop-data";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";
import type { SiteSettings } from "@/types/settings";

export type FormState = { ok?: number; message?: string; errors?: Errors };

const SAVE_FAILED = "L'enregistrement n'a pas marché. Vérifiez votre connexion internet, puis réessayez.";
const CHECK_FIELDS = "Corrigez les champs en rouge, puis enregistrez à nouveau.";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PHOTO_TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { message: "Écrivez votre adresse e-mail et votre mot de passe." };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) return { message: "Trop d'essais. Attendez quelques minutes, puis réessayez." };
    if (error.code === "invalid_credentials" || error.status === 400) {
      return { message: "L'adresse e-mail ou le mot de passe n'est pas bon." };
    }
    console.error("Connexion admin :", error.code, error.status);
    return { message: "La connexion n'a pas marché. Réessayez dans un instant." };
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut({ scope: "local" });
    return { message: "Ce compte n'a pas accès à la gestion du site." };
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/connexion");
}

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { errors, values } = readProduct(form);
  const id = String(form.get("id") ?? "");
  if (id && !UUID.test(id)) return { message: SAVE_FAILED };

  const photo = form.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (hasPhoto && (!PHOTO_TYPES[photo.type] || photo.size > 3 * 1024 * 1024)) {
    errors.photo = "Cette photo ne peut pas être utilisée. Choisissez-en une autre.";
  }
  if (Object.keys(errors).length > 0) return { errors, message: CHECK_FIELDS };

  let previousPath: string | null = null;
  if (id) {
    const { data, error } = await supabase.from("products").select("image_path").eq("id", id).maybeSingle();
    if (error) return { message: SAVE_FAILED };
    if (!data) return { message: "Ce produit n'existe plus. Revenez à la liste des produits." };
    previousPath = data.image_path;
  }

  let imagePath = previousPath;
  if (hasPhoto) {
    imagePath = `${crypto.randomUUID()}.${PHOTO_TYPES[photo.type]}`;
    const { error } = await supabase.storage
      .from(PRODUCT_IMAGES_BUCKET)
      .upload(imagePath, photo, { contentType: photo.type, cacheControl: "31536000" });
    if (error) {
      console.error("Envoi de photo :", error.message);
      return { message: "La photo n'a pas pu être envoyée. Vérifiez votre connexion internet, puis réessayez." };
    }
  }

  // Un exemple modifié et enregistré par le gérant devient un vrai produit.
  const row = { ...values, image_path: imagePath, is_demo: false };
  const { data: saved, error } = id
    ? await supabase.from("products").update(row).eq("id", id).select("id")
    : await supabase.from("products").insert(row).select("id");
  if (error || !saved?.length) {
    if (hasPhoto && imagePath) await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([imagePath]);
    if (error) console.error("Enregistrement produit :", error.message);
    return { message: SAVE_FAILED };
  }
  if (hasPhoto) await removePhotos(supabase, [previousPath]);

  updateTag(SHOP_TAG);
  redirect(`/admin?fait=${id ? "modifie" : "ajoute"}`);
}

export async function setProductFlag(id: string, field: "in_stock" | "is_visible", value: boolean): Promise<boolean> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(id) || (field !== "in_stock" && field !== "is_visible") || typeof value !== "boolean") return false;
  const { data, error } = await supabase.from("products").update({ [field]: value }).eq("id", id).select("id");
  if (error || !data?.length) return false;
  updateTag(SHOP_TAG);
  return true;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const { supabase } = await requireAdmin();
  if (!UUID.test(id)) return false;
  const { data, error } = await supabase.from("products").delete().eq("id", id).select("image_path");
  if (error) return false;
  await removePhotos(supabase, (data ?? []).map((row) => row.image_path));
  updateTag(SHOP_TAG);
  return true;
}

export async function deleteExamples(): Promise<boolean> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("products").delete().eq("is_demo", true);
  if (error) return false;
  updateTag(SHOP_TAG);
  return true;
}

/** Supprime les photos envoyées ; les chemins « /images/… » appartiennent au site et sont ignorés. */
async function removePhotos(
  supabase: Awaited<ReturnType<typeof createSessionClient>>,
  paths: (string | null)[],
) {
  const uploaded = paths.filter((path): path is string => Boolean(path) && !path!.startsWith("/"));
  if (uploaded.length === 0) return;
  const { error } = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove(uploaded);
  if (error) console.error("Suppression de photo :", error.message);
}

async function saveSettings(values: Partial<SiteSettings>): Promise<FormState> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").update(values).eq("id", 1).select("id");
  if (error || !data?.length) {
    if (error) console.error("Enregistrement des informations :", error.message);
    return { message: SAVE_FAILED };
  }
  updateTag(SHOP_TAG);
  return { ok: Date.now() };
}

export async function saveContact(_: FormState, form: FormData): Promise<FormState> {
  const { errors, values } = readContact(form);
  if (Object.keys(errors).length > 0) return { errors, message: CHECK_FIELDS };
  return saveSettings(values);
}

export async function saveDelivery(_: FormState, form: FormData): Promise<FormState> {
  const { errors, values } = readDelivery(form);
  if (Object.keys(errors).length > 0) return { errors, message: CHECK_FIELDS };
  return saveSettings(values);
}

export async function savePayment(_: FormState, form: FormData): Promise<FormState> {
  return saveSettings(readPayment(form));
}
