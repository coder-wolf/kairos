import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, SUPPORT_EMAIL } from "@/components/layout/legal-page";

export const metadata: Metadata = {
  title: "Delete your account · Kairos",
  description:
    "How to permanently delete your Kairos account and data from the Kairos apps or the web, what is deleted, and what billing records are retained.",
};

export default function DeleteAccountPage() {
  return (
    <LegalPage
      title="Delete your Kairos account"
      intro="You can permanently delete your Kairos account and all of its data yourself, at any time, in the app or on the web. This page explains how, and what happens to your data."
      current="privacy"
      signedIn={false}
    >
      <h2>Delete your account in the Kairos app</h2>
      <ol>
        <li>
          Open Kairos and sign in if needed.
        </li>
        <li>Go to <strong>Settings</strong> (the You tab).</li>
        <li>
          Scroll to <strong>Delete account</strong>, review what will be removed, type{" "}
          <strong>DELETE</strong> to confirm, and tap <strong>Delete my account</strong>.
        </li>
        <li>Your account is deleted immediately and you are signed out on this device.</li>
      </ol>

      <h2>Delete your account on the web</h2>
      <ol>
        <li>
          <Link prefetch={false} href="/login">Log in</Link> at kairos-app.live (create an account first if you have forgotten
          your password — use “Forgot password” to regain access).
        </li>
        <li>
          Open <Link prefetch={false} href="/settings">Settings</Link> and scroll to the <strong>Danger zone</strong>.
        </li>
        <li>
          Enter your current password, type <strong>DELETE</strong> to confirm, and choose{" "}
          <strong>Delete my account</strong>.
        </li>
      </ol>
      <p>
        If you cannot sign in at all, email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> from the address on the account and we will
        delete it for you.
      </p>

      <h2>Delete individual items without deleting your account</h2>
      <p>
        You do not need to delete your account to remove data: time entries, projects, and goals can be
        deleted individually in the Kairos app or on the web at any time. To request deletion of other data
        associated with your account, email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we will delete it.
      </p>

      <h2>What gets deleted</h2>
      <ul>
        <li>Your profile (name, email, timezone, and preferences).</li>
        <li>Your workspace, projects, tasks, goals, habits, and every time entry.</li>
        <li>Session, device, and sign-in tokens for web, desktop, and mobile — all devices are signed out.</li>
        <li>Any running timer or Pomodoro state.</li>
      </ul>
      <p>Deletion on Kairos systems is immediate. Backups are purged on a rolling schedule.</p>

      <h2>Subscriptions and billing records</h2>
      <p>
        Deleting your account cancels any active Kairos Pro subscription at Polar so it does not renew. A
        subscription billed by Google Play is managed by Google — cancel it in the Play Store app
        (Payments &amp; subscriptions → Subscriptions); deleting your Kairos account does not cancel it. Polar,
        as the merchant of record, independently retains billing and tax records as required by law; those
        records are held by Polar, not in your Kairos account. See our{" "}
        <Link prefetch={false} href="/refund">Refund Policy</Link> for billing help.
      </p>

      <h2>What is not deleted by signing out</h2>
      <p>
        Signing out only removes the session from that device. To delete the account itself, use the steps
        above — signing out is not deletion.
      </p>
    </LegalPage>
  );
}
