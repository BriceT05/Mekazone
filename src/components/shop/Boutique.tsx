"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { withViewTransition } from "@/components/shop/motion";
import { replaceShopFilters } from "@/components/shop/navigation";
import { ProductCard } from "@/components/shop/ProductCard";
import { useShop } from "@/components/shop/ShopProvider";
import { getCategoryLabel, homeCategories } from "@/data/home";
import { filterProducts, isOnPromo, readFilters, sortOptions, type FilterChanges, type ShopFilters } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { isSoldOut, type Product } from "@/types/product";

const PAGE_SIZE = 24;
const CLEAR_ALL: FilterChanges = { q: null, categorie: null, min: null, max: null, promo: null, dispo: null };

type Change = (changes: FilterChanges, animate?: boolean) => void;

const plural = (count: number) => `${count} produit${count > 1 ? "s" : ""}`;

/** Boutique branchée sur l'adresse de la page (à placer dans un <Suspense>). */
export function BoutiqueFromUrl() {
  return <Boutique urlSearch={useSearchParams().toString()} />;
}

export function Boutique({ urlSearch }: { urlSearch: string }) {
  const { products, setQuery } = useShop();
  const [search, setSearch] = useState(urlSearch);
  const [shown, setShown] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const drawerId = useId();
  const closeFilters = useCallback(() => setFiltersOpen(false), []);

  // L'adresse fait foi. On relit la barre d'adresse plutôt que `urlSearch`, qui peut avoir
  // une frappe de retard pendant la saisie d'une recherche.
  useEffect(() => {
    const current = window.location.search;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronisation avec l'adresse
    setSearch(current);
    setShown(PAGE_SIZE);
    setQuery(readFilters(current).query);
  }, [urlSearch, setQuery]);

  // En quittant la boutique, la recherche ne doit pas continuer à filtrer l'accueil.
  useEffect(() => () => setQuery(""), [setQuery]);

  const filters = readFilters(search);
  const found = filterProducts(products, filters);

  const change: Change = (changes, animate = true) => {
    const update = () => {
      setSearch(replaceShopFilters(changes));
      if ("q" in changes) setQuery(changes.q ?? "");
      setShown(PAGE_SIZE);
    };
    if (animate) withViewTransition(update);
    else update();
  };
  const clearAll = () => {
    change(CLEAR_ALL);
    headingRef.current?.focus({ preventScroll: true });
  };

  const chips: { label: string; changes: FilterChanges }[] = [];
  if (filters.query.trim()) chips.push({ label: `« ${filters.query.trim()} »`, changes: { q: null } });
  if (filters.category) chips.push({ label: getCategoryLabel(filters.category), changes: { categorie: null } });
  if (filters.min !== null) chips.push({ label: `À partir de ${formatPrice(filters.min)}`, changes: { min: null } });
  if (filters.max !== null) chips.push({ label: `Jusqu'à ${formatPrice(filters.max)}`, changes: { max: null } });
  if (filters.promo) chips.push({ label: "En promotion", changes: { promo: null } });
  if (filters.available) chips.push({ label: "Disponibles", changes: { dispo: null } });

  const fields = <FilterFields products={products} filters={filters} change={change} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-x-8">
      <section aria-label="Filtres" className="hidden self-start overflow-hidden rounded-xl bg-white ring-1 ring-gris-fonce/15 lg:block">
        {fields}
      </section>

      <section aria-labelledby="boutique-heading" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="boutique-heading" ref={headingRef} tabIndex={-1} className="text-xl font-bold text-noir outline-none md:text-2xl">
            {filters.category ? getCategoryLabel(filters.category) : "Tous les produits"}
          </h2>
          <p role="status" className="text-sm text-gris-fonce sm:mr-auto">{plural(found.length)}</p>
          <div className="flex w-full gap-3 sm:w-auto">
            <button
              ref={filterButtonRef}
              type="button"
              aria-expanded={filtersOpen}
              aria-controls={filtersOpen ? drawerId : undefined}
              onClick={() => setFiltersOpen(true)}
              className="pressable inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-noir px-4 text-sm font-semibold text-white lg:hidden"
            >
              <Icon name="filter" className="h-5 w-5" />
              Filtrer
            </button>
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Trier les produits</span>
              <select
                value={filters.sort}
                onChange={(event) => change({ tri: event.target.value })}
                className="h-11 w-full appearance-none truncate rounded-md border border-gris-fonce/30 bg-white pl-3 pr-10 text-sm text-noir"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <Icon name="chevron-down" className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-gris-fonce" />
            </label>
          </div>
        </div>

        {chips.length ? (
          <ul aria-label="Filtres choisis" className="mt-4 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <li key={chip.label}>
                <button
                  type="button"
                  aria-label={`Retirer le filtre ${chip.label}`}
                  onClick={() => {
                    change(chip.changes);
                    headingRef.current?.focus({ preventScroll: true });
                  }}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gris-clair px-4 text-sm font-medium text-noir hover:bg-gris-fonce/20"
                >
                  {chip.label}
                  <Icon name="close" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={clearAll} className="min-h-10 px-2 text-sm font-semibold text-bordeaux hover:underline">
                Tout effacer
              </button>
            </li>
          </ul>
        ) : null}

        {found.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-5">
            {found.slice(0, shown).map((product) => (
              <li key={product.id} style={{ viewTransitionName: `produit-${product.id}` }}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 rounded-lg bg-gris-clair px-6 py-12 text-center">
            <p className="font-heading text-xl font-bold text-noir">
              {chips.length ? "Aucun produit ne correspond" : "Les produits arrivent bientôt"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-gris-fonce">
              {chips.length ? "Retirez un filtre ou essayez un mot plus court." : "La sélection est en cours de préparation."}
            </p>
            {chips.length ? (
              <button type="button" onClick={clearAll} className="pressable mt-5 h-11 rounded-full bg-bordeaux px-6 text-sm font-semibold text-white hover:bg-rouge">
                Voir tous les produits
              </button>
            ) : null}
          </div>
        )}

        {found.length > shown ? (
          <div className="mt-8 text-center">
            <p className="text-sm text-gris-fonce">{shown} produits affichés sur {found.length}</p>
            <button
              type="button"
              onClick={() => setShown(shown + PAGE_SIZE)}
              className="pressable mt-3 h-12 rounded-full bg-bordeaux px-8 text-sm font-semibold text-white hover:bg-rouge"
            >
              Voir plus de produits
            </button>
          </div>
        ) : null}

        {found.some((product) => product.kind === "demo") ? (
          <p className="mt-4 text-xs text-gris-fonce">
            Les produits marqués « Démo » sont des exemples : photos d&apos;illustration et prix fictifs.
          </p>
        ) : null}
      </section>

      {filtersOpen ? (
        <Drawer
          id={drawerId}
          title="Filtrer"
          onClose={closeFilters}
          triggerRef={filterButtonRef}
          footer={
            <button type="button" onClick={closeFilters} className="pressable h-12 w-full rounded-md bg-bordeaux font-semibold text-white hover:bg-rouge">
              {found.length ? `Voir ${plural(found.length)}` : "Aucun produit"}
            </button>
          }
        >
          {fields}
        </Drawer>
      ) : null}
    </div>
  );
}

function FilterFields({ products, filters, change }: { products: Product[]; filters: ShopFilters; change: Change }) {
  const name = useId();
  // Chaque nombre dit combien de produits s'afficheraient en gardant les autres filtres.
  const anyCategory = filterProducts(products, { ...filters, category: null });
  const promoCount = filterProducts(products, { ...filters, promo: false }).filter(isOnPromo).length;
  const availableCount = filterProducts(products, { ...filters, available: false }).filter((item) => !isSoldOut(item)).length;

  return (
    <div className="divide-y divide-gris-fonce/15">
      <FilterGroup title="Catégories">
        {[{ slug: null, label: "Toutes", icon: null }, ...homeCategories].map((item) => {
          const active = filters.category === item.slug;
          const count = item.slug ? anyCategory.filter((product) => product.category === item.slug).length : anyCategory.length;
          return (
            <label
              key={item.slug ?? "toutes"}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-md px-3 text-[15px] leading-tight transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bordeaux",
                active ? "bg-noir font-semibold text-white" : "text-noir hover:bg-gris-clair",
              )}
            >
              <input
                type="radio"
                name={`${name}-categorie`}
                checked={active}
                onChange={() => change({ categorie: item.slug })}
                className="sr-only"
              />
              {item.icon ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.icon} alt="" className={cn("h-6 w-6 shrink-0", active && "invert")} />
              ) : null}
              <span className="flex-1">{item.label}</span>
              <Count value={count} light={active} />
            </label>
          );
        })}
      </FilterGroup>

      <FilterGroup title="Prix en FCFA">
        <div className="grid grid-cols-2 gap-3 px-3 pb-2">
          <PriceField label="Minimum" value={filters.min} onChange={(value) => change({ min: value }, false)} />
          <PriceField label="Maximum" value={filters.max} onChange={(value) => change({ max: value }, false)} />
        </div>
      </FilterGroup>

      <FilterGroup title="Afficher seulement">
        <Checkbox label="En promotion" count={promoCount} checked={filters.promo} onChange={(on) => change({ promo: on ? "1" : null })} />
        <Checkbox label="Disponibles" count={availableCount} checked={filters.available} onChange={(on) => change({ dispo: on ? "1" : null })} />
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="p-2">
      <legend className="float-left w-full px-3 pb-2 pt-3 font-heading text-base font-bold text-noir">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function Count({ value, light = false }: { value: number; light?: boolean }) {
  return (
    <span className={cn("text-sm font-normal tabular-nums", light ? "text-white/80" : "text-gris-fonce")}>
      {value}
      <span className="sr-only"> produit{value > 1 ? "s" : ""}</span>
    </span>
  );
}

function PriceField({ label, value, onChange }: { label: string; value: number | null; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm text-gris-fonce">
      {label}
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 9))}
        className="mt-1 h-11 w-full rounded-md border border-gris-fonce/30 bg-white px-3 text-base text-noir"
      />
    </label>
  );
}

function Checkbox({ label, count, checked, onChange }: { label: string; count: number; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md px-3 text-[15px] text-noir hover:bg-gris-clair">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-5 w-5 accent-bordeaux" />
      <span className="flex-1">{label}</span>
      <Count value={count} />
    </label>
  );
}
