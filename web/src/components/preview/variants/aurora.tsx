import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../../docs/screenshots/dashboard.png";
import analyticsShot from "../../../../docs/screenshots/analytics.png";
import {
  ArrowRight,
  BarChart3,
  CalendarRange,
  Check,
  Download,
  Flame,
  Globe,
  Heart,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./shared";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const features = [
  {
    icon: Timer,
    tone: "bg-[#e9e4ff]",
    title: "Timers that wait for you",
    body: "Start in one tap, pick the project later. Pause, resume, switch, and add notes whenever the thought arrives.",
  },
  {
    icon: CalendarRange,
    tone: "bg-[#ffe7df]",
    title: "A week you can rearrange",
    body: "Drag blocks on the calendar to fix a forgotten session or reshape tomorrow before it begins.",
  },
  {
    icon: Target,
    tone: "bg-[#dff7ee]",
    title: "Goals that gently add up",
    body: "Daily, weekly, or monthly targets on any project — nested areas roll up on their own.",
  },
  {
    icon: Flame,
    tone: "bg-[#fff2cf]",
    title: "Focus cycles when you need them",
    body: "Pro includes Pomodoro focus and break cycles with presets, custom durations, and saved history.",
  },
  {
    icon: BarChart3,
    tone: "bg-[#e6f0ff]",
    title: "Numbers without the noise",
    body: "See where your hours went by project, day, or month — calm charts, no guilt, no clutter.",
  },
  {
    icon: ShieldCheck,
    tone: "bg-[#f1e8ff]",
    title: "Private and peaceful",
    body: "No ads, no screen recording, no social feed. Your workspace belongs to you and exports whenever asked.",
  },
];

function AuroraMark({ href }: { href: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Kairos home">
      <span className="grid h-8 w-8 place-items-center rounded-[11px] bg-gradient-to-br from-[#6d5efc] via-[#9c8cff] to-[#ff9d8a] shadow-[0_6px_16px_-4px_rgba(109,94,252,0.65)]">
        <Image src="/brand/kairos-mark.png" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-[6px]" priority />
      </span>
      <span className="text-[17px] font-extrabold tracking-[-0.04em] text-[#1f1b3a]">kairos</span>
    </Link>
  );
}

