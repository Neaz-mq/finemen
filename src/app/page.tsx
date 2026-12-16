import HeroModels from "@/components/sections/HeroModels";
import HeroContent from "@/components/sections/HeroContent";
import LogoStrip from "@/components/sections/LogoStrip";
import ProductGrid from "@/components/sections/ProductGrid";
import PromoBanner from "@/components/sections/PromoBanner";
import Collections from "@/components/sections/Collections";
import Testimonials from "@/components/sections/Testimonials";
import FooterCta from "@/components/sections/FooterCta";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <main>
        {/* Hero */}
        <section id="runway" className="pt-[110px] md:pt-[130px] lg:pt-[140px]">
          <HeroModels />
          <HeroContent />
          <LogoStrip />
        </section>

        {/* Product grid */}
        <ProductGrid />

        {/* Promo banner */}
        <PromoBanner />

        {/* Category / Collections */}
        <Collections />

        {/* Testimonials */}
        <Testimonials />

        {/* Footer CTA */}
        <FooterCta />
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}
