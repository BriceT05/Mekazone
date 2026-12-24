"use server";

import { createClient } from "@supabase/supabase-js";
import type { FormState } from "@/lib/admin/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/admin/limits";
import type { Errors } from "@/lib/admin/validate";
import { getSiteUrl } from "@/lib/site-url";
import { getSupabaseConfig } from "@/lib/supabase/config";

const FAILED = "Ça n'a pas marché. Vérifiez votre connexion internet, puis réessayez.";

/**
 * Client sans cookie. Flux « implicit » : le lien reste valable s'il est ouvert sur un autre
 * appareil ou dans l'application e-mail du téléphone, ce que le flux PKCE ne permet pas.
 */
function createAnonymousClient() {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase n'est pas configuré.");
  return createClient(config.url, config.key, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { message: "Écrivez une adresse e-mail complète." };

  // L'adresse du site vient de la configuration, jamais de la requête : elle ne peut pas être détournée.
  const { error } = await createAnonymousClient().auth.resetPasswordForEmail(email, {
    redirectTo: `${getSiteUrl() ?? "http://localhost:3000"}/admin/nouveau-mot-de-passe`,
  });
  if (error) {
    console.error("Mot de passe oublié :", error.code, error.status);
    // Une limite d'envoi atteinte donne la même réponse : elle révélerait que le compte existe.
    if (error.status !== 429) return { message: FAILED };
  }
  return { ok: Date.now() };
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  const errors: Errors = {};
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = `Il faut au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  else if (password.length > 72) errors.password = "Ce mot de passe est trop long.";
  else if (password !== String(form.get("confirm") ?? "")) errors.confirm = "Les deux mots de passe ne sont pas pareils.";
  if (Object.keys(errors).length > 0) return { errors };

  const { auth } = createAnonymousClient();
  const session = await auth.setSession({
    access_token: String(form.get("access_token") ?? ""),
    refresh_token: String(form.get("refresh_token") ?? ""),
  });
  if (session.error) return { expired: true };

  const { error } = await auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") return { errors: { password: "C'est déjà votre mot de passe. Choisissez-en un autre." } };
    if (error.code === "weak_password") return { errors: { password: "Ce mot de passe est trop facile à deviner. Choisissez-en un autre." } };
    console.error("Changement de mot de passe :", error.code, error.status);
    return { message: FAILED };
  }
  // Déconnecte tous les appareils, y compris celui d'une personne qui aurait eu l'ancien mot de passe.
  const { error: signOutError } = await auth.signOut({ scope: "global" });
  if (signOutError) console.error("Déconnexion des appareils :", signOutError.code, signOutError.status);
  return { ok: Date.now() };
}
