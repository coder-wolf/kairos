import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Building2, CreditCard, Crown, Database, Download, Laptop, LogOut, Palette, ShieldCheck, UserRound, Clock3 } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { revokeDesktopDevice } from "@/app/actions/desktop";
import { DeleteAccountForm, PasswordForm, PreferencesForm, ProfileForm, WorkspaceForm } from "@/components/settings/settings-forms";
import { SettingsTimezoneSync } from "@/components/settings/settings-timezone-sync";
import { Button } from "@/components/ui/button";
import { getAppContext, getCurrentUser } from "@/lib/dal";
import { db } from "@/lib/db";
import { MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";
import { initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary-soft text-primary">{icon}</span>
          <h2 className="text-sm font-bold tracking-tight">{title}</h2>
        </div>
        <p className="mt-1 text-[11px] text-muted">{description}</p>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const [{ user }, account] = await Promise.all([getAppContext(), getCurrentUser()]);

  const [sessionCount, itemCount, goalCount, devices] = await Promise.all([
    db.timeSession.count({ where: { workspaceId: user.workspace.id } }),
    db.item.count({ where: { workspaceId: user.workspace.id } }),
    db.goal.count({ where: { workspaceId: user.workspace.id } }),
    db.desktopToken.findMany({
      where: { userId: user.id, revokedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, createdAt: true, lastUsedAt: true },
    }),
  ]);

  return (
    <div className="space-y-6 animate-fade-in">
      <SettingsTimezoneSync user={user} />
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-2">Make it yours</p>
        <h1 className="mt-1.5 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[38px]">
          Settings<span className="text-primary">.</span>
        </h1>
        <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted">
          Your profile, your workspace, your timezone. The small decisions that make every number trustworthy.
        </p>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <Section
            icon={<UserRound className="h-3.5 w-3.5" />}
            title="Profile"
            description="How you appear inside Kairos. Your email is never shared."
          >
            <ProfileForm user={user} hasPassword={Boolean(account.passwordHash)} />
          </Section>

          <Section
            icon={<Building2 className="h-3.5 w-3.5" />}
            title="Workspace"
            description="One personal workspace holds your items, goals, sessions, and analytics."
          >
            <WorkspaceForm user={user} />
          </Section>

          <Section
            icon={<Palette className="h-3.5 w-3.5" />}
            title="Preferences"
            description="Timezone and calendar boundaries affect every goal period and streak."
          >
            <PreferencesForm
              key={`${user.timezone}-${user.weekStartsOn}-${user.weekendDays.join("")}-${user.theme}-${user.timerReminderEnabled}-${user.timerReminderMinutes}-${user.timerReminderRepeatMinutes}`}
              user={user}
            />
          </Section>

          <Section
            icon={<ShieldCheck className="h-3.5 w-3.5" />}
            title="Security"
            description="Update the password that protects your workspace."
          >
            <PasswordForm hasPassword={Boolean(account.passwordHash)} />
          </Section>

          <Section
            icon={<AlertTriangle className="h-3.5 w-3.5" />}
            title="Danger zone"
            description="Permanently delete your Kairos account and all of its data. This is immediate and cannot be undone."
          >
            <DeleteAccountForm hasPassword={Boolean(account.passwordHash)} />
          </Section>

          <Section
            icon={<Laptop className="h-3.5 w-3.5" />}
            title="Connected devices"
            description="Devices signed in to the desktop app. Revoking one signs it out immediately."
          >
            {devices.length === 0 ? (
              <p className="text-[12px] text-muted">No Macs are connected. Open the Kairos app to connect one.</p>
            ) : (
              <ul className="divide-y divide-border">
                {devices.map((device) => (
                  <li key={device.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-[12px] font-semibold">{device.name}</p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        Connected {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(device.createdAt)}
                        {device.lastUsedAt
                          ? ` · Last used ${new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(device.lastUsedAt)}`
                          : ""}
                      </p>
                    </div>
                    <form action={revokeDesktopDevice}>
                      <input type="hidden" name="id" value={device.id} />
                      <Button type="submit" variant="outline" className="h-8 px-3 text-[11px]">
                        Revoke
                      </Button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div className="relative overflow-hidden border-b border-border bg-surface-2/50 px-5 py-6">
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-primary-soft blur-2xl" />
              <div className="relative flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-lg font-extrabold text-white shadow-sm">
                  {initials(user.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{user.name}</p>
                  <p className="truncate text-[11px] text-muted">{user.email}</p>
                </div>
              </div>
            </div>
            <dl className="divide-y divide-border text-[12px]">
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Workspace</dt>
                <dd className="max-w-[180px] truncate font-semibold">
                  {user.workspace.icon} {user.workspace.name}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Timezone</dt>
                <dd className="max-w-[180px] truncate font-semibold">{user.timezone}</dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Week starts</dt>
                <dd className="font-semibold">
                  {user.weekStartsOn === 1 ? "Monday" : user.weekStartsOn === 6 ? "Saturday" : "Sunday"}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Weekend days</dt>
                <dd className="max-w-[180px] truncate text-right font-semibold">
                  {user.weekendDays.length === 0
                    ? "None"
                    : user.weekendDays.map((day) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day]).join(", ")}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-muted">Member since</dt>
                <dd className="font-semibold">
                  {new Intl.DateTimeFormat("en-US", {
                    timeZone: user.timezone,
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }).format(account.createdAt)}
                </dd>
              </div>
            </dl>
            <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
              {[
                { label: "Items", value: itemCount },
                { label: "Goals", value: goalCount },
                { label: "Sessions", value: sessionCount },
              ].map((stat) => (
                <div key={stat.label} className="px-3 py-3 text-center">
                  <p className="text-[16px] font-extrabold tracking-[-0.02em]">{stat.value}</p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-2">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold tracking-tight">Your data</h2>
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">
              Export every item, goal, and session as a portable JSON file. Nothing is locked in.
            </p>
            <a
              href="/api/export"
              download
              className="mt-4 flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface text-[12px] font-semibold transition-colors hover:bg-surface-2"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </a>
            <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-2">
              <Clock3 className="h-3 w-3" /> {sessionCount} sessions ready to export
            </p>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              {user.isPro ? <Crown className="h-4 w-4 text-primary" /> : <CreditCard className="h-4 w-4 text-primary" />}
              <h2 className="text-sm font-bold tracking-tight">Plan</h2>
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">
              {user.isPro
                ? "You're on Kairos Pro. Unlimited projects, goals, Pomodoro, and advanced analytics are unlocked."
                : "You're on the free plan with up to 5 active projects, 3 goals, and core time tracking."}
            </p>
            <Link prefetch={false}
              href="/billing"
              className="mt-4 flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface text-[12px] font-semibold transition-colors hover:bg-surface-2"
            >
              {user.isPro ? "Manage billing" : "Upgrade to Pro"}
            </Link>
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2">
              <Laptop className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-bold tracking-tight">Kairos desktop apps</h2>
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">
              Native companions for macOS and Windows. A tray timer, Pomodoro, and a multi-day calendar for the days
              when a browser tab is one step too many.
            </p>
            <a
              href={MAC_DOWNLOAD.url}
              download
              className="mt-4 flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface text-[12px] font-semibold transition-colors hover:bg-surface-2"
            >
              <Download className="h-3.5 w-3.5" /> Download for macOS
            </a>
            <p className="mt-3 text-[10px] text-muted-2">
              v{MAC_DOWNLOAD.version} · {MAC_DOWNLOAD.size} · macOS 14+ · Universal
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link prefetch={false} href="/download" className="inline-flex text-[10px] font-semibold text-primary hover:underline">
                What&apos;s included
              </Link>
              <a href={WINDOWS_DOWNLOAD.url} download className="inline-flex text-[10px] font-semibold text-primary hover:underline">
                Windows preview · {WINDOWS_DOWNLOAD.size}
              </a>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-sm font-bold tracking-tight">Session</h2>
            <p className="mt-1.5 text-[11px] leading-5 text-muted">
              Signing out clears this browser&apos;s session cookie. Your workspace stays exactly as it is.
            </p>
            <form action={logout} className="mt-4">
              <Button type="submit" variant="outline" className="w-full gap-2">
                <LogOut className="h-4 w-4" /> Log out
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
