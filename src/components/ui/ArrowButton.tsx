import type { ReactNode } from "react";

/**
 * CTA button with a "roll" hover:
 *  - label rolls up and a copy rolls in from below
 *  - arrow flies out to the top-right, a new one enters from the bottom-left
 * Pure CSS, transform only (GPU), no JS. Disabled for reduced-motion users.
 *
 * - pass `href` -> renders a link, otherwise a <button type="button|submit">
 * - variant "dark" (black button, white arrow box) | "light" (white button, black arrow box)
 */

const PLAYFAIR = "font-[family-name:var(--font-playfair)]";
const EASE = "ease-[cubic-bezier(0.76,0,0.24,1)]";

function Arrow({ className, stroke }: { className: string; stroke: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`col-start-1 row-start-1 -rotate-45 ${className}`}
    >
      <path d="M14.43 5.93 20.5 12l-6.07 6.07M3.5 12h16.83" />
    </svg>
  );
}

type Props = {
  children: ReactNode;
  /** size classes (height / width) from the parent */
  className?: string;
  /** size classes of the arrow box */
  iconBox?: string;
  variant?: "dark" | "light";
  href?: string;
  type?: "button" | "submit";
  onClick?: () => void;
};

export default function ArrowButton({
  children,
  className = "",
  iconBox = "size-10 md:size-[34px]",
  variant = "dark",
  href,
  type = "button",
  onClick,
}: Props) {
  const light = variant === "light";
  const base = light
    ? "bg-white text-black"
    : "bg-black text-white shadow-[inset_3px_3px_10px_rgba(255,255,255,0.2)]";
  const box = light ? "bg-black" : "bg-white";
  const stroke = light ? "#fff" : "#000";

  const cls = `group flex cursor-pointer items-center justify-between gap-2 pl-4 pr-1 text-[14px] font-medium leading-[19px] transition-transform duration-200 active:scale-[0.98] ${base} ${PLAYFAIR} ${className}`;

  const inner = (
    <>
      {/* label roll */}
      <span className="block h-[19px] overflow-y-clip">
        <span
          className={`flex flex-col transition-transform duration-500 ${EASE} will-change-transform motion-safe:group-hover:-translate-y-1/2 motion-safe:group-focus-visible:-translate-y-1/2`}
        >
          <span className="block h-[19px] whitespace-nowrap">{children}</span>
          <span aria-hidden="true" className="block h-[19px] whitespace-nowrap">
            {children}
          </span>
        </span>
      </span>

      {/* arrow swap */}
      <span
        className={`grid shrink-0 place-items-center overflow-hidden ${box} ${iconBox}`}
      >
        <Arrow
          stroke={stroke}
          className={`transition-transform duration-500 ${EASE} will-change-transform motion-safe:group-hover:-translate-y-7 motion-safe:group-hover:translate-x-7 motion-safe:group-focus-visible:-translate-y-7 motion-safe:group-focus-visible:translate-x-7`}
        />
        <Arrow
          stroke={stroke}
          className={`-translate-x-7 translate-y-7 transition-transform delay-75 duration-500 ${EASE} will-change-transform motion-reduce:hidden motion-safe:group-hover:translate-x-0 motion-safe:group-hover:translate-y-0 motion-safe:group-focus-visible:translate-x-0 motion-safe:group-focus-visible:translate-y-0`}
        />
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}
