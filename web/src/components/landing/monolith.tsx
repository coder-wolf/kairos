import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../docs/screenshots/dashboard.png";
import goalsShot from "../../../docs/screenshots/goals.png";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Lock,
  Play,
  Smartphone,
  Timer,
} from "lucide-react";
import { MobileThemePhone, mobileThemes, otherThemes, retroThemes } from "./mobile-themes";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./platforms";
import { MAC_DOWNLOAD } from "@/lib/download";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const featureRows = [
  {
    n: "01",
    title: "Instant timer",
    body: "One tap starts the clock. Choose the project before, during, or after — the hour is always safe.",
  },
  {
    n: "02",
    title: "Living calendar",
    body: "A full week you can drag, stretch, and rewrite. Correct a forgotten session in two seconds.",
  },
  {
    n: "03",
    title: "Roll-up goals",
    body: "Targets that follow nested projects and tell you, quietly, whether the week matched the plan.",
  },
  {
    n: "04",
    title: "Offline native apps",
    body: "macOS, Windows, and Android keep tracking without Wi-Fi, then reconcile cleanly when you reconnect.",
  },
];

export const monolithFaqs = [
  ["Is the free plan actually useful?", "Yes — unlimited tracking, the full week calendar, history, up to 5 projects, and 3 goals. Pro adds unlimited projects and goals, Pomodoro, and advanced analytics."],
  ["Which platforms does Kairos run on?", "Any modern web browser, plus native macOS, Windows, and Android apps with a menu-bar or tray timer and offline support."],
  ["Can I fix a timer I forgot to stop?", "Open the calendar, drag the block to the right length, or edit the entry directly. Everything is editable after the fact."],
  ["Is my time data private?", "Your workspace is yours. No ads, no data resale, and exports are one click away."],
];

function MonoLogo({ href, light = true }: { href: string; light?: boolean }) {
  return (
    <Link prefetch={false} href={href} className="flex items-center gap-2.5" aria-label="Kairos home">
      <Image src="/brand/kairos-mark.png" alt="" width={26} height={26} className="h-[26px] w-[26px] rounded-[7px]" priority />
      <span className={`text-[15px] font-bold uppercase tracking-[0.18em] ${light ? "text-[#f5f5f0]" : "text-[#08090a]"}`}>
        Kairos
      </span>
    </Link>
  );
}

