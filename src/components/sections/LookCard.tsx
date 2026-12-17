"use client";

import { useState } from "react";
import Image from "next/image";
import { addToCart } from "@/lib/cart";
import type { Look, LookItem } from "@/lib/looks";

/* ---------------------------------------------------------------
   "In this look" কার্ড: 220px চওড়া ধরে আঁকা (CARD_W).
   স্ক্রিন অনুযায়ী ছোট-বড় করে HeroModels (transform: scale(var(--k))).
   Desktop এ k ≈ 1, তাই লেখা: নাম 11px, দাম 10px, শিরোনাম 12px —
   আগের 4–8px এর বদলে পড়ার মতো.
   কার্ডের ভেতরের জিনিস (look) আসে: src/lib/looks.ts
---------------------------------------------------------------- */

export const CARD_W = 220;
const THUMB = 48; // ছবির বক্স (px)
const THUMB_FIGMA = 46; // looks.ts এর box মাপ এই মাপ ধরে লেখা

// Figma তে "Look" এর জায়গায় "Lock" আর "Add" এর জায়গায় "All" লেখা ছিল (বানান ভুল).
// আমি শুদ্ধ করে দিয়েছি। Client অন্য কিছু চাইলে এখানে বদলান।
const TEXT = {
  title: "In this look",
  count: "3 Pieces",
  summaryTitle: "Complete The Look",
  summarySub: "Bundle all 3 and save 10%",
  cta: "Add Full Look to Cart",
};

