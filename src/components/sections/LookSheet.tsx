"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { addToCart } from "@/lib/cart";
import type { Look } from "@/lib/looks";
import { LookThumb } from "./LookCard";

/* ---------------------------------------------------------------
   Mobile: "Shop this look" bottom sheet (app এর মতো নিচ থেকে ওঠে).
   - look এর ৩টা জিনিস, প্রতিটার "+" (কার্টে যোগ), bundle দাম, "Add Full Look"
   - বন্ধ: পেছনের কালো অংশে ট্যাপ, ✕, Esc, বা উপরের হাতল ধরে নিচে টানা
   - খোলা থাকলে পেছনের পেজ scroll হয় না
---------------------------------------------------------------- */

const PLAYFAIR = "font-[family-name:var(--font-playfair)]";

type Props = {
  look: Look;
  index: number;
  open: boolean;
  onClose: () => void;
};

export default function LookSheet({ look, index, open, onClose }: Props) {
  const lenis = useLenis();
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ y: number; t: number } | null>(null);
  const [dragY, setDragY] = useState(0);
  const [added, setAdded] = useState<string | null>(null); // "+" চাপার পর ✓

  // খোলা থাকলে: পেছনের পেজ থামানো, Esc এ বন্ধ, ✕ এ focus
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.classList.add("menu-locked");
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.classList.remove("menu-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis, onClose]);

  // "+" চাপার পর ✓ চিহ্ন একটু পরে মুছে যায়
  useEffect(() => {
    if (!added) return;
    const id = window.setTimeout(() => setAdded(null), 1400);
    return () => window.clearTimeout(id);
  }, [added]);

  // উপরের হাতল ধরে নিচে টানলে বন্ধ
  const onDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    setDragY(Math.max(0, e.clientY - drag.current.y));
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dy = e.clientY - d.y;
    const v = dy / Math.max(1, performance.now() - d.t); // px/ms
    setDragY(0);
    if (dy > 110 || v > 0.6) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] md:hidden"
      inert={!open}
      aria-hidden={!open}
    >
      {/* পেছনের কালো অংশ */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/45 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="look-sheet-title"
        className={`absolute inset-x-0 bottom-0 flex max-h-[86svh] flex-col rounded-t-[22px] bg-white shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.35)] ${
          dragY
            ? ""
            : "transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        }`}
        style={{
          transform: open ? `translateY(${dragY}px)` : "translateY(105%)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {/* হাতল + শিরোনাম (এখান থেকে টেনে নামানো যায়) */}
        <div
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => {
            drag.current = null;
            setDragY(0);
          }}
          className="touch-none select-none px-5 pb-3 pt-2.5"
        >
          <span
            aria-hidden="true"
            className="mx-auto mb-3 block h-1 w-10 rounded-full bg-black/15"
          />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-black/50">
                Look {String(index + 1).padStart(2, "0")} · {look.items.length}{" "}
                pieces
              </p>
              <h2
                id="look-sheet-title"
                className={`mt-1 text-[24px] font-medium leading-tight text-black ${PLAYFAIR}`}
              >
                {look.label}
              </h2>
            </div>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid size-9 shrink-0 place-items-center rounded-full bg-[#F4F4F4] text-black transition-transform active:scale-90"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="m2.5 2.5 7 7M9.5 2.5l-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* জিনিসগুলো */}
        <div
          className="overflow-y-auto overscroll-contain px-5"
          data-lenis-prevent
        >
          <ul className="flex flex-col gap-2">
            {look.items.map((it) => {
              const done = added === it.id;
              return (
                <li
                  key={it.id}
                  className="flex items-center gap-3 bg-[#F8F8F8] p-2 pr-3"
                >
                  <div className="relative size-[68px] shrink-0 overflow-hidden bg-white">
                    <LookThumb item={it} size={68} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-[11px] leading-none text-black/50">
                      Men’s wear
                    </span>
                    <span
                      className={`text-[15px] font-medium leading-snug text-black ${PLAYFAIR}`}
                    >
                      {it.name}
                    </span>
                    <span
                      className={`flex items-baseline gap-2 leading-none ${PLAYFAIR}`}
                    >
                      <span className="text-[14px] text-black">{it.price}</span>
                      <s className="text-[12px] text-black/45">{it.was}</s>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(1);
                      setAdded(it.id);
                    }}
                    aria-label={`Add ${it.name} to cart`}
                    className={`grid size-10 shrink-0 place-items-center rounded-full text-white transition-[background-color,transform] duration-200 active:scale-90 ${
                      done ? "bg-black" : "bg-[#FB6D03]"
                    }`}
                  >
                    {done ? (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m3 7.5 2.6 2.5L11 4.5" />
                      </svg>
                    ) : (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M7 2.5v9M2.5 7h9" />
                      </svg>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Bundle + Add Full Look */}
        <div className="px-5 pb-5 pt-4">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p
                className={`text-[16px] font-medium leading-none text-black ${PLAYFAIR}`}
              >
                Complete The Look
              </p>
              <p className="mt-1.5 text-[12px] leading-none text-black/60">
                Bundle all {look.items.length} and save 10%
              </p>
            </div>
            <div className={`text-right leading-none ${PLAYFAIR}`}>
              <s className="block text-[12px] text-black/45">
                {look.bundle.was}
              </s>
              <span className="mt-1 block text-[18px] font-medium text-black">
                {look.bundle.price}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              addToCart(look.items.length);
              onClose();
            }}
            className={`flex h-[52px] w-full items-center justify-between bg-black pl-5 pr-1.5 text-[15px] font-medium text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] transition-transform active:scale-[0.98] ${PLAYFAIR}`}
          >
            Add Full Look to Cart
            <span className="grid size-10 place-items-center bg-white">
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
                className="-rotate-45"
              >
                <path d="M14.43 5.93 20.5 12l-6.07 6.07M3.5 12h16.83" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
