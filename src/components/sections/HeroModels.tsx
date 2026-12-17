"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import LookCard, { CARD_W } from "./LookCard";
import { LOOKS } from "@/lib/looks";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------------------------------------------------------------
   Figma এর মাপ (px). সব position % এ বদলে নেওয়া হয়,
   তাই যেকোনো স্ক্রিনে layout একই অনুপাতে থাকে.
   Stage = Figma "Group 2147258200" : 1322.43 × 533.71

   এই ফাইলের কাজ:
   - Preloader শেষে মডেলরা মেঝে থেকে উঠে আসে
   - Slider এর slide বদলালে মডেলরা "runway" এর মতো বাঁ দিকে সরে সরে মাঝে আসে,
     কার্ডের look বদলায়
   - Desktop এ mouse parallax + spotlight, mobile এ ভেসে চলা, drag/swipe এ look বদল
---------------------------------------------------------------- */
const W = 1322.43;
const H = 533.71;
const N = 5; // মডেল / look এর সংখ্যা

const pct = (v: number, total: number) => `${(v / total) * 100}%`;
const mod = (a: number, n = N) => ((a % n) + n) % n;

type Box = { x: number; y: number; w: number; h: number };

type Figure = {
  id: string;
  src: string;
  alt: string;
  layer: "center" | "mid" | "far";
  group: Box; // stage এর ভেতরে
  model: Box; // group এর ভেতরে
  shadow: Box; // group এর ভেতরে
  priority?: boolean;
};

