"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { PRODUCTS, matchesQuery, usd } from "@/lib/products";

/* ---------------------------------------------------------------
   Navbar এর search (desktop, lg+): লেখার সাথে সাথে product দেখায়.
   - ফাঁকা অবস্থায় focus করলে জনপ্রিয় খোঁজার শব্দ দেখায়
   - লিখলে মিলে যাওয়া product (ছবি, নাম, দাম); মিলে যাওয়া অংশ গাঢ়
   - ↑ ↓ দিয়ে বাছাই, Enter এ খোলে, Esc এ বন্ধ
   - product বা "See all results" চাপলে Shop section এ সেই খোঁজা দেখায়
---------------------------------------------------------------- */

const MAX_RESULTS = 5;
const POPULAR = ["Hoodie", "Sneakers", "Jeans", "Knit Polo"];

type Props = {
  /** Shop section এ গিয়ে এই লেখা দিয়ে filter করা (Navbar এর openSearch) */
  onSearch: (query: string) => void;
};

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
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

// নামের ভেতরে খোঁজা অংশটুকু গাঢ় করে দেখানো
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

export default function NavSearch({ onSearch }: Props) {
  const uid = useId();
  const wrap = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1); // keyboard দিয়ে বাছাই করা সারি

  const q = query.trim();
  const all = useMemo(
    () => (q ? PRODUCTS.filter((p) => matchesQuery(p, q)) : []),
    [q],
  );
  const results = all.slice(0, MAX_RESULTS);
  const total = all.length;

  // বাছাই করা যায় এমন সারি: লেখা থাকলে product + "See all", না থাকলে জনপ্রিয় শব্দ
  const options: { key: string; run: () => void }[] = q
    ? [
        ...results.map((p) => ({ key: p.id, run: () => submit(p.title) })),
        { key: "all", run: () => submit(q) },
      ]
    : POPULAR.map((w) => ({ key: w, run: () => submit(w) }));

  // বাইরে ক্লিক করলে বন্ধ
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, [open]);

  function submit(text: string) {
    onSearch(text);
    setOpen(false);
    setHi(-1);
    setQuery("");
    input.current?.blur();
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setOpen(true);
        setHi((h) => Math.min(h + 1, options.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setHi((h) => Math.max(h - 1, -1));
        break;
      case "Enter":
        e.preventDefault();
        if (hi >= 0 && options[hi]) options[hi].run();
        else if (q) submit(q);
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          setOpen(false);
          setHi(-1);
        } else {
          setQuery("");
          input.current?.blur();
        }
        break;
    }
  };

  const optId = (i: number) => `${uid}-opt-${i}`;

  return (
    <form
      ref={wrap}
      role="search"
      onSubmit={(e) => e.preventDefault()}
      className="relative hidden lg:block"
    >
      <label
        className={`flex h-9 w-[138px] items-center gap-1.5 rounded-full bg-[#F8F8F8] py-2 pl-2 pr-3 transition-shadow duration-200 ${
          open ? "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.6)]" : ""
        }`}
      >
        <span className="text-black/70">
          <SearchIcon />
        </span>
        <input
          ref={input}
          type="search"
          name="q"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setHi(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          role="combobox"
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${uid}-list`}
          aria-activedescendant={hi >= 0 ? optId(hi) : undefined}
          autoComplete="off"
          placeholder="Search"
          className="w-full min-w-0 bg-transparent font-serif text-[12px] leading-none text-black outline-none placeholder:text-black/70 [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setHi(-1);
              input.current?.focus();
            }}
            className="-mr-1 grid size-5 shrink-0 place-items-center rounded-full text-black/50 transition-colors hover:bg-black/5 hover:text-black"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="m2 2 6 6M8 2 2 8" />
            </svg>
          </button>
        )}
      </label>

      {/* ফলাফলের panel: শুধু opacity + transform দিয়ে খোলে */}
      <div
        id={`${uid}-list`}
        role="listbox"
        aria-label="Search suggestions"
        className={`absolute right-0 top-full z-50 mt-3 w-[340px] origin-top-right overflow-hidden bg-white shadow-[0_24px_48px_-16px_rgba(0,0,0,0.28),0_0_0_1px_rgba(0,0,0,0.06)] transition-[opacity,translate,scale,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-2 scale-[0.98] opacity-0"
        }`}
      >
        {!q ? (
          <div className="p-4">
            <p className="mb-3 font-serif text-[12px] uppercase tracking-[0.14em] text-black/50">
              Popular searches
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((w, i) => (
                <button
                  key={w}
                  id={optId(i)}
                  role="option"
                  aria-selected={hi === i}
                  type="button"
                  onMouseEnter={() => setHi(i)}
                  onClick={() => submit(w)}
                  className={`h-8 px-3 font-serif text-[13px] leading-none text-black transition-colors ${
                    hi === i ? "bg-black text-white" : "bg-[#F4F4F4]"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {results.length > 0 ? (
              <ul className="py-1.5">
                {results.map((p, i) => (
                  <li
                    key={p.id}
                    id={optId(i)}
                    role="option"
                    aria-selected={hi === i}
                    onMouseEnter={() => setHi(i)}
                    onClick={() => submit(p.title)}
                    className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors ${
                      hi === i ? "bg-[#F4F4F4]" : ""
                    }`}
                  >
                    <span className="relative size-12 shrink-0 overflow-hidden bg-[#F8F8F8]">
                      <Image
                        src={p.src}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-contain p-1"
                      />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate font-serif text-[14px] leading-tight text-black/80">
                        <Highlight text={p.title} q={q} />
                      </span>
                      <span className="flex items-baseline gap-2 font-serif text-[12px] leading-none">
                        <span className="text-black">{usd(p.price)}</span>
                        <s className="text-black/50">{usd(p.was)}</s>
                      </span>
                    </span>
                    <span className="shrink-0 bg-[#F8F8F8] px-2 py-1 text-[10px] leading-none text-black/60">
                      {p.tag}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 pb-2 pt-4 font-serif text-[14px] text-black/70">
                No products found for “{q}”.
              </p>
            )}

            {/* সব ফলাফল: Shop section এ filter করে দেখায় */}
            <button
              id={optId(results.length)}
              role="option"
              aria-selected={hi === results.length}
              type="button"
              onMouseEnter={() => setHi(results.length)}
              onClick={() => submit(q)}
              className={`flex w-full items-center justify-between border-t border-black/5 px-4 py-3 font-serif text-[13px] leading-none text-black transition-colors ${
                hi === results.length ? "bg-[#F4F4F4]" : ""
              }`}
            >
              <span>
                See all results{total ? ` (${total})` : ""} for “{q}”
              </span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14.43 5.93 20.5 12l-6.07 6.07M3.5 12h16.83" />
              </svg>
            </button>
          </>
        )}
      </div>
    </form>
  );
}
