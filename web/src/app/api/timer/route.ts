import { NextResponse } from "next/server";
import { requireWorkspace } from "@/lib/authz";
import { getTimer, snapshot } from "@/lib/timer-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const { user } = await requireWorkspace();
  return NextResponse.json({ timer: snapshot(await getTimer(user.id)) });
}
