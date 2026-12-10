import { NextResponse } from "next/server";
import { requireDevice, jsonError } from "@/lib/desktop/auth";
import { mobileGoals, createMobileGoal } from "@/lib/mobile/goals";
import { revalidateApp } from "@/lib/authz";
import { toDateKey } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);
  const url = new URL(request.url);
  const today = toDateKey(new Date(), auth.user.timezone);
  const month = /^\d{4}-\d{2}$/.test(url.searchParams.get("month") ?? "")
    ? (url.searchParams.get("month") as string)
    : today.slice(0, 7);
  const result = await mobileGoals({
    workspaceId: auth.workspace.id,
    timezone: auth.user.timezone,
    weekStartsOn: auth.user.weekStartsOn,
    month,
  });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const auth = await requireDevice(request);
  if (!auth) return jsonError("Unauthorized.", 401);
  const body = (await request.json().catch(() => ({}))) as {
    name?: string;
    itemIds?: string[];
    targetSeconds?: number;
    periodType?: string;
    daysOfWeek?: number[];
    startDate?: string;
    endDate?: string | null;
    reminder?: boolean;
  };
  const result = await createMobileGoal({
    userId: auth.user.id,
    workspaceId: auth.workspace.id,
    timezone: auth.user.timezone,
    body,
  });
  if ("error" in result && result.error) return jsonError(result.error, 400);
  revalidateApp();
  return NextResponse.json(result);
}
