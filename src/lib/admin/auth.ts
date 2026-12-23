import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";

/** À appeler en tête de chaque page et action admin : renvoie vers la connexion si besoin. */
export async function requireAdmin() {
  await connection();
  if (!getSupabaseConfig()) redirect("/admin/connexion");
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/connexion");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/connexion");
  return { supabase, user };
}
