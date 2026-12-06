"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/* ---------- সহজে বদলানোর জায়গা ---------- */
// Slide এর নাম (শুধু active টার নাম দেখা যায়)। 02-05 এর নাম আমার placeholder
const SLIDES = [
  "The City Edit",
  "Street Layers",
  "Soft Tailoring",
  "Weekend Edit",
  "Night Runway",
] as const;
const SLIDE_SECONDS = 5; // প্রতি slide কত সেকেন্ড থাকবে
const GAP = 7; // slider এর segment এর মাঝের ফাঁক (Figma: 7px)

// layout.tsx এ next/font এর variable নাম যদি আলাদা হয়, শুধু এই লাইন বদলান
const PLAYFAIR = "font-[family-name:var(--font-playfair)]";

// Entrance animation শুরুর আগে লুকানো অবস্থা (flash ঠেকাতে)
const HIDDEN = { opacity: 0, transform: "translateY(24px)" } as const;

/* ---------- Icons ---------- */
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

/* ---------- Component ---------- */
export default function HeroContent() {
  const root = useRef<HTMLElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const hits = useRef<(HTMLButtonElement | null)[]>([]);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const names = useRef<(HTMLSpanElement | null)[]>([]);
  const tween = useRef<gsap.core.Tween | null>(null);
  const playingRef = useRef(true);
  const startedRef = useRef(false);
  const prevWidth = useRef(0);

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [width, setWidth] = useState(0);

  const go = (next: number) => setIndex((next + SLIDES.length) % SLIDES.length);

  // HeroModels কে জানানো: কোন slide এ আছি (মডেল আর look বদলানোর জন্য)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("hero:slide", { detail: { index } }));
  }, [index]);

  // মডেলদের উপর drag/swipe করলে HeroModels থেকে "hero:go" আসে (+1 পরের, -1 আগের)
  useEffect(() => {
    const onGo = (e: Event) => {
      const dir = (e as CustomEvent<{ dir: number }>).detail.dir;
      setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);
    };
    window.addEventListener("hero:go", onGo);
    return () => window.removeEventListener("hero:go", onGo);
  }, []);

  const togglePlay = () => {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
    if (startedRef.current) tween.current?.paused(!next);
  };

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

      SLIDES.forEach((_, i) => {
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

  // active segment এর progress line (scaleX 0 → 1), শেষ হলে পরের slide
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
          paused: !playingRef.current || !startedRef.current,
          onComplete: () => setIndex((i) => (i + 1) % SLIDES.length),
        },
      );
    },
    { dependencies: [index] },
  );

  // Entrance: preloader:reveal এ শুরু (সরাসরি element ধরে, 7 সেকেন্ড fallback)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = gsap.utils.selector(el)("[data-reveal]");
    let done = false;

    const run = () => {
      if (done) return;
      done = true;
      gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
      });
      startedRef.current = true;
      if (playingRef.current) tween.current?.play();
    };

    window.addEventListener("preloader:reveal", run, { once: true });
    const fallback = window.setTimeout(run, 7000);

    return () => {
      window.removeEventListener("preloader:reveal", run);
      window.clearTimeout(fallback);
      gsap.killTweensOf(items);
    };
  }, []);

  const hitArea =
    "relative after:absolute after:-inset-[10px] after:content-['']";

  return (
    <section
      ref={root}
      aria-label="Introduction"
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-4 pb-12 pt-8 sm:px-6 md:gap-10 md:pt-10 lg:px-10 xl:gap-[60px] xl:px-20"
    >
      {/* ===== Row 1: slider + controls ===== */}
      <div
        data-reveal
        style={HIDDEN}
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5"
      >
        <div
          ref={sliderRef}
          role="group"
          aria-label="Collection slides"
          className="relative h-6 w-full md:w-[433px]"
        >
          {SLIDES.map((title, i) => (
            <Fragment key={title}>
              <button
                ref={(el) => {
                  hits.current[i] = el;
                }}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}: ${title}`}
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
                className={`pointer-events-none absolute left-0 top-[14px] flex items-center gap-[6px] whitespace-nowrap text-[10px] font-medium leading-none text-[#121212] lining-nums ${PLAYFAIR}`}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span
                  ref={(el) => {
                    names.current[i] = el;
                  }}
                  className="opacity-0"
                >
                  {title}
                </span>
              </span>
            </Fragment>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className={`${hitArea} transition-transform duration-200 active:scale-90`}
          >
            <ArrowIcon dir="left" />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause autoplay" : "Resume autoplay"}
            className={`flex h-9 w-[80px] items-center gap-[6px] rounded-full bg-[#F8F8F8] px-3 text-[12px] font-normal leading-none text-black/70 transition-transform duration-200 active:scale-95 ${PLAYFAIR}`}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className={`${hitArea} transition-transform duration-200 active:scale-90`}
          >
            <ArrowIcon dir="right" />
          </button>
        </div>
      </div>

      {/* ===== Row 2: headline + paragraph + buttons ===== */}
      <div className="grid gap-y-4 md:grid-cols-[1fr_auto] md:gap-x-10 xl:grid-cols-[728px_auto] xl:justify-between">
        <h1
          data-reveal
          style={HIDDEN}
          className={`max-w-[728px] text-[38px] font-medium leading-[1.1] text-black lining-nums sm:text-[48px] md:col-span-2 md:text-[56px] xl:col-span-1 xl:text-[60px] ${PLAYFAIR}`}
        >
          Discovering Bold Style Through Modern Fashion.
        </h1>

        <p
          data-reveal
          style={HIDDEN}
          className="max-w-[531px] text-base leading-[1.6] text-black/70 md:col-start-1 md:row-start-2"
        >
          Discover thoughtfully designed pieces that blend contemporary style,
          effortless comfort, and timeless character for every occasion.
        </p>

        <div
          data-reveal
          style={HIDDEN}
          className="flex items-stretch gap-3 pt-4 md:col-start-2 md:row-start-2 md:self-end md:pt-0 xl:row-span-2 xl:row-start-1"
        >
          <a
            href="#products"
            className={`group flex h-12 flex-1 items-center justify-between gap-2 bg-black pl-4 pr-1 text-[14px] font-medium leading-[19px] text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] transition-transform duration-200 active:scale-[0.98] md:h-[42px] md:w-[186px] md:flex-none ${PLAYFAIR}`}
          >
            <span>Explore All Product</span>
            <span className="grid size-10 shrink-0 place-items-center bg-white md:size-[34px]">
              <ArrowUpRight />
            </span>
          </a>

          <a
            href="#contact"
            className={`flex h-12 items-center justify-center bg-[#F8F8F8] px-4 text-[14px] font-medium leading-[19px] text-black transition-[transform,background-color] duration-200 hover:bg-[#EEEEEE] active:scale-[0.98] md:h-[42px] md:w-[101px] md:px-0 ${PLAYFAIR}`}
          >
            Contact Us
          </a>
        </div>
      </div>
    </section>
  );
}
