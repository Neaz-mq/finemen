"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ArrowButton from "@/components/ui/ArrowButton";
import Logo from "@/components/layout/Logo";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ---------- সহজে বদলানোর জায়গা ---------- */
// layout.tsx এ next/font এর variable নাম আলাদা হলে শুধু এই লাইন বদলান
const PLAYFAIR = "font-[family-name:var(--font-playfair)]";

const BRAND = "FINEMEN"; // বড় wordmark এর লেখা
const YEAR = 2026; // copyright বছর

const MENUS = [
  {
    title: "Navigation",
    links: [
      { label: "Home", href: "#" },
      { label: "Collections", href: "#collections" },
      { label: "New Arrivals", href: "#products" },
    ],
  },
  {
    title: "Shop",
    links: [
      { label: "Men", href: "#collections" },
      { label: "Women", href: "#collections" },
      { label: "Best Sellers", href: "#products" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Privacy Policy", href: "#" },
      { label: "Terms & Conditions", href: "#" },
    ],
  },
] as const;

/* ---------- Icons ---------- */
const ICON = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "#fff",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const SOCIALS = [
  {
    label: "Instagram",
    icon: (
      <svg {...ICON}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.3" cy="6.7" r="0.6" fill="#fff" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    icon: (
      <svg {...ICON}>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 10.5V16M8 7.8v.01M12 16v-5.5M12 13c0-1.5 1-2.6 2.4-2.6S17 11.4 17 13v3" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    icon: (
      <svg {...ICON}>
        <circle cx="12" cy="12" r="9" />
        <path d="M13.2 20.8v-7.4h2.3l.4-2.6h-2.7V9.3c0-.8.3-1.3 1.4-1.3h1.4V5.7c-.3 0-1.1-.1-2-.1-2.1 0-3.4 1.2-3.4 3.4v1.8H8.3v2.6h2.3v7.4" />
      </svg>
    ),
  },
  {
    label: "X",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="#fff"
        aria-hidden="true"
      >
        <path d="M17.8 3h3.1l-6.7 7.7L22 21h-6.2l-4.8-6.3L5.5 21H2.4l7.2-8.2L2 3h6.3l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
      </svg>
    ),
  },
] as const;

