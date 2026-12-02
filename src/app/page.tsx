import HeroModels from "@/components/sections/HeroModels";
import HeroContent from "@/components/sections/HeroContent";

export default function Home() {
  return (
    <main>
      {/* Hero (logo strip পরের ধাপে আসবে) */}
      <section className="pt-[110px] md:pt-[130px] lg:pt-[140px]">
        <HeroModels />
        <HeroContent />
      </section>

      {/* scroll/parallax টেস্টের জন্য সাময়িক */}
      <section className="flex h-screen items-center justify-center bg-neutral-100">
        <h2 className="font-serif text-4xl">Scroll test</h2>
      </section>
    </main>
  );
}