"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { formatInTimeZone } from "date-fns-tz";
import { Clock, NotebookPen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createSession, deleteSession, updateSession } from "@/app/actions/sessions";
import { UNASSIGNED_ITEM_ID } from "@/lib/action-types";
import { ConfirmDialog } from "@/components/dialogs/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { flattenItemOptions } from "@/lib/item-options";
import type { ItemOption, SessionRow } from "@/lib/types";
import { cn, formatDuration } from "@/lib/utils";
import {
  calculateBillableAmount,
  centsToDollarInput,
  dollarsToCents,
  formatHourlyRate,
  formatMoney,
  resolveItemBilling,
} from "@/lib/billing-rates";

type ManualTimeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: ItemOption[];
  initial?: SessionRow | null;
  defaultItemId?: string;
  defaultDate?: string;
  defaultStartTime?: string;
  defaultDurationMinutes?: number;
  timezone: string;
  todayKey: string;
  currency: string;
  defaultHourlyRateCents: number | null;
};

export function ManualTimeDialog(props: ManualTimeDialogProps) {
  if (!props.open) return null;
  return (
    <ManualTimeDialogBody
      key={`${props.initial?.id ?? "new"}-${props.defaultItemId ?? ""}-${props.defaultDate ?? ""}-${props.defaultStartTime ?? ""}-${props.defaultDurationMinutes ?? ""}`}
      {...props}
    />
  );
}

