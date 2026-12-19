import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../../docs/screenshots/dashboard.png";
import goalsShot from "../../../../docs/screenshots/goals.png";
import {
  ArrowRight,
  Check,
  Download,
  Lock,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./shared";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const capabilities = [
  {
    n: "01",
    title: "One-click timers",
    body: "Start tracking in a second. Assign a project later without losing time. Pause, resume, or switch mid-session.",
  },
  {
    n: "02",
    title: "Drag-and-drop calendar",
    body: "Draw a block to add time, drag it to move it, right-click to edit. Fix the week in seconds, not spreadsheets.",
  },
  {
    n: "03",
    title: "Goals that roll up",
    body: "Daily, weekly, or monthly targets across nested projects. Progress, pace, and streaks update automatically.",
  },
  {
    n: "04",
    title: "Pomodoro built in",
    body: "Focus and break cycles with presets, custom durations, and automatic history beside the normal timer.",
  },
  {
    n: "05",
    title: "Analytics with context",
    body: "Compare periods, spot strongest days, and see where hours actually went — down to the minute.",
  },
  {
    n: "06",
    title: "Calm and private",
    body: "Dark mode by default, no gamified noise, no ads, no screen recording. Your workspace stays yours.",
  },
];

const specRows = [
  { feature: "Unlimited time tracking", free: true, pro: true },
  { feature: "Full week calendar and history", free: true, pro: true },
  { feature: "Active projects", free: "5", pro: "Unlimited" },
  { feature: "Active goals", free: "3", pro: "Unlimited" },
  { feature: "Core analytics", free: true, pro: true },
  { feature: "Pomodoro focus and break cycles", free: false, pro: true },
  { feature: "Advanced analytics and comparisons", free: false, pro: true },
];

const faqs = [
  {
    q: "Is Kairos free?",
    a: "Yes. The free plan includes core time tracking, a full calendar and history, up to 5 active projects, and 3 active goals. Pro removes those limits and adds Pomodoro and advanced analytics.",
  },
  {
    q: "Do I need to install anything?",
    a: "No. Kairos runs entirely in your browser on desktop, tablet, and phone. There are also native Mac, Windows, and Android apps if you want a menu bar or tray timer, Pomodoro, and a multi-day calendar without another tab.",
  },
  {
    q: "How is Kairos different from other time trackers?",
    a: "Kairos is built around calm precision: one-click timers that never block you on a project choice, a drag-and-drop week calendar for fixing entries after the fact, and goals that roll up across nested projects automatically.",
  },
  {
    q: "Can I edit time entries after tracking them?",
    a: "Every entry can be edited, moved, or deleted. Drag blocks on the week calendar, right-click for actions, or open an entry to change its project, start time, duration, or notes.",
  },
  {
    q: "Is my data private?",
    a: "Your sessions, projects, and goals belong to your workspace. Kairos does not sell your data, and exports are available whenever you want a copy.",
  },
];

