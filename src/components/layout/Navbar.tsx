"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import Topbar from "./Topbar";
import Logo from "./Logo";

const TOPBAR_H = 26;

const links = [
  { label: "Product", href: "#product", dropdown: true },
  { label: "Brands", href: "#brands" },
  { label: "Offer", href: "#offer" },
  { label: "Outfit", href: "#outfit" },
  { label: "Runway", href: "#runway" },
];

type HeaderState = "top" | "hidden" | "compact";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const state = useRef<HeaderState>("top");
  const wasOpen = useRef(false);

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

  // নিচে scroll করলে লুকায়, উপরে scroll করলে navbar ফেরে (topbar ছাড়া)
  const lenis = useLenis((l) => {
    const y = l.scroll;
    setScrolled(y > 10);

    if (y <= 120) moveHeader("top");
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
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-[72px] md:px-8 xl:px-16">
            {/* Logo */}
            <Link
              href="/"
              onClick={() => setOpen(false)}
              aria-label="FineMen home"
              className="text-[34px] md:text-[40px]"
            >
              <Logo />
            </Link>

            {/* Desktop links */}
            <nav className="hidden items-center gap-8 lg:flex xl:gap-10">
              {links.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="group relative flex items-center gap-1 py-1 font-serif text-sm text-black"
                >
                  {l.label}
                  {l.dropdown && (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  )}
                  <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-black transition-transform duration-300 group-hover:scale-x-100" />
                </Link>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-1 md:gap-2">
              {/* Desktop search pill */}
              <label className="hidden h-10 w-[150px] items-center gap-2 rounded-full bg-neutral-100 px-3 xl:flex xl:w-[180px]">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="search"
                  placeholder="Search"
                  className="w-full bg-transparent text-xs outline-none placeholder:text-neutral-500"
                />
              </label>

              {/* Search icon (mobile/tablet/laptop) */}
              <button
                aria-label="Search"
                className="flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-90 xl:hidden"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </button>

              <button
                aria-label="Wishlist"
                className="hidden h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-90 sm:flex"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
                </svg>
              </button>

              <button
                aria-label="Cart"
                className="relative flex h-11 w-11 items-center justify-center rounded-full transition-transform active:scale-90"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 7h12l-1 13H7L6 7Z" />
                  <path d="M9 7a3 3 0 0 1 6 0" />
                </svg>
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-semibold text-white">
                  0
                </span>
              </button>

              {/* Hamburger (mobile + tablet) */}
              <button
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen((v) => !v)}
                className="relative flex h-11 w-11 items-center justify-center lg:hidden"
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
      </header>

      {/* Mobile / Tablet full-screen menu */}
      <div
        id="mobile-menu"
        ref={menuRef}
        aria-hidden={!open}
        className="fixed inset-0 z-40 flex flex-col justify-between bg-neutral-100 px-6 pb-10 pt-36 lg:hidden"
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
            href="#product"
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
