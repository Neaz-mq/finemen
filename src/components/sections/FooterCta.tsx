"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ---------- সহজে বদলানোর জায়গা ---------- */
// layout.tsx এ next/font এর variable নাম আলাদা হলে শুধু এই লাইন বদলান
const PLAYFAIR = "font-[family-name:var(--font-playfair)]";

function ArrowUpRight() {
  return (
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
  );
}

export default function FooterCta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // শুধু opacity + y; বাটনের ওপর নয়, wrapper এর ওপর animation
      gsap.from("[data-head]", {
        opacity: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="cta-title" className="bg-white">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-[30px] px-4 py-16 sm:px-6 md:py-20 lg:px-10 xl:px-20 xl:py-[100px]">
        <div className="flex w-full max-w-[968px] flex-col items-center gap-4 text-center">
          <h2
            id="cta-title"
            data-head
            className={`text-[34px] font-medium leading-[1.1] text-black sm:text-[44px] md:text-[52px] lg:text-[60px] ${PLAYFAIR}`}
          >
            Discover Your Signature Style, Redefined For Modern Living
          </h2>
          <p
            data-head
            className="max-w-[704px] text-base leading-[1.6] text-black/70"
          >
            Explore our latest collection of thoughtfully crafted pieces,
            designed to bring effortless confidence, refined comfort, and
            timeless style to every look.
          </p>
        </div>

        <div
          data-head
          className="flex w-full max-w-[346px] flex-col items-stretch gap-3 pt-2 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:pt-0"
        >
          <a
            href="#collections"
            className={`group flex h-12 items-center justify-between gap-2 bg-black pl-4 pr-1 text-[14px] font-medium leading-[19px] text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] transition-transform duration-200 active:scale-[0.98] sm:h-[42px] sm:w-[186px] ${PLAYFAIR}`}
          >
            <span>Explore All Product</span>
            <span className="grid size-10 shrink-0 place-items-center bg-white sm:size-[34px]">
              <ArrowUpRight />
            </span>
          </a>

          <a
            href="#products"
            className={`flex h-12 items-center justify-center bg-[#F8F8F8] px-4 text-[14px] font-medium leading-[19px] text-black transition-[transform,background-color] duration-200 hover:bg-[#EEEEEE] active:scale-[0.98] sm:h-[42px] sm:w-[148px] ${PLAYFAIR}`}
          >
            Shop New Arrivals
          </a>
        </div>
      </div>
    </section>
  );
}
