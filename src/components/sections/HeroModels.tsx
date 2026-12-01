"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import LookCard from "./LookCard";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------------------------------------------------------------
   Figma এর মাপ (px). সব position % এ বদলে নেওয়া হয়,
   তাই যেকোনো স্ক্রিনে layout একই অনুপাতে থাকে.
   Stage = Figma "Group 2147258200" : 1322.43 × 533.71
---------------------------------------------------------------- */
const W = 1322.43;
const H = 533.71;

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

type Box = { x: number; y: number; w: number; h: number };

type Figure = {
  id: string;
  src: string;
  alt: string;
  layer: "center" | "mid" | "far";
  depth: number; // scroll parallax (বেশি = বেশি নড়ে)
  group: Box; // stage এর ভেতরে
  model: Box; // group এর ভেতরে
  shadow: Box; // group এর ভেতরে
  priority?: boolean;
};

const figures: Figure[] = [
  // একদম বাঁয়ের (একটু দূরের)
  {
    id: "far-left",
    src: "/images/hero/model-far-left.png",
    alt: "Model in a white tee and washed wide-leg jeans",
    layer: "far",
    depth: 7,
    group: { x: 0, y: 47, w: 236.15, h: 436.95 },
    model: { x: 38.71, y: 0, w: 158.34, h: 419.75 },
    shadow: { x: 0, y: 408.28, w: 236.15, h: 28.67 },
  },
  // একদম ডানের
  {
    id: "far-right",
    src: "/images/hero/model-far-right.png",
    alt: "Model in a casual tee and relaxed grey pants",
    layer: "far",
    depth: 7,
    group: { x: 1086.28, y: 47, w: 236.15, h: 436.95 },
    model: { x: 38.93, y: 0, w: 158.34, h: 419.75 },
    shadow: { x: 0, y: 408.28, w: 236.15, h: 28.67 },
  },
  // বাঁয়ের
  {
    id: "left",
    src: "/images/hero/model-left.png",
    alt: "Model in a dark striped polo sweater and jeans",
    layer: "mid",
    depth: 4,
    priority: true,
    group: { x: 231.31, y: 23.96, w: 267.03, h: 492.24 },
    model: { x: 34.1, y: 0, w: 192, h: 473 },
    shadow: { x: 0, y: 459.83, w: 267.03, h: 32.42 },
  },
  // ডানের
  {
    id: "right",
    src: "/images/hero/model-right.png",
    alt: "Model in an olive jacket with sunglasses and cargo pants",
    layer: "mid",
    depth: 4,
    priority: true,
    group: { x: 823.87, y: 22.12, w: 267.03, h: 494.09 },
    model: { x: 33.13, y: 0, w: 192, h: 473 },
    shadow: { x: 0, y: 461.67, w: 267.03, h: 32.42 },
  },
  // মাঝের (সবার সামনে)
  {
    id: "center",
    src: "/images/hero/model-center.png",
    alt: "Model in a brown knit sweater and beige wide-leg pants",
    layer: "center",
    depth: 0,
    priority: true,
    group: { x: 516.99, y: 0, w: 288.45, h: 533.71 },
    model: { x: 46.01, y: 0, w: 195, h: 512 },
    shadow: { x: 0, y: 498.7, w: 288.45, h: 35.02 },
  },
];

// পেছনের ঝাপসা মডেল (Figma: blur 8px)
const backs: { id: string; src: string; box: Box }[] = [
  {
    id: "back-left",
    src: "/images/hero/back-left.png",
    box: { x: 151, y: 94, w: 123, h: 325 },
  },
  {
    id: "back-right",
    src: "/images/hero/back-right.png",
    box: { x: 1041, y: 94, w: 123, h: 325 },
  },
];

// "In this look" কার্ড: Figma পেজ (763, 302), stage এর শুরু (59, 181) → (704, 121)
const CARD: Box = { x: 704, y: 121, w: 201, h: 282 };

/* ছবি যেন স্ক্রিন অনুযায়ী ঠিক মাপে লোড হয় (গতির জন্য).
   Stage এর চওড়া: <640 → 900px, sm → 1000, md → 1200, lg+ → স্ক্রিন (max 1322) */
const sizesFor = (w: number) => {
  const f = w / W;
  return [
    `(min-width: 1322px) ${Math.round(f * 1322)}px`,
    `(min-width: 1024px) ${(f * 100).toFixed(1)}vw`,
    `(min-width: 768px) ${Math.round(f * 1200)}px`,
    `(min-width: 640px) ${Math.round(f * 1000)}px`,
    `${Math.round(f * 900)}px`,
  ].join(", ");
};

