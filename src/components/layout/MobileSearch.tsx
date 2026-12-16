"use client";

import {
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
} from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { PRODUCTS, matchesQuery, usd } from "@/lib/products";

/* ---------------------------------------------------------------
   Mobile / tablet (< 1024px) এর search: app এর মতো উপর থেকে আসা পুরো পাতা.
   - Navbar এর search আইকন চাপলে খোলে, keyboard সাথে সাথে আসে
   - লেখার সাথে সাথে product দেখায় (ছবি, নাম, দাম)
   - product বা keyboard এর "Search" চাপলে Shop section এ ফলাফল দেখায়
   - "Cancel" বা Esc এ বন্ধ; খোলা থাকলে পেছনের পেজ scroll হয় না
---------------------------------------------------------------- */

const POPULAR = ["Hoodie", "Sneakers", "Jeans", "Knit Polo", "Footwear"];

export type MobileSearchHandle = { open: () => void };

type Props = {
  ref?: Ref<MobileSearchHandle>;
  /** Shop section এ গিয়ে এই লেখা দিয়ে filter করা (Navbar এর openSearch) */
  onSearch: (query: string) => void;
};

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-black">
        {text.slice(i, i + q.length)}
      </mark>
      {text.slice(i + q.length)}
    </>
  );
}

export default function MobileSearch({ ref, onSearch }: Props) {
  const lenis = useLenis();
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const q = query.trim();
  const results = useMemo(
    () => (q ? PRODUCTS.filter((p) => matchesQuery(p, q)) : []),
    [q],
  );

  // Navbar থেকে খোলা হয়. focus টা ক্লিকের মধ্যেই দিতে হয়, নাহলে iPhone এ keyboard আসে না
  useImperativeHandle(ref, () => ({
    open: () => {
      if (panel.current) panel.current.inert = false;
      input.current?.focus({ preventScroll: true });
      setOpen(true);
    },
  }));

  const close = () => {
    setOpen(false);
    input.current?.blur();
  };

  const submit = (text: string) => {
    close();
    setQuery("");
    // আগে পেছনের পেজের scroll চালু করি, তারপর Shop এ যাই (নাহলে scroll আটকে থাকে)
    document.documentElement.classList.remove("menu-locked");
    lenis?.start();
    onSearch(text);
  };

  // খোলা থাকলে পেছনের পেজ থামানো; Esc এ বন্ধ; বড় স্ক্রিনে গেলে বন্ধ
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.classList.add("menu-locked");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      lenis?.start();
      document.documentElement.classList.remove("menu-locked");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, lenis]);

  return (
    <div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
      inert={!open}
      className={`fixed inset-0 z-[70] flex flex-col bg-white transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
        open
          ? "translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-4 opacity-0"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      {/* উপরের সারি: search box + Cancel */}
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (q) submit(q);
        }}
        className="flex items-center gap-3 border-b border-black/10 px-4 py-3"
      >
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#F4F4F4] pl-3 pr-1.5">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
            className="shrink-0 text-black/60"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m22 22-2-2" />
          </svg>
          <input
            ref={input}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            aria-label="Search products"
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-full min-w-0 flex-1 bg-transparent font-serif text-[16px] leading-none text-black outline-none placeholder:text-black/50 [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
              className="grid size-8 shrink-0 place-items-center rounded-full bg-black/10 text-black/70 active:scale-90"
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="m2 2 6 6M8 2 2 8" />
              </svg>
            </button>
          )}
        </label>
        <button
          type="button"
          onClick={close}
          className="shrink-0 font-serif text-[15px] text-black active:opacity-60"
        >
          Cancel
        </button>
      </form>

      {/* ফলাফল */}
      <div
        className="flex-1 overflow-y-auto overscroll-contain"
        data-lenis-prevent
      >
        {!q ? (
          <div className="px-4 py-5">
            <p className="mb-3 font-serif text-[12px] uppercase tracking-[0.14em] text-black/50">
              Popular searches
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => submit(w)}
                  className="h-9 bg-[#F4F4F4] px-4 font-serif text-[14px] leading-none text-black active:scale-95"
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        ) : results.length ? (
          <>
            <p className="px-4 pb-1 pt-4 font-serif text-[12px] uppercase tracking-[0.14em] text-black/50">
              {results.length} {results.length === 1 ? "product" : "products"}
            </p>
            <ul>
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => submit(p.title)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left active:bg-[#F4F4F4]"
                  >
                    <span className="relative size-16 shrink-0 overflow-hidden bg-[#F8F8F8]">
                      <Image
                        src={p.src}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-contain p-1.5"
                      />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span className="truncate font-serif text-[15px] leading-tight text-black/80">
                        <Highlight text={p.title} q={q} />
                      </span>
                      <span className="flex items-baseline gap-2 font-serif text-[13px] leading-none">
                        <span className="text-black">{usd(p.price)}</span>
                        <s className="text-black/50">{usd(p.was)}</s>
                      </span>
                    </span>
                    <span className="shrink-0 bg-[#F8F8F8] px-2 py-1 text-[11px] leading-none text-black/60">
                      {p.tag}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => submit(q)}
              className="mx-4 my-4 flex h-12 w-[calc(100%-2rem)] items-center justify-center bg-black font-serif text-[14px] text-white active:scale-[0.98]"
            >
              Show all in Shop
            </button>
          </>
        ) : (
          <div className="px-4 py-10 text-center">
            <p className="font-serif text-[18px] text-black">
              No products found
            </p>
            <p className="mt-2 text-[14px] text-black/60">
              Try another word, like “hoodie” or “sneakers”.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
