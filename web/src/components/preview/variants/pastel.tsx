import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../../docs/screenshots/dashboard.png";
import goalsShot from "../../../../docs/screenshots/goals.png";
import {
  ArrowRight,
  CalendarRange,
  Check,
  Download,
  Flame,
  Globe,
  Laptop,
  Lock,
  Monitor,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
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
    q: "Can I edit time entries after tracking them?",
    a: "Every entry can be edited, moved, or deleted. Drag blocks on the week calendar, right-click for actions, or open an entry to change its project, start time, duration, or notes.",
  },
  {
    q: "Is my data private?",
    a: "Your sessions, projects, and goals belong to your workspace. Kairos does not sell your data, and exports are available whenever you want a copy.",
  },
];

const habitDots = new Set([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 15, 16, 18, 19, 20, 21, 23]);

function PastelHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full border border-[#211735]/10 bg-white/80 px-4 shadow-[0_10px_35px_-18px_rgba(71,44,120,0.35)] backdrop-blur-xl md:px-5">
        <Link href="/preview/pastel" className="flex items-center gap-2.5" aria-label="Kairos landing preview">
          <Image src="/brand/kairos-mark.png" alt="" width={28} height={28} className="h-7 w-7 rounded-full" priority />
          <span className="text-[16px] font-extrabold tracking-[-0.04em] text-[#211735]">kairos</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-6 text-[12.5px] font-semibold text-[#5f4d72] md:flex">
          <Link href="#features" className="transition-colors hover:text-[#211735]">Features</Link>
          <Link href="#day" className="transition-colors hover:text-[#211735]">A day with Kairos</Link>
          <Link href="#pricing" className="transition-colors hover:text-[#211735]">Pricing</Link>
          <Link href="#faq" className="transition-colors hover:text-[#211735]">FAQ</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/preview/pastel/download"
            className="hidden h-9 items-center rounded-full border border-[#211735]/10 bg-white px-3.5 text-[12px] font-bold text-[#211735] transition-colors hover:bg-[#f4eeff] sm:inline-flex"
          >
            Download
          </Link>
          {signedIn ? (
            <Link href="/dashboard" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#211735] px-4 text-[12px] font-bold text-white transition-transform hover:-translate-y-0.5">
              Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link href="/signup" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#211735] px-4 text-[12px] font-bold text-white transition-transform hover:-translate-y-0.5">
              Start free <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function PastelFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#211735]/10 bg-[#f6efff]">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-14 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/preview/pastel" className="flex items-center gap-2.5" aria-label="Kairos pastel landing">
              <Image src="/brand/kairos-mark.png" alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-full" />
              <span className="text-[17px] font-extrabold tracking-[-0.04em] text-[#211735]">kairos</span>
            </Link>
            <p className="mt-3 max-w-xs text-[12px] leading-6 text-[#6b5a7d]">
              A calm time tracker for people who care where their hours go. Built dark-first, made to feel
              light.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#211735]/10 bg-white/70 px-3 py-1.5 text-[10.5px] font-semibold text-[#5f4d72]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2fbf8f]" />
              Web · macOS · Windows · Android
            </div>
          </div>
          <nav aria-label="Product">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#8a779e]">Product</p>
            <ul className="mt-3 space-y-2 text-[12px] font-semibold text-[#5f4d72]">
              <li><Link href="#features" className="hover:text-[#211735]">Features</Link></li>
              <li><Link href="#pricing" className="hover:text-[#211735]">Pricing</Link></li>
              <li><Link href="/preview/pastel/download" className="hover:text-[#211735]">Downloads</Link></li>
              <li><Link href="#faq" className="hover:text-[#211735]">FAQ</Link></li>
            </ul>
          </nav>
          <nav aria-label="Account">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#8a779e]">Account</p>
            <ul className="mt-3 space-y-2 text-[12px] font-semibold text-[#5f4d72]">
              <li><Link href="/login" className="hover:text-[#211735]">Log in</Link></li>
              <li><Link href="/signup" className="hover:text-[#211735]">Create account</Link></li>
              <li><Link href="/forgot-password" className="hover:text-[#211735]">Reset password</Link></li>
              <li><Link href="/billing" className="hover:text-[#211735]">Billing</Link></li>
            </ul>
          </nav>
          <nav aria-label="Elsewhere">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#8a779e]">Elsewhere</p>
            <ul className="mt-3 space-y-2 text-[12px] font-semibold text-[#5f4d72]">
              <li><a href="https://github.com/coder-wolf/kairos" target="_blank" rel="noreferrer" className="hover:text-[#211735]">GitHub</a></li>
              <li><a href="https://www.producthunt.com/posts/kairos-21" target="_blank" rel="noreferrer" className="hover:text-[#211735]">Product Hunt</a></li>
              <li><a href="mailto:support@kairos-app.live" className="hover:text-[#211735]">Support</a></li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex justify-center overflow-hidden">
          <span className="select-none bg-gradient-to-b from-[#211735]/20 to-[#211735]/[0.03] bg-clip-text text-[clamp(5rem,18vw,13rem)] font-extrabold leading-[0.75] tracking-[-0.08em] text-transparent">
            kairos
          </span>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#211735]/10 pt-6 text-[11px] text-[#7d6b90] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Kairos. Time well spent.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold">
            <Link href="/terms" className="hover:text-[#211735]">Terms</Link>
            <Link href="/privacy" className="hover:text-[#211735]">Privacy</Link>
            <Link href="/refund" className="hover:text-[#211735]">Refund Policy</Link>
            <p className="font-normal">Free forever plan · Pro from {monthlyPrice}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PastelLanding({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#fbf7ff] text-[#211735] antialiased">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-[#e1d2ff] blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-[#ffd9cc] blur-[130px]" />
      <div aria-hidden className="pointer-events-none absolute left-1/3 top-[760px] h-[420px] w-[420px] rounded-full bg-[#c9f4e2] blur-[130px]" />

      <PastelHeader signedIn={signedIn} />

      <main>
        {/* Hero */}
        <section className="relative px-5 pb-10 pt-16 md:px-8 md:pt-24" aria-labelledby="pastel-hero-heading">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#211735]/10 bg-white/75 px-3.5 py-1.5 text-[11px] font-bold text-[#5f4d72] shadow-[0_6px_18px_-10px_rgba(71,44,120,0.25)] backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-[#ff7a59]" aria-hidden />
              Your time, beautifully organized
            </span>
            <h1
              id="pastel-hero-heading"
              className="mx-auto mt-6 max-w-4xl text-[46px] font-extrabold leading-[0.96] tracking-[-0.06em] text-[#211735] md:text-[82px]"
            >
              Make time feel{" "}
              <span className="relative inline-block bg-gradient-to-r from-[#7b5cff] via-[#ff7a59] to-[#ff9f43] bg-clip-text text-transparent">
                like yours.
                <svg
                  aria-hidden
                  viewBox="0 0 240 16"
                  className="absolute -bottom-3 left-0 h-4 w-full text-[#ffab8f]"
                  fill="none"
                >
                  <path d="M4 11C55 3 150 3 236 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-[16px] leading-7 text-[#5f4d72] md:text-[18px]">
              A playful, calm workspace for one-click timers, an editable week calendar, habits, goals, and
              honest analytics. Start in a second, fix your week in seconds.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#211735] px-6 text-[14px] font-bold text-white shadow-[0_18px_35px_-18px_rgba(33,23,53,0.8)] transition-transform hover:-translate-y-0.5 sm:w-auto"
              >
                Start tracking free <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/preview/pastel/download"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#211735]/12 bg-white px-6 text-[14px] font-bold text-[#211735] shadow-[0_12px_30px_-18px_rgba(71,44,120,0.35)] transition-transform hover:-translate-y-0.5 sm:w-auto"
              >
                <Download className="h-4 w-4 text-[#7b5cff]" aria-hidden /> Download for desktop
              </Link>
            </div>
            <p className="mt-4 text-[11.5px] font-medium text-[#7d6b90]">
              Free forever plan · No credit card · Works in your browser, macOS, Windows &amp; Android
            </p>
          </div>

          {/* Product visual with floating widgets */}
          <div className="relative mx-auto mt-16 max-w-5xl md:mt-20">
            <div aria-hidden className="absolute -inset-6 rounded-[48px] bg-gradient-to-r from-[#e3d4ff] via-[#ffe1d6] to-[#d1f5e7] opacity-70 blur-2xl" />
            <div className="relative rounded-[32px] border border-white/80 bg-white/80 p-2.5 shadow-[0_40px_100px_-35px_rgba(83,49,145,0.45)] backdrop-blur md:p-3.5">
              <div className="overflow-hidden rounded-[24px] border border-[#211735]/10 bg-[#0d0e13]">
                <div className="flex h-9 items-center justify-between border-b border-white/[0.07] bg-[#13141a] px-4">
                  <div className="flex items-center gap-1.5" aria-hidden>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  </div>
                  <span className="text-[10px] font-semibold text-white/35">Kairos — Home</span>
                  <span className="w-10" />
                </div>
                <Image
                  src={dashboardShot}
                  alt="Kairos home dashboard showing projects, weekly time tracked, and habit streaks"
                  priority
                  placeholder="blur"
                  sizes="(min-width: 1024px) 980px, 100vw"
                  className="h-auto w-full"
                />
              </div>
            </div>

            <div className="absolute -left-10 top-[12%] hidden w-[188px] -rotate-[5deg] rounded-[24px] border border-white bg-gradient-to-b from-[#e7dcff] to-[#d7c5ff] p-4 shadow-[0_24px_50px_-20px_rgba(83,49,145,0.5)] lg:block">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#5f4d72]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2fbf8f]" /> Focus timer
                </span>
                <Timer className="h-3.5 w-3.5" aria-hidden />
              </div>
              <p className="mt-3 font-mono text-[25px] font-semibold tracking-[-0.05em] text-[#211735]">00:24:18</p>
              <p className="mt-1 text-[10px] font-medium text-[#6f5b86]">Startup Work · designing</p>
            </div>

            <div className="absolute -right-10 top-[8%] hidden w-[188px] rotate-[4deg] rounded-[24px] border border-white bg-gradient-to-b from-[#ffe0d5] to-[#ffc9b7] p-4 shadow-[0_24px_50px_-20px_rgba(155,69,34,0.38)] lg:block">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#7b3b26]">
                <span>Read every day</span>
                <Flame className="h-3.5 w-3.5" aria-hidden />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-full bg-white/70 px-2.5 py-1 text-[15px] font-extrabold text-[#7b3b26]">12</span>
                <span className="text-[10px] font-semibold text-[#8a4b35]">day streak</span>
              </div>
              <div className="mt-3 grid grid-cols-12 gap-1">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="h-2.5 rounded-[3px] bg-[#ff9c7f]" />
                ))}
              </div>
            </div>

            <div className="absolute -bottom-8 -left-6 hidden w-[196px] rotate-[3deg] rounded-[24px] border border-white bg-white/90 p-4 shadow-[0_24px_50px_-20px_rgba(83,49,145,0.45)] backdrop-blur lg:block">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#5f4d72]">
                <span>This week</span>
                <span className="text-[#1a9c73]">+66%</span>
              </div>
              <p className="mt-1 text-[24px] font-extrabold tracking-[-0.05em] text-[#211735]">17h 12m</p>
              <div className="mt-3 flex h-8 items-end gap-1.5">
                {[52, 78, 60, 94, 68, 34, 24].map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-[4px] bg-gradient-to-t from-[#7b5cff] to-[#b7a4ff]"
                    style={{ height: `${h}%`, opacity: i < 5 ? 1 : 0.35 }}
                  />
                ))}
              </div>
            </div>

            <div className="absolute -bottom-6 -right-6 hidden w-[176px] -rotate-[3deg] rounded-[24px] border border-white bg-gradient-to-b from-[#c9f4e2] to-[#a6ead0] p-4 shadow-[0_24px_50px_-20px_rgba(20,120,88,0.35)] lg:block">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#145744]">
                <span>Pomodoro</span>
                <Timer className="h-3.5 w-3.5" aria-hidden />
              </div>
              <p className="mt-2 font-mono text-[26px] font-semibold tracking-[-0.05em] text-[#0e3d30]">25:00</p>
              <p className="mt-1 text-[10px] font-semibold text-[#256b56]">Deep focus block</p>
            </div>
          </div>
        </section>

        {/* Feature chips */}
        <section className="relative mt-24 px-5 md:mt-28 md:px-8" aria-label="Highlights">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2.5">
            {[
              { label: "one-click timers", color: "bg-[#ebe1ff] text-[#5c3fd6]" },
              { label: "drag-and-drop calendar", color: "bg-[#ffe2d8] text-[#b34a2a]" },
              { label: "habit streaks", color: "bg-[#d6f5e8] text-[#146a51]" },
              { label: "pomodoro focus", color: "bg-[#d9ecff] text-[#1f5da8]" },
              { label: "honest analytics", color: "bg-[#fff0c2] text-[#855d00]" },
              { label: "dark & light", color: "bg-[#f3e4ff] text-[#7a3dbb]" },
            ].map((chip, i) => (
              <span
                key={chip.label}
                className={`rounded-full px-4 py-2 text-[12px] font-bold ${chip.color} ${i % 2 === 0 ? "rotate-[-1deg]" : "rotate-[1deg]"}`}
              >
                {chip.label}
              </span>
            ))}
          </div>
        </section>

        {/* Bento */}
        <section id="features" className="relative scroll-mt-24 px-5 py-20 md:px-8 md:py-28" aria-labelledby="pastel-features-heading">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#7b5cff]">Everything in one calm place</span>
              <h2
                id="pastel-features-heading"
                className="mt-3 text-[34px] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[50px]"
              >
                A whole day, with room to breathe.
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-[#6b5a7d]">
                Six thoughtful pieces that feel light, playful, and quietly powerful.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-6">
              <article className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-[#ece3ff] to-[#d8c7ff] p-7 shadow-[0_25px_60px_-35px_rgba(83,49,145,0.4)] md:col-span-4">
                <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
                  <div className="sm:w-[48%]">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#6d4be8] shadow-sm">
                      <Zap className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[20px] font-extrabold tracking-[-0.03em]">One-click timers</h3>
                    <p className="mt-2 text-[13px] leading-6 text-[#5f4d72]">
                      Start the clock first, assign the project later. Pause, resume, or switch mid-session
                      without losing a second.
                    </p>
                  </div>
                  <div className="flex-1 rounded-[24px] border border-white/80 bg-white/70 p-4 shadow-sm backdrop-blur">
                    <div className="flex items-center justify-between text-[10px] font-bold text-[#5f4d72]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#2fbf8f]" /> Startup Work
                      </span>
                      <span className="font-mono">running</span>
                    </div>
                    <p className="mt-4 text-center font-mono text-[34px] font-semibold tracking-[-0.05em] text-[#211735]">
                      00:31:07
                    </p>
                    <p className="mt-1 text-center text-[10px] font-medium text-[#7d6b90]">
                      Publishing the onboarding flow
                    </p>
                    <div className="mt-4 flex justify-center gap-2">
                      <span className="rounded-full bg-[#211735] px-4 py-1.5 text-[10.5px] font-bold text-white">Pause</span>
                      <span className="rounded-full border border-[#211735]/10 bg-white px-4 py-1.5 text-[10.5px] font-bold text-[#211735]">Stop</span>
                    </div>
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-[#ffe4da] to-[#ffc4b2] p-6 shadow-[0_25px_60px_-35px_rgba(155,69,34,0.35)] md:col-span-2">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#d95c38] shadow-sm">
                  <Timer className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-[19px] font-extrabold tracking-[-0.03em]">Pomodoro built in</h3>
                <p className="mt-2 text-[12.5px] leading-6 text-[#7b3b26]">
                  Focus and break cycles with presets and automatic history.
                </p>
                <div className="mt-5 flex justify-center">
                  <div
                    className="grid h-32 w-32 place-items-center rounded-full shadow-[0_12px_30px_-16px_rgba(123,59,38,0.5)]"
                    style={{ background: "conic-gradient(#ff7a59 0 68%, rgba(255,255,255,0.55) 68% 100%)" }}
                  >
                    <div className="grid h-[112px] w-[112px] place-items-center rounded-full bg-white text-center">
                      <div>
                        <p className="font-mono text-[22px] font-semibold tracking-[-0.04em] text-[#211735]">25:00</p>
                        <p className="mt-0.5 text-[8.5px] font-extrabold uppercase tracking-[0.15em] text-[#b06043]">focus</p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-[#dceeff] to-[#bcdcff] p-6 shadow-[0_25px_60px_-35px_rgba(31,93,168,0.35)] md:col-span-2">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#2c6fc0] shadow-sm">
                  <CalendarRange className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-[19px] font-extrabold tracking-[-0.03em]">Week calendar</h3>
                <p className="mt-2 text-[12.5px] leading-6 text-[#275a95]">
                  Drag to create a block, drag it to move it, right-click to edit.
                </p>
                <div className="mt-5 rounded-[20px] border border-white/80 bg-white/75 p-3">
                  <div className="grid grid-cols-7 gap-1 text-center text-[8px] font-bold text-[#6b8ab3]">
                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={`${d}-${i}`}>{d}</span>)}
                  </div>
                  <div className="mt-1.5 grid grid-cols-7 gap-1">
                    {[
                      ["bg-[#7b5cff] h-4", "bg-[#7b5cff]/45 h-2.5"],
                      ["bg-[#2fbf8f] h-5", "bg-[#7b5cff]/35 h-2"],
                      ["bg-[#ff9f43] h-4", "bg-[#ff7a59]/60 h-3"],
                      ["bg-[#7b5cff]/70 h-3.5", "bg-[#2fbf8f]/70 h-3"],
                      ["bg-[#3f8cff]/60 h-3"],
                      ["bg-[#ff7a59]/60 h-4"],
                      ["bg-[#ffc246]/70 h-2.5"],
                    ].map((col, i) => (
                      <div key={i} className="flex min-h-[54px] flex-col gap-1 rounded-lg bg-white p-1">
                        {col.map((cls, j) => <span key={j} className={`rounded-[3px] ${cls}`} />)}
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-[#d8f6ea] to-[#b7eedb] p-7 shadow-[0_25px_60px_-35px_rgba(20,120,88,0.35)] md:col-span-4">
                <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
                  <div className="sm:w-[42%]">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#1a9c73] shadow-sm">
                      <Target className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[20px] font-extrabold tracking-[-0.03em]">Goals &amp; habits that keep up</h3>
                    <p className="mt-2 text-[13px] leading-6 text-[#2a6b58]">
                      Daily, weekly, or monthly targets across projects and habits. Streaks and monthly rhythm
                      update automatically.
                    </p>
                  </div>
                  <div className="flex-1 space-y-2.5">
                    <div className="rounded-[20px] border border-white/80 bg-white/75 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-[11.5px] font-bold text-[#145744]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1a9c73]" /> Read every day
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe6d7] px-2 py-0.5 text-[9.5px] font-bold text-[#c85a36]">
                          <Flame className="h-3 w-3" aria-hidden /> 12 days
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#d8f0e7]">
                          <div className="h-full w-[62%] rounded-full bg-[#1a9c73]" />
                        </div>
                        <span className="font-mono text-[9px] font-semibold text-[#2a6b58]">62%</span>
                      </div>
                      <div className="mt-2.5 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1">
                        {Array.from({ length: 24 }).map((_, i) => (
                          <span
                            key={i}
                            className={`aspect-square rounded-[3px] ${habitDots.has(i) ? "bg-[#2fbf8f]" : "bg-[#d8f0e7]"}`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="rounded-[20px] border border-white/80 bg-white/75 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-[11.5px] font-bold text-[#145744]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ff9f43]" /> Move the startup forward
                        </span>
                        <span className="font-mono text-[9px] font-semibold text-[#2a6b58]">20h / wk</span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#d8f0e7]">
                          <div className="h-full w-[30%] rounded-full bg-[#ff9f43]" />
                        </div>
                        <span className="font-mono text-[9px] font-semibold text-[#2a6b58]">30%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-[#fff1c9] to-[#ffe1a3] p-6 shadow-[0_25px_60px_-35px_rgba(133,93,0,0.32)] md:col-span-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#b07a00] shadow-sm">
                  <Sparkles className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-[19px] font-extrabold tracking-[-0.03em]">Analytics with context</h3>
                <p className="mt-2 text-[12.5px] leading-6 text-[#745a1a]">
                  Compare periods, spot strong days, and see where the hours actually went.
                </p>
                <div className="mt-5 rounded-[20px] border border-white/80 bg-white/75 p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#967b3f]">This week</p>
                      <p className="mt-1 text-[22px] font-extrabold tracking-[-0.04em] text-[#211735]">17h 12m</p>
                    </div>
                    <span className="rounded-full border border-[#211735]/10 bg-white px-2.5 py-0.5 text-[9px] font-bold text-[#745a1a]">
                      Weekly
                    </span>
                  </div>
                  <div className="mt-4 flex h-20 items-end gap-2">
                    {[58, 74, 42, 66, 92, 35, 24].map((h, i) => (
                      <span
                        key={i}
                        className="flex-1 rounded-t-[4px]"
                        style={{
                          height: `${h}%`,
                          background: i === 4 ? "linear-gradient(180deg,#ff9f43,#ff7a59)" : "rgba(123,92,255,0.35)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </article>

              <article className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-[#f9ecff] to-[#eed7ff] p-6 shadow-[0_25px_60px_-35px_rgba(122,61,187,0.35)] md:col-span-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#7a3dbb] shadow-sm">
                  <ShieldCheck className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-[19px] font-extrabold tracking-[-0.03em]">Calm and private</h3>
                <p className="mt-2 text-[12.5px] leading-6 text-[#6f4a8f]">
                  Dark mode by default, no gamified noise, and your data stays inside your own workspace.
                </p>
                <div className="mt-5 space-y-2">
                  {["No ads, ever", "No screen recording", "No keystroke tracking"].map((item) => (
                    <div key={item} className="flex items-center gap-2.5 rounded-full border border-white/80 bg-white/75 px-3.5 py-2 text-[11.5px] font-bold text-[#5f4d72]">
                      <span className="grid h-4 w-4 place-items-center rounded-full bg-[#7b5cff] text-white">
                        <Check className="h-2.5 w-2.5" aria-hidden />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Day timeline */}
        <section id="day" className="relative scroll-mt-24 px-5 py-16 md:px-8 md:py-24" aria-labelledby="pastel-day-heading">
          <div className="mx-auto max-w-6xl rounded-[40px] border border-white bg-gradient-to-br from-[#efe5ff] via-white to-[#ffe6dc] p-6 shadow-[0_30px_80px_-45px_rgba(83,49,145,0.45)] md:p-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-xl">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#7b5cff]">A day with Kairos</span>
                <h2 id="pastel-day-heading" className="mt-3 text-[32px] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[44px]">
                  Less tracking. More living.
                </h2>
              </div>
              <p className="max-w-sm text-[13px] leading-6 text-[#6b5a7d]">
                Three tiny moments of awareness, then back to the work you actually care about.
              </p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {[
                { time: "09:00", title: "Start the clock", body: "Open Kairos, press start. Pick a project now or after you stop.", color: "bg-[#e5d8ff]", tint: "text-[#5c3fd6]" },
                { time: "11:30", title: "Slide your week", body: "Drag a block to move it, draw one to fill a gap, and fix the morning in seconds.", color: "bg-[#ffe0d4]", tint: "text-[#b34a2a]" },
                { time: "17:00", title: "See the shape", body: "Check your goals and weekly rhythm, then close the laptop guilt-free.", color: "bg-[#d6f5e8]", tint: "text-[#146a51]" },
              ].map((item) => (
                <div key={item.time} className="rounded-[26px] border border-white bg-white/80 p-5 shadow-sm">
                  <span className={`inline-flex rounded-full px-3 py-1 font-mono text-[11px] font-bold ${item.color} ${item.tint}`}>
                    {item.time}
                  </span>
                  <h3 className="mt-4 text-[16px] font-extrabold tracking-[-0.025em]">{item.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-6 text-[#6b5a7d]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Calendar split */}
        <section className="relative px-5 py-16 md:px-8 md:py-24" aria-labelledby="pastel-calendar-heading">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="relative order-2 lg:order-1">
              <div aria-hidden className="absolute -inset-5 rounded-[44px] bg-gradient-to-tr from-[#d9e9ff] to-[#ffe3d9] opacity-80 blur-2xl" />
              <div className="relative rounded-[32px] border border-white bg-white/85 p-2.5 shadow-[0_30px_80px_-35px_rgba(83,49,145,0.4)]">
                <Image
                  src={calendarShot}
                  alt="Kairos week calendar with color-coded time blocks across Monday to Sunday"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 540px, 100vw"
                  className="h-auto w-full rounded-[22px]"
                />
              </div>
              <div className="absolute -right-4 -top-4 hidden rotate-[5deg] rounded-2xl border border-white bg-[#fff0c2] px-3.5 py-2 text-[11px] font-extrabold text-[#855d00] shadow-lg sm:block">
                drag · drop · done
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#7b5cff]">Calendar</span>
              <h2 id="pastel-calendar-heading" className="mt-3 text-[34px] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[46px]">
                Fix your week in seconds.
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-[#6b5a7d]">
                Drag empty space to create an entry. Drag a block to move it. Right-click for edit, delete, or
                add time. Your whole week stays readable at a glance, with second-level detail when you need it.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Drag to create and drag to move time blocks",
                  "Right-click menus for quick edits and deletes",
                  "Day totals, session counts, and a live now line",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] font-medium text-[#5f4d72]">
                    <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#7b5cff] text-white">
                      <Check className="h-2.5 w-2.5" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-[#211735] px-5 py-2.5 text-[12.5px] font-bold text-white transition-transform hover:-translate-y-0.5">
                Start your first week <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        {/* Goals split */}
        <section className="relative px-5 py-16 md:px-8 md:py-24" aria-labelledby="pastel-goals-heading">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#1a9c73]">Goals &amp; habits</span>
              <h2 id="pastel-goals-heading" className="mt-3 text-[34px] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[46px]">
                Habits that feel like a ritual, not a chore.
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-[#6b5a7d]">
                Set daily, weekly, or monthly targets across several projects. Habits show a monthly rhythm
                and gentle streaks; goals roll up automatically and tell you whether the week matched your
                intent.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Targets across nested projects roll up automatically",
                  "Monthly rhythm and streaks for habits",
                  "Daily, weekly, or monthly pace at a glance",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] font-medium text-[#5f4d72]">
                    <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-[#1a9c73] text-white">
                      <Check className="h-2.5 w-2.5" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-[#211735] px-5 py-2.5 text-[12.5px] font-bold text-white transition-transform hover:-translate-y-0.5">
                Set your first goal <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            <div className="relative">
              <div aria-hidden className="absolute -inset-5 rounded-[44px] bg-gradient-to-tr from-[#d6f5e8] to-[#e8dcff] opacity-80 blur-2xl" />
              <div className="relative rounded-[32px] border border-white bg-white/85 p-2.5 shadow-[0_30px_80px_-35px_rgba(83,49,145,0.4)]">
                <Image
                  src={goalsShot}
                  alt="Kairos goals and habits page with monthly rhythm, streaks, and progress"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 540px, 100vw"
                  className="h-auto w-full rounded-[22px]"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 hidden -rotate-[4deg] items-center gap-2 rounded-2xl border border-white bg-white px-3.5 py-2 text-[11px] font-extrabold text-[#146a51] shadow-lg sm:flex">
                <Star className="h-3.5 w-3.5 text-[#ffb020]" aria-hidden /> gentle streaks, real progress
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="relative scroll-mt-24 px-5 py-16 md:px-8 md:py-24" aria-labelledby="pastel-pricing-heading">
          <div className="mx-auto max-w-5xl rounded-[44px] border border-white bg-gradient-to-br from-[#f0e7ff] via-[#fff6f1] to-[#e6f9f1] p-6 md:p-10">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#7b5cff]">Pricing</span>
              <h2 id="pastel-pricing-heading" className="mt-3 text-[34px] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[46px]">
                Simple plans, zero surprises.
              </h2>
              <p className="mt-4 text-[14px] leading-6 text-[#6b5a7d]">
                No trial countdown, no credit card to start. Upgrade only when unlimited projects or focus
                blocks start to matter.
              </p>
            </div>
            <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-2">
              <div className="flex flex-col rounded-[32px] border border-white bg-white p-7 shadow-[0_25px_60px_-35px_rgba(83,49,145,0.35)]">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#8a779e]">Free</p>
                <p className="mt-3 text-[44px] font-extrabold tracking-[-0.055em]">$0</p>
                <p className="mt-1 text-[12.5px] text-[#6b5a7d]">Forever. No card, no expiry.</p>
                <Link href="/signup" className="mt-6 inline-flex h-11 items-center justify-center rounded-full border border-[#211735]/12 bg-[#f6efff] text-[13px] font-bold text-[#211735] transition-colors hover:bg-[#ece0ff]">
                  Start free
                </Link>
                <ul className="mt-7 space-y-3 border-t border-[#211735]/10 pt-6 text-[12.5px] font-medium text-[#5f4d72]">
                  {[
                    "Unlimited time tracking",
                    "Full week calendar and history",
                    "Up to 5 active projects",
                    "Up to 3 active goals",
                    "Core analytics",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#e3d6ff] text-[#5c3fd6]">
                        <Check className="h-2.5 w-2.5" aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative flex flex-col rounded-[32px] bg-[#211735] p-7 text-white shadow-[0_30px_70px_-35px_rgba(33,23,53,0.8)]">
                <span className="absolute right-6 top-6 rounded-full bg-gradient-to-r from-[#ffb39f] to-[#d7c4ff] px-3 py-1 text-[10px] font-extrabold text-[#211735]">
                  Most popular
                </span>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#c7b7ff]">Kairos Pro</p>
                <p className="mt-3 text-[44px] font-extrabold tracking-[-0.055em]">{monthlyPrice}</p>
                <p className="mt-1 text-[12.5px] text-white/55">or {yearlyPrice} billed yearly — cancel anytime.</p>
                <Link href="/signup" className="mt-6 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#ffb39f] via-[#f7c7df] to-[#cfbdff] text-[13px] font-extrabold text-[#211735] transition-transform hover:-translate-y-0.5">
                  Start free, upgrade later <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <ul className="mt-7 space-y-3 border-t border-white/10 pt-6 text-[12.5px] font-medium text-white/80">
                  {[
                    "Everything in Free",
                    "Unlimited projects and goals",
                    "Pomodoro focus and break cycles",
                    "Advanced analytics and comparisons",
                    "All future Pro features",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-white/15 text-[#d7c4ff]">
                        <Check className="h-2.5 w-2.5" aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="relative scroll-mt-24 px-5 py-16 md:px-8 md:py-24" aria-labelledby="pastel-faq-heading">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#7b5cff]">FAQ</span>
              <h2 id="pastel-faq-heading" className="mt-3 text-[34px] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[46px]">
                Good questions, quick answers.
              </h2>
            </div>
            <div className="mt-10 space-y-3">
              {faqs.map((faq) => (
                <details key={faq.q} className="group rounded-[24px] border border-white bg-white/85 px-6 py-5 shadow-[0_12px_30px_-22px_rgba(83,49,145,0.45)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[14.5px] font-extrabold tracking-[-0.015em] text-[#211735]">{faq.q}</h3>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f0e7ff] text-[#6d4be8] transition-transform group-open:rotate-45">
                      <Plus className="h-4 w-4" aria-hidden />
                    </span>
                  </summary>
                  <p className="mt-3 pr-8 text-[13px] leading-6 text-[#6b5a7d]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-16 md:px-8 md:py-24" aria-labelledby="pastel-cta-heading">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[44px] bg-gradient-to-br from-[#d9c7ff] via-[#ffd9cf] to-[#bff0df] px-6 py-16 text-center shadow-[0_35px_90px_-45px_rgba(83,49,145,0.55)] md:px-12 md:py-20">
            <div aria-hidden className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/40 blur-2xl" />
            <div aria-hidden className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-white/35 blur-2xl" />
            <div className="relative">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/80 text-[#6d4be8] shadow-sm">
                <Timer className="h-5 w-5" aria-hidden />
              </span>
              <h2 id="pastel-cta-heading" className="mx-auto mt-5 max-w-2xl text-[34px] font-extrabold leading-[1.02] tracking-[-0.055em] text-[#211735] md:text-[52px]">
                Your week is already happening.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-7 text-[#4d3d60]">
                Start a timer in the next thirty seconds and see what your week actually looks like.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#211735] px-6 text-[14px] font-bold text-white shadow-[0_18px_35px_-18px_rgba(33,23,53,0.8)] transition-transform hover:-translate-y-0.5">
                  Create your free workspace <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full border border-[#211735]/12 bg-white/70 px-6 text-[14px] font-bold text-[#211735] backdrop-blur transition-colors hover:bg-white">
                  Log in
                </Link>
              </div>
              <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#4d3d60]">
                <Lock className="h-3 w-3" aria-hidden /> Private by default · No credit card · Cancel anytime
              </p>
            </div>
          </div>
        </section>
      </main>

      <PastelFooter />
    </div>
  );
}

export function PastelDownload({ signedIn }: { signedIn: boolean }) {
  const pastelTones = [
    "from-[#e9deff] to-[#d6c3ff]",
    "from-[#ffe2d8] to-[#ffc6b4]",
    "from-[#d6f5e8] to-[#b6ecd9]",
    "from-[#dceeff] to-[#bfdeff]",
  ];

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-[#fbf7ff] text-[#211735] antialiased">
      <div aria-hidden className="pointer-events-none absolute -left-32 top-0 h-[420px] w-[420px] rounded-full bg-[#e1d2ff] blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-24 h-[460px] w-[460px] rounded-full bg-[#ffd9cc] blur-[130px]" />

      <PastelHeader signedIn={signedIn} />

      <main>
        <section className="relative px-5 pb-10 pt-16 text-center md:px-8 md:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#211735]/10 bg-white/75 px-3.5 py-1.5 text-[11px] font-bold text-[#5f4d72] shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-[#ff7a59]" aria-hidden />
            Download Kairos
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-[46px] font-extrabold leading-[0.98] tracking-[-0.06em] md:text-[74px]">
            Kairos, wherever{" "}
            <span className="bg-gradient-to-r from-[#7b5cff] via-[#ff7a59] to-[#ff9f43] bg-clip-text text-transparent">
              you are.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-7 text-[#5f4d72] md:text-[17px]">
            The same calm workspace on your Mac menu bar, Windows tray, Android phone, and any browser tab.
            Download once, sign in, and everything stays in sync.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#211735] px-6 text-[14px] font-bold text-white shadow-[0_18px_35px_-18px_rgba(33,23,53,0.8)] transition-transform hover:-translate-y-0.5">
              Create free account <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/preview/pastel" className="inline-flex h-12 items-center justify-center rounded-full border border-[#211735]/12 bg-white px-6 text-[14px] font-bold text-[#211735] transition-colors hover:bg-[#f4eeff]">
              Back to overview
            </Link>
          </div>
        </section>

        <section className="relative px-5 py-12 md:px-8 md:py-16" aria-labelledby="pastel-platforms-heading">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-[0.17em] text-[#7b5cff]">Pick your platform</span>
                <h2 id="pastel-platforms-heading" className="mt-3 text-[32px] font-extrabold tracking-[-0.05em] md:text-[42px]">
                  One account. Every screen.
                </h2>
              </div>
              <p className="max-w-md text-[13px] leading-6 text-[#6b5a7d]">
                Signed builds with SHA-256 checksums. Free with your Kairos account; Pro upgrades work across
                every app.
              </p>
            </div>

            <div className="mt-9 grid gap-4 md:grid-cols-2">
              {PLATFORM_DOWNLOADS.map((platform, index) => {
                const Icon = index === 0 ? Laptop : index === 1 ? Monitor : Smartphone;
                return (
                  <article
                    key={platform.id}
                    className={`relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br ${pastelTones[index]} p-6 shadow-[0_25px_60px_-35px_rgba(83,49,145,0.4)] md:p-7`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/80 text-[#5c3fd6] shadow-sm">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="rounded-full border border-white/70 bg-white/60 px-3 py-1 font-mono text-[10px] font-semibold text-[#5f4d72]">
                        v{platform.version} · {platform.size}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[24px] font-extrabold tracking-[-0.04em]">{platform.product}</h3>
                    <p className="mt-1 text-[12.5px] font-medium text-[#5f4d72]">
                      {platform.minOS} · {platform.architecture}
                    </p>
                    <a
                      href={platform.url}
                      download
                      className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#211735] px-5 text-[13px] font-bold text-white transition-transform hover:-translate-y-0.5"
                    >
                      <Download className="h-4 w-4" aria-hidden /> {platform.cta}
                    </a>
                    <p className="mt-3 truncate font-mono text-[9.5px] text-[#6b5a7d]/75" title={platform.sha256}>
                      sha256 {shortHash(platform.sha256)}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-[32px] border border-white bg-gradient-to-r from-[#fff0c2] to-[#ffe4d8] p-6 shadow-[0_20px_50px_-35px_rgba(133,93,0,0.35)] sm:flex-row sm:items-center md:p-7">
              <div className="flex items-center gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/80 text-[#b07a00] shadow-sm">
                  <Globe className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-[20px] font-extrabold tracking-[-0.03em]">{WEB_APP.product}</h3>
                  <p className="mt-0.5 text-[12px] font-medium text-[#745a1a]">Nothing to install — {WEB_APP.detail.toLowerCase()}.</p>
                </div>
              </div>
              <Link href={WEB_APP.url} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#211735] px-5 text-[13px] font-bold text-white transition-transform hover:-translate-y-0.5 sm:w-auto">
                {WEB_APP.cta} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        <section className="border-y border-[#211735]/10 bg-white/50 px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-[30px] font-extrabold tracking-[-0.045em] md:text-[40px]">
              The same calm workspace, on every screen.
            </h2>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Timer, title: "Menu bar & tray timer", body: "Start, pause, and switch projects without opening another window.", tone: "from-[#e9deff] to-[#d6c3ff]", tint: "text-[#5c3fd6]" },
                { icon: Flame, title: "Pomodoro cycles", body: "Focus and break blocks with automatic history and presets.", tone: "from-[#ffe2d8] to-[#ffc6b4]", tint: "text-[#b34a2a]" },
                { icon: CalendarRange, title: "Editable calendar", body: "A multi-day view that grows with the window and syncs everywhere.", tone: "from-[#dceeff] to-[#bfdeff]", tint: "text-[#1f5da8]" },
                { icon: Target, title: "Goals & habits", body: "Keep streaks and targets in view on desktop and mobile.", tone: "from-[#d6f5e8] to-[#b6ecd9]", tint: "text-[#146a51]" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className={`rounded-[26px] border border-white bg-gradient-to-br ${item.tone} p-5 shadow-sm`}>
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/75 shadow-sm">
                      <Icon className={`h-[18px] w-[18px] ${item.tint}`} aria-hidden />
                    </span>
                    <h3 className="mt-4 text-[15px] font-extrabold tracking-[-0.02em]">{item.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-5 text-[#5f4d72]">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-[28px] font-extrabold tracking-[-0.045em] md:text-[36px]">Up and running in three tiny steps.</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                { n: "01", title: "Download & install", body: "Grab the build for your platform. macOS is a universal DMG, Windows ships as a zip, and Android installs from the APK.", tone: "bg-[#e9deff]/70" },
                { n: "02", title: "Sign in once", body: "Use the same Kairos account you use on the web. Projects, sessions, goals, and settings sync automatically.", tone: "bg-[#ffe2d8]/80" },
                { n: "03", title: "Start the clock", body: "Use the menu bar, tray, widget, or browser. The timer keeps running while you focus on the work.", tone: "bg-[#d6f5e8]/80" },
              ].map((step) => (
                <div key={step.n} className={`rounded-[28px] border border-white ${step.tone} p-6`}>
                  <span className="font-mono text-[11px] font-bold text-[#7b5cff]">{step.n}</span>
                  <h3 className="mt-3 text-[16px] font-extrabold tracking-[-0.025em]">{step.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-6 text-[#5f4d72]">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 md:px-8">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[40px] bg-gradient-to-br from-[#d9c7ff] via-[#ffd9cf] to-[#bff0df] px-6 py-14 text-center md:py-16">
            <h2 className="mx-auto max-w-2xl text-[32px] font-extrabold leading-[1.03] tracking-[-0.055em] md:text-[46px]">
              Private by default. Fast on every platform.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14px] leading-7 text-[#4d3d60]">
              No ads, no screen recording, no keystroke tracking. Just the timer you started, synced to the
              places you work.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#211735] px-6 text-[14px] font-bold text-white transition-transform hover:-translate-y-0.5">
                Create your free workspace <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/preview/pastel/download" className="inline-flex h-12 items-center justify-center rounded-full border border-[#211735]/12 bg-white/70 px-6 text-[14px] font-bold text-[#211735] transition-colors hover:bg-white">
                Back to top
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PastelFooter />
    </div>
  );
}