function Mono({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.16em] ${className}`}>
      {children}
    </span>
  );
}

function TechnicalHeader({ signedIn, download = false }: { signedIn: boolean; download?: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#090909]/15 bg-[#f4f4f0]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/preview/technical" className="flex items-center gap-2.5" aria-label="Kairos technical preview">
          <Image src="/brand/kairos-mark.png" alt="" width={24} height={24} className="h-6 w-6 rounded-[4px]" priority />
          <span className="text-[15px] font-bold tracking-[-0.04em] text-[#090909]">KAIROS</span>
          <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-[#090909]/40 sm:inline">
            / time system
          </span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#090909]/55 lg:flex">
          <Link href={download ? "/preview/technical#capabilities" : "#capabilities"} className="transition-colors hover:text-[#090909]">Capabilities</Link>
          <Link href={download ? "/preview/technical#calendar" : "#calendar"} className="transition-colors hover:text-[#090909]">Calendar</Link>
          <Link href={download ? "/preview/technical#pricing" : "#pricing"} className="transition-colors hover:text-[#090909]">Pricing</Link>
          <Link href="/preview/technical/download" className={download ? "text-[#090909]" : "transition-colors hover:text-[#090909]"}>Download</Link>
          <Link href={download ? "/preview/technical#faq" : "#faq"} className="transition-colors hover:text-[#090909]">FAQ</Link>
        </nav>
        <div className="flex items-center gap-2">
          {signedIn ? (
            <Link href="/dashboard" className="inline-flex h-8 items-center gap-1.5 bg-[#090909] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f4f4f0] transition-colors hover:bg-[#ff4d00]">
              Dashboard <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#090909]/55 transition-colors hover:text-[#090909] sm:inline">
                Log in
              </Link>
              <Link href="/signup" className="inline-flex h-8 items-center gap-1.5 bg-[#090909] px-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f4f4f0] transition-colors hover:bg-[#ff4d00]">
                Start free <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function TechnicalFooter() {
  return (
    <footer className="overflow-hidden border-t border-[#090909]/15 bg-[#f4f4f0]">
      <div className="mx-auto max-w-[1320px] px-5 pt-12 md:px-8">
        <div className="grid gap-8 border-b border-[#090909]/15 pb-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/preview/technical" className="flex items-center gap-2.5" aria-label="Kairos technical landing">
              <Image src="/brand/kairos-mark.png" alt="" width={28} height={28} className="h-7 w-7 rounded-[4px]" />
              <span className="text-[16px] font-bold tracking-[-0.04em]">KAIROS</span>
            </Link>
            <p className="mt-3 max-w-xs text-[12.5px] leading-6 text-[#090909]/55">
              A calm time tracker for people who care where their hours go. Built dark-first, made to stay out
              of the way.
            </p>
            <Mono className="mt-4 block text-[#090909]/40">WEB / MACOS / WINDOWS / ANDROID</Mono>
          </div>
          <nav aria-label="Product">
            <Mono className="text-[#090909]/40">Product</Mono>
            <ul className="mt-3 space-y-2 text-[12px] font-medium text-[#090909]/60">
              <li><Link href="#capabilities" className="hover:text-[#090909]">Capabilities</Link></li>
              <li><Link href="#pricing" className="hover:text-[#090909]">Pricing</Link></li>
              <li><Link href="/preview/technical/download" className="hover:text-[#090909]">Downloads</Link></li>
              <li><Link href="#faq" className="hover:text-[#090909]">FAQ</Link></li>
            </ul>
          </nav>
          <nav aria-label="Account">
            <Mono className="text-[#090909]/40">Account</Mono>
            <ul className="mt-3 space-y-2 text-[12px] font-medium text-[#090909]/60">
              <li><Link href="/login" className="hover:text-[#090909]">Log in</Link></li>
              <li><Link href="/signup" className="hover:text-[#090909]">Create account</Link></li>
              <li><Link href="/forgot-password" className="hover:text-[#090909]">Reset password</Link></li>
              <li><Link href="/billing" className="hover:text-[#090909]">Billing</Link></li>
            </ul>
          </nav>
          <nav aria-label="Elsewhere">
            <Mono className="text-[#090909]/40">Elsewhere</Mono>
            <ul className="mt-3 space-y-2 text-[12px] font-medium text-[#090909]/60">
              <li><a href="https://github.com/coder-wolf/kairos" target="_blank" rel="noreferrer" className="hover:text-[#090909]">GitHub</a></li>
              <li><a href="https://www.producthunt.com/posts/kairos-21" target="_blank" rel="noreferrer" className="hover:text-[#090909]">Product Hunt</a></li>
              <li><a href="mailto:support@kairos-app.live" className="hover:text-[#090909]">Support</a></li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-b border-[#090909]/15 py-5 text-[11px] text-[#090909]/45 sm:flex-row sm:items-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em]">
            © {new Date().getFullYear()} Kairos · Time well spent
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
            <Link href="/terms" className="hover:text-[#090909]">Terms</Link>
            <Link href="/privacy" className="hover:text-[#090909]">Privacy</Link>
            <Link href="/refund" className="hover:text-[#090909]">Refund</Link>
            <span className="font-normal normal-case tracking-normal text-[#090909]/45">Free forever plan · Pro from {monthlyPrice}</span>
          </div>
        </div>

        <div className="flex justify-center overflow-hidden pt-2">
          <span className="select-none text-[clamp(5rem,20vw,17rem)] font-bold leading-[0.68] tracking-[-0.085em] text-[#090909]">
            KAIROS
          </span>
        </div>
      </div>
    </footer>
  );
}

function SectionTag({ index, label, className = "" }: { index: string; label: string; className?: string }) {
  return (
    <div className={`flex items-center gap-3 border-t border-[#090909]/20 pt-3 ${className}`}>
      <Mono className="text-[#ff4d00]">{index}</Mono>
      <span className="h-px w-6 bg-[#090909]/25" aria-hidden />
      <Mono className="text-[#090909]/55">{label}</Mono>
    </div>
  );
}

