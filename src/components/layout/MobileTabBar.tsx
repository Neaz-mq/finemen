"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useCartCount } from "@/lib/cart";

/* ---------------------------------------------------------------
   শুধু mobile (< 768px): নিচে app এর মতো tab bar.
   - কোন section এ আছেন সেই tab সক্রিয় দেখায়
   - "Menu" tab Navbar এর full-screen menu খোলে/বন্ধ করে
     (window event: "menu:toggle" পাঠায়, "menu:state" শোনে)
   - Cart এ কিছু যোগ হলে tab bar এর উপরে ছোট toast দেখায়
   - iPhone এর নিচের home bar এর জায়গা (safe-area) ছেড়ে বসে
---------------------------------------------------------------- */

type Tab = {
  id: string; // section এর id
  label: string;
  icon: (active: boolean) => React.ReactNode;
};

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const TABS: Tab[] = [
  {
    id: "runway",
    label: "Home",
    icon: (a) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        {...stroke}
        aria-hidden="true"
      >
        <path
          d="M3.5 10.2 12 3.5l8.5 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 0 1 3.5 19v-8.8Z"
          fill={a ? "currentColor" : "none"}
        />
      </svg>
    ),
  },
  {
    id: "products",
    label: "Shop",
    icon: (a) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        {...stroke}
        aria-hidden="true"
      >
        <path
          d="M5 7.5h14l-1 12.5H6L5 7.5Z"
          fill={a ? "currentColor" : "none"}
        />
        <path d="M9 9.5V6a3 3 0 0 1 6 0v3.5" />
      </svg>
    ),
  },
  {
    id: "collections",
    label: "Collections",
    icon: (a) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        {...stroke}
        aria-hidden="true"
      >
        {[
          [4, 4],
          [13.5, 4],
          [4, 13.5],
          [13.5, 13.5],
        ].map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="6.5"
            height="6.5"
            rx="1"
            fill={a ? "currentColor" : "none"}
          />
        ))}
      </svg>
    ),
  },
  {
    id: "testimonials",
    label: "Reviews",
    icon: (a) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        {...stroke}
        aria-hidden="true"
      >
        <path
          d="m12 3.2 2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.6l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8L12 3.2Z"
          fill={a ? "currentColor" : "none"}
        />
      </svg>
    ),
  },
];

export default function MobileTabBar() {
  const lenis = useLenis();
  const cartCount = useCartCount();
  const prevCount = useRef(cartCount);
  const toastTimer = useRef<number | null>(null);

  const [active, setActive] = useState("runway");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // কোন section স্ক্রিনের মাঝামাঝি আছে, সেটাই সক্রিয় tab
  useEffect(() => {
    const els = TABS.map((t) => document.getElementById(t.id)).filter(
      (el): el is HTMLElement => !!el,
    );
    // Footer আর শেষের CTA কোনো tab এর অংশ নয়: সেখানে পৌঁছালে কোনো tab সক্রিয় থাকে না
    document
      .querySelectorAll<HTMLElement>(
        "#contact, section[aria-labelledby='cta-title']",
      )
      .forEach((el) => els.push(el));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id || "none");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Navbar এর menu খোলা/বন্ধ অবস্থা
  useEffect(() => {
    const onState = (e: Event) =>
      setMenuOpen((e as CustomEvent<{ open: boolean }>).detail.open);
    window.addEventListener("menu:state", onState);
    return () => window.removeEventListener("menu:state", onState);
  }, []);

  // Cart এ যোগ হলে toast (event থেকে আসা মান, তাই effect এর ভেতরে timer দিয়ে)
  useEffect(() => {
    const added = cartCount - prevCount.current;
    prevCount.current = cartCount;
    if (added <= 0) return;
    const id = window.setTimeout(() => {
      setToast(
        `${added > 1 ? `${added} items` : "Item"} added · ${cartCount} in cart`,
      );
    }, 0);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [cartCount]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const goTo = (id: string) => {
    if (menuOpen) window.dispatchEvent(new Event("menu:toggle"));
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(id === "runway" ? 0 : el, { offset: -60 });
    else el.scrollIntoView({ behavior: "smooth" });
    setActive(id);
  };

  return (
    <>
      {/* Toast: tab bar এর ঠিক উপরে */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-4 z-[61] flex justify-center transition-[opacity,translate] duration-300 ease-out md:hidden ${
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
        style={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}
      >
        <span className="flex items-center gap-2 rounded-full bg-black px-4 py-2.5 font-serif text-[13px] leading-none text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)]">
          <span
            className="size-1.5 rounded-full bg-[#FB6D03]"
            aria-hidden="true"
          />
          {toast ?? ""}
        </span>
      </div>

      <nav
        aria-label="App navigation"
        className="fixed inset-x-0 bottom-0 z-[60] border-t border-black/10 bg-white/90 backdrop-blur-xl backdrop-saturate-150 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid h-16 max-w-[520px] grid-cols-5">
          {TABS.map((t) => {
            const on = !menuOpen && active === t.id;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => goTo(t.id)}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex size-full flex-col items-center justify-center gap-1 transition-[color,transform] duration-200 active:scale-90 ${
                    on ? "text-black" : "text-black/45"
                  }`}
                >
                  {/* উপরে ছোট কমলা দাগ: সক্রিয় tab */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 h-[2px] w-6 rounded-full bg-[#FB6D03] transition-transform duration-300 ${
                      on ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                  {t.icon(on)}
                  <span className="font-serif text-[10px] leading-none">
                    {t.label}
                  </span>
                </button>
              </li>
            );
          })}

          {/* Menu: Navbar এর full-screen menu */}
          <li>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("menu:toggle"))}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className={`relative flex size-full flex-col items-center justify-center gap-1 transition-[color,transform] duration-200 active:scale-90 ${
                menuOpen ? "text-black" : "text-black/45"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0 h-[2px] w-6 rounded-full bg-[#FB6D03] transition-transform duration-300 ${
                  menuOpen ? "scale-x-100" : "scale-x-0"
                }`}
              />
              <span
                className="relative grid size-[22px] place-items-center"
                aria-hidden="true"
              >
                <span
                  className={`absolute h-[1.6px] w-[18px] rounded-full bg-current transition-transform duration-300 ${
                    menuOpen ? "rotate-45" : "-translate-y-[4px]"
                  }`}
                />
                <span
                  className={`absolute h-[1.6px] w-[18px] rounded-full bg-current transition-transform duration-300 ${
                    menuOpen ? "-rotate-45" : "translate-y-[4px]"
                  }`}
                />
              </span>
              <span className="font-serif text-[10px] leading-none">
                {menuOpen ? "Close" : "Menu"}
              </span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
