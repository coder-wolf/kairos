"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  deleteAccount,
  updatePassword,
  updatePreferences,
  updateProfile,
  updateWorkspace,
} from "@/app/actions/settings";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import type { UserSummary } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CURRENCIES, centsToDollarInput, dollarsToCents } from "@/lib/billing-rates";
import { applyTheme } from "@/lib/theme";

function useSaver() {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  return {
    pending,
    save: (
      action: () => Promise<{ ok: boolean; error?: string; message?: string }>,
      success: string,
      onSuccess?: () => void,
    ) => {
      startTransition(async () => {
        const result = await action();
        if (!result.ok) {
          toast.error(result.error ?? "Something went wrong.");
          return;
        }
        toast.success(result.message ?? success);
        onSuccess?.();
        router.refresh();
      });
    },
  };
}

export function ProfileForm({ user, hasPassword = true }: { user: UserSummary; hasPassword?: boolean }) {
  const { pending, save } = useSaver();
  const [name, setName] = React.useState(user.name);
  const [email, setEmail] = React.useState(user.email);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const emailChanged = email.trim().toLowerCase() !== user.email;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save(() => updateProfile({ name, email, currentPassword }), "Profile updated");
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input value={name} onChange={(event) => setName(event.target.value)} required />
        </Field>
        <Field label="Email">
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </Field>
      </div>
      {emailChanged && hasPassword ? (
        <Field label="Current password" hint="Required to confirm an email change.">
          <Input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
        </Field>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" loading={pending}>
          Save profile
        </Button>
      </div>
    </form>
  );
}

export function WorkspaceForm({ user }: { user: UserSummary }) {
  const { pending, save } = useSaver();
  const [name, setName] = React.useState(user.workspace.name);
  const [icon, setIcon] = React.useState(user.workspace.icon ?? "🌿");
  const [currency, setCurrency] = React.useState(user.workspace.currency);
  const [defaultRate, setDefaultRate] = React.useState(
    centsToDollarInput(user.workspace.defaultHourlyRateCents),
  );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const defaultHourlyRateCents = dollarsToCents(defaultRate);
        if (defaultRate.trim() && defaultHourlyRateCents === null) {
          toast.error("Enter a valid default hourly rate.");
          return;
        }
        save(
          () => updateWorkspace({ name, icon, currency, defaultHourlyRateCents }),
          "Workspace updated",
        );
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-[90px_1fr]">
        <Field label="Icon">
          <Input
            value={icon}
            onChange={(event) => setIcon(event.target.value)}
            maxLength={4}
            className="text-center text-xl"
          />
        </Field>
        <Field label="Workspace name">
          <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={48} required />
        </Field>
      </div>
      <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
        <Field label="Currency" hint="Used for all billable amounts in this workspace.">
          <Select value={currency} onChange={(event) => setCurrency(event.target.value)}>
            {CURRENCIES.map((entry) => (
              <option key={entry.code} value={entry.code}>
                {entry.code} · {entry.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Default hourly rate"
          hint="Fallback when a project and its parents don't set a rate. Leave blank for none."
        >
          <Input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={defaultRate}
            onChange={(event) => setDefaultRate(event.target.value)}
            placeholder="0.00"
          />
        </Field>
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={pending}>
          Save workspace
        </Button>
      </div>
    </form>
  );
}

type NotificationStatus = NotificationPermission | "unsupported";

// `Notification.permission` is owned by the browser, not React state.
// Reading it through useSyncExternalStore keeps the server snapshot
// ("default") stable during hydration and still reflects the permission
// after the user responds to the prompt.
const notificationPermissionStore = (() => {
  const listeners = new Set<() => void>();
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    emit() {
      for (const listener of listeners) listener();
    },
    getSnapshot(): NotificationStatus {
      if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
      return Notification.permission;
    },
    getServerSnapshot(): NotificationStatus {
      return "default";
    },
  };
})();

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

export function PreferencesForm({ user }: { user: UserSummary }) {
  const { pending, save } = useSaver();
  const [timezone, setTimezone] = React.useState(user.timezone);
  const [weekStartsOn, setWeekStartsOn] = React.useState(String(user.weekStartsOn));
  const [weekendDays, setWeekendDays] = React.useState<number[]>(user.weekendDays);
  const [theme, setTheme] = React.useState(user.theme);
  const [reminderEnabled, setReminderEnabled] = React.useState(user.timerReminderEnabled);
  const [reminderMinutes, setReminderMinutes] = React.useState(String(user.timerReminderMinutes));
  const [reminderRepeat, setReminderRepeat] = React.useState(String(user.timerReminderRepeatMinutes));
  const notificationPermission = React.useSyncExternalStore(
    notificationPermissionStore.subscribe,
    notificationPermissionStore.getSnapshot,
    notificationPermissionStore.getServerSnapshot,
  );

  const requestNotifications = () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    void Notification.requestPermission().then(() => notificationPermissionStore.emit());
  };

  const zones = React.useMemo(() => {
    try {
      return Intl.supportedValuesOf("timeZone");
    } catch {
      return [
        "UTC",
        "America/New_York",
        "America/Chicago",
        "America/Denver",
        "America/Los_Angeles",
        "Europe/London",
        "Europe/Berlin",
        "Asia/Tokyo",
        "Australia/Sydney",
      ];
    }
  }, []);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save(
          () =>
            updatePreferences({
              timezone,
              weekStartsOn: Number(weekStartsOn),
              weekendDays,
              theme: theme as "light" | "dark" | "system",
              timerReminderEnabled: reminderEnabled,
              timerReminderMinutes: Number(reminderMinutes),
              timerReminderRepeatMinutes: Number(reminderRepeat),
            }),
          "Preferences saved",
        );
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Timezone" hint="Detected from your browser automatically. All periods, dates, and streaks use this timezone.">
          <Select value={timezone} onChange={(event) => setTimezone(event.target.value)}>
            {zones.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Week starts on" hint="Used for weekly goals and calendar views.">
          <Select value={weekStartsOn} onChange={(event) => setWeekStartsOn(event.target.value)}>
            <option value="1">Monday</option>
            <option value="0">Sunday</option>
            <option value="6">Saturday</option>
          </Select>
        </Field>
      </div>

      <Field label="Weekend days" hint="Shaded differently on the calendar and goals grid.">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Weekend days">
          {[
            { value: 0, label: "Sun" },
            { value: 1, label: "Mon" },
            { value: 2, label: "Tue" },
            { value: 3, label: "Wed" },
            { value: 4, label: "Thu" },
            { value: 5, label: "Fri" },
            { value: 6, label: "Sat" },
          ].map((day) => {
            const active = weekendDays.includes(day.value);
            return (
              <button
                key={day.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setWeekendDays((current) =>
                    current.includes(day.value)
                      ? current.filter((value) => value !== day.value)
                      : [...current, day.value],
                  )
                }
                className={cn(
                  "h-9 min-w-11 rounded-lg border px-2 text-[11px] font-bold transition-colors",
                  active
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border bg-surface text-muted hover:bg-surface-2 hover:text-text",
                )}
              >
                {day.label}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="Appearance">
        <div className="grid grid-cols-3 gap-2">
          {THEMES.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                setTheme(option.value);
                applyTheme(option.value);
              }}
              className={cn(
                "h-10 rounded-xl border text-[12px] font-semibold capitalize transition-colors",
                theme === option.value
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border bg-surface text-muted hover:bg-surface-2 hover:text-text",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </Field>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold">Long-timer reminder</p>
            <p className="mt-1 text-[10.5px] leading-4 text-muted">
              Get a notification when a running timer passes your threshold, with an option to stop it.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reminderEnabled}
            onClick={() => setReminderEnabled((value) => !value)}
            className={cn(
              "relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors",
              reminderEnabled ? "border-primary bg-primary/30" : "border-border bg-surface-2",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-4.5 w-4.5 rounded-full transition-all",
                reminderEnabled ? "left-[22px] bg-primary" : "left-0.5 bg-muted",
              )}
            />
          </button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Remind me after" hint="Counts running time only.">
            <Select
              value={reminderMinutes}
              onChange={(event) => setReminderMinutes(event.target.value)}
              disabled={!reminderEnabled}
            >
              <option value="60">1 hour</option>
              <option value="90">1.5 hours</option>
              <option value="120">2 hours</option>
              <option value="180">3 hours</option>
              <option value="240">4 hours</option>
              <option value="480">8 hours</option>
            </Select>
          </Field>
          <Field label="Repeat" hint="While the timer keeps running.">
            <Select
              value={reminderRepeat}
              onChange={(event) => setReminderRepeat(event.target.value)}
              disabled={!reminderEnabled}
            >
              <option value="0">Once only</option>
              <option value="15">Every 15 minutes</option>
              <option value="30">Every 30 minutes</option>
              <option value="60">Every hour</option>
              <option value="120">Every 2 hours</option>
            </Select>
          </Field>
        </div>
        {notificationPermission !== "granted" && notificationPermission !== "unsupported" ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2.5">
            <p className="text-[10.5px] text-muted">
              Allow browser notifications so the reminder appears even when Kairos is in another tab.
            </p>
            <Button type="button" variant="secondary" onClick={requestNotifications}>
              Allow notifications
            </Button>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between rounded-xl bg-surface-2/60 px-3.5 py-3">
        <p className="text-[11px] text-muted">
          Local time now:{" "}
          <strong className="font-semibold text-text">
            {new Intl.DateTimeFormat("en-US", {
              timeZone: timezone,
              hour: "numeric",
              minute: "2-digit",
              weekday: "short",
              month: "short",
              day: "numeric",
            }).format(new Date())}
          </strong>
        </p>
        <Button type="submit" loading={pending} size="sm">
          Save preferences
        </Button>
      </div>
    </form>
  );
}

export function PasswordForm({ hasPassword = true }: { hasPassword?: boolean }) {
  const { pending, save } = useSaver();
  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [confirm, setConfirm] = React.useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (next !== confirm) {
          toast.error("The new passwords don't match.");
          return;
        }
        save(() => updatePassword(current, next), "Password changed", () => {
          setCurrent("");
          setNext("");
          setConfirm("");
        });
      }}
      className="space-y-4"
    >
      <div className={`grid gap-4 ${hasPassword ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {hasPassword ? (
          <Field label="Current password">
            <Input
              type="password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              autoComplete="current-password"
              required
            />
          </Field>
        ) : null}
        <Field label="New password">
          <Input
            type="password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </Field>
        <Field label="Confirm new password">
          <Input
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </Field>
      </div>
      <div className="flex justify-end">
        <Button type="submit" variant="outline" loading={pending}>
          {hasPassword ? "Change password" : "Set password"}
        </Button>
      </div>
    </form>
  );
}

export function DeleteAccountForm({ hasPassword = true }: { hasPassword?: boolean }) {
  const router = useRouter();
  const { pending, save } = useSaver();
  const [password, setPassword] = React.useState("");
  const [confirmation, setConfirmation] = React.useState("");
  const confirmed = confirmation === "DELETE" && (hasPassword ? password.length > 0 : true);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!confirmed) return;
        save(() => deleteAccount(password), "Account deleted", () => {
          setPassword("");
          setConfirmation("");
          router.push("/login?deleted=1");
          router.refresh();
        });
      }}
      className="space-y-4"
    >
      <p className="text-[12px] leading-5 text-muted">
        This permanently deletes your account, workspace, projects, goals, and every time entry. It cannot be
        undone. Devices signed in to Kairos will be signed out, and any active web subscription is cancelled so
        it does not renew. A subscription billed by Google Play must be cancelled in the Play Store app.
      </p>
      <div className={`grid gap-4 ${hasPassword ? "sm:grid-cols-2" : ""}`}>
        {hasPassword ? (
          <Field label="Current password" hint="Required to confirm it's you.">
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </Field>
        ) : null}
        <Field label="Type DELETE to confirm" hint="This cannot be undone.">
          <Input
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
            placeholder="DELETE"
            required
          />
        </Field>
      </div>
      <div className="flex justify-end">
        <Button type="submit" variant="danger" loading={pending} disabled={!confirmed}>
          Delete my account
        </Button>
      </div>
    </form>
  );
}
