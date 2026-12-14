import "server-only";

import { createPolar, type Environment } from "@polar-sh/sdk/2027-01";
import { isBillingEntitled } from "@/lib/plan";

export const POLAR_EXTERNAL_PRODUCTS = {
  monthly: "kairos_monthly_subscription",
  yearly: "kairos_yearly_subscription",
} as const;

export type PolarBillingInterval = keyof typeof POLAR_EXTERNAL_PRODUCTS;

export function polarExternalProductForInterval(interval: PolarBillingInterval) {
  return POLAR_EXTERNAL_PRODUCTS[interval];
}

export function polarConfigured() {
  return Boolean(process.env.POLAR_ACCESS_TOKEN);
}

let polarClient: ReturnType<typeof createPolar> | null = null;
let polarClientToken: string | null = null;

export function getPolarClient() {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  if (!accessToken) throw new Error("Polar is not configured.");

  if (!polarClient || polarClientToken !== accessToken) {
    const environment: Environment =
      process.env.POLAR_ENVIRONMENT === "sandbox" ? "sandbox" : "production";
    polarClient = createPolar({ accessToken, environment });
    polarClientToken = accessToken;
  }

  return polarClient;
}

export type PolarSubscription = {
  id?: unknown;
  status?: unknown;
  cancel_at_period_end?: unknown;
  current_period_end?: unknown;
  ends_at?: unknown;
  ended_at?: unknown;
  trial_end?: unknown;
  recurring_interval?: unknown;
  product_id?: unknown;
  customer_id?: unknown;
  metadata?: Record<string, unknown> | null;
  customer?: {
    id?: unknown;
    email?: unknown;
    external_id?: unknown;
  } | null;
  product?: { id?: unknown; external_id?: unknown } | null;
  prices?: Array<{ id?: unknown }> | null;
};

function asString(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : null;
}

function asDate(value: unknown) {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Map a Polar subscription payload onto the columns of BillingAccount.
 * Used by both the webhook handler and the cancel action so both write the
 * same status/entitlement shape.
 */
export function polarSubscriptionBilling(sub: PolarSubscription) {
  const rawStatus = (asString(sub.status) ?? "inactive").toLowerCase();
  const cancelAtPeriodEnd = Boolean(sub.cancel_at_period_end);
  const currentPeriodEnd = asDate(sub.current_period_end);
  const endedAt = asDate(sub.ended_at) ?? asDate(sub.ends_at);

  let status = rawStatus;
  if (rawStatus === "trialing") status = "on_trial";
  else if (rawStatus === "canceled") status = "cancelled";
  else if (cancelAtPeriodEnd && (rawStatus === "active" || rawStatus === "trialing")) {
    status = "cancelled";
  }

  const endsAt = status === "cancelled" ? endedAt ?? currentPeriodEnd : endedAt;
  const renewsAt =
    status === "active" || status === "on_trial" ? currentPeriodEnd : null;
  const plan = isBillingEntitled({ status, endsAt, currentPeriodEnd, renewsAt })
    ? "pro"
    : "free";

  const firstPrice = sub.prices?.[0];
  const interval =
    sub.recurring_interval === "year"
      ? "yearly"
      : sub.recurring_interval === "month"
        ? "monthly"
        : null;

  return {
    provider: "polar",
    customerId: asString(sub.customer_id) ?? asString(sub.customer?.id),
    subscriptionId: asString(sub.id),
    variantId: asString(firstPrice?.id),
    // Products are versioned by the billing config, so store the stable
    // external ID instead of the Polar product ID.
    productId:
      asString(sub.product?.external_id) ??
      asString(sub.product_id) ??
      asString(sub.product?.id),
    status,
    plan,
    interval,
    email: asString(sub.customer?.email),
    currentPeriodEnd,
    renewsAt,
    endsAt,
    trialEndsAt: asDate(sub.trial_end),
    updateUrl: null,
    cancelUrl: null,
  };
}

export function polarMetadataUserId(sub: PolarSubscription) {
  return asString(sub.metadata?.user_id);
}

export function polarExternalCustomerId(sub: PolarSubscription) {
  return asString(sub.customer?.external_id);
}

export async function createPolarPortalUrl(externalCustomerId: string, returnUrl?: string) {
  const session = await getPolarClient().customerSessions.create({
    external_customer_id: externalCustomerId,
    ...(returnUrl ? { return_url: returnUrl } : {}),
  });
  return session.customer_portal_url ?? null;
}
