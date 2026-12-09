import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  CalendarRange,
  Check,
  Download,
  Laptop,
  Lock,
  Menu,
  Monitor,
  ShieldCheck,
  Sparkles,
  Timer,
  WifiOff,
} from "lucide-react";
import { MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://kairos-app.live";

export const metadata: Metadata = {
  title: "Download Kairos for desktop",
  description:
    "Download the native Kairos apps for macOS and Windows. A lightweight tray timer, Pomodoro, and an editable multi-day calendar that syncs with your workspace.",
  alternates: { canonical: "/download" },
  openGraph: {
    type: "website",
    url: "/download",
    siteName: "Kairos",
    title: "Download Kairos for desktop",
    description:
      "A native menu bar timer, Pomodoro, and editable multi-day calendar for macOS.",
    images: [
      {
        url: "/brand/mac-timer.png",
        width: 1000,
        height: 700,
        alt: "Kairos for Mac timer window",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Download Kairos for desktop",
    description: "Native desktop apps for macOS and Windows: menu bar timer, Pomodoro, and an editable multi-day calendar.",
    images: ["/brand/mac-timer.png"],
  },
};

const features = [
  {
    icon: Menu,
    title: "Menu bar first",
    body: "Start, pause, and stop without leaving the app you're in. Optional elapsed time right in the menu bar.",
  },
  {
    icon: Timer,
    title: "Pomodoro that counts",
    body: "Project, details, focus and break cycles. Completed blocks save as normal time entries in your workspace.",
  },
  {
    icon: CalendarRange,
    title: "Editable 3 / 5 / 7-day calendar",
    body: "The calendar grows with the window. Click a block to edit it, drag its bottom edge to resize, or drag empty time to create an entry.",
  },
  {
    icon: Laptop,
    title: "Native SwiftUI",
    body: "No web view, no embedded browser. A small, quiet Mac app built for the timer and the day.",
  },
  {
    icon: WifiOff,
    title: "Honest offline mode",
    body: "Cached timer, projects, and calendar stay visible. Edits pause, and everything reconnects cleanly.",
  },
  {
    icon: ShieldCheck,
    title: "Your data stays yours",
    body: "A revocable device token in the macOS Keychain. No screen capture, window titles, or automatic tracking.",
  },
];

const steps = [
  {
    number: "01",
    title: "Download the DMG",
    body: "Grab the current build below. It is a universal app for Apple silicon and Intel Macs running macOS 14 or later.",
  },
  {
    number: "02",
    title: "Drag Kairos to Applications",
    body: "Open the DMG, then drag Kairos into your Applications folder. The app is self-contained and has no installer.",
  },
  {
    number: "03",
    title: "Connect this Mac",
    body: "Open Kairos and click Connect this Mac. Sign in once in the browser, approve the device, and start tracking from the menu bar.",
  },
];

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Kairos for Mac",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "macOS 14 or later",
  softwareVersion: MAC_DOWNLOAD.version,
  fileSize: `${MAC_DOWNLOAD.bytes} B`,
  downloadUrl: `${appUrl}${MAC_DOWNLOAD.url}`,
  url: `${appUrl}/download`,
  image: `${appUrl}/brand/mac-timer.png`,
  description:
    "A native macOS companion for Kairos: menu bar timer, Pomodoro, and an editable multi-day calendar.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    description: "Free download. A Kairos account is required.",
  },
};

export default async function DownloadPage() {
  const session = await getSession();
  const signedIn = session
    ? Boolean(await db.user.findUnique({ where: { id: session.userId }, select: { id: true } }))
    : false;

  return (
    <div className="min-h-dvh bg-bg text-text">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-contrast"
      >
        Skip to content
      </a>

      <SiteNavbar signedIn={signedIn} active="download" />

      <main id="main">
        <section id="downloads" className="scroll-mt-24 border-b border-border/60 bg-bg" aria-labelledby="downloads-heading">
          <div className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8 md:py-16">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Downloads</p>
                <h2 id="downloads-heading" className="mt-2 text-[30px] font-extrabold tracking-[-0.04em] md:text-[40px]">
                  Get Kairos on your desktop.
                </h2>
                <p className="mt-2 max-w-xl text-[13px] leading-6 text-muted">
                  One account, one workspace, two native apps. Pick your platform below.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
                <Download className="h-3 w-3 text-primary" /> Free · account required
              </span>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              <article className="flex flex-col rounded-3xl border border-border bg-surface p-5 md:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft text-primary">
                      <Laptop className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-bold">Kairos for macOS</h3>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-2">
                        v{MAC_DOWNLOAD.version} · Universal
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-success-soft px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-success">
                    Stable
                  </span>
                </div>
                <p className="mt-4 text-[12.5px] leading-6 text-muted">
                  Native SwiftUI menu bar timer, Pomodoro, and an editable 3 / 5 / 7-day calendar.
                </p>
                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-bg/40 p-3 text-[10.5px]">
                  <div><dt className="text-muted-2">Requires</dt><dd className="mt-0.5 font-semibold">macOS 14+</dd></div>
                  <div><dt className="text-muted-2">Build</dt><dd className="mt-0.5 font-semibold">Universal</dd></div>
                  <div><dt className="text-muted-2">Size</dt><dd className="mt-0.5 font-semibold">{MAC_DOWNLOAD.size}</dd></div>
                </dl>
                <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row sm:items-center">
                  <a
                    href={MAC_DOWNLOAD.url}
                    download
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[12.5px] font-bold text-primary-contrast shadow-[0_14px_34px_-16px_var(--primary)] transition-transform hover:-translate-y-px"
                  >
                    <Download className="h-4 w-4" /> Download for macOS
                  </a>
                  <a href="#install" className="inline-flex h-11 items-center justify-center rounded-full px-3 text-[11px] font-semibold text-muted transition-colors hover:text-text">
                    Installation notes
                  </a>
                </div>
              </article>

              <article className="flex flex-col rounded-3xl border border-warning/25 bg-surface p-5 md:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-warning-soft text-warning">
                      <Monitor className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-bold">Kairos for Windows</h3>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-2">
                        v{WINDOWS_DOWNLOAD.version} · x64
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-warning-soft px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-warning">
                    Preview
                  </span>
                </div>
                <p className="mt-4 text-[12.5px] leading-6 text-muted">
                  Native Avalonia app with the tray timer, editable calendar, shortcuts, and the same workspaces.
                </p>
                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-bg/40 p-3 text-[10.5px]">
                  <div><dt className="text-muted-2">Requires</dt><dd className="mt-0.5 font-semibold">Windows 11</dd></div>
                  <div><dt className="text-muted-2">Package</dt><dd className="mt-0.5 font-semibold">Portable ZIP</dd></div>
                  <div><dt className="text-muted-2">Size</dt><dd className="mt-0.5 font-semibold">{WINDOWS_DOWNLOAD.size}</dd></div>
                </dl>
                <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row sm:items-center">
                  <a
                    href={WINDOWS_DOWNLOAD.url}
                    download
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[12.5px] font-bold text-primary-contrast shadow-[0_14px_34px_-16px_var(--primary)] transition-transform hover:-translate-y-px"
                  >
                    <Download className="h-4 w-4" /> Download Windows preview
                  </a>
                  <a href="#windows" className="inline-flex h-11 items-center justify-center rounded-full px-3 text-[11px] font-semibold text-muted transition-colors hover:text-text">
                    Preview details
                  </a>
                </div>
                <p className="mt-3 text-[10px] leading-5 text-muted-2">
                  Unsigned preview. SmartScreen may ask you to choose “More info” → “Run anyway.”
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="mac" className="relative scroll-mt-24 overflow-hidden" aria-labelledby="download-heading">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 60% 50% at 50% -10%, color-mix(in srgb, var(--primary) 24%, transparent), transparent 70%), radial-gradient(ellipse 40% 40% at 85% 10%, color-mix(in srgb, var(--accent) 14%, transparent), transparent 65%)",
            }}
          />
          <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-5 pb-16 pt-16 md:px-8 md:pb-24 md:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                Version {MAC_DOWNLOAD.version} · Universal
              </p>
              <h1
                id="download-heading"
                className="mt-6 text-[42px] font-extrabold leading-[1.02] tracking-[-0.055em] md:text-[64px]"
              >
                Your timer,
                <br />
                <span className="font-serif italic font-normal tracking-[-0.02em] text-primary">one keystroke</span> away.
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-7 text-muted md:text-[16px]">
                Kairos for Mac is a small, native companion for your workspace. Run the timer from the menu bar,
                keep a Pomodoro going, and adjust the day on a calendar that grows from 3 to 5 to 7 days.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={MAC_DOWNLOAD.url}
                  download
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 text-[14px] font-bold text-primary-contrast shadow-[0_18px_50px_-18px_var(--primary)] transition-transform hover:-translate-y-0.5 sm:w-auto"
                >
                  <Download className="h-4 w-4" /> Download for macOS
                </a>
                <Link
                  href="/signup"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-surface/70 px-7 text-[14px] font-bold text-text transition-colors hover:bg-surface-2 sm:w-auto"
                >
                  Create a free account
                </Link>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium text-muted-2">
                <span className="inline-flex items-center gap-1.5">
                  <Laptop className="h-3.5 w-3.5" /> {MAC_DOWNLOAD.minMacOS}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-success" /> {MAC_DOWNLOAD.architecture}
                </span>
                <span>{MAC_DOWNLOAD.size} download</span>
              </div>

              <p className="mt-4 max-w-xl text-[10.5px] leading-5 text-muted-2">
                Free download. A Kairos account is required. This preview build is not notarized yet — see the
                first-launch note below.
              </p>
            </div>

            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-6 rounded-[36px] opacity-60 blur-3xl"
                style={{ background: "radial-gradient(ellipse at 50% 0%, color-mix(in srgb, var(--primary) 28%, transparent), transparent 65%)" }}
              />
              <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_30px_80px_-40px_rgba(10,10,30,0.65)]">
                <div className="flex h-10 items-center gap-1.5 border-b border-border px-4">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  <span className="ml-2 text-[10px] font-semibold text-muted-2">Kairos</span>
                </div>
                <Image
                  src="/brand/mac-timer.png"
                  alt="Kairos for Mac showing the timer, today summary, and Pomodoro"
                  width={1000}
                  height={700}
                  priority
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 bg-surface/30 py-20 md:py-24" aria-labelledby="mac-features-heading">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <div className="max-w-2xl">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Built for macOS</p>
              <h2 id="mac-features-heading" className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[42px]">
                The small parts of tracking, done properly.
              </h2>
              <p className="mt-4 text-[14px] leading-7 text-muted">
                The Mac app deliberately leaves projects, goals, analytics, and billing on the web. It focuses on the
                three things you do every day: start, focus, and fix the day.
              </p>
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="rounded-2xl border border-border bg-surface p-5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-4 text-[14px] font-bold">{feature.title}</h3>
                    <p className="mt-2 text-[12px] leading-6 text-muted">{feature.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 py-20 md:py-24" aria-labelledby="calendar-heading">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">One calendar, three densities</p>
              <h2 id="calendar-heading" className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[40px]">
                Widen the window. See more of the week.
              </h2>
              <p className="mt-4 text-[14px] leading-7 text-muted">
                At its default size the Mac app shows three days around your selected day. Widen it for five, then
                seven. Every column keeps its own total, current-time marker, and live timer or Pomodoro block.
              </p>
              <ul className="mt-6 space-y-2.5 text-[12.5px] text-muted">
                {[
                  "Drag empty time to create an entry with the selected range.",
                  "Drag an entry’s bottom edge to resize it.",
                  "Click an entry to edit its project, time, or details.",
                  "Now jumps straight to the current hour.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_30px_80px_-40px_rgba(10,10,30,0.55)]">
              <Image
                src="/brand/mac-calendar.png"
                alt="Kairos for Mac three-day calendar with blocks and the current time"
                width={880}
                height={700}
                className="h-auto w-full"
              />
            </div>
          </div>
        </section>

        <section id="install" className="scroll-mt-24 border-t border-border/60 bg-surface/30 py-20 md:py-24" aria-labelledby="install-heading">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Get started</p>
                <h2 id="install-heading" className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[40px]">
                  Three steps. No installer.
                </h2>
                <p className="mt-4 text-[13px] leading-6 text-muted">
                  The download is a standard DMG. Drag the app to Applications, then connect it to the same Kairos
                  account you use on the web.
                </p>
                <div className="mt-6 rounded-2xl border border-border bg-surface p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-2">What you&apos;ll need</p>
                  <dl className="mt-3 space-y-2 text-[11.5px]">
                    <div className="flex justify-between gap-4"><dt className="text-muted">macOS</dt><dd className="font-semibold">{MAC_DOWNLOAD.minMacOS}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">Architecture</dt><dd className="text-right font-semibold">{MAC_DOWNLOAD.architecture}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">Download</dt><dd className="font-semibold">{MAC_DOWNLOAD.size}</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-muted">Account</dt><dd className="font-semibold">Kairos (free)</dd></div>
                  </dl>
                </div>
              </div>

              <div className="space-y-3">
                {steps.map((step) => (
                  <div key={step.number} className="flex gap-4 rounded-2xl border border-border bg-surface p-5">
                    <span className="font-mono text-[11px] font-bold text-primary">{step.number}</span>
                    <div>
                      <h3 className="text-[13.5px] font-bold">{step.title}</h3>
                      <p className="mt-1.5 text-[12px] leading-6 text-muted">{step.body}</p>
                    </div>
                  </div>
                ))}

                <div className="rounded-2xl border border-warning/25 bg-warning-soft p-5">
                  <div className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-warning" />
                    <h3 className="text-[12.5px] font-bold">First launch on an unsigned preview</h3>
                  </div>
                  <p className="mt-2 text-[11.5px] leading-6 text-muted">
                    This early build is ad-hoc signed but not notarized by Apple. Notarization requires the paid
                    Apple Developer Program. If macOS blocks the first launch, right-click
                    <span className="font-semibold text-text"> Kairos</span> in Applications and choose
                    <span className="font-semibold text-text"> Open</span>. If that does not work, open
                    <span className="font-semibold text-text"> System Settings → Privacy &amp; Security</span>, scroll
                    to Security, and click <span className="font-semibold text-text">Open Anyway</span>, then
                    authenticate.
                  </p>
                  <details className="mt-3 rounded-xl border border-border bg-bg/40 p-3">
                    <summary className="cursor-pointer list-none text-[10.5px] font-bold text-muted">
                      Tester shortcut: install from Terminal
                    </summary>
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-bg/70 p-3 font-mono text-[9.5px] leading-5 text-muted">{`curl -L -o ~/Downloads/${MAC_DOWNLOAD.fileName} ${appUrl}${MAC_DOWNLOAD.url}
hdiutil attach ~/Downloads/${MAC_DOWNLOAD.fileName}
rm -rf /Applications/Kairos.app
cp -R /Volumes/Kairos/Kairos.app /Applications/
xattr -dr com.apple.quarantine /Applications/Kairos.app
hdiutil detach /Volumes/Kairos
open /Applications/Kairos.app`}</pre>
                  </details>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border/60 py-20 md:py-24" aria-labelledby="download-again-heading">
          <div className="mx-auto w-full max-w-3xl px-5 text-center md:px-8">
            <Download className="mx-auto h-8 w-8 text-primary" />
            <h2 id="download-again-heading" className="mt-4 text-[30px] font-extrabold tracking-[-0.04em] md:text-[40px]">
              Ready to try the Mac app?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[13.5px] leading-6 text-muted">
              Download the DMG, drag Kairos to Applications, and connect this Mac. Your timer, projects, and calendar
              come with you.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={MAC_DOWNLOAD.url}
                download
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 text-[14px] font-bold text-primary-contrast shadow-[0_18px_50px_-18px_var(--primary)] transition-transform hover:-translate-y-0.5 sm:w-auto"
              >
                <Download className="h-4 w-4" /> Download {MAC_DOWNLOAD.fileName}
              </a>
              <Link
                href="/login"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border-strong bg-surface/70 px-7 text-[14px] font-bold transition-colors hover:bg-surface-2 sm:w-auto"
              >
                Log in to your workspace
              </Link>
            </div>

            <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-border bg-surface p-4 text-left">
              <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-muted-2">
                SHA-256 · {MAC_DOWNLOAD.fileName}
              </p>
              <code className="mt-2 block break-all font-mono text-[10px] leading-5 text-muted">
                {MAC_DOWNLOAD.sha256}
              </code>
              <p className="mt-2 text-[10px] leading-5 text-muted-2">
                Verify with <span className="font-mono text-muted">shasum -a 256 {MAC_DOWNLOAD.fileName}</span>.
              </p>
            </div>

            <p className="mt-6 inline-flex items-center gap-1.5 text-[10.5px] text-muted-2">
              <Sparkles className="h-3 w-3 text-primary" /> A Kairos account is required · Free to download
            </p>
          </div>
        </section>
        <section id="windows" className="scroll-mt-24 border-t border-border/60 bg-surface/30 py-20 md:py-24" aria-labelledby="windows-heading">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 md:px-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Windows preview</p>
              <h2 id="windows-heading" className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-0.04em] md:text-[42px]">
                Kairos for Windows is here — early.
              </h2>
              <p className="mt-4 max-w-xl text-[14px] leading-7 text-muted">
                The Windows companion is a native Avalonia app for Windows 11. It brings the tray timer, Pomodoro,
                Today panel, workspace projects, and browser-based device handoff to the same Kairos account.
              </p>
              <ul className="mt-6 grid gap-2.5 text-[12.5px] text-muted sm:grid-cols-2">
                {[
                  "Editable 3 / 5 / 7-day calendar",
                  "Tray flyout and quick actions",
                  "Pomodoro with optional project and details",
                  "Global shortcuts and notifications",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {item}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={WINDOWS_DOWNLOAD.url}
                  download
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 text-[14px] font-bold text-primary-contrast shadow-[0_18px_50px_-18px_var(--primary)] transition-transform hover:-translate-y-0.5 sm:w-auto"
                >
                  <Download className="h-4 w-4" /> Download Windows preview
                </a>
                <a href="#mac" className="inline-flex h-12 w-full items-center justify-center rounded-full border border-border-strong bg-surface/70 px-7 text-[14px] font-bold text-text transition-colors hover:bg-surface-2 sm:w-auto">
                  macOS version
                </a>
              </div>
              <p className="mt-4 text-[10.5px] leading-5 text-muted-2">
                {WINDOWS_DOWNLOAD.size} · {WINDOWS_DOWNLOAD.minOS} · self-contained. Unsigned preview: Windows SmartScreen
                may ask you to choose “More info” → “Run anyway.”
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#6E65E2]">
                  <span className="text-[16px] font-extrabold text-white">K</span>
                </span>
                <div>
                  <p className="text-[14px] font-bold">Kairos for Windows</p>
                  <p className="text-[10px] text-muted-2">v{WINDOWS_DOWNLOAD.version} · preview</p>
                </div>
              </div>
              <dl className="mt-5 space-y-2 text-[11.5px]">
                <div className="flex justify-between gap-4"><dt className="text-muted">Package</dt><dd className="font-semibold">Portable ZIP</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Architecture</dt><dd className="text-right font-semibold">{WINDOWS_DOWNLOAD.architecture}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Requirements</dt><dd className="text-right font-semibold">{WINDOWS_DOWNLOAD.minOS}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-muted">Download</dt><dd className="font-semibold">{WINDOWS_DOWNLOAD.size}</dd></div>
              </dl>
              <div className="mt-5 rounded-xl border border-warning/25 bg-warning-soft p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-warning">Preview scope</p>
                <p className="mt-1.5 text-[11px] leading-5 text-muted">
                  Timer, Pomodoro, tray, auth, calendar editing, shortcuts, notifications, settings, and launch at
                  login are ready. A signed installer, auto-updates, and native toast actions are the next milestone.
                </p>
              </div>
              <div className="mt-4 rounded-xl border border-border bg-bg/40 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted-2">SHA-256</p>
                <code className="mt-1 block break-all font-mono text-[9px] leading-5 text-muted">{WINDOWS_DOWNLOAD.sha256}</code>
              </div>
            </div>
          </div>
        </section>

      </main>

      <footer className="border-t border-border/60 bg-surface/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-[11px] text-muted-2 md:flex-row md:items-center md:px-8">
          <div className="flex items-center gap-2.5">
            <Image src="/brand/kairos-mark.png" alt="" width={24} height={24} className="h-6 w-6 rounded-md" />
            <span className="font-semibold text-muted">kairos for macOS</span>
          </div>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold text-muted">
            <Link href="/" className="hover:text-text">Home</Link>
            <Link href="/#features" className="hover:text-text">Features</Link>
            <Link href="/#pricing" className="hover:text-text">Pricing</Link>
            <Link href="/login" className="hover:text-text">Log in</Link>
            <a href="https://github.com/coder-wolf/kairos" className="hover:text-text" rel="noreferrer" target="_blank">GitHub</a>
          </nav>
          <p>© {new Date().getFullYear()} Kairos. Time well spent.</p>
        </div>
      </footer>
    </div>
  );
}
