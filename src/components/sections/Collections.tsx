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

const COLLECTIONS = [
  {
    id: "men",
    tag: "Shop",
    group: "Men’s wear",
    title: "Premium Modern Collection For Men",
    text: "Upgrade your daily look with our crafted pieces made from the finest fabrics for lasting comfort and timeless style.",
    from: 45,
    to: 180,
    src: "/images/category/men-collection.jpg",
    alt: "Man in an olive overshirt carrying a backpack",
  },
  {
    id: "women",
    tag: "Shop",
    group: "Women’s wear",
    title: "Modern Wardrobe For Her, Reimagined",
    text: "Discover elegant silhouettes and versatile essentials designed to bring confidence, comfort, and a refined touch to every look.",
    from: 55,
    to: 220,
    src: "/images/category/women-collection.jpg",
    alt: "Woman in a cream ribbed sweater",
  },
  {
    id: "kids",
    tag: "Shop",
    group: "Baby’s wear",
    title: "Elevated Looks For Little Ones, Made Timeless",
    text: "Explore comfortable, playful styles made with thoughtful details and everyday versatility for a wardrobe.",
    from: 35,
    to: 120,
    src: "/images/category/kids-collection.jpg",
    alt: "Smiling boy in an olive utility jacket and cream hoodie",
  },
] as const;

const usd = (n: number) => `$${n.toFixed(2)}`;

/* ---------- Icons ---------- */
// Figma র money-bag আইকনের মতো সরল সংস্করণ (চাইলে আসল SVG দিয়ে বদলানো যাবে)
function BagIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="#000"
      aria-hidden="true"
    >
      <path d="M10 2h8l-2.2 4.3C20.6 8.4 24 12.4 24 16.8 24 21.7 19.8 25.5 14 25.5S4 21.7 4 16.8c0-4.4 3.4-8.4 8.2-10.5L10 2Z" />
    </svg>
  );
}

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

