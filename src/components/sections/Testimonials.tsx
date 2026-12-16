"use client";

import {
  Fragment,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ---------- সহজে বদলানোর জায়গা ---------- */
// layout.tsx এ next/font এর variable নাম আলাদা হলে শুধু এই লাইন বদলান
const PLAYFAIR = "font-[family-name:var(--font-playfair)]";

const SLIDE_SECONDS = 6; // প্রতি review কত সেকেন্ড থাকবে
const GAP = 7; // slider এর segment এর মাঝের ফাঁক (Figma: 7px)

// LogoStrip এর একই SVG গুলো (w/h = ফাইলের আসল মাপ)
const LOGOS = {
  sunburst: { src: "/images/logos/logo-sunburst.svg", w: 170, h: 32 },
  lgpsm: { src: "/images/logos/logo-lgpsm.svg", w: 177, h: 30 },
  star: { src: "/images/logos/logo-star.svg", w: 163, h: 30 },
  plant: { src: "/images/logos/logo-plant.svg", w: 143, h: 43 },
} as const;

type Logo = (typeof LOGOS)[keyof typeof LOGOS];

// quote এর অংশ: b = true হলে গাঢ় (Figma তে দুটো বাক্য গাঢ় কালো)
type Part = { t: string; b?: boolean };

type Review = {
  id: string;
  label: string; // নিচের slider এ দেখানো নাম
  logo: Logo;
  quote: Part[];
  name: string;
  role: string;
  avatar?: string; // ফাইল না থাকলে নামের আদ্যক্ষর দেখাবে (public/images/testimonials/)
};

// ১ নম্বর Figma র আসল লেখা। ২–৫ বানানো placeholder: site live করার আগে অবশ্যই আসল কাস্টমারের review দিয়ে বদলাতে হবে
// ছবি: public/images/testimonials/<নাম>.jpg (ছোট হাতের, hyphen)
const REVIEWS: Review[] = [
  {
    id: "james",
    label: "James Carter",
    logo: LOGOS.sunburst,
    quote: [
      {
        t: "The premium quality of the men’s collection is truly unmatched lately. ",
      },
      { t: "The fabrics feel incredibly premium and soft.", b: true },
      {
        t: " This specific tailored fit is perfect for my busy office. ",
      },
      { t: "A very sharp look.", b: true },
      { t: " I love it every day." },
    ],
    name: "James Carter",
    role: "Creative Director",
    avatar: "/images/testimonials/james-carter.jpg",
  },
  {
    id: "daniel",
    label: "Daniel Brooks",
    logo: LOGOS.lgpsm,
    quote: [
      {
        t: "Layering has never felt this effortless. The cuts are clean, the fabric holds its shape all day, and every outfit gets noticed. ",
      },
      { t: "Easily my most worn jacket this season.", b: true },
      { t: " Highly recommended." },
    ],
    name: "Daniel Brooks",
    role: "Product Designer",
    // avatar: "/images/testimonials/daniel-brooks.jpg", // ছবি এলে comment খুলে দিন
  },
  {
    id: "ryan",
    label: "Ryan Mitchell",
    logo: LOGOS.star,
    quote: [
      {
        t: "I wore the tailored set to a client meeting and the feedback was instant. ",
      },
      { t: "Soft, structured and genuinely comfortable.", b: true },
      {
        t: " It looks sharp from the first call to the last. Worth every single penny.",
      },
    ],
    name: "Ryan Mitchell",
    role: "Architect",
    // avatar: "/images/testimonials/ryan-mitchell.jpg", // ছবি এলে comment খুলে দিন
  },
  {
    id: "adrian",
    label: "Adrian Cole",
    logo: LOGOS.plant,
    quote: [
      {
        t: "My weekend wardrobe is finally sorted. Everything pairs well, washes beautifully and keeps its colour. ",
      },
      { t: "Casual without ever looking careless.", b: true },
      { t: " Delivery was fast and the packaging felt premium too." },
    ],
    name: "Adrian Cole",
    role: "Fitness Coach",
    // avatar: "/images/testimonials/adrian-cole.jpg", // ছবি এলে comment খুলে দিন
  },
  {
    id: "marcus",
    label: "Marcus Reed",
    logo: LOGOS.sunburst,
    quote: [
      {
        t: "Picked these for a night out and they delivered. The fit is sharp, the finish is rich and the details stand out. ",
      },
      { t: "I felt confident all evening.", b: true },
      { t: " Already planning my next order from FINEMEN." },
    ],
    name: "Marcus Reed",
    role: "Entrepreneur",
    // avatar: "/images/testimonials/marcus-reed.jpg", // ছবি এলে comment খুলে দিন
  },
];

/* ---------- Icons ---------- */
function StarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="#FB6D03"
      stroke="#FB6D03"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0 sm:size-[18px] xl:size-[20.21px]"
    >
      <path d="m12 2.6 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6-5.9-3.3-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8L12 2.6Z" />
    </svg>
  );
}

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#000"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={dir === "left" ? "rotate-180" : undefined}
    >
      <path d="M14.43 5.93 20.5 12l-6.07 6.07M3.5 12h16.83" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="#4B4B4B"
      strokeWidth="1.2"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 5.2c0-1.6 1.7-2.6 3.1-1.8l7.4 4.3c1.4.8 1.4 2.8 0 3.6l-7.4 4.3c-1.4.8-3.1-.2-3.1-1.8V5.2Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="#4B4B4B"
      strokeWidth="1.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M7 4.5v11M13 4.5v11" />
    </svg>
  );
}

