"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { addToCart } from "@/lib/cart";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ---------- সহজে বদলানোর জায়গা ---------- */
// layout.tsx এ next/font এর variable নাম আলাদা হলে শুধু এই লাইন বদলান
const PLAYFAIR = "font-[family-name:var(--font-playfair)]";

const TABS = [
  { id: "all", label: "All" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "footwear", label: "Footwear" },
  { id: "coats", label: "Coats" },
  { id: "baby", label: "Baby" },
] as const;

const CATEGORIES = [
  { id: "all", label: "Category" },
  { id: "hoodies", label: "Hoodies" },
  { id: "pants", label: "Pants" },
  { id: "sneakers", label: "Sneakers" },
  { id: "knitwear", label: "Knitwear" },
  { id: "denim", label: "Denim" },
] as const;

const SORTS = [
  { id: "new", label: "New Product" },
  { id: "low", label: "Price: Low to High" },
  { id: "high", label: "Price: High to Low" },
] as const;

type TabId = (typeof TABS)[number]["id"];
type CategoryId = (typeof CATEGORIES)[number]["id"];
type SortId = (typeof SORTS)[number]["id"];

type Product = {
  id: string;
  title: string;
  tag: string; // ছোট ধূসর ট্যাগ ("Shop" / "New Season" / "Footwear")
  groups: Exclude<TabId, "all">[]; // কোন tab এ দেখাবে
  category: Exclude<CategoryId, "all">;
  price: number;
  was: number; // কাটা দাম
  src: string;
  // ছবির বক্স: Figma মাপ (card এর ছবির জায়গা 378.67 × 303 ধরে)
  img: { w: number; h: number; top: number };
};

// Figma র ছবির জায়গা (card এর ভেতরে, padding বাদে)
const AREA_W = 378.67;
const AREA_H = 303;

const PRODUCTS: Product[] = [
  {
    id: "hoodie",
    title: "Brown Oversized Hoodie",
    tag: "Shop",
    groups: ["men"],
    category: "hoodies",
    price: 129,
    was: 169,
    src: "/images/products/hoodie-brown.png",
    img: { w: 251, h: 303, top: 0 },
  },
  {
    id: "trousers",
    title: "Ivory Wide-Leg Trousers",
    tag: "New Season",
    groups: ["men"],
    category: "pants",
    price: 119,
    was: 149,
    src: "/images/products/pants-cream.png",
    img: { w: 202, h: 303, top: 0 },
  },
  {
    id: "sneakers-tan",
    title: "Heritage Suede Sneakers",
    tag: "Footwear",
    groups: ["men", "footwear"],
    category: "sneakers",
    price: 149,
    was: 189,
    src: "/images/products/sneakers-tan.png",
    img: { w: 272, h: 186, top: 63 },
  },
  {
    id: "sneakers-black",
    title: "Essential Black Sneakers",
    tag: "Footwear",
    groups: ["men", "footwear"],
    category: "sneakers",
    price: 149,
    was: 189,
    src: "/images/products/sneakers-black.png",
    img: { w: 372, h: 186, top: 63 },
  },
  {
    id: "polo",
    title: "Contrast Collar Knit Polo",
    tag: "New Season",
    groups: ["men"],
    category: "knitwear",
    price: 129,
    was: 169,
    src: "/images/products/polo-contrast.png",
    img: { w: 288, h: 303, top: 0 },
  },
  {
    id: "jeans",
    title: "Washed Wide-Leg Jeans",
    tag: "New Season",
    groups: ["men"],
    category: "denim",
    price: 129,
    was: 169,
    src: "/images/products/jeans-washed.png",
    img: { w: 189, h: 303, top: 0 },
  },
];

// যে tab এ কোনো product নেই সেটা দেখাবে না (product যোগ করলে নিজে থেকেই আসবে)
const VISIBLE_TABS = TABS.filter(
  (t) => t.id === "all" || PRODUCTS.some((p) => p.groups.includes(t.id)),
);

const usd = (n: number) => `USD $${n.toFixed(2)}`;