export function TechnicalLanding({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="min-h-dvh bg-[#f4f4f0] text-[#090909] antialiased">
      <TechnicalHeader signedIn={signedIn} />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[#090909]/15" aria-labelledby="technical-hero-heading">
          <div className="mx-auto max-w-[1320px] px-5 md:px-8">
            <div className="flex items-center justify-between border-b border-[#090909]/15 py-3">
              <Mono className="text-[#090909]/45">[ KAIROS / TIME TRACKING SYSTEM ]</Mono>
              <Mono className="text-[#090909]/45">EST. 2026 · V1.4.20</Mono>
            </div>

            <div className="grid gap-8 pb-10 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-8">
                <h1
                  id="technical-hero-heading"
                  className="text-[clamp(3.5rem,10.5vw,9.5rem)] font-bold leading-[0.82] tracking-[-0.075em] text-[#090909]"
                >
                  TRACK
                  <br />
                  TIME.
                  <br />
                  <span className="inline-flex items-center gap-4">
                    WASTE LESS.
                    <span className="mt-2 hidden h-[clamp(2rem,5vw,4.5rem)] w-[clamp(2rem,5vw,4.5rem)] shrink-0 bg-[#ff4d00] sm:inline-block" aria-hidden />
                  </span>
                </h1>
              </div>
              <div className="flex flex-col justify-end lg:col-span-4">
                <p className="border-t border-[#090909]/20 pt-5 text-[15px] leading-7 text-[#090909]/65">
                  Kairos is a calm, deliberate time tracker: one-click timers, an editable week calendar,
                  goals that roll up, and honest analytics. No gamified noise. No second job.
                </p>
                <div className="mt-7 flex flex-col gap-2.5 sm:flex-row lg:flex-col xl:flex-row">
                  <Link
                    href="/signup"
                    className="inline-flex h-11 items-center justify-center gap-2 bg-[#090909] px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f4f4f0] transition-colors hover:bg-[#ff4d00]"
                  >
                    Start tracking free <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <Link
                    href="/preview/technical/download"
                    className="inline-flex h-11 items-center justify-center gap-2 border border-[#090909] px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#090909] transition-colors hover:bg-[#090909] hover:text-[#f4f4f0]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden /> Download apps
                  </Link>
                </div>
                <p className="mt-4 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#090909]/40">
                  Free forever plan · No credit card required
                </p>
              </div>
            </div>

            {/* Stat strip */}
            <div className="grid grid-cols-2 border-t border-[#090909]/20 md:grid-cols-4">
              {[
                { value: "1 CLICK", label: "TO START A TIMER" },
                { value: "15 MIN", label: "SNAP PRECISION" },
                { value: "4 PLATFORMS", label: "WEB · MAC · WIN · ANDROID" },
                { value: "$0", label: "TO TRACK YOUR FIRST WEEK" },
              ].map((stat, i) => (
                <div key={stat.label} className={`py-5 md:px-5 ${i > 0 ? "md:border-l md:border-[#090909]/15" : ""} ${i % 2 === 1 ? "border-l border-[#090909]/15 pl-4 md:pl-5" : ""}`}>
                  <p className="text-[24px] font-bold tracking-[-0.05em] md:text-[30px]">{stat.value}</p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.13em] text-[#090909]/45">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Terminal + screenshot */}
            <div className="grid gap-4 border-t border-[#090909]/20 py-10 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-4">
                <div className="border border-[#090909] bg-[#090909] p-4 font-mono text-[11px] leading-6 text-[#f4f4f0]">
                  <div className="mb-3 flex items-center justify-between border-b border-white/15 pb-2 text-[9px] uppercase tracking-[0.14em] text-white/40">
                    <span>kairos — terminal</span>
                    <span>zsh</span>
                  </div>
                  <p><span className="text-[#ff4d00]">$</span> kairos start --project &quot;startup&quot;</p>
                  <p className="text-white/45">→ timer started · 00:00:00</p>
                  <p className="mt-2"><span className="text-[#ff4d00]">$</span> kairos week --summary</p>
                  <p className="text-white/45">→ 17h 12m tracked · 66% vs last week</p>
                  <p className="mt-2"><span className="text-[#ff4d00]">$</span> <span className="animate-pulse">▌</span></p>
                </div>
                <div className="border border-[#090909]/20 p-4">
                  <Mono className="text-[#090909]/40">What it is</Mono>
                  <ul className="mt-3 space-y-2 text-[12.5px] text-[#090909]/70">
                    <li className="flex gap-2"><span className="font-mono text-[#ff4d00]">+</span> A timer that starts before asking questions</li>
                    <li className="flex gap-2"><span className="font-mono text-[#ff4d00]">+</span> A calendar you can drag into shape</li>
                    <li className="flex gap-2"><span className="font-mono text-[#ff4d00]">+</span> Goals, habits, pomodoro, honest data</li>
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="border-2 border-[#090909] bg-[#090909] p-1.5 shadow-[8px_8px_0_0_#090909]/10">
                  <div className="flex h-8 items-center justify-between border-b border-white/15 px-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45">
                    <span>[ FIG. 01 — HOME / WEEK ]</span>
                    <span>1920×1080</span>
                  </div>
                  <Image
                    src={dashboardShot}
                    alt="Kairos home dashboard showing projects, weekly time tracked, and habit streaks"
                    priority
                    placeholder="blur"
                    sizes="(min-width: 1024px) 820px, 100vw"
                    className="h-auto w-full"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.13em] text-[#090909]/40">
                  <span>Kairos — Home</span>
                  <span>Dashboard / real product</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities table */}
        <section id="capabilities" className="scroll-mt-16 px-5 py-20 md:px-8 md:py-28" aria-labelledby="technical-capabilities-heading">
          <div className="mx-auto max-w-[1320px]">
            <div className="grid gap-6 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <SectionTag index="01" label="Capabilities" />
                <h2 id="technical-capabilities-heading" className="mt-5 text-[clamp(2.4rem,5.5vw,4.8rem)] font-bold leading-[0.88] tracking-[-0.065em]">
                  EVERYTHING YOU NEED.
                  <br />
                  <span className="text-[#090909]/30">NOTHING YOU DON&apos;T.</span>
                </h2>
              </div>
              <p className="text-[14px] leading-7 text-[#090909]/55 md:col-span-5 md:pb-1">
                Six deliberate pieces that stay out of your way until you need them. Built dark-first, made to
                feel like a quiet desk rather than a dashboard.
              </p>
            </div>

            <div className="mt-12 border-t border-[#090909]">
              {capabilities.map((item) => (
                <div
                  key={item.n}
                  className="group grid gap-2 border-b border-[#090909]/20 px-2 py-6 transition-colors hover:bg-[#090909] hover:text-[#f4f4f0] md:grid-cols-12 md:items-baseline md:gap-6 md:px-4"
                >
                  <Mono className="text-[#ff4d00] md:col-span-1">{item.n}</Mono>
                  <h3 className="text-[19px] font-bold tracking-[-0.03em] md:col-span-4 md:text-[21px]">{item.title}</h3>
                  <p className="text-[13px] leading-6 text-[#090909]/55 group-hover:text-[#f4f4f0]/65 md:col-span-6">
                    {item.body}
                  </p>
                  <span className="hidden justify-end md:col-span-1 md:flex">
                    <ArrowRight className="h-4 w-4 -rotate-45 text-[#090909]/35 transition-transform group-hover:rotate-0 group-hover:text-[#ff4d00]" aria-hidden />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Calendar plate */}
        <section id="calendar" className="scroll-mt-16 border-y border-[#090909]/15 bg-[#ebeae3] px-5 py-20 md:px-8 md:py-28" aria-labelledby="technical-calendar-heading">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <SectionTag index="02" label="Calendar" />
              <h2 id="technical-calendar-heading" className="mt-5 text-[clamp(2.4rem,4.5vw,4rem)] font-bold leading-[0.9] tracking-[-0.065em]">
                FIX YOUR WEEK
                <br />
                <span className="text-[#090909]/30">IN SECONDS.</span>
              </h2>
              <p className="mt-5 text-[14px] leading-7 text-[#090909]/60">
                Drag empty space to create an entry. Drag a block to move it. Right-click for edit, delete, or
                add time. Your whole week stays readable at a glance, with second-level detail when you need
                it.
              </p>
              <ul className="mt-7 border-t border-[#090909]">
                {[
                  "Drag to create and drag to move time blocks",
                  "Right-click menus for quick edits and deletes",
                  "Day totals, session counts, and a live now line",
                ].map((item, i) => (
                  <li key={item} className="flex items-baseline gap-3 border-b border-[#090909]/20 py-3 text-[13px] text-[#090909]/75">
                    <span className="font-mono text-[9px] text-[#ff4d00]">0{i + 1}</span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-7 inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#090909] underline decoration-[#ff4d00] decoration-2 underline-offset-4 hover:text-[#ff4d00]">
                Start your first week <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            <div className="lg:col-span-7">
              <div className="border-2 border-[#090909] bg-[#090909] p-1.5 shadow-[10px_10px_0_0_rgba(9,9,9,0.1)]">
                <div className="flex h-8 items-center justify-between border-b border-white/15 px-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45">
                  <span>[ FIG. 02 — CALENDAR / WEEK ]</span>
                  <span>Kairos</span>
                </div>
                <Image
                  src={calendarShot}
                  alt="Kairos week calendar with color-coded time blocks across Monday to Sunday"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 760px, 100vw"
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Goals plate */}
        <section className="px-5 py-20 md:px-8 md:py-28" aria-labelledby="technical-goals-heading">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div className="border-2 border-[#090909] bg-[#090909] p-1.5 shadow-[10px_10px_0_0_rgba(9,9,9,0.1)]">
                <div className="flex h-8 items-center justify-between border-b border-white/15 px-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45">
                  <span>[ FIG. 03 — GOALS / HABITS ]</span>
                  <span>Kairos</span>
                </div>
                <Image
                  src={goalsShot}
                  alt="Kairos goals and habits page with monthly rhythm, streaks, and progress"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 760px, 100vw"
                  className="h-auto w-full"
                />
              </div>
            </div>
            <div className="order-1 lg:order-2 lg:col-span-5">
              <SectionTag index="03" label="Goals &amp; habits" />
              <h2 id="technical-goals-heading" className="mt-5 text-[clamp(2.4rem,4.5vw,4rem)] font-bold leading-[0.9] tracking-[-0.065em]">
                INTENT,
                <br />
                <span className="text-[#090909]/30">MEASURED HONESTLY.</span>
              </h2>
              <p className="mt-5 text-[14px] leading-7 text-[#090909]/60">
                Set daily, weekly, or monthly targets across several projects. Habits show monthly rhythm and
                streaks; goals roll up automatically and tell you whether the week matched your intent.
              </p>
              <div className="mt-7 grid grid-cols-2 gap-3">
                {[
                  { k: "Streaks", v: "Automatic" },
                  { k: "Rollups", v: "Nested projects" },
                  { k: "Rhythm", v: "Monthly grid" },
                  { k: "Pace", v: "Daily · Weekly" },
                ].map((item) => (
                  <div key={item.k} className="border border-[#090909]/20 p-3">
                    <Mono className="text-[#090909]/40">{item.k}</Mono>
                    <p className="mt-1 text-[13px] font-semibold">{item.v}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Spec sheet */}
        <section className="border-y border-[#090909]/15 bg-[#ebeae3] px-5 py-16 md:px-8 md:py-20" aria-labelledby="technical-spec-heading">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <SectionTag index="04" label="Spec sheet" className="max-w-xs" />
                <h2 id="technical-spec-heading" className="mt-4 text-[30px] font-bold tracking-[-0.05em] md:text-[40px]">
                  What is included.
                </h2>
              </div>
              <Mono className="text-[#090909]/40">FREE VS PRO</Mono>
            </div>
            <div className="mt-8 overflow-x-auto border-t border-[#090909]">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#090909]/20">
                    <th className="py-3 pr-4 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#090909]/45">Feature</th>
                    <th className="w-28 py-3 px-4 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#090909]/45">Free</th>
                    <th className="w-32 py-3 pl-4 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#ff4d00]">Pro</th>
                  </tr>
                </thead>
                <tbody>
                  {specRows.map((row) => (
                    <tr key={row.feature} className="border-b border-[#090909]/15 text-[13px]">
                      <td className="py-3.5 pr-4 font-medium text-[#090909]/80">{row.feature}</td>
                      <td className="py-3.5 px-4 text-[#090909]/55">
                        {row.free === true ? <Check className="h-4 w-4 text-[#090909]" aria-label="Included" /> : row.free === false ? <span className="font-mono text-[#090909]/25">—</span> : <span className="font-semibold">{row.free}</span>}
                      </td>
                      <td className="py-3.5 pl-4 text-[#090909]">
                        {row.pro === true ? <Check className="h-4 w-4 text-[#ff4d00]" aria-label="Included" /> : <span className="font-semibold">{row.pro}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-16 px-5 py-20 md:px-8 md:py-28" aria-labelledby="technical-pricing-heading">
          <div className="mx-auto max-w-[1320px]">
            <div className="grid gap-6 md:grid-cols-12 md:items-end">
              <div className="md:col-span-7">
                <SectionTag index="05" label="Pricing" />
                <h2 id="technical-pricing-heading" className="mt-5 text-[clamp(2.4rem,5.5vw,4.8rem)] font-bold leading-[0.88] tracking-[-0.065em]">
                  FREE TO START.
                  <br />
                  <span className="text-[#090909]/30">PRO WHEN YOU GROW.</span>
                </h2>
              </div>
              <p className="text-[14px] leading-7 text-[#090909]/55 md:col-span-5 md:pb-1">
                No trial countdown, no credit card to start. Upgrade only when unlimited projects or focus
                blocks start to matter.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-2">
              <div className="flex flex-col border border-[#090909]/25 bg-[#f4f4f0] p-7">
                <div className="flex items-center justify-between">
                  <Mono className="text-[#090909]/45">Plan / 01</Mono>
                  <span className="h-2.5 w-2.5 bg-[#090909]/25" aria-hidden />
                </div>
                <h3 className="mt-5 text-[24px] font-bold tracking-[-0.04em]">FREE</h3>
                <p className="mt-1 text-[12.5px] text-[#090909]/50">Forever. No card, no expiry.</p>
                <p className="mt-6 text-[56px] font-bold leading-none tracking-[-0.06em]">$0</p>
                <Link href="/signup" className="mt-6 inline-flex h-11 items-center justify-center border border-[#090909] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-[#090909] hover:text-[#f4f4f0]">
                  Start free
                </Link>
                <ul className="mt-7 space-y-2.5 border-t border-[#090909]/20 pt-5 text-[12.5px] text-[#090909]/65">
                  {[
                    "Unlimited time tracking",
                    "Full week calendar and history",
                    "Up to 5 active projects",
                    "Up to 3 active goals",
                    "Core analytics",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#090909]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative flex flex-col bg-[#090909] p-7 text-[#f4f4f0]">
                <span className="absolute right-0 top-0 bg-[#ff4d00] px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
                  Most popular
                </span>
                <Mono className="text-[#ff4d00]">Plan / 02</Mono>
                <h3 className="mt-5 text-[24px] font-bold tracking-[-0.04em]">PRO</h3>
                <p className="mt-1 text-[12.5px] text-white/45">or {yearlyPrice} billed yearly — cancel anytime.</p>
                <p className="mt-6 text-[56px] font-bold leading-none tracking-[-0.06em] text-[#f4f4f0]">{monthlyPrice}</p>
                <Link href="/signup" className="mt-6 inline-flex h-11 items-center justify-center gap-2 bg-[#ff4d00] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#ff6a2c]">
                  Start free, upgrade later <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <ul className="mt-7 space-y-2.5 border-t border-white/15 pt-5 text-[12.5px] text-white/70">
                  {[
                    "Everything in Free",
                    "Unlimited projects and goals",
                    "Pomodoro focus and break cycles",
                    "Advanced analytics and comparisons",
                    "All future Pro features",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d00]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 border-t border-[#090909]/15 bg-[#f4f4f0] px-5 py-20 md:px-8 md:py-28" aria-labelledby="technical-faq-heading">
          <div className="mx-auto grid max-w-[1320px] gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionTag index="06" label="FAQ" />
              <h2 id="technical-faq-heading" className="mt-5 text-[clamp(2.4rem,4.5vw,4rem)] font-bold leading-[0.9] tracking-[-0.065em]">
                QUESTIONS,
                <br />
                <span className="text-[#090909]/30">ANSWERED.</span>
              </h2>
            </div>
            <div className="lg:col-span-8">
              <div className="border-t border-[#090909]">
                {faqs.map((faq, i) => (
                  <details key={faq.q} className="group border-b border-[#090909]/20 py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left [&::-webkit-details-marker]:hidden">
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-[9px] text-[#ff4d00]">0{i + 1}</span>
                        <h3 className="text-[15px] font-bold tracking-[-0.02em]">{faq.q}</h3>
                      </span>
                      <Plus className="h-4 w-4 shrink-0 text-[#090909]/45 transition-transform duration-200 group-open:rotate-45" aria-hidden />
                    </summary>
                    <p className="mt-3 pr-8 text-[13px] leading-7 text-[#090909]/55 md:pl-8">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[#090909] px-5 py-20 text-[#f4f4f0] md:px-8 md:py-28" aria-labelledby="technical-cta-heading">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <Mono className="text-white/40">[ NEXT / START ]</Mono>
              <Mono className="text-[#ff4d00]">FREE FOREVER</Mono>
            </div>
            <h2 id="technical-cta-heading" className="mt-8 max-w-5xl text-[clamp(2.8rem,8vw,7rem)] font-bold leading-[0.85] tracking-[-0.07em]">
              YOUR WEEK IS
              <br />
              ALREADY <span className="text-[#ff4d00]">HAPPENING.</span>
            </h2>
            <div className="mt-10 flex flex-col justify-between gap-6 border-t border-white/15 pt-6 md:flex-row md:items-center">
              <p className="max-w-xl text-[14px] leading-7 text-white/55">
                Start a timer in the next thirty seconds and see what your week actually looks like. Private
                by default. No credit card.
              </p>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Link href="/signup" className="inline-flex h-11 items-center justify-center gap-2 bg-[#f4f4f0] px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#090909] transition-colors hover:bg-[#ff4d00] hover:text-white">
                  Create free workspace <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <Link href="/login" className="inline-flex h-11 items-center justify-center border border-white/25 px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#090909]">
                  Log in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <TechnicalFooter />
    </div>
  );
}

export function TechnicalDownload({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="min-h-dvh bg-[#f4f4f0] text-[#090909] antialiased">
      <TechnicalHeader signedIn={signedIn} download />

      <main>
        <section className="border-b border-[#090909]/15 px-5 py-14 md:px-8 md:py-20" aria-labelledby="technical-download-heading">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex items-center justify-between border-b border-[#090909]/15 pb-3">
              <Mono className="text-[#090909]/45">[ KAIROS / DOWNLOAD ]</Mono>
              <Mono className="text-[#090909]/45">V1.4.20 · SIGNED BUILDS</Mono>
            </div>
            <div className="grid gap-8 pt-8 md:grid-cols-12 md:pt-12">
              <div className="md:col-span-8">
                <h1 id="technical-download-heading" className="text-[clamp(3.2rem,9vw,8rem)] font-bold leading-[0.82] tracking-[-0.075em]">
                  GET THE
                  <br />
                  BUILD<span className="text-[#ff4d00]">.</span>
                </h1>
              </div>
              <div className="flex flex-col justify-end md:col-span-4">
                <p className="border-t border-[#090909]/20 pt-5 text-[14.5px] leading-7 text-[#090909]/60">
                  The same calm workspace on your Mac menu bar, Windows tray, Android phone, or any browser
                  tab. Download once, sign in, and everything stays in sync.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {["SIGNED BUILDS", "SHA-256 LISTED", "FREE ACCOUNT"].map((tag) => (
                    <span key={tag} className="border border-[#090909]/25 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#090909]/55">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-14 md:px-8 md:py-20" aria-labelledby="technical-directory-heading">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <SectionTag index="01" label="Download directory" className="max-w-xs" />
                <h2 id="technical-directory-heading" className="mt-4 text-[32px] font-bold tracking-[-0.05em] md:text-[42px]">
                  Pick your platform.
                </h2>
              </div>
              <Mono className="text-[#090909]/40">ONE ACCOUNT · ALL PLATFORMS</Mono>
            </div>

            <div className="mt-8 border-t-2 border-[#090909]">
              {PLATFORM_DOWNLOADS.map((platform, index) => (
                <div key={platform.id} className="grid gap-5 border-b border-[#090909]/20 py-7 md:grid-cols-12 md:items-center md:gap-4">
                  <div className="md:col-span-4">
                    <Mono className="text-[#ff4d00]">0{index + 1} / {platform.os.toUpperCase()}</Mono>
                    <h3 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em] md:text-[34px]">
                      {platform.os}
                    </h3>
                    <p className="mt-2 text-[12px] text-[#090909]/50">
                      {platform.product} · v{platform.version} (build {platform.build})
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-3">
                    <div>
                      <Mono className="text-[#090909]/35">Size</Mono>
                      <p className="mt-1 text-[12.5px] font-semibold">{platform.size}</p>
                    </div>
                    <div>
                      <Mono className="text-[#090909]/35">Requires</Mono>
                      <p className="mt-1 text-[12.5px] text-[#090909]/70">{platform.minOS}</p>
                    </div>
                    <div>
                      <Mono className="text-[#090909]/35">Architecture</Mono>
                      <p className="mt-1 text-[12.5px] text-[#090909]/70">{platform.architecture}</p>
                    </div>
                    <div className="col-span-2 md:col-span-3">
                      <Mono className="text-[#090909]/35">SHA-256</Mono>
                      <p className="mt-1 truncate font-mono text-[10px] text-[#090909]/45" title={platform.sha256}>
                        {shortHash(platform.sha256)}
                      </p>
                    </div>
                  </div>
                  <div className="md:col-span-3 md:flex md:justify-end">
                    <a
                      href={platform.url}
                      download
                      className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#090909] px-5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#f4f4f0] transition-colors hover:bg-[#ff4d00] md:w-auto"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden /> {platform.cta}
                    </a>
                  </div>
                </div>
              ))}

              <div className="grid gap-5 border-b border-[#090909]/20 py-7 md:grid-cols-12 md:items-center md:gap-4">
                <div className="md:col-span-4">
                  <Mono className="text-[#ff4d00]">04 / WEB</Mono>
                  <h3 className="mt-2 text-[28px] font-bold leading-none tracking-[-0.045em] md:text-[34px]">Web</h3>
                  <p className="mt-2 text-[12px] text-[#090909]/50">{WEB_APP.product} · {WEB_APP.detail}</p>
                </div>
                <div className="md:col-span-5">
                  <p className="text-[12.5px] leading-6 text-[#090909]/60">
                    Nothing to install. Works in any modern browser on desktop, tablet, and phone. Start a
                    timer from anywhere, then finish on the desktop app.
                  </p>
                </div>
                <div className="md:col-span-3 md:flex md:justify-end">
                  <Link
                    href={WEB_APP.url}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 border border-[#090909] px-5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-[#090909] hover:text-[#f4f4f0] md:w-auto"
                  >
                    {WEB_APP.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#090909]/15 bg-[#ebeae3] px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-[1320px]">
            <SectionTag index="02" label="What ships" className="max-w-xs" />
            <h2 className="mt-4 text-[30px] font-bold tracking-[-0.05em] md:text-[40px]">
              The same calm workspace, on every screen.
            </h2>
            <div className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { n: "01", title: "Menu bar & tray timer", body: "Start, pause, and switch projects without opening another window." },
                { n: "02", title: "Pomodoro cycles", body: "Focus and break blocks with automatic history and presets." },
                { n: "03", title: "Editable calendar", body: "A multi-day view that grows with the window and syncs everywhere." },
                { n: "04", title: "Goals & habits", body: "Keep streaks and targets in view on desktop and mobile." },
              ].map((item) => (
                <div key={item.n} className="border-t border-[#090909] pt-4">
                  <Mono className="text-[#ff4d00]">{item.n}</Mono>
                  <h3 className="mt-3 text-[15px] font-bold tracking-[-0.02em]">{item.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-[#090909]/55">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-[1320px]">
            <div className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <SectionTag index="03" label="Install" className="max-w-xs" />
                <h2 className="mt-4 text-[30px] font-bold tracking-[-0.05em] md:text-[40px]">
                  Up and running in three steps.
                </h2>
                <p className="mt-4 max-w-md text-[13px] leading-6 text-[#090909]/55">
                  Signed builds with published checksums. The desktop apps connect to the same Kairos account
                  as the web app.
                </p>
              </div>
              <div className="md:col-span-7">
                <div className="border-t border-[#090909]">
                  {[
                    { n: "01", title: "Download & install", body: "Grab the build for your platform. macOS is a universal DMG, Windows ships as a zip, and Android installs from the APK." },
                    { n: "02", title: "Sign in once", body: "Use the same Kairos account you use on the web. Projects, sessions, goals, and settings sync automatically." },
                    { n: "03", title: "Start the clock", body: "Use the menu bar, tray, widget, or browser. The timer keeps running while you focus on the work." },
                  ].map((step) => (
                    <div key={step.n} className="grid gap-1 border-b border-[#090909]/20 py-5 md:grid-cols-[60px_1fr] md:gap-4">
                      <Mono className="text-[#ff4d00]">{step.n}</Mono>
                      <div>
                        <h3 className="text-[15px] font-bold tracking-[-0.02em]">{step.title}</h3>
                        <p className="mt-1.5 text-[12.5px] leading-6 text-[#090909]/55">{step.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#090909] px-5 py-20 text-[#f4f4f0] md:px-8 md:py-24">
          <div className="mx-auto max-w-[1320px]">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <Mono className="text-white/40">[ SECURITY / PRIVACY ]</Mono>
              <ShieldCheck className="h-4 w-4 text-[#ff4d00]" aria-hidden />
            </div>
            <h2 className="mt-8 max-w-4xl text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[0.88] tracking-[-0.065em]">
              PRIVATE BY DEFAULT.
              <br />
              <span className="text-white/35">FAST ON EVERY PLATFORM.</span>
            </h2>
            <div className="mt-8 flex flex-col justify-between gap-6 border-t border-white/15 pt-6 md:flex-row md:items-center">
              <p className="max-w-xl text-[14px] leading-7 text-white/55">
                No ads, no screen recording, no keystroke tracking. Just the timer you started, synced to the
                places you work.
              </p>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Link href="/signup" className="inline-flex h-11 items-center justify-center gap-2 bg-[#f4f4f0] px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#090909] transition-colors hover:bg-[#ff4d00] hover:text-white">
                  Create free workspace <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <Link href="/preview/technical/download" className="inline-flex h-11 items-center justify-center gap-2 border border-white/25 px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#090909]">
                  <Lock className="h-3.5 w-3.5" aria-hidden /> Back to top
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <TechnicalFooter />
    </div>
  );
}
