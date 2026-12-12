import { NextResponse } from "next/server";
import { getAppContext, toSessionRows } from "@/lib/dal";
import { getSessionsWindow } from "@/lib/queries";
import { addDaysToKey, startOfDayKey } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { user, items } = await getAppContext();
  const date = new URL(request.url).searchParams.get("date") ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Choose a valid date." }, { status: 400 });
  }

  const start = startOfDayKey(date, user.timezone);
  const end = startOfDayKey(addDaysToKey(date, 1), user.timezone);
  const sessions = await getSessionsWindow(user.workspace.id, start, end);

  return NextResponse.json({ sessions: toSessionRows(sessions, items) });
}
