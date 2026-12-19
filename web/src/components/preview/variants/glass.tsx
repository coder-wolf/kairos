import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../../docs/screenshots/dashboard.png";
import goalsShot from "../../../../docs/screenshots/goals.png";
import {
  ArrowRight,
  BarChart3,
  CalendarRange,
  Check,
  Command,
  Download,
  Flame,
  Globe,
  Laptop,
  Lock,
  Monitor,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Timer,
  Zap,
} from "lucide-react";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./shared";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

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

const habitDots = new Set([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 15, 16, 18, 19, 20, 21, 23]);

function GlassBackdrop() {
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute -left-40 top-[-120px] h-[520px] w-[520px] rounded-full bg-[#5d4dff]/25 blur-[140px]" />
      <div aria-hidden className="pointer-events-none absolute -right-44 top-[30px] h-[540px] w-[540px] rounded-full bg-[#ff69c8]/15 blur-[150px]" />
      <div aria-hidden className="pointer-events-none absolute left-1/3 top-[340px] h-[420px] w-[420px] rounded-full bg-[#3f8cff]/18 blur-[150px]" />
      <div aria-hidden className="kairos-grid-lines kairos-grid-lines-fade pointer-events-none absolute inset-0 opacity-45" />
    </>
  );
}

function GlassHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-[#05060b]/60 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/preview/glass" className="flex items-center gap-2.5" aria-label="Kairos glass preview">
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-gradient-to-br from-[#8b9cff] via-[#b57bff] to-[#ff7ac8] shadow-[0_0_22px_rgba(139,156,255,0.5)]">
            <Image src="/brand/kairos-mark.png" alt="" width={26} height={26} className="h-[26px] w-[26px] rounded-[8px]" priority />
          </span>
          <span className="text-[16px] font-semibold tracking-[-0.03em] text-white">kairos</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-[12.5px] font-medium text-white/55 md:flex">
          <Link href="#features" className="transition-colors hover:text-white">Features</Link>
          <Link href="#showcase" className="transition-colors hover:text-white">Showcase</Link>
          <Link href="#pricing" className="transition-colors hover:text-white">Pricing</Link>
          <Link href="/preview/glass/download" className="transition-colors hover:text-white">Download</Link>
          <Link href="#faq" className="transition-colors hover:text-white">FAQ</Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {signedIn ? (
            <Link href="/dashboard" className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] px-4 text-[12px] font-semibold text-white shadow-[0_0_28px_-6px_rgba(139,124,255,0.7)] transition-transform hover:-translate-y-0.5">
              Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden h-9 items-center rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 text-[12px] font-medium text-white/65 backdrop-blur transition-colors hover:border-white/20 hover:text-white sm:inline-flex">
                Log in
              </Link>
              <Link href="/signup" className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] px-4 text-[12px] font-semibold text-white shadow-[0_0_28px_-6px_rgba(139,124,255,0.7)] transition-transform hover:-translate-y-0.5">
                Start free <Command className="h-3 w-3" aria-hidden />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function GlassFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#04050a]">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-48 w-[70%] -translate-x-1/2 rounded-full bg-[#6f5ef2]/15 blur-[100px]" />
      <div className="relative mx-auto max-w-6xl px-5 py-14 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/preview/glass" className="flex items-center gap-2.5" aria-label="Kairos glass landing">
              <Image src="/brand/kairos-mark.png" alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-[9px]" />
              <span className="text-[16px] font-semibold tracking-[-0.03em] text-white">kairos</span>
            </Link>
            <p className="mt-3 max-w-xs text-[12px] leading-6 text-white/40">
              A calm time tracker for people who care where their hours go. Built dark-first, made to stay out
              of the way.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] text-white/45 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5ef2b0] shadow-[0_0_10px_#5ef2b0]" />
              WEB · MACOS · WINDOWS · ANDROID
            </div>
          </div>
          <nav aria-label="Product">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Product</p>
            <ul className="mt-3 space-y-2 text-[12px] font-medium text-white/50">
              <li><Link href="#features" className="hover:text-white">Features</Link></li>
              <li><Link href="#pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link href="/preview/glass/download" className="hover:text-white">Downloads</Link></li>
              <li><Link href="#faq" className="hover:text-white">FAQ</Link></li>
            </ul>
          </nav>
          <nav aria-label="Account">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Account</p>
            <ul className="mt-3 space-y-2 text-[12px] font-medium text-white/50">
              <li><Link href="/login" className="hover:text-white">Log in</Link></li>
              <li><Link href="/signup" className="hover:text-white">Create account</Link></li>
              <li><Link href="/forgot-password" className="hover:text-white">Reset password</Link></li>
              <li><Link href="/billing" className="hover:text-white">Billing</Link></li>
            </ul>
          </nav>
          <nav aria-label="Elsewhere">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Elsewhere</p>
            <ul className="mt-3 space-y-2 text-[12px] font-medium text-white/50">
              <li><a href="https://github.com/coder-wolf/kairos" target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a></li>
              <li><a href="https://www.producthunt.com/posts/kairos-21" target="_blank" rel="noreferrer" className="hover:text-white">Product Hunt</a></li>
              <li><a href="mailto:support@kairos-app.live" className="hover:text-white">Support</a></li>
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.07] pt-6 text-[11px] text-white/30 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Kairos. Time well spent.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium">
            <Link href="/terms" className="hover:text-white/60">Terms</Link>
            <Link href="/privacy" className="hover:text-white/60">Privacy</Link>
            <Link href="/refund" className="hover:text-white/60">Refund Policy</Link>
            <p className="font-normal">Free forever plan · Pro from {monthlyPrice}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function GlassFrame({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative rounded-[22px] bg-gradient-to-b from-white/[0.18] via-white/[0.06] to-white/[0.03] p-px shadow-[0_40px_120px_-45px_rgba(111,94,242,0.8)] ${className}`}>
      <div className="overflow-hidden rounded-[21px] bg-[#070811]/90 backdrop-blur-2xl">
        <div className="flex h-10 items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-4">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span className="truncate px-3 text-[10px] font-medium text-white/35">{label}</span>
          <span className="w-10" aria-hidden />
        </div>
        {children}
      </div>
    </div>
  );
}

export function GlassLanding({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#05060b] text-white antialiased">
      <GlassHeader signedIn={signedIn} />

      <main className="pt-16">
        {/* Hero */}
        <section className="relative overflow-hidden px-5 pb-20 pt-20 md:px-8 md:pb-28 md:pt-28" aria-labelledby="glass-hero-heading">
          <GlassBackdrop />
          <div className="relative mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-3.5 py-1.5 text-[11px] font-medium text-white/65 backdrop-blur-xl">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8b9cff] shadow-[0_0_9px_#8b9cff]" />
              Kairos 1.4.20 · theme studio &amp; command speed
            </span>
            <h1
              id="glass-hero-heading"
              className="mx-auto mt-7 max-w-3xl text-[48px] font-semibold leading-[0.98] tracking-[-0.06em] md:text-[84px]"
            >
              <span className="bg-gradient-to-b from-white via-white to-[#9c9dea] bg-clip-text text-transparent">
                Command
              </span>{" "}
              <span className="bg-gradient-to-r from-[#8b9cff] via-[#b486ff] to-[#ff86cf] bg-clip-text text-transparent">
                your time.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-7 text-white/50 md:text-[17.5px]">
              One-click timers, an editable week calendar, habits, goals, and honest analytics — wrapped in a
              fast, quiet interface that feels one keystroke away.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] px-6 text-[13.5px] font-semibold text-white shadow-[0_0_40px_-8px_rgba(139,124,255,0.85)] transition-transform hover:-translate-y-0.5 sm:w-auto"
              >
                Start tracking free <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/preview/glass/download"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 text-[13.5px] font-semibold text-white/80 backdrop-blur-xl transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white sm:w-auto"
              >
                <Download className="h-4 w-4" aria-hidden /> Download Kairos
              </Link>
            </div>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/30">
              Free forever plan · macOS · Windows · Android · Web
            </p>

            {/* Command palette visual */}
            <div className="relative mx-auto mt-16 max-w-3xl text-left md:mt-20">
              <div aria-hidden className="pointer-events-none absolute -inset-x-16 -top-16 bottom-0 rounded-full bg-gradient-to-r from-[#4863ff]/25 via-[#9b5cff]/20 to-[#ff5cc4]/20 blur-[90px]" />
              <div className="relative rounded-[24px] bg-gradient-to-b from-white/[0.22] via-white/[0.07] to-white/[0.04] p-px shadow-[0_50px_140px_-40px_rgba(110,90,255,0.75)]">
                <div className="rounded-[23px] bg-[#0a0b14]/85 p-2.5 backdrop-blur-2xl">
                  <div className="flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-white/[0.055] px-4 py-3.5">
                    <Search className="h-4 w-4 text-white/40" aria-hidden />
                    <span className="flex-1 text-[13.5px] text-white/55">Search timers, projects, goals…</span>
                    <span className="rounded-md border border-white/[0.12] bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-white/45">
                      ⌘K
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {[
                      { icon: Zap, label: "Start tracking", meta: "Startup Work · just now", active: true, tone: "from-[#6f8fff] to-[#8b7cff]" },
                      { icon: Timer, label: "Start Pomodoro", meta: "25 min focus block", active: false, tone: "from-[#ff9d5c] to-[#ff5c8a]" },
                      { icon: CalendarRange, label: "Open calendar", meta: "This week · 17h tracked", active: false, tone: "from-[#3fc7ff] to-[#4f7dff]" },
                      { icon: Target, label: "New goal", meta: "Daily, weekly, or monthly", active: false, tone: "from-[#3ee0a2] to-[#13a97a]" },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${
                            item.active
                              ? "border border-white/[0.12] bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                              : "border border-transparent"
                          }`}
                        >
                          <span className={`grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br ${item.tone} text-white shadow-[0_0_18px_-4px_rgba(139,124,255,0.7)]`}>
                            <Icon className="h-3.5 w-3.5" aria-hidden />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12.5px] font-medium text-white/85">{item.label}</p>
                            <p className="truncate text-[10.5px] text-white/35">{item.meta}</p>
                          </div>
                          {item.active ? (
                            <span className="rounded-md border border-white/[0.12] bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] text-white/50">
                              ↵
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-white/[0.07] px-3 pt-2.5 pb-1 font-mono text-[9.5px] text-white/30">
                    <span>↑↓ navigate</span>
                    <span>↵ select</span>
                    <span>esc close</span>
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute -left-44 top-20 hidden w-[176px] -rotate-[4deg] rounded-2xl border border-white/[0.12] bg-white/[0.07] p-3.5 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl xl:block">
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">This week</p>
                <p className="mt-1 text-[22px] font-semibold tracking-[-0.04em]">17h 12m</p>
                <p className="mt-0.5 text-[10px] text-[#5ef2b0]">+66% vs last week</p>
              </div>
              <div className="pointer-events-none absolute -right-48 top-8 hidden w-[180px] rotate-[4deg] rounded-2xl border border-white/[0.12] bg-white/[0.07] p-3.5 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl xl:block">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="inline-flex items-center gap-1.5 text-[#ffb27a]"><Flame className="h-3 w-3" aria-hidden /> Focus</span>
                  <span className="font-mono text-white/40">25:00</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-[#8b9cff] to-[#ff86cf]" />
                </div>
                <p className="mt-2 text-[10px] text-white/35">Startup Work · deep block</p>
              </div>
            </div>
          </div>
        </section>

        {/* System ticker */}
        <section className="border-y border-white/[0.07] bg-white/[0.015]" aria-label="Highlights">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-5 py-5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35 md:px-8">
            <span className="inline-flex items-center gap-2"><Sparkles className="h-3 w-3 text-[#8b9cff]" aria-hidden /> 1-click timers</span>
            <span className="text-white/15">/</span>
            <span>25-min focus blocks</span>
            <span className="text-white/15">/</span>
            <span>editable week calendar</span>
            <span className="text-white/15">/</span>
            <span>habit streaks</span>
            <span className="text-white/15">/</span>
            <span>0 ads</span>
          </div>
        </section>

        {/* Bento glass features */}
        <section id="features" className="relative scroll-mt-24 px-5 py-24 md:px-8 md:py-32" aria-labelledby="glass-features-heading">
          <div aria-hidden className="pointer-events-none absolute right-0 top-1/4 h-[420px] w-[420px] rounded-full bg-[#7b5cff]/10 blur-[130px]" />
          <div className="relative mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a8b2ff]">Built like a command center</span>
              <h2 id="glass-features-heading" className="mt-3 text-[34px] font-semibold leading-[1.02] tracking-[-0.05em] md:text-[50px]">
                <span className="bg-gradient-to-b from-white to-white/55 bg-clip-text text-transparent">
                  Fast where it matters.
                </span>{" "}
                <span className="text-white/35">Quiet everywhere else.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/45">
                Glass panels, keyboard-first flows, and just enough glow to keep the work feeling alive.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-6">
              <article className="relative overflow-hidden rounded-[26px] border border-white/[0.1] bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-6 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_30px_70px_-40px_rgba(111,94,242,0.55)] md:col-span-4">
                <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full bg-[#7c6df2]/20 blur-3xl" />
                <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center">
                  <div className="sm:w-[45%]">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#6f8fff] to-[#b57bff] text-white shadow-[0_0_22px_-4px_rgba(139,124,255,0.8)]">
                      <Zap className="h-4 w-4" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.025em]">One-keystroke timers</h3>
                    <p className="mt-2 text-[13px] leading-6 text-white/45">
                      Start the clock first and assign the project later. Pause, resume, or switch mid-session
                      without losing a second.
                    </p>
                  </div>
                  <div className="flex-1 rounded-2xl border border-white/[0.1] bg-[#070811]/70 p-4 backdrop-blur">
                    <div className="flex items-center justify-between text-[10px] text-white/40">
                      <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#5ef2b0] shadow-[0_0_8px_#5ef2b0]" /> Startup Work</span>
                      <span className="font-mono">RUNNING</span>
                    </div>
                    <p className="mt-4 text-center font-mono text-[32px] font-medium tracking-[-0.05em]">00:31:07</p>
                    <p className="mt-1 text-center text-[10px] text-white/30">Publishing the onboarding flow</p>
                    <div className="mt-4 flex justify-center gap-2">
                      <span className="rounded-lg bg-gradient-to-r from-[#6f8fff] to-[#8b7cff] px-3.5 py-1.5 text-[10.5px] font-semibold text-white">Pause</span>
                      <span className="rounded-lg border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-[10.5px] font-semibold text-white/65">Stop</span>
                    </div>
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[26px] border border-white/[0.1] bg-gradient-to-b from-[#ff946e]/[0.12] to-white/[0.02] p-6 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] md:col-span-2">
                <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#ff7a59]/20 blur-3xl" />
                <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#ff9d5c] to-[#ff5c8a] text-white shadow-[0_0_22px_-4px_rgba(255,124,130,0.8)]">
                  <Timer className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="relative mt-4 text-[18px] font-semibold tracking-[-0.025em]">Pomodoro built in</h3>
                <p className="relative mt-2 text-[13px] leading-6 text-white/45">Focus and break cycles with presets and automatic history.</p>
                <div className="relative mt-5 flex justify-center">
                  <div className="grid h-32 w-32 place-items-center rounded-full shadow-[0_0_40px_-10px_rgba(139,124,255,0.8)]" style={{ background: "conic-gradient(#8b9cff 0 68%, rgba(255,255,255,0.08) 68% 100%)" }}>
                    <div className="grid h-[114px] w-[114px] place-items-center rounded-full bg-[#0a0b14] text-center">
                      <div>
                        <p className="font-mono text-[22px] font-semibold tracking-[-0.04em]">25:00</p>
                        <p className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/35">focus</p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[26px] border border-white/[0.1] bg-gradient-to-b from-[#3fc7ff]/[0.1] to-white/[0.02] p-6 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] md:col-span-2">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#3fc7ff] to-[#4f7dff] text-white shadow-[0_0_22px_-4px_rgba(79,125,255,0.8)]">
                  <CalendarRange className="h-4 w-4" aria-hidden />
                </span>
                <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.025em]">Drag-and-drop calendar</h3>
                <p className="mt-2 text-[13px] leading-6 text-white/45">Draw a block to add time, drag it to move it, right-click to edit.</p>
                <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#070811]/70 p-3">
                  <div className="grid grid-cols-7 gap-1 text-center font-mono text-[8px] text-white/25">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={`${d}-${i}`}>{d}</span>)}
                  </div>
                  <div className="mt-1.5 grid grid-cols-7 gap-1">
                    {[
                      ["bg-[#8b7cf6] h-4", "bg-[#8b7cf6]/40 h-2.5"],
                      ["bg-[#5ef2b0]/70 h-5", "bg-[#8b7cf6]/35 h-2"],
                      ["bg-[#ffb86b]/70 h-4", "bg-[#ff7ac8]/50 h-3"],
                      ["bg-[#8b7cf6]/70 h-3.5", "bg-[#5ef2b0]/60 h-3"],
                      ["bg-[#5fb8ff]/60 h-3"],
                      ["bg-[#ff7ac8]/50 h-4"],
                      ["bg-[#ffd36b]/60 h-2.5"],
                    ].map((col, i) => (
                      <div key={i} className="flex min-h-[54px] flex-col gap-1 rounded-lg bg-white/[0.03] p-1">
                        {col.map((cls, j) => <span key={j} className={`rounded-[3px] ${cls}`} />)}
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[26px] border border-white/[0.1] bg-gradient-to-b from-[#5ef2b0]/[0.08] to-white/[0.02] p-6 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] md:col-span-4">
                <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
                  <div className="sm:w-[40%]">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#3ee0a2] to-[#13a97a] text-white shadow-[0_0_22px_-4px_rgba(30,200,140,0.75)]">
                      <Target className="h-4 w-4" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.025em]">Goals &amp; habits that keep up</h3>
                    <p className="mt-2 text-[13px] leading-6 text-white/45">
                      Daily, weekly, or monthly targets across projects and habits. Streaks, pace, and the
                      monthly rhythm update automatically.
                    </p>
                  </div>
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="rounded-2xl border border-white/[0.08] bg-[#070811]/70 p-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-medium text-white/80">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#5ef2b0]" />
                          <span className="truncate">Read every day</span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[#ffb86b]">
                          <Flame className="h-3 w-3" aria-hidden /> 12 days
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                          <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-[#3ee0a2] to-[#5ef2b0]" />
                        </div>
                        <span className="font-mono text-[9px] text-white/35">62%</span>
                      </div>
                      <div className="mt-2.5 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1">
                        {Array.from({ length: 24 }).map((_, i) => (
                          <span key={i} className={`aspect-square rounded-[2px] ${habitDots.has(i) ? "bg-[#43d79e]" : "bg-white/[0.07]"}`} />
                        ))}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/[0.08] bg-[#070811]/70 p-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-medium text-white/80">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff9d5c]" />
                          <span className="truncate">Move the startup forward</span>
                        </span>
                        <span className="font-mono text-[9px] text-white/35">20h / wk</span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                          <div className="h-full w-[30%] rounded-full bg-gradient-to-r from-[#ff9d5c] to-[#ff7ac8]" />
                        </div>
                        <span className="font-mono text-[9px] text-white/35">30%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[26px] border border-white/[0.1] bg-gradient-to-b from-white/[0.08] to-white/[0.02] p-6 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] md:col-span-6">
                <div className="flex flex-col gap-7 lg:flex-row lg:items-center">
                  <div className="lg:w-[36%]">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#ff6ea8] to-[#7c6df2] text-white shadow-[0_0_22px_-4px_rgba(190,105,255,0.8)]">
                      <BarChart3 className="h-4 w-4" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.025em]">Analytics with context</h3>
                    <p className="mt-2 text-[13px] leading-6 text-white/45">
                      Compare periods, spot your strongest days, and see where hours actually went — down to
                      the minute. Calm and private, with no ads or screen recording.
                    </p>
                  </div>
                  <div className="grid flex-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/[0.08] bg-[#070811]/70 p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">This week</p>
                          <p className="mt-1 text-[22px] font-semibold tracking-[-0.04em]">17h 12m</p>
                        </div>
                        <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] text-white/40">Weekly</span>
                      </div>
                      <div className="mt-4 flex h-20 items-end gap-1.5">
                        {[58, 74, 42, 66, 92, 35, 24].map((h, i) => (
                          <span
                            key={i}
                            className="flex-1 rounded-t-[3px]"
                            style={{
                              height: `${h}%`,
                              background: i === 4 ? "linear-gradient(180deg,#b8a8ff,#7c6df2)" : "rgba(139,124,246,0.32)",
                            }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#070811]/70 p-4">
                      {[
                        { icon: ShieldCheck, title: "Private by default", body: "No ads, no screen recording, no keystroke tracking." },
                        { icon: Globe, title: "Everywhere you are", body: "Web, macOS, Windows, and Android stay in sync." },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.title} className="flex items-start gap-3">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-[#a8b2ff]">
                              <Icon className="h-3.5 w-3.5" aria-hidden />
                            </span>
                            <div>
                              <p className="text-[12px] font-medium text-white/80">{item.title}</p>
                              <p className="mt-0.5 text-[10.5px] leading-4 text-white/35">{item.body}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Showcase dashboard */}
        <section id="showcase" className="relative scroll-mt-24 border-y border-white/[0.07] bg-white/[0.015] px-5 py-24 md:px-8 md:py-32" aria-labelledby="glass-showcase-heading">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6f5ef2]/15 blur-[130px]" />
          <div className="relative mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a8b2ff]">The command center</span>
              <h2 id="glass-showcase-heading" className="mt-3 text-[34px] font-semibold leading-[1.02] tracking-[-0.05em] md:text-[48px]">
                All signal. <span className="text-white/35">No noise.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/45">
                Today&apos;s focus, weekly progress, active projects, and habit streaks in one quiet surface.
              </p>
            </div>
            <div className="relative mx-auto mt-12 max-w-5xl">
              <GlassFrame label="Kairos — Home">
                <Image
                  src={dashboardShot}
                  alt="Kairos home dashboard showing projects, weekly time tracked, and habit streaks"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 1000px, 100vw"
                  className="h-auto w-full"
                />
              </GlassFrame>
              <div className="pointer-events-none absolute -left-8 top-1/2 hidden -translate-y-1/2 flex-col gap-2 xl:flex">
                {["⏱ 00:31:07 running", "🔥 9-day streak", "📅 17h this week"].map((chip, i) => (
                  <span key={chip} className={`w-fit rounded-xl border border-white/[0.12] bg-white/[0.07] px-3 py-1.5 font-mono text-[10px] text-white/65 backdrop-blur-xl ${i === 1 ? "translate-x-5" : ""}`}>
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Calendar + Goals alternating */}
        <section className="relative px-5 py-24 md:px-8 md:py-28" aria-labelledby="glass-calendar-heading">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a8b2ff]">Calendar</span>
              <h2 id="glass-calendar-heading" className="mt-3 text-[32px] font-semibold leading-[1.05] tracking-[-0.05em] md:text-[42px]">
                Reshape your week <span className="text-white/35">in seconds.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/45">
                Drag empty space to create an entry. Drag a block to move it. Right-click for edit, delete, or
                add time. Your whole week stays readable at a glance, with second-level detail when you need
                it.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Drag to create and drag to move time blocks",
                  "Right-click menus for quick edits and deletes",
                  "Day totals, session counts, and a live now line",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] text-white/55">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8b9cff]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#a8b2ff] transition-colors hover:text-white">
                Start your first week <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            <div className="relative">
              <div aria-hidden className="pointer-events-none absolute -inset-10 rounded-full bg-[#4f7dff]/15 blur-[80px]" />
              <GlassFrame label="Kairos — Calendar" className="relative">
                <Image
                  src={calendarShot}
                  alt="Kairos week calendar with color-coded time blocks across Monday to Sunday"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 580px, 100vw"
                  className="h-auto w-full"
                />
              </GlassFrame>
            </div>
          </div>
        </section>

        <section className="relative border-y border-white/[0.07] bg-white/[0.015] px-5 py-24 md:px-8 md:py-28" aria-labelledby="glass-goals-heading">
          <div aria-hidden className="pointer-events-none absolute right-0 top-1/2 h-[400px] w-[400px] -translate-y-1/2 rounded-full bg-[#5ef2b0]/10 blur-[120px]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="relative order-2 lg:order-1">
              <div aria-hidden className="pointer-events-none absolute -inset-10 rounded-full bg-[#7b5cff]/15 blur-[80px]" />
              <GlassFrame label="Kairos — Goals &amp; Habits" className="relative">
                <Image
                  src={goalsShot}
                  alt="Kairos goals and habits page with monthly rhythm, streaks, and progress"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 580px, 100vw"
                  className="h-auto w-full"
                />
              </GlassFrame>
            </div>
            <div className="order-1 lg:order-2">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a8b2ff]">Goals &amp; habits</span>
              <h2 id="glass-goals-heading" className="mt-3 text-[32px] font-semibold leading-[1.05] tracking-[-0.05em] md:text-[42px]">
                Intent, measured <span className="text-white/35">honestly.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/45">
                Set daily, weekly, or monthly targets across several projects. Habits show monthly rhythm and
                streaks; goals roll up automatically and tell you whether the week matched your intent.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Targets across nested projects roll up automatically",
                  "Monthly rhythm and streaks for habits",
                  "Daily, weekly, or monthly pace at a glance",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] text-white/55">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5ef2b0]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#a8b2ff] transition-colors hover:text-white">
                Set your first goal <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="relative scroll-mt-24 px-5 py-24 md:px-8 md:py-32" aria-labelledby="glass-pricing-heading">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-10 h-72 w-[70%] -translate-x-1/2 rounded-full bg-[#6f5ef2]/15 blur-[120px]" />
          <div className="relative mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a8b2ff]">Pricing</span>
              <h2 id="glass-pricing-heading" className="mt-3 text-[34px] font-semibold leading-[1.02] tracking-[-0.05em] md:text-[48px]">
                Free to start. <span className="text-white/35">Pro when you grow.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/45">
                No trial countdown, no credit card to start. Upgrade only when unlimited projects or focus
                blocks start to matter.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
              <div className="relative overflow-hidden rounded-[28px] border border-white/[0.1] bg-white/[0.035] p-7 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">Free</p>
                <p className="mt-4 text-[44px] font-semibold tracking-[-0.05em]">$0</p>
                <p className="mt-1 text-[12.5px] text-white/45">Forever. No card, no expiry.</p>
                <Link href="/signup" className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] text-[13px] font-semibold text-white/85 backdrop-blur transition-colors hover:bg-white/[0.08]">
                  Start free
                </Link>
                <ul className="mt-7 space-y-3 border-t border-white/[0.08] pt-6 text-[12.5px] text-white/55">
                  {[
                    "Unlimited time tracking",
                    "Full week calendar and history",
                    "Up to 5 active projects",
                    "Up to 3 active goals",
                    "Core analytics",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8b9cff]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-[#8b9cff] via-[#8b7cff]/50 to-white/[0.06] p-px shadow-[0_35px_100px_-40px_rgba(139,124,255,0.75)]">
                <div className="relative flex h-full flex-col rounded-[27px] bg-[#0a0b14]/95 p-7 backdrop-blur-2xl">
                  <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#b57bff]/20 blur-3xl" />
                  <span className="absolute right-6 top-6 rounded-full border border-white/[0.14] bg-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-[#d4d8ff]">
                    Most popular
                  </span>
                  <p className="relative font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a8b2ff]">Kairos Pro</p>
                  <p className="relative mt-4 text-[44px] font-semibold tracking-[-0.05em]">{monthlyPrice}</p>
                  <p className="relative mt-1 text-[12.5px] text-white/45">
                    or {yearlyPrice} billed yearly — cancel anytime.
                  </p>
                  <Link href="/signup" className="relative mt-6 inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] text-[13px] font-semibold text-white shadow-[0_0_32px_-8px_rgba(139,124,255,0.8)] transition-transform hover:-translate-y-0.5">
                    Start free, upgrade later <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <ul className="relative mt-7 space-y-3 border-t border-white/[0.08] pt-6 text-[12.5px] text-white/65">
                    {[
                      "Everything in Free",
                      "Unlimited projects and goals",
                      "Pomodoro focus and break cycles",
                      "Advanced analytics and comparisons",
                      "All future Pro features",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#b8a8ff]" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="relative scroll-mt-24 border-t border-white/[0.07] px-5 py-24 md:px-8 md:py-28" aria-labelledby="glass-faq-heading">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a8b2ff]">FAQ</span>
              <h2 id="glass-faq-heading" className="mt-3 text-[34px] font-semibold leading-[1.02] tracking-[-0.05em] md:text-[46px]">
                Questions, answered.
              </h2>
            </div>
            <div className="mt-10 space-y-2.5">
              {faqs.map((faq) => (
                <details key={faq.q} className="group rounded-2xl border border-white/[0.09] bg-white/[0.035] px-5 py-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[14px] font-medium tracking-[-0.01em] text-white/85">{faq.q}</h3>
                    <Plus className="h-4 w-4 shrink-0 text-white/40 transition-transform duration-200 group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="mt-3 pr-8 text-[13px] leading-6 text-white/45">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative overflow-hidden px-5 py-24 md:px-8 md:py-32" aria-labelledby="glass-cta-heading">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#4863ff]/20 via-[#9b5cff]/20 to-[#ff5cc4]/15 blur-[130px]" />
          <div className="relative mx-auto max-w-3xl text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.14] bg-white/[0.06] text-[#a8b2ff] backdrop-blur-xl shadow-[0_0_30px_-8px_rgba(139,124,255,0.7)]">
              <Lock className="h-5 w-5" aria-hidden />
            </span>
            <h2 id="glass-cta-heading" className="mt-6 text-[34px] font-semibold leading-[1.02] tracking-[-0.055em] md:text-[54px]">
              <span className="bg-gradient-to-b from-white to-white/55 bg-clip-text text-transparent">
                Your week is already happening.
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-7 text-white/45">
              Start a timer in the next thirty seconds and see what your week actually looks like.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] px-6 text-[13.5px] font-semibold text-white shadow-[0_0_40px_-8px_rgba(139,124,255,0.85)] transition-transform hover:-translate-y-0.5">
                Create your free workspace <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 text-[13.5px] font-semibold text-white/80 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white">
                Log in
              </Link>
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
              Private by default · No credit card · Cancel anytime
            </p>
          </div>
        </section>
      </main>

      <GlassFooter />
    </div>
  );
}

export function GlassDownload({ signedIn }: { signedIn: boolean }) {
  const platformTones = [
    "from-[#6f8fff]/25 via-[#8b7cff]/10 to-white/[0.02]",
    "from-[#3fc7ff]/20 via-[#4f7dff]/10 to-white/[0.02]",
    "from-[#3ee0a2]/18 via-[#13a97a]/10 to-white/[0.02]",
  ];

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#05060b] text-white antialiased">
      <GlassHeader signedIn={signedIn} />
      <main className="relative overflow-hidden pt-16">
        <section className="relative px-5 pb-14 pt-20 text-center md:px-8 md:pt-28">
          <GlassBackdrop />
          <div className="relative mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.05] px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/60 backdrop-blur-xl">
              <Sparkles className="h-3 w-3 text-[#8b9cff]" aria-hidden /> Download Kairos
            </span>
            <h1 className="mx-auto mt-7 text-[46px] font-semibold leading-[0.98] tracking-[-0.06em] md:text-[76px]">
              Choose your{" "}
              <span className="bg-gradient-to-r from-[#8b9cff] via-[#b486ff] to-[#ff86cf] bg-clip-text text-transparent">
                command center.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-7 text-white/50 md:text-[17px]">
              The same calm workspace on your Mac menu bar, Windows tray, Android phone, or any browser tab.
              Download once, sign in, and everything stays in sync.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] px-6 text-[13.5px] font-semibold text-white shadow-[0_0_40px_-8px_rgba(139,124,255,0.85)] transition-transform hover:-translate-y-0.5">
                Create free account <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/preview/glass" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 text-[13.5px] font-semibold text-white/80 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white">
                Back to overview
              </Link>
            </div>
          </div>
        </section>

        <section className="relative px-5 py-14 md:px-8 md:py-20" aria-labelledby="glass-platforms-heading">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#a8b2ff]">Native downloads</span>
                <h2 id="glass-platforms-heading" className="mt-3 text-[32px] font-semibold tracking-[-0.05em] md:text-[42px]">
                  Pick your platform.
                </h2>
              </div>
              <p className="max-w-md text-[12.5px] leading-6 text-white/40">
                Signed builds. SHA-256 checksums shown for every download. One account works across all of
                them.
              </p>
            </div>

            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {PLATFORM_DOWNLOADS.map((platform, index) => {
                const Icon = index === 0 ? Laptop : index === 1 ? Monitor : Smartphone;
                return (
                  <article
                    key={platform.id}
                    className={`relative overflow-hidden rounded-[26px] bg-gradient-to-b from-white/[0.18] via-white/[0.06] to-white/[0.03] p-px shadow-[0_35px_90px_-45px_rgba(111,94,242,0.8)]`}
                  >
                    <div className={`flex h-full flex-col rounded-[25px] bg-gradient-to-b ${platformTones[index]} p-6 backdrop-blur-2xl`}>
                      <div className="flex items-start justify-between gap-3">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#6f8fff] via-[#8b7cff] to-[#c77cff] text-white shadow-[0_0_24px_-5px_rgba(139,124,255,0.8)]">
                          <Icon className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="rounded-full border border-white/[0.1] bg-white/[0.05] px-2.5 py-0.5 font-mono text-[9.5px] text-white/45">
                          v{platform.version} · {platform.size}
                        </span>
                      </div>
                      <h3 className="mt-5 text-[22px] font-semibold tracking-[-0.03em]">{platform.product}</h3>
                      <p className="mt-1 text-[12px] text-white/45">{platform.minOS}</p>
                      <p className="mt-0.5 text-[11px] text-white/30">{platform.architecture}</p>
                      <div className="mt-6 flex-1" />
                      <a
                        href={platform.url}
                        download
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] text-[12.5px] font-semibold text-white shadow-[0_0_30px_-8px_rgba(139,124,255,0.8)] transition-transform hover:-translate-y-0.5"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden /> {platform.cta}
                      </a>
                      <p className="mt-3 truncate font-mono text-[9px] text-white/25" title={platform.sha256}>
                        sha256 {shortHash(platform.sha256)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-4 rounded-[26px] bg-gradient-to-r from-white/[0.16] via-white/[0.08] to-white/[0.04] p-px">
              <div className="flex flex-col items-start justify-between gap-4 rounded-[25px] bg-[#070811]/80 p-5 backdrop-blur-2xl sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-[#a8b2ff]">
                    <Globe className="h-4 w-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold tracking-[-0.02em]">{WEB_APP.product}</p>
                    <p className="mt-0.5 text-[11.5px] text-white/40">Nothing to install — {WEB_APP.detail.toLowerCase()}.</p>
                  </div>
                </div>
                <Link href={WEB_APP.url} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 text-[12.5px] font-semibold text-white/85 transition-colors hover:bg-white/[0.08] sm:w-auto">
                  {WEB_APP.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.07] bg-white/[0.015] px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-[28px] font-semibold tracking-[-0.045em] md:text-[36px]">
              The same calm workspace, on every screen.
            </h2>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Timer, title: "Menu bar & tray timer", body: "Start, pause, and switch projects without opening another window.", tone: "from-[#6f8fff]/20 to-transparent", tint: "text-[#a8b2ff]" },
                { icon: Flame, title: "Pomodoro cycles", body: "Focus and break blocks with automatic history and presets.", tone: "from-[#ff8a5c]/15 to-transparent", tint: "text-[#ffb27a]" },
                { icon: CalendarRange, title: "Editable calendar", body: "A multi-day view that grows with the window and syncs everywhere.", tone: "from-[#3fc7ff]/15 to-transparent", tint: "text-[#87d9ff]" },
                { icon: Target, title: "Goals & habits", body: "Keep streaks and targets in view on desktop and mobile.", tone: "from-[#3ee0a2]/15 to-transparent", tint: "text-[#7cf0c4]" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className={`rounded-2xl border border-white/[0.09] bg-gradient-to-b ${item.tone} p-5 backdrop-blur-xl`}>
                    <span className={`grid h-9 w-9 place-items-center rounded-xl border border-white/[0.09] bg-white/[0.04] ${item.tint}`}>
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[14px] font-semibold tracking-[-0.02em]">{item.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-5 text-white/40">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-[28px] font-semibold tracking-[-0.045em] md:text-[36px]">Up and running in three steps.</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                { n: "01", title: "Download & install", body: "Grab the build for your platform. macOS is a universal DMG, Windows ships as a zip, and Android installs from the APK." },
                { n: "02", title: "Sign in once", body: "Use the same Kairos account you use on the web. Projects, sessions, goals, and settings sync automatically." },
                { n: "03", title: "Start the clock", body: "Use the menu bar, tray, widget, or browser. The timer keeps running while you focus on the work." },
              ].map((step) => (
                <div key={step.n} className="rounded-2xl border border-white/[0.09] bg-white/[0.035] p-6 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <span className="font-mono text-[11px] font-semibold text-[#a8b2ff]">{step.n}</span>
                  <h3 className="mt-3 text-[15px] font-semibold tracking-[-0.02em]">{step.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-6 text-white/45">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden px-5 pb-24 pt-10 md:px-8">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#4863ff]/20 via-[#9b5cff]/20 to-[#ff5cc4]/15 blur-[130px]" />
          <div className="relative mx-auto max-w-3xl text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.14] bg-white/[0.06] text-[#a8b2ff] backdrop-blur-xl">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-5 text-[32px] font-semibold leading-[1.03] tracking-[-0.05em] md:text-[46px]">
              Private by default. Fast on every platform.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14px] leading-7 text-white/45">
              No ads, no screen recording, no keystroke tracking. Just the timer you started, synced to the
              places you work.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6f8fff] via-[#8b7cff] to-[#c77cff] px-6 text-[13.5px] font-semibold text-white shadow-[0_0_40px_-8px_rgba(139,124,255,0.85)] transition-transform hover:-translate-y-0.5">
                Create your free workspace <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/preview/glass/download" className="inline-flex h-12 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 text-[13.5px] font-semibold text-white/80 backdrop-blur-xl transition-colors hover:border-white/25 hover:text-white">
                Back to top
              </Link>
            </div>
          </div>
        </section>
      </main>
      <GlassFooter />
    </div>
  );
}
