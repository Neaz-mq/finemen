/* ---------------------------------------------------------------
   সব product এর তালিকা এক জায়গায়.
   ProductGrid (Shop section) আর Navbar এর search দুটোই এখান থেকে নেয়,
   তাই নতুন product শুধু এখানে যোগ করলেই দুই জায়গায় দেখাবে.
---------------------------------------------------------------- */

export const TABS = [
  { id: "all", label: "All" },
  { id: "men", label: "Men" },
  { id: "women", label: "Women" },
  { id: "footwear", label: "Footwear" },
  { id: "coats", label: "Coats" },
  { id: "baby", label: "Baby" },
] as const;

export const CATEGORIES = [
  { id: "all", label: "Category" },
  { id: "hoodies", label: "Hoodies" },
  { id: "pants", label: "Pants" },
  { id: "sneakers", label: "Sneakers" },
  { id: "knitwear", label: "Knitwear" },
  { id: "denim", label: "Denim" },
] as const;

export const SORTS = [
  { id: "new", label: "New Product" },
  { id: "low", label: "Price: Low to High" },
  { id: "high", label: "Price: High to Low" },
] as const;

export type TabId = (typeof TABS)[number]["id"];
export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type SortId = (typeof SORTS)[number]["id"];

export type Product = {
  id: string;
  title: string;
  tag: string; // ছোট ধূসর ট্যাগ ("Shop" / "New Season" / "Footwear")
  groups: Exclude<TabId, "all">[]; // কোন tab এ দেখাবে
  category: Exclude<CategoryId, "all">;
  price: number;
  was: number; // কাটা দাম
  src: string;
  // ছবির বক্স: Figma মাপ (card এর ছবির জায়গা 378.67 × 303 ধরে)
  img: { w: number; h: number; top: number };
};

// Figma র ছবির জায়গা (card এর ভেতরে, padding বাদে)
export const AREA_W = 378.67;
export const AREA_H = 303;

export const PRODUCTS: Product[] = [
  {
    id: "hoodie",
    title: "Brown Oversized Hoodie",
    tag: "Shop",
    groups: ["men"],
    category: "hoodies",
    price: 129,
    was: 169,
    src: "/images/products/hoodie-brown.png",
    img: { w: 251, h: 303, top: 0 },
  },
  {
    id: "trousers",
    title: "Ivory Wide-Leg Trousers",
    tag: "New Season",
    groups: ["men"],
    category: "pants",
    price: 119,
    was: 149,
    src: "/images/products/pants-cream.png",
    img: { w: 202, h: 303, top: 0 },
  },
  {
    id: "sneakers-tan",
    title: "Heritage Suede Sneakers",
    tag: "Footwear",
    groups: ["men", "footwear"],
    category: "sneakers",
    price: 149,
    was: 189,
    src: "/images/products/sneakers-tan.png",
    img: { w: 272, h: 186, top: 63 },
  },
  {
    id: "sneakers-black",
    title: "Essential Black Sneakers",
    tag: "Footwear",
    groups: ["men", "footwear"],
    category: "sneakers",
    price: 149,
    was: 189,
    src: "/images/products/sneakers-black.png",
    img: { w: 372, h: 186, top: 63 },
  },
  {
    id: "polo",
    title: "Contrast Collar Knit Polo",
    tag: "New Season",
    groups: ["men"],
    category: "knitwear",
    price: 129,
    was: 169,
    src: "/images/products/polo-contrast.png",
    img: { w: 288, h: 303, top: 0 },
  },
  {
    id: "jeans",
    title: "Washed Wide-Leg Jeans",
    tag: "New Season",
    groups: ["men"],
    category: "denim",
    price: 129,
    was: 169,
    src: "/images/products/jeans-washed.png",
    img: { w: 189, h: 303, top: 0 },
  },
];

// যে tab এ কোনো product নেই সেটা দেখাবে না (product যোগ করলে নিজে থেকেই আসবে)
export const VISIBLE_TABS = TABS.filter(
  (t) => t.id === "all" || PRODUCTS.some((p) => p.groups.includes(t.id)),
);

export const usd = (n: number) => `USD $${n.toFixed(2)}`;

/** খোঁজা: নাম, ট্যাগ বা category তে প্রতিটা শব্দ আছে কিনা (Navbar আর Shop দুই জায়গায় একই নিয়ম) */
export function matchesQuery(p: Product, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = `${p.title} ${p.tag} ${p.category}`.toLowerCase();
  return words.every((w) => hay.includes(w));
}
