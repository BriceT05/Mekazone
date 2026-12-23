"use client";

import type { FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { useShop } from "@/components/shop/ShopProvider";
import { goToProducts } from "@/components/shop/navigation";
import { cn } from "@/lib/cn";

/** Barre de recherche du header : filtre les produits de démonstration de l'accueil. */
export function HeaderSearch({ className, id }: { className?: string; id: string }) {
  // Saisie liée à l'état partagé : la grille se filtre en direct et les deux champs
  // (desktop et mobile) restent synchronisés.
  const { query, setQuery, setCategory } = useShop();
  const router = useRouter();
  const pathname = usePathname();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQuery(query.trim());
    goToProducts(router, pathname);
  };

  return (
    <form role="search" onSubmit={onSubmit} className={cn("flex w-full", className)}>
      <label htmlFor={id} className="sr-only">
        Rechercher un produit
      </label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setCategory(null);
        }}
        placeholder="Rechercher un produit, une pièce…"
        autoComplete="off"
        className="h-11 min-w-0 flex-1 rounded-l-md border-0 bg-white px-4 text-sm text-noir placeholder:text-gris-fonce/75 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bordeaux md:h-12 md:text-base"
      />
      <button
        type="submit"
        aria-label="Lancer la recherche"
        className="inline-flex h-11 w-12 shrink-0 items-center justify-center rounded-r-md bg-bordeaux text-white transition-colors hover:bg-rouge focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-12 md:w-16"
      >
        <Icon name="search" className="h-5 w-5 md:h-6 md:w-6" />
      </button>
    </form>
  );
}
