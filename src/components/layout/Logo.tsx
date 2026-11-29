type LogoProps = {
  tone?: "red" | "white";
  className?: string;
};

/**
 * FineMen logo (পুরোটা SVG).
 * সব মাপ `em` এ, তাই parent এর font-size বদলালেই logo ছোট-বড় হয়।
 * যেমন: <Logo className="text-4xl" />
 */
export default function Logo({ tone = "red", className = "" }: LogoProps) {
  const color = tone === "red" ? "text-fine" : "text-white";
  const menText = tone === "red" ? "fill-white" : "fill-fine";

  return (
    <span
      role="img"
      aria-label="FineMen"
      className={`inline-flex select-none items-end font-sans leading-none ${color} ${className}`}
    >
      {/* F আইকন: দুই টুকরো, মাঝে পাতলা gap (রেফারেন্স থেকে মাপা) */}
      <svg
        className="logo-mark block h-[1em] w-[1.13em] shrink-0 fill-current"
        viewBox="0 0 113 100"
        aria-hidden="true"
      >
        {/* উপরের টুকরো: tick + ঢালু bar */}
        <polygon points="37.3,9.2 59,1 59,22.9 112.7,0 112.2,24.9 8.7,67.7 0,48.3 37.3,32.1" />
        {/* নিচের টুকরো: stem + ডান arm ("r" আকৃতি) */}
        <polygon points="37.3,61.5 82.1,44 82.1,63.9 59,73.4 59,100 37.3,100" />
      </svg>

      {/* "ine": F এর arm এর ঠিক ডানে, নিচ থেকে উঠে আসার mask এর ভেতরে.
          উপরে বাড়তি জায়গা রাখা আছে, যাতে i এর dot না কাটে */}
      <span className="-ml-[0.305em] inline-block shrink-0 overflow-hidden">
        <svg
          className="logo-ine block h-[0.7em] w-[1.3em] fill-current"
          viewBox="0 -8 130 70"
          aria-hidden="true"
        >
          <text
            x="0"
            y="62"
            fontSize="82"
            fontWeight="900"
            textLength="127"
            lengthAdjust="spacingAndGlyphs"
          >
            ine
          </text>
        </svg>
      </span>

      {/* MEN বক্স: বাম কাটা "e" র সাথে concentric, মাঝে সমান gap */}
      <svg
        className="logo-men -ml-[0.284em] block h-[0.45em] w-[1.1em] shrink-0 fill-current"
        viewBox="0 0 110 45"
        aria-hidden="true"
      >
        <path d="M19.9 0H110V45H19.9A30 30 0 0 0 19.9 0Z" />
        <text
          className={`logo-men-text ${menText}`}
          x="40"
          y="32"
          fontSize="26"
          fontWeight="800"
          textLength="60"
          lengthAdjust="spacingAndGlyphs"
        >
          MEN
        </text>
      </svg>
    </span>
  );
}
