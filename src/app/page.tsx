import HeroModels from "@/components/sections/HeroModels";
import HeroContent from "@/components/sections/HeroContent";
import LogoStrip from "@/components/sections/LogoStrip";
import ProductGrid from "@/components/sections/ProductGrid";
import PromoBanner from "@/components/sections/PromoBanner";

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="pt-[110px] md:pt-[130px] lg:pt-[140px]">
        <HeroModels />
        <HeroContent />
        <LogoStrip />
      </section>

      {/* Product grid */}
      <ProductGrid />

      {/* Promo banner */}
      <PromoBanner />
    </main>
  );
}
