import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, SUPPORT_EMAIL } from "@/components/layout/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern your use of Kairos: your account, acceptable use, Kairos Pro subscriptions and billing through Polar, availability, and support.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms explain what you can expect from Kairos and what we expect from you. Please read them before creating an account or using the service."
      current="terms"
      signedIn={false}
    >
      <section>
        <h2>1. Acceptance of these terms</h2>
        <p>
          By creating an account, downloading an app, or otherwise using Kairos, you agree to these Terms of
          Service. If you do not agree, please do not use the service. If you use Kairos on behalf of an
          organization, you confirm that you have authority to accept these terms for that organization.
        </p>
      </section>

      <section>
        <h2>2. The service</h2>
        <p>
          Kairos is a time-tracking and goals workspace available through the web app, the macOS app, the Windows
          app, and the Android app. Depending on your plan and platform, it includes timers, a week calendar,
          time-based goals, habit tracking, Pomodoro focus and break cycles, analytics, and related features.
        </p>
        <p>
          Some features are available on the free plan, and others require a Kairos Pro subscription. The desktop
          and mobile apps are companions to your Kairos account; they may offer a smaller subset of features than
          the web app.
        </p>
      </section>

      <section>
        <h2>3. Accounts and security</h2>
        <p>
          You need an account to use Kairos. You agree to provide accurate information and to keep it current.
          You are responsible for activity that happens under your account, so keep your password confidential
          and use a trusted device. If you believe your account has been compromised, reset your password and
          contact us promptly.
        </p>
        <p>
          You must be old enough to form a binding contract in your jurisdiction to create an account. You may
          not share your account credentials or resell access to the service.
        </p>
      </section>

      <section>
        <h2>4. Acceptable use</h2>
        <p>You agree not to misuse Kairos. In particular, you will not:</p>
        <ul>
          <li>use the service to break the law or infringe the rights of others;</li>
          <li>attempt to access another person&apos;s account or data without permission;</li>
          <li>interfere with, overload, or disrupt the service, its infrastructure, or other users;</li>
          <li>probe, scan, or test the service for vulnerabilities except through a coordinated disclosure with us;</li>
          <li>copy, resell, sublicense, or reverse engineer the service except as permitted by law; or</li>
          <li>upload malicious code or use the service to distribute spam.</li>
        </ul>
        <p>
          We may investigate suspected abuse and may suspend or limit accounts that put the service or other
          users at risk.
        </p>
      </section>

      <section>
        <h2>5. Subscriptions and billing</h2>
        <p>
          Kairos Pro is a paid subscription. Purchases are sold and processed by <strong>Polar</strong>, which
          acts as the merchant of record for your transaction. Polar handles payment processing, applicable
          taxes, invoicing, and related compliance on our behalf. Your payment details are provided directly to
          Polar and are not stored by Kairos.
        </p>
        <p>
          Prices and billing intervals are shown at checkout. Unless you cancel before your renewal date, your
          subscription renews automatically for the same interval at the then-current price. We may change
          subscription prices; changes will apply to your next renewal and we will make reasonable efforts to
          tell you in advance.
        </p>
        <p>
          You can cancel at any time from the billing page in your Kairos account or through the Polar customer
          portal linked there. Cancelling stops future renewals. Your Pro access continues through the end of the
          period you have already paid for, after which your account returns to the free plan.
        </p>
        <p>
          Refunds are governed by our <Link prefetch={false} href="/refund">Refund Policy</Link>. If you have a billing question,
          contact us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </section>

      <section>
        <h2>6. Availability and changes</h2>
        <p>
          We work to keep Kairos available and reliable, but we do not guarantee uninterrupted or error-free
          operation. The service may be unavailable during maintenance, updates, or events outside our control.
        </p>
        <p>
          We may add, change, or remove features over time. If we make a material change that significantly
          reduces a paid feature, we will give reasonable notice where practical. You can stop using the service
          or cancel your subscription if a change does not work for you.
        </p>
      </section>

      <section>
        <h2>7. Intellectual property</h2>
        <p>
          Kairos, including its name, logo, software, design, and documentation, is owned by us or our licensors
          and is protected by intellectual-property laws. We grant you a limited, non-exclusive,
          non-transferable right to use the service for your own personal or internal business purposes,
          subject to these terms.
        </p>
        <p>
          You keep ownership of the content you create in Kairos, such as projects, time entries, goals, and
          notes. You grant us the permission needed to host, process, and display that content so we can operate
          the service for you. If you send us feedback, you allow us to use it without obligation to you.
        </p>
      </section>

      <section>
        <h2>8. Disclaimers</h2>
        <p>
          The service is provided &quot;as is&quot; and &quot;as available.&quot; To the maximum extent permitted
          by law, we disclaim all warranties, express or implied, including fitness for a particular purpose,
          merchantability, and non-infringement.
        </p>
        <p>
          Kairos is a personal productivity tool. It is not professional, legal, financial, medical, or tax
          advice, and you are responsible for how you use the time and goal information it shows.
        </p>
      </section>

      <section>
        <h2>9. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, we are not liable for indirect, incidental, special,
          consequential, or punitive damages, or for lost profits, data, or goodwill, arising from your use of or
          inability to use the service.
        </p>
        <p>
          Our total liability for all claims relating to the service is limited to the greater of the amount you
          paid us for Kairos Pro in the twelve months before the claim, or fifty US dollars. Some jurisdictions
          do not allow certain limitations, so part of this section may not apply to you.
        </p>
      </section>

      <section>
        <h2>10. Termination</h2>
        <p>
          You may stop using Kairos at any time and may delete your account from your settings. We may suspend or
          terminate your access if you materially violate these terms, if required by law, or if we discontinue
          the service. Where practical, we will give notice and an opportunity to export your data.
        </p>
        <p>
          Sections that by their nature should survive termination, including intellectual property,
          disclaimers, limitation of liability, and governing law, will continue to apply.
        </p>
      </section>

      <section>
        <h2>11. Governing law</h2>
        <p>
          These terms are governed by the laws of the jurisdiction in which Kairos operates, without regard to
          conflict-of-law rules. Any dispute arising from these terms or the service will be subject to the
          courts of that jurisdiction, unless applicable law gives you other rights.
        </p>
      </section>

      <section>
        <h2>12. Contact</h2>
        <p>
          Questions about these terms? Email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we&apos;ll help.
        </p>
      </section>
    </LegalPage>
  );
}
