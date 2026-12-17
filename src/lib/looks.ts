/* ---------------------------------------------------------------
   Hero র ৫টা "look". HeroContent এর slider এর ক্রমের সাথে মেলানো:
   slide 1 = মাঝের মডেল, তারপর একে একে ডানের → একদম ডানের →
   একদম বাঁয়ের → বাঁয়ের মডেল (মডেলরা বাঁ দিকে সরে সরে মাঝে আসে).

   src না থাকলে কার্ডে হ্যাঙ্গার আইকন দেখায়.
   যে ছবিগুলো এখনও আসেনি সেগুলোর src comment করা আছে (তাই 404 হয় না):
   jacket-olive, sweater-rust, pants-grey, tee-white, sneakers-white.
   ছবি public/images/products/ এ PNG হিসেবে রেখে ওই লাইনের comment খুলে দিন
---------------------------------------------------------------- */

export type LookItem = {
  id: string;
  name: string;
  price: string;
  was: string;
  src?: string;
  // ছবির বক্স (46×46 এর ভেতরে, Figma মাপ). না থাকলে pad দিয়ে ভরাট
  box?: { l: number; t: number; w: number; h: number };
  pad?: number;
  gap?: number; // লেখার উপর-নিচ ফাঁক
};

export type Look = {
  id: string;
  label: string; // slider এর নাম
  items: LookItem[];
  bundle: { was: string; price: string };
};

export const LOOKS: Look[] = [
  {
    id: "city-edit",
    label: "The City Edit",
    items: [
      {
        id: "sweater",
        // মডেল বোনা sweater পরেছে (hoodie নয়)
        name: "Brown Knit Sweater",
        price: "USD $129.00",
        was: "USD $169.00",
        src: "/images/hero/product-hoodie.png",
        gap: 4,
        box: { l: 2, t: 2, w: 42, h: 50 },
      },
      {
        id: "pants",
        name: "Cream Wide-leg Pants",
        price: "USD $99.00",
        was: "USD $169.00",
        src: "/images/hero/product-pants.png",
        gap: 5,
      },
      {
        id: "sneakers",
        name: "Brown Premium Sneakers",
        price: "USD $169.00",
        was: "USD $269.00",
        src: "/images/hero/product-sneakers.png",
        gap: 5,
        box: { l: 3, t: 9, w: 40, h: 28 },
      },
    ],
    bundle: { was: "USD $397.00", price: "USD $357.30" },
  },
  {
    id: "street-layers",
    label: "Street Layers",
    items: [
      {
        id: "jacket",
        name: "Olive Utility Jacket",
        price: "USD $189.00",
        was: "USD $259.00",
        // src: "/images/products/jacket-olive.png", // ছবি এলে comment খুলে দিন
        pad: 3,
      },
      {
        id: "pants",
        name: "Cream Relaxed Pants",
        price: "USD $119.00",
        was: "USD $159.00",
        src: "/images/products/pants-cream.png",
        pad: 3,
      },
      {
        id: "sneakers",
        name: "White Low-top Sneakers",
        price: "USD $129.00",
        was: "USD $169.00",
        // src: "/images/products/sneakers-white.png", // ছবি এলে comment খুলে দিন
        pad: 3,
      },
    ],
    bundle: { was: "USD $437.00", price: "USD $393.30" },
  },
  {
    id: "soft-tailoring",
    label: "Soft Tailoring",
    items: [
      {
        id: "sweater",
        name: "Rust Crew Sweater",
        price: "USD $99.00",
        was: "USD $139.00",
        // src: "/images/products/sweater-rust.png", // ছবি এলে comment খুলে দিন
        pad: 3,
      },
      {
        id: "pants",
        name: "Washed Grey Relaxed Pants",
        price: "USD $89.00",
        was: "USD $129.00",
        // src: "/images/products/pants-grey.png", // ছবি এলে comment খুলে দিন
        pad: 3,
      },
      {
        id: "sneakers",
        name: "Black Street Sneakers",
        price: "USD $149.00",
        was: "USD $199.00",
        src: "/images/products/sneakers-black.png",
        pad: 3,
      },
    ],
    bundle: { was: "USD $337.00", price: "USD $303.30" },
  },
  {
    id: "weekend-edit",
    label: "Weekend Edit",
    items: [
      {
        id: "tee",
        name: "Essential White Tee",
        price: "USD $39.00",
        was: "USD $55.00",
        // src: "/images/products/tee-white.png", // ছবি এলে comment খুলে দিন
        pad: 3,
      },
      {
        id: "jeans",
        name: "Washed Wide-leg Jeans",
        price: "USD $109.00",
        was: "USD $149.00",
        src: "/images/products/jeans-washed.png",
        pad: 3,
      },
      {
        id: "sneakers",
        name: "White Low-top Sneakers",
        price: "USD $129.00",
        was: "USD $169.00",
        // src: "/images/products/sneakers-white.png", // ছবি এলে comment খুলে দিন
        pad: 3,
      },
    ],
    bundle: { was: "USD $277.00", price: "USD $249.30" },
  },
  {
    id: "night-runway",
    label: "Night Runway",
    items: [
      {
        id: "polo",
        name: "Contrast Knit Polo",
        price: "USD $119.00",
        was: "USD $159.00",
        src: "/images/products/polo-contrast.png",
        pad: 3,
      },
      {
        id: "jeans",
        name: "Washed Wide-leg Jeans",
        price: "USD $109.00",
        was: "USD $149.00",
        src: "/images/products/jeans-washed.png",
        pad: 3,
      },
      {
        id: "sneakers",
        name: "Black Street Sneakers",
        price: "USD $149.00",
        was: "USD $199.00",
        src: "/images/products/sneakers-black.png",
        pad: 3,
      },
    ],
    bundle: { was: "USD $377.00", price: "USD $339.30" },
  },
];