// ক্রম: বাঁ থেকে ডানে (slot 0 → 4). slot 2 = মাঝ
const figures: Figure[] = [
  {
    id: "far-left",
    src: "/images/hero/model-far-left.png",
    alt: "Model in a white tee and washed wide-leg jeans",
    layer: "far",
    group: { x: 0, y: 47, w: 236.15, h: 436.95 },
    model: { x: 38.71, y: 0, w: 158.34, h: 419.75 },
    shadow: { x: 0, y: 408.28, w: 236.15, h: 28.67 },
  },
  {
    id: "left",
    src: "/images/hero/model-left.png",
    alt: "Model in a dark striped polo sweater and jeans",
    layer: "mid",
    priority: true,
    group: { x: 231.31, y: 23.96, w: 267.03, h: 492.24 },
    model: { x: 34.1, y: 0, w: 192, h: 473 },
    shadow: { x: 0, y: 459.83, w: 267.03, h: 32.42 },
  },
  {
    id: "center",
    src: "/images/hero/model-center.png",
    alt: "Model in a brown knit sweater and beige wide-leg pants",
    layer: "center",
    priority: true,
    group: { x: 516.99, y: 0, w: 288.45, h: 533.71 },
    model: { x: 46.01, y: 0, w: 195, h: 512 },
    shadow: { x: 0, y: 498.7, w: 288.45, h: 35.02 },
  },
  {
    id: "right",
    src: "/images/hero/model-right.png",
    alt: "Model in an olive jacket with sunglasses and cargo pants",
    layer: "mid",
    priority: true,
    group: { x: 823.87, y: 22.12, w: 267.03, h: 494.09 },
    model: { x: 33.13, y: 0, w: 192, h: 473 },
    shadow: { x: 0, y: 461.67, w: 267.03, h: 32.42 },
  },
  {
    id: "far-right",
    src: "/images/hero/model-far-right.png",
    alt: "Model in a rust sweater and relaxed grey pants",
    layer: "far",
    group: { x: 1086.28, y: 47, w: 236.15, h: 436.95 },
    model: { x: 38.93, y: 0, w: 158.34, h: 419.75 },
    shadow: { x: 0, y: 408.28, w: 236.15, h: 28.67 },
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

// "In this look" কার্ড: উপরের কিনারা y = 121 (Figma), চওড়া CARD_W (LookCard.tsx)
const CARD = { y: 121, w: CARD_W, h: 340 };

// প্রতিটা look এ কার্ডের বাঁ কিনারা (stage মাপে): মাঝের মডেলের শরীরের ডান কিনারা + 14.
// মডেলের PNG থেকে মাপা (look 0..4 = মাঝে center, right, far-right, far-left, left মডেল),
// তাই কার্ড কখনো মাঝের মডেলের কাপড় ঢাকে না. নতুন মডেলের ছবি এলে এখানে মান বদলান
const CARD_X = [767, 771, 754, 770, 757];

// কার্ডের scale (--k): stage যত ছোট-বড়, কার্ডও সমান অনুপাতে.
// ছোট মোবাইলে লেখা পড়ার জন্য একটু বড় (375px+ এ 1.15)
const cardScale = (stage: HTMLElement) => {
  const vw = document.documentElement.clientWidth;
  const boost = vw < 640 ? (vw >= 375 ? 1.15 : 1) : 1;
  return (stage.clientWidth / W) * boost;
};

// Mobile এ stage স্ক্রিনের চেয়ে চওড়া (মাঝখানটা দেখা যায়). কার্ড যদি স্ক্রিনের ডানে
// না আঁটে, পুরো দৃশ্য একটু বাঁয়ে সরানো হয়: মাঝের মডেল বাঁয়ে, কার্ড ডানের ফাঁকা জায়গায়.
// সাথে কার্ডের scale (--k) ও বসানো হয়
const fitStage = (stage: HTMLElement) => {
  const k = cardScale(stage);
  stage.style.setProperty("--k", k.toFixed(4));
  const sw = stage.clientWidth;
  const box = stage.parentElement?.clientWidth ?? sw;
  const baseLeft = (box - sw) / 2; // সরানোর আগে stage এর বাঁ কিনারা (px)
  const cardRight = baseLeft + (Math.max(...CARD_X) / W) * sw + CARD.w * k + 8;
  const shift = Math.max(0, cardRight - box);
  stage.style.marginLeft = shift ? `${-shift.toFixed(1)}px` : "";
};

// look i এ কার্ডের বাঁ কিনারা (stage মাপে). Mobile এ stage স্ক্রিনের চেয়ে চওড়া,
// তাই কার্ড স্ক্রিনের ডান কিনারা পেরোলে বাঁয়ে সরিয়ে আনা হয়
const cardLeft = (stage: HTMLElement, i: number) => {
  const r = stage.getBoundingClientRect();
  const u = W / stage.clientWidth; // 1px = কত stage ইউনিট
  const visRight =
    (Math.min(document.documentElement.clientWidth, r.right) - r.left) * u;
  const cardW = CARD.w * cardScale(stage) * u;
  return Math.min(CARD_X[i], visRight - 8 * u - cardW);
};

/* ---------- Slot: মডেল যেখানে দাঁড়াতে পারে (পায়ের মাঝখান + উচ্চতা) ---------- */
const SLOTS = figures.map((f) => ({
  x: f.group.x + f.model.x + f.model.w / 2,
  feet: f.group.y + f.model.y + f.model.h,
  h: f.model.h,
}));

// Slot অনুযায়ী scroll/mouse এর effect: কাছের স্তর বেশি নড়ে
type Fx = {
  depth: number; // scroll এ কতটা উপরে উঠবে (%)
  dir: number; // scroll এ কোন দিকে ছড়াবে (-1 বাঁ, 1 ডান)
  spread: number; // ছড়ানোর পরিমাণ (%)
  grow: number; // scroll শেষে scale
  pf: number; // mouse parallax এর জোর (px)
  z: number; // স্তর (z-index)
};
const SLOT_FX: Fx[] = [
  { depth: 7, dir: -1, spread: 6, grow: 1, pf: 5, z: 6 },
  { depth: 4, dir: -1, spread: 3, grow: 1, pf: 9, z: 8 },
  { depth: 0, dir: 0, spread: 0, grow: 1.06, pf: 14, z: 10 },
  { depth: 4, dir: 1, spread: 3, grow: 1, pf: 9, z: 8 },
  { depth: 7, dir: 1, spread: 6, grow: 1, pf: 5, z: 6 },
];
const BACK_FX: Fx[] = [
  { depth: 10, dir: -1, spread: 4, grow: 1, pf: 3, z: 1 },
  { depth: 10, dir: 1, spread: 4, grow: 1, pf: 3, z: 1 },
];

// মডেল m কে slot s এ নিতে হলে (নিজের জায়গা থেকে) কতটা সরাতে/বড়-ছোট করতে হবে.
// s = -1 বা 5 মানে স্ক্রিনের বাইরের "অদৃশ্য" slot (runway এর দুই প্রান্ত)
const poseOf = (m: number, s: number, k: number) => {
  const home = SLOTS[m];
  const t =
    s < 0
      ? { x: SLOTS[0].x - 250, feet: SLOTS[0].feet - 8, h: SLOTS[0].h * 0.82 }
      : s > N - 1
        ? {
            x: SLOTS[N - 1].x + 250,
            feet: SLOTS[N - 1].feet - 8,
            h: SLOTS[N - 1].h * 0.82,
          }
        : SLOTS[s];
  return {
    x: (t.x - home.x) * k,
    y: (t.feet - home.feet) * k,
    scale: t.h / home.h,
  };
};

// slide i এ মডেল m কোন slot এ থাকবে (slide বাড়লে মডেলরা বাঁ দিকে সরে)
const slotAt = (m: number, i: number) => mod(m - i);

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

type Ent = {
  fig: HTMLElement;
  eff: Omit<Fx, "z">;
  dr: { x: number; y: number }; // mobile এ ভেসে চলার দূরত্ব
  sy: (v: number) => void;
  sx: (v: number) => void;
  ss: (v: number) => void;
  px: (v: number) => void;
  py: (v: number) => void;
};

export default function HeroModels() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // কার্ডের scale: stage যত ছোট-বড় হয়, কার্ডও সমান অনুপাতে হয় (--k).
  // একদম ছোট মোবাইলে লেখা যেন পড়া যায় তাই সামান্য বাড়ানো হয়.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const set = () => fitStage(el);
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
    (_context, contextSafe) => {
      const root = rootRef.current;
      const stage = stageRef.current;
      if (!root || !stage || !contextSafe) return;
      // contextSafe: event/timeline callback এর ভেতরের GSAP কাজও একই scope এ চলে
      const safe = contextSafe;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // গুরুত্বপূর্ণ: string selector এর বদলে সরাসরি element ধরা হচ্ছে.
      const q = gsap.utils.selector(root);
      const all = (sel: string) => q(sel) as HTMLElement[];

      const zoom = all(".stage-zoom")[0];
      const figEl = all(".fig-front"); // ক্রম = slot 0..4
      const slotEl = all(".fig-slot");
      const ptrFront = all(".fig-front .fig-ptr");
      const frontIn = all(".fig-front .fig-in");
      const backFig = all(".fig-back");
      const backPtr = all(".fig-back .fig-ptr");
      const backIn = all(".fig-back .fig-in");
      const masks = all(".fig-mask");
      const shadows = all(".fig-shadow");
      const cardIn = all(".card-in");
      const cardPos = all(".card-pos")[0];
      fitStage(stage);
      const placeCard = (i: number) =>
        gsap.set(cardPos, { left: pct(cardLeft(stage, i), W) });
      placeCard(0);
      const cards = all(".look-card");

      // কোন কার্ড সক্রিয় (inert/aria) — React state নয়, সরাসরি DOM এ, যাতে animation এর মাঝে re-render না হয়
      const markActive = (n: number) =>
        cards.forEach((c, j) => {
          c.toggleAttribute("inert", j !== n);
          c.setAttribute("aria-hidden", String(j !== n));
        });

      let k = stage.clientWidth / W;

      /* ---------- scroll + mouse + ভেসে চলা: সব এক জায়গায় ---------- */
      const mk = (fig: HTMLElement, ptr: HTMLElement, fx: Fx): Ent => ({
        fig,
        eff: {
          depth: fx.depth,
          dir: fx.dir,
          spread: fx.spread,
          grow: fx.grow,
          pf: fx.pf,
        },
        dr: { x: 0, y: 0 },
        sy: gsap.quickSetter(fig, "yPercent") as (v: number) => void,
        sx: gsap.quickSetter(fig, "xPercent") as (v: number) => void,
        ss: gsap.quickSetter(fig, "scale") as (v: number) => void,
        px: gsap.quickSetter(ptr, "x", "px") as (v: number) => void,
        py: gsap.quickSetter(ptr, "y", "px") as (v: number) => void,
      });
      const ents: Ent[] = [
        ...figEl.map((f, m) => mk(f, ptrFront[m], SLOT_FX[slotAt(m, 0)])),
        ...backFig.map((f, b) => mk(f, backPtr[b], BACK_FX[b])),
      ];
      gsap.set([...figEl, ...backFig], { transformOrigin: "50% 100%" });

      let prog = 0; // scroll progress (0 → 1)
      const mouse = { x: 0, y: 0 };
      const tgt = { x: 0, y: 0 };

      const render = () => {
        ents.forEach((e) => {
          const { depth, dir, spread, grow, pf } = e.eff;
          e.sy(-depth * prog);
          e.sx(dir * spread * prog);
          e.ss(1 + (grow - 1) * prog);
          e.px(-mouse.x * pf * k + e.dr.x);
          e.py(-mouse.y * pf * 0.35 * k + e.dr.y);
        });
      };

      const st = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          prog = self.progress;
          render();
        },
      });
      prog = st.progress;

      // mouse এর নড়া মসৃণ করা (শুধু নড়ার সময় ticker চলে)
      let ticking = false;
      const tick = () => {
        const f = 1 - Math.pow(0.88, gsap.ticker.deltaRatio());
        mouse.x += (tgt.x - mouse.x) * f;
        mouse.y += (tgt.y - mouse.y) * f;
        const settled =
          Math.abs(tgt.x - mouse.x) < 0.0008 &&
          Math.abs(tgt.y - mouse.y) < 0.0008;
        if (settled) {
          mouse.x = tgt.x;
          mouse.y = tgt.y;
          gsap.ticker.remove(tick);
          ticking = false;
        }
        render();
      };
      const kick = () => {
        if (!ticking) {
          ticking = true;
          gsap.ticker.add(tick);
        }
      };

      /* ---------- অবস্থা বসানো (animation ছাড়া) ---------- */
      let cur = 0; // এখন কোন look
      const slotNow = [0, 1, 2, 3, 4].map((m) => slotAt(m, 0)); // মডেল m এর slot

      const placeInstant = (i: number) => {
        for (let m = 0; m < N; m++) {
          const s = slotAt(m, i);
          slotNow[m] = s;
          gsap.set(slotEl[m], { ...poseOf(m, s, k), autoAlpha: 1 });
          gsap.set(figEl[m], { zIndex: SLOT_FX[s].z });
          const { z: _z, ...rest } = SLOT_FX[s];
          void _z;
          Object.assign(ents[m].eff, rest);
        }
        cards.forEach((c, n) => {
          gsap.set(c, { autoAlpha: n === i ? 1 : 0, y: 0 });
          gsap.set(c.querySelectorAll("[data-row]"), { autoAlpha: 1, y: 0 });
        });
        placeCard(i);
        cur = i;
        markActive(i);
        render();
      };

      // Reduced-motion: কোনো animation নয়, শুধু slide বদলালে সোজা বদলে যায়
      if (reduce) {
        const onSlideInstant = safe((e: Event) => {
          const idx = (e as CustomEvent<{ index: number }>).detail.index;
          if (idx !== cur) placeInstant(idx);
        });
        window.addEventListener("hero:slide", onSlideInstant);
        // স্ক্রিন ছোট-বড় হলে মডেল আর কার্ডের জায়গা আবার বসানো
        const roReduce = new ResizeObserver(
          safe(() => {
            k = stage.clientWidth / W;
            placeInstant(cur);
          }),
        );
        roReduce.observe(stage);
        return () => {
          st.kill();
          roReduce.disconnect();
          window.removeEventListener("hero:slide", onSlideInstant);
        };
      }

      /* ---------- শুরুর অবস্থা (entrance এর আগে) ---------- */
      // মডেলরা "মেঝের" নিচে লুকিয়ে থাকে (mask এর ভেতরে), পরে উঠে আসে
      gsap.set(frontIn, { yPercent: 108, autoAlpha: 0 });
      gsap.set(backIn, { autoAlpha: 0, y: 50 });
      gsap.set(shadows, { autoAlpha: 0, scaleX: 0.4 });
      // পাশের মডেলরা বাইরে থেকে মাঝের দিকে জড়ো হবে
      const OUT = [90, 55, 0, 55, 90];
      const OUT_DIR = [-1, -1, 0, 1, 1];
      slotEl.forEach((el, m) => gsap.set(el, { x: OUT_DIR[m] * OUT[m] * k }));
      gsap.set(cardIn, {
        autoAlpha: 0,
        x: 44,
        y: 18,
        transformOrigin: "0% 50%",
      });
      gsap.set(masks, { transformOrigin: "50% 100%" });
      // পুরো দৃশ্য সামান্য কাছ থেকে শুরু হয়ে ধীরে পিছিয়ে আসে (camera pull-back)
      gsap.set(zoom, { scale: 1.1, transformOrigin: "50% 85%" });

      /* ---------- Look বদল: runway এর মতো মডেলরা সরে ---------- */
      let ready = false;
      let busy = false;
      let pending: number | null = null;
      let tl: gsap.core.Timeline | null = null;

      const goTo = safe((target: number) => {
        if (!ready || busy) {
          pending = target; // এখন ব্যস্ত, শেষ হলে এটায় যাবে
          return;
        }
        if (target === cur) return;
        busy = true;
        pending = null;

        // সবচেয়ে ছোট পথ (-2..2 ধাপ)
        let d = mod(target - cur);
        if (d > 2) d -= N;
        const delta = -d; // slide বাড়লে মডেলরা বাঁ দিকে (slot কমে)
        const from = cur;
        cur = target;

        const t = gsap.timeline({
          onComplete: safe(() => {
            busy = false;
            const p = pending;
            pending = null;
            if (p !== null && p !== cur) goTo(p);
          }),
        });
        tl = t;

        for (let m = 0; m < N; m++) {
          const a = slotNow[m];
          const b = a + delta;
          const wrap = b < 0 || b > N - 1; // স্ক্রিনের প্রান্ত পার হয়ে ওপারে আসবে
          const real = mod(b);
          const fx = SLOT_FX[real];
          const el = slotEl[m];

          if (!wrap) {
            t.to(
              el,
              {
                ...poseOf(m, real, k),
                duration: 1.25,
                ease: "power4.inOut",
              },
              0.05 * Math.abs(real - 2),
            );
          } else {
            const exitS = b < 0 ? -1 : N;
            const enterS = b < 0 ? N : -1;
            t.to(
              el,
              {
                ...poseOf(m, exitS, k),
                autoAlpha: 0,
                duration: 0.55,
                ease: "power2.in",
              },
              0,
            );
            t.set(el, { ...poseOf(m, enterS, k) }, 0.56);
            t.to(
              el,
              {
                ...poseOf(m, real, k),
                autoAlpha: 1,
                duration: 0.85,
                ease: "power3.out",
              },
              0.6,
            );
          }

          t.set(figEl[m], { zIndex: fx.z }, 0.5);
          t.to(
            ents[m].eff,
            {
              depth: fx.depth,
              dir: fx.dir,
              spread: fx.spread,
              grow: fx.grow,
              pf: fx.pf,
              duration: 1.2,
              ease: "power2.inOut",
              onUpdate: m === 0 ? render : undefined,
            },
            0,
          );
          slotNow[m] = real;
        }

        // কার্ডের look বদল (crossfade, মাঝে কখনো ফাঁকা হয় না):
        // নতুন কার্ড উপরে এসে প্যানেলসহ ফোটে, পুরোনো সারি ওঠে, নতুন সারি একে একে নামে
        const oldRows = cards[from].querySelectorAll("[data-row]");
        const newRows = cards[target].querySelectorAll("[data-row]");
        t.set(cards[from], { zIndex: 1 }, 0);
        t.set(cards[target], { zIndex: 2 }, 0);
        t.set(newRows, { autoAlpha: 0, y: 14 }, 0);
        t.call(() => markActive(target), undefined, 0.2);
        t.to(
          oldRows,
          {
            autoAlpha: 0,
            y: -8,
            duration: 0.32,
            stagger: 0.035,
            ease: "power2.in",
          },
          0,
        );
        t.to(
          cards[target],
          { autoAlpha: 1, duration: 0.35, ease: "power1.out" },
          0.22,
        );
        t.to(
          newRows,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: "power3.out",
          },
          0.3,
        );
        // কার্ড নতুন মাঝের মডেলের পাশে সরে যায় (মডেলদের সাথে একই ছন্দে)
        t.to(
          cardPos,
          {
            left: pct(cardLeft(stage, target), W),
            duration: 1.1,
            ease: "power3.inOut",
          },
          0.1,
        );
        // নতুন প্যানেল পুরো ঢেকে গেলে পুরোনোটা সরে যায়
        t.set(cards[from], { autoAlpha: 0, zIndex: 0 }, 0.62);

        // পেছনের ঝাপসা মডেল একটু দেরিতে সরে (depth এর অনুভূতি)
        t.to(backIn, { x: delta * 26, duration: 0.5, ease: "power2.out" }, 0);
        t.to(backIn, { x: 0, duration: 1.3, ease: "power3.out" }, 0.5);
      });

      const onSlide = safe((e: Event) => {
        goTo((e as CustomEvent<{ index: number }>).detail.index);
      });
      window.addEventListener("hero:slide", onSlide);

      /* ---------- Interaction (entrance শেষে চালু) ---------- */
      let teardown: (() => void) | null = null;

      const enableInteractions = safe(() => {
        const cleanups: (() => void)[] = [];
        const finePointer = window.matchMedia(
          "(hover: hover) and (pointer: fine)",
        ).matches;

        // স্ক্রিন ছোট-বড় হলে মডেলদের জায়গা আবার বসানো
        const ro = new ResizeObserver(() => {
          k = stage.clientWidth / W;
          if (!busy) placeInstant(cur);
          else render();
        });
        ro.observe(stage);
        cleanups.push(() => ro.disconnect());

        // Drag / swipe: বাঁয়ে টানলে পরের look, ডানে টানলে আগের look
        let sx = 0;
        let sy = 0;
        let down = false;
        const onDown = (e: PointerEvent) => {
          if ((e.target as HTMLElement).closest("button, a")) return;
          down = true;
          sx = e.clientX;
          sy = e.clientY;
        };
        const onUp = (e: PointerEvent) => {
          if (!down) return;
          down = false;
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            window.dispatchEvent(
              new CustomEvent("hero:go", { detail: { dir: dx < 0 ? 1 : -1 } }),
            );
          }
        };
        stage.addEventListener("pointerdown", onDown);
        window.addEventListener("pointerup", onUp);
        cleanups.push(() => {
          stage.removeEventListener("pointerdown", onDown);
          window.removeEventListener("pointerup", onUp);
        });

        if (finePointer) {
          // Mouse parallax: কাছের স্তর বেশি, দূরের স্তর কম নড়ে
          const onMove = (e: PointerEvent) => {
            const r = root.getBoundingClientRect();
            tgt.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
            tgt.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
            kick();
          };
          const onLeave = () => {
            tgt.x = 0;
            tgt.y = 0;
            kick();
          };
          root.addEventListener("pointermove", onMove, { passive: true });
          root.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
            gsap.ticker.remove(tick);
          });

          // Spotlight: যে মডেলের উপর মাউস, সে সামান্য বড়, বাকিরা হালকা
          const focus = (hit: HTMLElement | null) =>
            masks.forEach((m) =>
              gsap.to(m, {
                opacity: !hit || m === hit ? 1 : 0.5,
                scale: hit ? (m === hit ? 1.03 : 0.985) : 1,
                duration: 0.6,
                ease: "power3.out",
                overwrite: "auto",
              }),
            );
          // scroll বা look বদলের সময় spotlight চালু হবে না
          let lastScroll = 0;
          const onScroll = () => {
            lastScroll = performance.now();
            focus(null);
          };
          window.addEventListener("scroll", onScroll, { passive: true });
          cleanups.push(() => window.removeEventListener("scroll", onScroll));

          masks.forEach((m) => {
            const enter = () => {
              if (!busy && performance.now() - lastScroll > 250) focus(m);
            };
            const out = () => focus(null);
            m.addEventListener("pointerenter", enter);
            m.addEventListener("pointerleave", out);
            cleanups.push(() => {
              m.removeEventListener("pointerenter", enter);
              m.removeEventListener("pointerleave", out);
            });
          });
        } else {
          // Touch (mobile/tablet): নিজে নিজে খুব ধীরে ভেসে চলে, স্ক্রিনের বাইরে গেলে থামে
          const driftTick = () => {
            const t = gsap.ticker.time;
            ents.forEach((e, i) => {
              const sgn = i % 2 === 0 ? 1 : -1;
              e.dr.x =
                Math.sin((t / (4.2 + (i % 4) * 0.7)) * Math.PI) *
                e.eff.pf *
                1.4 *
                k *
                sgn;
              e.dr.y =
                Math.sin((t / (5.4 + (i % 3) * 0.9)) * Math.PI) *
                e.eff.pf *
                0.25 *
                k;
            });
            render();
          };
          const vis = ScrollTrigger.create({
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) =>
              self.isActive
                ? gsap.ticker.add(driftTick)
                : gsap.ticker.remove(driftTick),
          });
          cleanups.push(() => {
            vis.kill();
            gsap.ticker.remove(driftTick);
          });
        }

        teardown = () => cleanups.forEach((fn) => fn());
      });

      /* ---------- Entrance ---------- */
      let played = false;
      const play = safe(() => {
        if (played) return;
        played = true;

        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            onComplete: safe(() => {
              ready = true;
              enableInteractions();
              const p = pending;
              pending = null;
              if (p !== null && p !== cur) goTo(p);
            }),
          })
          // camera pull-back
          .to(zoom, { scale: 1, duration: 2.8 }, 0)
          // মডেলরা মেঝে থেকে উঠে আসে: মাঝের জন প্রথমে, তারপর বাইরের দিকে
          .to(frontIn[2], { yPercent: 0, autoAlpha: 1, duration: 1.5 }, 0.1)
          .to(
            [frontIn[1], frontIn[3]],
            { yPercent: 0, autoAlpha: 1, duration: 1.5, stagger: 0.1 },
            0.25,
          )
          .to(
            [frontIn[0], frontIn[4]],
            { yPercent: 0, autoAlpha: 1, duration: 1.5, stagger: 0.1 },
            0.4,
          )
          // পাশের মডেলরা মাঝের দিকে জড়ো হয়
          .to(
            [slotEl[1], slotEl[3]],
            { x: 0, duration: 1.9, stagger: 0.1 },
            0.25,
          )
          .to(
            [slotEl[0], slotEl[4]],
            { x: 0, duration: 1.9, stagger: 0.1 },
            0.4,
          )
          // পেছনের ঝাপসা মডেল ধীরে ফুটে ওঠে
          .to(
            backIn,
            {
              autoAlpha: 1,
              y: 0,
              duration: 1.6,
              stagger: 0.12,
              ease: "power3.out",
            },
            0.65,
          )
          // মেঝের ছায়া ছড়িয়ে পড়ে
          .to(
            shadows,
            {
              autoAlpha: 1,
              scaleX: 1,
              duration: 1.4,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.4,
          )
          // সবশেষে "In this look" কার্ড ডান দিক থেকে ভেসে আসে
          .to(
            cardIn,
            {
              autoAlpha: 1,
              x: 0,
              y: 0,
              duration: 1.2,
              ease: "power3.out",
            },
            1.2,
          );
      });

      // Preloader শেষ হলে animation শুরু (না এলেও 7 সেকেন্ড পরে নিজে চালু)
      window.addEventListener("preloader:reveal", play, { once: true });
      const fallback = gsap.delayedCall(7, play);
      // Preloader আগেই শেষ হয়ে গেলে (পরে mount হলে) সাথে সাথে শুরু
      if (document.documentElement.dataset.revealed)
        gsap.delayedCall(0.05, play);

      return () => {
        window.removeEventListener("preloader:reveal", play);
        window.removeEventListener("hero:slide", onSlide);
        fallback.kill();
        tl?.kill();
        st.kill();
        gsap.ticker.remove(tick);
        teardown?.();
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="relative overflow-x-clip">
      {/* Stage: mobile এ বড় করে মাঝখানটা দেখানো হয় (কোণার মডেল কেটে যায়),
          তাই ছোট স্ক্রিনেও মডেলরা বড় আর আকর্ষণীয় থাকে.
          touch-pan-y: উপর-নিচে স্ক্রল চলবে, আড়াআড়ি টানলে look বদলাবে */}
      <div
        ref={stageRef}
        className="relative left-1/2 aspect-[1322.43/533.71] w-[900px] -translate-x-1/2 touch-pan-y select-none sm:w-[1000px] md:w-[1200px] lg:w-full lg:max-w-[1322.43px]"
      >
        {/* এই wrapper টা camera pull-back এর scale ধরে */}
        <div className="stage-zoom absolute inset-0">
          {/* পেছনের ঝাপসা মডেল */}
          {backs.map((b, bi) => (
            <div
              key={b.id}
              className="fig fig-back absolute will-change-transform"
              style={{
                left: pct(b.box.x, W),
                top: pct(b.box.y, H),
                width: pct(b.box.w, W),
                height: pct(b.box.h, H),
                zIndex: BACK_FX[bi].z + 1,
              }}
            >
              <div className="fig-ptr absolute inset-0">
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
            </div>
          ))}

          {/* সামনের মডেল (বাঁ থেকে ডানে: slot 0 → 4) */}
          {figures.map((f, m) => (
            <div
              key={f.id}
              className="fig fig-front absolute will-change-transform"
              style={{
                left: pct(f.group.x, W),
                top: pct(f.group.y, H),
                width: pct(f.group.w, W),
                height: pct(f.group.h, H),
                zIndex: SLOT_FX[m].z,
              }}
            >
              {/* mouse parallax / ভেসে চলার স্তর */}
              <div className="fig-ptr absolute inset-0">
                {/* look বদলে slot এ সরা/বড়-ছোট হওয়ার স্তর (পায়ের মাঝখান থেকে scale) */}
                <div
                  className="fig-slot absolute inset-0"
                  style={{
                    transformOrigin: `${pct(f.model.x + f.model.w / 2, f.group.w)} ${pct(f.model.y + f.model.h, f.group.h)}`,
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
                  {/* mask: মডেল পায়ের লাইনের নিচে লুকিয়ে থাকে, তাই "মেঝে থেকে উঠে আসে" মনে হয় */}
                  <div
                    className="fig-mask absolute overflow-hidden"
                    style={{
                      left: pct(f.model.x, f.group.w),
                      top: pct(f.model.y, f.group.h),
                      width: pct(f.model.w, f.group.w),
                      height: pct(f.model.h, f.group.h),
                    }}
                  >
                    <div className="fig-in absolute inset-0">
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
                </div>
              </div>
            </div>
          ))}

          {/* "In this look" কার্ড (সবার উপরে). ৫টা look এর কার্ড একই জায়গায় স্তূপ করা,
              তাই ছবি আগেই লোড থাকে আর বদলানোর সময় ঝিলিক দেয় না */}
          <div
            className="card-pos absolute z-20"
            style={{
              left: pct(CARD_X[0], W),
              top: pct(CARD.y, H),
              width: pct(CARD.w, W),
              height: pct(CARD.h, H),
            }}
          >
            <div className="card-in will-change-transform">
              <div
                style={{
                  width: CARD.w,
                  transform: "scale(var(--k, 0.68))",
                  transformOrigin: "top left",
                }}
              >
                <div className="grid">
                  {LOOKS.map((look, i) => (
                    <div
                      key={look.id}
                      className="look-card"
                      aria-hidden={i !== 0}
                      inert={i !== 0}
                      // শুধু প্রথম মান; পরে GSAP আর markActive() DOM এ বদলায়, React আর ছোঁয় না
                      style={{ gridArea: "1 / 1", opacity: i === 0 ? 1 : 0 }}
                    >
                      <LookCard look={look} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
