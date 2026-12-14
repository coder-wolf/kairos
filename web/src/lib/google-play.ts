import "server-only";

import { createHash, createSign } from "node:crypto";
import { isBillingEntitled } from "./plan";

/**
 * Google Play billing (Android). Products are created in Play Console
 * (see android/docs/PLAY_STORE.md); the IDs here must match exactly.
 */
export const GOOGLE_PLAY_PACKAGE = "live.kairos.android";
export const GOOGLE_PLAY_PRODUCTS = {
  monthly: "kairos_pro_monthly",
  yearly: "kairos_pro_yearly",
} as const;
export const GOOGLE_PLAY_PRODUCT_IDS: string[] = [
  GOOGLE_PLAY_PRODUCTS.monthly,
  GOOGLE_PLAY_PRODUCTS.yearly,
];

/** The obfuscated account id the Android client sends at purchase time. */
export function playObfuscatedAccountId(userId: string) {
  return createHash("sha256").update(userId).digest("hex");
}

export function googlePlayConfigured() {
  return Boolean(
    process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PLAY_PRIVATE_KEY,
  );
}

type AccessToken = { token: string; expiresAt: number };
let cachedToken: AccessToken | null = null;

function base64url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url");
}

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.token;

  const email = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL;
  const key = (process.env.GOOGLE_PLAY_PRIVATE_KEY ?? "").replace(/\\n/g, "\n");
  if (!email || !key) throw new Error("Google Play service account is not configured.");

  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64url(
    JSON.stringify({
      iss: email,
      sub: email,
      aud: "https://oauth2.googleapis.com/token",
      scope: "https://www.googleapis.com/auth/androidpublisher",
      iat: now,
      exp: now + 3600,
    }),
  )}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  const assertion = `${unsigned}.${signer.sign(key).toString("base64url")}`;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) {
    throw new Error(`Google Play token exchange failed (${response.status}).`);
  }
  const data = (await response.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new Error("Google Play token exchange returned no token.");

  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return cachedToken.token;
}

export type PlaySubscriptionPurchase = {
  subscriptionState?: string;
  acknowledgedState?: string;
  acknowledgementState?: string;
  latestOrderId?: string;
  regionCode?: string;
  externalAccountIdentifiers?: {
    externalAccountId?: string;
    obfuscatedExternalAccountId?: string;
    obfuscatedExternalProfileId?: string;
  };
  lineItems?: Array<{
    productId?: string;
    expiryTime?: string;
    autoRenewingPlan?: { autoRenewEnabled?: boolean } | null;
    offerPhase?: { freeTrial?: unknown } | null;
  }>;
};

export async function getPlaySubscription(
  purchaseToken: string,
): Promise<PlaySubscriptionPurchase> {
  const accessToken = await getAccessToken();
  const url = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${GOOGLE_PLAY_PACKAGE}/purchases/subscriptionsv2/tokens/${encodeURIComponent(purchaseToken)}`;
  const response = await fetch(url, {
    headers: { authorization: `Bearer ${accessToken}`, accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Google Play subscription lookup failed (${response.status}).`);
  }
  return (await response.json()) as PlaySubscriptionPurchase;
}

export type PlayBillingRow = {
  provider: string;
  customerId: string | null;
  subscriptionId: string;
  variantId: string | null;
  productId: string | null;
  status: string;
  plan: string;
  interval: string | null;
  email: string | null;
  currentPeriodEnd: Date | null;
  renewsAt: Date | null;
  endsAt: Date | null;
};

/**
 * Map a subscriptionsv2 purchase onto BillingAccount columns. Entitled
 * states (active, grace period, cancelled-but-not-expired, paused until
 * period end) keep Pro until `expiryTime`; on-hold/expired do not.
 */
export function playSubscriptionToBilling(
  purchase: PlaySubscriptionPurchase,
  purchaseToken: string,
  userEmail: string,
): PlayBillingRow {
  const item =
    purchase.lineItems?.find((line) => line.productId && GOOGLE_PLAY_PRODUCT_IDS.includes(line.productId)) ??
    purchase.lineItems?.[0];
  const productId = item?.productId ?? null;
  const expiry = item?.expiryTime ? new Date(item.expiryTime) : null;
  const state = purchase.subscriptionState ?? "";

  let status = "inactive";
  switch (state) {
    case "SUBSCRIPTION_STATE_ACTIVE":
      status = item?.offerPhase?.freeTrial ? "on_trial" : "active";
      break;
    case "SUBSCRIPTION_STATE_IN_GRACE_PERIOD":
      status = "past_due";
      break;
    case "SUBSCRIPTION_STATE_CANCELED":
    case "SUBSCRIPTION_STATE_PAUSED":
      status = "cancelled";
      break;
    case "SUBSCRIPTION_STATE_ON_HOLD":
      status = "on_hold";
      break;
    case "SUBSCRIPTION_STATE_EXPIRED":
      status = "expired";
      break;
    default:
      status = "inactive";
  }

  const row: PlayBillingRow = {
    provider: "google_play",
    customerId: purchase.externalAccountIdentifiers?.obfuscatedExternalAccountId?.trim() || null,
    // Stable per purchase token (tokens rotate on upgrade/re-signup).
    subscriptionId: createHash("sha256").update(purchaseToken).digest("hex"),
    variantId: productId,
    productId,
    status,
    plan: "free",
    interval:
      productId === GOOGLE_PLAY_PRODUCTS.yearly
        ? "yearly"
        : productId === GOOGLE_PLAY_PRODUCTS.monthly
          ? "monthly"
          : null,
    email: userEmail,
    currentPeriodEnd: expiry,
    renewsAt: status === "active" || status === "on_trial" ? expiry : null,
    endsAt:
      status === "cancelled" || status === "past_due" || status === "expired" || status === "on_hold"
        ? expiry
        : null,
  };
  row.plan = isBillingEntitled(row) ? "pro" : "free";
  return row;
}
