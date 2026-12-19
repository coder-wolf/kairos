import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../../docs/screenshots/dashboard.png";
import timerShot from "../../../../docs/screenshots/timer.png";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Minus,
} from "lucide-react";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./shared";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const capabilities = [
  ["01", "One-click timer", "Start without choosing a project. Assign or edit later; pause, resume, switch, and annotate at any time."],
  ["02", "Week calendar", "Drag to create blocks, move sessions across days, resize durations, and right-click for edit, split, or delete."],
  ["03", "Goals that roll up", "Daily, weekly, or monthly targets across nested projects with automatic aggregation, pace, and streaks."],
  ["04", "Pomodoro", "Focus and break cycles with custom durations, presets, and automatic session history on Pro."],
  ["05", "Analytics", "Period comparisons, strongest days, project breakdowns, and honest trends — no vanity charts."],
  ["06", "Offline native apps", "macOS, Windows, and Android track locally when disconnected and reconcile on reconnect."],
];

const comparisons: Array<[string, string, string]> = [
  ["Unlimited time tracking", "Included", "Included"],
  ["Week calendar & full history", "Included", "Included"],
  ["Active projects", "5", "Unlimited"],
  ["Active goals", "3", "Unlimited"],
  ["Core analytics", "Included", "Included"],
  ["Pomodoro focus cycles", "—", "Included"],
  ["Advanced analytics & comparisons", "—", "Included"],
  ["Native macOS / Windows / Android apps", "Included", "Included"],
  ["Offline tracking & sync", "Included", "Included"],
  ["Data export", "Included", "Included"],
];

const faqs = [
  ["Is Kairos free?", "Yes. The free plan covers core time tracking, the full calendar and history, up to 5 active projects, and 3 active goals. Pro removes those limits and adds Pomodoro and advanced analytics."],
  ["Which platforms are supported?", "Web in any modern browser, plus native apps for macOS 14+, Windows 11, and Android 8+. The native apps keep timers working offline."],
  ["Can I edit a finished session?", "Every entry can be edited, moved, resized, or deleted from the calendar or history view."],
  ["How is data handled?", "Your workspace data belongs to you. No ads, no data resale, and full export is available at any time."],
];