function ManualTimeDialogBody({
  onOpenChange,
  items,
  initial,
  defaultItemId,
  defaultDate,
  defaultStartTime,
  defaultDurationMinutes,
  timezone,
  todayKey,
  currency,
  defaultHourlyRateCents,
}: ManualTimeDialogProps) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const initialSeconds = initial ? initial.durationSeconds : Math.round((defaultDurationMinutes ?? 30) * 60);
  const systemItemId = items.find((item) => item.isSystem)?.id;
  const hasSystemItem = Boolean(systemItemId);
  const initialItemId = initial
    ? initial.itemId === systemItemId
      ? UNASSIGNED_ITEM_ID
      : initial.itemId
    : defaultItemId ?? (hasSystemItem ? UNASSIGNED_ITEM_ID : "");
  const [itemId, setItemId] = React.useState(initialItemId);
  const initialBilling = resolveItemBilling(
    items,
    initialItemId === UNASSIGNED_ITEM_ID ? null : initialItemId,
    { currency, defaultHourlyRateCents },
  );
  const [billable, setBillable] = React.useState(initial ? initial.billable : initialBilling.billable);
  const [hourlyRate, setHourlyRate] = React.useState(
    centsToDollarInput(initial ? (initial.hourlyRateCents ?? initialBilling.hourlyRateCents) : initialBilling.hourlyRateCents),
  );
  const [date, setDate] = React.useState(
    initial ? formatInTimeZone(new Date(initial.startTime), timezone, "yyyy-MM-dd") : defaultDate ?? todayKey,
  );
  const [startTime, setStartTime] = React.useState(
    initial ? formatInTimeZone(new Date(initial.startTime), timezone, "HH:mm") : defaultStartTime ?? "",
  );
  const [hours, setHours] = React.useState(String(Math.floor(initialSeconds / 3600)));
  const [minutes, setMinutes] = React.useState(String(Math.floor((initialSeconds % 3600) / 60)));
  const [seconds, setSeconds] = React.useState(String(initialSeconds % 60));
  const [description, setDescription] = React.useState(initial?.description ?? "");
  const [error, setError] = React.useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const itemOptions = flattenItemOptions(items);
  const totalSeconds = Math.max(0, Math.round(Number(hours || 0) * 3600 + Number(minutes || 0) * 60 + Number(seconds || 0)));
  const selectedBilling = resolveItemBilling(
    items,
    itemId === UNASSIGNED_ITEM_ID ? null : itemId,
    { currency, defaultHourlyRateCents },
  );
  const parsedHourlyRateCents = hourlyRate.trim() ? dollarsToCents(hourlyRate) : null;
  const effectiveHourlyRateCents =
    hourlyRate.trim() !== "" ? parsedHourlyRateCents : selectedBilling.hourlyRateCents;
  const previewAmountCents = calculateBillableAmount(totalSeconds, effectiveHourlyRateCents, billable);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (hourlyRate.trim() && parsedHourlyRateCents === null) {
      setError("Enter a valid hourly rate.");
      return;
    }
    startTransition(async () => {
      const payload = {
        id: initial?.id,
        itemId,
        date,
        startTime: startTime || undefined,
        durationMinutes: totalSeconds / 60,
        description,
        timezone,
        billable,
        hourlyRateCents: hourlyRate.trim() ? parsedHourlyRateCents : null,
      };
      const result = initial ? await updateSession(payload) : await createSession(payload);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(initial ? "Time entry updated" : `Added ${formatDuration(totalSeconds, { showSeconds: true })}`);
      onOpenChange(false);
      router.refresh();
    });
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? "Edit time entry" : "Add time"}</DialogTitle>
          <DialogDescription>
            Record time after the fact. It rolls up through every parent item automatically and updates any goals it
            touches.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <Field label="Item">
            <Select
              value={itemId}
              onChange={(event) => {
                const nextId = event.target.value;
                setItemId(nextId);
                const nextBilling = resolveItemBilling(
                  items,
                  nextId === UNASSIGNED_ITEM_ID ? null : nextId,
                  { currency, defaultHourlyRateCents },
                );
                setBillable(nextBilling.billable);
                setHourlyRate(centsToDollarInput(nextBilling.hourlyRateCents));
              }}
              required
            >
              <option value="" disabled>
                Choose an item
              </option>
              <option value={UNASSIGNED_ITEM_ID}>Unassigned</option>
              {itemOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {"— ".repeat(option.depth)}
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date">
              <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
            </Field>
            <Field label="Start time" hint="Optional. Defaults to midday.">
              <Input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
            </Field>
          </div>

          <div className="rounded-xl border border-border bg-surface-2/50 p-4">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              <Clock className="h-3.5 w-3.5" /> Duration
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  min="0"
                  max="24"
                  value={hours}
                  onChange={(event) => setHours(event.target.value)}
                  className="w-20"
                  aria-label="Hours"
                />
                <span className="text-sm font-semibold text-muted">h</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  min="0"
                  max="59"
                  step="1"
                  value={minutes}
                  onChange={(event) => setMinutes(event.target.value)}
                  className="w-20"
                  aria-label="Minutes"
                />
                <span className="text-sm font-semibold text-muted">m</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  min="0"
                  max="59"
                  step="1"
                  value={seconds}
                  onChange={(event) => setSeconds(event.target.value)}
                  className="w-20"
                  aria-label="Seconds"
                />
                <span className="text-sm font-semibold text-muted">s</span>
              </div>
              <span className="ml-auto text-sm font-bold">{formatDuration(totalSeconds, { showSeconds: true })}</span>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface-2/50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Billing</p>
                <p className="mt-1 text-[10.5px] leading-4 text-muted-2">
                  Saved with this entry so later rate changes don&apos;t rewrite history.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={billable}
                onClick={() => setBillable((value) => !value)}
                className={cn(
                  "relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors",
                  billable ? "border-primary bg-primary/30" : "border-border bg-surface-2",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all",
                    billable ? "left-[22px] bg-primary" : "left-0.5 bg-muted",
                  )}
                />
              </button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr] sm:items-end">
              <Field label={`Hourly rate (${currency})`} hint="Leave blank to use the project's inherited rate.">
                <Input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={hourlyRate}
                  onChange={(event) => setHourlyRate(event.target.value)}
                  placeholder="Inherited"
                />
              </Field>
              <div className="rounded-lg border border-border/70 bg-surface px-3 py-2">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2">
                  Billable amount
                </p>
                <p className="mt-0.5 text-[15px] font-extrabold tracking-[-0.02em]">
                  {formatMoney(previewAmountCents, currency)}
                </p>
                <p className="text-[9px] text-muted-2">
                  {billable ? formatHourlyRate(effectiveHourlyRateCents, currency) : `Non-billable · ${formatHourlyRate(effectiveHourlyRateCents, currency)}`}
                </p>
              </div>
            </div>
          </div>

          <Field label="Description">
            <div className="relative">
              <NotebookPen className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-2" />
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What did you work on?"
                maxLength={280}
                className="min-h-20 pl-9"
              />
            </div>
          </Field>

          {error ? (
            <p className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}

          <DialogFooter className="sm:justify-between">
            {initial ? (
              <Button
                type="button"
                variant="ghost"
                className="gap-1.5 text-danger hover:bg-danger-soft hover:text-danger"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete entry
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={pending} disabled={!itemId || totalSeconds < 1}>
                {initial ? "Save changes" : "Add time"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>

      {initial ? (
        <ConfirmDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          title="Delete this time entry?"
          description={`${formatDuration(initial.durationSeconds, { showSeconds: true })} on ${initial.itemName} will be removed. Parent totals and goals will update immediately.`}
          confirmLabel="Delete entry"
          destructive
          onConfirm={async () => {
            const result = await deleteSession(initial.id);
            if (result.ok) {
              toast.success("Time entry deleted");
              setConfirmDelete(false);
              onOpenChange(false);
              router.refresh();
            }
            return result;
          }}
        />
      ) : null}
    </Dialog>
  );
}
