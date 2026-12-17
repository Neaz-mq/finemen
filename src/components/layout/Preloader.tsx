"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import Logo from "./Logo";

gsap.registerPlugin(useGSAP);

// Counter আর progress bar এর সময় (সেকেন্ড). বাড়ালে preloader লম্বা হবে
const LOAD_TIME = 2.4;

function Curve() {
  return (
    <svg
      className="block h-full w-full fill-current"
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 0 H100 Q50 20 0 0 Z" />
    </svg>
  );
}

export default function Preloader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();

  // Reload দিলে সবসময় একদম উপর থেকে শুরু
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  // Preloader চলাকালীন scroll বন্ধ, শেষ হলে উপরে রিসেট করে চালু
  useEffect(() => {
    if (!lenis) return;
    if (done) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.start();
    } else {
      lenis.stop();
    }
  }, [done, lenis]);

  useGSAP(
    () => {
      // যারা motion কমানোর সেটিং দিয়েছেন তাদের জন্য প্রায় সাথে সাথে শেষ
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.delayedCall(0.3, () => {
          // Hero কে জানাই যে preloader শেষ, নাহলে Hero র লেখা 7 সেকেন্ড লুকানো থাকে
          document.documentElement.dataset.revealed = "1";
          window.dispatchEvent(new Event("preloader:reveal"));
          setDone(true);
        });
        return;
      }

      // শুরুর অবস্থা
      gsap.set(".logo-mark", {
        scale: 0.3,
        rotate: -20,
        autoAlpha: 0,
        transformOrigin: "50% 50%",
      });
      gsap.set(".logo-ine", { yPercent: 120 });
      gsap.set(".logo-men", { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(".logo-men-text", { autoAlpha: 0 });
      gsap.set(".pl-meta", { autoAlpha: 0, y: 14 });
      gsap.set(".pl-bar", { scaleX: 0, transformOrigin: "0% 50%" });

      const counter = { v: 0 };

      const tl = gsap.timeline({ onComplete: () => setDone(true) });

      tl
        // logo wrapper দেখাও (CSS এ লুকানো ছিল, যাতে শুরুতে ঝলক না দেয়)
        .set(".pl-logo", { autoAlpha: 1 }, 0)
        .to(
          ".pl-meta",
          { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" },
          0.1,
        )

        // Logo build
        .to(
          ".logo-mark",
          {
            scale: 1,
            rotate: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: "back.out(1.6)",
          },
          0.25,
        )
        .to(
          ".logo-ine",
          { yPercent: 0, duration: 0.8, ease: "power4.out" },
          0.6,
        )
        .to(
          ".logo-men",
          { scaleX: 1, duration: 0.7, ease: "power4.inOut" },
          0.9,
        )
        .to(
          ".logo-men-text",
          { autoAlpha: 1, duration: 0.4, ease: "power2.out" },
          1.3,
        )

        // Counter + progress bar
        .to(
          counter,
          {
            v: 100,
            duration: LOAD_TIME,
            ease: "power2.inOut",
            onUpdate: () => {
              if (counterRef.current) {
                counterRef.current.textContent = String(
                  Math.round(counter.v),
                ).padStart(3, "0");
              }
            },
          },
          0,
        )
        .to(
          ".pl-bar",
          { scaleX: 1, duration: LOAD_TIME, ease: "power2.inOut" },
          0,
        )

        // Exit: content মিলায়, লাল পর্দা উঠে, তারপর কালো পর্দা উঠে
        .to(
          ".pl-content",
          { autoAlpha: 0, y: -40, duration: 0.5, ease: "power2.in" },
          LOAD_TIME + 0.3,
        )
        .to(
          ".pl-red",
          { yPercent: -115, duration: 1.1, ease: "power4.inOut" },
          LOAD_TIME + 0.5,
        )
        .to(
          ".pl-black",
          { yPercent: -115, duration: 1.1, ease: "power4.inOut" },
          LOAD_TIME + 0.65,
        )
        // পরে Hero animation এই event এ শুরু হবে
        .call(
          () => {
            // পরে mount হওয়া কোনো অংশও যেন জানতে পারে preloader শেষ
            document.documentElement.dataset.revealed = "1";
            window.dispatchEvent(new Event("preloader:reveal"));
          },
          [],
          LOAD_TIME + 1.0,
        );
    },
    { scope: rootRef },
  );

  if (done) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[100] overflow-hidden"
    >
      {/* পেছনের কালো পর্দা */}
      <div className="pl-black absolute inset-0 bg-black text-black">
        <div className="absolute inset-x-0 top-full h-[10vh]">
          <Curve />
        </div>
      </div>

      {/* সামনের লাল পর্দা */}
      <div className="pl-red absolute inset-0 bg-fine text-fine">
        <div className="pl-content absolute inset-0 text-white">
          {/* উপরের লেখা */}
          <div className="pl-meta absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-6 font-serif text-[11px] uppercase tracking-[0.2em] text-white/80 md:px-10 md:pt-8 md:text-xs">
            <span>Lifestyle Brand</span>
            <span>2026</span>
          </div>

          {/* মাঝের logo */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="pl-logo opacity-0">
              <Logo tone="white" className="text-[clamp(56px,16vw,150px)]" />
            </div>
          </div>

          {/* নিচের counter */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-8 md:px-10 md:pb-10">
            <div className="flex items-baseline gap-2 font-serif leading-none">
              <span
                ref={counterRef}
                className="text-[clamp(56px,12vw,180px)] tabular-nums"
              >
                000
              </span>
              <span className="text-[clamp(18px,3vw,40px)] text-white/70">
                %
              </span>
            </div>
            <span className="pb-1 font-serif text-[11px] uppercase tracking-[0.2em] text-white/80 md:text-xs">
              Modern Fashion
            </span>
          </div>

          {/* Progress line */}
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20">
            <div className="pl-bar h-full w-full bg-white" />
          </div>
        </div>

        {/* লাল পর্দার curved নিচের কিনারা */}
        <div className="absolute inset-x-0 top-full h-[10vh]">
          <Curve />
        </div>
      </div>
    </div>
  );
}
