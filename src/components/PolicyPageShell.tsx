import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import Footer from "@/components/Footer";

interface PolicyPageShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export default function PolicyPageShell({
  eyebrow,
  title,
  subtitle,
  lastUpdated = "December 2026",
  children,
}: PolicyPageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1815] overflow-x-hidden">
      {/* Top Luxury Bar with Back to Store */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7DFD1]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="min-h-[44px] px-3.5 -ml-2 rounded-full inline-flex items-center text-xs sm:text-sm font-bold text-[#5A1228] hover:bg-[#F3EDE2] transition"
          >
            ← Back to Store
          </Link>

          <Link
            href="/"
            className="font-serif text-lg sm:text-xl tracking-[0.24em] font-bold uppercase text-[#1C1815]"
          >
            TROVELLA<span className="text-[#5A1228]">.</span>
          </Link>

          <Link
            href="/contact"
            className="hidden sm:inline-flex min-h-[44px] px-4 rounded-full border border-[#E2D6C3] bg-white hover:bg-[#F3EDE2] text-xs font-bold text-[#1C1815] items-center transition"
          >
            Help &amp; Support
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Hero Header */}
        <section className="rounded-3xl bg-gradient-to-br from-[#5A1228] via-[#460E1F] to-[#231410] text-[#FAF7F2] p-6 sm:p-10 border border-[#C5A059]/40 shadow-lg space-y-3">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.26em] text-[#C5A059]">
            <ShieldCheck className="w-4 h-4" />
            <span>{eyebrow}</span>
          </span>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold leading-tight text-[#FAF7F2]">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-[#E8DFD3] leading-relaxed max-w-2xl">
            {subtitle}
          </p>
          <p className="text-[11px] font-semibold text-[#C5A059] pt-1">
            Last Updated: {lastUpdated} • Fashion &amp; Lifestyle / Anti-Tarnish
            Fashion Accessories
          </p>
        </section>

        {/* Policy Body Card */}
        <article className="bg-white rounded-3xl border border-[#E7DFD1] p-6 sm:p-10 shadow-xs space-y-7 text-sm text-[#3F3832] leading-relaxed">
          {children}
        </article>
      </main>

      <Footer />
    </div>
  );
}
