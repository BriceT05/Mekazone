"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Drawer } from "@/components/ui/Drawer";
import { Icon } from "@/components/ui/Icon";
import { useShop } from "@/components/shop/ShopProvider";
import { CategoryMenu } from "./CategoryMenu";
import { HeaderSearch } from "./HeaderSearch";
import { brand } from "@/data/site";
import type { InfoItem } from "@/data/home";
import { cn } from "@/lib/cn";

// `wideOnly` : masqué entre 768 et 1279 px, où la barre manque de place (le menu mobile garde tout).
type NavItem = { label: string; href?: string; soon?: boolean; wideOnly?: boolean };

// C. Menu de navigation (ordre de la maquette). « Boutique » n'existe pas encore :
// l'entrée est affichée comme indisponible plutôt que de mener à une 404.
const navItems: NavItem[] = [
  { label: "Accueil", href: "/" },
  { label: "Boutique", soon: true, wideOnly: true },
  { label: "Catégories", href: "/#categories", wideOnly: true },
  { label: "À propos", href: "/a-propos" },
  { label: "FAQ", href: "/faq" },
  { label: "Livraison", href: "/livraison" },
  { label: "Contact", href: "/contact" },
];

function isActive(pathname: string, href?: string) {
  if (!href || href.includes("#")) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function CartButton({ className }: { className?: string }) {
  const { itemCount, setCartOpen } = useShop();
  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      aria-label={`Ouvrir le panier, ${itemCount} article${itemCount > 1 ? "s" : ""}`}
      data-cart-target
      className={cn(
        "inline-flex h-full items-center gap-2 bg-bordeaux px-4 sm:px-5 text-sm font-semibold text-white transition-colors hover:bg-rouge focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white",
        className,
      )}
    >
      <Icon name="cart" className="h-5 w-5" />
      <span aria-hidden="true">Panier</span>
      <span
        key={itemCount}
        aria-hidden="true"
        className={cn(
          "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold tabular-nums text-bordeaux",
          itemCount > 0 && "count-bump",
        )}
      >
        {itemCount}
      </span>
    </button>
  );
}

export function SiteHeader({ topBarItems }: { topBarItems: InfoItem[] }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerId = useId();
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Sur grand écran, seule la bande de navigation reste collée en haut : le panier y
  // apparaît quand la barre supérieure est sortie de l'écran.
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 130);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="relative z-40 bg-noir text-white md:sticky md:-top-[145px] lg:-top-[153px]">
      {/* A. Barre supérieure */}
      <div className="border-b border-white/10">
        <Container size="wide" className="flex h-10 items-center justify-between gap-4 text-xs sm:text-sm">
          <ul className="flex min-w-0 items-center gap-6 lg:gap-8">
            {topBarItems.map((item, index) => (
              <li
                key={item.title}
                className={cn("flex items-center gap-2 whitespace-nowrap text-white/90", index === 1 && "hidden lg:flex", index > 1 && "hidden xl:flex")}
              >
                <Icon name={item.icon} className="h-4 w-4 text-[#e0324c] sm:h-5 sm:w-5" />
                {item.title}
              </li>
            ))}
          </ul>
          <div className="flex h-full items-center gap-1">
            <span
              className="hidden h-full cursor-not-allowed items-center gap-2 whitespace-nowrap px-3 text-white/60 sm:inline-flex"
              title="Espace client bientôt disponible"
            >
              <Icon name="user" className="h-5 w-5" />
              Mon compte
              <span className="rounded-sm bg-white/10 px-1.5 py-0.5 text-[11px]">bientôt</span>
            </span>
            <CartButton />
          </div>
        </Container>
      </div>

      {/* B. En-tête principal */}
      <Container size="wide" className="flex items-center gap-4 py-3 md:gap-10 md:py-4">
        <Link
          href="/"
          className="shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Image
            src={brand.logo.src}
            alt="MEKAZONE — Accueil"
            width={brand.logo.width}
            height={brand.logo.height}
            sizes="(min-width: 1024px) 260px, (min-width: 768px) 220px, 170px"
            priority
            className="h-14 w-auto md:h-[72px] lg:h-20"
          />
        </Link>

        <p className="hidden shrink-0 border-l border-white/20 pl-6 text-[15px] leading-snug text-white/85 xl:-ml-4 xl:block">
          Toutes les pièces,
          <br />
          une seule destination
        </p>

        <HeaderSearch id="recherche-desktop" className="mx-auto hidden max-w-3xl md:flex" />

        <button
          ref={menuButtonRef}
          type="button"
          aria-label="Ouvrir le menu"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? drawerId : undefined}
          onClick={() => setMenuOpen(true)}
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-md text-white hover:bg-white/10 md:hidden"
        >
          <Icon name="menu" className="h-6 w-6" />
        </button>
      </Container>

      {/* Recherche mobile */}
      <Container size="wide" className="pb-4 md:hidden">
        <HeaderSearch id="recherche-mobile" />
      </Container>

      {/* C. Menu de navigation */}
      <nav aria-label="Navigation principale" className="hidden border-t border-white/10 bg-gris-fonce md:block">
        <Container size="wide" className="flex h-[52px] items-stretch">
          <div className="w-[230px] shrink-0 lg:w-[280px]">
            <CategoryMenu />
          </div>
          <ul className="flex items-stretch gap-1 pl-6 text-[15px] font-medium lg:gap-3 lg:pl-8">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.label} className={cn("whitespace-nowrap", item.wideOnly ? "hidden xl:flex" : "flex")}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex items-center px-2 transition-colors hover:text-white lg:px-3",
                        active ? "text-white" : "text-white/80",
                        "after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:origin-left after:bg-[#e0324c] after:transition-transform after:duration-300 after:ease-out-strong motion-reduce:after:transition-none lg:after:inset-x-3",
                        active
                          ? "after:scale-x-100 after:shadow-[0_-2px_14px_1px_#b5122b]"
                          : "after:scale-x-0 hover:after:scale-x-100",
                      )}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      className="inline-flex cursor-not-allowed items-center gap-1.5 px-2 text-white/65 lg:px-3"
                      title="Bientôt disponible"
                    >
                      {item.label}
                      <span className="sr-only"> (bientôt disponible)</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {stuck ? <CartButton className="menu-panel ml-auto hidden lg:inline-flex" /> : null}
        </Container>
      </nav>

      {menuOpen ? (
        <Drawer
          id={drawerId}
          title="Menu"
          onClose={closeMenu}
          triggerRef={menuButtonRef}
          closeOnDesktop
        >
          <nav aria-label="Navigation mobile" className="p-4">
            <ul className="flex flex-col">
              {navItems.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={isActive(pathname, item.href) ? "page" : undefined}
                      className="flex min-h-12 items-center rounded-md px-3 text-base font-medium text-noir hover:bg-gris-clair aria-[current=page]:text-bordeaux"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="flex min-h-12 items-center justify-between px-3 text-base text-gris-fonce">
                      {item.label}
                      <span className="text-sm">bientôt</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </Drawer>
      ) : null}
    </header>
  );
}
