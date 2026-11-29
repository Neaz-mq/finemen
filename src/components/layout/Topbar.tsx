const TEXT = "Black friday sale 50% off";

function Group({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      aria-hidden={hidden}
      className="marquee-group flex min-w-full shrink-0 items-center gap-[60px] pr-[60px]"
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex shrink-0 items-center gap-[60px]">
          <span className="whitespace-nowrap">{TEXT}</span>
          <span className="whitespace-pre text-white/60">- - - - - - -</span>
        </div>
      ))}
    </div>
  );
}

export default function Topbar() {
  return (
    <div className="marquee flex h-[26px] items-center overflow-hidden bg-black font-serif text-[10px] font-normal leading-none text-white sm:text-[11px]">
      <Group />
      <Group hidden />
    </div>
  );
}
