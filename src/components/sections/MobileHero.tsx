"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import ArrowButton from "@/components/ui/ArrowButton";
import { LOOKS } from "@/lib/looks";
import LookSheet from "./LookSheet";

gsap.registerPlugin(useGSAP);

/* ---------------------------------------------------------------
   শুধু mobile (< 768px) এর Hero — app / story এর মতো.
   - প্রথম স্ক্রিন জুড়ে: একজন বড় মডেল, দুই পাশে পরের/আগের মডেলের ঝলক
   - আঙুল দিয়ে swipe, বা পাশের মডেলে ট্যাপ করলে look বদলায়
   - উপরে story র মতো progress bar; আঙুল চেপে ধরলে থামে
   - মডেলের বুকে "Shop this look" → নিচ থেকে sheet (LookSheet)
   - Heading আর বাটন প্রথম স্ক্রিনেই
   Desktop/tablet এর Hero আলাদা: HeroModels + HeroContent (HeroSwitch দেখুন)
---------------------------------------------------------------- */

const PLAYFAIR = "font-[family-name:var(--font-playfair)]";
const SLIDE_SECONDS = 7;
const N = LOOKS.length;

// look i তে কোন মডেলের ছবি (desktop এর ক্রমের সাথে মেলানো)
const MODELS = [
  { src: "/images/hero/model-center.png", w: 390, h: 1024 },
  { src: "/images/hero/model-right.png", w: 384, h: 946 },
  { src: "/images/hero/model-far-right.png", w: 317, h: 840 },
  { src: "/images/hero/model-far-left.png", w: 317, h: 840 },
  { src: "/images/hero/model-left.png", w: 384, h: 946 },
];

// কেন্দ্র থেকে দূরত্ব d অনুযায়ী জায়গা. দূরত্ব stage এর উচ্চতার % (cqh) এ,
// মানে মডেলের নিজের মাপের অনুপাতে (মডেলের চওড়া ≈ 38cqh) — তাই যেকোনো স্ক্রিনে
// মডেলরা desktop এর runway এর মতো পাশাপাশি সারিতে থাকে
const PLACE: Record<number, { x: number; scale: number; opacity: number }> = {
  0: { x: 0, scale: 1, opacity: 1 },
  1: { x: 40, scale: 0.84, opacity: 0.55 },
  2: { x: 74, scale: 0.7, opacity: 0.22 },
};

// Entrance animation এর আগে লুকানো (flash ঠেকাতে)
const HIDDEN = { opacity: 0 } as const;

// কেন্দ্র থেকে look i কত ঘর দূরে (-2..2), চক্রাকারে
const offsetOf = (i: number, cur: number) =>
  ((((i - cur) % N) + N + Math.floor(N / 2)) % N) - Math.floor(N / 2);

