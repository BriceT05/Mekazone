import { CategorySidebar, PopularProducts, SidebarPromo } from "@/components/home/Catalog";
import { Hero } from "@/components/home/Hero";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { advantageItems, getReassuranceItems, type InfoItem } from "@/data/home";
import { getShopData } from "@/lib/shop-data";
import { cn } from "@/lib/cn";

function InfoStrip({ items, className }: { items: InfoItem[]; className?: string }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-y-5 lg:grid-cols-4 lg:divide-x lg:divide-white/15", className)}>
      {items.map((item) => (
        <li
          key={item.title}
          className="flex flex-col gap-2 px-3 sm:flex-row sm:items-center sm:gap-4 lg:px-5"
        >
          <Icon name={item.icon} className="h-7 w-7 text-white lg:h-9 lg:w-9" />
          <span className="text-[13px] leading-snug text-white/80 sm:text-sm">
            <strong className="block text-sm font-semibold text-white sm:text-[15px]">{item.title}</strong>
            {item.text}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function Home() {
  const { settings } = await getShopData();
  return (
    <>
      <Hero />

      {/* E. Bandeau de réassurance, à cheval sur le bas du hero */}
      <Container size="wide" className="relative z-10 -mt-8 md:-mt-14">
        <section
          aria-label="Informations boutique"
          className="rounded-xl bg-gris-fonce px-2 py-5 shadow-elevated ring-1 ring-white/10 lg:py-6"
        >
          <InfoStrip items={getReassuranceItems(settings)} />
        </section>
      </Container>

      {/* F–H. Catalogue : catégories à gauche, produits à droite */}
      <Container
        size="wide"
        className="grid gap-6 py-8 md:py-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8"
      >
        <CategorySidebar />
        <div className="min-w-0 space-y-8 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <PopularProducts />
          <section aria-label="Nos atouts" className="rounded-xl bg-noir px-2 py-6">
            <InfoStrip items={advantageItems} />
          </section>
        </div>
        <SidebarPromo />
      </Container>
    </>
  );
}