export default function HeroModels() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // কার্ডের scale: stage যত ছোট-বড় হয়, কার্ডও সমান অনুপাতে হয় (--k).
  // একদম ছোট মোবাইলে লেখা যেন পড়া যায় তাই সামান্য বাড়ানো হয়.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const set = () => {
      const boost = window.innerWidth < 640 ? 1.15 : 1;
      el.style.setProperty("--k", ((el.clientWidth / W) * boost).toFixed(4));
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    window.addEventListener("resize", set);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", set);
    };
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // গুরুত্বপূর্ণ: string selector এর বদলে সরাসরি element ধরা হচ্ছে.
      // (Preloader এর event থেকে animation চললে GSAP ভুল scope এ খুঁজত)
      const q = gsap.utils.selector(root);

      // শুরুর অবস্থা: নিচে, অদৃশ্য
      gsap.set(q(".fig-in"), {
        autoAlpha: 0,
        y: 90,
        scale: 0.94,
        transformOrigin: "50% 100%",
      });
      gsap.set(q(".fig-shadow"), { autoAlpha: 0, scaleX: 0.5 });
      gsap.set(q(".card-in"), {
        autoAlpha: 0,
        y: 30,
        scale: 0.96,
        transformOrigin: "0% 50%",
      });

      let played = false;
      const play = () => {
        if (played) return;
        played = true;

        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .to(
            q(".fig-center .fig-in"),
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.3 },
            0,
          )
          .to(
            q(".fig-mid .fig-in"),
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.3, stagger: 0.12 },
            0.15,
          )
          .to(
            q(".fig-far .fig-in"),
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.3, stagger: 0.12 },
            0.32,
          )
          .to(
            q(".fig-back .fig-in"),
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, stagger: 0.12 },
            0.45,
          )
          .to(
            q(".fig-shadow"),
            {
              autoAlpha: 1,
              scaleX: 1,
              duration: 1.2,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.3,
          )
          .to(
            q(".card-in"),
            { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, ease: "power3.out" },
            0.95,
          );
      };

      // Preloader শেষ হলে animation শুরু (না এলেও 7 সেকেন্ড পরে নিজে চালু)
      window.addEventListener("preloader:reveal", play, { once: true });
      const fallback = gsap.delayedCall(7, play);

      // Scroll parallax: শুধু transform, তাই lag নেই
      (q(".fig") as HTMLElement[]).forEach((el) => {
        const depth = Number(el.dataset.depth);
        if (!depth) return;
        gsap.to(el, {
          yPercent: -depth,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      return () => {
        window.removeEventListener("preloader:reveal", play);
        fallback.kill();
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="relative overflow-x-clip">
      {/* Stage: mobile এ বড় করে মাঝখানটা দেখানো হয় (কোণার মডেল কেটে যায়),
          তাই ছোট স্ক্রিনেও মডেলরা বড় আর আকর্ষণীয় থাকে */}
      <div
        ref={stageRef}
        className="relative left-1/2 aspect-[1322.43/533.71] w-[900px] -translate-x-1/2 sm:w-[1000px] md:w-[1200px] lg:w-full lg:max-w-[1322.43px]"
      >
        {/* পেছনের ঝাপসা মডেল */}
        {backs.map((b) => (
          <div
            key={b.id}
            className="fig fig-back absolute will-change-transform"
            data-depth={10}
            style={{
              left: pct(b.box.x, W),
              top: pct(b.box.y, H),
              width: pct(b.box.w, W),
              height: pct(b.box.h, H),
            }}
          >
            <div className="fig-in absolute inset-0 blur-[5px] lg:blur-[8px]">
              <Image
                src={b.src}
                alt=""
                fill
                sizes={sizesFor(b.box.w)}
                className="select-none object-contain"
                draggable={false}
              />
            </div>
          </div>
        ))}

        {/* সামনের মডেল (দূর থেকে কাছে: far → mid → center) */}
        {figures.map((f) => (
          <div
            key={f.id}
            className={`fig fig-${f.layer} absolute will-change-transform`}
            data-depth={f.depth}
            style={{
              left: pct(f.group.x, W),
              top: pct(f.group.y, H),
              width: pct(f.group.w, W),
              height: pct(f.group.h, H),
            }}
          >
            {/* নিচের ঝাপসা ছায়া (Figma: #E8E8E8, blur 14px) */}
            <div
              className="fig-shadow absolute rounded-full bg-[#E8E8E8] blur-[10px] lg:blur-[14px]"
              style={{
                left: pct(f.shadow.x, f.group.w),
                top: pct(f.shadow.y, f.group.h),
                width: pct(f.shadow.w, f.group.w),
                height: pct(f.shadow.h, f.group.h),
              }}
            />
            <div
              className="fig-in absolute"
              style={{
                left: pct(f.model.x, f.group.w),
                top: pct(f.model.y, f.group.h),
                width: pct(f.model.w, f.group.w),
                height: pct(f.model.h, f.group.h),
              }}
            >
              <Image
                src={f.src}
                alt={f.alt}
                fill
                priority={f.priority}
                sizes={sizesFor(f.model.w)}
                className="select-none object-contain"
                draggable={false}
              />
            </div>
          </div>
        ))}

        {/* "In this look" কার্ড (সবার উপরে) */}
        <div
          className="absolute"
          style={{
            left: pct(CARD.x, W),
            top: pct(CARD.y, H),
            width: pct(CARD.w, W),
            height: pct(CARD.h, H),
          }}
        >
          <div className="card-in">
            <div
              style={{
                width: CARD.w,
                transform: "scale(var(--k, 0.68))",
                transformOrigin: "top left",
              }}
            >
              <LookCard />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
