import type { MetadataRoute } from "next";

// Android/Chrome এ "Install app" / "Add to Home screen" এর তথ্য.
// Home screen থেকে খুললে browser এর bar ছাড়া পুরো স্ক্রিনে app এর মতো চলে
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FINEMEN | Modern Fashion",
    short_name: "FineMen",
    description: "Discover bold style through modern fashion.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
