import Image from "next/image";

/* ---------------------------------------------------------------
   Figma এর মাপে (px) আঁকা, 201px চওড়া কার্ড.
   স্ক্রিন অনুযায়ী ছোট-বড় করে HeroModels (transform: scale).
---------------------------------------------------------------- */

// Figma তে "Look" এর জায়গায় "Lock" আর "Add" এর জায়গায় "All" লেখা ছিল (বানান ভুল).
// আমি শুদ্ধ করে দিয়েছি। Client অন্য কিছু চাইলে এখানে বদলান।
const TEXT = {
  title: "In this look",
  count: "3 Pieces",
  summaryTitle: "Complete The Look",
  summarySub: "Bundle all 3 and save 10%",
  cta: "Add Full Look to Cart",
};

const ITEMS = [
  {
    id: "hoodie",
    name: "Brown Oversized Hoodie",
    price: "USD $129.00",
    was: "USD $169.00",
    src: "/images/hero/product-hoodie.png",
    img: { l: 2, t: 2, w: 42, h: 50 },
    gap: 4,
  },
  {
    id: "pants",
    name: "Cream Wide-leg Pants",
    price: "USD $99.00",
    was: "USD $169.00",
    src: "/images/hero/product-pants.png",
    img: { l: 0, t: 2, w: 45, h: 67 },
    gap: 5,
  },
  {
    id: "sneakers",
    name: "Brown Premium Sneakers",
    price: "USD $169.00",
    was: "USD $269.00",
    src: "/images/hero/product-sneakers.png",
    img: { l: 3, t: 9, w: 40, h: 28 },
    gap: 5,
  },
];

export default function LookCard() {
  return (
    <div className="relative flex w-[201px] flex-col gap-3 bg-[#F8F8F8] p-2">
      {/* কমলা hotspot (মাঝের মডেলের দিকে ইঙ্গিত করে) */}
      <span
        aria-hidden="true"
        className="absolute -left-[15px] top-[1px] h-[10px] w-[10px] rounded-full bg-[#FB6D03] ring-[1.5px] ring-white"
      >
        <span className="absolute inset-0 rounded-full bg-[#FB6D03] opacity-60 motion-safe:animate-ping" />
      </span>

      <div className="flex w-[185px] flex-col gap-2">
        {/* Header */}
        <div className="flex h-[11px] items-center justify-between">
          <span className="font-serif text-[8px] font-medium leading-[11px] text-black">
            {TEXT.title}
          </span>
          <span className="font-serif text-[7px] font-normal leading-[9px] text-black">
            {TEXT.count}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {/* Product rows */}
          <ul className="flex flex-col gap-1">
            {ITEMS.map((it) => (
              <li
                key={it.id}
                className="flex h-[54px] w-[185px] items-center gap-2 bg-white py-1 pl-1 pr-2"
              >
                {/* thumbnail 46×46 */}
                <div className="relative h-[46px] w-[46px] shrink-0 overflow-hidden bg-[#F8F8F8]">
                  <div
                    className="absolute"
                    style={{
                      left: it.img.l,
                      top: it.img.t,
                      width: it.img.w,
                      height: it.img.h,
                    }}
                  >
                    <Image
                      src={it.src}
                      alt={it.name}
                      fill
                      sizes="48px"
                      className="select-none object-contain"
                      draggable={false}
                    />
                  </div>
                </div>

                <div className="flex w-[119px] items-end justify-end gap-[11px]">
                  <div
                    className="flex w-[94px] flex-col"
                    style={{ gap: it.gap }}
                  >
                    {/* Shop • Man’s wear */}
                    <div className="flex h-2 items-center gap-[3px]">
                      <span className="flex h-2 w-4 items-center justify-center whitespace-nowrap rounded-full bg-[#F8F8F8] px-[3px] py-[2px] font-sans text-[4px] leading-none text-[#121212]/70">
                        Shop
                      </span>
                      <span className="h-[1.5px] w-[1.5px] rounded-full bg-black" />
                      <span className="whitespace-nowrap font-sans text-[4px] leading-none text-[#121212]">
                        Man’s wear
                      </span>
                    </div>

                    <div className="flex flex-col gap-[6px]">
                      <span className="whitespace-nowrap font-serif text-[8px] font-medium leading-none text-black">
                        {it.name}
                      </span>
                      <div className="flex items-end gap-1">
                        <span className="whitespace-nowrap font-serif text-[6px] font-normal leading-none text-black">
                          {it.price}
                        </span>
                        <span className="whitespace-nowrap font-serif text-[4px] font-normal leading-none text-black/70 line-through">
                          {it.was}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* + বাটন 14×14 */}
                  <button
                    type="button"
                    aria-label={`Add ${it.name}`}
                    className="flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full bg-[#FB6D03] transition-transform duration-200 hover:scale-110 active:scale-90"
                  >
                    <svg
                      width="8"
                      height="8"
                      viewBox="0 0 8 8"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="0.6"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M2 4h4M4 2v4" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* divider */}
          <div className="h-px w-[185px] bg-white" />

          {/* Summary */}
          <div className="flex h-5 w-[185px] items-end justify-between gap-5">
            <div className="flex w-[88px] flex-col gap-1">
              <span className="whitespace-nowrap font-serif text-[10px] font-medium leading-none text-black">
                {TEXT.summaryTitle}
              </span>
              <span className="whitespace-nowrap font-sans text-[6px] font-normal leading-none text-black/70">
                {TEXT.summarySub}
              </span>
            </div>
            <div className="flex items-end gap-1">
              <span className="whitespace-nowrap font-serif text-[5px] font-normal leading-none text-black/70 line-through">
                USD $569.00
              </span>
              <span className="whitespace-nowrap font-serif text-[8px] font-normal leading-none text-black">
                USD $469.00
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <button
        type="button"
        className="group flex h-7 w-[185px] items-center justify-between gap-2 bg-black py-1 pl-2 pr-1 shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)]"
      >
        <span className="whitespace-nowrap font-serif text-[8px] font-medium leading-[11px] text-white">
          {TEXT.cta}
        </span>
        <span className="flex h-5 w-5 items-center justify-center overflow-hidden bg-white">
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="#000"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-300 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
            aria-hidden="true"
          >
            <path d="M3 9 9 3M4 3h5v5" />
          </svg>
        </span>
      </button>
    </div>
  );
}
