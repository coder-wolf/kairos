import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { isBillingEntitled } from "@/lib/plan";

export const dynamic = "force-dynamic";

function validSignature(raw: string, header: string, secret: string) {
  const parts = Object.fromEntries(
    header.split(";").map((part) => {
      const [key, value] = part.split("=");
      return [key, value];
    }),
  );
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${ts}:${raw}`).digest("hex");
  const a = Buffer.from(h1);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function asDate(value: unknown) {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function asString(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : null;
}

function normalizeStatus(status: string) {
  if (status === "trialing") return "on_trial";
  if (status === "canceled") return "cancelled";
  return status;
}

export async function POST(request: NextRequest) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });

  const raw = await request.text();
  const signature = request.headers.get("paddle-signature") ?? "";
  if (!signature || !validSignature(raw, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: {
    event_type?: string;
    data?: Record<string, unknown>;
  };
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = payload.event_type ?? "";
  if (!event.startsWith("subscription.")) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const data = payload.data ?? {};
  const custom = (data.custom_data ?? {}) as Record<string, unknown>;
  const customerId = asString(data.customer_id);
  let userId = asString(custom.user_id);

  if (!userId && customerId) {
    const account = await db.billingAccount.findFirst({
      where: { customerId, provider: "paddle" },
      select: { userId: true },
    });
    userId = account?.userId ?? null;
  }
  if (!userId) {
    console.warn("Paddle webhook could not match a user", event, customerId);
    return NextResponse.json({ received: true, unmatched: true });
  }

  const subscriptionId = asString(data.id);
  const rawStatus = (asString(data.status) ?? event.split(".").pop() ?? "inactive").toLowerCase();
  const status = normalizeStatus(rawStatus);
  const billingPeriod = (data.current_billing_period ?? {}) as Record<string, unknown>;
  const scheduled = (data.scheduled_change ?? null) as Record<string, unknown> | null;
  const currentPeriodEnd = asDate(billingPeriod.ends_at) ?? asDate(data.next_billed_at);
  const scheduledCancelAt =
    scheduled && scheduled.action === "cancel" ? asDate(scheduled.effective_at) : null;
  const endsAt = scheduledCancelAt ?? (status === "cancelled" ? currentPeriodEnd : null);
  const renewsAt = asDate(data.next_billed_at);
  const items = Array.isArray(data.items) ? data.items : [];
  const firstItem = (items[0] ?? {}) as { price?: { id?: string; product_id?: string } };
  const priceId = firstItem.price?.id ?? null;
  const productId = firstItem.price?.product_id ?? null;
  const billingCycle = (data.billing_cycle ?? {}) as Record<string, unknown>;
  const interval = billingCycle.interval === "year" ? "yearly" : billingCycle.interval === "month" ? "monthly" : null;

  const existing = await db.billingAccount.findUnique({ where: { userId } });
  if (existing && existing.provider !== "paddle" && existing.subscriptionId) {
    // Do not let a Paddle event clobber an active legacy Lemon Squeezy subscription.
    return NextResponse.json({ received: true, ignored: "legacy provider" });
  }

  const update = {
    provider: "paddle",
    customerId,
    subscriptionId,
    variantId: priceId,
    productId,
    status,
    plan: isBillingEntitled({ status, endsAt, currentPeriodEnd, renewsAt }) ? "pro" : "free",
    interval,
    currentPeriodEnd,
    renewsAt,
    endsAt,
    trialEndsAt: status === "on_trial" ? currentPeriodEnd : null,
    updateUrl: null,
    cancelUrl: null,
  };

  await db.billingAccount.upsert({
    where: { userId },
    create: { userId, ...update },
    update,
  });

  return NextResponse.json({ received: true });
}
