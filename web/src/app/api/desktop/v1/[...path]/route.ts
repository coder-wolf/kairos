import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  base64urlSha256,
  jsonError,
  newSecret,
  requireDevice,
  sha256Hex,
} from "@/lib/desktop/auth";
import {
  desktopArchiveItem,
  desktopCreateItem,
  desktopCreateSession,
  desktopDeleteSession,
  desktopItems,
  desktopMe,
  desktopUpdatePreferences,
  desktopPauseTimer,
  desktopRestoreItem,
  desktopResumeTimer,
  desktopSavePomodoro,
  desktopSessions,
  desktopStartTimer,
  desktopStopTimer,
  desktopTimer,
  desktopUpdateItem,
  desktopUpdateSession,
  desktopUpdateTimer,
} from "@/lib/desktop/service";
import { revalidateApp } from "@/lib/authz";
import { deleteAccountForUser } from "@/lib/account-deletion";
import {
  GOOGLE_PLAY_PRODUCT_IDS,
  getPlaySubscription,
  googlePlayConfigured,
  playObfuscatedAccountId,
  playSubscriptionToBilling,
} from "@/lib/google-play";
import { getPlanForUser } from "@/lib/billing";
import { desktopGoals } from "@/lib/desktop/goals";
import { toDateKey } from "@/lib/time";
import { isBillingEntitled } from "@/lib/plan";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ path?: string[] }> };

function pathOf(parts?: string[]) {
  return (parts ?? []).join("/");
}

function isError(value: unknown): value is { error: string; status?: number } {
  return Boolean(value && typeof value === "object" && "error" in value);
}

export async function GET(request: Request, ctx: Ctx) {
  const path = pathOf((await ctx.params).path);
  const url = new URL(request.url);

  if (path === "health") {
    return NextResponse.json({ ok: true, service: "kairos-desktop", version: 1 });
  }

  // Public endpoint: exchange a one-time handoff code for a device token.
  if (path === "handoff/exchange") {
    return handleExchange(request);
  }

  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);
  const { user, workspace } = auth;

  if (path === "me") {
    const result = await desktopMe(user.id, workspace.id);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    return NextResponse.json(result);
  }

  if (path === "items") {
    return NextResponse.json(await desktopItems(workspace.id));
  }

  if (path === "timer") {
    return NextResponse.json(await desktopTimer(user.id));
  }

  if (path === "goals") {
    const requested = url.searchParams.get("month") ?? "";
    const month = /^\d{4}-\d{2}$/.test(requested)
      ? requested
      : toDateKey(new Date(), user.timezone).slice(0, 7);
    return NextResponse.json(
      await desktopGoals({
        workspaceId: workspace.id,
        timezone: user.timezone,
        weekStartsOn: user.weekStartsOn,
        weekendDays: user.weekendDays,
        month,
      }),
    );
  }

  if (path === "sessions") {
    const from = new Date(url.searchParams.get("from") ?? "");
    const to = new Date(url.searchParams.get("to") ?? "");
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      return jsonError("Choose a valid date range.");
    }
    return NextResponse.json(await desktopSessions(workspace.id, from, to));
  }

  return jsonError("Not found.", 404);
}

