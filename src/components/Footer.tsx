"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Truck,
  RefreshCw,
  MessageCircle,
  Mail,
  MapPin,
  X,
  Sparkles,
} from "lucide-react";

interface FooterProps {
  onSelectCategory?: (category: string) => void;
}

type PolicyKey = "shipping" | "returns" | "privacy" | "terms" | null;

const POLICY_CONTENT: Record<
  Exclude<PolicyKey, null>,
  { title: string; body: string[] }
> = {
  shipping: {
    title: "Shipping & Delivery Policy",
    body: [
      "All TROVELLA orders are dispatched within 24–48 business hours from our studio in India.",
      "Domestic (India): Standard delivery takes 3–6 business days via BlueDart / Delhivery with live AWB tracking.",
      "International Orders: Express tracked shipping takes 7–12 business days. Customs duties, if applicable, are borne by the buyer.",
      "You will receive your AWB tracking number directly inside 'My Orders' and via WhatsApp.",
    ],
  },
  returns: {
    title: "7-Day Exchange & Return Policy",
    body: [
      "We offer a hassle-free 7-day exchange or return window from the date of delivery for unused pieces in their original TROVELLA box.",
      "To initiate a return or exchange, open your Profile → My Orders → click 'Return Order', or message us on WhatsApp.",
      "For damaged or incorrect items received, please share a short unboxing video within 48 hours of delivery for an instant free replacement.",
      "Prepaid refunds are processed back to the original payment method within 5–7 business days after quality check.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    body: [
      "TROVELLA respects your privacy. We collect only the information required to process and deliver your orders (name, phone, shipping address).",
      "All online payments are securely processed via Razorpay with 256-bit SSL encryption. We never store your card or UPI credentials.",
      "We do not sell or rent your personal data to third parties.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    body: [
      "All jewellery pieces are crafted in 316L hypoallergenic stainless steel with 18K gold plating and anti-tarnish coating.",
      "Prices and promotional coupon codes are subject to change without prior notice.",
      "By placing an order on TROVELLA, you agree to our shipping, exchange, and cancellation guidelines.",
    ],
  },
};

export default function Footer({ onSelectCategory }: FooterProps) {
  const [activePolicy, setActivePolicy] = useState<PolicyKey>(null);

  const handleCategoryClick = (cat: string) => {
    if (onSelectCategory) {
      onSelectCategory(cat);
      const el = document.getElementById("catalog-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <footer className="bg-[#050507] border-t border-white/10 text-gray-300 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="space-y-4">
              <Link
                href="/"
                className="font-serif text-2xl tracking-[0.3em] font-extrabold uppercase text-white inline-block"
              >
                TROVELLA<span className="text-[#C5A880]">.</span>
              </Link>
              <p className="text-xs text-gray-400 leading-relaxed max-w-xs">
                Everyday fine jewellery crafted in 316L surgical stainless steel
                with 18K gold plating. 100% waterproof, hypoallergenic, and
                built for timeless shine.
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[#C5A880] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Designed in India • Shipping Worldwide</span>
              </div>
            </div>

            {/* Collections */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
                Collections
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-400">
                {["All", "Necklaces", "Rings", "Bracelets", "Earrings"].map(
                  (cat) => (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(cat)}
                        className="hover:text-[#C5A880] transition cursor-pointer"
                      >
                        {cat === "All" ? "All Jewels" : cat}
                      </button>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Customer Care & Policies */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
                Customer Care
              </h4>
              <ul className="space-y-2.5 text-xs text-gray-400">
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("shipping")}
                    className="hover:text-[#C5A880] transition cursor-pointer"
                  >
                    Shipping & Delivery
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("returns")}
                    className="hover:text-[#C5A880] transition cursor-pointer"
                  >
                    7-Day Returns & Exchanges
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("privacy")}
                    className="hover:text-[#C5A880] transition cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("terms")}
                    className="hover:text-[#C5A880] transition cursor-pointer"
                  >
                    Terms & Conditions
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
                Concierge
              </h4>
              <ul className="space-y-3 text-xs text-gray-400">
                <li>
                  <a
                    href="https://wa.me/918707238011"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 hover:text-[#C5A880] transition"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                    <span>+91 87072 38011 (WhatsApp)</span>
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C5A880] shrink-0" />
                  <span>support@trovella.in</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                  <span>TROVELLA Fine Studio, India</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
            <p>© {new Date().getFullYear()} TROVELLA. All rights reserved.</p>
            <div className="flex items-center gap-5 text-gray-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C5A880]" /> 100% Secure
                Payments
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#C5A880]" /> Tracked Dispatch
              </span>
              <span className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#C5A880]" /> 7-Day Exchange
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Policy Modal */}
      {activePolicy && (
        <div
          onClick={() => setActivePolicy(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121218] text-white rounded-[2rem] max-w-lg w-full p-6 sm:p-8 border border-white/15 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-white">
                {POLICY_CONTENT[activePolicy].title}
              </h3>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-gray-300 leading-relaxed">
              {POLICY_CONTENT[activePolicy].body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
