import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Laptop, Smartphone } from "lucide-react";
import { authorizeDesktop } from "@/app/actions/desktop";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Connect a device" };

export default async function DesktopConnectPage({
  searchParams,
}: {
  searchParams: Promise<{ challenge?: string; device?: string; state?: string; redirect?: string; platform?: string; error?: string }>;
}) {
  const params = await searchParams;
  const challenge = params.challenge ?? "";
  const device = params.device ?? "Device";
  const state = params.state ?? "";
  const requestedRedirect = params.redirect ?? "";
  const redirectTo = /^http:\/\/(127\.0\.0\.1|localhost):\d+\/callback/.test(requestedRedirect)
    ? requestedRedirect
    : "kairos://auth/callback";
  const isWindows = params.platform === "windows";
  const isMobile = params.platform === "mobile";
  const platform = isWindows ? "windows" : isMobile ? "mobile" : "mac";
  const heading = isWindows ? "Connect this PC" : isMobile ? "Connect this phone" : "Connect this Mac";
  const PlatformIcon = isMobile ? Smartphone : Laptop;

  const session = await getSession();
  if (!session) {
    const next = `/desktop/connect?${new URLSearchParams({ challenge, device, state, redirect: redirectTo, platform }).toString()}`;
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { name: true, email: true },
  });
  if (!user) redirect("/login");

  const valid = /^[A-Za-z0-9_-]{32,128}$/.test(challenge);

  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-5 py-12">
      <section className="card w-full max-w-md overflow-hidden">
        <div className="border-b border-border px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
              <PlatformIcon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-[18px] font-extrabold tracking-[-0.02em]">{heading}</h1>
              <p className="text-[11px] text-muted">A native Kairos app is requesting access.</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <dl className="space-y-2 rounded-xl border border-border bg-surface-2/50 p-4 text-[12px]">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Account</dt>
              <dd className="truncate font-semibold">{user.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">Device</dt>
              <dd className="truncate font-semibold">{device}</dd>
            </div>
          </dl>

          {!valid ? (
            <p className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-[12px] font-medium text-danger">
              This link is incomplete. Start again from the Kairos app.
            </p>
          ) : params.error ? (
            <p className="rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-[12px] font-medium text-danger">
              That request expired. Start again from the Kairos app.
            </p>
          ) : (
            <p className="text-[11px] leading-5 text-muted">
              This gives the app access to your timer, projects, and today’s sessions. You can revoke it anytime in
              Settings → Connected devices. The request expires in two minutes.
            </p>
          )}

          <form action={authorizeDesktop} className="space-y-2">
            <input type="hidden" name="challenge" value={challenge} />
            <input type="hidden" name="device" value={device} />
            <input type="hidden" name="state" value={state} />
            <input type="hidden" name="redirect" value={redirectTo} />
            <Button type="submit" className="w-full" disabled={!valid}>
              {heading}
            </Button>
            <a
              href="/dashboard"
              className="block w-full rounded-xl px-4 py-2.5 text-center text-[12px] font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-text"
            >
              Not now
            </a>
          </form>
        </div>
      </section>
    </main>
  );
}