export async function POST(request: Request, ctx: Ctx) {
  const path = pathOf((await ctx.params).path);

  if (path === "handoff/exchange") {
    return handleExchange(request);
  }

  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);
  const { record, user, workspace } = auth;

  if (path === "items") {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      parentId?: string | null;
      color?: string | null;
      icon?: string | null;
      description?: string | null;
      type?: string | null;
      billable?: boolean | null;
      hourlyRateCents?: number | null;
    };
    const result = await desktopCreateItem(user.id, workspace.id, body);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    revalidateApp();
    return NextResponse.json(result);
  }

  if (path.startsWith("items/") && path.endsWith("/archive")) {
    const id = path.slice("items/".length, -"/archive".length);
    if (!id) return jsonError("Missing project.", 404);
    const result = await desktopArchiveItem(user.id, workspace.id, id);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    revalidateApp();
    return NextResponse.json(result);
  }

  if (path.startsWith("items/") && path.endsWith("/restore")) {
    const id = path.slice("items/".length, -"/restore".length);
    if (!id) return jsonError("Missing project.", 404);
    const result = await desktopRestoreItem(user.id, workspace.id, id);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    revalidateApp();
    return NextResponse.json(result);
  }

  if (path === "timer/start") {
    const body = (await request.json().catch(() => ({}))) as {
      itemId?: string | null;
      description?: string;
      elapsedSeconds?: number;
      billable?: boolean;
    };
    const result = await desktopStartTimer(
      user.id,
      workspace.id,
      body.itemId,
      body.description,
      body.elapsedSeconds ?? 0,
      body.billable,
    );
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    return NextResponse.json(result);
  }

  if (path === "timer/pause") {
    return NextResponse.json(await desktopPauseTimer(user.id));
  }

  if (path === "timer/resume") {
    return NextResponse.json(await desktopResumeTimer(user.id));
  }

  if (path === "timer/stop") {
    const result = await desktopStopTimer(user.id);
    return NextResponse.json({ timer: result.timer, session: result.session?.id ?? null });
  }

  if (path === "sessions") {
    const body = (await request.json().catch(() => null)) as {
      itemId?: string | null;
      startTime?: string;
      endTime?: string;
      description?: string;
      billable?: boolean;
      hourlyRateCents?: number | null;
    } | null;
    if (!body?.startTime || !body?.endTime) return jsonError("Choose a valid time range.");
    const result = await desktopCreateSession(user.id, workspace.id, {
      itemId: body.itemId,
      startTime: body.startTime,
      endTime: body.endTime,
      description: body.description,
      billable: body.billable,
      hourlyRateCents: body.hourlyRateCents,
    });
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    revalidateApp();
    return NextResponse.json(result);
  }

  if (path === "pomodoro/sessions") {
    const body = (await request.json().catch(() => null)) as {
      itemId?: string | null;
      startTime?: string;
      endTime?: string;
      description?: string;
      billable?: boolean;
    } | null;
    if (!body?.startTime || !body?.endTime) return jsonError("Choose a valid focus block.");
    const result = await desktopSavePomodoro(user.id, workspace.id, {
      itemId: body.itemId,
      startTime: body.startTime,
      endTime: body.endTime,
      description: body.description,
      billable: body.billable,
    });
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    return NextResponse.json(result);
  }

  if (path === "devices/revoke") {
    await db.desktopToken.update({ where: { id: record.id }, data: { revokedAt: new Date() } });
    return NextResponse.json({ ok: true });
  }

  if (path === "billing/verify-play") {
    const body = (await request.json().catch(() => null)) as {
      purchaseToken?: string;
      productId?: string;
    } | null;
    if (!body?.purchaseToken || body.purchaseToken.length < 10 || body.purchaseToken.length > 4000) {
      return jsonError("Missing purchase token.", 400);
    }
    if (!body.productId || !GOOGLE_PLAY_PRODUCT_IDS.includes(body.productId)) {
      return jsonError("Unknown product.", 400);
    }
    if (!googlePlayConfigured()) {
      return jsonError("Google Play billing isn't configured on the server yet.", 503);
    }

    let row;
    try {
      const purchase = await getPlaySubscription(body.purchaseToken);
      const obfuscated = purchase.externalAccountIdentifiers?.obfuscatedExternalAccountId?.trim();
      if (obfuscated && obfuscated !== playObfuscatedAccountId(user.id)) {
        return jsonError("This purchase belongs to a different account.", 403);
      }
      row = playSubscriptionToBilling(purchase, body.purchaseToken, user.email);
    } catch (error) {
      console.error("Google Play verification failed", error);
      return jsonError("Google Play couldn't verify this purchase.", 502);
    }
    if (row.productId !== body.productId) {
      return jsonError("This purchase is for a different product.", 400);
    }

    // Never downgrade an entitled web (Polar) subscription because of an
    // expired Play purchase the client happened to restore.
    const existing = await db.billingAccount.findUnique({ where: { userId: user.id } });
    if (existing && existing.provider !== "google_play" && isBillingEntitled(existing) && row.plan !== "pro") {
      const plan = await getPlanForUser(user.id);
      return NextResponse.json({ ok: true, plan: { plan: plan.plan, isPro: plan.isPro } });
    }

    await db.billingAccount.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...row },
      update: row,
    });
    revalidateApp();
    const plan = await getPlanForUser(user.id);
    return NextResponse.json({
      ok: true,
      plan: {
        plan: plan.plan,
        isPro: plan.isPro,
        provider: row.provider,
        status: row.status,
        currentPeriodEnd: row.currentPeriodEnd?.toISOString() ?? null,
      },
    });
  }

  return jsonError("Not found.", 404);
}

