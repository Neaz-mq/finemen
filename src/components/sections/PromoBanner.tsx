"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ---------- সহজে বদলানোর জায়গা ---------- */
// layout.tsx এ next/font এর variable নাম আলাদা হলে শুধু এই লাইন বদলান
const PLAYFAIR = "font-[family-name:var(--font-playfair)]";

const TEXT = {
  title: "Explore Exclusive Summer Styles & Enjoy Up To 70% Off",
  cta: "Check All Product",
  href: "#products",
};

export default function PromoBanner() {
  const root = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // পেছনের ছবি scroll এর সাথে ধীরে সরে (parallax, শুধু transform)
      gsap.fromTo(
        bg.current,
        { yPercent: -7, scale: 1.15 },
        {
          yPercent: 7,
          scale: 1.15,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

      // লেখা আর বাটন নিচ থেকে উঠে আসে
      gsap.from("[data-promo]", {
        opacity: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: root.current, start: "top 65%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label="Summer sale"
      className="relative isolate h-[460px] overflow-hidden bg-[#D9DBD8] md:h-[500px] lg:h-auto lg:aspect-[1440/531]"
    >
      {/* Background ছবি */}
      <div ref={bg} className="absolute inset-0 -z-10 will-change-transform">
        <Image
          src="/images/promo/summer-banner.jpg"
          alt="Three models in beige summer tailoring standing in a wheat field"
          fill
          sizes="100vw"
          className="object-cover object-[52%_50%]"
        />
      </div>

      {/* শুধু mobile/tablet: লেখা পড়তে সুবিধার জন্য নিচে হালকা আবছা সাদা */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-white/40 via-transparent to-transparent lg:hidden"
      />

      {/* লেখা + বাটন */}
      <div className="mx-auto flex h-full max-w-[1440px] flex-col items-center justify-end gap-6 px-6 pb-10 text-center sm:pb-12 lg:pb-[4.4vw]">
        <h2
          data-promo
          className={`max-w-[800px] text-[26px] font-medium uppercase leading-[1.25] text-black lining-nums sm:text-[30px] md:text-[34px] lg:text-[40px] ${PLAYFAIR}`}
        >
          {TEXT.title}
        </h2>

        {/* data-promo wrapper এ: GSAP animation আর বাটনের নিজের hover transition যেন না মেশে */}
        <div data-promo>
          <a
            href={TEXT.href}
            className={`group flex h-12 items-center gap-2 bg-black pl-4 pr-1 text-[14px] font-medium leading-[19px] text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] transition-transform duration-200 active:scale-[0.98] md:h-[42px] ${PLAYFAIR}`}
          >
            <span>{TEXT.cta}</span>
            <span className="grid size-10 shrink-0 place-items-center bg-white md:size-[34px]">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="-rotate-45 transition-transform duration-300 ease-out group-hover:-translate-y-[2px] group-hover:translate-x-[2px]"
              >
                <path d="M14.43 5.93 20.5 12l-6.07 6.07M3.5 12h16.83" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
