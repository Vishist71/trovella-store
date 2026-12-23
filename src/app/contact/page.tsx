import type { Metadata } from "next";
import { Mail, MessageCircle, Clock, MapPin, Phone, Sparkles } from "lucide-react";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact TROVELLA Customer Concierge via email (care.trovella@gmail.com) or WhatsApp (+91 87072 38011), Mon–Sat 10 AM – 7 PM IST.",
};

export default function ContactPage() {
  return (
    <PolicyPageShell
      eyebrow="Customer Care & Concierge"
      title="Contact TROVELLA"
      subtitle="Need assistance with sizing, delivery tracking, cancellations, or returns? Our concierge team responds promptly during support hours."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD1] space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5A1228]">
            <Sparkles className="w-4 h-4 text-[#C5A059]" />
            <span>Brand &amp; Category</span>
          </div>
          <p className="font-serif text-lg font-bold text-[#1C1815]">TROVELLA</p>
          <p className="text-xs text-[#5A5149]">
            Anti-Tarnish 18K Gold-Plated &amp; 316L Stainless Steel Fashion
            Accessories
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD1] space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5A1228]">
            <Clock className="w-4 h-4 text-[#C5A059]" />
            <span>Support Hours</span>
          </div>
          <p className="font-serif text-lg font-bold text-[#1C1815]">
            Mon – Sat
          </p>
          <p className="text-xs text-[#5A5149]">10:00 AM – 7:00 PM IST</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD1] space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5A1228]">
            <Mail className="w-4 h-4 text-[#C5A059]" />
            <span>Customer Support Email</span>
          </div>
          <p className="font-semibold text-sm text-[#1C1815] break-all">
            care.trovella@gmail.com
          </p>
          <p className="text-xs text-[#5A5149]">
            For order help, returns, refunds &amp; grievance redressal
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD1] space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5A1228]">
            <Phone className="w-4 h-4 text-[#C5A059]" />
            <span>WhatsApp &amp; Phone</span>
          </div>
          <p className="font-semibold text-sm text-[#1C1815]">
            +91 87072 38011
          </p>
          <p className="text-xs text-[#5A5149] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
            <span>Location: India (Pan-India Shipping)</span>
          </p>
        </div>
      </div>

      {/* 1-Click Action Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row gap-3">
        <a
          href="https://wa.me/918707238011?text=Hi%20TROVELLA%2C%20I%20need%20help%20with%20my%20order"
          target="_blank"
          rel="noreferrer"
          className="flex-1 min-h-[48px] px-6 rounded-full bg-[#5A1228] hover:bg-[#430C1D] text-white text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 shadow-sm transition"
        >
          <MessageCircle className="w-4 h-4 text-[#25D366]" />
          <span>Chat on WhatsApp</span>
        </a>

        <a
          href="mailto:care.trovella@gmail.com"
          className="flex-1 min-h-[48px] px-6 rounded-full bg-[#FAF7F2] hover:bg-[#F3EDE2] text-[#1C1815] border border-[#D8CCB9] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition"
        >
          <Mail className="w-4 h-4 text-[#5A1228]" />
          <span>Email care.trovella@gmail.com</span>
        </a>
      </div>
    </PolicyPageShell>
  );
}
