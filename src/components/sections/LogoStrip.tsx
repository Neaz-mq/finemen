"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

/* ---------- সহজে বদলানোর জায়গা ---------- */
const SPEED = 45; // marquee এর গতি (px / সেকেন্ড), স্থির থাকে
const REPEAT_PER_HALF = 2; // এক অংশে পুরো সেট কতবার (বড় screen এ ফাঁকা না দেখাতে)

/* ---------- Logo ছবি (Figma মাপ হুবহু) ----------
   ফাইল রাখুন: public/images/logos/ এ (SVG) */
const LOGOS = [
  { src: "/images/logos/logo-sunburst.svg", w: 170, h: 32 }, // 0
  { src: "/images/logos/logo-lgpsm.svg", w: 177, h: 30 }, // 1
  { src: "/images/logos/logo-star.svg", w: 163, h: 30 }, // 2
  { src: "/images/logos/logo-plant.svg", w: 143, h: 43 }, // 3
] as const;

// Figma র সাজানো ক্রম: sunburst, lgpsm, star, plant, sunburst, star, lgpsm
const ORDER = [0, 1, 2, 3, 0, 2, 1] as const;

/* ---------- একটা marquee row ---------- */
function MarqueeRow({
  reverse = false,
  start = 0,
  className = "",
}: {
  reverse?: boolean;
  start?: number;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    const box = wrap.current;
    if (!el || !box) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let tween: gsap.core.Tween | null = null;
    let visible = true;

    // track এর মাপ বদলালে (বা display:none থেকে দেখা গেলে) নতুন করে বানায়
    const build = () => {
      tween?.kill();
      tween = null;
      const half = el.scrollWidth / 2;
      if (!half || reduce) {
        gsap.set(el, { x: 0 });
        return;
      }
      gsap.set(el, { x: reverse ? -half : 0 });
      tween = gsap.to(el, {
        x: reverse ? 0 : -half,
        duration: half / SPEED,
        ease: "none",
        repeat: -1,
      });
      if (!visible) tween.pause();
    };

    const ro = new ResizeObserver(build);
    ro.observe(el);

    // screen এর বাইরে গেলে animation থামে (performance)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      tween?.paused(!visible);
    });
    io.observe(box);

    return () => {
      ro.disconnect();
      io.disconnect();
      tween?.kill();
    };
  }, [reverse]);

  const half = (hidden: boolean) =>
    Array.from({ length: REPEAT_PER_HALF }, (_, r) =>
      ORDER.map((_, i) => {
        const logo = LOGOS[ORDER[(i + start) % ORDER.length]];
        return (
          <div
            key={`${hidden ? "b" : "a"}-${r}-${i}`}
            aria-hidden={hidden || undefined}
            style={{ "--w": logo.w } as React.CSSProperties}
            className="flex shrink-0 items-center pr-11 md:pr-[71px]"
          >
            <Image
              src={logo.src}
              alt=""
              width={logo.w}
              height={logo.h}
              draggable={false}
              className="h-auto w-[calc(var(--w)*0.62px)] select-none md:w-[calc(var(--w)*1px)]"
            />
          </div>
        );
      }),
    );

  return (
    <div ref={wrap} className={`overflow-hidden ${className}`}>
      <div
        ref={track}
        className="flex w-max items-center will-change-transform"
      >
        {half(false)}
        {half(true)}
      </div>
    </div>
  );
}

/* ---------- Section ---------- */
export default function LogoStrip() {
  return (
    <section
      id="brands"
      aria-label="Brands we carry"
      className="overflow-hidden bg-white"
    >
      <div className="flex flex-col justify-center gap-6 py-8 md:h-[120px] md:py-0">
        <MarqueeRow />
        {/* শুধু mobile: দ্বিতীয় row উল্টো দিকে চলে */}
        <MarqueeRow reverse start={3} className="md:hidden" />
      </div>
    </section>
  );
}
