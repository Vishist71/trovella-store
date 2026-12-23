import type { Metadata } from "next";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "TROVELLA Pan-India shipping timelines: 1–2 business day processing, 3–7 business day delivery, and live tracking via SMS and WhatsApp.",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Dispatch & Delivery"
      title="Shipping & Delivery Policy"
      subtitle="Insured Pan-India delivery in velvet-lined keepsake packaging with real-time AWB shipment tracking."
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          1. Order Processing Time (1–2 Business Days)
        </h2>
        <p>
          Every TROVELLA order undergoes a careful quality and polish check
          before dispatch. All orders are processed and handed over to our
          courier partners within <strong>1–2 business days</strong> (excluding
          Sundays and Indian public holidays).
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          2. Pan-India Delivery Timelines (3–7 Business Days)
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-[#4A423B]">
          <li>
            <strong>Metro &amp; Tier-1 Cities:</strong> Typically delivered
            within <strong>3–5 business days</strong> after dispatch.
          </li>
          <li>
            <strong>Tier-2, Tier-3 &amp; Remote Pincodes:</strong> Typically
            delivered within <strong>5–7 business days</strong> across India via
            Delhivery, BlueDart, Shiprocket, or India Post.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          3. Live Tracking via SMS, WhatsApp &amp; My Orders
        </h2>
        <p>
          Once your parcel is packed and dispatched, your courier partner name
          and AWB tracking number are synced immediately to your{" "}
          <strong>Profile → My Orders</strong> dashboard and shared via{" "}
          <strong>SMS / WhatsApp</strong> on your registered mobile number.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          4. Cash on Delivery (COD) &amp; Delivery Support
        </h2>
        <p>
          We offer both Prepaid Online Payments and Cash on Delivery (COD)
          across serviceable Indian pincodes. You can verify pincode
          serviceability directly inside any product&apos;s Quick View or at
          Checkout.
        </p>
        <p>
          If your shipment is delayed or needs address assistance prior to
          dispatch, reach out to{" "}
          <a
            href="mailto:care.trovella@gmail.com"
            className="font-bold text-[#5A1228] underline"
          >
            care.trovella@gmail.com
          </a>{" "}
          or WhatsApp{" "}
          <a
            href="https://wa.me/918707238011?text=Hi%20TROVELLA%2C%20I%20need%20help%20with%20my%20order"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-[#5A1228] underline"
          >
            +91 87072 38011
          </a>
          .
        </p>
      </section>
    </PolicyPageShell>
  );
}
