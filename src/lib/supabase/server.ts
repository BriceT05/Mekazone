import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

/** Client lié à la session de la personne connectée : la base applique ses droits (RLS). */
export async function createSessionClient() {
  await connection(); // jamais préparé à l'avance : la session dépend de la requête
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase n'est pas configuré.");
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) store.set(name, value, options);
        } catch {
          // Rendu d'une page : les cookies sont rafraîchis par src/proxy.ts.
        }
      },
    },
  });
}
