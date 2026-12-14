import type { Metadata } from "next";
import { LegalPage, SUPPORT_EMAIL } from "@/components/layout/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy · Kairos",
  description:
    "What Kairos collects, how it is used, and what it never collects. Account data, time entries, billing, retention, and your rights.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="Kairos is a time tracker, so it needs to know what you work on. This page explains exactly what we store, why, and what we deliberately never touch."
      current="privacy"
      signedIn={false}
    >
      <h2>What we collect</h2>
      <h3>Account data</h3>
      <p>
        When you create an account we store your name, email address, timezone, and the preferences
        you set in the app (such as work hours, theme, and notification choices). If you sign in with
        a third-party provider, we receive only the profile information that provider shares for
        sign-in — typically your name and email.
      </p>

      <h3>Your tracking data</h3>
      <p>
        To show you your time and progress, we store the data you create: time entries and their
        start/end times, projects and tasks, habits and goals, and any descriptions or notes you
        attach to them. This data belongs to you. We do not mine it, sell it, or use it to train
        advertising profiles.
      </p>

      <h3>Devices and sync</h3>
      <p>
        Each client you sign in to (web, macOS, Windows, Android) registers a device token so it can
        sync your data. We keep a record of connected devices, last activity, and platform so you can
        review and revoke sessions. Revoking a device invalidates its token.
      </p>

      <h3>Billing</h3>
      <p>
        Payments are handled by <strong>Polar</strong>, which acts as the merchant of record. Polar
        processes your card details and handles applicable sales tax and VAT. Kairos never receives
        or stores your full card number, CVC, or bank details. We receive only the billing status and
        identifiers needed to enable your plan, plus the email and country associated with the
        purchase for receipts and tax.
      </p>

      <h3>Cookies and local storage</h3>
      <p>
        We use a session cookie to keep you signed in and to protect requests against cross-site
        forgery. We also store small preferences locally in your browser, such as your theme choice.
        We do not use advertising cookies or third-party behavioral trackers.
      </p>

      <h3>Server logs</h3>
      <p>
        Our hosting and database providers keep short-lived logs — IP address, request path, status
        code, user agent, and timestamps — for security, abuse prevention, and debugging. These logs
        are operational, not marketing data.
      </p>

      <h2>What we never collect</h2>
      <p>
        Kairos does not record your screen, capture window titles, log keystrokes, read your files, or
        run background activity tracking. The desktop and mobile clients only send the time entries
        and settings you actively create. There is no always-on monitoring, and no data is collected
        while you are signed out.
      </p>

      <h2>How we use your data</h2>
      <ul>
        <li>Provide the service: sync your entries, compute totals, and render your goals and habits.</li>
        <li>Authenticate you and keep your sessions and devices secure.</li>
        <li>Manage subscriptions, receipts, and tax through Polar.</li>
        <li>Send transactional email such as verification, password resets, and billing notices.</li>
        <li>Diagnose failures, prevent abuse, and meet legal obligations.</li>
      </ul>
      <p>
        We do not sell personal data, and we do not share it with advertisers. We process data to
        perform our contract with you, with your consent where required, and for legitimate
        operational and security interests.
      </p>

      <h2>Retention</h2>
      <p>
        Your tracking data stays while your account is active. When you delete entries, projects, or
        your account, we remove the associated records from live systems promptly, and backups are
        purged on a rolling schedule. Security logs are kept briefly. Billing records are retained by
        Polar and by us as long as tax and accounting law requires, even after account deletion.
      </p>

      <h2>Export, deletion, and your rights</h2>
      <p>
        You can export your data from the app and delete individual entries or projects at any time.
        To delete your account, use the delete option in account settings in the Kairos app or on the
        web — see <a href="/delete-account">Delete your account</a> for step-by-step instructions — or
        email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> if you cannot sign in. Account
        deletion removes your profile and tracking data; residual billing records are kept only as
        required by law.
      </p>
      <p>
        Depending on where you live, you may also have the right to access, correct, port, restrict,
        or object to processing of your data, and to lodge a complaint with a local data protection
        authority. Contact us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we will
        respond within the time required by applicable law.
      </p>

      <h2>Security</h2>
      <p>
        Data is encrypted in transit, passwords are stored as salted hashes, and access to production
        systems is limited. Sessions can be revoked per device. No system is perfectly secure, so
        please use a strong, unique password and tell us promptly if you suspect unauthorized access.
      </p>

      <h2>Subprocessors</h2>
      <p>We rely on a small set of vendors to run Kairos:</p>
      <ul>
        <li><strong>Vercel</strong> — application hosting and delivery.</li>
        <li><strong>Neon</strong> — managed PostgreSQL database.</li>
        <li><strong>Polar</strong> — payments, subscriptions, tax, and receipts.</li>
        <li><strong>Email provider</strong> — delivery of transactional messages.</li>
      </ul>
      <p>
        These providers process data only to deliver their service to us, under their own security
        and data-protection commitments. We will update this page if the list changes materially.
      </p>

      <h2>Children</h2>
      <p>
        Kairos is not intended for children under 13 (or the minimum age required in your
        jurisdiction). We do not knowingly collect data from them. If you believe a child has created
        an account, contact us and we will remove it.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If this policy changes in a meaningful way, we will update the date at the top of this page
        and, where appropriate, notify you by email or in the app. Continued use after an update
        means you accept the revised policy.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy or a data request? Email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See also our{" "}
        <a href="/terms">Terms of Service</a> and <a href="/refund">Refund Policy</a>.
      </p>
    </LegalPage>
  );
}
