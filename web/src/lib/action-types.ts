import type { ItemType, PeriodType, SessionSource } from "@prisma/client";
import type { TimerSnapshot } from "./types";

export const UNASSIGNED_ITEM_ID = "__unassigned__";

export type ActionResult = { ok: true; id?: string; message?: string } | { ok: false; error: string };

export type TimerActionResult =
  | { ok: true; timer: TimerSnapshot | null }
  | { ok: true; conflict: true; timer: TimerSnapshot }
  | { ok: false; error: string };

export type ItemInput = {
  id?: string;
  name: string;
  type: ItemType | null;
  parentId: string | null;
  description?: string;
  color?: string | null;
  icon?: string | null;
  billable?: boolean | null;
  hourlyRateCents?: number | null;
};

export type GoalInput = {
  id?: string;
  itemId: string;
  itemIds?: string[];
  name?: string;
  targetMinutes: number;
  periodType: PeriodType;
  daysOfWeek: number[];
  startDate: string;
  endDate?: string | null;
  reminder?: boolean;
};

export type SessionInput = {
  id?: string;
  itemId: string;
  date: string;
  startTime?: string;
  durationMinutes: number;
  description?: string;
  source?: SessionSource;
  billable?: boolean;
  hourlyRateCents?: number | null;
  /** Timezone the date and startTime were entered in; defaults to the saved user timezone. */
  timezone?: string;
};

export type ProfileInput = {
  name: string;
  email: string;
  currentPassword?: string;
};

export type WorkspaceInput = {
  name: string;
  icon?: string;
  currency?: string;
  defaultHourlyRateCents?: number | null;
};

export type PreferencesInput = {
  timezone: string;
  weekStartsOn: number;
  weekendDays: number[];
  theme: "light" | "dark" | "system";
  timerReminderEnabled?: boolean;
  timerReminderMinutes?: number;
  timerReminderRepeatMinutes?: number;
};

export type InvoiceInput = {
  itemId?: string | null;
  from: string;
  to: string;
  businessName?: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  clientPhone?: string;
  issueDate: string;
  dueDate: string;
  notes?: string;
};

export type InvoiceItemInput = {
  description: string;
  projectName?: string | null;
  workDate?: string | null;
  quantity: number;
  hourlyRateCents: number;
};

export type InvoiceCustomizationInput = {
  id: string;
  number: string;
  template: string;
  projectName?: string | null;
  logo?: string | null;
  businessName: string;
  businessEmail?: string | null;
  businessAddress?: string | null;
  businessPhone?: string | null;
  businessWebsite?: string | null;
  businessTaxId?: string | null;
  clientName: string;
  clientEmail?: string | null;
  clientAddress?: string | null;
  clientPhone?: string | null;
  currency: string;
  issueDate: string;
  dueDate: string;
  notes?: string | null;
  terms?: string | null;
  footer?: string | null;
  discountLabel?: string | null;
  discountCents: number;
  taxLabel?: string | null;
  taxRateBps: number;
  items: InvoiceItemInput[];
};
