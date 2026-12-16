import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Preloader from "@/components/layout/Preloader";
import Navbar from "@/components/layout/Navbar";
import MobileTabBar from "@/components/layout/MobileTabBar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FINEMEN | Modern Fashion",
  description: "Discover bold style through modern fashion.",
  applicationName: "FineMen",
  // iPhone এ "Add to Home Screen" করলে browser ছাড়া app এর মতো খোলে
  appleWebApp: {
    capable: true,
    title: "FineMen",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

// Mobile: সঠিক চওড়া, notch/home bar এর জায়গা (safe-area), browser bar এর রং
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased" suppressHydrationWarning>
        <SmoothScroll>
          <Preloader />
          <Navbar />
          {children}
          <MobileTabBar />
        </SmoothScroll>
      </body>
    </html>
  );
}
