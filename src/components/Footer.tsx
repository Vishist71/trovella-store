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
  Award,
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
      <footer className="bg-[#161210] border-t border-[#2E2621] text-[#D8CFC4] mt-16 sm:mt-20">
        {/* Brand Promise Banner */}
        <div className="border-b border-white/10 bg-[#1F1916]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C69C53]/15 border border-[#C69C53]/30 flex items-center justify-center shrink-0">
                <Award className="w-4 h-4 text-[#C69C53]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#FAF7F2]">18K Gold Plated</p>
                <p className="text-[11px] text-[#A89E92]">316L Surgical Steel</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C69C53]/15 border border-[#C69C53]/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#C69C53]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#FAF7F2]">Razorpay Secured</p>
                <p className="text-[11px] text-[#A89E92]">256-Bit Encrypted</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C69C53]/15 border border-[#C69C53]/30 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 text-[#C69C53]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#FAF7F2]">24h Dispatch</p>
                <p className="text-[11px] text-[#A89E92]">Insured Pan-India</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C69C53]/15 border border-[#C69C53]/30 flex items-center justify-center shrink-0">
                <RefreshCw className="w-4 h-4 text-[#C69C53]" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#FAF7F2]">7-Day Exchange</p>
                <p className="text-[11px] text-[#A89E92]">Easy Door Pickup</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
            {/* Brand Column */}
            <div className="space-y-4">
              <Link
                href="/"
                className="font-serif text-2xl tracking-[0.26em] font-bold uppercase text-[#FAF7F2] inline-block"
              >
                TROVELLA<span className="text-[#C69C53]">.</span>
              </Link>
              <p className="text-xs text-[#B5ABA0] leading-relaxed max-w-xs">
                Everyday fine jewellery crafted in 316L hypoallergenic surgical
                stainless steel with thick 18K gold plating. Waterproof,
                anti-tarnish, and built for timeless everyday radiance.
              </p>
              <div className="inline-flex items-center gap-2 text-[11px] text-[#E7D6B7] font-semibold bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
                <Sparkles className="w-3.5 h-3.5 text-[#C69C53]" />
                <span>Designed in India • Shipping Worldwide</span>
              </div>
            </div>

            {/* Collections */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FAF7F2]">
                Collections
              </h4>
              <ul className="space-y-1 text-xs text-[#B5ABA0]">
                {["All", "Necklaces", "Rings", "Bracelets", "Earrings"].map(
                  (cat) => (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(cat)}
                        className="min-h-[44px] sm:min-h-[36px] inline-flex items-center hover:text-[#C69C53] transition cursor-pointer"
                      >
                        {cat === "All" ? "All Fine Jewels" : cat}
                      </button>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Customer Care & Policies */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FAF7F2]">
                Customer Care
              </h4>
              <ul className="space-y-1 text-xs text-[#B5ABA0]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("shipping")}
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center hover:text-[#C69C53] transition cursor-pointer"
                  >
                    Shipping & Delivery
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("returns")}
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center hover:text-[#C69C53] transition cursor-pointer"
                  >
                    7-Day Returns & Exchanges
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("privacy")}
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center hover:text-[#C69C53] transition cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy("terms")}
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center hover:text-[#C69C53] transition cursor-pointer"
                  >
                    Terms & Conditions
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FAF7F2]">
                Jewellery Concierge
              </h4>
              <ul className="space-y-2.5 text-xs text-[#B5ABA0]">
                <li>
                  <a
                    href="https://wa.me/918707238011?text=Hi%20TROVELLA%2C%20I%20need%20help%20with%20my%20order"
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-2.5 hover:text-[#C69C53] transition"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                    <span>+91 87072 38011 (WhatsApp)</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:care.trovella@gmail.com"
                    className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-2.5 hover:text-[#C69C53] transition"
                  >
                    <Mail className="w-4 h-4 text-[#C69C53] shrink-0" />
                    <span>care.trovella@gmail.com</span>
                  </a>
                </li>
                <li className="flex items-center gap-2.5 min-h-[32px]">
                  <MapPin className="w-4 h-4 text-[#C69C53] shrink-0" />
                  <span>India</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Strip */}
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#9A9085]">
            <p>© {new Date().getFullYear()} TROVELLA Fine Jewellery. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-5 text-[#B5ABA0]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C69C53]" /> 100% Secure
                Payments
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#C69C53]" /> Tracked Dispatch
              </span>
              <span className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#C69C53]" /> 7-Day Exchange
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Policy Modal */}
      {activePolicy && (
        <div
          onClick={() => setActivePolicy(null)}
          className="fixed inset-0 z-50 bg-[#1C1815]/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF7F2] text-[#1C1815] rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#E7DFD1] shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#E7DFD1] pb-4">
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#1C1815]">
                {POLICY_CONTENT[activePolicy].title}
              </h3>
              <button
                type="button"
                aria-label="Close policy dialog"
                onClick={() => setActivePolicy(null)}
                className="w-11 h-11 rounded-full hover:bg-[#F3EDE2] text-[#6B625A] hover:text-[#1C1815] flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-[#4A423B] leading-relaxed">
              {POLICY_CONTENT[activePolicy].body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="w-full min-h-[44px] py-3 rounded-xl bg-[#1C1815] hover:bg-[#6E1630] text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.18em] transition cursor-pointer"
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
