"use client";

import { useState } from "react";
import Image from "next/image";
import { addToCart } from "@/lib/cart";
import type { Look, LookItem } from "@/lib/looks";

/* ---------------------------------------------------------------
   Figma এর মাপে (px) আঁকা, 201px চওড়া কার্ড.
   স্ক্রিন অনুযায়ী ছোট-বড় করে HeroModels (transform: scale).
   এখন কার্ডের ভেতরের জিনিস (look) prop থেকে আসে: src/lib/looks.ts
---------------------------------------------------------------- */

// Figma তে "Look" এর জায়গায় "Lock" আর "Add" এর জায়গায় "All" লেখা ছিল (বানান ভুল).
// আমি শুদ্ধ করে দিয়েছি। Client অন্য কিছু চাইলে এখানে বদলান।
const TEXT = {
  title: "In this look",
  count: "3 Pieces",
  summaryTitle: "Complete The Look",
  summarySub: "Bundle all 3 and save 10%",
  cta: "Add Full Look to Cart",
};

// ছবি না থাকলে বা লোড না হলে হ্যাঙ্গার আইকন
function Thumb({ item }: { item: LookItem }) {
  const [failed, setFailed] = useState(false);

  if (!item.src || failed) {
    return (
      <div className="absolute inset-0 grid place-items-center">
        <svg
          width="20"
          height="20"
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
              left: item.box.l,
              top: item.box.t,
              width: item.box.w,
              height: item.box.h,
            }
          : { inset: item.pad ?? 0 }
      }
    >
      <Image
        src={item.src}
        alt={item.name}
        fill
        sizes="96px"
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
      width="12"
      height="12"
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
    <div className="relative flex w-[201px] flex-col gap-3 bg-[#F8F8F8] p-2">
      {/* কমলা hotspot (মাঝের মডেলের দিকে ইঙ্গিত করে) */}
      <span
        aria-hidden="true"
        className="absolute -left-[15px] top-[1px] h-[10px] w-[10px] rounded-full bg-[#FB6D03] ring-[1.5px] ring-white"
      >
        <span className="absolute inset-0 rounded-full bg-[#FB6D03] opacity-60 motion-safe:animate-ping" />
      </span>

      <div className="flex w-[185px] flex-col gap-2">
        {/* Header */}
        <div data-row className="flex h-[11px] items-center justify-between">
          <span className="font-serif text-[8px] font-medium leading-[11px] text-black">
            {TEXT.title}
          </span>
          <span className="font-serif text-[7px] font-normal leading-[9px] text-black">
            {TEXT.count}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {/* Product rows */}
          <ul className="flex flex-col gap-1">
            {ITEMS.map((it) => (
              <li
                key={it.id}
                data-row
                className="flex h-[54px] w-[185px] items-center gap-2 bg-white py-1 pl-1 pr-2"
              >
                {/* thumbnail 46×46 */}
                <div className="relative h-[46px] w-[46px] shrink-0 overflow-hidden bg-[#F8F8F8]">
                  <Thumb item={it} />
                </div>

                <div className="flex w-[119px] items-end justify-end gap-[11px]">
                  <div
                    className="flex w-[94px] flex-col"
                    style={{ gap: it.gap ?? 5 }}
                  >
                    {/* Shop • Men’s wear */}
                    <div className="flex h-2 items-center gap-[3px]">
                      <span className="flex h-2 items-center justify-center whitespace-nowrap rounded-full bg-[#F8F8F8] px-[3px] py-[2px] font-sans text-[5px] leading-none text-[#121212]/70">
                        Shop
                      </span>
                      <span className="h-[1.5px] w-[1.5px] rounded-full bg-black" />
                      <span className="whitespace-nowrap font-sans text-[5px] leading-none text-[#121212]">
                        Men’s wear
                      </span>
                    </div>

                    <div className="flex flex-col gap-[6px]">
                      <span className="whitespace-nowrap font-serif text-[8px] font-medium leading-none text-black">
                        {it.name}
                      </span>
                      <div className="flex items-end gap-1">
                        <span className="whitespace-nowrap font-serif text-[6px] font-normal leading-none text-black">
                          {it.price}
                        </span>
                        <span className="whitespace-nowrap font-serif text-[5px] font-normal leading-none text-black/70 line-through">
                          {it.was}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* + বাটন 14×14 */}
                  <button
                    type="button"
                    onClick={() => addToCart(1)}
                    aria-label={`Add ${it.name}`}
                    className="relative flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full bg-[#FB6D03] after:absolute after:-inset-3 after:content-[''] transition-transform duration-200 hover:scale-110 active:scale-90"
                  >
                    <svg
                      width="8"
                      height="8"
                      viewBox="0 0 8 8"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="0.6"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M2 4h4M4 2v4" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* divider */}
          <div className="h-px w-[185px] bg-white" />

          {/* Summary */}
          <div
            data-row
            className="flex h-5 w-[185px] items-end justify-between gap-5"
          >
            <div className="flex w-[88px] flex-col gap-1">
              <span className="whitespace-nowrap font-serif text-[10px] font-medium leading-none text-black">
                {TEXT.summaryTitle}
              </span>
              <span className="whitespace-nowrap font-sans text-[6px] font-normal leading-none text-black/70">
                {TEXT.summarySub}
              </span>
            </div>
            <div className="flex items-end gap-1">
              <span className="whitespace-nowrap font-serif text-[6px] font-normal leading-none text-black/70 line-through">
                {look.bundle.was}
              </span>
              <span className="whitespace-nowrap font-serif text-[8px] font-normal leading-none text-black">
                {look.bundle.price}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CTA: label rolls up, arrow flies out top-right and a new one enters bottom-left */}
      <button
        type="button"
        onClick={() => addToCart(ITEMS.length)}
        className="group flex h-7 w-[185px] cursor-pointer items-center justify-between gap-2 bg-black py-1 pl-2 pr-1 shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)]"
      >
        <span className="block h-[11px] overflow-hidden">
          <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform motion-safe:group-hover:-translate-y-1/2 motion-safe:group-focus-visible:-translate-y-1/2">
            <span className="block h-[11px] whitespace-nowrap font-serif text-[8px] font-medium leading-[11px] text-white">
              {TEXT.cta}
            </span>
            <span
              aria-hidden="true"
              className="block h-[11px] whitespace-nowrap font-serif text-[8px] font-medium leading-[11px] text-white"
            >
              {TEXT.cta}
            </span>
          </span>
        </span>
        <span className="grid h-5 w-5 place-items-center overflow-hidden bg-white">
          <Arrow className="transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform motion-safe:group-hover:-translate-y-5 motion-safe:group-hover:translate-x-5 motion-safe:group-focus-visible:-translate-y-5 motion-safe:group-focus-visible:translate-x-5" />
          <Arrow className="-translate-x-5 translate-y-5 transition-transform delay-75 duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform motion-reduce:hidden motion-safe:group-hover:translate-x-0 motion-safe:group-hover:translate-y-0 motion-safe:group-focus-visible:translate-x-0 motion-safe:group-focus-visible:translate-y-0" />
        </span>
      </button>
    </div>
  );
}
