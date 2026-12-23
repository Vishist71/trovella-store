import type { Metadata } from "next";
import PolicyPageShell from "@/components/PolicyPageShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How TROVELLA collects, protects, and uses customer information for orders, OTP verification, and secure online payments.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Customer Data Protection"
      title="Privacy Policy"
      subtitle="TROVELLA is committed to safeguarding your personal information with complete transparency and 256-bit SSL encrypted checkout."
    >
      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          1. Information We Collect
        </h2>
        <p>
          When you browse or place an order on TROVELLA, we collect only the
          information strictly necessary to authenticate your session, process
          your purchase, and deliver your jewellery safely:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[#4A423B]">
          <li>
            <strong>Contact Details:</strong> Your full name, mobile phone
            number (for Fast2SMS OTP verification and order/AWB updates), and
            optional email address.
          </li>
          <li>
            <strong>Shipping Details:</strong> Delivery address, city, state,
            and 6-digit Indian pincode for Pan-India courier dispatch.
          </li>
          <li>
            <strong>Order History:</strong> Purchased fashion jewellery items,
            order totals, gift notes, and fulfillment/tracking status.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          2. Secure Payment Processing
        </h2>
        <p>
          All online payments (UPI, Credit/Debit Cards, NetBanking, and Wallets)
          are processed securely through RBI-compliant third-party payment
          gateways (such as Razorpay / Cashfree) protected by PCI-DSS standards
          and 256-bit SSL encryption.
        </p>
        <p>
          <strong>
            TROVELLA does NOT store, access, or retain your card numbers, CVV,
            UPI PINs, or netbanking passwords on our servers.
          </strong>
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          3. How We Use &amp; Share Data
        </h2>
        <p>
          Your contact and shipping details are shared strictly on a
          need-to-know basis with:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[#4A423B]">
          <li>
            Authorized Indian courier and logistics partners (such as Delhivery,
            BlueDart, Shiprocket, or India Post) to complete doorstep delivery.
          </li>
          <li>
            Transactional SMS/WhatsApp notification services for OTP login and
            live shipment tracking alerts.
          </li>
        </ul>
        <p>
          We never sell, rent, or trade your personal information to third-party
          marketers or advertisers.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-serif text-xl font-bold text-[#1C1815]">
          4. Data Retention &amp; Contact
        </h2>
        <p>
          You may request correction or deletion of your saved profile details
          at any time by writing to{" "}
          <a
            href="mailto:care.trovella@gmail.com"
            className="font-bold text-[#5A1228] underline"
          >
            care.trovella@gmail.com
          </a>{" "}
          or messaging our concierge on WhatsApp at{" "}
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
