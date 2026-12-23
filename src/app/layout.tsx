import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://trovella-store.vercel.app"),
  title: {
    default: "TROVELLA — Everyday Fine Jewellery",
    template: "%s | TROVELLA",
  },
  description:
    "Discover crafted everyday fine jewellery in 18K PVD gold and 316L surgical steel. Insured pan-India shipping, Cash on Delivery, and secure online payments.",
  keywords: [
    "TROVELLA",
    "everyday fine jewellery",
    "18K PVD gold jewellery",
    "anti-tarnish jewellery India",
    "waterproof fine jewellery",
    "316L surgical steel jewellery",
    "minimal gold necklaces rings bracelets",
  ],
  authors: [{ name: "TROVELLA" }],
  openGraph: {
    title: "TROVELLA — Everyday Fine Jewellery",
    description:
      "Crafted everyday fine jewellery • Pan-India shipping, Cash on Delivery & secure online payments.",
    url: "https://trovella-store.vercel.app",
    siteName: "TROVELLA",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TROVELLA — Everyday Fine Jewellery",
    description:
      "Crafted everyday fine jewellery • Pan-India shipping, Cash on Delivery & secure online payments.",
  },
};

const jewelryStoreJsonLd = {
  "@context": "https://schema.org",
  "@type": "JewelryStore",
  name: "TROVELLA",
  url: "https://trovella-store.vercel.app",
  description:
    "Crafted everyday fine jewellery in 18K PVD gold and 316L surgical steel with pan-India delivery, Cash on Delivery, and secure online payments.",
  email: "care.trovella@gmail.com",
  telephone: "+91-8707238011",
  areaServed: "India",
  priceRange: "₹₹",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased bg-[#FAF7F2] text-[#1C1815] selection:bg-[#6E1630] selection:text-[#FAF7F2]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jewelryStoreJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        {/* Razorpay Checkout SDK Script */}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
