const TEXT = "Black friday sale 50% off";

function Group({ hidden = false }: { hidden?: boolean }) {
  return (
    <div
      aria-hidden={hidden}
      className="marquee-group flex shrink-0 items-center gap-[60px] pr-[60px]"
    >
      {Array.from({ length: 20 }).map((_, i) => (
        <span key={i} className="shrink-0 whitespace-nowrap">
          {TEXT}
        </span>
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
