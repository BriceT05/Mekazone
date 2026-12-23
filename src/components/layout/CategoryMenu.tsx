"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { useShop } from "@/components/shop/ShopProvider";
import { goToProducts } from "@/components/shop/navigation";
import { getCategoryLabel, homeCategories } from "@/data/home";
import { cn } from "@/lib/cn";

/** Bouton « Toutes les catégories » : menu déroulant qui filtre les produits de l'accueil. */
export function CategoryMenu() {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(homeCategories[0].slug);
  const { setCategory, setQuery } = useShop();
  const router = useRouter();
  const pathname = usePathname();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const select = (slug: string | null) => {
    setCategory(slug);
    setQuery("");
    setOpen(false);
    goToProducts(router, pathname);
  };

  return (
    <div ref={rootRef} className="relative h-full">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="flex h-full w-full items-center gap-2 bg-bordeaux px-3 text-left lg:gap-3 lg:px-6 text-[15px] font-semibold text-white transition-colors hover:bg-rouge focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      >
        <Icon name="menu" className="h-6 w-6" />
        <span className="whitespace-nowrap">Toutes les catégories</span>
        <Icon
          name="chevron-down"
          className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          id={menuId}
          className="menu-panel absolute left-0 top-full z-50 flex w-full overflow-hidden rounded-b-xl bg-white shadow-elevated lg:w-[640px]"
        >
          <ul className="w-full shrink-0 py-2 lg:w-[280px]">
            {homeCategories.map((category) => (
              <li key={category.slug}>
                <button
                  type="button"
                  onClick={() => select(category.slug)}
                  onPointerEnter={() => setPreview(category.slug)}
                  onFocus={() => setPreview(category.slug)}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-3 px-5 text-left text-[15px] text-noir hover:bg-gris-clair focus-visible:-outline-offset-2",
                    preview === category.slug && "lg:bg-gris-clair",
                  )}
                >
                  {category.icon ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={category.icon} alt="" className="h-6 w-6" />
                  ) : null}
                  {category.label}
                </button>
              </li>
            ))}
            <li className="mt-1 border-t border-gris-fonce/10 pt-1">
              <button
                type="button"
                onClick={() => select(null)}
                className="flex min-h-12 w-full items-center px-5 text-[15px] font-semibold text-bordeaux hover:bg-gris-clair focus-visible:-outline-offset-2"
              >
                Tous les produits
              </button>
            </li>
          </ul>
          <div aria-hidden="true" className="relative hidden flex-1 bg-noir lg:block">
            <Image
              key={preview}
              src={`/images/categories/${preview}-800x600.jpg`}
              alt=""
              fill
              sizes="360px"
              className="photo-swap object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/85 to-transparent to-60%" />
            <p className="absolute bottom-5 left-6 font-heading text-xl font-bold text-white">
              {getCategoryLabel(preview)}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