/* ---------- Reduced-motion (server এ false, তাই hydration mismatch হয় না) ---------- */
const RM_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeRM(cb: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeRM,
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

/* ---------- ছোট অংশ ---------- */
function Avatar({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <span className="relative block size-14 shrink-0 overflow-hidden rounded-full bg-black sm:size-16 xl:h-[68.72px] xl:w-[70.06px]">
      {src && !failed ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="72px"
          draggable={false}
          onError={() => setFailed(true)}
          className="select-none object-cover"
        />
      ) : (
        <span
          className={`grid size-full place-items-center text-[18px] font-medium text-white xl:text-[22px] ${PLAYFAIR}`}
          aria-hidden="true"
        >
          {initials}
        </span>
      )}
    </span>
  );
}

/* ---------- Component ---------- */
export default function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const tabBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const hits = useRef<(HTMLButtonElement | null)[]>([]);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const tween = useRef<gsap.core.Tween | null>(null);
  const playingRef = useRef(true);
  const inViewRef = useRef(false);
  const firstRun = useRef(true);
  const prevWidth = useRef(0);

  const [index, setIndex] = useState(0);
  // userPaused: null = user এখনও কিছু চাপেনি (তখন reduced-motion হলে বন্ধ, নাহলে চলবে)
  const reducedMotion = usePrefersReducedMotion();
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const playing = userPaused === null ? !reducedMotion : !userPaused;
  const [width, setWidth] = useState(0);

  const go = (next: number) =>
    setIndex((next + REVIEWS.length) % REVIEWS.length);

  // autoplay চলবে শুধু: Play অবস্থায় + section screen এ থাকলে
  const sync = () => {
    tween.current?.paused(!(playingRef.current && inViewRef.current));
  };

  const togglePlay = () => setUserPaused(playing);

  // playing বদলালে ref আর চলমান tween মিলিয়ে নেওয়া
  useEffect(() => {
    playingRef.current = playing;
    tween.current?.paused(!(playingRef.current && inViewRef.current));
  }, [playing]);

  // slider এর আসল চওড়া মাপা (mobile এ full width, md+ এ 433px)
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Section entrance + screen এ আসা/যাওয়া ধরা (autoplay এর জন্য)
  useGSAP(
    () => {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      ScrollTrigger.create({
        trigger: root.current,
        start: "top 85%",
        end: "bottom top",
        onToggle: (self) => {
          inViewRef.current = self.isActive;
          sync();
        },
      });

      if (reduce) return;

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

      gsap.from("[data-card]", {
        opacity: 0,
        y: 40,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: "[data-card]", start: "top 88%", once: true },
      });
    },
    { scope: root },
  );

  // Review বদলানো: পুরোনোটা মিলিয়ে যায় (opacity + y), নতুনটা নিচ থেকে উঠে আসে
  useGSAP(
    () => {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // প্রথমবার: HTML এ আগে থেকেই ঠিক অবস্থায় আছে, কিছু করার নেই
      if (firstRun.current) {
        firstRun.current = false;
        return;
      }

      items.current.forEach((el, i) => {
        if (!el) return;
        const on = i === index;
        if (reduce) {
          gsap.set(el, { opacity: on ? 1 : 0, y: 0 });
          return;
        }
        if (on) {
          gsap.fromTo(
            el,
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              delay: 0.2,
              ease: "power3.out",
              overwrite: "auto",
            },
          );
        } else {
          gsap.to(el, {
            opacity: 0,
            y: -14,
            duration: 0.35,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      });
    },
    { dependencies: [index] },
  );

  // মোবাইলে tab row আড়াআড়ি স্ক্রল হয়, active tab মাঝে নিয়ে আসা
  useEffect(() => {
    const box = tabsRef.current;
    const btn = tabBtns.current[index];
    if (!box || !btn || box.scrollWidth <= box.clientWidth + 1) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    box.scrollTo({
      left: btn.offsetLeft - (box.clientWidth - btn.clientWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [index]);

  // segment গুলোর জায়গা আর মাপ: শুধু transform (x, scaleX) আর opacity
  useGSAP(
    () => {
      if (!width) return;
      const animate = prevWidth.current === width;
      prevWidth.current = width;

      const active = (width * 185) / 433; // Figma: active 185 / 433
      const inactive = (width - active - GAP * 4) / 4; // Figma: 55
      const dur = animate ? 0.7 : 0;
      let x = 0;

      REVIEWS.forEach((_, i) => {
        const w = i === index ? active : inactive;
        const hit = hits.current[i];
        const label = labels.current[i];
        const name = names.current[i];
        if (hit && label && name) {
          gsap.to(hit, {
            x,
            scaleX: w / width,
            duration: dur,
            ease: "power3.out",
            overwrite: "auto",
          });
          gsap.to(label, {
            x,
            duration: dur,
            ease: "power3.out",
            overwrite: "auto",
          });
          gsap.to(name, {
            opacity: i === index ? 1 : 0,
            duration: animate ? 0.4 : 0,
            overwrite: "auto",
          });
        }
        x += w + GAP;
      });
    },
    { dependencies: [index, width] },
  );

  // active segment এর progress line (scaleX 0 → 1), শেষ হলে পরের review
  useGSAP(
    () => {
      tween.current?.kill();
      const all = fills.current.filter(Boolean) as HTMLSpanElement[];
      gsap.set(all, { scaleX: 0 });
      const fill = fills.current[index];
      if (!fill) return;
      tween.current = gsap.fromTo(
        fill,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: SLIDE_SECONDS,
          ease: "none",
          paused: !(playingRef.current && inViewRef.current),
          onComplete: () => setIndex((i) => (i + 1) % REVIEWS.length),
        },
      );
    },
    { dependencies: [index] },
  );

  // Review এর উপর আঙুল দিয়ে আড়াআড়ি টানলে পরের/আগের review (app এর মতো)
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onSwipeStart = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onSwipeEnd = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      go(index + (dx < 0 ? 1 : -1));
    }
  };

  const hitArea =
    "relative after:absolute after:-inset-[10px] after:content-['']";

  return (
    <section
      ref={root}
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="bg-[#F8F8F8]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-10 px-4 py-16 sm:px-6 md:gap-[60px] md:py-20 lg:px-10 xl:px-20 xl:py-[100px]">
        {/* ===== Header ===== */}
        <header
          ref={header}
          className="flex w-full max-w-[802px] flex-col items-center gap-2"
        >
          <span
            data-head
            className={`inline-flex items-center gap-[6px] bg-black px-[10px] py-[6px] text-[14px] font-medium leading-none text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] ${PLAYFAIR}`}
          >
            <span className="size-[5px] bg-[#FB6D03]" aria-hidden="true" />
            Best Selling
          </span>

          <div className="flex w-full flex-col items-center gap-4 text-center">
            <h2
              id="testimonials-title"
              data-head
              className={`max-w-[802px] text-[34px] font-medium leading-[1.1] text-black sm:text-[44px] md:text-[52px] lg:text-[60px] ${PLAYFAIR}`}
            >
              Loved By Our Customers For Style, Comfort &amp; Quality.
            </h2>
            <p
              data-head
              className="max-w-[626px] text-base leading-[1.6] text-black/70"
            >
              Real experiences from people who wear and love our collections for
              their modern look, lasting comfort, and premium quality.
            </p>
          </div>
        </header>

        {/* ===== Card + slider ===== */}
        <div className="flex w-full max-w-[1280px] flex-col gap-5 md:gap-[30px]">
          {/* ---- সাদা card (Figma: 1280×680) ---- */}
          <div
            data-card
            className="flex flex-col bg-white p-4 sm:p-6 xl:min-h-[680px]"
          >
            {/* Rating pill */}
            <div className="inline-flex h-10 items-center gap-3 self-start bg-[#F8F8F8] px-4 sm:h-11 xl:h-[44.46px] xl:gap-[14px] xl:px-[19px]">
              <span className="flex items-center gap-1 xl:gap-[5.4px]">
                <StarIcon />
                <StarIcon />
                <StarIcon />
                <StarIcon />
                <StarIcon />
              </span>
              <span className="whitespace-nowrap text-[13px] leading-none text-black/70 sm:text-[15px] xl:text-[18.86px]">
                4.9/5 from 1k+ reviews
              </span>
            </div>

            {/* সব review একই জায়গায় stack করা: card এর উচ্চতা লাফায় না, শুধু opacity/y বদলায় */}
            <div
              aria-live="polite"
              onPointerDown={onSwipeStart}
              onPointerUp={onSwipeEnd}
              onPointerCancel={() => {
                swipe.current = null;
              }}
              className="mx-auto mt-10 grid w-full max-w-[746.63px] touch-pan-y select-none md:mt-14 xl:mt-[61.54px]"
            >
              {REVIEWS.map((r, i) => (
                <div
                  key={r.id}
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  aria-hidden={i !== index}
                  inert={i !== index}
                  // সবসময় একই মান (index এর উপর নির্ভর করে না), তাই GSAP এর সাথে ঝগড়া হয় না
                  style={{ opacity: i === 0 ? 1 : 0, gridArea: "1 / 1" }}
                  className="flex flex-col items-center gap-8 xl:gap-[60px]"
                >
                  <div className="flex flex-col items-center gap-6 xl:gap-9">
                    <Image
                      src={r.logo.src}
                      alt=""
                      width={r.logo.w}
                      height={r.logo.h}
                      draggable={false}
                      style={{ "--w": r.logo.w } as React.CSSProperties}
                      className="h-auto w-[calc(var(--w)*0.7px)] select-none md:w-[calc(var(--w)*0.85px)] xl:w-[calc(var(--w)*1.108px)]"
                    />
                    <blockquote
                      className={`text-center text-[18px] font-normal leading-[1.5] tracking-[-0.027em] text-black/70 sm:text-[20px] md:text-[22px] xl:min-h-[108px] xl:text-[24px] ${PLAYFAIR}`}
                    >
                      {r.quote.map((p, k) => (
                        <Fragment key={k}>
                          {p.b ? (
                            <strong className="font-semibold text-black">
                              {p.t}
                            </strong>
                          ) : (
                            p.t
                          )}
                        </Fragment>
                      ))}
                    </blockquote>
                  </div>

                  <div className="flex items-center gap-[13px]">
                    <Avatar name={r.name} src={r.avatar} />
                    <div className="flex flex-col items-start gap-2 xl:gap-[11px]">
                      <span
                        className={`text-[20px] font-medium leading-none tracking-[-0.03em] text-black lining-nums sm:text-[22px] xl:text-[24.25px] ${PLAYFAIR}`}
                      >
                        {r.name}
                      </span>
                      <span className="text-[15px] font-medium leading-none tracking-[-0.03em] text-black/70 xl:text-[18.86px]">
                        {r.role}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Logo tab গুলো (Figma: 5টা, active কালো) */}
            <div
              ref={tabsRef}
              role="group"
              aria-label="Choose a review"
              data-lenis-prevent-horizontal
              className="-mx-4 mt-10 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:mt-12 md:grid md:grid-cols-5 md:overflow-visible md:px-0 xl:mt-auto [&::-webkit-scrollbar]:hidden"
            >
              {REVIEWS.map((r, i) => (
                <button
                  key={r.id}
                  ref={(el) => {
                    tabBtns.current[i] = el;
                  }}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show review ${i + 1}: ${r.name}`}
                  aria-current={i === index}
                  data-active={i === index}
                  style={{ "--w": r.logo.w } as React.CSSProperties}
                  className="group relative h-[84px] w-[152px] shrink-0 snap-center overflow-hidden bg-[#F8F8F8] transition-transform duration-200 active:scale-[0.97] sm:w-[180px] md:h-[100px] md:w-auto lg:h-[116px] xl:h-[132px]"
                >
                  {/* কালো স্তর: শুধু opacity বদলায় (background-color animate করি না) */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-black opacity-0 transition-opacity duration-300 group-data-[active=true]:opacity-100"
                  />
                  <span className="relative grid size-full place-items-center">
                    <span className="relative grid place-items-center">
                      <Image
                        src={r.logo.src}
                        alt=""
                        width={r.logo.w}
                        height={r.logo.h}
                        draggable={false}
                        className="h-auto w-[calc(var(--w)*0.5px)] select-none opacity-100 transition-opacity duration-300 group-data-[active=true]:opacity-0 lg:w-[calc(var(--w)*0.7px)] xl:w-[calc(var(--w)*0.85px)]"
                      />
                      {/* একই লোগো সাদা রঙে, active হলে ভেসে ওঠে */}
                      <Image
                        src={r.logo.src}
                        alt=""
                        width={r.logo.w}
                        height={r.logo.h}
                        draggable={false}
                        className="absolute h-auto w-[calc(var(--w)*0.5px)] select-none opacity-0 brightness-0 invert transition-opacity duration-300 group-data-[active=true]:opacity-100 lg:w-[calc(var(--w)*0.7px)] xl:w-[calc(var(--w)*0.85px)]"
                      />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* ---- Slider + বাটন (Figma: 1280×36, card এর নিচে) ---- */}
          <div
            data-card
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5"
          >
            <div
              ref={sliderRef}
              role="group"
              aria-label="Review slides"
              className="relative h-6 w-full overflow-x-clip md:w-[433px]"
            >
              {REVIEWS.map((r, i) => (
                <Fragment key={r.id}>
                  <button
                    ref={(el) => {
                      hits.current[i] = el;
                    }}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`Go to review ${i + 1}: ${r.label}`}
                    aria-current={i === index}
                    className="absolute left-0 top-0 h-6 w-full origin-left cursor-pointer outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#121212]"
                  >
                    <span className="absolute left-0 top-0 block h-[2px] w-full bg-[#EEEEEE]" />
                    <span
                      ref={(el) => {
                        fills.current[i] = el;
                      }}
                      className="absolute left-0 top-0 block h-[2px] w-full origin-left bg-[#121212]"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </button>
                  <span
                    ref={(el) => {
                      labels.current[i] = el;
                    }}
                    className={`pointer-events-none absolute left-0 top-[14px] flex items-center gap-[6px] whitespace-nowrap text-[12px] font-medium leading-none text-[#121212] lining-nums ${PLAYFAIR}`}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span
                      ref={(el) => {
                        names.current[i] = el;
                      }}
                      className="opacity-0"
                    >
                      {r.label}
                    </span>
                  </span>
                </Fragment>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-3">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous review"
                className={`${hitArea} transition-transform duration-200 active:scale-90`}
              >
                <ArrowIcon dir="left" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause autoplay" : "Resume autoplay"}
                className={`flex h-9 w-[80px] items-center gap-[6px] rounded-full bg-white px-3 text-[12px] font-normal leading-none text-black/70 transition-transform duration-200 active:scale-95 ${PLAYFAIR}`}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>

              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next review"
                className={`${hitArea} transition-transform duration-200 active:scale-90`}
              >
                <ArrowIcon dir="right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
