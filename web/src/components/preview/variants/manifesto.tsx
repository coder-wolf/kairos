import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../../docs/screenshots/dashboard.png";
import goalsShot from "../../../../docs/screenshots/goals.png";
import timerShot from "../../../../docs/screenshots/timer.png";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Lock,
  Timer,
} from "lucide-react";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./shared";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const beliefs = [
  {
    n: "01",
    title: "Track first, organise second.",
    body: "A timer should never interrogate you before it starts. Press start, do the work, and file the hour when you come up for air.",
  },
  {
    n: "02",
    title: "The week is the real unit.",
    body: "Days lie. A drag-and-drop week calendar shows where your hours actually went — and lets you fix the story in seconds.",
  },
  {
    n: "03",
    title: "Calm beats gamified.",
    body: "No streak guilt, no confetti, no nagging dashboards. Just quiet numbers that help you keep promises to yourself.",
  },
];

const chapters = [
  {
    n: "I",
    kicker: "The timer",
    title: "One click. Zero ceremony.",
    body: "Start with or without a project, add notes later, pause when the doorbell rings. Every entry stays editable, so nothing is ever lost to a missed click.",
    image: timerShot,
    alt: "Kairos timer screen",
  },
  {
    n: "II",
    kicker: "The calendar",
    title: "Your week, written in blocks.",
    body: "Drag to create, drag to move, right-click to edit. Kairos turns a messy week into a clear, honest picture you can rearrange like paper.",
    image: calendarShot,
    alt: "Kairos week calendar",
  },
  {
    n: "III",
    kicker: "The goals",
    title: "Intentions that roll up.",
    body: "Set daily, weekly, or monthly targets on any project. Nested areas sum automatically, so you always know whether the work matched the plan.",
    image: goalsShot,
    alt: "Kairos goals screen",
  },
];

const faqs = [
  {
    q: "Is Kairos really free to start?",
    a: "Yes. Core time tracking, the week calendar, history, up to five active projects, and three active goals are free. Pro unlocks unlimited projects and goals, Pomodoro, and advanced analytics.",
  },
  {
    q: "Can I use it without installing anything?",
    a: "Absolutely. Kairos runs in any modern browser. Native macOS, Windows, and Android apps are there when you want a menu-bar timer, quick capture, or an offline-friendly companion.",
  },
  {
    q: "What happens if I forget to start the timer?",
    a: "Draw a block on the calendar or add a manual entry. Every session can be edited, moved, split, or deleted after the fact.",
  },
  {
    q: "Is my work data private?",
    a: "Your sessions, projects, and goals belong to your workspace. Kairos does not sell data, and you can export a copy whenever you like.",
  },
];

function Wordmark({ href }: { href: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Kairos home">
      <Image src="/brand/kairos-mark.png" alt="" width={28} height={28} className="h-7 w-7 rounded-md" priority />
      <span className="font-serif text-[22px] font-semibold tracking-[-0.04em] text-[#1b1813]">Kairos</span>
    </Link>
  );
}

