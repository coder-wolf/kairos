import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CreditCard,
  Crown,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { openBillingPortal, startCheckout } from "@/app/actions/billing";
import { CancelPlanButton } from "@/components/billing/cancel-plan-button";
import { Button } from "@/components/ui/button";
import { getBillingAccount } from "@/lib/billing";
import { getAppContext } from "@/lib/dal";
import { polarConfigured } from "@/lib/polar";
import { FREE_GOAL_LIMIT, FREE_ITEM_LIMIT } from "@/lib/plan";

export const metadata: Metadata = { title: "Plan & Billing" };

const ERRORS: Record<string, string> = {
  not_configured: "Payments are not configured yet. Add the Polar environment variables first.",
  checkout_failed: "Polar could not start checkout. Please try again in a moment.",
  portal_unavailable: "Subscription management is not available for this account yet.",
};

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    active: "Active",
    on_trial: "Trial",
    cancelled: "Cancels at period end",
    past_due: "Past due",
    paused: "Paused",
    expired: "Expired",
    unpaid: "Unpaid",
    inactive: "Inactive",
    incomplete: "Payment incomplete",
    incomplete_expired: "Expired",
  };
  return labels[status.toLowerCase()] ?? status;
}

function formatDate(date: Date | null, timezone: string) {
  if (!date) return null;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

const PRO_FEATURES = [
  "Unlimited projects and nested items",
  "Unlimited active goals and habits",
  "Pomodoro focus blocks and floating timer",
  "Advanced analytics and item reports",
  "All future Pro features",
];

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; error?: string }>;
}) {
  const params = await searchParams;
  const { user } = await getAppContext();
  const billing = await getBillingAccount(user.id);
  const configured = polarConfigured();
  const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE ?? null;
  const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE ?? null;
  const error = params.error ? ERRORS[params.error] ?? "Something went wrong starting checkout." : null;

  const provider = billing?.provider ?? null;
  const status = billing?.status.toLowerCase() ?? "inactive";
  const isPolar = provider === "polar";
  const isDemo = provider === "demo";
  const isManual = provider === "manual";
  const isGooglePlay = provider === "google_play";
  const isCancelled = status === "cancelled";
  const isPastDue = status === "past_due";
  const scheduledCancel = user.isPro && isCancelled;
  const manageUrl = billing?.updateUrl?.startsWith("https://") ? billing.updateUrl : null;
  const periodDate = billing?.endsAt ?? billing?.currentPeriodEnd ?? billing?.renewsAt ?? null;
  const periodEnd = formatDate(periodDate, user.timezone);
  const statusOpen = billing
    ? !["cancelled", "expired", "unpaid", "inactive"].includes(status)
    : false;
  const canCancel = Boolean(
    user.isPro &&
      billing &&
      statusOpen &&
      ((isPolar && billing.subscriptionId) || isDemo || isManual),
  );

  const planName = user.isPro ? "Kairos Pro" : "Free plan";
  const providerLabel = isPolar
    ? "Polar"
    : isGooglePlay
      ? "Google Play"
      : isManual
        ? "Manual grant"
        : isDemo
          ? "Demo account"
          : provider ?? "—";
  const providerDetail = isPolar
    ? "Secure web subscription"
    : isGooglePlay
      ? "Billed through Google Play"
      : isManual
        ? "Granted by the Kairos team"
        : isDemo
          ? "Demo workspace access"
          : "No billing provider";
  const intervalLabel = billing?.interval === "yearly"
    ? "Yearly"
    : billing?.interval === "monthly"
      ? "Monthly"
      : isManual
        ? "Manual"
        : user.isPro
          ? "No recurring billing"
          : "Free forever";
  const cycleDetail = billing?.interval === "yearly"
    ? "Billed once a year"
    : billing?.interval === "monthly"
      ? "Billed every month"
      : isManual
        ? "No recurring charge"
        : user.isPro
          ? "No recurring charge"
          : "No billing";
  const statusText = !billing
    ? user.isPro
      ? "Active"
      : "No subscription yet"
    : isCancelled && !user.isPro
      ? "Cancelled"
      : statusLabel(status);

  let planDescription: string;
  if (!user.isPro) {
    planDescription =
      isCancelled
        ? "Your Pro plan has ended. You're back on the Free plan and can upgrade again at any time."
        : `You're on the Free plan with up to ${FREE_ITEM_LIMIT} active projects and ${FREE_GOAL_LIMIT} goals.`;
  } else if (scheduledCancel) {
    planDescription = periodEnd
      ? `Your plan is cancelled. Pro stays active until ${periodEnd}, and you won't be charged again.`
      : "Your plan is cancelled and will not renew.";
  } else if (isPastDue) {
    planDescription = "Your last payment didn't go through. Update your billing details to keep Pro.";
  } else if (isManual) {
    planDescription = "Full Pro access has been granted manually to this account. There is no recurring charge.";
  } else if (isDemo) {
    planDescription = "You're exploring Kairos with demo Pro access. No card is on file.";
  } else if (isGooglePlay) {
    planDescription = "Your Kairos Pro subscription is active and billed through Google Play.";
  } else if (status === "on_trial") {
    planDescription = periodEnd
      ? `Your Pro trial is active until ${periodEnd}.`
      : "Your Pro trial is active.";
  } else {
    planDescription = "Your Kairos Pro subscription is active, with every Pro feature unlocked.";
  }

  let nextBillingTitle = "Next billing date";
  let nextBillingValue = "None";
  let nextBillingDetail = "No payment method on file.";
  if (user.isPro) {
    if (scheduledCancel) {
      nextBillingTitle = "Access ends";
      nextBillingValue = periodEnd ?? "At period end";
      nextBillingDetail = "You won't be charged again.";
    } else if (isManual) {
      nextBillingValue = "No renewal";
      nextBillingDetail = "Manual grant — no charge.";
    } else if (periodEnd) {
      nextBillingTitle =
        status === "on_trial"
          ? "Trial ends"
          : isGooglePlay
            ? "Next Play billing date"
            : "Next billing date";
      nextBillingValue = periodEnd;
      nextBillingDetail = isGooglePlay
        ? "Handled by Google Play."
        : isDemo
          ? "Demo renewal date."
          : "Renews automatically.";
    } else {
      nextBillingValue = "Not scheduled";
      nextBillingDetail = "Manage billing for renewal details.";
    }
  }

  let manageCopy: string;
  if (!user.isPro) {
    manageCopy = "You're on the Free plan. Upgrade to Pro anytime — there is no plan to cancel.";
  } else if (isGooglePlay) {
    manageCopy = scheduledCancel
      ? "Your Google Play subscription is cancelled and won't renew. Open Play Store subscriptions for billing details."
      : "Your subscription is billed through Google Play. Open Play Store subscriptions to change or cancel it.";
  } else if (isManual) {
    manageCopy = "This Pro plan was granted manually. Cancelling returns the account to Free immediately.";
  } else if (isDemo) {
    manageCopy = scheduledCancel
      ? "The demo plan is cancelled and won't renew. Pro remains available until the demo period ends."
      : "This demo Pro plan can be cancelled at any time. It will stay active until the current period ends.";
  } else if (scheduledCancel) {
    manageCopy = "Your subscription is cancelled and will not renew. Manage billing to view invoices or update your details.";
  } else if (isPolar || manageUrl) {
    manageCopy = "Manage payment details, invoices, or your subscription in the secure billing portal.";
  } else {
    manageCopy = "Subscription management isn't available for this plan yet. Contact support if you need to change it.";
  }

  const badgeLabel = user.isPro
    ? scheduledCancel
      ? "Cancelling"
      : isPastDue
        ? "Past due"
        : "Pro"
    : "Free";
  const badgeClass = user.isPro
    ? scheduledCancel
      ? "bg-warning-soft text-warning"
      : isPastDue
        ? "bg-danger-soft text-danger"
        : "bg-success-soft text-success"
    : "bg-surface-2 text-muted";
  const includedTitle = user.isPro ? "Included in Kairos Pro" : "Included in Free";
  const includedFeatures = user.isPro
    ? PRO_FEATURES
    : [
        "Core timers and manual time entries",
        `Up to ${FREE_ITEM_LIMIT} active projects and nested items`,
        `Up to ${FREE_GOAL_LIMIT} active goals and habits`,
        "Weekly timer calendar and history",
        "JSON export and core dashboard",
      ];
  const paymentMethod = isGooglePlay
    ? "Google Play"
    : isManual
      ? "No payment required"
      : isDemo
        ? "Demo — no charge"
        : isPolar
          ? "Managed by Polar"
          : "None";
  const invoiceAccess = isPolar
    ? "Available in billing portal"
    : isGooglePlay
      ? "Available in Google Play"
      : "No invoices";

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-2">Support the work</p>
        <h1 className="mt-1.5 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[38px]">
          Plan &amp; Billing<span className="text-primary">.</span>
        </h1>
        <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted">
          Kairos stays useful for free. Pro removes the limits and unlocks focus blocks and deeper analytics.
        </p>
      </header>

      {params.checkout === "success" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-success/20 bg-success-soft px-4 py-3">
          <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-success" />
          <div className="flex-1">
            <p className="text-[12px] font-bold text-success">Checkout complete</p>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">
              Polar is confirming your subscription. This usually takes a few seconds.
            </p>
          </div>
          <Link prefetch={false} href="/billing" className="shrink-0 text-[11px] font-bold text-success hover:underline">
            Refresh
          </Link>
        </div>
      ) : null}

      {error ? (
        <div className="flex items-start gap-3 rounded-2xl border border-danger/20 bg-danger-soft px-4 py-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <p className="text-[12px] font-medium leading-5 text-danger">{error}</p>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div
              className={`border-b border-border px-5 py-5 ${
                user.isPro
                  ? "bg-gradient-to-br from-primary-soft/80 via-surface to-surface"
                  : "bg-gradient-to-br from-surface-2/80 via-surface to-surface"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
                      user.isPro ? "bg-primary text-primary-contrast" : "bg-surface-2 text-muted"
                    }`}
                  >
                    {user.isPro ? <Crown className="h-5 w-5" /> : <CreditCard className="h-5 w-5" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-muted-2">
                      Current plan
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-extrabold tracking-[-0.03em]">{planName}</h2>
                      <span className={`rounded-full px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] ${badgeClass}`}>
                        {badgeLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted">{statusText}</p>
                  </div>
                </div>
                <span className="rounded-full border border-border bg-surface/70 px-2.5 py-1 text-[10px] font-semibold text-muted">
                  {providerLabel}
                </span>
              </div>
              <p className="mt-4 max-w-2xl text-[12px] leading-5 text-muted">{planDescription}</p>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-border bg-surface-2/45 p-4">
                  <div className="flex items-center gap-2 text-muted-2">
                    <Crown className="h-3.5 w-3.5" />
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em]">Plan</p>
                  </div>
                  <p className="mt-2 text-[13px] font-bold">{planName}</p>
                  <p className="mt-0.5 text-[10.5px] leading-4 text-muted-2">
                    {user.isPro ? "All Pro features unlocked" : "Core tracking, free forever"}
                  </p>
                </div>

                <div className="rounded-2xl border border-border bg-surface-2/45 p-4">
                  <div className="flex items-center gap-2 text-muted-2">
                    <RefreshCw className="h-3.5 w-3.5" />
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em]">Billing cycle</p>
                  </div>
                  <p className="mt-2 text-[13px] font-bold">{intervalLabel}</p>
                  <p className="mt-0.5 text-[10.5px] leading-4 text-muted-2">{cycleDetail}</p>
                </div>

                <div className="rounded-2xl border border-border bg-surface-2/45 p-4">
                  <div className="flex items-center gap-2 text-muted-2">
                    <CalendarClock className="h-3.5 w-3.5" />
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em]">{nextBillingTitle}</p>
                  </div>
                  <p className="mt-2 text-[13px] font-bold">{nextBillingValue}</p>
                  <p className="mt-0.5 text-[10.5px] leading-4 text-muted-2">{nextBillingDetail}</p>
                </div>

                <div className="rounded-2xl border border-border bg-surface-2/45 p-4">
                  <div className="flex items-center gap-2 text-muted-2">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em]">Billing source</p>
                  </div>
                  <p className="mt-2 text-[13px] font-bold">{providerLabel}</p>
                  <p className="mt-0.5 text-[10.5px] leading-4 text-muted-2">{providerDetail}</p>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-muted-2">
                  {includedTitle}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {includedFeatures.map((feature) => (
                    <p key={feature} className="flex items-start gap-2 text-[12px] text-muted">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" /> {feature}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {!user.isPro ? (
            <section id="plans" className="scroll-mt-24 space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-2">Upgrade</p>
                <h2 className="mt-1 text-lg font-extrabold tracking-[-0.03em]">Choose a Pro plan</h2>
                <p className="mt-0.5 text-[11px] text-muted">
                  Unlimited projects, goals, Pomodoro, and deeper analytics.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {[
                  {
                    interval: "monthly",
                    title: "Pro Monthly",
                    price: monthlyPrice,
                    caption: "Billed every month",
                    badge: null,
                  },
                  {
                    interval: "yearly",
                    title: "Pro Yearly",
                    price: yearlyPrice,
                    caption: "Billed once a year",
                    badge: "Best value",
                  },
                ].map((plan) => (
                  <div key={plan.interval} className="card relative overflow-hidden p-5">
                    {plan.badge ? (
                      <span className="absolute right-4 top-4 rounded-full bg-primary-soft px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-primary">
                        {plan.badge}
                      </span>
                    ) : null}
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-2">Kairos Pro</p>
                    <p className="mt-1.5 text-lg font-extrabold tracking-[-0.03em]">{plan.title}</p>
                    <p className="mt-1 text-[11px] text-muted">{plan.caption}</p>
                    {plan.price ? (
                      <p className="mt-4 text-[28px] font-extrabold tracking-[-0.04em]">{plan.price}</p>
                    ) : (
                      <p className="mt-4 text-[13px] font-semibold text-muted">Price shown at checkout</p>
                    )}
                    <ul className="mt-4 space-y-2 border-t border-border pt-4">
                      {PRO_FEATURES.slice(0, 4).map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-[11px] text-muted">
                          <Check className="mt-0.5 h-3 w-3 shrink-0 text-success" /> {feature}
                        </li>
                      ))}
                    </ul>
                    {configured ? (
                      <form action={startCheckout} className="mt-5">
                        <input type="hidden" name="interval" value={plan.interval} />
                        <Button type="submit" className="w-full gap-2">
                          <Sparkles className="h-3.5 w-3.5" /> Subscribe
                        </Button>
                      </form>
                    ) : (
                      <Button disabled className="mt-5 w-full gap-2">
                        <Sparkles className="h-3.5 w-3.5" /> Setup required
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {!configured ? (
            <section className="card p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warning-soft text-warning">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-bold">Polar is not configured yet</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">
                    Add these environment variables, then publish the monthly and yearly products from{" "}
                    <span className="font-mono">polar.config.ts</span>:
                  </p>
                  <code className="mt-2 block rounded-lg bg-surface-2 px-3 py-2 font-mono text-[10px] leading-5 text-muted">
                    POLAR_ACCESS_TOKEN
                    <br />
                    POLAR_WEBHOOK_SECRET
                    <br />
                    POLAR_ENVIRONMENT
                  </code>
                  <p className="mt-2 text-[10px] leading-4 text-muted-2">
                    Webhook URL: <span className="font-mono">/api/webhooks/polar</span> · See README for the full
                    setup.
                  </p>
                </div>
              </div>
            </section>
          ) : null}
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <div className="flex items-center gap-2">
              <WalletCards className="h-4 w-4 text-primary" />
              <div>
                <h2 className="text-sm font-bold tracking-tight">Manage plan</h2>
                <p className="text-[9.5px] font-medium text-muted-2">Actions for this account</p>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-5 text-muted">{manageCopy}</p>

            <div className="mt-4 space-y-2">
              {!isDemo && (isPolar || manageUrl) ? (
                <form action={openBillingPortal}>
                  <Button
                    type="submit"
                    variant="outline"
                    className="h-10 w-full justify-center gap-2 text-[12px]"
                  >
                    {isPolar ? "Manage billing & invoices" : "Manage subscription"}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </form>
              ) : null}

              {isGooglePlay ? (
                <a
                  href="https://play.google.com/store/account/subscriptions"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-[12px] font-semibold text-text transition-colors hover:bg-surface-2"
                >
                  Open Google Play subscriptions <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}

              {canCancel ? (
                <CancelPlanButton periodEnd={periodEnd} immediate={isManual} />
              ) : null}

              {scheduledCancel ? (
                <div className="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning-soft/70 px-3 py-2 text-[10.5px] leading-4 text-warning">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Cancellation scheduled
                    {periodEnd ? ` — Pro access ends ${periodEnd}` : ""}. You won&apos;t be charged again.
                  </span>
                </div>
              ) : null}

              {!user.isPro ? (
                <a
                  href="#plans"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-[12px] font-semibold text-primary-contrast transition-colors hover:bg-primary-hover"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Compare Pro plans
                </a>
              ) : null}
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold tracking-tight">Plan details</h2>
            </div>
            <dl className="mt-3 divide-y divide-border text-[11px]">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-2">Status</dt>
                <dd className="text-right font-semibold text-text">{statusText}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-2">Billing email</dt>
                <dd className="max-w-[190px] truncate text-right font-semibold text-text">
                  {billing?.email ?? user.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-2">Plan started</dt>
                <dd className="text-right font-semibold text-text">
                  {formatDate(billing?.createdAt ?? null, user.timezone) ?? "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-2">Payment method</dt>
                <dd className="text-right font-semibold text-text">{paymentMethod}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted-2">Invoices</dt>
                <dd className="text-right font-semibold text-text">{invoiceAccess}</dd>
              </div>
            </dl>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold tracking-tight">Secure billing</h2>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-muted">
              Checkout and subscription management are handled securely by Polar, the merchant of record. Kairos
              never sees or stores your card details.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