/* ---------- Component ---------- */
export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const [fs, setFs] = useState(0); // wordmark এর font-size (px)
  const [subscribed, setSubscribed] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null); // mobile accordion

  // Wordmark ঠিক container এর পুরো চওড়ায় বসানো (font লোড হলে মেপে নেয়)
  useEffect(() => {
    const box = wrap.current;
    const el = word.current;
    if (!box || !el) return;

    const fit = () => {
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (!size || !el.offsetWidth) return;
      const ratio = el.offsetWidth / size; // লেখার চওড়া (em এ)
      setFs(box.clientWidth / ratio);
    };

    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-reveal]", {
        opacity: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
      });

      // বড় wordmark নিচ থেকে উঠে আসে
      gsap.from(word.current, {
        yPercent: 40,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: wrap.current, start: "top 95%", once: true },
      });
    },
    { scope: root },
  );

  const onSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // TODO: আসল email service (Mailchimp ইত্যাদি) পরে এখানে জুড়তে হবে
    setSubscribed(true);
    e.currentTarget.reset();
  };

  return (
    <footer
      ref={root}
      id="contact"
      className="relative overflow-hidden bg-black text-white"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* ===== উপরের অংশ ===== */}
        <div className="flex flex-col gap-10 px-4 pt-16 sm:px-6 md:pt-20 lg:px-10 xl:px-20 xl:pt-[100px]">
          <div className="flex flex-col gap-10 xl:flex-row xl:justify-between xl:gap-[100px]">
            {/* Brand + paragraph */}
            <div data-reveal className="flex max-w-[507px] flex-col gap-5">
              <Logo tone="white" className="text-[30px]" />
              <p className="text-base leading-[1.5] text-white/70">
                A modern fashion platform crafted for contemporary style,
                effortless comfort, and timeless expression. Discover
                thoughtfully designed pieces made to elevate your everyday
                wardrobe.
              </p>
            </div>

            {/* Menus */}
            <nav
              data-reveal
              aria-label="Footer"
              className="flex flex-col border-t border-white/10 sm:flex-row sm:gap-16 sm:border-0 lg:gap-20 xl:gap-[90px]"
            >
              {MENUS.map((m) => {
                const open = openMenu === m.title;
                return (
                  <div
                    key={m.title}
                    className="flex flex-col border-b border-white/10 sm:gap-[15px] sm:border-0"
                  >
                    {/* Mobile এ app এর মতো ভাঁজ করা মেনু, sm+ এ সাধারণ শিরোনাম */}
                    <h3
                      className={`text-[18px] font-medium leading-6 text-white ${PLAYFAIR}`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenMenu(open ? null : m.title)}
                        aria-expanded={open}
                        className="flex w-full items-center justify-between py-4 text-left sm:pointer-events-none sm:py-0"
                      >
                        {m.title}
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          aria-hidden="true"
                          className={`transition-transform duration-300 sm:hidden ${open ? "rotate-45" : ""}`}
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </button>
                    </h3>
                    <ul
                      className={`flex-col gap-3 sm:flex ${open ? "flex pb-5" : "hidden"}`}
                    >
                      {m.links.map((l) => (
                        <li key={l.label}>
                          <a
                            href={l.href}
                            className="inline-block text-[14px] leading-none tracking-[-0.4px] text-white opacity-70 transition-opacity duration-200 hover:opacity-100"
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            {/* Newsletter */}
            <form
              data-reveal
              onSubmit={onSubscribe}
              className="flex w-full items-center gap-2 md:w-auto"
            >
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                required
                autoComplete="email"
                placeholder="Write your email here..."
                enterKeyHint="send"
                onChange={() => subscribed && setSubscribed(false)}
                className="h-12 min-w-0 flex-1 bg-white/10 px-4 text-[16px] sm:text-[12px] leading-[1.5] text-white outline-none placeholder:text-white/70 focus-visible:outline focus-visible:outline-1 focus-visible:outline-white/60 md:h-[42px] md:w-[247px] md:flex-none"
              />
              <ArrowButton
                type="submit"
                variant="light"
                className="h-12 shrink-0 md:h-[42px] md:w-[132px]"
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </ArrowButton>
            </form>

            {/* Socials */}
            <ul data-reveal className="flex items-center gap-2">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a
                    href="#"
                    aria-label={s.label}
                    className="grid size-[42px] place-items-center bg-white/10 transition-transform duration-200 hover:bg-white/20 active:scale-95"
                  >
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ===== বড় FINEMEN wordmark (নিচের দিকে ঝাপসা হয়ে কালোতে মেশে) ===== */}
        <div
          ref={wrap}
          aria-hidden="true"
          className="relative mx-auto mt-10 w-[98.1%] select-none overflow-hidden md:mt-[34px]"
        >
          <span
            ref={word}
            style={{ fontSize: fs ? `${fs}px` : "15.5vw" }}
            className={`inline-block whitespace-nowrap align-top font-medium leading-none text-white ${PLAYFAIR}`}
          >
            {BRAND}
          </span>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[5%] bg-[linear-gradient(180deg,rgba(0,0,0,0)_0%,#000_70.42%)]" />
        </div>

        {/* ===== একদম নিচের সারি ===== */}
        <div className="relative z-10 mt-6 flex flex-col items-center gap-3 px-4 pb-8 text-[14px] leading-none text-white/70 sm:px-6 md:-mt-10 md:flex-row md:justify-between md:gap-6 md:pb-10 lg:px-10 xl:-mt-[43px] xl:px-20">
          <a
            href="#"
            className="transition-colors duration-200 hover:text-white"
          >
            Terms &amp; Conditions
          </a>
          <p>
            © {YEAR}, {BRAND}. All Rights Reserved.
          </p>
          <a
            href="#"
            className="transition-colors duration-200 hover:text-white"
          >
            Privacy Policy
          </a>
        </div>
      </div>
    </footer>
  );
}
