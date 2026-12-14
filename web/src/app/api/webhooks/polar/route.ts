import { NextResponse, type NextRequest } from "next/server";
import { webhooks } from "@polar-sh/sdk/2027-01";
import { db } from "@/lib/db";
import {
  polarExternalCustomerId,
  polarMetadataUserId,
  polarSubscriptionBilling,
  type PolarSubscription,
} from "@/lib/polar";

export const dynamic = "force-dynamic";

function asString(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : null;
}

async function syncSubscription(event: string, sub: PolarSubscription) {
  const subscriptionId = asString(sub.id);
  const customerId = asString(sub.customer_id) ?? asString(sub.customer?.id);
  const email = asString(sub.customer?.email)?.toLowerCase() ?? null;

  let userId = polarMetadataUserId(sub) ?? polarExternalCustomerId(sub);
  if (!userId && subscriptionId) {
    const account = await db.billingAccount.findUnique({
      where: { subscriptionId },
      select: { userId: true, provider: true },
    });
    if (account?.provider === "polar") userId = account.userId;
  }
  if (!userId && customerId) {
    const account = await db.billingAccount.findFirst({
      where: { customerId, provider: "polar" },
      select: { userId: true },
    });
    userId = account?.userId ?? null;
  }
  if (!userId && email) {
    const user = await db.user.findUnique({ where: { email }, select: { id: true } });
    userId = user?.id ?? null;
  }
  if (!userId) {
    console.warn("Polar webhook could not match a user", event, customerId, email);
    return;
  }

  const update = polarSubscriptionBilling(sub);

  await db.billingAccount.upsert({
    where: { userId },
    create: { userId, ...update, email: update.email ?? email },
    update: { ...update, ...(update.email ? {} : { email }) },
  });
}

export async function POST(request: NextRequest) {
  const secret = process.env.POLAR_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const body = await request.text();
  const headers = {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
  };

  let event: webhooks.WebhookPayload;
  try {
    event = await webhooks.validateEvent(body, headers, secret);
  } catch (error) {
    if (error instanceof webhooks.PolarWebhookVerificationError) {
      return NextResponse.json({ received: false }, { status: 403 });
    }
    if (error instanceof webhooks.PolarWebhookUnknownTypeError) {
      // Signed, but an event type this SDK version doesn't know. Acknowledge it so Polar doesn't retry.
      return NextResponse.json({ received: true }, { status: 202 });
    }
    if (error instanceof webhooks.PolarWebhookError) {
      return NextResponse.json({ received: false }, { status: 400 });
    }
    throw error;
  }

  switch (event.type) {
    case "subscription.created":
    case "subscription.updated":
    case "subscription.active":
    case "subscription.canceled":
    case "subscription.uncanceled":
    case "subscription.revoked":
    case "subscription.past_due":
    case "subscription.paused":
    case "subscription.resumed":
    case "subscription.cycled":
    case "subscription.migrated":
      await syncSubscription(event.type, event.data);
      return NextResponse.json({ received: true }, { status: 202 });

    default:
      return NextResponse.json({ received: true, ignored: true }, { status: 202 });
  }
}
