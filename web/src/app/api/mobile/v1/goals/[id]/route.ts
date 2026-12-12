import { NextResponse } from "next/server";
import { jsonError, requireDevice } from "@/lib/desktop/auth";
import { mobileGoals, updateMobileGoal } from "@/lib/mobile/goals";
import { revalidateApp } from "@/lib/authz";
import { toDateKey } from "@/lib/time";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);
  const { id } = await ctx.params;
  const month = /^\d{4}-\d{2}$/.test(new URL(request.url).searchParams.get("month") ?? "")
    ? (new URL(request.url).searchParams.get("month") as string)
    : toDateKey(new Date(), auth.user.timezone).slice(0, 7);
  const result = await mobileGoals({
    workspaceId: auth.workspace.id,
    timezone: auth.user.timezone,
    weekStartsOn: auth.user.weekStartsOn,
    month,
  });
  const goal = result.goals.find((entry) => entry.id === id);
  if (!goal) return jsonError("Goal not found.", 404);
  return NextResponse.json(goal);
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);
  const { id } = await ctx.params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const result = await updateMobileGoal({
    workspaceId: auth.workspace.id,
    id,
    body: body as never,
  });
  if ("error" in result && result.error) return jsonError(result.error, 400);
  revalidateApp();
  return NextResponse.json(result);
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);
  const { id } = await ctx.params;
  const goal = await db.goal.findFirst({ where: { id, workspaceId: auth.workspace.id } });
  if (!goal) return jsonError("Goal not found.", 404);
  await db.goal.update({ where: { id }, data: { status: "ARCHIVED" } });
  revalidateApp();
  return NextResponse.json({ ok: true });
}
