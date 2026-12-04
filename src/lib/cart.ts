"use client";

import { useSyncExternalStore } from "react";

/* ছোট cart store (কোনো বাড়তি library ছাড়া)।
   এখন শুধু মোট সংখ্যা রাখে। Page refresh করলে 0 থেকে শুরু হয়। */

type Listener = () => void;

let count = 0;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** cart এ qty টা product যোগ করে (default 1) */
export function addToCart(qty = 1) {
  count += qty;
  emit();
}

/** যেকোনো component এ মোট সংখ্যা পেতে: const count = useCartCount(); */
export function useCartCount() {
  return useSyncExternalStore(
    subscribe,
    () => count,
    () => 0, // server এ সবসময় 0, তাই hydration mismatch হয় না
  );
}
