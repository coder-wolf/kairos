import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Download,
  Laptop,
  Lock,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  WifiOff,
} from "lucide-react";
import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://kairos-app.live";

export const metadata: Metadata = {
  title: "Download Kairos for macOS, Windows & Android",
  description:
    "Download the native Kairos apps for macOS, Windows, and Android. Menu bar and tray timers, Pomodoro, an editable multi-day calendar, stats, and projects.",
  alternates: { canonical: "/download" },
  openGraph: {
    type: "website",
    url: "/download",
    siteName: "Kairos",
    title: "Download Kairos for macOS, Windows & Android",
    description:
      "Native apps for macOS, Windows, and Android: timer, Pomodoro, editable calendar, stats, and projects.",
    images: [
      {
        url: "/brand/mac-timer.png",
        width: 1000,
        height: 700,
        alt: "Kairos desktop timer window",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Download Kairos for macOS, Windows & Android",
    description:
      "Native apps for macOS, Windows, and Android: timer, Pomodoro, editable calendar, stats, and projects.",
    images: ["/brand/mac-timer.png"],
  },
};

const softwareJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Kairos for Mac",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "macOS 14 or later",
    softwareVersion: MAC_DOWNLOAD.version,
    fileSize: `${MAC_DOWNLOAD.bytes} B`,
    downloadUrl: `${appUrl}${MAC_DOWNLOAD.url}`,
    url: `${appUrl}/download#mac`,
    image: `${appUrl}/brand/mac-timer.png`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Kairos for Windows",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Windows 11",
    softwareVersion: WINDOWS_DOWNLOAD.version,
    fileSize: `${WINDOWS_DOWNLOAD.bytes} B`,
    downloadUrl: `${appUrl}${WINDOWS_DOWNLOAD.url}`,
    url: `${appUrl}/download#windows`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Kairos for Android",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Android 8.0 or later",
    softwareVersion: ANDROID_DOWNLOAD.version,
    fileSize: `${ANDROID_DOWNLOAD.bytes} B`,
    downloadUrl: `${appUrl}${ANDROID_DOWNLOAD.url}`,
    url: `${appUrl}/download#android`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
];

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
        {/* Top Downloads Section */}
        <section className="relative overflow-hidden border-b border-border/60" aria-labelledby="download-heading">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 55% 45% at 50% -10%, color-mix(in srgb, var(--primary) 22%, transparent), transparent 70%)",
            }}
          />

          <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 pt-12 md:px-8 md:pb-20 md:pt-16">
            <div className="mx-auto max-w-2xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                <Sparkles className="h-3 w-3 text-primary" />
                Desktop &amp; Android apps · Free with your Kairos account
              </p>
              <h1
                id="download-heading"
                className="mt-4 text-[36px] font-extrabold leading-[1.06] tracking-[-0.045em] md:text-[52px]"
              >
                Download Kairos
              </h1>
              <p className="mt-3 text-[14px] leading-7 text-muted md:text-[15.5px]">
                Native companions for macOS and Windows, plus the Android app. Start timers from the menu bar
                or system tray, run Pomodoro sessions, edit your week, and review stats and projects without
                keeping a browser tab open.
              </p>
            </div>

            {/* Platform Cards */}
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {/* macOS Card */}
              <article
                id="mac"
                className="scroll-mt-24 flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)] md:p-8"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                        <Laptop className="h-6 w-6" />
                      </span>
                      <div>
                        <h2 className="text-[18px] font-extrabold tracking-[-0.02em]">macOS</h2>
                        <p className="text-[11px] font-medium text-muted-2">
                          {MAC_DOWNLOAD.minMacOS} · Universal
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-success-soft px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-success">
                      v{MAC_DOWNLOAD.version}
                    </span>
                  </div>

                  <a
                    href={MAC_DOWNLOAD.url}
                    download
                    className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-[13.5px] font-bold text-primary-contrast shadow-[0_16px_40px_-16px_var(--primary)] transition-transform hover:-translate-y-0.5"
                  >
                    <Download className="h-4 w-4" />
                    Download for macOS
                    <span className="ml-1 rounded-md bg-black/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                      .dmg · {MAC_DOWNLOAD.size}
                    </span>
                  </a>

                  <dl className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-bg/50 p-3 text-[11px]">
                    <div>
                      <dt className="text-[10px] text-muted-2">Architecture</dt>
                      <dd className="mt-0.5 font-semibold">Apple silicon &amp; Intel</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted-2">Framework</dt>
                      <dd className="mt-0.5 font-semibold">Native SwiftUI</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted-2">Package</dt>
                      <dd className="mt-0.5 font-semibold">Disk Image (.dmg)</dd>
                    </div>
                  </dl>

                  <ul className="mt-5 space-y-2 text-[12px] text-muted">
                    {[
                      "Menu bar timer with live elapsed clock and global shortcuts",
                      "Adaptive 3 / 5 / 7-day calendar with drag-to-create and resize",
                      "Built-in Pomodoro focus & break rings synced to your logs",
                      "Private on-device token storage and offline session cache",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-border/70 pt-5">
                  <div className="rounded-2xl border border-warning/25 bg-warning-soft p-3.5">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-warning">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      First launch note (unsigned build)
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-muted">
                      Drag <span className="font-semibold text-text">Kairos</span> to Applications. If macOS blocks
                      the first launch, right-click the app and choose <span className="font-semibold text-text">Open</span>,
                      or allow it in <span className="font-semibold text-text">System Settings → Privacy &amp; Security</span>.
                    </p>
                  </div>

                  <details className="group rounded-2xl border border-border bg-bg/40 px-3.5 py-2.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold text-muted hover:text-text">
                      <span className="inline-flex items-center gap-1.5">
                        <Terminal className="h-3.5 w-3.5 text-primary" />
                        SHA-256 checksum &amp; Terminal install
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-3 space-y-2 border-t border-border/60 pt-2.5 text-[10px] text-muted">
                      <div>
                        <p className="font-bold uppercase tracking-wider text-muted-2">SHA-256</p>
                        <code className="mt-1 block break-all rounded-lg bg-bg/80 p-2 font-mono text-[9.5px]">
                          {MAC_DOWNLOAD.sha256}
                        </code>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-muted-2">One-step Terminal install</p>
                        <pre className="mt-1 overflow-x-auto rounded-lg bg-bg/80 p-2 font-mono text-[9.5px] leading-5">{`curl -L -o ~/Downloads/${MAC_DOWNLOAD.fileName} ${appUrl}${MAC_DOWNLOAD.url}
hdiutil attach ~/Downloads/${MAC_DOWNLOAD.fileName}
cp -R /Volumes/Kairos/Kairos.app /Applications/
xattr -dr com.apple.quarantine /Applications/Kairos.app
hdiutil detach /Volumes/Kairos`}</pre>
                      </div>
                    </div>
                  </details>
                </div>
              </article>

              {/* Windows Card */}
              <article
                id="windows"
                className="scroll-mt-24 flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)] md:p-8"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                        <Monitor className="h-6 w-6" />
                      </span>
                      <div>
                        <h2 className="text-[18px] font-extrabold tracking-[-0.02em]">Windows</h2>
                        <p className="text-[11px] font-medium text-muted-2">
                          {WINDOWS_DOWNLOAD.minOS} · Self-contained
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-warning-soft px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-warning">
                      v{WINDOWS_DOWNLOAD.version} · Preview
                    </span>
                  </div>

                  <a
                    href={WINDOWS_DOWNLOAD.url}
                    download
                    className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-[13.5px] font-bold text-primary-contrast shadow-[0_16px_40px_-16px_var(--primary)] transition-transform hover:-translate-y-0.5"
                  >
                    <Download className="h-4 w-4" />
                    Download for Windows
                    <span className="ml-1 rounded-md bg-black/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                      .zip · {WINDOWS_DOWNLOAD.size}
                    </span>
                  </a>

                  <dl className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-border bg-bg/50 p-3 text-[11px]">
                    <div>
                      <dt className="text-[10px] text-muted-2">Architecture</dt>
                      <dd className="mt-0.5 font-semibold">{WINDOWS_DOWNLOAD.architecture}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted-2">Framework</dt>
                      <dd className="mt-0.5 font-semibold">Avalonia / .NET 10</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] text-muted-2">Package</dt>
                      <dd className="mt-0.5 font-semibold">Portable ZIP</dd>
                    </div>
                  </dl>

                  <ul className="mt-5 space-y-2 text-[12px] text-muted">
                    {[
                      "System tray flyout, live tray tooltip clock, and global hotkeys",
                      "Adaptive 3 / 5 / 7-day calendar with drag-to-create and resize",
                      "Pomodoro focus & break timer with corner notifications",
                      "Windows Credential Locker storage and launch at login",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2.5 border-t border-border/70 pt-5">
                  <div className="rounded-2xl border border-warning/25 bg-warning-soft p-3.5">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-warning">
                      <Lock className="h-3.5 w-3.5 shrink-0" />
                      First launch note (unsigned preview)
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-muted">
                      Extract the ZIP anywhere and run <span className="font-mono font-semibold text-text">Kairos.Windows.exe</span>.
                      If Windows SmartScreen appears, click <span className="font-semibold text-text">More info</span> →{" "}
                      <span className="font-semibold text-text">Run anyway</span>.
                    </p>
                  </div>

                  <details className="group rounded-2xl border border-border bg-bg/40 px-3.5 py-2.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold text-muted hover:text-text">
                      <span className="inline-flex items-center gap-1.5">
                        <Terminal className="h-3.5 w-3.5 text-primary" />
                        SHA-256 checksum &amp; PowerShell verify
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-3 space-y-2 border-t border-border/60 pt-2.5 text-[10px] text-muted">
                      <div>
                        <p className="font-bold uppercase tracking-wider text-muted-2">SHA-256</p>
                        <code className="mt-1 block break-all rounded-lg bg-bg/80 p-2 font-mono text-[9.5px]">
                          {WINDOWS_DOWNLOAD.sha256}
                        </code>
                      </div>
                      <div>
                        <p className="font-bold uppercase tracking-wider text-muted-2">Verify in PowerShell</p>
                        <pre className="mt-1 overflow-x-auto rounded-lg bg-bg/80 p-2 font-mono text-[9.5px] leading-5">{`Get-FileHash .\\${WINDOWS_DOWNLOAD.fileName} -Algorithm SHA256`}</pre>
                      </div>
                    </div>
                  </details>
                </div>
              </article>

              {/* Android Card */}
              <article
                id="android"
                className="scroll-mt-24 rounded-3xl border border-border bg-surface p-6 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)] lg:col-span-2 md:p-8"
              >
                <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-start">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft text-primary">
                          <Smartphone className="h-6 w-6" />
                        </span>
                        <div>
                          <h2 className="text-[18px] font-extrabold tracking-[-0.02em]">Android</h2>
                          <p className="text-[11px] font-medium text-muted-2">
                            {ANDROID_DOWNLOAD.minOS} · Direct APK
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-warning-soft px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-warning">
                        v{ANDROID_DOWNLOAD.version} · Preview
                      </span>
                    </div>

                    <a
                      href={ANDROID_DOWNLOAD.url}
                      download
                      className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-[13.5px] font-bold text-primary-contrast shadow-[0_16px_40px_-16px_var(--primary)] transition-transform hover:-translate-y-0.5"
                    >
                      <Download className="h-4 w-4" />
                      Download for Android
                      <span className="ml-1 rounded-md bg-black/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                        .apk · {ANDROID_DOWNLOAD.size}
                      </span>
                    </a>

                    <ul className="mt-5 space-y-2 text-[12px] text-muted">
                      {[
                        "No-scroll stopwatch and Pomodoro with a full-screen focus mode",
                        "Weekly stats, project analytics, goals, and time entries",
                        "Editable 3-day phone calendar and habit tracking",
                        "Project management, browser sign-in, and offline timer fallback",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5 lg:border-l lg:border-border/70 lg:pl-6">
                    <dl className="grid grid-cols-3 gap-2 rounded-2xl border border-border bg-bg/50 p-3 text-[11px]">
                      <div>
                        <dt className="text-[10px] text-muted-2">Version</dt>
                        <dd className="mt-0.5 font-semibold">{ANDROID_DOWNLOAD.version}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] text-muted-2">Requires</dt>
                        <dd className="mt-0.5 font-semibold">Android 8+</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] text-muted-2">Package</dt>
                        <dd className="mt-0.5 font-semibold">APK</dd>
                      </div>
                    </dl>

                    <div className="rounded-2xl border border-warning/25 bg-warning-soft p-3.5">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-warning">
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                        First install note
                      </div>
                      <p className="mt-1 text-[11px] leading-5 text-muted">
                        Allow your browser to install unknown apps, then open the APK. If an older Kairos
                        build is already installed with a different signing key, uninstall it first.
                      </p>
                    </div>

                    <details className="group rounded-2xl border border-border bg-bg/40 px-3.5 py-2.5">
                      <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold text-muted hover:text-text">
                        <span className="inline-flex items-center gap-1.5">
                          <Terminal className="h-3.5 w-3.5 text-primary" />
                          SHA-256 checksum &amp; verify
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="mt-3 space-y-2 border-t border-border/60 pt-2.5 text-[10px] text-muted">
                        <div>
                          <p className="font-bold uppercase tracking-wider text-muted-2">SHA-256</p>
                          <code className="mt-1 block break-all rounded-lg bg-bg/80 p-2 font-mono text-[9.5px]">
                            {ANDROID_DOWNLOAD.sha256}
                          </code>
                        </div>
                        <div>
                          <p className="font-bold uppercase tracking-wider text-muted-2">Verify</p>
                          <pre className="mt-1 overflow-x-auto rounded-lg bg-bg/80 p-2 font-mono text-[9.5px] leading-5">{`shasum -a 256 ~/Downloads/${ANDROID_DOWNLOAD.fileName}`}</pre>
                        </div>
                      </div>
                    </details>

                    <p className="text-[10px] leading-4 text-muted-2">
                      {ANDROID_DOWNLOAD.architecture} · Free with your Kairos account.
                    </p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* App Preview Section */}
        <section className="border-b border-border/60 bg-surface/30 py-16 md:py-20" aria-labelledby="preview-heading">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Inside the app</p>
                <h2 id="preview-heading" className="mt-2 text-[26px] font-extrabold tracking-[-0.035em] md:text-[34px]">
                  Focused on the clock and the day.
                </h2>
              </div>
              <p className="max-w-md text-[12.5px] leading-6 text-muted">
                Projects, goals, analytics, and billing stay on the web. The desktop apps focus on starting timers,
                running Pomodoros, and cleaning up your calendar.
              </p>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <figure className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_60px_-35px_rgba(0,0,0,0.55)]">
                <Image
                  src="/brand/mac-timer.png"
                  alt="Kairos desktop timer, Today timeline, and Pomodoro panel"
                  width={1000}
                  height={700}
                  className="h-auto w-full"
                />
                <figcaption className="border-t border-border px-4 py-3 text-[11.5px] text-muted">
                  <span className="font-bold text-text">Timer &amp; Pomodoro</span> — One-click timer, Today
                  mini-timeline, and a focus ring that logs completed blocks automatically.
                </figcaption>
              </figure>

              <figure className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_60px_-35px_rgba(0,0,0,0.55)]">
                <Image
                  src="/brand/mac-calendar.png"
                  alt="Kairos desktop multi-day calendar with time blocks"
                  width={880}
                  height={700}
                  className="h-auto w-full"
                />
                <figcaption className="border-t border-border px-4 py-3 text-[11.5px] text-muted">
                  <span className="font-bold text-text">Adaptive 3 / 5 / 7-day calendar</span> — Drag empty hours to
                  log a session, drag the bottom edge to resize, or click any block to edit.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Security & Sync Strip */}
        <section className="py-16 md:py-20" aria-labelledby="trust-heading">
          <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
            <h2 id="trust-heading" className="sr-only">How the desktop apps work</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface p-5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Lock className="h-4 w-4" />
                </span>
                <h3 className="mt-4 text-[14px] font-bold">One-click browser handoff</h3>
                <p className="mt-1.5 text-[12px] leading-6 text-muted">
                  Your password never touches the desktop app. Sign in once in your browser to issue a device token
                  that you can revoke anytime from Settings.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <h3 className="mt-4 text-[14px] font-bold">Zero background surveillance</h3>
                <p className="mt-1.5 text-[12px] leading-6 text-muted">
                  Kairos never records your screen, active window titles, keystrokes, or mouse movement. It only
                  tracks the timers you explicitly start.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-5">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary">
                  <WifiOff className="h-4 w-4" />
                </span>
                <h3 className="mt-4 text-[14px] font-bold">Resilient offline cache</h3>
                <p className="mt-1.5 text-[12px] leading-6 text-muted">
                  Your active timer, projects, and recent calendar stay cached on disk so you can always see your day
                  even when your connection drops.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 bg-surface/40">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-[11px] text-muted-2 md:flex-row md:items-center md:px-8">
          <div className="flex items-center gap-2.5">
            <Image src="/brand/kairos-mark.png" alt="" width={24} height={24} className="h-6 w-6 rounded-md" />
            <span className="font-semibold text-muted">kairos</span>
          </div>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold text-muted">
            <Link href="/" className="hover:text-text">Home</Link>
            <Link href="/#features" className="hover:text-text">Features</Link>
            <Link href="/#pricing" className="hover:text-text">Pricing</Link>
            <Link href={signedIn ? "/dashboard" : "/login"} className="hover:text-text">
              {signedIn ? "Dashboard" : "Log in"}
            </Link>
            <a href="https://github.com/coder-wolf/kairos" className="hover:text-text" rel="noreferrer" target="_blank">GitHub</a>
            <Link href="/terms" className="hover:text-text">Terms</Link>
            <Link href="/privacy" className="hover:text-text">Privacy</Link>
            <Link href="/refund" className="hover:text-text">Refund Policy</Link>
          </nav>
          <p>© {new Date().getFullYear()} Kairos. Time well spent.</p>
        </div>
      </footer>
    </div>
  );
}