/* ---------- Icons ---------- */
function ChevronDown() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="rgba(0,0,0,0.7)"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 7.5 10 13l5.5-5.5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="rgba(0,0,0,0.7)"
      strokeWidth="1.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="9.2" cy="9.2" r="6.6" />
      <path d="m17.3 17.3-2.6-2.6" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="relative"
    >
      <path d="M2 2h1.74c1.08 0 1.93.93 1.84 2l-.83 9.96a2.8 2.8 0 0 0 2.79 3.03h10.65c1.44 0 2.7-1.18 2.81-2.61l.54-7.5c.12-1.66-1.14-3.01-2.81-3.01H5.82" />
      <circle cx="16.25" cy="20.75" r="1.25" />
      <circle cx="8.25" cy="20.75" r="1.25" />
      <path d="M9 8h12" />
    </svg>
  );
}

/* ---------- Select (custom dropdown: keyboard + screen reader সহ) ---------- */
function SelectBox<T extends string>({
  label,
  value,
  onChange,
  options,
  className = "",
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly { id: T; label: string }[];
  className?: string;
}) {
  const uid = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const selected = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );
  const [hi, setHi] = useState(selected); // keyboard/hover এ যেটা highlight

  const show = () => {
    setHi(selected);
    setOpen(true);
  };
  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) btn.current?.focus();
  };
  const pick = (i: number) => {
    onChange(options[i].id);
    close(true);
  };

  // বাইরে ক্লিক করলে বন্ধ
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!open) return show();
        setHi((h) =>
          e.key === "ArrowDown" ? Math.min(h + 1, last) : Math.max(h - 1, 0),
        );
        break;
      }
      case "Home":
      case "End":
        if (open) {
          e.preventDefault();
          setHi(e.key === "Home" ? 0 : last);
        }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open) pick(hi);
        else show();
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          close(true);
        }
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={wrap} className={`relative h-9 ${className}`}>
      <button
        ref={btn}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-activedescendant={open ? `${uid}-${hi}` : undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKey}
        className={`flex h-full w-full items-center justify-between bg-white pl-3 pr-2.5 text-left text-[14px] leading-none text-black outline-offset-2 transition-shadow duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black ${
          open
            ? "shadow-[inset_0_0_0_1px_#000]"
            : "shadow-[inset_0_0_0_1px_transparent] hover:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]"
        } ${PLAYFAIR}`}
      >
        <span className="truncate">{options[selected].label}</span>
        <span
          className={`shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${open ? "rotate-180" : ""}`}
        >
          <ChevronDown />
        </span>
      </button>

      {/* panel: শুধু opacity + transform দিয়ে খোলে */}
      <ul
        id={`${uid}-list`}
        role="listbox"
        aria-label={label}
        className={`absolute left-0 top-full z-30 mt-2 min-w-full origin-top overflow-hidden bg-white py-1.5 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.28),0_0_0_1px_rgba(0,0,0,0.06)] transition-[opacity,translate,scale,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-2 scale-[0.97] opacity-0"
        }`}
      >
        {options.map((o, i) => {
          const isSel = i === selected;
          return (
            <li
              key={o.id}
              id={`${uid}-${i}`}
              role="option"
              aria-selected={isSel}
              onPointerEnter={() => setHi(i)}
              onClick={() => pick(i)}
              style={{ transitionDelay: open ? `${40 + i * 25}ms` : "0ms" }}
              className={`relative flex h-10 cursor-pointer items-center gap-2.5 whitespace-nowrap pl-3 pr-4 text-[14px] leading-none transition-[opacity,translate,background-color] duration-300 ease-out ${PLAYFAIR} ${
                open
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-1.5 opacity-0"
              } ${hi === i ? "bg-[#F4F4F4]" : ""} ${isSel ? "font-semibold text-black" : "text-black/70"}`}
            >
              <span
                className={`size-1.5 shrink-0 rounded-full bg-[#FB6D03] transition-transform duration-300 ${isSel ? "scale-100" : "scale-0"}`}
                aria-hidden="true"
              />
              {o.label}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- Section ---------- */
export default function ProductGrid() {
  const root = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const prevKey = useRef<string | null>(null);

  const [tab, setTab] = useState<TabId>("all");
  const [category, setCategory] = useState<CategoryId>("all");
  const [sort, setSort] = useState<SortId>("new");
  const [query, setQuery] = useState("");
  const [announce, setAnnounce] = useState(""); // screen reader এর জন্য বার্তা

  const handleAdd = (title: string) => {
    addToCart();
    setAnnounce(`${title} added to cart`);
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCTS.filter(
      (p) =>
        (tab === "all" || p.groups.includes(tab)) &&
        (category === "all" || p.category === category) &&
        (!q || p.title.toLowerCase().includes(q)),
    );
    if (sort === "low") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [tab, category, sort, query]);

  const visibleKey = visible.map((p) => p.id).join("|");

  // Navbar এর search থেকে আসা লেখা
  useEffect(() => {
    const onSearch = (e: Event) => {
      const q = (e as CustomEvent<{ query: string }>).detail.query;
      setTab("all");
      setCategory("all");
      setQuery(q);
    };
    window.addEventListener("product:search", onSearch);
    return () => window.removeEventListener("product:search", onSearch);
  }, []);

  const clearFilters = () => {
    setTab("all");
    setCategory("all");
    setSort("new");
    setQuery("");
  };

  // Scroll এ আসলে: header আর card গুলো নিচ থেকে উঠে আসে (transform + opacity)
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from("[data-head]", {
        opacity: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: header.current,
          start: "top 85%",
          once: true,
        },
      });

      const cards = gsap.utils.toArray<HTMLElement>(".product-card");
      gsap.set(cards, { opacity: 0, y: 40 });
      ScrollTrigger.batch(cards, {
        start: "top 92%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform",
          }),
      });
    },
    { scope: root },
  );

  // Filter বদলালে card গুলো হালকা fade-in হয়
  useGSAP(
    () => {
      if (prevKey.current === null || prevKey.current === visibleKey) {
        prevKey.current = visibleKey;
        return;
      }
      prevKey.current = visibleKey;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        gsap.utils.selector(grid.current)(".product-card"),
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.05,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform",
        },
      );
    },
    { dependencies: [visibleKey], scope: grid },
  );

  return (
    <section
      ref={root}
      id="products"
      aria-labelledby="products-title"
      className="bg-[#F8F8F8]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-10 px-4 py-16 sm:px-6 md:gap-[60px] md:py-20 lg:px-10 xl:px-20 xl:py-[100px]">
        {/* ===== Header ===== */}
        <header
          ref={header}
          className="flex w-full max-w-[728px] flex-col items-center gap-2"
        >
          <span
            data-head
            className={`inline-flex items-center gap-[6px] bg-black px-[10px] py-[6px] text-[14px] font-medium leading-none text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] ${PLAYFAIR}`}
          >
            <span className="size-[5px] bg-[#FB6D03]" aria-hidden="true" />
            New Arrival
          </span>

          <div className="flex w-full flex-col items-center gap-4 text-center">
            <h2
              id="products-title"
              data-head
              className={`max-w-[728px] text-[34px] font-medium leading-[1.1] text-black sm:text-[44px] md:text-[52px] lg:text-[60px] ${PLAYFAIR}`}
            >
              Discover Elevated Style For Every Moment.
            </h2>
            <p
              data-head
              className="max-w-[506px] text-base leading-[1.6] text-black/70"
            >
              Explore refined essentials and contemporary silhouettes designed
              for effortless everyday expression.
            </p>
          </div>
        </header>

        {/* ===== Filter bar ===== */}
        {/* Mobile এ app এর মতো: scroll করার সময় filter bar header এর নিচে আটকে থাকে */}
        <div className="relative z-20 flex w-full flex-col gap-3 max-md:sticky max-md:top-[60px] max-md:z-30 max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:border-b max-md:border-black/5 max-md:bg-[#F8F8F8]/95 max-md:px-4 max-md:py-3 max-md:backdrop-blur-md max-sm:gap-2.5 sm:max-md:-mx-6 sm:max-md:w-[calc(100%+3rem)] sm:max-md:px-6 xl:flex-row xl:items-center xl:gap-8">
          {/* Tabs: mobile এ আঙুল দিয়ে স্লাইড করা যায় */}
          <div
            role="group"
            aria-label="Product groups"
            className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 xl:flex-1 [&::-webkit-scrollbar]:hidden"
          >
            {VISIBLE_TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(t.id)}
                  className={`h-9 shrink-0 px-4 text-[14px] font-normal leading-none outline-offset-2 transition-transform duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black active:scale-95 ${PLAYFAIR} ${
                    active ? "bg-black text-white" : "bg-white text-black/70"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 md:grid-cols-[1fr_1fr_1.25fr] xl:flex xl:w-[591px] xl:flex-none">
            <SelectBox
              label="Filter by category"
              value={category}
              onChange={setCategory}
              options={CATEGORIES}
              className="xl:w-[174px]"
            />
            <SelectBox
              label="Sort products"
              value={sort}
              onChange={setSort}
              options={SORTS}
              className="xl:w-[174px]"
            />
            <label className="relative block h-9 bg-white xl:w-[219px]">
              <span className="sr-only">Search products</span>
              <input
                id="product-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className={`h-full w-full bg-transparent pl-3 pr-9 text-[14px] max-sm:text-[16px] leading-none text-black outline-offset-2 placeholder:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-black [&::-webkit-search-cancel-button]:appearance-none ${PLAYFAIR}`}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                <SearchIcon />
              </span>
            </label>
          </div>
        </div>

        {/* ===== Product grid ===== */}
        <div className="w-full">
          <p className="sr-only" aria-live="polite">
            {visible.length} products shown
          </p>
          <p className="sr-only" role="status">
            {announce}
          </p>

          <div
            ref={grid}
            className="grid w-full grid-cols-2 gap-x-3 gap-y-3 lg:grid-cols-3 lg:gap-y-5"
          >
            {visible.map((p) => (
              <article
                key={p.id}
                className="product-card group/card relative flex flex-col gap-3 bg-white p-3 sm:gap-[18px] sm:p-5"
              >
                {/* ছবির জায়গা: Figma অনুপাতে (সব মাপ % এ, তাই ছোট-বড় হয়) */}
                <div
                  className="relative w-full"
                  style={{ aspectRatio: `${AREA_W} / ${AREA_H}` }}
                >
                  <div
                    className="absolute transition-transform duration-500 ease-out group-hover/card:scale-[1.04]"
                    style={{
                      width: `${(p.img.w / AREA_W) * 100}%`,
                      height: `${(p.img.h / AREA_H) * 100}%`,
                      left: `${((AREA_W - p.img.w) / 2 / AREA_W) * 100}%`,
                      top: `${(p.img.top / AREA_H) * 100}%`,
                    }}
                  >
                    <Image
                      src={p.src}
                      alt={p.title}
                      fill
                      sizes="(min-width: 1024px) 420px, 50vw"
                      className="select-none object-contain"
                      draggable={false}
                    />
                  </div>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
                    <div className="flex items-center gap-2 text-[12px] leading-none">
                      <span className="bg-[#F8F8F8] px-[10px] py-[6px] text-[#121212]/70">
                        {p.tag}
                      </span>
                      <span
                        className="size-[5px] rounded-full bg-black max-sm:hidden"
                        aria-hidden="true"
                      />
                      <span className="text-[#121212] max-sm:hidden">
                        Men&apos;s wear
                      </span>
                    </div>

                    <div className="flex flex-col gap-2 sm:gap-3">
                      <h3
                        className={`text-base font-medium leading-[1.1] text-black sm:text-[20px] xl:text-[24px] ${PLAYFAIR}`}
                      >
                        {p.title}
                      </h3>
                      <p
                        className={`flex flex-wrap items-end gap-x-2 gap-y-1 leading-none sm:gap-x-4 ${PLAYFAIR}`}
                      >
                        <span className="text-[14px] text-black sm:text-[18px] xl:text-[20px]">
                          {usd(p.price)}
                        </span>
                        <s className="text-[12px] text-black/70 sm:text-[14px] xl:text-[16px]">
                          <span className="sr-only">Was </span>
                          {usd(p.was)}
                        </s>
                      </p>
                    </div>
                  </div>

                  {/* Cart বাটন: mobile এ ছবির কোণায়, sm+ এ Figma র মতো নিচে ডানে */}
                  <button
                    type="button"
                    onClick={() => handleAdd(p.title)}
                    aria-label={`Add ${p.title} to cart`}
                    className="relative grid size-[42px] shrink-0 place-items-center overflow-hidden bg-black shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] outline-offset-2 transition-transform duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-black active:scale-90 max-sm:absolute max-sm:right-2 max-sm:top-2 max-sm:size-9"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-[#FB6D03] opacity-0 shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)] transition-opacity duration-300 group-hover/card:opacity-100 group-focus-within/card:opacity-100"
                    />
                    <CartIcon />
                  </button>
                </div>
              </article>
            ))}

            {visible.length === 0 && (
              <div className="col-span-full flex flex-col items-center gap-4 bg-white px-6 py-16 text-center">
                <p className={`text-[20px] text-black ${PLAYFAIR}`}>
                  No products found here yet.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className={`h-9 bg-black px-4 text-[14px] leading-none text-white transition-transform duration-200 active:scale-95 ${PLAYFAIR}`}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