// ছবি না থাকলে বা লোড না হলে হ্যাঙ্গার আইকন.
// size: ছবির বক্সের মাপ (px). Mobile এর "Shop this look" sheet ও এটা ব্যবহার করে
export function LookThumb({
  item,
  size = THUMB,
}: {
  item: LookItem;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const f = size / THUMB_FIGMA;

  if (!item.src || failed) {
    return (
      <div className="absolute inset-0 grid place-items-center">
        <svg
          width={Math.round(size * 0.46)}
          height={Math.round(size * 0.46)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#A3A3A3"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 7.5a2.2 2.2 0 1 0-2.2-2.2M12 7.5v1.8l8.5 6.3a1.3 1.3 0 0 1-.8 2.4H4.3a1.3 1.3 0 0 1-.8-2.4L12 9.3" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="absolute"
      style={
        item.box
          ? {
              left: item.box.l * f,
              top: item.box.t * f,
              width: item.box.w * f,
              height: item.box.h * f,
            }
          : { inset: (item.pad ?? 0) * f }
      }
    >
      <Image
        src={item.src}
        alt={item.name}
        fill
        sizes={`${size * 2}px`}
        onError={() => setFailed(true)}
        className="select-none object-contain"
        draggable={false}
      />
    </div>
  );
}

function Arrow({ className }: { className: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 12 12"
      fill="none"
      stroke="#000"
      strokeWidth="0.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`col-start-1 row-start-1 ${className}`}
      aria-hidden="true"
    >
      <path d="M3 9 9 3M4 3h5v5" />
    </svg>
  );
}

export default function LookCard({ look }: { look: Look }) {
  const ITEMS = look.items;
  return (
    <div
      className="relative flex flex-col gap-2.5 bg-[#F8F8F8] p-2.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)]"
      style={{ width: CARD_W }}
    >
      {/* কমলা hotspot: মাঝের মডেলের কাপড়ের উপর বসে */}
      <span
        aria-hidden="true"
        className="absolute -left-[16px] top-[2px] h-[11px] w-[11px] rounded-full bg-[#FB6D03] ring-[1.5px] ring-white"
      >
        <span className="absolute inset-0 rounded-full bg-[#FB6D03] opacity-60 motion-safe:animate-ping" />
      </span>

      <div className="flex flex-col gap-2">
        {/* Header */}
        <div data-row className="flex items-center justify-between">
          <span className="font-serif text-[12px] font-medium leading-none text-black">
            {TEXT.title}
          </span>
          <span className="font-serif text-[10px] leading-none text-black/70">
            {TEXT.count}
          </span>
        </div>

        {/* Product rows */}
        <ul className="flex flex-col gap-1">
          {ITEMS.map((it) => (
            <li
              key={it.id}
              data-row
              className="flex min-h-[60px] items-center gap-2 bg-white py-1.5 pl-1.5 pr-2"
            >
              {/* thumbnail */}
              <div
                className="relative shrink-0 overflow-hidden bg-[#F8F8F8]"
                style={{ width: THUMB, height: THUMB }}
              >
                <LookThumb item={it} />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                {/* Shop • Men’s wear */}
                <div className="flex items-center gap-1 text-[8px] leading-none">
                  <span className="rounded-full bg-[#F8F8F8] px-1.5 py-[3px] text-[#121212]/70">
                    Shop
                  </span>
                  <span className="size-[2px] rounded-full bg-black" />
                  <span className="whitespace-nowrap text-[#121212]">
                    Men’s wear
                  </span>
                </div>
                <span className="line-clamp-2 font-serif text-[11px] font-medium leading-[1.2] text-black">
                  {it.name}
                </span>
                <div className="flex items-baseline gap-1.5 font-serif leading-none">
                  <span className="whitespace-nowrap text-[10px] text-black">
                    {it.price}
                  </span>
                  <s className="whitespace-nowrap text-[8.5px] text-black/60">
                    {it.was}
                  </s>
                </div>
              </div>

              {/* + বাটন (ছোট, কিন্তু চারপাশে বড় ছোঁয়ার জায়গা) */}
              <button
                type="button"
                onClick={() => addToCart(1)}
                aria-label={`Add ${it.name}`}
                className="relative grid size-[18px] shrink-0 place-items-center rounded-full bg-[#FB6D03] transition-transform duration-200 after:absolute after:-inset-3 after:content-[''] hover:scale-110 active:scale-90"
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 8 8"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M2 4h4M4 2v4" />
                </svg>
              </button>
            </li>
          ))}
        </ul>

        {/* Summary */}
        <div
          data-row
          className="flex items-end justify-between gap-2 border-t border-white pt-2"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <span className="whitespace-nowrap font-serif text-[12px] font-medium leading-none text-black">
              {TEXT.summaryTitle}
            </span>
            <span className="whitespace-nowrap text-[8.5px] leading-none text-black/70">
              {TEXT.summarySub}
            </span>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1 font-serif leading-none">
            <s className="whitespace-nowrap text-[8.5px] text-black/60">
              {look.bundle.was}
            </s>
            <span className="whitespace-nowrap text-[11px] font-medium text-black">
              {look.bundle.price}
            </span>
          </div>
        </div>
      </div>

      {/* CTA: label rolls up, arrow flies out top-right and a new one enters bottom-left */}
      <button
        type="button"
        onClick={() => addToCart(ITEMS.length)}
        className="group flex h-8 w-full cursor-pointer items-center justify-between gap-2 bg-black py-1 pl-2.5 pr-1 shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)]"
      >
        <span className="block h-[14px] overflow-hidden">
          <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform motion-safe:group-hover:-translate-y-1/2 motion-safe:group-focus-visible:-translate-y-1/2">
            <span className="block h-[14px] whitespace-nowrap font-serif text-[11px] font-medium leading-[14px] text-white">
              {TEXT.cta}
            </span>
            <span
              aria-hidden="true"
              className="block h-[14px] whitespace-nowrap font-serif text-[11px] font-medium leading-[14px] text-white"
            >
              {TEXT.cta}
            </span>
          </span>
        </span>
        <span className="grid size-6 place-items-center overflow-hidden bg-white">
          <Arrow className="transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform motion-safe:group-hover:-translate-y-6 motion-safe:group-hover:translate-x-6 motion-safe:group-focus-visible:-translate-y-6 motion-safe:group-focus-visible:translate-x-6" />
          <Arrow className="-translate-x-6 translate-y-6 transition-transform delay-75 duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform motion-reduce:hidden motion-safe:group-hover:translate-x-0 motion-safe:group-hover:translate-y-0 motion-safe:group-focus-visible:translate-x-0 motion-safe:group-focus-visible:translate-y-0" />
        </span>
      </button>
    </div>
  );
}
