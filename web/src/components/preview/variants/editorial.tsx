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
  Download,
  Flame,
  Globe,
  Laptop,
  Lock,
  Monitor,
  Plus,
  ShieldCheck,
  Smartphone,
  Target,
  Timer,
} from "lucide-react";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./shared";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const method = [
  {
    n: "01",
    icon: Timer,
    title: "One-click timers",
    body: "Start the clock first and assign the project later. Pause, resume, or switch projects mid-session without losing a second.",
  },
  {
    n: "02",
    icon: CalendarRange,
    title: "An editable week",
    body: "Draw a block to add time, drag it to move it, right-click to edit. Your week stays legible at a glance, and precise to the second.",
  },
  {
    n: "03",
    icon: Target,
    title: "Goals & habits",
    body: "Targets that roll up across nested projects, plus a monthly rhythm and gentle streaks for the habits that matter.",
  },
  {
    n: "04",
    icon: Flame,
    title: "Pomodoro, built in",
    body: "Focus and break cycles with presets, custom durations, and automatic history — right beside the normal timer.",
  },
  {
    n: "05",
    icon: BarChart3,
    title: "Honest analytics",
    body: "Compare periods, spot your strongest days, and see where the hours actually went, down to the minute.",
  },
  {
    n: "06",
    icon: ShieldCheck,
    title: "Calm & private",
    body: "Dark mode by default, no gamified noise, no ads, no screen recording. Your workspace stays yours.",
  },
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
    q: "Can I edit time entries after tracking them?",
    a: "Every entry can be edited, moved, or deleted. Drag blocks on the week calendar, right-click for actions, or open an entry to change its project, start time, duration, or notes.",
  },
  {
    q: "Is my data private?",
    a: "Your sessions, projects, and goals belong to your workspace. Kairos does not sell your data, and exports are available whenever you want a copy.",
  },
];

function EditorialHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#191611]/15 bg-[#f6f1e7]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/preview/editorial" className="flex items-center gap-2.5" aria-label="Kairos editorial preview">
          <Image src="/brand/kairos-mark.png" alt="" width={28} height={28} className="h-7 w-7 rounded-[7px]" priority />
          <span className="text-[17px] font-bold tracking-[-0.04em] text-[#191611]">kairos</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6f665b] md:flex">
          <Link href="#method" className="transition-colors hover:text-[#191611]">Method</Link>
          <Link href="#plates" className="transition-colors hover:text-[#191611]">Plates</Link>
          <Link href="#pricing" className="transition-colors hover:text-[#191611]">Pricing</Link>
          <Link href="/preview/editorial/download" className="transition-colors hover:text-[#191611]">Download</Link>
          <Link href="#faq" className="transition-colors hover:text-[#191611]">FAQ</Link>
        </nav>
        <div className="flex items-center gap-3">
          {signedIn ? (
            <Link href="/dashboard" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#191611] px-4 text-[12px] font-semibold text-[#f6f1e7] transition-colors hover:bg-[#332d25]">
              Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden text-[12px] font-semibold text-[#6f665b] transition-colors hover:text-[#191611] sm:inline">
                Log in
              </Link>
              <Link href="/signup" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#c94a2c] px-4 text-[12px] font-semibold text-[#fff8f2] transition-colors hover:bg-[#b33e23]">
                Start free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function EditorialFooter() {
  return (
    <footer className="border-t border-[#191611]/15 bg-[#f0eadc]">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-14 md:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/preview/editorial" className="flex items-center gap-2.5" aria-label="Kairos editorial landing">
              <Image src="/brand/kairos-mark.png" alt="" width={30} height={30} className="h-[30px] w-[30px] rounded-[7px]" />
              <span className="text-[17px] font-bold tracking-[-0.04em] text-[#191611]">kairos</span>
            </Link>
            <p className="mt-3 max-w-xs text-[12.5px] leading-6 text-[#6f665b]">
              A calm time tracker for people who care where their hours go. Built dark-first, made to stay out
              of the way.
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#8a7f72]">
              Web · macOS · Windows · Android
            </p>
          </div>
          <nav aria-label="Product">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a7f72]">Product</p>
            <ul className="mt-3 space-y-2 text-[12.5px] font-medium text-[#5f574e]">
              <li><Link href="#method" className="hover:text-[#191611]">Method</Link></li>
              <li><Link href="#pricing" className="hover:text-[#191611]">Pricing</Link></li>
              <li><Link href="/preview/editorial/download" className="hover:text-[#191611]">Downloads</Link></li>
              <li><Link href="#faq" className="hover:text-[#191611]">FAQ</Link></li>
            </ul>
          </nav>
          <nav aria-label="Account">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a7f72]">Account</p>
            <ul className="mt-3 space-y-2 text-[12.5px] font-medium text-[#5f574e]">
              <li><Link href="/login" className="hover:text-[#191611]">Log in</Link></li>
              <li><Link href="/signup" className="hover:text-[#191611]">Create account</Link></li>
              <li><Link href="/forgot-password" className="hover:text-[#191611]">Reset password</Link></li>
              <li><Link href="/billing" className="hover:text-[#191611]">Billing</Link></li>
            </ul>
          </nav>
          <nav aria-label="Elsewhere">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a7f72]">Elsewhere</p>
            <ul className="mt-3 space-y-2 text-[12.5px] font-medium text-[#5f574e]">
              <li><a href="https://github.com/coder-wolf/kairos" target="_blank" rel="noreferrer" className="hover:text-[#191611]">GitHub</a></li>
              <li><a href="https://www.producthunt.com/posts/kairos-21" target="_blank" rel="noreferrer" className="hover:text-[#191611]">Product Hunt</a></li>
              <li><a href="mailto:support@kairos-app.live" className="hover:text-[#191611]">Support</a></li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex justify-center overflow-hidden border-t border-[#191611]/15 pt-8">
          <span className="select-none font-serif text-[clamp(6rem,22vw,16rem)] leading-[0.7] tracking-[-0.06em] text-[#191611]/12">
            kairos
          </span>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#191611]/15 pt-6 text-[11px] text-[#8a7f72] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Kairos. Time well spent.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-semibold">
            <Link href="/terms" className="hover:text-[#191611]">Terms</Link>
            <Link href="/privacy" className="hover:text-[#191611]">Privacy</Link>
            <Link href="/refund" className="hover:text-[#191611]">Refund Policy</Link>
            <p className="font-normal">Free forever plan · Pro from {monthlyPrice}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Plate({
  src,
  alt,
  caption,
  className = "",
}: {
  src: React.ComponentProps<typeof Image>["src"];
  alt: string;
  caption: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <div className="rounded-[4px] border border-[#191611]/20 bg-[#fbf8f1] p-2.5 shadow-[0_30px_70px_-35px_rgba(50,38,22,0.55)]">
        <Image src={src} alt={alt} placeholder="blur" sizes="(min-width: 1024px) 620px, 100vw" className="h-auto w-full rounded-[2px]" />
      </div>
      <figcaption className="mt-3 flex items-center justify-between border-t border-[#191611]/15 pt-2 font-mono text-[9.5px] uppercase tracking-[0.15em] text-[#8a7f72]">
        <span>{caption}</span>
        <span>Kairos</span>
      </figcaption>
    </figure>
  );
}

export function EditorialLanding({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="min-h-dvh bg-[#f6f1e7] text-[#191611] antialiased">
      <EditorialHeader signedIn={signedIn} />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden" aria-labelledby="editorial-hero-heading">
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-32 h-[520px] w-[520px] rounded-full bg-[#f2c9b8]/50 blur-[120px]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-16 md:px-8 md:pb-24 md:pt-24 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
            <div>
              <p className="flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7f72]">
                <span className="h-px w-8 bg-[#c94a2c]" aria-hidden />
                For people who care where the hours go
              </p>
              <h1
                id="editorial-hero-heading"
                className="mt-6 font-serif text-[64px] leading-[0.88] tracking-[-0.045em] text-[#191611] sm:text-[82px] md:text-[104px]"
              >
                Time,
                <br />
                <span className="italic text-[#c94a2c]">well spent.</span>
              </h1>
              <p className="mt-7 max-w-xl text-[15.5px] leading-7 text-[#5f574e] md:text-[17px]">
                Kairos is a calm, deliberate time tracker: one-click timers, an editable week calendar,
                goals that roll up, and honest analytics. No gamified noise. No second job.
              </p>
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
                <Link
                  href="/signup"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#191611] px-6 text-[13.5px] font-semibold text-[#f6f1e7] transition-colors hover:bg-[#332d25] sm:w-auto"
                >
                  Start tracking free <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <Link
                  href="/preview/editorial/download"
                  className="inline-flex h-12 items-center gap-2 border-b border-[#191611]/30 px-1 text-[13.5px] font-semibold text-[#191611] transition-colors hover:border-[#c94a2c] hover:text-[#c94a2c]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden /> Download the apps
                </Link>
              </div>

              <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-[#191611]/20 pt-5">
                {[
                  { value: "1 click", label: "To start a timer" },
                  { value: "15 min", label: "Snap precision" },
                  { value: "$0", label: "First week, free" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="font-serif text-[28px] leading-none tracking-[-0.03em] text-[#191611]">{stat.value}</dt>
                    <dd className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.13em] text-[#8a7f72]">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div aria-hidden className="pointer-events-none absolute -inset-6 rounded-[8px] bg-[#eadfce] blur-sm" />
              <figure className="relative rotate-[1.2deg] rounded-[4px] border border-[#191611]/20 bg-[#fbf8f1] p-2.5 shadow-[0_35px_80px_-35px_rgba(50,38,22,0.55)]">
                <Image
                  src={dashboardShot}
                  alt="Kairos home dashboard showing projects, weekly time tracked, and habit streaks"
                  priority
                  placeholder="blur"
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="h-auto w-full rounded-[2px]"
                />
                <figcaption className="flex items-center justify-between border-t border-[#191611]/15 px-1 pt-2 font-mono text-[9px] uppercase tracking-[0.15em] text-[#8a7f72]">
                  <span>Plate I — The week at a glance</span>
                  <span>Fig. 01</span>
                </figcaption>
              </figure>

              <div className="absolute -bottom-8 -left-4 hidden w-[208px] -rotate-[2deg] rounded-[3px] border border-[#191611]/20 bg-[#fff9ef] p-4 shadow-[0_20px_50px_-25px_rgba(50,38,22,0.6)] sm:block">
                <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-[#8a7f72]">This week</p>
                <p className="mt-1 font-serif text-[38px] leading-none tracking-[-0.04em] text-[#191611]">17h 12m</p>
                <p className="mt-2 font-mono text-[10px] text-[#1a8a64]">+66% vs. last week</p>
                <div className="mt-3 flex h-8 items-end gap-1.5 border-t border-[#191611]/15 pt-2">
                  {[55, 72, 48, 88, 65, 34, 25].map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-t-[1px] bg-[#c94a2c]"
                      style={{ height: `${h}%`, opacity: i < 5 ? 0.9 : 0.3 }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Editorial band */}
        <section className="border-y border-[#191611]/15 bg-[#ede5d5]" aria-label="Principle">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-8">
            <p className="font-serif text-[20px] italic text-[#3a342c]">A quiet instrument for the hours you choose.</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a7f72]">
              Timer · Calendar · Goals · Habits · Pomodoro · Analytics
            </p>
          </div>
        </section>

        {/* Method */}
        <section id="method" className="scroll-mt-24 px-5 py-20 md:px-8 md:py-28" aria-labelledby="editorial-method-heading">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 border-b border-[#191611]/15 pb-10 md:grid-cols-[0.9fr_1.1fr] md:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c94a2c]">The method</p>
                <h2 id="editorial-method-heading" className="mt-3 font-serif text-[46px] leading-[0.95] tracking-[-0.035em] md:text-[62px]">
                  Everything you need, <span className="italic text-[#c94a2c]">nothing you don&apos;t.</span>
                </h2>
              </div>
              <p className="max-w-lg text-[14.5px] leading-7 text-[#5f574e] md:pb-1">
                Six deliberate pieces that stay out of your way until you need them. Built dark-first, made to
                feel like a quiet desk rather than a dashboard.
              </p>
            </div>

            <div className="grid gap-x-10 gap-y-10 pt-10 sm:grid-cols-2 lg:grid-cols-3">
              {method.map((item) => {
                const Icon = item.icon;
                return (
                  <article key={item.n} className="border-t border-[#191611]/20 pt-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#c94a2c]">{item.n}</span>
                      <Icon className="h-4 w-4 text-[#8a7f72]" aria-hidden />
                    </div>
                    <h3 className="mt-5 text-[17px] font-bold tracking-[-0.025em] text-[#191611]">{item.title}</h3>
                    <p className="mt-2 text-[13px] leading-6 text-[#6f665b]">{item.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Plates */}
        <section id="plates" className="scroll-mt-24 border-y border-[#191611]/15 bg-[#f1ebdf] px-5 py-20 md:px-8 md:py-28" aria-labelledby="editorial-plates-heading">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c94a2c]">Plates</p>
              <h2 id="editorial-plates-heading" className="mt-3 font-serif text-[44px] leading-[0.95] tracking-[-0.035em] md:text-[58px]">
                The week, <span className="italic text-[#c94a2c]">made malleable.</span>
              </h2>
            </div>

            <div className="mt-14 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <Plate
                src={calendarShot}
                alt="Kairos week calendar with color-coded time blocks across Monday to Sunday"
                caption="Plate II — Calendar"
              />
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a7f72]">Calendar</p>
                <h3 className="mt-3 font-serif text-[38px] leading-[0.98] tracking-[-0.03em] md:text-[46px]">
                  Fix your week <span className="italic text-[#c94a2c]">in seconds.</span>
                </h3>
                <p className="mt-4 text-[14.5px] leading-7 text-[#5f574e]">
                  Drag empty space to create an entry. Drag a block to move it. Right-click for edit, delete,
                  or add time. Your whole week stays readable at a glance, with second-level detail when you
                  need it.
                </p>
                <ul className="mt-6 space-y-3 border-t border-[#191611]/15 pt-5">
                  {[
                    "Drag to create and drag to move time blocks",
                    "Right-click menus for quick edits and deletes",
                    "Day totals, session counts, and a live now line",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13px] text-[#5f574e]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#c94a2c]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#c94a2c] transition-colors hover:text-[#191611]">
                  Start your first week <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>

            <div className="mt-20 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <div className="order-2 lg:order-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a7f72]">Goals &amp; habits</p>
                <h3 className="mt-3 font-serif text-[38px] leading-[0.98] tracking-[-0.03em] md:text-[46px]">
                  Intent, measured <span className="italic text-[#c94a2c]">honestly.</span>
                </h3>
                <p className="mt-4 text-[14.5px] leading-7 text-[#5f574e]">
                  Set daily, weekly, or monthly targets across several projects. Habits show a monthly rhythm
                  and gentle streaks; goals roll up automatically and tell you whether the week matched your
                  intent.
                </p>
                <ul className="mt-6 space-y-3 border-t border-[#191611]/15 pt-5">
                  {[
                    "Targets across nested projects roll up automatically",
                    "Monthly rhythm and streaks for habits",
                    "Daily, weekly, or monthly pace at a glance",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[13px] text-[#5f574e]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1a8a64]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#c94a2c] transition-colors hover:text-[#191611]">
                  Set your first goal <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
              <Plate
                src={goalsShot}
                alt="Kairos goals and habits page with monthly rhythm, streaks, and progress"
                caption="Plate III — Goals & habits"
                className="order-1 lg:order-2"
              />
            </div>
          </div>
        </section>

        {/* Manifesto band */}
        <section className="relative overflow-hidden bg-[#191611] px-5 py-20 text-[#f6f1e7] md:px-8 md:py-28" aria-labelledby="editorial-manifesto-heading">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#c94a2c]/20 blur-[100px]" />
          <div className="relative mx-auto max-w-4xl text-center">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d9866f]">The idea</p>
            <h2 id="editorial-manifesto-heading" className="mt-5 font-serif text-[36px] leading-[1.05] tracking-[-0.03em] md:text-[56px]">
              “We all have the same 24 hours. Time tracking should feel like{" "}
              <span className="italic text-[#f2a98f]">a quiet desk, not a spreadsheet with a stopwatch.</span>”
            </h2>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-[#b5a898]">
              — The Kairos idea · Time well spent
            </p>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-24 px-5 py-20 md:px-8 md:py-28" aria-labelledby="editorial-pricing-heading">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c94a2c]">Pricing</p>
              <h2 id="editorial-pricing-heading" className="mt-3 font-serif text-[44px] leading-[0.95] tracking-[-0.035em] md:text-[58px]">
                Free to start. <span className="italic text-[#c94a2c]">Pro when you grow.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-[#5f574e]">
                No trial countdown, no credit card to start. Upgrade only when unlimited projects or focus
                blocks start to matter.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
              <div className="flex flex-col rounded-[4px] border border-[#191611]/20 bg-[#fbf8f1] p-7">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8a7f72]">Free</p>
                <p className="mt-4 font-serif text-[52px] leading-none tracking-[-0.04em]">$0</p>
                <p className="mt-2 text-[12.5px] text-[#6f665b]">Forever. No card, no expiry.</p>
                <Link href="/signup" className="mt-6 inline-flex h-11 items-center justify-center rounded-full border border-[#191611]/25 text-[13px] font-semibold text-[#191611] transition-colors hover:bg-[#191611] hover:text-[#f6f1e7]">
                  Start free
                </Link>
                <ul className="mt-7 space-y-3 border-t border-[#191611]/15 pt-6 text-[13px] text-[#5f574e]">
                  {[
                    "Unlimited time tracking",
                    "Full week calendar and history",
                    "Up to 5 active projects",
                    "Up to 3 active goals",
                    "Core analytics",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#c94a2c]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative flex flex-col rounded-[4px] border border-[#191611] bg-[#191611] p-7 text-[#f6f1e7] shadow-[0_30px_70px_-35px_rgba(25,22,17,0.65)]">
                <span className="absolute right-6 top-6 rounded-full bg-[#c94a2c] px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-[#fff8f2]">
                  Most popular
                </span>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d9866f]">Kairos Pro</p>
                <p className="mt-4 font-serif text-[52px] leading-none tracking-[-0.04em]">{monthlyPrice}</p>
                <p className="mt-2 text-[12.5px] text-[#c9bdaf]">
                  or {yearlyPrice} billed yearly — cancel anytime.
                </p>
                <Link href="/signup" className="mt-6 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#c94a2c] text-[13px] font-semibold text-[#fff8f2] transition-colors hover:bg-[#b33e23]">
                  Start free, upgrade later <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <ul className="mt-7 space-y-3 border-t border-white/15 pt-6 text-[13px] text-[#d7cdbf]">
                  {[
                    "Everything in Free",
                    "Unlimited projects and goals",
                    "Pomodoro focus and break cycles",
                    "Advanced analytics and comparisons",
                    "All future Pro features",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#f2a98f]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 border-t border-[#191611]/15 bg-[#f1ebdf] px-5 py-20 md:px-8 md:py-28" aria-labelledby="editorial-faq-heading">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c94a2c]">FAQ</p>
              <h2 id="editorial-faq-heading" className="mt-3 font-serif text-[42px] leading-[0.95] tracking-[-0.035em] md:text-[54px]">
                Questions, <span className="italic text-[#c94a2c]">answered.</span>
              </h2>
            </div>
            <div className="mt-10 divide-y divide-[#191611]/15 border-y border-[#191611]/15">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-[#191611]">{faq.q}</h3>
                    <Plus className="h-4 w-4 shrink-0 text-[#8a7f72] transition-transform duration-200 group-open:rotate-45" aria-hidden />
                  </summary>
                  <p className="mt-3 max-w-2xl pr-8 text-[13.5px] leading-7 text-[#6f665b]">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-20 md:px-8 md:py-28" aria-labelledby="editorial-cta-heading">
          <div className="mx-auto max-w-4xl rounded-[6px] border border-[#191611]/20 bg-[#fbf8f1] px-6 py-14 text-center md:px-14 md:py-20">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c94a2c]">Begin</p>
            <h2 id="editorial-cta-heading" className="mx-auto mt-4 max-w-2xl font-serif text-[44px] leading-[0.95] tracking-[-0.035em] md:text-[62px]">
              Your week is already <span className="italic text-[#c94a2c]">happening.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[14.5px] leading-7 text-[#5f574e]">
              Start a timer in the next thirty seconds and see what your week actually looks like.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#c94a2c] px-6 text-[13.5px] font-semibold text-[#fff8f2] transition-colors hover:bg-[#b33e23]">
                Create your free workspace <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/login" className="inline-flex h-12 items-center justify-center border-b border-[#191611]/30 px-2 text-[13.5px] font-semibold text-[#191611] transition-colors hover:border-[#c94a2c] hover:text-[#c94a2c]">
                Log in
              </Link>
            </div>
            <p className="mt-5 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#8a7f72]">
              <Lock className="h-3 w-3" aria-hidden /> Private by default · No credit card · Cancel anytime
            </p>
          </div>
        </section>
      </main>

      <EditorialFooter />
    </div>
  );
}

export function EditorialDownload({ signedIn }: { signedIn: boolean }) {
  return (
    <div className="min-h-dvh bg-[#f6f1e7] text-[#191611] antialiased">
      <EditorialHeader signedIn={signedIn} />

      <main>
        <section className="relative overflow-hidden border-b border-[#191611]/15 px-5 py-16 md:px-8 md:py-24" aria-labelledby="editorial-download-heading">
          <div aria-hidden className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-[#f2c9b8]/50 blur-[110px]" />
          <div className="relative mx-auto grid max-w-6xl items-end gap-10 md:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a7f72]">
                <span className="h-px w-8 bg-[#c94a2c]" aria-hidden /> Download Kairos
              </p>
              <h1 id="editorial-download-heading" className="mt-5 font-serif text-[62px] leading-[0.88] tracking-[-0.045em] sm:text-[80px] md:text-[104px]">
                Take Kairos
                <br />
                <span className="italic text-[#c94a2c]">with you.</span>
              </h1>
            </div>
            <p className="max-w-md text-[14.5px] leading-7 text-[#5f574e] md:pb-2">
              The same calm workspace on your Mac menu bar, Windows tray, Android phone, or any browser tab.
              Download once, sign in, and everything stays in sync. Free with your Kairos account.
            </p>
          </div>
        </section>

        <section className="px-5 py-16 md:px-8 md:py-24" aria-labelledby="editorial-platforms-heading">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-end justify-between gap-4 border-b border-[#191611]/20 pb-4">
              <h2 id="editorial-platforms-heading" className="font-serif text-[30px] tracking-[-0.03em] md:text-[38px]">
                The editions
              </h2>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#8a7f72]">
                Signed builds · SHA-256 listed
              </span>
            </div>

            <div className="divide-y divide-[#191611]/15">
              {PLATFORM_DOWNLOADS.map((platform, index) => {
                const Icon = index === 0 ? Laptop : index === 1 ? Monitor : Smartphone;
                return (
                  <div key={platform.id} className="grid items-center gap-5 py-8 md:grid-cols-[1.1fr_1fr_auto]">
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#191611]/20 bg-[#fbf8f1] text-[#c94a2c]">
                        <Icon className="h-[18px] w-[18px]" aria-hidden />
                      </span>
                      <div>
                        <h3 className="font-serif text-[32px] leading-none tracking-[-0.03em] md:text-[38px]">
                          {platform.os}
                        </h3>
                        <p className="mt-2 text-[12px] text-[#6f665b]">
                          {platform.product} · v{platform.version} (build {platform.build})
                        </p>
                      </div>
                    </div>
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-[11.5px] sm:grid-cols-3">
                      <div>
                        <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8a7f72]">Size</dt>
                        <dd className="mt-0.5 font-medium text-[#3a342c]">{platform.size}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8a7f72]">Requires</dt>
                        <dd className="mt-0.5 font-medium text-[#3a342c]">{platform.minOS}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8a7f72]">Architecture</dt>
                        <dd className="mt-0.5 font-medium text-[#3a342c]">{platform.architecture}</dd>
                      </div>
                      <div className="col-span-2 sm:col-span-3">
                        <dt className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#8a7f72]">SHA-256</dt>
                        <dd className="mt-0.5 truncate font-mono text-[10px] text-[#8a7f72]" title={platform.sha256}>
                          {shortHash(platform.sha256)}
                        </dd>
                      </div>
                    </dl>
                    <a
                      href={platform.url}
                      download
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#191611] px-5 text-[12.5px] font-semibold text-[#f6f1e7] transition-colors hover:bg-[#c94a2c]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden /> {platform.cta}
                    </a>
                  </div>
                );
              })}

              <div className="grid items-center gap-5 py-8 md:grid-cols-[1.1fr_1fr_auto]">
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#191611]/20 bg-[#fbf8f1] text-[#c94a2c]">
                    <Globe className="h-[18px] w-[18px]" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-serif text-[32px] leading-none tracking-[-0.03em] md:text-[38px]">Web</h3>
                    <p className="mt-2 text-[12px] text-[#6f665b]">{WEB_APP.product} · {WEB_APP.detail}</p>
                  </div>
                </div>
                <p className="text-[12px] leading-6 text-[#6f665b]">
                  Nothing to install. Works in any modern browser on desktop, tablet, and phone.
                </p>
                <Link href={WEB_APP.url} className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#191611]/25 px-5 text-[12.5px] font-semibold text-[#191611] transition-colors hover:bg-[#191611] hover:text-[#f6f1e7]">
                  {WEB_APP.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#191611]/15 bg-[#f1ebdf] px-5 py-16 md:px-8 md:py-24">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-2xl font-serif text-[38px] leading-[0.98] tracking-[-0.03em] md:text-[48px]">
              The same calm workspace, <span className="italic text-[#c94a2c]">on every screen.</span>
            </h2>
            <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { n: "01", icon: Timer, title: "Menu bar & tray timer", body: "Start, pause, and switch projects without opening another window." },
                { n: "02", icon: Flame, title: "Pomodoro cycles", body: "Focus and break blocks with automatic history and presets." },
                { n: "03", icon: CalendarRange, title: "Editable calendar", body: "A multi-day view that grows with the window and syncs everywhere." },
                { n: "04", icon: Target, title: "Goals & habits", body: "Keep streaks and targets in view on desktop and mobile." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.n} className="border-t border-[#191611]/20 pt-5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold text-[#c94a2c]">{item.n}</span>
                      <Icon className="h-4 w-4 text-[#8a7f72]" aria-hidden />
                    </div>
                    <h3 className="mt-4 text-[15px] font-bold tracking-[-0.02em]">{item.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-6 text-[#6f665b]">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-5 py-16 md:px-8 md:py-24">
          <div className="mx-auto max-w-4xl rounded-[6px] border border-[#191611]/20 bg-[#fbf8f1] px-6 py-14 text-center md:px-14 md:py-16">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-[#191611]/20 text-[#c94a2c]">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-serif text-[40px] leading-[0.95] tracking-[-0.035em] md:text-[52px]">
              Private by default. <span className="italic text-[#c94a2c]">Fast everywhere.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14px] leading-7 text-[#5f574e]">
              No ads, no screen recording, no keystroke tracking. Just the timer you started, synced to the
              places you work.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/signup" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#c94a2c] px-6 text-[13.5px] font-semibold text-[#fff8f2] transition-colors hover:bg-[#b33e23]">
                Create your free workspace <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/preview/editorial/download" className="inline-flex h-12 items-center justify-center border-b border-[#191611]/30 px-2 text-[13.5px] font-semibold text-[#191611] transition-colors hover:border-[#c94a2c] hover:text-[#c94a2c]">
                Back to top
              </Link>
            </div>
          </div>
        </section>
      </main>

      <EditorialFooter />
    </div>
  );
}