/* ---------- Section ---------- */
export default function Collections() {
  const root = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-head]", {
        opacity: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: header.current,
          start: "top 85%",
          once: true,
        },
      });

      // প্রতিটা row: ছবি হালকা zoom-out হয়, লেখাগুলো নিচ থেকে উঠে আসে
      gsap.utils.toArray<HTMLElement>(".cat-row").forEach((row) => {
        const img = row.querySelector("[data-img]");
        const copy = row.querySelectorAll("[data-copy]");
        gsap
          .timeline({
            scrollTrigger: { trigger: row, start: "top 80%", once: true },
          })
          .from(
            img,
            {
              scale: 1.12,
              duration: 1.2,
              ease: "power3.out",
              clearProps: "transform",
            },
            0,
          )
          .from(
            copy,
            {
              opacity: 0,
              y: 30,
              duration: 0.8,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform",
            },
            0.1,
          );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="collections"
      aria-labelledby="collections-title"
      className="bg-white"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-10 px-4 py-16 sm:px-6 md:gap-[60px] md:py-20 lg:px-10 xl:px-20 xl:py-[100px]">
        {/* ===== Header ===== */}
        <header
          ref={header}
          className="flex w-full max-w-[728px] flex-col items-center gap-2"
        >
          <span
            data-head
            className={`inline-flex items-center gap-[6px] bg-black px-[10px] py-[6px] text-[14px] font-medium leading-none text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] ${PLAYFAIR}`}
          >
            <span className="size-[5px] bg-[#FB6D03]" aria-hidden="true" />
            Our Collections
          </span>

          <div className="flex w-full flex-col items-center gap-4 text-center">
            <h2
              id="collections-title"
              data-head
              className={`max-w-[728px] text-[34px] font-medium leading-[1.1] text-black sm:text-[44px] md:text-[52px] lg:text-[60px] ${PLAYFAIR}`}
            >
              Discover Refined Style For Every Occasion.
            </h2>
            <p
              data-head
              className="max-w-[626px] text-base leading-[1.6] text-black/70"
            >
              Explore thoughtfully designed collections that combine
              contemporary silhouettes, premium details, and effortless everyday
              comfort.
            </p>
          </div>
        </header>

        {/* ===== ৩টা row (মাঝেরটা উল্টো দিকে) ===== */}
        <div className="flex w-full flex-col gap-3 lg:gap-5">
          {COLLECTIONS.map((c, i) => {
            const flip = i % 2 === 1; // Women row: ছবি ডানে
            return (
              <article
                key={c.id}
                className={`cat-row grid gap-5 bg-[#F8F8F8] p-3 sm:p-4 lg:grid-cols-[591fr_511fr] lg:items-center lg:gap-10 lg:py-5 xl:gap-20 min-[1440px]:grid-cols-[591px_511px] ${
                  flip ? "lg:pl-[78px] lg:pr-5" : "lg:pl-5 lg:pr-[60px]"
                }`}
              >
                {/* ছবির প্যানেল (Figma: 591×528, সাদা) */}
                <div
                  className={`relative aspect-[591/528] overflow-hidden bg-white sm:aspect-[16/10] lg:aspect-[591/528] ${
                    flip ? "lg:order-2" : ""
                  }`}
                >
                  <div data-img className="absolute inset-0">
                    <Image
                      src={c.src}
                      alt={c.alt}
                      fill
                      sizes="(min-width: 1024px) 600px, 100vw"
                      className="select-none object-cover object-top"
                      draggable={false}
                    />
                  </div>
                </div>

                {/* লেখা */}
                <div
                  className={`flex w-full flex-col gap-5 sm:gap-[30px] ${
                    flip ? "lg:order-1" : ""
                  }`}
                >
                  <div className="flex max-w-[467px] flex-col gap-3">
                    <div
                      data-copy
                      className="flex items-center gap-2 text-[12px] leading-none"
                    >
                      <span className="bg-white px-[10px] py-[6px] text-[#121212]/70">
                        {c.tag}
                      </span>
                      <span
                        className="size-[5px] rounded-full bg-black"
                        aria-hidden="true"
                      />
                      <span className="text-[#121212]">{c.group}</span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <h3
                        data-copy
                        className={`text-[28px] font-medium leading-[1.2] text-black sm:text-[32px] lg:text-[34px] xl:text-[40px] ${PLAYFAIR}`}
                      >
                        {c.title}
                      </h3>
                      <p
                        data-copy
                        className="text-base leading-[1.5] text-black/70"
                      >
                        {c.text}
                      </p>
                    </div>
                  </div>

                  {/* Pricing tag (Figma: 511×68, সাদা) */}
                  <div
                    data-copy
                    className="flex w-full flex-wrap items-center justify-between gap-3 bg-white p-2 sm:flex-nowrap sm:pr-[15px]"
                  >
                    <div className="flex min-w-0 items-center gap-[10px]">
                      <span className="grid size-[52px] shrink-0 place-items-center bg-[#F8F8F8]">
                        <BagIcon />
                      </span>
                      <div
                        className={`flex flex-col gap-[2px] font-medium ${PLAYFAIR}`}
                      >
                        <span className="text-[14px] leading-[21px] tracking-[-0.42px] text-[#787878]">
                          Pricing start from:
                        </span>
                        <span className="flex items-center gap-2 text-[16px] leading-[25px] tracking-[-0.48px] text-black lining-nums">
                          <span>{usd(c.from)}</span>
                          <span
                            className="h-px w-[10px] bg-black/10"
                            aria-hidden="true"
                          />
                          <span>{usd(c.to)}</span>
                        </span>
                      </div>
                    </div>

                    <a
                      href="#products"
                      className={`group flex h-11 w-full items-center justify-between gap-2 bg-black pl-4 pr-1 text-[14px] font-medium leading-[19px] text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] transition-transform duration-200 active:scale-[0.98] sm:h-[38px] sm:w-[130px] sm:shrink-0 ${PLAYFAIR}`}
                    >
                      <span>All Product</span>
                      <span className="grid size-9 shrink-0 place-items-center bg-white sm:size-[30px]">
                        <ArrowUpRight />
                      </span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