export function AuroraLanding({ signedIn }: { signedIn: boolean }) {
  const basePath = "/preview/aurora";
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#f7f5ff] text-[#1f1b3a] antialiased selection:bg-[#6d5efc] selection:text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[900px] overflow-hidden" aria-hidden>
        <div className="absolute -left-32 top-[-120px] h-[520px] w-[520px] rounded-full bg-[#bdb2ff]/55 blur-[100px]" />
        <div className="absolute right-[-140px] top-[40px] h-[460px] w-[460px] rounded-full bg-[#ffc4b5]/55 blur-[100px]" />
        <div className="absolute left-1/2 top-[300px] h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-[#b8f1de]/45 blur-[110px]" />
      </div>

      <header className="sticky top-0 z-50 px-4 pt-4">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-full border border-white/70 bg-white/65 px-4 pl-5 shadow-[0_12px_40px_-20px_rgba(60,45,140,0.35)] backdrop-blur-xl md:px-5">
          <AuroraMark href={basePath} />
          <nav aria-label="Main" className="hidden items-center gap-1 rounded-full bg-[#1f1b3a]/[0.04] p-1 text-[12.5px] font-semibold text-[#5e597b] md:flex">
            <Link href="#features" className="rounded-full px-4 py-2 transition-colors hover:bg-white hover:text-[#1f1b3a]">Features</Link>
            <Link href="#preview" className="rounded-full px-4 py-2 transition-colors hover:bg-white hover:text-[#1f1b3a]">Preview</Link>
            <Link href="#pricing" className="rounded-full px-4 py-2 transition-colors hover:bg-white hover:text-[#1f1b3a]">Pricing</Link>
            <Link href="#faq" className="rounded-full px-4 py-2 transition-colors hover:bg-white hover:text-[#1f1b3a]">FAQ</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href={`${basePath}/download`} className="hidden h-10 items-center rounded-full px-4 text-[12.5px] font-semibold text-[#5e597b] transition-colors hover:text-[#1f1b3a] sm:inline-flex">
              Download
            </Link>
            {signedIn ? (
              <Link href="/dashboard" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#6d5efc] to-[#8b7bff] px-5 text-[12.5px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(109,94,252,0.8)] transition-transform hover:-translate-y-0.5">
                Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden h-10 items-center rounded-full px-3 text-[12.5px] font-semibold text-[#5e597b] hover:text-[#1f1b3a] sm:inline-flex">
                  Log in
                </Link>
                <Link href="/signup" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1f1b3a] px-5 text-[12.5px] font-bold text-white transition-colors hover:bg-[#6d5efc]">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="relative z-10">
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-16 text-center md:px-8 md:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/70 px-4 py-2 text-[11.5px] font-semibold text-[#5e597b] shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-[#6d5efc]" aria-hidden />
            Calm time tracking for real life
          </span>
          <h1 className="mx-auto mt-7 max-w-4xl text-[46px] font-extrabold leading-[0.98] tracking-[-0.055em] md:text-[78px]">
            Make every hour
            <br />
            <span className="bg-gradient-to-r from-[#6d5efc] via-[#8d7fff] to-[#ff8f7a] bg-clip-text text-transparent">
              feel like yours.
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-[1.75] text-[#5e597b] md:text-[17px]">
            Kairos is a warm, quiet time tracker with one-tap timers, a drag-and-drop week calendar, goals that
            roll up, and a built-in Pomodoro. Free to start, delightful to keep.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#6d5efc] to-[#8a79ff] px-7 text-[13.5px] font-bold text-white shadow-[0_16px_34px_-12px_rgba(109,94,252,0.85)] transition-transform hover:-translate-y-0.5">
              Start tracking free <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href={`${basePath}/download`} className="inline-flex h-12 items-center gap-2 rounded-full border border-white bg-white/75 px-7 text-[13.5px] font-bold text-[#1f1b3a] backdrop-blur transition-colors hover:bg-white">
              <Download className="h-4 w-4" aria-hidden /> Get the apps
            </Link>
          </div>
          <p className="mt-5 text-[11.5px] font-medium text-[#8a85a3]">No credit card · Free forever plan · macOS, Windows, Android & web</p>

          <div id="preview" className="relative mx-auto mt-16 max-w-5xl">
            <div className="absolute inset-x-10 top-8 -z-10 h-[80%] rounded-[40px] bg-gradient-to-r from-[#bdb2ff] via-[#ffd2c7] to-[#bff3e4] blur-3xl" aria-hidden />
            <div className="rounded-[30px] border border-white/80 bg-white/60 p-2.5 shadow-[0_40px_90px_-35px_rgba(50,35,130,0.45)] backdrop-blur-xl md:p-4">
              <div className="overflow-hidden rounded-[22px] border border-[#1f1b3a]/10 bg-white">
                <div className="flex items-center justify-between border-b border-[#1f1b3a]/8 px-4 py-3">
                  <div className="flex gap-1.5" aria-hidden>
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff9d8a]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ffd88a]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#8be3c8]" />
                  </div>
                  <span className="rounded-full bg-[#f7f5ff] px-3 py-1 text-[10px] font-semibold text-[#7b7599]">kairos / today</span>
                  <span className="w-12" aria-hidden />
                </div>
                <Image src={dashboardShot} alt="Kairos dashboard showing time tracked today" className="w-full" priority />
              </div>
            </div>
            <div className="absolute -left-4 top-24 hidden -rotate-6 rounded-2xl border border-white bg-white/85 p-4 text-left shadow-xl backdrop-blur md:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a85a3]">Focus timer</p>
              <p className="mt-1 font-mono text-[22px] font-bold tracking-[-0.03em] text-[#1f1b3a]">01:24:09</p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#dff7ee] px-2.5 py-1 text-[10px] font-bold text-[#1e8f6a]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2fbf8f]" aria-hidden /> Design sprint
              </span>
            </div>
            <div className="absolute -right-3 bottom-12 hidden rotate-3 rounded-2xl border border-white bg-white/85 p-4 text-left shadow-xl backdrop-blur md:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a85a3]">This week</p>
              <div className="mt-2 flex h-10 items-end gap-1.5">
                {[35, 60, 45, 85, 55, 70, 25].map((h, i) => (
                  <span key={i} className="w-2.5 rounded-full bg-gradient-to-t from-[#6d5efc] to-[#bdb2ff]" style={{ height: `${h}%` }} />
                ))}
              </div>
              <p className="mt-2 text-[11px] font-bold text-[#1f1b3a]">22h 40m tracked</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-8 md:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-full border border-white/80 bg-white/50 px-6 py-4 text-[11.5px] font-semibold text-[#7b7599] backdrop-blur">
            <span className="inline-flex items-center gap-2"><Heart className="h-3.5 w-3.5 text-[#ff8f7a]" aria-hidden /> Calm by design</span>
            <span className="inline-flex items-center gap-2"><Globe className="h-3.5 w-3.5 text-[#6d5efc]" aria-hidden /> Works offline in native apps</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-[#2fbf8f]" aria-hidden /> Private workspace</span>
            <span className="inline-flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-[#e5a83a]" aria-hidden /> Free forever plan</span>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6d5efc]">Everything you need, softly</p>
            <h2 className="mt-4 text-[36px] font-extrabold leading-[1.05] tracking-[-0.045em] md:text-[50px]">
              Thoughtful tools that get out of your way.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-[#5e597b]">
              Built for freelancers, students, makers, and anyone who wants a clearer relationship with their calendar.
            </p>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="rounded-[26px] border border-white/90 bg-white/75 p-6 shadow-[0_18px_45px_-30px_rgba(50,35,130,0.35)] backdrop-blur transition-transform hover:-translate-y-1">
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${feature.tone} text-[#1f1b3a]`}>
                  <feature.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-[19px] font-bold tracking-[-0.025em]">{feature.title}</h3>
                <p className="mt-2 text-[13.5px] leading-6 text-[#5e597b]">{feature.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
          <div className="grid gap-5 lg:grid-cols-2">
            <figure className="overflow-hidden rounded-[32px] border border-white/90 bg-white/75 p-3 shadow-[0_24px_60px_-35px_rgba(50,35,130,0.35)] backdrop-blur">
              <Image src={calendarShot} alt="Kairos week calendar" className="w-full rounded-[24px]" />
              <figcaption className="flex items-center justify-between px-3 py-3 text-[12px] font-semibold text-[#5e597b]">
                <span>Your week, at a glance</span>
                <span className="rounded-full bg-[#e9e4ff] px-2.5 py-1 text-[10px] text-[#6d5efc]">Drag to reshape</span>
              </figcaption>
            </figure>
            <div className="flex flex-col justify-between gap-5">
              <figure className="overflow-hidden rounded-[32px] border border-white/90 bg-white/75 p-3 shadow-[0_24px_60px_-35px_rgba(50,35,130,0.35)] backdrop-blur">
                <Image src={analyticsShot} alt="Kairos analytics overview" className="w-full rounded-[24px]" />
                <figcaption className="px-3 py-3 text-[12px] font-semibold text-[#5e597b]">Honest patterns, not vanity dashboards</figcaption>
              </figure>
              <div className="rounded-[32px] border border-white/90 bg-gradient-to-br from-[#1f1b3a] to-[#3a2f74] p-7 text-white">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">On every device</p>
                <h3 className="mt-3 text-[27px] font-extrabold leading-tight tracking-[-0.035em]">
                  Start on your Mac. Finish on your phone. Even offline.
                </h3>
                <p className="mt-3 text-[13.5px] leading-6 text-white/60">
                  Native apps for macOS, Windows, and Android keep the timer going while the Wi-Fi is out, then sync cleanly when you reconnect.
                </p>
                <Link href={`${basePath}/download`} className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[12px] font-bold text-[#1f1b3a] transition-colors hover:bg-[#e9e4ff]">
                  See download options <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6d5efc]">Pricing</p>
            <h2 className="mt-4 text-[36px] font-extrabold leading-[1.05] tracking-[-0.045em] md:text-[50px]">
              Start free. Grow when ready.
            </h2>
          </div>
          <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
            <div className="rounded-[30px] border border-white/90 bg-white/80 p-8 shadow-[0_20px_50px_-35px_rgba(50,35,130,0.35)] backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a85a3]">Free</p>
              <p className="mt-4 text-[44px] font-extrabold leading-none tracking-[-0.04em]">$0</p>
              <p className="mt-2 text-[12.5px] text-[#8a85a3]">Everything you need to begin</p>
              <ul className="mt-6 space-y-3 text-[13.5px] text-[#4c4768]">
                {["Unlimited time tracking", "Full week calendar & history", "Up to 5 active projects", "Up to 3 active goals", "Core analytics"].map((item) => (
                  <li key={item} className="flex items-center gap-2.5"><Check className="h-4 w-4 text-[#2fbf8f]" aria-hidden />{item}</li>
                ))}
              </ul>
              <Link href="/signup" className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#1f1b3a] text-[12.5px] font-bold text-white transition-colors hover:bg-[#6d5efc]">
                Start free
              </Link>
            </div>
            <div className="relative rounded-[30px] bg-gradient-to-br from-[#6d5efc] via-[#7e6dff] to-[#a07bff] p-[1px] shadow-[0_28px_60px_-25px_rgba(109,94,252,0.65)]">
              <div className="h-full rounded-[29px] bg-white/95 p-8 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6d5efc]">Pro</p>
                  <span className="rounded-full bg-[#e9e4ff] px-3 py-1 text-[10px] font-bold text-[#6d5efc]">Most loved</span>
                </div>
                <p className="mt-4 text-[44px] font-extrabold leading-none tracking-[-0.04em]">{monthlyPrice}</p>
                <p className="mt-2 text-[12.5px] text-[#8a85a3]">{yearlyPrice} billed yearly</p>
                <ul className="mt-6 space-y-3 text-[13.5px] text-[#4c4768]">
                  {["Everything in Free", "Unlimited projects & goals", "Pomodoro focus cycles", "Advanced analytics & comparisons", "Desktop & Android apps"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5"><Check className="h-4 w-4 text-[#6d5efc]" aria-hidden />{item}</li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#6d5efc] to-[#8a79ff] text-[12.5px] font-bold text-white shadow-[0_12px_26px_-12px_rgba(109,94,252,0.8)] transition-transform hover:-translate-y-0.5">
                  Try Pro free
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              ["“The first tracker I don’t resent opening.”", "Nora · illustrator"],
              ["“Fixing my week takes seconds now.”", "Sam · freelance developer"],
              ["“It feels like a calm notebook, not a boss.”", "Priya · PhD student"],
            ].map(([quote, who]) => (
              <figure key={who} className="rounded-[26px] border border-white/90 bg-white/70 p-6 backdrop-blur">
                <p className="text-[16px] font-semibold leading-7 tracking-[-0.01em]">{quote}</p>
                <figcaption className="mt-4 text-[11.5px] font-medium text-[#8a85a3]">{who}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl px-5 pb-20 md:px-8 md:pb-28">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6d5efc]">FAQ</p>
            <h2 className="mt-3 text-[34px] font-extrabold tracking-[-0.04em] md:text-[44px]">Good to know</h2>
          </div>
          <div className="mt-10 space-y-3">
            {[
              ["Is Kairos free?", "Yes. Core tracking, calendar, and history are free forever. Pro adds unlimited projects and goals, Pomodoro, and advanced analytics."],
              ["Does it work on every device?", "Yes. Use it in any browser, or install the native macOS, Windows, and Android apps for quick access and offline tracking."],
              ["Can I edit past entries?", "Every session can be edited, moved, resized, or deleted from the calendar or timeline — after the fact is never too late."],
              ["Is my data private?", "Your workspace belongs to you. No ads, no data selling, and exports are always available."],
            ].map(([q, a]) => (
              <details key={q} className="group rounded-[22px] border border-white/90 bg-white/75 px-6 py-4 backdrop-blur">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-bold tracking-[-0.01em]">
                  {q}
                  <span className="text-[#6d5efc] transition-transform group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-2 text-[13.5px] leading-6 text-[#5e597b]">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 pb-24 md:px-8">
          <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#6d5efc] via-[#8170ff] to-[#ff9d8a] px-6 py-16 text-center text-white shadow-[0_35px_80px_-35px_rgba(90,70,230,0.65)] md:py-20">
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" aria-hidden />
            <div className="pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-[#ffe1d4]/25 blur-3xl" aria-hidden />
            <h2 className="relative mx-auto max-w-2xl text-[38px] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[54px]">
              Give your time a little more intention.
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-[14.5px] leading-7 text-white/80">
              Join people who track their hours without turning their day into a spreadsheet.
            </p>
            <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-[13.5px] font-bold text-[#1f1b3a] shadow-lg transition-transform hover:-translate-y-0.5">
                Create free account <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/login" className="inline-flex h-12 items-center rounded-full border border-white/40 bg-white/10 px-7 text-[13.5px] font-bold text-white backdrop-blur hover:bg-white/20">
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/70 bg-white/45 px-5 py-10 backdrop-blur md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <AuroraMark href={basePath} />
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] font-semibold text-[#7b7599]">
            <Link href="#features" className="hover:text-[#1f1b3a]">Features</Link>
            <Link href="#pricing" className="hover:text-[#1f1b3a]">Pricing</Link>
            <Link href={`${basePath}/download`} className="hover:text-[#1f1b3a]">Download</Link>
            <Link href="/terms" className="hover:text-[#1f1b3a]">Terms</Link>
            <Link href="/privacy" className="hover:text-[#1f1b3a]">Privacy</Link>
          </nav>
          <p className="text-[11.5px] text-[#8a85a3]">© {new Date().getFullYear()} Kairos</p>
        </div>
      </footer>
    </div>
  );
}

export function AuroraDownload({ signedIn, basePath = "/preview/aurora" }: { signedIn: boolean; basePath?: string }) {
  const homeHref = basePath || "/";
  return (
    <div className="min-h-dvh bg-[#f7f5ff] text-[#1f1b3a] antialiased">
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[600px] overflow-hidden" aria-hidden>
        <div className="absolute -left-24 top-[-120px] h-[420px] w-[420px] rounded-full bg-[#bdb2ff]/50 blur-[100px]" />
        <div className="absolute right-[-100px] top-[-40px] h-[380px] w-[380px] rounded-full bg-[#ffc4b5]/50 blur-[100px]" />
      </div>
      <header className="sticky top-0 z-50 px-4 pt-4">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-full border border-white/70 bg-white/65 px-4 pl-5 shadow-[0_12px_40px_-20px_rgba(60,45,140,0.35)] backdrop-blur-xl md:px-5">
          <AuroraMark href={homeHref} />
          <nav className="hidden items-center gap-1 rounded-full bg-[#1f1b3a]/[0.04] p-1 text-[12.5px] font-semibold text-[#5e597b] md:flex">
            <Link href={`${homeHref}#features`} className="rounded-full px-4 py-2 hover:bg-white hover:text-[#1f1b3a]">Features</Link>
            <Link href={`${homeHref}#pricing`} className="rounded-full px-4 py-2 hover:bg-white hover:text-[#1f1b3a]">Pricing</Link>
            <span className="rounded-full bg-white px-4 py-2 text-[#1f1b3a] shadow-sm">Download</span>
          </nav>
          <div className="flex items-center gap-2">
            {signedIn ? (
              <Link href="/dashboard" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#6d5efc] to-[#8b7bff] px-5 text-[12.5px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(109,94,252,0.8)]">
                Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : (
              <Link href="/signup" className="inline-flex h-10 items-center rounded-full bg-[#1f1b3a] px-5 text-[12.5px] font-bold text-white hover:bg-[#6d5efc]">
                Start free
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white bg-white/70 px-4 py-2 text-[11.5px] font-semibold text-[#5e597b] shadow-sm backdrop-blur">
            <Download className="h-3.5 w-3.5 text-[#6d5efc]" aria-hidden /> Free with your Kairos account
          </span>
          <h1 className="mt-6 text-[46px] font-extrabold leading-[1] tracking-[-0.055em] md:text-[68px]">
            Kairos wherever
            <br />
            <span className="bg-gradient-to-r from-[#6d5efc] to-[#ff8f7a] bg-clip-text text-transparent">you feel at home.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-7 text-[#5e597b]">
            Pick your platform. Your workspace, timer, calendar, and goals stay softly in sync — even when you go offline for a while.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {PLATFORM_DOWNLOADS.map((platform) => (
            <article key={platform.id} className="flex flex-col rounded-[30px] border border-white/90 bg-white/80 p-7 shadow-[0_22px_55px_-35px_rgba(50,35,130,0.4)] backdrop-blur">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e9e4ff] to-[#ffd9cf] text-[#1f1b3a]">
                <Download className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#6d5efc]">{platform.os}</p>
              <h2 className="mt-2 text-[24px] font-extrabold tracking-[-0.035em]">{platform.product}</h2>
              <p className="mt-2 text-[13px] leading-6 text-[#5e597b]">{platform.architecture}</p>
              <dl className="mt-5 space-y-2 border-t border-[#1f1b3a]/8 pt-4 text-[12px] text-[#5e597b]">
                <div className="flex justify-between gap-3"><dt>Version</dt><dd className="font-mono font-semibold">{platform.version}</dd></div>
                <div className="flex justify-between gap-3"><dt>Requires</dt><dd className="text-right">{platform.minOS}</dd></div>
                <div className="flex justify-between gap-3"><dt>Download size</dt><dd className="font-mono">{platform.size}</dd></div>
                <div className="flex justify-between gap-3"><dt>SHA-256</dt><dd className="font-mono" title={platform.sha256}>{shortHash(platform.sha256)}</dd></div>
              </dl>
              <a href={platform.url} download className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#6d5efc] to-[#8a79ff] text-[12.5px] font-bold text-white shadow-[0_12px_26px_-12px_rgba(109,94,252,0.8)] transition-transform hover:-translate-y-0.5">
                <Download className="h-3.5 w-3.5" aria-hidden /> {platform.cta}
              </a>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-5 rounded-[30px] border border-white/90 bg-white/65 p-7 backdrop-blur md:flex-row md:items-center">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6d5efc]">Nothing to install</p>
            <h2 className="mt-2 text-[26px] font-extrabold tracking-[-0.035em]">{WEB_APP.product}</h2>
            <p className="mt-1 text-[13px] text-[#5e597b]">{WEB_APP.detail}</p>
          </div>
          <Link href="/login" className="inline-flex h-11 items-center gap-2 rounded-full border border-[#1f1b3a]/15 bg-white px-6 text-[12.5px] font-bold text-[#1f1b3a] transition-colors hover:border-[#6d5efc] hover:text-[#6d5efc]">
            {WEB_APP.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            ["1", "Create your free account", "No card needed. Your workspace opens right away in the browser."],
            ["2", "Install your favourite app", "Mac menu bar, Windows tray, or Android home screen — all optional."],
            ["3", "Keep working offline", "Native timers keep running without a connection and reconcile when you are back."],
          ].map(([n, title, body]) => (
            <div key={n} className="rounded-[24px] border border-white/90 bg-white/65 p-6 backdrop-blur">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e9e4ff] text-[12px] font-extrabold text-[#6d5efc]">{n}</span>
              <h3 className="mt-4 text-[17px] font-bold tracking-[-0.02em]">{title}</h3>
              <p className="mt-2 text-[13px] leading-6 text-[#5e597b]">{body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-white/70 bg-white/45 px-5 py-8 backdrop-blur md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-[12px] font-semibold text-[#7b7599] sm:flex-row">
          <Link href={homeHref} className="hover:text-[#1f1b3a]">← Back to overview</Link>
          <p className="font-normal">© {new Date().getFullYear()} Kairos · calm time tracking</p>
        </div>
      </footer>
    </div>
  );
}
