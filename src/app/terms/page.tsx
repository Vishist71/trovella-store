import type { Metadata } from "next";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms of service for TROVELLA anti-tarnish 18K gold-plated and stainless steel fashion jewellery, INR pricing, and Indian jurisdiction.",
};

export default function TermsPage() {
  return (
    <PolicyPageShell
      eyebrow="Legal & Product Disclosure"
      title="Terms & Conditions"
      subtitle="Clear terms governing orders, product classification, pricing, and usage of the TROVELLA storefront."
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          1. Product Classification &amp; Materials
        </h2>
        <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#C5A059]/50 text-[#1C1815]">
          <p className="font-semibold">
            All jewellery and accessories sold on TROVELLA are{" "}
            <span className="text-[#5A1228]">
              Anti-Tarnish 18K Gold-Plated &amp; 316L Stainless Steel Fashion
              Jewellery
            </span>{" "}
            (everyday demi-fine fashion accessories).
          </p>
          <p className="mt-1.5 text-xs sm:text-sm text-[#4A423B]">
            TROVELLA does <strong>not</strong> sell solid gold bullion,
            investment gold, natural diamonds, or BIS-hallmarked precious
            metals/gems.
          </p>
        </div>
        <p>
          Product photographs are captured under studio lighting; minor
          variations in gold-tone sheen or screen appearance are normal for
          hand-finished fashion jewellery.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          2. Pricing &amp; Payments (INR)
        </h2>
        <p>
          All product prices on TROVELLA are denominated and settled in{" "}
          <strong>Indian Rupees (INR / ₹)</strong>, inclusive of applicable
          taxes unless stated otherwise at checkout. Any optional currency
          display switcher is provided purely as an estimate for browsing
          convenience.
        </p>
        <p>
          Orders placed via Prepaid Online Checkout (Razorpay / UPI / Cards)
          or Cash on Delivery (COD) are subject to stock availability and
          verification. Promotional coupon codes apply only on eligible cart
          values and cannot be combined unless explicitly permitted.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          3. Orders, Cancellations &amp; Authenticity
        </h2>
        <p>
          Customers are responsible for providing accurate mobile numbers and
          complete Indian delivery addresses with valid 6-digit pincodes.
          TROVELLA reserves the right to cancel unverified or fraudulent COD
          orders prior to dispatch, with full notification to the customer.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          4. Intellectual Property &amp; Governing Law (India)
        </h2>
        <p>
          All brand assets, text, product photography, and designs on this site
          belong to TROVELLA and may not be reproduced or resold without written
          permission.
        </p>
        <p>
          These Terms &amp; Conditions are governed by and construed in
          accordance with the <strong>laws of India</strong>, and any disputes
          shall be subject to the exclusive jurisdiction of competent courts in
          India.
        </p>
        <p>
          For legal or order-related queries, email{" "}
          <a
            href="mailto:care.trovella@gmail.com"
            className="font-bold text-[#5A1228] underline"
          >
            care.trovella@gmail.com
          </a>
          .
        </p>
      </section>
    </PolicyPageShell>
  );
}
