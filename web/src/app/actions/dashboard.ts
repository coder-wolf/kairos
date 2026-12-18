"use server";

import { getAppContext } from "@/lib/dal";
import { getSessionsWindow } from "@/lib/queries";
import { buildRhythmBreakdown, rhythmRange, type RhythmKind } from "@/lib/rhythm";
import type { RhythmBreakdown } from "@/lib/rhythm-types";

export async function getRhythmBreakdown(kind: RhythmKind, offset: number): Promise<RhythmBreakdown> {
  const { user, items } = await getAppContext();
  const now = new Date();
  const { range } = rhythmRange(kind, offset, user.timezone, user.weekStartsOn, now);
  const sessions = await getSessionsWindow(user.workspace.id, range.prevStart, range.end);

  return buildRhythmBreakdown({
    kind,
    offset,
    items,
    sessions,
    timezone: user.timezone,
    weekStartsOn: user.weekStartsOn,
    now,
  });
}
