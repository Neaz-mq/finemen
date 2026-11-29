type LogoProps = {
  tone?: "red" | "white";
  className?: string;
};

/**
 * FineMen logo (পুরোটা SVG, মাপ রেফারেন্স থেকে নেওয়া).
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
      {/* F আইকন: দুই টুকরো, মাঝে পাতলা gap.
          Bar এর ডান মাথা x = 112.5 */}
      <svg
        className="logo-mark block h-[1em] w-[1.13em] shrink-0 fill-current"
        viewBox="0 0 113 100"
        aria-hidden="true"
      >
        {/* উপরের টুকরো: tick + ঢালু bar */}
        <polygon points="37.3,9.2 59,1 59,22.9 112.5,0 112.5,24.9 8.7,67.7 0,48.3 37.3,32.1" />
        {/* নিচের টুকরো: stem + ডান arm */}
        <polygon points="37.3,61.5 82.1,44 82.1,63.9 59,73.4 59,100 37.3,100" />
      </svg>

      {/* "ine": i এর ডান কিনারা (x = 112.5) ঠিক bar এর ডান মাথার সাথে এক লাইনে.
          i এর stem x = 95 থেকে 112.5, dot এর কেন্দ্র stem এর ঠিক মাঝে */}
      <span className="-ml-[0.2em] inline-block shrink-0 overflow-hidden">
        <svg
          className="logo-ine block h-[0.72em] w-[1.43em] fill-current"
          viewBox="93 28 143 72"
          aria-hidden="true"
        >
          {/* i */}
          <circle cx="103.75" cy="45" r="10" />
          <rect x="95" y="59" width="17.5" height="41" />
          {/* n e */}
          <text
            x="117"
            y="100"
            fontSize="95"
            fontWeight="900"
            textLength="118"
            lengthAdjust="spacingAndGlyphs"
          >
            ne
          </text>
        </svg>
      </span>

      {/* MEN বক্স: বাম কাটা "e" র সাথে concentric, মাঝে সমান gap */}
      <svg
        className="logo-men -ml-[0.313em] block h-[0.54em] w-[1.3em] shrink-0 fill-current"
        viewBox="0 0 130 54"
        aria-hidden="true"
      >
        <path d="M21.1 0H130V54H21.1A34.3 34.3 0 0 0 21.1 0Z" />
        <text
          className={`logo-men-text ${menText}`}
          x="46"
          y="38"
          fontSize="31"
          fontWeight="800"
          textLength="72"
          lengthAdjust="spacingAndGlyphs"
        >
          MEN
        </text>
      </svg>
    </span>
  );
}
