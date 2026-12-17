"use client";

import { useSyncExternalStore } from "react";
import HeroModels from "./HeroModels";
import HeroContent from "./HeroContent";
import MobileHero from "./MobileHero";

/* ---------------------------------------------------------------
   স্ক্রিন অনুযায়ী Hero:
   - 768px এর নিচে (mobile): MobileHero (story ধাঁচের, app এর মতো)
   - 768px ও উপরে (tablet/desktop): HeroModels + HeroContent (আগের মতো)
   Server এ দুটোই আসে (CSS দিয়ে একটা লুকানো, SEO আর JS ছাড়াও চলে).
   Browser এ চালু হওয়ার পর যেটা দরকার নেই সেটা সরিয়ে দেওয়া হয়,
   তাই ফোনে desktop এর animation পেছনে চলে না.
---------------------------------------------------------------- */

const QUERY = "(min-width: 768px)";

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export default function HeroSwitch() {
  // null = server (এখনো জানা নেই)
  const desktop = useSyncExternalStore<boolean | null>(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => null,
  );

  return (
    <>
      <div className="md:hidden">{desktop !== true && <MobileHero />}</div>
      <div className="max-md:hidden">
        {desktop !== false && (
          <>
            <HeroModels />
            <HeroContent />
          </>
        )}
      </div>
    </>
  );
}
