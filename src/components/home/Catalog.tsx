"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { useShop } from "@/components/shop/ShopProvider";
import { withViewTransition } from "@/components/shop/motion";
import { ProductCard } from "@/components/shop/ProductCard";
import { goToProducts, PRODUCTS_ANCHOR_ID } from "@/components/shop/navigation";
import { getCategoryLabel, homeCategories, sidebarPromo } from "@/data/home";
import { matchesSearch, shopHref } from "@/lib/catalog";
import { cn } from "@/lib/cn";

function useCategorySelection() {
  const { setCategory, setQuery } = useShop();
  const router = useRouter();
  const pathname = usePathname();
  return (slug: string | null) => {
    withViewTransition(() => {
      setCategory(slug);
      setQuery("");
    });
    if (slug && window.innerWidth < 1024) goToProducts(router, pathname);
  };
}

/** F. Bloc « Nos catégories » : filtre la grille des produits populaires. */
export function CategorySidebar() {
  const { category } = useShop();
  const select = useCategorySelection();

  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="scroll-mt-20 self-start overflow-hidden rounded-xl bg-white ring-1 ring-gris-fonce/15"
    >
      <h2 id="categories-heading" className="scroll-mt-20 bg-bordeaux px-5 py-3.5 text-lg text-white">
        Nos catégories
      </h2>
      <ul className="grid grid-cols-2 p-2 lg:grid-cols-1">
        {homeCategories.map((item) => {
          const active = category === item.slug;
          return (
            <li key={item.slug} className="max-lg:last:odd:col-span-2">
              <button
                id={`category-${item.slug}`}
                type="button"
                aria-pressed={active}
                onClick={() => select(active ? null : item.slug)}
                className={cn(
                  "group flex min-h-12 w-full scroll-mt-20 items-center gap-3 rounded-md px-3 text-left text-sm leading-tight transition-colors lg:gap-4 lg:text-[15px]",
                  active ? "bg-noir font-semibold text-white" : "text-noir hover:bg-gris-clair",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.icon} alt="" className={cn("h-6 w-6 shrink-0", active && "invert")} />
                <span className="flex-1">{item.label}</span>
                <Icon
                  name={active ? "close" : "chevron-down"}
                  className={cn(
                    "h-4 w-4 max-lg:hidden",
                    active
                      ? "text-white"
                      : "-rotate-90 text-gris-fonce/50 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none",
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** F. Petite bannière bordeaux sous les catégories. */
export function SidebarPromo() {
  const { setCategory, setQuery } = useShop();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <section
      aria-labelledby="promo-heading"
      className="group relative isolate min-h-60 overflow-hidden rounded-xl bg-bordeaux p-5 text-white lg:min-h-[27rem] lg:p-6"
    >
      <Image
        src={sidebarPromo.image}
        alt=""
        width={900}
        height={900}
        sizes="440px"
        className="absolute -bottom-16 -right-16 -z-10 w-64 max-w-none transition-transform duration-1000 ease-out-strong group-hover:rotate-[24deg] motion-reduce:transition-none lg:bottom-auto lg:-right-28 lg:top-[13.5rem] lg:w-[27rem]"
      />
      <h2 id="promo-heading" className="max-w-[9ch] font-wide text-[1.7rem] font-extrabold italic leading-[1.05] lg:text-[2.1rem]">
        {sidebarPromo.title}
      </h2>
      <p className="mt-2 max-w-[18ch] text-sm text-white/90">{sidebarPromo.text}</p>
      <button
        type="button"
        onClick={() => {
          withViewTransition(() => {
            setCategory(sidebarPromo.category);
            setQuery("");
          });
          goToProducts(router, pathname);
        }}
        className="pressable mt-4 inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-bordeaux hover:bg-gris-clair focus-visible:outline-white"
      >
        {sidebarPromo.cta}
      </button>
    </section>
  );
}

/** Nombre de produits montrés sur l'accueil ; la boutique affiche tout. */
const HOME_LIMIT = 12;

/** G. Produits populaires, filtrés par la recherche et la catégorie choisie. */
export function PopularProducts() {
  const { products: allProducts, query, category, setQuery, setCategory } = useShop();
  const q = query.trim();
  const products = allProducts.filter(
    (product) => (!category || product.category === category) && matchesSearch(product, q),
  );
  const filtered = Boolean(q || category);
  const reset = () =>
    withViewTransition(() => {
      setQuery("");
      setCategory(null);
    });

  return (
    <section id={PRODUCTS_ANCHOR_ID} aria-labelledby="products-heading" className="scroll-mt-20">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h2 id="products-heading" className="scroll-mt-20 text-[1.75rem] font-extrabold leading-tight text-noir md:text-[2rem]">
          Produits populaires
        </h2>
        {filtered ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-bordeaux hover:underline"
          >
            Voir tous les produits <Icon name="arrow-right" className="h-4 w-4" />
          </button>
        ) : (
          <Link href={shopHref()} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-bordeaux hover:underline">
            Voir toute la boutique <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        )}
        <p className={filtered ? "w-full text-sm text-gris-fonce" : "sr-only"} role="status">
          {filtered ? (
            <>
              {products.length} produit{products.length > 1 ? "s" : ""}
              {q ? <> pour « {q} »</> : null}
              {category ? <> dans {getCategoryLabel(category)}</> : null}
            </>
          ) : null}
        </p>
      </div>
      {products.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-5">
          {products.slice(0, HOME_LIMIT).map((product) => (
            <li key={product.id} style={{ viewTransitionName: `produit-${product.id}` }}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-lg bg-gris-clair px-6 py-12 text-center">
          <p className="font-heading text-xl font-bold text-noir">
            {filtered ? "Aucun produit ne correspond" : "Les produits arrivent bientôt"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-gris-fonce">
            {filtered
              ? "Essayez un mot plus court ou une autre catégorie, ou affichez toute la sélection."
              : "La sélection est en cours de préparation."}
          </p>
          {filtered ? <button
            type="button"
            onClick={reset}
            className="pressable mt-5 h-11 rounded-full bg-bordeaux px-6 text-sm font-semibold text-white hover:bg-rouge"
          >
            Voir tous les produits
          </button> : null}
        </div>
      )}
      {products.length > HOME_LIMIT ? (
        <div className="mt-6 text-center">
          <Link
            href={shopHref({ q: q || null, categorie: category })}
            className="pressable inline-flex h-12 items-center rounded-full bg-bordeaux px-8 text-sm font-semibold text-white hover:bg-rouge"
          >
            Voir les {products.length} produits
          </Link>
        </div>
      ) : null}
      {allProducts.some((product) => product.kind === "demo") ? (
        <p className="mt-4 text-xs text-gris-fonce">
          Les produits marqués « Démo » sont des exemples : photos d&apos;illustration et prix fictifs.
        </p>
      ) : null}
    </section>
  );
}
