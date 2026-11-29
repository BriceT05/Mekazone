import { HeroSection } from "@/components/home/HeroSection";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { PromoBannerSection } from "@/components/home/PromoBannerSection";
import { ProductRail } from "@/components/home/ProductRail";
import { homeProducts } from "@/data/home";

export default function Home() {
  return (
    <>
      <HeroSection />
      <CategoryGrid />
      <PromoBannerSection />
      <ProductRail title="Sélection de produits" products={homeProducts} />
    </>
  );
}
