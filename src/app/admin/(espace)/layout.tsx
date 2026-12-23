import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { logout } from "@/lib/admin/actions";

export default function AdminSpaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="bg-noir text-white">
        <div className="mx-auto flex min-h-16 max-w-4xl items-center justify-between gap-2 px-4">
          <p className="font-wide text-base font-extrabold italic sm:text-2xl">MEKAZONE</p>
          <div className="flex items-center whitespace-nowrap text-sm font-semibold sm:gap-1 sm:text-base">
            {/* Lien natif : le site public est rechargé avec les dernières informations. */}
            <a href="/" target="_blank" className="inline-flex h-11 items-center rounded-lg px-2 hover:bg-white/10 focus-visible:outline-white">
              Voir le site
            </a>
            <form action={logout}>
              <button type="submit" className="h-11 rounded-lg px-2 hover:bg-white/10 focus-visible:outline-white">
                Se déconnecter
              </button>
            </form>
          </div>
        </div>
      </header>
      <Suspense fallback={<div className="h-16 bg-gris-fonce" />}>
        <AdminNav />
      </Suspense>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Suspense fallback={<p className="py-16 text-center text-lg text-gris-fonce">Chargement…</p>}>{children}</Suspense>
      </main>
    </>
  );
}
