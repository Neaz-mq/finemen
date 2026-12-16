"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import Topbar from "./Topbar";
import Logo from "./Logo";
import { useCartCount } from "@/lib/cart";

const TOPBAR_H = 26;

const links = [
  // প্রতিটা লিংক পেজের একটা section এর id তে যায়
  { label: "Product", href: "#products", dropdown: true }, // ProductGrid
  { label: "Brands", href: "#brands" }, // LogoStrip
  { label: "Offer", href: "#offer" }, // PromoBanner
  { label: "Outfit", href: "#collections" }, // Collections
  { label: "Runway", href: "#runway" }, // Hero (page.tsx)
];

type HeaderState = "top" | "hidden" | "compact";

function SearchIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m22 22-2-2" />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const state = useRef<HeaderState>("top");
  const wasOpen = useRef(false);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const cartCount = useCartCount();
  const prevCartCount = useRef(cartCount);

  const moveHeader = (next: HeaderState) => {
    if (state.current === next || !headerRef.current) return;
    state.current = next;

    const y =
      next === "top"
        ? 0
        : next === "compact"
          ? -TOPBAR_H // শুধু topbar লুকায়, navbar উপরে থাকে
          : -headerRef.current.offsetHeight; // পুরো header লুকায়

    gsap.to(headerRef.current, {
      y,
      duration: 0.45,
      ease: "power3.out",
      overwrite: true,
    });
  };

  // নিচে scroll করলে লুকায়, উপরে scroll করলে navbar ফেরে (topbar ছাড়া).
  // Mobile এ app এর মতো: header সবসময় থাকে, শুধু topbar লুকায়
  const lenis = useLenis((l) => {
    const y = l.scroll;
    setScrolled(y > 10);

    if (y <= 120) moveHeader("top");
    else if (window.innerWidth < 768) moveHeader("compact");
    else if (l.direction === 1) moveHeader("hidden");
    else if (l.direction === -1) moveHeader("compact");
  });

  // Mobile / tablet menu timeline
  useGSAP(
    () => {
      const menu = menuRef.current;
      if (!menu) return;

      gsap.set(menu, { xPercent: 100, autoAlpha: 0 });

      tl.current = gsap
        .timeline({ paused: true })
        .to(menu, {
          xPercent: 0,
          autoAlpha: 1,
          duration: 0.6,
          ease: "power4.inOut",
        })
        .from(
          ".menu-link-inner",
          { yPercent: 110, duration: 0.7, stagger: 0.07, ease: "power4.out" },
          "-=0.3",
        )
        .from(
          ".menu-foot",
          { autoAlpha: 0, y: 20, duration: 0.5, ease: "power3.out" },
          "-=0.4",
        );
    },
    { scope: menuRef },
  );

  useEffect(() => {
    if (open) {
      tl.current?.play();
      lenis?.stop();
      wasOpen.current = true;
    } else {
      tl.current?.reverse();
      // শুধু menu বন্ধ হলেই scroll চালু (Preloader এর lock যেন না খোলে)
      if (wasOpen.current) {
        lenis?.start();
        wasOpen.current = false;
      }
    }
  }, [open, lenis]);

  // Menu খোলা থাকলে পেছনের পেজ lock (layout না লাফিয়ে)
  useEffect(() => {
    document.documentElement.classList.toggle("menu-locked", open);
    return () => document.documentElement.classList.remove("menu-locked");
  }, [open]);

  // Mobile tab bar এর "Menu" বাটন: menu খোলা/বন্ধ, আর অবস্থা জানানো
  useEffect(() => {
    const onToggle = () => setOpen((v) => !v);
    window.addEventListener("menu:toggle", onToggle);
    return () => window.removeEventListener("menu:toggle", onToggle);
  }, []);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("menu:state", { detail: { open } }));
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Cart এ product যোগ হলে badge হালকা "pop" করে (শুধু transform)
  useEffect(() => {
    const grew = cartCount > prevCartCount.current;
    prevCartCount.current = cartCount;
    if (!grew || !badgeRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      badgeRef.current,
      { scale: 1.5 },
      { scale: 1, duration: 0.5, ease: "back.out(3)", overwrite: true },
    );
  }, [cartCount]);

  const count = String(cartCount).padStart(2, "0");

  // Search: Shop section এ নিয়ে যায়. লেখা থাকলে ProductGrid কে পাঠায় ("product:search"),
  // না থাকলে সেখানকার search box এ focus দেয়
  const openSearch = (query?: string) => {
    setOpen(false);
    if (query !== undefined) {
      window.dispatchEvent(
        new CustomEvent("product:search", { detail: { query } }),
      );
    }
    const focus = () =>
      (
        document.getElementById("product-search") as HTMLInputElement | null
      )?.focus({ preventScroll: true });
    if (lenis) lenis.scrollTo("#products", { offset: -60, onComplete: focus });
    else {
      document
        .getElementById("products")
        ?.scrollIntoView({ behavior: "smooth" });
      focus();
    }
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 will-change-transform"
      >
        <Topbar />

        <div
          className={`bg-white transition-[border-color] duration-300 ${
            scrolled
              ? "border-b border-black/10"
              : "border-b border-transparent"
          }`}
        >
          {/* Figma: কন্টেন্ট 1280px, 1440px স্ক্রিনে দুই পাশে 80px */}
          <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-2 md:px-8 lg:py-4 xl:px-10">
            {/* Logo */}
            <Link
              href="/"
              onClick={() => setOpen(false)}
              aria-label="FineMen home"
              className="text-[28px] md:text-[34px]"
            >
              <Logo />
            </Link>

            {/* Figma: links + actions একসাথে ডান দিকে, মাঝে 40px */}
            <div className="flex items-center lg:gap-10">
              {/* Desktop links: 18px Playfair 500, gap 30px */}
              <nav className="hidden items-center gap-[30px] lg:flex">
                {links.map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    className="group relative flex items-end gap-1 py-0.5 font-serif text-[18px] font-medium leading-none text-black"
                  >
                    {l.label}
                    {l.dropdown && (
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m3.5 6 4.5 4.5L12.5 6" />
                      </svg>
                    )}
                    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-black transition-transform duration-300 group-hover:scale-x-100" />
                  </Link>
                ))}
              </nav>

              {/* Actions: gap 12px */}
              <div className="flex items-center gap-1 lg:gap-3">
                {/* Search pill: 138×36, #F8F8F8 (শুধু desktop) */}
                <form
                  role="search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const input = e.currentTarget.elements.namedItem(
                      "q",
                    ) as HTMLInputElement;
                    openSearch(input.value);
                  }}
                  className="hidden h-9 w-[138px] items-center gap-1.5 rounded-full bg-[#F8F8F8] py-2 pl-2 pr-3 lg:flex"
                >
                  <span className="text-black/70">
                    <SearchIcon />
                  </span>
                  <input
                    type="search"
                    name="q"
                    aria-label="Search products"
                    placeholder="Search"
                    className="w-full min-w-0 bg-transparent font-serif text-[12px] leading-none text-black outline-none placeholder:text-black/70"
                  />
                </form>

                {/* Search icon (mobile / tablet) */}
                <button
                  type="button"
                  aria-label="Search products"
                  onClick={() => openSearch()}
                  className="flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-90 lg:hidden"
                >
                  <SearchIcon />
                </button>

                {/* Heart 24px */}
                <button
                  aria-label="Wishlist"
                  className="hidden h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-90 sm:flex lg:h-6 lg:w-6"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12.62 20.81c-.34.12-.9.12-1.24 0C8.48 19.82 2 15.69 2 8.69 2 5.6 4.49 3.1 7.56 3.1c1.82 0 3.43.88 4.44 2.24a5.53 5.53 0 0 1 4.44-2.24C19.51 3.1 22 5.6 22 8.69c0 7-6.48 11.13-9.38 12.12Z" />
                  </svg>
                </button>

                {/* Cart 24px + পাশে 20px কমলা badge (gap 4px) */}
                <button
                  aria-label={`Cart, ${cartCount} items`}
                  className="flex items-center gap-1 rounded-full px-2 py-2 transition-transform active:scale-90 lg:p-0"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 2h1.74c1.08 0 1.93.93 1.84 2l-.83 9.96a2.796 2.796 0 0 0 2.79 3.03h10.65c1.44 0 2.7-1.18 2.81-2.61l.54-7.5c.12-1.66-1.14-3.01-2.81-3.01H5.82" />
                    <path d="M16.25 22a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" />
                    <path d="M8.25 22a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5Z" />
                    <path d="M9 8h12" />
                  </svg>
                  <span
                    ref={badgeRef}
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FB6D03] font-serif text-[11px] leading-none text-white lining-nums"
                  >
                    {count}
                  </span>
                </button>

                {/* Hamburger (mobile + tablet) */}
                <button
                  aria-label={open ? "Close menu" : "Open menu"}
                  aria-expanded={open}
                  aria-controls="mobile-menu"
                  onClick={() => setOpen((v) => !v)}
                  className="relative hidden h-11 w-11 items-center justify-center md:flex lg:hidden"
                >
                  <span
                    className={`absolute h-0.5 w-6 bg-black transition-transform duration-300 ${
                      open ? "rotate-45" : "-translate-y-1.5"
                    }`}
                  />
                  <span
                    className={`absolute h-0.5 w-6 bg-black transition-transform duration-300 ${
                      open ? "-rotate-45" : "translate-y-1.5"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet full-screen menu */}
      <div
        id="mobile-menu"
        ref={menuRef}
        aria-hidden={!open}
        className="fixed inset-0 z-40 flex flex-col justify-between bg-neutral-100 px-6 pb-[calc(env(safe-area-inset-bottom)+96px)] pt-28 md:pb-10 md:pt-36 lg:hidden"
      >
        <nav className="flex flex-col gap-2">
          {links.map((l, i) => (
            <div key={l.label} className="overflow-hidden">
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className="menu-link-inner flex items-baseline gap-4 py-2 font-serif text-5xl text-black sm:text-6xl"
              >
                <span className="font-sans text-xs text-neutral-400">
                  0{i + 1}
                </span>
                {l.label}
              </Link>
            </div>
          ))}
        </nav>

        <div className="menu-foot flex flex-col gap-4">
          <Link
            href="#products"
            onClick={() => setOpen(false)}
            className="flex h-14 items-center justify-center bg-fine font-serif text-sm text-white transition-transform active:scale-95"
          >
            Explore All Product
          </Link>
          <p className="text-center text-xs text-neutral-500">
            Black friday sale 50% off
          </p>
        </div>
      </div>
    </>
  );
}
