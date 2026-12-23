"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { normalizeSearch, useShop } from "@/components/shop/ShopProvider";
import { flyToCart, withViewTransition } from "@/components/shop/motion";
import { goToProducts, PRODUCTS_ANCHOR_ID } from "@/components/shop/navigation";
import { getCategoryLabel, homeCategories, sidebarPromo } from "@/data/home";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import { getUnitPrice, isSoldOut, type Product } from "@/types/product";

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
            <li key={item.slug}>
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
                {item.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.icon} alt="" className={cn("h-6 w-6 shrink-0", active && "invert")} />
                ) : null}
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

function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useShop();
  const [justAdded, setJustAdded] = useState(0);
  const photoRef = useRef<HTMLDivElement>(null);
  const price = getUnitPrice(product);
  const promo = product.kind === "real" && product.promoPrice ? product : null;
  const soldOut = isSoldOut(product);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(0), 1600);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg bg-white ring-1 ring-gris-fonce/15 transition-shadow duration-300 hover:shadow-elevated">
      <div className="relative bg-white p-4 sm:p-5">
        <div ref={photoRef} className="relative aspect-square w-full">
          <Image
            src={product.image}
            alt={product.imageAlt ?? product.title}
            fill
            sizes="(min-width: 1280px) 240px, (min-width: 768px) 30vw, 45vw"
            className={cn(
              "object-contain transition-transform duration-500 ease-out-strong group-hover:-translate-y-1.5 group-hover:scale-[1.04] motion-reduce:transition-none",
              // Photos détourées du site seulement : sur une photo envoyée, l'ombre dessinerait un cadre.
              product.image.startsWith("/images/products/") && "drop-shadow-[0_14px_12px_rgb(0_0_0/0.22)]",
            )}
          />
        </div>
        {product.kind === "demo" ? (
          <span className="absolute right-3 top-3 rounded-sm bg-rouge px-2 py-0.5 text-xs font-bold text-white">
            Démo
          </span>
        ) : null}
        {soldOut || promo ? (
          <span className={cn("absolute right-3 top-3 rounded-sm px-2 py-0.5 text-xs font-bold text-white", soldOut ? "bg-gris-fonce" : "bg-rouge")}>
            {soldOut ? "Épuisé" : "Promo"}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="font-body text-sm font-medium leading-snug tracking-normal text-noir sm:text-[15px]">
          {product.title}
        </h3>
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          <span className="font-heading text-lg font-bold text-bordeaux sm:text-xl">
            {price ? formatPrice(price.amount) : "Prix à venir"}
          </span>
          {product.kind === "demo" && price ? <span className="text-xs text-gris-fonce">prix démo</span> : null}
          {promo ? (
            <s className="text-sm text-gris-fonce">
              <span className="sr-only">Ancien prix : </span>
              {formatPrice(promo.price.amount)}
            </s>
          ) : null}
        </p>
        <button
          type="button"
          disabled={soldOut}
          aria-label={soldOut ? `Épuisé : ${product.title}` : `Ajouter au panier : ${product.title}`}
          onClick={() => {
            flyToCart(photoRef.current);
            addToCart(product.id);
            setJustAdded((value) => value + 1);
          }}
          className={cn(
            "pressable mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md text-[13px] font-semibold text-white sm:text-sm",
            soldOut ? "cursor-not-allowed bg-gris-fonce/60" : justAdded ? "bg-noir" : "bg-bordeaux hover:bg-rouge",
          )}
        >
          {soldOut ? null : <Icon name={justAdded ? "check" : "cart"} className="h-4 w-4 max-[399px]:hidden" />}
          {soldOut ? "Épuisé" : justAdded ? "Ajouté" : "Ajouter au panier"}
        </button>
      </div>
    </article>
  );
}

/** G. Produits populaires, filtrés par la recherche et la catégorie choisie. */
export function PopularProducts() {
  const { products: allProducts, query, category, setQuery, setCategory } = useShop();
  const q = normalizeSearch(query);
  const products = allProducts.filter((product) => {
    if (category && product.category !== category) return false;
    if (!q) return true;
    const haystack = normalizeSearch(
      [product.title, getCategoryLabel(product.category), ...(product.keywords ?? [])].join(" "),
    );
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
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
        ) : null}
        <p className={filtered ? "w-full text-sm text-gris-fonce" : "sr-only"} role="status">
          {filtered ? (
            <>
              {products.length} produit{products.length > 1 ? "s" : ""}
              {q ? <> pour « {query.trim()} »</> : null}
              {category ? <> dans {getCategoryLabel(category)}</> : null}
            </>
          ) : null}
        </p>
      </div>
      {products.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-5">
          {products.map((product) => (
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
      {allProducts.some((product) => product.kind === "demo") ? (
        <p className="mt-4 text-xs text-gris-fonce">
          Les produits marqués « Démo » sont des exemples : photos d&apos;illustration et prix fictifs.
        </p>
      ) : null}
    </section>
  );
}
