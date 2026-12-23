import type { ReactNode } from "react";
import { BackToTop } from "@/components/layout/BackToTop";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { CartToast } from "@/components/shop/CartToast";
import { ShopProvider } from "@/components/shop/ShopProvider";
import { getTopBarItems } from "@/data/home";
import { canOrder } from "@/lib/order";
import { getShopData } from "@/lib/shop-data";

/** Cadre du site public : en-tête, panier et pied de page. L'admin ne l'utilise pas. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const { products, settings } = await getShopData();
  const open = canOrder(settings, products);
  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-noir focus:shadow-elevated"
      >
        Aller au contenu
      </a>
      <ShopProvider products={products}>
        <SiteHeader topBarItems={getTopBarItems(settings, open)} />
        <main id="contenu" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter settings={settings} open={open} />
        <CartDrawer whatsapp={settings.whatsapp} />
        <CartToast />
        <BackToTop />
      </ShopProvider>
    </>
  );
}