export default function MobileHero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const tween = useRef<gsap.core.Tween | null>(null);
  const press = useRef<{
    x: number;
    y: number;
    t: number;
    id: number;
    axis: "x" | "y" | null;
  } | null>(null);
  const holdTimer = useRef<number | null>(null);

  // index: এখনকার look, prev: আগের look (কোন মডেল সারির এক মাথা থেকে
  // অন্য মাথায় যাবে সেটা জানতে — সেটা উড়ে না গিয়ে সরাসরি বসে)
  const [nav, setNav] = useState({ index: 0, prev: 0 });
  const index = nav.index;
  const [revealed, setRevealed] = useState(false);
  const [hold, setHold] = useState(false); // আঙুল চেপে ধরা
  const [dragging, setDragging] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);

  const look = LOOKS[index];
  const playing = revealed && !reduced && !hold && !sheet && inView;

  const go = useCallback(
    (to: number) =>
      setNav((n) => ({ index: ((to % N) + N) % N, prev: n.index })),
    [],
  );

  /* ---------- Preloader শেষ হলে শুরু ---------- */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    const id = window.setTimeout(sync, 0);
    mq.addEventListener("change", sync);

    const reveal = () => setRevealed(true);
    let fallback = 0;
    if (document.documentElement.dataset.revealed) {
      fallback = window.setTimeout(reveal, 0);
    } else {
      window.addEventListener("preloader:reveal", reveal, { once: true });
      fallback = window.setTimeout(reveal, 7000); // event কোনো কারণে না এলে
    }
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(fallback);
      mq.removeEventListener("change", sync);
      window.removeEventListener("preloader:reveal", reveal);
    };
  }, []);

  /* ---------- স্ক্রিনের বাইরে গেলে বা tab লুকালে থামানো ---------- */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setInView(e.isIntersecting && !document.hidden),
      { threshold: 0.35 },
    );
    io.observe(el);
    const onVis = () =>
      setInView(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  /* ---------- Entrance animation ---------- */
  useGSAP(
    () => {
      if (!revealed) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-m-reveal]");
      if (reduced) {
        gsap.set(items, { opacity: 1, y: 0 });
        gsap.set(".m-model-in", { opacity: 1, y: 0, scale: 1 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        ".m-model-in.is-active",
        { opacity: 0, y: 70, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: "expo.out" },
      )
        .fromTo(
          ".m-model-in:not(.is-active)",
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.08 },
          0.25,
        )
        .fromTo(
          items,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.8, stagger: 0.07 },
          0.35,
        );
    },
    { scope: root, dependencies: [revealed, reduced] },
  );

  /* ---------- Story progress: active bar ভরে, শেষ হলে পরের look ---------- */
  useEffect(() => {
    fills.current.forEach((f, i) => {
      if (!f) return;
      gsap.killTweensOf(f);
      gsap.set(f, { scaleX: i < index ? 1 : 0 });
    });
    const f = fills.current[index];
    if (!f) return;
    if (reduced) {
      gsap.set(f, { scaleX: 1 });
      return;
    }
    tween.current = gsap.to(f, {
      scaleX: 1,
      duration: SLIDE_SECONDS,
      ease: "none",
      paused: true,
      onComplete: () =>
        setNav((n) => ({ index: (n.index + 1) % N, prev: n.index })),
    });
    return () => {
      tween.current?.kill();
      tween.current = null;
    };
  }, [index, reduced]);

  useEffect(() => {
    tween.current?.paused(!playing);
  }, [playing, index]);

  /* ---------- Swipe / চেপে ধরা ---------- */
  const setDrag = (px: number) =>
    stage.current?.style.setProperty("--drag", `${px}px`);

  const clearHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = null;
  };

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("[data-no-swipe]")) return;
    press.current = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      id: e.pointerId,
      axis: null,
    };
    clearHold();
    holdTimer.current = window.setTimeout(() => setHold(true), 200);
  };

  const onMove = (e: React.PointerEvent) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.axis && Math.hypot(dx, dy) > 8) {
      p.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (p.axis === "x") {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        setDragging(true);
      } else {
        clearHold(); // পেজ উপর-নিচ scroll হচ্ছে
        setHold(false);
      }
    }
    if (p.axis === "x") setDrag(dx * 0.9);
  };

  const onUp = (e: React.PointerEvent) => {
    const p = press.current;
    press.current = null;
    clearHold();
    setHold(false);
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const v = dx / Math.max(1, performance.now() - p.t);
    setDragging(false);
    setDrag(0);
    if (p.axis === "x") {
      if (dx < -60 || v < -0.45) go(index + 1);
      else if (dx > 60 || v > 0.45) go(index - 1);
    }
  };

  const onCancel = () => {
    press.current = null;
    clearHold();
    setHold(false);
    setDragging(false);
    setDrag(0);
  };

  const closeSheet = useCallback(() => setSheet(false), []);

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Featured looks"
      className="relative flex h-[calc(100svh-64px-env(safe-area-inset-bottom))] min-h-[440px] flex-col overflow-hidden bg-white pt-[86px]"
    >
      {/* ===== মডেলরা (swipe করা যায়) ===== */}
      <div
        ref={stage}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative mt-3 min-h-0 flex-1 touch-pan-y select-none [container-type:size] ${
          dragging ? "is-dragging" : ""
        }`}
        style={{ ["--drag" as string]: "0px" }}
      >
        {LOOKS.map((l, i) => {
          const d = offsetOf(i, index);
          const m = MODELS[i];
          const active = d === 0;
          const place = PLACE[Math.abs(d)];
          // সারির এক মাথা থেকে অন্য মাথায় গেলে animation ছাড়া বসে (উড়ে যায় না)
          const jump = Math.abs(d - offsetOf(i, nav.prev)) > 2;
          return (
            <div
              key={l.id}
              aria-hidden={!active}
              onClick={() => !active && go(i)}
              className="absolute inset-0 flex items-end justify-center [.is-dragging_&]:transition-none!"
              style={{
                transform: `translateX(calc(${Math.sign(d) * place.x}cqh + var(--drag))) scale(${place.scale})`,
                transformOrigin: "50% 100%",
                opacity: place.opacity,
                zIndex: 3 - Math.abs(d),
                transition: jump
                  ? "none"
                  : "transform 700ms cubic-bezier(0.22,1,0.36,1), opacity 500ms ease",
                // শুধু মডেলের ছবির অংশটুকু ট্যাপ ধরে (পুরো চওড়া slide নয়),
                // তাই পাশের মডেলে ট্যাপ করলে সেই look এ যাওয়া যায়
                pointerEvents: "none",
              }}
            >
              <div
                className={`m-model-in relative flex h-full items-end justify-center pb-1 ${
                  active ? "is-active" : ""
                } pointer-events-auto ${active ? "" : "cursor-pointer"}`}
                style={HIDDEN}
              >
                {/* মেঝের ছায়া */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 left-1/2 h-5 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/20 blur-[10px]"
                />
                <Image
                  src={m.src}
                  alt={active ? `${l.label} look` : ""}
                  width={m.w}
                  height={m.h}
                  priority={i === 0}
                  sizes="70vw"
                  draggable={false}
                  className="relative h-full w-auto max-w-none object-contain"
                />
              </div>
            </div>
          );
        })}

        {/* ===== Shop this look (মডেলের বুকে) ===== */}
        <button
          type="button"
          data-no-swipe
          data-m-reveal
          onClick={() => setSheet(true)}
          aria-haspopup="dialog"
          aria-label={`Shop this look: ${look.label}, ${look.items.length} pieces, ${look.bundle.price}`}
          className="absolute z-10 flex items-center gap-2 whitespace-nowrap rounded-full bg-white/95 py-1.5 pl-1.5 pr-3 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.35)] backdrop-blur transition-transform duration-200 active:scale-95"
          style={{
            ...HIDDEN,
            top: "30%",
            left: "min(calc(50% + 9cqh), calc(100% - 158px))",
          }}
        >
          <span className="relative grid size-6 place-items-center rounded-full bg-[#FB6D03]">
            <span className="absolute inset-0 rounded-full bg-[#FB6D03] opacity-60 motion-safe:animate-ping" />
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="relative"
            >
              <path d="M5 7.5h14l-1 12.5H6L5 7.5Z" />
              <path d="M9 9.5V6a3 3 0 0 1 6 0v3.5" />
            </svg>
          </span>
          <span className="flex flex-col items-start leading-none">
            <span className={`text-[12px] font-medium text-black ${PLAYFAIR}`}>
              Shop this look
            </span>
            <span
              key={look.id}
              className="m-label-in mt-1 text-[11px] text-black/60"
            >
              {look.items.length} pieces ·{" "}
              {look.bundle.price.replace("USD ", "")}
            </span>
          </span>
        </button>
      </div>

      {/* ===== Heading + বাটন (প্রথম স্ক্রিনেই) ===== */}
      <div className="relative z-10 bg-white px-4 pb-5 pt-3">
        {/* ===== Story progress + look এর নাম (মডেলদের নিচে, caption এর মতো) ===== */}
        <div data-m-reveal style={HIDDEN} className="mb-3.5">
          <div className="flex gap-1.5" role="tablist" aria-label="Looks">
            {LOOKS.map((l, i) => (
              <button
                key={l.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Look ${i + 1}: ${l.label}`}
                onClick={() => go(i)}
                className="relative h-5 flex-1"
              >
                <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-black/12">
                  <span
                    ref={(el) => {
                      fills.current[i] = el;
                    }}
                    className="absolute inset-0 origin-left rounded-full bg-black"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <p
              aria-live={playing ? "off" : "polite"}
              className={`flex items-baseline gap-2 text-[13px] leading-none text-black ${PLAYFAIR}`}
            >
              <span className="text-black/45 lining-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span key={look.id} className="m-label-in font-medium">
                {look.label}
              </span>
            </p>
            <span
              className={`text-[11px] uppercase tracking-[0.14em] text-black/45 transition-opacity duration-300 ${
                hold ? "opacity-100" : "opacity-0"
              }`}
            >
              Paused
            </span>
          </div>
        </div>
        <h1
          data-m-reveal
          style={HIDDEN}
          className={`text-[clamp(28px,8.6vw,36px)] font-medium leading-[1.06] text-black lining-nums [@media(max-height:640px)]:text-[26px] ${PLAYFAIR}`}
        >
          Discovering Bold Style Through Modern Fashion.
        </h1>
        <p
          data-m-reveal
          style={HIDDEN}
          className="mt-2.5 text-[14px] leading-[1.5] text-black/65 [@media(max-height:879px)]:hidden"
        >
          Thoughtfully designed pieces with contemporary style and everyday
          comfort.
        </p>
        <div
          data-m-reveal
          style={HIDDEN}
          className="mt-4 flex items-stretch gap-2.5 [@media(max-height:640px)]:mt-3"
        >
          <ArrowButton href="#products" className="h-12 flex-1">
            Explore All Product
          </ArrowButton>
          <a
            href="#contact"
            className={`flex h-12 items-center justify-center whitespace-nowrap bg-white px-4 text-[14px] font-medium text-black max-[359px]:px-3 max-[359px]:text-[13px] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] transition-transform duration-200 active:scale-[0.98] ${PLAYFAIR}`}
          >
            Contact Us
          </a>
        </div>
      </div>

      <LookSheet look={look} index={index} open={sheet} onClose={closeSheet} />
    </section>
  );
}