export function MonolithLanding({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="min-h-dvh bg-[#08090a] text-[#f5f5f0] antialiased selection:bg-[#d6ff3f] selection:text-[#08090a]">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#08090a]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8">
          <MonoLogo href="/" />
          <nav aria-label="Main" className="hidden items-center gap-8 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/45 md:flex">
            <Link prefetch={false} href="#system" className="transition-colors hover:text-white">System</Link>
            <Link prefetch={false} href="#themes" className="transition-colors hover:text-white">Themes</Link>
            <Link prefetch={false} href="#product" className="transition-colors hover:text-white">Product</Link>
            <Link prefetch={false} href="#pricing" className="transition-colors hover:text-white">Pricing</Link>
            <Link prefetch={false} href="/download" className="transition-colors hover:text-white">Download</Link>
            <Link prefetch={false} href="#faq" className="transition-colors hover:text-white">FAQ</Link>
          </nav>
          <div className="flex items-center gap-3">
            {signedIn ? (
              <Link prefetch={false} href="/dashboard" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#d6ff3f] px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-[#08090a] hover:bg-white">
                Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : (
              <>
                <Link prefetch={false} href="/login" className="hidden text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50 hover:text-white sm:inline">
                  Log in
                </Link>
                <Link prefetch={false} href="/signup" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#f5f5f0] px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-[#08090a] transition-colors hover:bg-[#d6ff3f]">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        <section className="relative overflow-hidden pt-32 md:pt-44">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[700px] w-[1100px] -translate-x-1/2 rounded-full bg-[#d6ff3f]/[0.07] blur-[130px]" aria-hidden />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d6ff3f]/50 to-transparent" aria-hidden />
          <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
              <span>Time tracking · Est. for focus</span>
              <span className="inline-flex items-center gap-2 text-[#d6ff3f]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d6ff3f]" aria-hidden /> Free to start
              </span>
            </div>
            <h1 className="mt-8 text-[64px] font-black leading-[0.82] tracking-[-0.075em] sm:text-[92px] md:text-[132px] lg:text-[156px]">
              OWN
              <br />
              YOUR
              <br />
              <span className="text-transparent [-webkit-text-stroke:1.5px_#f5f5f0]">HOURS.</span>
            </h1>
            <div className="mt-10 grid gap-8 border-t border-white/10 pt-8 md:grid-cols-[1fr_1fr] md:items-end">
              <p className="max-w-lg text-[15.5px] leading-7 text-white/55 md:text-[17px]">
                Kairos is a dark, deliberate time tracker for people who want the truth about their week —
                without another noisy dashboard begging for attention.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
                <Link prefetch={false} href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#d6ff3f] px-7 text-[12px] font-bold uppercase tracking-[0.12em] text-[#08090a] shadow-[0_0_50px_-12px_rgba(214,255,63,0.65)] transition-colors hover:bg-white">
                  Start tracking <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <Link prefetch={false} href="#product" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-7 text-[12px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:border-white/40 hover:text-white">
                  <Play className="h-3.5 w-3.5" aria-hidden /> See it move
                </Link>
              </div>
            </div>
          </div>

          <div className="relative mx-auto mt-16 max-w-[1180px] px-5 md:mt-24 md:px-8">
            <div className="absolute inset-x-14 top-10 h-[65%] rounded-[40px] bg-[#d6ff3f]/20 blur-[110px]" aria-hidden />
            <div className="relative rounded-[28px] border border-white/12 bg-white/[0.035] p-2 shadow-[0_60px_140px_-50px_rgba(214,255,63,0.35)] backdrop-blur md:p-3">
              <div className="overflow-hidden rounded-[20px] border border-white/10 bg-[#0e1013]">
                <div className="flex h-11 items-center justify-between border-b border-white/8 px-4">
                  <div className="flex gap-1.5" aria-hidden>
                    <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#d6ff3f]/80" />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">kairos · dashboard</span>
                  <span className="w-10" aria-hidden />
                </div>
                <Image src={dashboardShot} alt="Kairos dashboard" className="w-full" priority />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-20 overflow-hidden border-y border-white/10 bg-[#d6ff3f] py-3 text-[#08090a] md:mt-28">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2 px-5 text-[11px] font-black uppercase tracking-[0.18em]">
            <span>One-tap timer</span><span aria-hidden>✦</span>
            <span>Drag week calendar</span><span aria-hidden>✦</span>
            <span>Goals that roll up</span><span aria-hidden>✦</span>
            <span>Offline desktop & Android</span><span aria-hidden>✦</span>
            <span>Built-in Pomodoro</span><span aria-hidden>✦</span>
          </div>
        </section>

        {/* Android timer themes */}
        <section
          id="themes"
          className="relative overflow-hidden border-b border-white/10 bg-[#08090a] py-20 md:py-28"
          aria-labelledby="themes-heading"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 28% 30% at 22% 62%, rgba(185,215,140,0.10), transparent 68%), radial-gradient(ellipse 28% 30% at 35% 62%, rgba(255,179,45,0.11), transparent 68%), radial-gradient(ellipse 28% 30% at 48% 62%, rgba(77,255,120,0.08), transparent 68%), radial-gradient(ellipse 28% 30% at 61% 62%, rgba(255,79,216,0.10), transparent 68%), radial-gradient(ellipse 28% 30% at 74% 62%, rgba(79,157,255,0.10), transparent 68%), radial-gradient(ellipse 44% 32% at 18% 86%, rgba(79,141,247,0.10), transparent 70%), radial-gradient(ellipse 44% 32% at 45% 86%, rgba(232,223,207,0.06), transparent 70%), radial-gradient(ellipse 44% 32% at 78% 86%, rgba(255,226,52,0.07), transparent 70%)",
            }}
          />
          <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
            <div className="grid gap-8 border-b border-white/10 pb-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:pb-12">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6ff3f]">
                  Android timer themes
                </p>
                <h2
                  id="themes-heading"
                  className="mt-5 text-[46px] font-black leading-[0.84] tracking-[-0.065em] md:text-[76px]"
                >
                  ONE TIMER.
                  <br />
                  <span className="text-transparent [-webkit-text-stroke:1.5px_#f5f5f0]">TEN MOODS.</span>
                </h2>
              </div>
              <div className="lg:pb-1">
                <p className="max-w-xl text-[14.5px] leading-7 text-white/50">
                  Five retro hardware classics, then five modern favourites: obsidian glass, studio metal, mono
                  ink, newsprint, and high-contrast yellow. Each one restyles the timer, fullscreen, and
                  navigation.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link prefetch={false}
                    href="/download#android"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-[#d6ff3f] px-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#08090a] transition-colors hover:bg-white"
                  >
                    <Smartphone className="h-3.5 w-3.5" aria-hidden />
                    See Kairos for Android
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
                    Pro themes · 10-minute free preview
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-12 md:mt-16">
              {/* Mobile and tablet: one continuous snap rail, retro first. */}
              <div className="theme-hide-scrollbar relative -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 pt-2 lg:hidden">
                {mobileThemes.map((theme, index) => (
                  <MobileThemePhone
                    key={theme.name}
                    theme={theme}
                    index={index}
                    className="w-[156px] sm:w-[178px]"
                  />
                ))}
              </div>

              {/* Desktop: five retro hardware themes, then five modern favourites. */}
              <div className="hidden lg:block">
                <div className="relative space-y-14">
                  <div>
                    <div className="mb-7 flex items-center gap-4">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d6ff3f]">
                        01 — 05 / Retro hardware
                      </span>
                      <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-[#d6ff3f]/40 to-transparent" />
                    </div>
                    <div className="grid grid-cols-5 items-start gap-5">
                      {retroThemes.map((theme, index) => (
                        <MobileThemePhone
                          key={theme.name}
                          theme={theme}
                          index={index}
                          className="mx-auto w-full max-w-[172px]"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="pb-3">
                    <div className="mb-7 flex items-center gap-4">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                        06 — 10 / Modern favourites
                      </span>
                      <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
                    </div>
                    <div className="grid grid-cols-5 items-start gap-5">
                      {otherThemes.map((theme, index) => (
                        <MobileThemePhone
                          key={theme.name}
                          theme={theme}
                          index={retroThemes.length + index}
                          className="mx-auto w-full max-w-[172px]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="system" className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-32">
          <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr]">
            <div className="md:sticky md:top-28 md:self-start">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6ff3f]">The system</p>
              <h2 className="mt-5 text-[42px] font-black leading-[0.92] tracking-[-0.055em] md:text-[64px]">
                Less noise.
                <br />
                More signal.
              </h2>
              <p className="mt-6 max-w-md text-[15px] leading-7 text-white/50">
                Four focused capabilities, tuned to work together. No feeds, no confetti, no nagging — just the
                clearest possible view of your time.
              </p>
              <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-white/12 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">
                <Timer className="h-3.5 w-3.5 text-[#d6ff3f]" aria-hidden /> 01 — 04 / core loop
              </div>
            </div>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {featureRows.map((item) => (
                <article key={item.n} className="group grid gap-4 py-9 transition-colors hover:bg-white/[0.02] sm:grid-cols-[80px_1fr] sm:px-2">
                  <span className="font-mono text-[11px] font-semibold text-[#d6ff3f]">{item.n}</span>
                  <div>
                    <h3 className="text-[27px] font-bold leading-none tracking-[-0.04em] md:text-[34px]">{item.title}</h3>
                    <p className="mt-3 max-w-xl text-[14.5px] leading-7 text-white/50">{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="product" className="border-y border-white/10 bg-[#0c0e11]">
          <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-32">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6ff3f]">Inside the app</p>
                <h2 className="mt-5 max-w-2xl text-[42px] font-black leading-[0.94] tracking-[-0.055em] md:text-[64px]">
                  Designed to disappear while you work.
                </h2>
              </div>
              <Link prefetch={false} href="/download" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/15 px-5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 transition-colors hover:border-[#d6ff3f] hover:text-[#d6ff3f]">
                Get the apps <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>

            <div className="mt-14 grid gap-5 lg:grid-cols-12">
              <article className="rounded-[26px] border border-white/10 bg-[#111317] p-3 lg:col-span-8">
                <Image src={calendarShot} alt="Kairos calendar view" className="w-full rounded-[18px]" />
                <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-4">
                  <div>
                    <p className="text-[16px] font-bold tracking-[-0.02em]">The week is a canvas.</p>
                    <p className="mt-1 text-[12.5px] text-white/40">Drag blocks, resize entries, move a session with a right-click.</p>
                  </div>
                  <span className="rounded-full border border-[#d6ff3f]/30 bg-[#d6ff3f]/10 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#d6ff3f]">Live editing</span>
                </div>
              </article>
              <article className="flex flex-col justify-between rounded-[26px] border border-white/10 bg-[#111317] p-3 lg:col-span-4">
                <Image src={goalsShot} alt="Kairos goals view" className="w-full rounded-[18px]" />
                <div className="px-3 py-4">
                  <p className="text-[16px] font-bold tracking-[-0.02em]">Goals that whisper.</p>
                  <p className="mt-1 text-[12.5px] leading-6 text-white/40">Daily, weekly, and monthly targets that roll up nested projects automatically.</p>
                </div>
              </article>
              <article className="rounded-[26px] border border-white/10 bg-[#111317] p-7 lg:col-span-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6ff3f]">Offline-first apps</p>
                <h3 className="mt-4 text-[28px] font-black leading-[1] tracking-[-0.045em]">Wi-Fi drops. <br />The clock doesn’t.</h3>
                <p className="mt-4 text-[13.5px] leading-6 text-white/45">
                  Start, pause, switch projects, edit notes, and stop timers without a connection on macOS, Windows, and Android. Reconnect and Kairos resolves differences deterministically.
                </p>
                <ul className="mt-6 space-y-2.5 text-[12px] text-white/55">
                  {["Local queue survives relaunches", "Optimistic live totals", "Visible sync status"].map((line) => (
                    <li key={line} className="flex items-center gap-2.5"><Check className="h-3.5 w-3.5 text-[#d6ff3f]" aria-hidden />{line}</li>
                  ))}
                </ul>
              </article>
              <article className="relative overflow-hidden rounded-[26px] border border-[#d6ff3f]/25 bg-[#d6ff3f] p-7 text-[#08090a] lg:col-span-8">
                <IntrinsicTicker />
                <div className="relative flex h-full flex-col justify-between">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em]">Everything in one loop</p>
                  <div className="mt-14">
                    <p className="max-w-xl text-[30px] font-black leading-[0.98] tracking-[-0.05em] md:text-[42px]">
                      Track the hour. Reshape the week. Keep the promise.
                    </p>
                    <Link prefetch={false} href="/signup" className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-[#08090a] px-6 text-[11px] font-bold uppercase tracking-[0.12em] text-[#f5f5f0] transition-colors hover:bg-white hover:text-[#08090a]">
                      Start free <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* macOS app */}
        <section id="mac" className="relative overflow-hidden border-b border-white/10 bg-[#08090a] py-20 md:py-28">
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[620px] w-[980px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d6ff3f]/[0.06] blur-[140px]" />
          <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6ff3f]">
                  Kairos for Mac
                </p>
                <h2 className="mt-5 max-w-3xl text-[42px] font-black leading-[0.9] tracking-[-0.06em] md:text-[68px]">
                  THE CLOCK,
                  <br />
                  <span className="text-transparent [-webkit-text-stroke:1.5px_#f5f5f0]">IN YOUR MENU BAR.</span>
                </h2>
              </div>
              <div className="lg:pb-1">
                <p className="max-w-md text-[14.5px] leading-7 text-white/50">
                  A native macOS companion with a menu-bar timer, Pomodoro, an editable day timeline, and offline
                  sync. Same workspace, one keystroke away.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link prefetch={false}
                    href="/download#mac"
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-5 text-[11px] font-bold uppercase tracking-[0.12em] text-white/75 transition-colors hover:border-[#d6ff3f] hover:text-[#d6ff3f]"
                  >
                    Download for Mac <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
                    macOS 14+ · Universal · {MAC_DOWNLOAD.size}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-12 md:mt-16">
              <div aria-hidden className="absolute inset-x-16 top-10 h-[62%] rounded-[40px] bg-[#d6ff3f]/15 blur-[110px]" />
              <div className="relative mx-auto max-w-[1080px] rounded-[28px] border border-white/12 bg-white/[0.035] p-2 shadow-[0_60px_140px_-50px_rgba(214,255,63,0.28)] backdrop-blur md:p-3">
                <div className="overflow-hidden rounded-[20px] border border-white/10 bg-[#0e1013]">
                  <Image
                    src="/brand/mac-timer.png"
                    alt="Kairos for Mac showing the timer, today timeline, and Pomodoro"
                    width={1000}
                    height={700}
                    sizes="(min-width: 1280px) 1056px, 100vw"
                    className="h-auto w-full"
                  />
                </div>
              </div>

              <div className="mx-auto mt-5 grid max-w-[1080px] gap-5 md:grid-cols-[1.28fr_0.72fr]">
                <figure className="overflow-hidden rounded-[26px] border border-white/10 bg-[#0c0e11] p-2">
                  <div className="overflow-hidden rounded-[20px] border border-white/8 bg-[#0e1013]">
                    <Image
                      src="/brand/mac-menubar.png"
                      alt="Kairos timer reading 00:31:07 in the macOS menu bar"
                      width={2400}
                      height={900}
                      sizes="(min-width: 1024px) 690px, 100vw"
                      className="h-auto w-full"
                    />
                  </div>
                  <figcaption className="px-3 py-4">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#d6ff3f]">
                      Menu-bar timer
                    </p>
                    <p className="mt-2 text-[15px] font-bold tracking-[-0.015em] text-white/85">
                      Elapsed time, always in reach.
                    </p>
                    <p className="mt-1 text-[12.5px] leading-6 text-white/45">
                      The live timer sits in your macOS menu bar beside the clock — no window to switch to.
                    </p>
                  </figcaption>
                </figure>

                <figure className="flex flex-col rounded-[26px] border border-white/10 bg-[#0c0e11] p-2">
                  <div className="flex flex-1 items-center justify-center rounded-[20px] border border-white/8 bg-[#14161b] p-5">
                    <Image
                      src="/brand/mac-popover.png"
                      alt="Kairos menu-bar popover with pause, project, note, and open controls"
                      width={320}
                      height={265}
                      sizes="(min-width: 1024px) 280px, 70vw"
                      className="h-auto w-[260px] max-w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]"
                    />
                  </div>
                  <figcaption className="px-3 py-4">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[#d6ff3f]">
                      Popover controls
                    </p>
                    <p className="mt-2 text-[15px] font-bold tracking-[-0.015em] text-white/85">
                      One click, everything in reach.
                    </p>
                    <p className="mt-1 text-[12.5px] leading-6 text-white/45">
                      Pause, switch projects, edit details, or open Kairos without leaving your work.
                    </p>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-32">
          <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6ff3f]">Pricing</p>
              <h2 className="mt-5 text-[44px] font-black leading-[0.92] tracking-[-0.055em] md:text-[62px]">
                Two plans.
                <br />
                <span className="text-white/35">No surprises.</span>
              </h2>
              <p className="mt-6 max-w-sm text-[14.5px] leading-7 text-white/45">
                Kairos Free is a complete tracker. Pro exists for people who want deeper analytics, Pomodoro, and no project ceilings.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col rounded-[26px] border border-white/12 p-7">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">Free forever</p>
                <p className="mt-5 text-[56px] font-black leading-none tracking-[-0.06em]">$0</p>
                <ul className="mt-7 flex-1 space-y-3 text-[13px] text-white/55">
                  {["Unlimited tracking", "Week calendar & history", "5 active projects", "3 active goals", "Core analytics"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5"><Check className="h-3.5 w-3.5 text-white/35" aria-hidden />{item}</li>
                  ))}
                </ul>
                <Link prefetch={false} href="/signup" className="mt-8 inline-flex h-11 items-center justify-center rounded-full border border-white/20 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors hover:border-[#d6ff3f] hover:text-[#d6ff3f]">
                  Create account
                </Link>
              </div>
              <div className="flex flex-col rounded-[26px] bg-[#d6ff3f] p-7 text-[#08090a]">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em]">Pro</p>
                  <span className="rounded-full bg-[#08090a] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#d6ff3f]">Unlimited</span>
                </div>
                <p className="mt-5 text-[56px] font-black leading-none tracking-[-0.06em]">{monthlyPrice}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#08090a]/50">{yearlyPrice} yearly</p>
                <ul className="mt-7 flex-1 space-y-3 text-[13px] text-[#08090a]/75">
                  {["Everything in Free", "Unlimited projects & goals", "Pomodoro focus cycles", "Advanced analytics", "Native desktop & Android"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5"><Check className="h-3.5 w-3.5" aria-hidden />{item}</li>
                  ))}
                </ul>
                <Link prefetch={false} href="/signup" className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-[#08090a] text-[11px] font-bold uppercase tracking-[0.12em] text-[#f5f5f0] transition-colors hover:bg-white hover:text-[#08090a]">
                  Go Pro
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="border-t border-white/10 bg-[#0c0e11]">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-20 md:grid-cols-[0.7fr_1.3fr] md:px-8 md:py-28">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6ff3f]">FAQ</p>
              <h2 className="mt-5 text-[38px] font-black leading-[0.95] tracking-[-0.05em] md:text-[50px]">
                Straight answers.
              </h2>
            </div>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {monolithFaqs.map(([q, a]) => (
                <details key={q} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-bold tracking-[-0.02em]">
                    {q}
                    <span className="text-[#d6ff3f] transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-[13.5px] leading-7 text-white/45">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden px-5 py-24 text-center md:px-8 md:py-36">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d6ff3f]/10 blur-[130px]" aria-hidden />
          <div className="relative mx-auto max-w-4xl">
            <ArrowDown className="mx-auto h-5 w-5 text-[#d6ff3f]" aria-hidden />
            <h2 className="mt-7 text-[52px] font-black leading-[0.86] tracking-[-0.065em] md:text-[100px]">
              TIME IS
              <br />
              MOVING.
            </h2>
            <p className="mx-auto mt-7 max-w-xl text-[15px] leading-7 text-white/50">
              Start the first timer in the next thirty seconds. See what your week looks like by Friday.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link prefetch={false} href="/signup" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#d6ff3f] px-7 text-[12px] font-bold uppercase tracking-[0.12em] text-[#08090a] transition-colors hover:bg-white">
                Start free <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <Link prefetch={false} href="/login" className="inline-flex h-12 items-center rounded-full border border-white/15 px-7 text-[12px] font-bold uppercase tracking-[0.12em] text-white/65 hover:border-white/40 hover:text-white">
                Log in
              </Link>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30">
              <Lock className="h-3 w-3" aria-hidden /> Private · no card · cancel anytime
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-5 px-5 py-8 md:flex-row md:items-center md:px-8">
          <MonoLogo href="/" />
          <nav className="flex flex-wrap gap-x-7 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
            <Link prefetch={false} href="#system" className="hover:text-white">System</Link>
            <Link prefetch={false} href="#themes" className="hover:text-white">Themes</Link>
            <Link prefetch={false} href="#mac" className="hover:text-white">Mac app</Link>
            <Link prefetch={false} href="/download" className="hover:text-white">Download</Link>
            <Link prefetch={false} href="/terms" className="hover:text-white">Terms</Link>
            <Link prefetch={false} href="/privacy" className="hover:text-white">Privacy</Link>
          </nav>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/25">© {new Date().getFullYear()} Kairos</p>
        </div>
      </footer>
    </div>
  );
}

function IntrinsicTicker() {
  return (
    <div className="pointer-events-none absolute -right-10 top-2 font-mono text-[110px] font-black leading-none tracking-[-0.1em] text-[#08090a]/[0.07] md:text-[170px]" aria-hidden>
      24:00
    </div>
  );
}

export function MonolithDownload({ signedIn, basePath = "" }: { signedIn: boolean; basePath?: string }) {
  const homeHref = basePath || "/";
  return (
    <div className="min-h-dvh bg-[#08090a] text-[#f5f5f0] antialiased">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-[#08090a]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 md:px-8">
          <MonoLogo href={homeHref} />
          <nav className="hidden items-center gap-8 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45 md:flex">
            <Link prefetch={false} href={`${homeHref}#system`} className="hover:text-white">System</Link>
            <Link prefetch={false} href={`${homeHref}#themes`} className="hover:text-white">Themes</Link>
            <Link prefetch={false} href={`${homeHref}#pricing`} className="hover:text-white">Pricing</Link>
            <span className="text-[#d6ff3f]">Download</span>
          </nav>
          {signedIn ? (
            <Link prefetch={false} href="/dashboard" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#d6ff3f] px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-[#08090a]">
              Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ) : (
            <Link prefetch={false} href="/signup" className="inline-flex h-9 items-center rounded-full bg-[#f5f5f0] px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-[#08090a] hover:bg-[#d6ff3f]">
              Start free
            </Link>
          )}
        </div>
      </header>

      <main className="relative overflow-hidden pt-32 md:pt-40">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[550px] w-[900px] -translate-x-1/2 rounded-full bg-[#d6ff3f]/[0.08] blur-[120px]" aria-hidden />
        <section className="relative mx-auto max-w-[1280px] px-5 md:px-8">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d6ff3f]">Native companions · free</p>
          <h1 className="mt-6 max-w-5xl text-[58px] font-black leading-[0.84] tracking-[-0.07em] md:text-[110px]">
            TAKE THE
            <br />
            CLOCK <span className="text-transparent [-webkit-text-stroke:1.5px_#f5f5f0]">OFFLINE.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-[15.5px] leading-7 text-white/50">
            Kairos runs in any browser, and goes further on macOS, Windows, and Android — menu-bar and tray timers,
            Pomodoro, and a full local queue that keeps tracking without Wi-Fi.
          </p>
        </section>

        <section className="relative mx-auto mt-16 max-w-[1280px] px-5 md:mt-20 md:px-8">
          <div className="grid gap-4 md:grid-cols-3">
            {PLATFORM_DOWNLOADS.map((platform, index) => (
              <article key={platform.id} className={`flex flex-col rounded-[26px] border p-7 ${index === 0 ? "border-[#d6ff3f] bg-[#d6ff3f] text-[#08090a]" : "border-white/12 bg-white/[0.025]"}`}>
                <div className="flex items-start justify-between gap-3">
                  <p className={`font-mono text-[10px] font-bold uppercase tracking-[0.18em] ${index === 0 ? "text-[#08090a]/55" : "text-[#d6ff3f]"}`}>{platform.os}</p>
                  <span className={`font-mono text-[10px] ${index === 0 ? "text-[#08090a]/40" : "text-white/30"}`}>0{index + 1}</span>
                </div>
                <h2 className="mt-4 text-[30px] font-black leading-[0.95] tracking-[-0.045em]">{platform.product}</h2>
                <p className={`mt-2 text-[12.5px] leading-6 ${index === 0 ? "text-[#08090a]/65" : "text-white/45"}`}>{platform.architecture}</p>
                <dl className={`mt-6 space-y-2 border-t pt-4 text-[11.5px] ${index === 0 ? "border-[#08090a]/15 text-[#08090a]/65" : "border-white/10 text-white/45"}`}>
                  <div className="flex justify-between gap-3"><dt>Version</dt><dd className="font-mono">{platform.version} · build {platform.build}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Requires</dt><dd className="text-right">{platform.minOS}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Size</dt><dd className="font-mono">{platform.size}</dd></div>
                  <div className="flex justify-between gap-3"><dt>SHA-256</dt><dd className="font-mono" title={platform.sha256}>{shortHash(platform.sha256)}</dd></div>
                </dl>
                <a href={platform.url} download className={`mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full text-[11px] font-bold uppercase tracking-[0.12em] ${index === 0 ? "bg-[#08090a] text-[#f5f5f0] hover:bg-white hover:text-[#08090a]" : "bg-[#d6ff3f] text-[#08090a] hover:bg-white"}`}>
                  <Download className="h-3.5 w-3.5" aria-hidden /> {platform.cta}
                </a>
              </article>
            ))}
          </div>

          <div className="mt-4 flex flex-col items-start justify-between gap-5 rounded-[26px] border border-white/12 p-7 md:flex-row md:items-center">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d6ff3f]">Zero install</p>
              <h2 className="mt-2 text-[26px] font-black tracking-[-0.04em]">{WEB_APP.product}</h2>
              <p className="mt-1 text-[13px] text-white/45">{WEB_APP.detail}</p>
            </div>
            <Link prefetch={false} href="/login" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-6 text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 hover:border-[#d6ff3f] hover:text-[#d6ff3f]">
              {WEB_APP.cta} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-6 border-t border-white/10 pt-10 md:grid-cols-3">
            {[
              ["01", "Sign in", "Create a free Kairos account or use an existing workspace."],
              ["02", "Install", "Choose your platform above. Native apps stay signed in to the same account."],
              ["03", "Go offline", "Timers and edits queue locally and reconcile the moment your connection returns."],
            ].map(([n, title, body]) => (
              <div key={n}>
                <p className="font-mono text-[11px] font-semibold text-[#d6ff3f]">{n}</p>
                <h3 className="mt-3 text-[24px] font-black tracking-[-0.035em]">{title}</h3>
                <p className="mt-2 max-w-sm text-[13.5px] leading-6 text-white/45">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-5 py-8 md:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-white/30 sm:flex-row sm:items-center">
          <Link prefetch={false} href={homeHref} className="hover:text-white">← Back to overview</Link>
          <p>© {new Date().getFullYear()} Kairos · own your hours</p>
        </div>
      </footer>
    </div>
  );
}
