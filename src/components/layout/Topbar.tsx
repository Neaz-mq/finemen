const TEXT = "Black friday sale 50% off";

// লেখার সংখ্যা (বড় স্ক্রিনও ভরার জন্য) আর প্রতি লেখায় কত সেকেন্ড.
// SECONDS_PER_ITEM বাড়ালে ধীর, কমালে দ্রুত হবে
const ITEMS = 20;
const SECONDS_PER_ITEM = 4.2;

function Half({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      aria-hidden={hidden}
      className="flex shrink-0 items-center gap-[60px] pr-[60px]"
    >
      {Array.from({ length: ITEMS }).map((_, i) => (
        <span key={i} className="shrink-0 whitespace-nowrap">
          {TEXT}
        </span>
      ))}
    </div>
  );
}

export default function Topbar() {
  return (
    <div className="marquee flex h-[26px] items-center overflow-hidden bg-black font-serif text-[12px] font-normal leading-none text-white md:text-[13px]">
      <div
        className="marquee-track flex w-max"
        style={{ animationDuration: `${ITEMS * SECONDS_PER_ITEM}s` }}
      >
        <Half />
        <Half hidden />
      </div>
    </div>
  );
}