export function ManifestoLanding({ signedIn }: { signedIn: boolean }) {
  const basePath = "/preview/manifesto";
  return (
    <div className="min-h-dvh bg-[#f5efe3] text-[#1b1813] antialiased selection:bg-[#d4462c] selection:text-[#f5efe3]">
      <header className="sticky top-0 z-50 border-b border-[#1b1813]/15 bg-[#f5efe3]/92 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-4 px-5 md:px-8">
          <Wordmark href={basePath} />
          <nav aria-label="Main" className="hidden items-center gap-7 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#1b1813]/60 md:flex">
            <Link href="#beliefs" className="transition-colors hover:text-[#1b1813]">Beliefs</Link>
            <Link href="#chapters" className="transition-colors hover:text-[#1b1813]">Product</Link>
            <Link href="#pricing" className="transition-colors hover:text-[#1b1813]">Pricing</Link>
            <Link href={`${basePath}/download`} className="transition-colors hover:text-[#1b1813]">Download</Link>
            <Link href="#faq" className="transition-colors hover:text-[#1b1813]">FAQ</Link>
          </nav>
          <div className="flex items-center gap-3">
            {signedIn ? (
              <Link href="/dashboard" className="inline-flex h-9 items-center gap-1.5 bg-[#1b1813] px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f5efe3] transition-colors hover:bg-[#d4462c]">
                Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden text-[12px] font-semibold uppercase tracking-[0.1em] text-[#1b1813]/60 hover:text-[#1b1813] sm:inline">
                  Log in
                </Link>
                <Link href="/signup" className="inline-flex h-9 items-center gap-1.5 bg-[#1b1813] px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f5efe3] transition-colors hover:bg-[#d4462c]">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        <section className="relative overflow-hidden border-b border-[#1b1813]/15">
          <div className="pointer-events-none absolute -right-40 top-0 h-[520px] w-[520px] rounded-full bg-[#d4462c]/12 blur-3xl" aria-hidden />
          <div className="relative mx-auto grid max-w-[1180px] gap-12 px-5 pb-16 pt-16 md:grid-cols-[1.1fr_0.9fr] md:items-center md:px-8 md:pb-24 md:pt-24">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d4462c]">
                A time tracker with a point of view
              </p>
              <h1 className="mt-6 font-serif text-[52px] leading-[0.94] tracking-[-0.045em] md:text-[76px]">
                Spend your hours
                <br />
                on purpose.
              </h1>
              <p className="mt-7 max-w-lg text-[16px] leading-[1.75] text-[#1b1813]/65">
                Kairos is a quiet place to track time, read your week, and steer back toward what matters.
                No busywork. No guilt. Just a clear record of where your life went.
              </p>
              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center justify-center gap-2 bg-[#1b1813] px-6 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#f5efe3] transition-colors hover:bg-[#d4462c]"
                >
                  Begin your record <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="#chapters" className="inline-flex h-12 items-center justify-center gap-2 border-b border-[#1b1813]/35 px-1 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#1b1813]/75 transition-colors hover:border-[#d4462c] hover:text-[#d4462c]">
                  Read the chapters
                </Link>
              </div>
              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.1em] text-[#1b1813]/45">
                <span className="inline-flex items-center gap-1.5"><Check className="h-3 w-3" aria-hidden /> Free forever plan</span>
                <span className="inline-flex items-center gap-1.5"><Lock className="h-3 w-3" aria-hidden /> Private by default</span>
              </p>
            </div>
            <figure className="relative">
              <div className="border border-[#1b1813]/20 bg-[#fffaf0] p-3 shadow-[10px_10px_0_#1b1813]">
                <div className="flex items-center justify-between border-b border-[#1b1813]/15 px-1 pb-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#1b1813]/45">
                  <span>Figure 01 — the timer</span>
                  <span>live · friday</span>
                </div>
                <Image src={dashboardShot} alt="Kairos dashboard with daily totals and recent sessions" className="mt-3 w-full border border-[#1b1813]/10" priority />
              </div>
              <figcaption className="mt-5 max-w-sm pl-1 font-serif text-[15px] italic leading-relaxed text-[#1b1813]/55">
                “You do not need more hours. You need to see the ones you have.”
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1180px] gap-8 border-b border-[#1b1813]/15 px-5 py-10 md:grid-cols-4 md:px-8">
          {[
            ["One click", "to start tracking"],
            ["7 days", "on one editable canvas"],
            ["4 platforms", "web, Mac, Windows, Android"],
            ["$0", "to begin today"],
          ].map(([big, small]) => (
            <div key={big} className="border-l border-[#1b1813]/20 pl-5">
              <p className="font-serif text-[32px] leading-none tracking-[-0.03em]">{big}</p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.12em] text-[#1b1813]/50">{small}</p>
            </div>
          ))}
        </section>

        <section id="beliefs" className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4462c]">The short manifesto</p>
              <h2 className="mt-4 font-serif text-[40px] leading-[1.02] tracking-[-0.04em] md:text-[52px]">
                Three beliefs,
                <br />
                <span className="italic text-[#d4462c]">carved in.</span>
              </h2>
            </div>
            <div className="divide-y divide-[#1b1813]/15 border-y border-[#1b1813]/15">
              {beliefs.map((item) => (
                <article key={item.n} className="grid gap-3 py-7 sm:grid-cols-[70px_1fr]">
                  <span className="font-mono text-[11px] font-semibold text-[#d4462c]">{item.n}</span>
                  <div>
                    <h3 className="font-serif text-[25px] leading-tight tracking-[-0.02em]">{item.title}</h3>
                    <p className="mt-2 max-w-xl text-[14px] leading-7 text-[#1b1813]/60">{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="chapters" className="border-y border-[#1b1813]/15 bg-[#efe7d8]">
          <div className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-28">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4462c]">The product in three chapters</p>
                <h2 className="mt-4 font-serif text-[42px] leading-[1.0] tracking-[-0.04em] md:text-[56px]">
                  Track. Shape. Reflect.
                </h2>
              </div>
              <p className="max-w-sm text-[14px] leading-7 text-[#1b1813]/55">
                Everything in Kairos serves one loop: capture the time effortlessly, shape the week honestly, then check it against your intent.
              </p>
            </div>
            <div className="mt-14 space-y-16">
              {chapters.map((chapter, index) => (
                <article key={chapter.n} className={`grid items-center gap-8 md:grid-cols-2 ${index % 2 ? "md:[&>figure]:order-first" : ""}`}>
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d4462c]">
                      Chapter {chapter.n} · {chapter.kicker}
                    </p>
                    <h3 className="mt-4 font-serif text-[36px] leading-[1.04] tracking-[-0.035em] md:text-[44px]">{chapter.title}</h3>
                    <p className="mt-4 max-w-lg text-[15px] leading-[1.75] text-[#1b1813]/62">{chapter.body}</p>
                    <ul className="mt-6 space-y-2.5 text-[13px] text-[#1b1813]/70">
                      {[
                        "No project required to start",
                        "Edit any entry later without friction",
                        "Works offline in the native apps",
                      ].map((line) => (
                        <li key={line} className="flex items-center gap-2.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#d4462c]" aria-hidden />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <figure className="border border-[#1b1813]/20 bg-[#f5efe3] p-2.5 shadow-[8px_8px_0_rgba(27,24,19,0.18)]">
                    <Image src={chapter.image} alt={chapter.alt} className="w-full border border-[#1b1813]/10" />
                    <figcaption className="flex justify-between px-1 pt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[#1b1813]/45">
                      <span>{chapter.kicker}</span>
                      <span>{chapter.n} / III</span>
                    </figcaption>
                  </figure>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-10 md:grid-cols-[220px_1fr]">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#1b1813]/20 text-[#d4462c]">
                <Timer className="h-5 w-5" aria-hidden />
              </div>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1b1813]/40">Field note · 04</p>
            </div>
            <blockquote className="border-l-2 border-[#d4462c] pl-7">
              <p className="font-serif text-[30px] leading-[1.25] tracking-[-0.02em] md:text-[38px]">
                “I stopped guessing where my week went. Kairos didn’t add pressure — it just made the truth easy to look at.”
              </p>
              <footer className="mt-5 text-[12px] uppercase tracking-[0.14em] text-[#1b1813]/45">
                Maya R. · Independent designer
              </footer>
            </blockquote>
          </div>
        </section>

        <section id="pricing" className="border-y border-[#1b1813]/15 bg-[#1b1813] text-[#f5efe3]">
          <div className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-24">
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f0a084]">Simple pricing</p>
              <h2 className="mt-4 font-serif text-[40px] leading-[1.02] tracking-[-0.04em] md:text-[54px]">
                Start free. Upgrade when it earns its keep.
              </h2>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <div className="border border-[#f5efe3]/20 p-8">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#f5efe3]/45">Free forever</p>
                <p className="mt-4 font-serif text-[48px] leading-none">$0</p>
                <ul className="mt-7 space-y-3 text-[13.5px] text-[#f5efe3]/70">
                  {["Unlimited time tracking", "Full week calendar & history", "Up to 5 active projects", "Up to 3 active goals", "Core analytics"].map((item) => (
                    <li key={item} className="flex gap-2.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0a084]" aria-hidden />{item}</li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-8 inline-flex h-11 w-full items-center justify-center bg-[#f5efe3] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#1b1813] transition-colors hover:bg-[#f0a084]">
                  Create free account
                </Link>
              </div>
              <div className="border border-[#f0a084] bg-[#f5efe3]/[0.04] p-8">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#f0a084]">Pro</p>
                  <span className="rounded-full border border-[#f0a084]/40 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-[#f0a084]">For deeper practice</span>
                </div>
                <p className="mt-4 font-serif text-[48px] leading-none">{monthlyPrice}</p>
                <p className="mt-2 text-[12px] text-[#f5efe3]/45">{yearlyPrice} billed yearly</p>
                <ul className="mt-7 space-y-3 text-[13.5px] text-[#f5efe3]/70">
                  {["Everything in Free", "Unlimited projects & goals", "Built-in Pomodoro cycles", "Advanced analytics & comparisons", "Native desktop and Android apps"].map((item) => (
                    <li key={item} className="flex gap-2.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f0a084]" aria-hidden />{item}</li>
                  ))}
                </ul>
                <Link href="/signup" className="mt-8 inline-flex h-11 w-full items-center justify-center bg-[#d4462c] text-[12px] font-semibold uppercase tracking-[0.12em] text-[#f5efe3] transition-colors hover:bg-[#e05a40]">
                  Try Pro
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-[1180px] px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-10 md:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4462c]">Questions</p>
              <h2 className="mt-4 font-serif text-[40px] leading-[1.02] tracking-[-0.04em]">Before you start the clock.</h2>
            </div>
            <div className="divide-y divide-[#1b1813]/15 border-y border-[#1b1813]/15">
              {faqs.map((faq) => (
                <details key={faq.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-[21px] tracking-[-0.01em]">
                    {faq.q}
                    <span className="text-[#d4462c] transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[#1b1813]/60">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-[#1b1813]/15 px-5 py-20 text-center md:px-8 md:py-28">
          <h2 className="mx-auto max-w-3xl font-serif text-[44px] leading-[0.98] tracking-[-0.045em] md:text-[66px]">
            The next hour is yours.
            <br />
            <span className="italic text-[#d4462c]">Give it a name.</span>
          </h2>
          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/signup" className="inline-flex h-12 items-center gap-2 bg-[#1b1813] px-7 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#f5efe3] transition-colors hover:bg-[#d4462c]">
              Start free <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <Link href="/login" className="inline-flex h-12 items-center border-b border-[#1b1813]/30 px-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#1b1813]/65 hover:border-[#1b1813] hover:text-[#1b1813]">
              Return to your record
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1b1813]/15 px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <Wordmark href={basePath} />
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.12em] text-[#1b1813]/45">
            <Link href="#beliefs" className="hover:text-[#1b1813]">Beliefs</Link>
            <Link href="#pricing" className="hover:text-[#1b1813]">Pricing</Link>
            <Link href={`${basePath}/download`} className="hover:text-[#1b1813]">Download</Link>
            <Link href="/terms" className="hover:text-[#1b1813]">Terms</Link>
            <Link href="/privacy" className="hover:text-[#1b1813]">Privacy</Link>
          </nav>
          <p className="text-[11px] text-[#1b1813]/35">© {new Date().getFullYear()} Kairos</p>
        </div>
      </footer>
    </div>
  );
}

export function ManifestoDownload({ signedIn, basePath = "/preview/manifesto" }: { signedIn: boolean; basePath?: string }) {
  const homeHref = basePath || "/";
  return (
    <div className="min-h-dvh bg-[#f5efe3] text-[#1b1813] antialiased">
      <header className="sticky top-0 z-50 border-b border-[#1b1813]/15 bg-[#f5efe3]/92 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-4 px-5 md:px-8">
          <Wordmark href={homeHref} />
          <nav className="hidden items-center gap-7 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#1b1813]/60 md:flex">
            <Link href={`${homeHref}#chapters`} className="hover:text-[#1b1813]">Product</Link>
            <Link href={`${homeHref}#pricing`} className="hover:text-[#1b1813]">Pricing</Link>
            <span className="text-[#1b1813]">Download</span>
          </nav>
          <div className="flex items-center gap-3">
            {signedIn ? (
              <Link href="/dashboard" className="inline-flex h-9 items-center gap-1.5 bg-[#1b1813] px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f5efe3] hover:bg-[#d4462c]">
                Dashboard <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ) : (
              <Link href="/signup" className="inline-flex h-9 items-center bg-[#1b1813] px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f5efe3] hover:bg-[#d4462c]">
                Start free
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1180px] px-5 py-16 md:px-8 md:py-24">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4462c]">Take it with you</p>
        <h1 className="mt-5 max-w-3xl font-serif text-[52px] leading-[0.95] tracking-[-0.045em] md:text-[78px]">
          Kairos, waiting on your desk.
        </h1>
        <p className="mt-6 max-w-2xl text-[16px] leading-[1.75] text-[#1b1813]/60">
          The same calm record on the web, your Mac menu bar, the Windows tray, and your Android pocket. Start on one, finish on another — including when the connection drops.
        </p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PLATFORM_DOWNLOADS.map((platform) => (
            <article key={platform.id} className="flex flex-col border border-[#1b1813]/20 bg-[#fffaf0] p-6 shadow-[6px_6px_0_rgba(27,24,19,0.14)]">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d4462c]">{platform.os}</p>
              <h2 className="mt-3 font-serif text-[30px] leading-none tracking-[-0.03em]">{platform.product}</h2>
              <p className="mt-3 text-[12.5px] leading-6 text-[#1b1813]/55">{platform.architecture}</p>
              <dl className="mt-6 space-y-2 border-t border-[#1b1813]/12 pt-4 text-[11.5px] text-[#1b1813]/55">
                <div className="flex justify-between gap-3"><dt>Version</dt><dd className="font-mono">{platform.version} · {platform.build}</dd></div>
                <div className="flex justify-between gap-3"><dt>Requires</dt><dd className="text-right">{platform.minOS}</dd></div>
                <div className="flex justify-between gap-3"><dt>Size</dt><dd className="font-mono">{platform.size}</dd></div>
                <div className="flex justify-between gap-3"><dt>SHA-256</dt><dd className="font-mono" title={platform.sha256}>{shortHash(platform.sha256)}</dd></div>
              </dl>
              <a href={platform.url} download className="mt-7 inline-flex h-11 items-center justify-center gap-2 bg-[#1b1813] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#f5efe3] hover:bg-[#d4462c]">
                <Download className="h-3.5 w-3.5" aria-hidden /> {platform.cta}
              </a>
            </article>
          ))}
        </div>
        <article className="mt-6 flex flex-col items-start justify-between gap-5 border border-dashed border-[#1b1813]/25 p-7 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d4462c]">No install</p>
            <h2 className="mt-2 font-serif text-[28px] tracking-[-0.025em]">{WEB_APP.product}</h2>
            <p className="mt-1 text-[13px] text-[#1b1813]/55">{WEB_APP.detail}</p>
          </div>
          <Link href="/signup" className="inline-flex h-11 items-center gap-2 border border-[#1b1813] px-5 text-[11px] font-semibold uppercase tracking-[0.12em] hover:bg-[#1b1813] hover:text-[#f5efe3]">
            {WEB_APP.cta} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </article>
        <div className="mt-16 grid gap-8 border-t border-[#1b1813]/15 pt-10 md:grid-cols-3">
          {[
            ["01", "Create an account", "The free plan is enough to start. No card required."],
            ["02", "Install or open web", "Pick any platform above. Sign in once and your workspace follows."],
            ["03", "Keep tracking offline", "Native apps keep the timer working without Wi-Fi and sync when you reconnect."],
          ].map(([n, title, body]) => (
            <div key={n}>
              <p className="font-mono text-[11px] font-semibold text-[#d4462c]">{n}</p>
              <h3 className="mt-2 font-serif text-[23px] tracking-[-0.02em]">{title}</h3>
              <p className="mt-2 text-[13.5px] leading-7 text-[#1b1813]/55">{body}</p>
            </div>
          ))}
        </div>
      </main>
      <footer className="border-t border-[#1b1813]/15 px-5 py-8 text-center text-[11px] uppercase tracking-[0.12em] text-[#1b1813]/40">
        <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-3 sm:flex-row">
          <Link href={homeHref} className="hover:text-[#1b1813]">← Back to the manifesto</Link>
          <p>© {new Date().getFullYear()} Kairos · time well spent</p>
        </div>
      </footer>
    </div>
  );
}
