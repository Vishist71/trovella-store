import type { Metadata } from "next";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "TROVELLA cancellation before dispatch, 7-day return and exchange guidelines with unboxing video, and 5–7 business day refund processing.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Returns, Cancellations & Refunds"
      title="Refund & Cancellation Policy"
      subtitle="Transparent cancellation before dispatch and hassle-free 7-day resolution for any damaged, defective, or incorrect fashion jewellery received."
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          1. Order Cancellation (Allowed Before Dispatch)
        </h2>
        <p>
          You may cancel your order anytime{" "}
          <strong>before it is dispatched</strong> (when status is{" "}
          <em>Order Placed</em> or <em>Packed &amp; Ready</em>) directly from{" "}
          <strong>Profile → My Orders → Cancel Order</strong>, or by contacting
          our support team on WhatsApp or email with your Order ID.
        </p>
        <p>
          Once an order has been handed over to the courier partner (
          <em>Shipped / In Transit</em>), it cannot be cancelled. For prepaid
          orders cancelled prior to dispatch, a 100% refund is initiated to the
          original payment source.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          2. 7-Day Return &amp; Exchange Policy
        </h2>
        <p>
          TROVELLA offers a <strong>7-day return or replacement window</strong>{" "}
          from the date of delivery for items that arrive{" "}
          <strong>damaged, defective, or incorrect</strong>.
        </p>
        <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#C5A059]/50 text-[#1C1815] space-y-1.5">
          <p className="font-bold text-[#5A1228]">
            Mandatory 360° Unboxing Video Requirement
          </p>
          <p className="text-xs sm:text-sm text-[#4A423B]">
            To prevent transit fraud and approve damaged, broken, or missing
            item claims immediately, please share a{" "}
            <strong>
              continuous, unedited parcel unboxing video from opening the sealed
              package
            </strong>{" "}
            within 48 hours of delivery via WhatsApp (+91 87072 38011) or email (
            care.trovella@gmail.com).
          </p>
        </div>
        <ul className="list-disc pl-5 space-y-1.5 text-[#4A423B]">
          <li>
            Returned jewellery must be unworn, unused, and returned in its
            original TROVELLA velvet keepsake box and tags.
          </li>
          <li>
            For hygiene reasons, earrings or customized items without transit
            damage/defects are eligible for replacement only if seals remain
            intact.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          3. Refund Processing Timeline (5–7 Business Days)
        </h2>
        <p>
          Once the returned parcel passes our brief quality verification (or a
          pre-dispatch cancellation is confirmed), your refund is processed
          within <strong>5–7 business days</strong>:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[#4A423B]">
          <li>
            <strong>Prepaid Orders (UPI / Card / NetBanking):</strong> Credited
            automatically back to the <strong>original payment method</strong>{" "}
            used at checkout.
          </li>
          <li>
            <strong>Cash on Delivery (COD) Orders:</strong> Transferred via{" "}
            <strong>UPI or Bank Transfer (IMPS/NEFT)</strong> to the customer&apos;s
            verified UPI ID / account details after confirmation.
          </li>
        </ul>
      </section>
    </PolicyPageShell>
  );
}
