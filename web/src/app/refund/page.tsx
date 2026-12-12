import type { Metadata } from "next";
import {
  LegalPage,
  LEGAL_LAST_UPDATED,
  SUPPORT_EMAIL,
} from "@/components/layout/legal-page";

export const metadata: Metadata = {
  title: "Refund Policy · Kairos",
  description:
    "How cancellations, refunds, and billing issues work for Kairos subscriptions.",
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      intro="How billing, cancellations, and refunds work for Kairos subscriptions. We want the process to be simple and fair — if something looks wrong, contact us and we will sort it out."
      current="refund"
      signedIn={false}
    >
      <p>
        Kairos subscriptions are sold and billed by Paddle, our merchant of
        record. This policy explains when we approve refunds, how they are
        processed, and what happens to your access when you cancel. It applies to
        both new purchases and renewals, and it is part of our{" "}
        <a href="/terms">Terms of Service</a>.
      </p>

      <h2>14-day refund window</h2>
      <p>
        You may request a refund within <strong>14 days</strong> of the initial
        charge or of any renewal charge. Requests made after that window are
        considered on a case-by-case basis, but we are not obligated to approve
        them.
      </p>
      <p>
        Because we offer a trial period, we encourage you to evaluate Kairos
        before your paid subscription begins. A refund request does not require
        a reason, but telling us what went wrong helps us improve.
      </p>

      <h2>How to request a refund</h2>
      <p>
        Email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with:
      </p>
      <ul>
        <li>The email address associated with your Kairos account.</li>
        <li>
          Your Paddle receipt or transaction ID (found in the confirmation email
          Paddle sent you, or in your Paddle receipt portal).
        </li>
        <li>A short note about the issue, if there is one.</li>
      </ul>
      <p>
        We aim to respond to refund requests within two business days. Please do
        not open a payment dispute before contacting us — we can usually resolve
        the issue faster directly.
      </p>

      <h2>Who processes the refund</h2>
      <p>
        Paddle is the merchant of record for all Kairos purchases. That means
        Paddle handles the payment, the receipt, applicable taxes, and any
        approved refund. Once we approve a request, we instruct Paddle to refund
        the charge to your original payment method. We cannot refund to a
        different card, account, or payment method.
      </p>

      <h2>Timing</h2>
      <p>
        Refunds are typically issued within <strong>5–10 business days</strong>{" "}
        after approval. The exact timing depends on Paddle and your bank or card
        issuer, and the refund may appear on your statement as a separate line
        item. If it has not appeared after 10 business days, contact us and we
        will follow up with Paddle on your behalf.
      </p>

      <h2>Cancellation</h2>
      <p>
        You can cancel your subscription at any time from the billing section of
        your account settings, or by emailing{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Cancellation
        stops all future renewals. You keep access to Kairos until the end of the
        period you have already paid for, and your subscription will not renew
        after that date. Cancelling does not itself trigger a refund.
      </p>

      <h2>Partial periods</h2>
      <p>
        Except where required by applicable law, we do not provide prorated
        refunds for partial billing periods, unused time after a cancellation, or
        features you did not use. If you cancel mid-period, your access simply
        continues to the end of that period.
      </p>

      <h2>Duplicate and unauthorized charges</h2>
      <p>
        If you were charged twice, charged after cancelling, or believe a charge
        was made without your authorization, contact us immediately at{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We treat these
        cases as a priority and will investigate promptly, typically within one
        business day. Where a charge is confirmed to be duplicate or
        unauthorized, we will arrange a full refund through Paddle.
      </p>

      <h2>Chargebacks</h2>
      <p>
        Please contact us before filing a chargeback with your bank or card
        issuer. A chargeback can temporarily suspend your account while the
        dispute is investigated, and it is usually slower than working with us
        directly. If a chargeback is filed in error, we are happy to help you
        withdraw it and resolve the underlying issue.
      </p>

      <h2>Your statutory rights</h2>
      <p>
        Nothing in this policy limits any rights you have under consumer
        protection law in your country of residence, including any statutory
        right to cancel or to a remedy for a faulty service. Where local law
        provides a longer cancellation or refund period than this policy, the
        longer period applies.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy from time to time to reflect changes in our
        billing practices or legal requirements. The version in effect at the
        time of your purchase or renewal governs that charge. Material changes
        will be reflected in the &ldquo;Last updated&rdquo; date above, and we
        will make reasonable efforts to notify active subscribers.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about a charge or this policy? Email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. This policy was
        last updated on {LEGAL_LAST_UPDATED}.
      </p>
    </LegalPage>
  );
}