export async function PATCH(request: Request, ctx: Ctx) {
  const path = pathOf((await ctx.params).path);
  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);

  if (path === "preferences") {
    const body = (await request.json().catch(() => ({}))) as {
      timezone?: string;
      timerReminderEnabled?: boolean;
      timerReminderMinutes?: number;
      timerReminderRepeatMinutes?: number;
    };
    const result = await desktopUpdatePreferences(auth.user.id, body);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    return NextResponse.json(result);
  }

  if (path.startsWith("items/")) {
    const id = path.slice("items/".length);
    if (!id) return jsonError("Missing project.", 404);
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      parentId?: string | null;
      color?: string | null;
      icon?: string | null;
      description?: string | null;
      type?: string | null;
      billable?: boolean | null;
      hourlyRateCents?: number | null;
    };
    const result = await desktopUpdateItem(auth.workspace.id, id, body);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    revalidateApp();
    return NextResponse.json(result);
  }

  if (path === "timer") {
    const body = (await request.json().catch(() => ({}))) as {
      itemId?: string | null;
      description?: string;
      elapsedSeconds?: number;
      billable?: boolean;
    };
    const result = await desktopUpdateTimer(auth.user.id, auth.workspace.id, body);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    return NextResponse.json(result);
  }

  if (path.startsWith("sessions/")) {
    const id = path.slice("sessions/".length);
    if (!id) return jsonError("Missing entry.", 404);
    const body = (await request.json().catch(() => ({}))) as {
      itemId?: string | null;
      startTime?: string;
      endTime?: string;
      description?: string;
      billable?: boolean;
      hourlyRateCents?: number | null;
    };
    const result = await desktopUpdateSession(auth.user.id, auth.workspace.id, id, body);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    revalidateApp();
    return NextResponse.json(result);
  }

  return jsonError("Not found.", 404);
}

export async function DELETE(request: Request, ctx: Ctx) {
  const path = pathOf((await ctx.params).path);
  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);

  if (path === "account") {
    // In-app account deletion (Google Play requirement). Authorized by the
    // device token; the client must confirm explicitly before calling.
    await deleteAccountForUser(auth.user.id);
    return NextResponse.json({ ok: true });
  }

  if (path.startsWith("sessions/")) {
    const id = path.slice("sessions/".length);
    if (!id) return jsonError("Missing entry.", 404);
    const result = await desktopDeleteSession(auth.workspace.id, id);
    if (isError(result)) return jsonError(result.error, result.status ?? 400);
    revalidateApp();
    return NextResponse.json(result);
  }

  return jsonError("Not found.", 404);
}

async function handleExchange(request: Request) {
  if (request.method !== "POST") return jsonError("Use POST.", 405);

  const body = (await request.json().catch(() => null)) as {
    code?: string;
    verifier?: string;
  } | null;

  if (!body?.code || !body?.verifier) return jsonError("Missing handoff code or verifier.");
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(body.verifier)) return jsonError("Invalid verifier.");

  const handoff = await db.desktopHandoff.findUnique({
    where: { codeHash: sha256Hex(body.code) },
    include: { user: { include: { workspace: true } } },
  });

  if (!handoff || handoff.usedAt || handoff.expiresAt <= new Date()) {
    return jsonError("This sign-in code is no longer valid. Start again from the app.", 400);
  }
  if (handoff.challenge !== base64urlSha256(body.verifier)) {
    return jsonError("This sign-in code does not match this device.", 400);
  }

  const token = newSecret("kdt");

  await db.$transaction([
    db.desktopHandoff.update({ where: { id: handoff.id }, data: { usedAt: new Date() } }),
    db.desktopToken.create({
      data: {
        userId: handoff.userId,
        name: handoff.deviceName,
        tokenHash: sha256Hex(token),
      },
    }),
  ]);

  return NextResponse.json({
    token,
    user: { id: handoff.user.id, name: handoff.user.name, email: handoff.user.email },
    workspace: handoff.user.workspace
      ? { id: handoff.user.workspace.id, name: handoff.user.workspace.name }
      : null,
  });
}