function SwissHeader({ signedIn, homeHref, downloadHref, download = false }: { signedIn: boolean; homeHref: string; downloadHref: string; download?: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#111]/20 bg-[#f2f0ea]/95 backdrop-blur">
      <div className="mx-auto grid h-14 max-w-[1360px] grid-cols-[1fr_auto] items-center gap-4 px-5 md:grid-cols-[220px_1fr_auto] md:px-8">
        <Link href={homeHref} className="flex items-center gap-2" aria-label="Kairos home">
          <Image src="/brand/kairos-mark.png" alt="" width={24} height={24} className="h-6 w-6 rounded-[3px]" priority />
          <span className="text-[14px] font-bold uppercase tracking-[0.12em] text-[#111]">Kairos</span>
          <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-[#111]/40 lg:inline">/ time system</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 font-mono text-[10px] font-semibold uppercase tracking-[0.13em] text-[#111]/55 md:flex">
          <Link href={`${homeHref}#capabilities`} className="hover:text-[#111]">Capabilities</Link>
          <Link href={`${homeHref}#compare`} className="hover:text-[#111]">Compare</Link>
          <Link href={`${homeHref}#pricing`} className="hover:text-[#111]">Pricing</Link>
          <Link href={downloadHref} className={download ? "text-[#111]" : "hover:text-[#111]"}>Download</Link>
          <Link href={`${homeHref}#faq`} className="hover:text-[#111]">FAQ</Link>
        </nav>
        <div className="flex items-center justify-end gap-2">
          {signedIn ? (
            <Link href="/dashboard" className="inline-flex h-9 items-center gap-1.5 bg-[#111] px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f2f0ea] hover:bg-[#e8442e]">
              Dashboard <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111]/55 hover:text-[#111] sm:inline">
                Log in
              </Link>
              <Link href="/signup" className="inline-flex h-9 items-center gap-1.5 bg-[#111] px-4 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f2f0ea] hover:bg-[#e8442e]">
                Start free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SwissLanding({ signedIn }: { signedIn: boolean }) {
  const basePath = "/preview/swiss";
  return (
    <div className="min-h-dvh bg-[#f2f0ea] text-[#111] antialiased selection:bg-[#111] selection:text-[#f2f0ea]">
      <SwissHeader signedIn={signedIn} homeHref={basePath} downloadHref={`${basePath}/download`} />

      <main id="main">
        <section className="border-b border-[#111]/20">
          <div className="mx-auto max-w-[1360px] px-5 md:px-8">
            <div className="grid border-b border-[#111]/15 py-4 text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-[#111]/45 md:grid-cols-4">
              <span>Kairos time system</span>
              <span>Record / Understand / Adjust</span>
              <span className="hidden md:block">Web · macOS · Windows · Android</span>
              <span className="text-right text-[#e8442e]">Free to start</span>
            </div>

            <div className="grid gap-8 py-14 md:grid-cols-12 md:py-20">
              <div className="md:col-span-8">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">
                  01 — Time tracking, engineered for clarity
                </p>
                <h1 className="mt-6 max-w-4xl text-[52px] font-bold leading-[0.9] tracking-[-0.065em] sm:text-[72px] md:text-[92px]">
                  Know exactly
                  <br />
                  where the hours
                  <br />
                  went.
                </h1>
                <p className="mt-7 max-w-xl text-[16px] leading-7 text-[#111]/65">
                  A precision time tracker with one-click capture, an editable week calendar, roll-up goals, and
                  native apps that keep working offline. Everything you need to evaluate a week in minutes.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/signup" className="inline-flex h-11 items-center gap-2 bg-[#111] px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f2f0ea] transition-colors hover:bg-[#e8442e]">
                    Create free account <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <Link href={`${basePath}/download`} className="inline-flex h-11 items-center gap-2 border border-[#111]/30 px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] hover:border-[#111]">
                    Download apps <Download className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
              <div className="md:col-span-4 md:border-l md:border-[#111]/20 md:pl-8">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111]/40">At a glance</p>
                <dl className="mt-4 divide-y divide-[#111]/15 border-y border-[#111]/15">
                  {[
                    ["Platforms", "Web, macOS, Windows, Android"],
                    ["Free plan", "Unlimited tracking · 5 projects · 3 goals"],
                    ["Pro price", `${monthlyPrice} or ${yearlyPrice}`],
                    ["Offline", "Native apps queue and reconcile"],
                    ["Calendar", "3, 5, or 7 day editable views"],
                    ["Export", "Full workspace data export"],
                  ].map(([label, value]) => (
                    <div key={label} className="grid grid-cols-[110px_1fr] gap-3 py-3 text-[12px]">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#111]/40">{label}</dt>
                      <dd className="text-[#111]/75">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            <div className="grid gap-4 border-t border-[#111]/20 py-6 md:grid-cols-12">
              <div className="md:col-span-8">
                <div className="overflow-hidden border border-[#111]/25 bg-white">
                  <Image src={dashboardShot} alt="Kairos dashboard" className="w-full" priority />
                </div>
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#111]/40">Fig. 1 — Dashboard: today, week, and project totals.</p>
              </div>
              <div className="grid content-between gap-4 md:col-span-4">
                {[
                  ["Unlimited", "sessions tracked"],
                  ["1 click", "to start the timer"],
                  ["0", "ads or interruptions"],
                ].map(([big, small]) => (
                  <div key={small} className="border-t border-[#111]/20 pt-3">
                    <p className="text-[38px] font-bold leading-none tracking-[-0.05em]">{big}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#111]/40">{small}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="capabilities" className="border-b border-[#111]/20">
          <div className="mx-auto max-w-[1360px] px-5 md:px-8">
            <div className="grid gap-6 py-14 md:grid-cols-12 md:py-20">
              <div className="md:col-span-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">02 — Capabilities</p>
                <h2 className="mt-4 text-[42px] font-bold leading-[0.95] tracking-[-0.055em] md:text-[56px]">
                  Six parts.
                  <br />
                  One clear loop.
                </h2>
                <p className="mt-4 max-w-sm text-[14px] leading-7 text-[#111]/60">
                  Built for people who evaluate tools carefully: every feature has a measurable job, and nothing
                  gets in the way of recording an honest hour.
                </p>
                <figure className="mt-8 border border-[#111]/20 bg-white p-2">
                  <Image src={timerShot} alt="Kairos timer screen" className="w-full" />
                  <figcaption className="pt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#111]/40">Fig. 2 — Timer: one click, note optional.</figcaption>
                </figure>
              </div>
              <div className="md:col-span-8">
                <div className="grid border-l border-t border-[#111]/20 sm:grid-cols-2">
                  {capabilities.map(([n, title, body]) => (
                    <article key={n} className="border-b border-r border-[#111]/20 p-6">
                      <p className="font-mono text-[10px] font-semibold text-[#e8442e]">{n}</p>
                      <h3 className="mt-3 text-[20px] font-bold tracking-[-0.025em]">{title}</h3>
                      <p className="mt-2 text-[13px] leading-6 text-[#111]/60">{body}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#111]/20">
          <div className="mx-auto grid max-w-[1360px] gap-0 px-5 md:grid-cols-12 md:px-8">
            <div className="py-14 md:col-span-5 md:border-r md:border-[#111]/20 md:py-20 md:pr-10">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">03 — Calendar</p>
              <h2 className="mt-4 text-[42px] font-bold leading-[0.95] tracking-[-0.055em] md:text-[54px]">
                Correct the week
                <br />
                in seconds.
              </h2>
              <p className="mt-5 max-w-md text-[14.5px] leading-7 text-[#111]/60">
                Every tracked hour lands on a drag-and-drop week calendar. Forgot to stop a timer? Resize the
                block. Missed a meeting? Draw a new one. Edit start, end, project, and notes directly.
              </p>
              <ul className="mt-7 space-y-2.5 border-t border-[#111]/15 pt-5 text-[13px] text-[#111]/70">
                {["Drag to move sessions between days", "Resize to adjust duration", "Right-click for edit, split, delete", "3, 5, or 7 day layouts"].map((line) => (
                  <li key={line} className="flex gap-2.5"><Check className="mt-0.5 h-3.5 w-3.5 text-[#e8442e]" aria-hidden />{line}</li>
                ))}
              </ul>
            </div>
            <div className="pb-14 md:col-span-7 md:py-20 md:pl-10">
              <div className="border border-[#111]/25 bg-white">
                <Image src={calendarShot} alt="Kairos week calendar" className="w-full" />
              </div>
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#111]/40">Fig. 3 — Week calendar with time blocks and editing.</p>
            </div>
          </div>
        </section>

        <section id="compare" className="border-b border-[#111]/20">
          <div className="mx-auto max-w-[1360px] px-5 py-14 md:px-8 md:py-20">
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">04 — Compare</p>
                <h2 className="mt-4 text-[42px] font-bold leading-[0.95] tracking-[-0.055em]">Free vs Pro.</h2>
                <p className="mt-4 text-[14px] leading-7 text-[#111]/60">
                  Start on Free. Upgrade only when you need unlimited projects and goals, Pomodoro, or deeper analytics.
                </p>
              </div>
              <div className="md:col-span-8">
                <div className="overflow-x-auto border border-[#111]/20">
                  <table className="w-full min-w-[520px] border-collapse text-left text-[12.5px]">
                    <thead className="bg-[#111] font-mono text-[10px] uppercase tracking-[0.12em] text-[#f2f0ea]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Feature</th>
                        <th className="w-32 px-4 py-3 font-semibold">Free</th>
                        <th className="w-32 px-4 py-3 font-semibold text-[#e8442e]">Pro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisons.map(([feature, free, pro]) => (
                        <tr key={feature} className="border-t border-[#111]/12">
                          <td className="px-4 py-2.5 text-[#111]/75">{feature}</td>
                          <td className="px-4 py-2.5 text-[#111]/65">{free === "Included" ? <Check className="h-3.5 w-3.5" aria-label="Included" /> : free === "—" ? <Minus className="h-3.5 w-3.5 text-[#111]/25" aria-label="Not included" /> : free}</td>
                          <td className="px-4 py-2.5 font-medium text-[#111]">{pro === "Included" ? <Check className="h-3.5 w-3.5 text-[#e8442e]" aria-label="Included" /> : pro === "—" ? <Minus className="h-3.5 w-3.5 text-[#111]/25" aria-label="Not included" /> : pro}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="border-b border-[#111]/20 bg-[#e8e4da]">
          <div className="mx-auto max-w-[1360px] px-5 py-14 md:px-8 md:py-20">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">05 — Pricing</p>
                <h2 className="mt-4 text-[42px] font-bold leading-[0.95] tracking-[-0.055em] md:text-[56px]">Straightforward numbers.</h2>
              </div>
              <p className="max-w-sm text-[13.5px] leading-6 text-[#111]/55">Monthly or yearly. Cancel anytime. Both plans include the native apps and offline sync.</p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <div className="border border-[#111]/25 bg-[#f2f0ea] p-8">
                <div className="flex items-baseline justify-between gap-3 border-b border-[#111]/15 pb-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#111]/45">Free</p>
                    <p className="mt-1 text-[18px] font-bold tracking-[-0.02em]">For getting started</p>
                  </div>
                  <p className="text-[44px] font-bold leading-none tracking-[-0.05em]">$0</p>
                </div>
                <ul className="mt-5 grid gap-2.5 text-[13px] text-[#111]/70 sm:grid-cols-2">
                  {["Unlimited tracking", "Week calendar & history", "5 active projects", "3 active goals", "Core analytics", "Native apps"].map((item) => (
                    <li key={item} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#111]/45" aria-hidden />{item}</li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-7 inline-flex h-11 w-full items-center justify-center bg-[#111] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f2f0ea] hover:bg-[#e8442e]">
                  Start free
                </Link>
              </div>
              <div className="border-2 border-[#111] bg-[#111] p-8 text-[#f2f0ea]">
                <div className="flex items-baseline justify-between gap-3 border-b border-white/15 pb-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#e8442e]">Pro</p>
                    <p className="mt-1 text-[18px] font-bold tracking-[-0.02em]">For deep work</p>
                  </div>
                  <p className="text-[44px] font-bold leading-none tracking-[-0.05em]">{monthlyPrice}</p>
                </div>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#f2f0ea]/45">{yearlyPrice} billed yearly</p>
                <ul className="mt-5 grid gap-2.5 text-[13px] text-[#f2f0ea]/80 sm:grid-cols-2">
                  {["Everything in Free", "Unlimited projects", "Unlimited goals", "Pomodoro cycles", "Advanced analytics", "Priority sync"].map((item) => (
                    <li key={item} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#e8442e]" aria-hidden />{item}</li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-7 inline-flex h-11 w-full items-center justify-center bg-[#e8442e] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-[#f25a44]">
                  Choose Pro
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="border-b border-[#111]/20">
          <div className="mx-auto max-w-[1360px] px-5 py-14 md:px-8 md:py-20">
            <div className="grid gap-8 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">06 — FAQ</p>
                <h2 className="mt-4 text-[42px] font-bold leading-[0.95] tracking-[-0.055em]">Details, settled.</h2>
              </div>
              <div className="md:col-span-8">
                <div className="grid gap-px border border-[#111]/20 bg-[#111]/20 sm:grid-cols-2">
                  {faqs.map(([q, a]) => (
                    <article key={q} className="bg-[#f2f0ea] p-6">
                      <h3 className="text-[16px] font-bold tracking-[-0.02em]">{q}</h3>
                      <p className="mt-2 text-[13px] leading-6 text-[#111]/60">{a}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1360px] px-5 py-16 md:px-8 md:py-24">
          <div className="grid items-center gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">Next step</p>
              <h2 className="mt-4 max-w-3xl text-[44px] font-bold leading-[0.92] tracking-[-0.06em] md:text-[64px]">
                Start measuring the week you actually have.
              </h2>
            </div>
            <div className="flex flex-col gap-3 md:col-span-4">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 bg-[#111] px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f2f0ea] hover:bg-[#e8442e]">
                Create free account <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <Link href={`${basePath}/download`} className="inline-flex h-12 items-center justify-center gap-2 border border-[#111]/30 px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] hover:border-[#111]">
                Download apps <Download className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#111]/20">
        <div className="mx-auto grid max-w-[1360px] gap-4 px-5 py-8 text-[11px] md:grid-cols-12 md:px-8">
          <div className="flex items-center gap-2 md:col-span-4">
            <Image src="/brand/kairos-mark.png" alt="" width={20} height={20} className="h-5 w-5 rounded-[3px]" />
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">© {new Date().getFullYear()} Kairos</span>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#111]/50 md:col-span-8 md:justify-end">
            <Link href="#capabilities" className="hover:text-[#111]">Capabilities</Link>
            <Link href="#pricing" className="hover:text-[#111]">Pricing</Link>
            <Link href={`${basePath}/download`} className="hover:text-[#111]">Download</Link>
            <Link href="/terms" className="hover:text-[#111]">Terms</Link>
            <Link href="/privacy" className="hover:text-[#111]">Privacy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function SwissDownload({ signedIn, basePath = "/preview/swiss" }: { signedIn: boolean; basePath?: string }) {
  const homeHref = basePath || "/";
  return (
    <div className="min-h-dvh bg-[#f2f0ea] text-[#111] antialiased">
      <SwissHeader signedIn={signedIn} homeHref={homeHref} downloadHref={`${basePath}/download`} download />
      <main className="mx-auto max-w-[1360px] px-5 py-12 md:px-8 md:py-16">
        <div className="grid gap-8 border-b border-[#111]/20 pb-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e8442e]">Download — specifications</p>
            <h1 className="mt-5 text-[50px] font-bold leading-[0.9] tracking-[-0.06em] md:text-[76px]">
              Native apps,
              <br />
              same workspace.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-[#111]/60">
              Install on up to three desktops or carry Kairos on Android. Every client syncs to the same account, and
              the native apps continue tracking when the network disappears.
            </p>
          </div>
          <div className="md:col-span-4 md:border-l md:border-[#111]/20 md:pl-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#111]/40">Quick facts</p>
            <ul className="mt-4 space-y-2.5 text-[12.5px] text-[#111]/70">
              <li className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 text-[#e8442e]" aria-hidden />Free with any Kairos account</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 text-[#e8442e]" aria-hidden />Offline timer queue included</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 text-[#e8442e]" aria-hidden />Checksums published for every build</li>
              <li className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 text-[#e8442e]" aria-hidden />No telemetry or ads</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {PLATFORM_DOWNLOADS.map((platform) => (
            <article key={platform.id} className="flex flex-col border border-[#111]/25 bg-[#faf8f3]">
              <div className="flex items-center justify-between border-b border-[#111]/15 px-6 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                <span className="text-[#e8442e]">{platform.os}</span>
                <span className="text-[#111]/35">{platform.version} / build {platform.build}</span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-[25px] font-bold leading-none tracking-[-0.04em]">{platform.product}</h2>
                <p className="mt-2 text-[12.5px] text-[#111]/55">{platform.architecture}</p>
                <dl className="mt-6 space-y-2 border-t border-[#111]/15 pt-4 text-[11.5px]">
                  <div className="flex justify-between gap-4"><dt className="text-[#111]/45">Requires</dt><dd className="text-right">{platform.minOS}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#111]/45">File</dt><dd className="font-mono">{platform.fileName}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#111]/45">Size</dt><dd className="font-mono">{platform.size}</dd></div>
                  <div className="flex justify-between gap-4"><dt className="text-[#111]/45">SHA-256</dt><dd className="font-mono" title={platform.sha256}>{shortHash(platform.sha256)}</dd></div>
                </dl>
                <a href={platform.url} download className="mt-7 inline-flex h-11 items-center justify-center gap-2 bg-[#111] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f2f0ea] hover:bg-[#e8442e]">
                  <Download className="h-3.5 w-3.5" aria-hidden /> {platform.cta}
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 grid items-center gap-4 border border-[#111]/25 bg-[#e8e4da] p-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e8442e]">Browser option</p>
            <h2 className="mt-2 text-[24px] font-bold tracking-[-0.03em]">{WEB_APP.product}</h2>
            <p className="mt-1 text-[13px] text-[#111]/55">{WEB_APP.detail} — no download required.</p>
          </div>
          <Link href="/signup" className="inline-flex h-11 items-center justify-center gap-2 border border-[#111] px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-[#111] hover:text-[#f2f0ea]">
            {WEB_APP.cta} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        <section className="mt-12 border-t border-[#111]/20 pt-8">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e8442e]">Installation</p>
          <div className="mt-5 grid gap-px border border-[#111]/20 bg-[#111]/15 md:grid-cols-3">
            {[
              ["01", "Create account", "Register free on the web. No payment details requested."],
              ["02", "Install your client", "Run the DMG, extract the Windows ZIP, or sideload the APK above."],
              ["03", "Sign in once", "Projects, goals, history, and a live timer appear on every device."],
            ].map(([n, title, body]) => (
              <div key={n} className="bg-[#f2f0ea] p-6">
                <p className="font-mono text-[11px] font-semibold text-[#e8442e]">{n}</p>
                <h3 className="mt-3 text-[18px] font-bold tracking-[-0.02em]">{title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-[#111]/60">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="mt-12 border-t border-[#111]/20 px-5 py-7 md:px-8">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#111]/45 sm:flex-row">
          <Link href={homeHref} className="hover:text-[#111]">← Back to overview</Link>
          <p>© {new Date().getFullYear()} Kairos · clarity first</p>
        </div>
      </footer>
    </div>
  );
}
