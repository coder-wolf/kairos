import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../../docs/screenshots/dashboard.png";
import goalsShot from "../../../../docs/screenshots/goals.png";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Globe,
  Sparkles,
  Star,
  Timer,
  Zap,
} from "lucide-react";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "./shared";

const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const perks = [
  {
    bg: "bg-[#ff8a3d]",
    icon: Timer,
    title: "Tap to track",
    body: "Start the clock with zero setup. Pick a project whenever — or never. It all stays editable.",
    tag: "1 tap",
  },
  {
    bg: "bg-[#7fe3ff]",
    icon: Sparkles,
    title: "Week you can drag",
    body: "Grab a block, stretch it, toss it to another day. Fixing your week is genuinely kind of fun.",
    tag: "drag + drop",
  },
  {
    bg: "bg-[#ff8fc7]",
    icon: Zap,
    title: "Goals with rollups",
    body: "Set targets on projects or whole areas. Kairos adds up the nested pieces for you automatically.",
    tag: "auto-math",
  },
  {
    bg: "bg-[#9df28a]",
    icon: Star,
    title: "Pomodoro on Pro",
    body: "Focus and break loops with custom timers, presets, and every block saved to your history.",
    tag: "focus mode",
  },
];

function PlayMark({ href, small = false }: { href: string; small?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2" aria-label="Kairos home">
      <span className={`grid place-items-center rounded-xl border-[3px] border-[#171717] bg-[#2f5bff] shadow-[3px_3px_0_#171717] ${small ? "h-8 w-8" : "h-9 w-9"}`}>
        <Image src="/brand/kairos-mark.png" alt="" width={22} height={22} className="h-[22px] w-[22px] rounded-md" priority />
      </span>
      <span className={`font-black lowercase tracking-[-0.06em] text-[#171717] ${small ? "text-[20px]" : "text-[23px]"}`}>kairos</span>
    </Link>
  );
}

export function PlaygroundLanding({ signedIn }: { signedIn: boolean }) {
  const basePath = "/preview/playground";
  return (
    <div className="min-h-dvh bg-[#fff7d6] text-[#171717] antialiased selection:bg-[#2f5bff] selection:text-white">
      <div className="border-b-[3px] border-[#171717] bg-[#2f5bff] py-2 text-center text-[11px] font-black uppercase tracking-[0.12em] text-white">
        <span className="mx-3">Free forever plan</span>★<span className="mx-3">Mac · Windows · Android · Web</span>★
        <span className="mx-3">Works offline in native apps</span>★<span className="mx-3">No credit card</span>
      </div>

      <header className="sticky top-0 z-50 border-b-[3px] border-[#171717] bg-[#fff7d6]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-5 md:px-8">
          <PlayMark href={basePath} />
          <nav aria-label="Main" className="hidden items-center gap-2 lg:flex">
            {[
              ["Features", "#perks"],
              ["Preview", "#preview"],
              ["Pricing", "#pricing"],
              ["FAQ", "#faq"],
            ].map(([label, href]) => (
              <Link key={label} href={href} className="rounded-full border-2 border-transparent px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.04em] transition-all hover:border-[#171717] hover:bg-white">
                {label}
              </Link>
            ))}
            <Link href={`${basePath}/download`} className="rounded-full border-2 border-[#171717] bg-[#7fe3ff] px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.04em] shadow-[3px_3px_0_#171717] transition-transform hover:-translate-y-0.5">
              Download
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            {signedIn ? (
              <Link href="/dashboard" className="inline-flex h-10 items-center gap-1.5 rounded-full border-[3px] border-[#171717] bg-[#33d17a] px-5 text-[12px] font-black uppercase tracking-[0.06em] shadow-[3px_3px_0_#171717] transition-transform hover:-translate-y-0.5">
                Dashboard <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden rounded-full px-3 py-2 text-[12px] font-extrabold uppercase tracking-[0.06em] sm:inline">Log in</Link>
                <Link href="/signup" className="inline-flex h-10 items-center gap-1.5 rounded-full border-[3px] border-[#171717] bg-[#ff8a3d] px-5 text-[12px] font-black uppercase tracking-[0.06em] shadow-[3px_3px_0_#171717] transition-transform hover:-translate-y-0.5">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main">
        <section className="relative overflow-hidden border-b-[3px] border-[#171717]">
          <div className="pointer-events-none absolute left-[6%] top-10 h-16 w-16 rotate-12 rounded-2xl border-[3px] border-[#171717] bg-[#ff8fc7] shadow-[4px_4px_0_#171717]" aria-hidden />
          <div className="pointer-events-none absolute right-[8%] top-24 hidden h-12 w-12 -rotate-12 rounded-full border-[3px] border-[#171717] bg-[#9df28a] shadow-[4px_4px_0_#171717] md:block" aria-hidden />
          <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 py-16 md:grid-cols-2 md:px-8 md:py-24">
            <div>
              <span className="inline-flex -rotate-2 items-center gap-2 rounded-full border-[3px] border-[#171717] bg-white px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.08em] shadow-[3px_3px_0_#171717]">
                <Star className="h-3.5 w-3.5 fill-[#ff8a3d] text-[#ff8a3d]" aria-hidden /> Time tracking that doesn’t suck
              </span>
              <h1 className="mt-7 text-[50px] font-black leading-[0.9] tracking-[-0.06em] sm:text-[64px] md:text-[76px]">
                Track time.
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10">Feel good</span>
                  <span className="absolute inset-x-[-6px] bottom-1 z-0 h-[42%] -rotate-1 bg-[#ff8a3d]" aria-hidden />
                </span>
                <br />
                about it.
              </h1>
              <p className="mt-6 max-w-lg text-[16px] font-medium leading-7 text-[#171717]/75">
                Kairos is the friendly time tracker with one-tap timers, a drag-and-drop week board, goals that add
                themselves up, and apps that keep working when the Wi-Fi doesn’t.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link href="/signup" className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl border-[3px] border-[#171717] bg-[#2f5bff] px-7 py-3.5 text-[14px] font-black uppercase tracking-[0.05em] text-white shadow-[5px_5px_0_#171717] transition-transform hover:-translate-y-1">
                  Start tracking free <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href={`${basePath}/download`} className="inline-flex items-center justify-center gap-2 rounded-2xl border-[3px] border-[#171717] bg-white px-7 py-3.5 text-[14px] font-black uppercase tracking-[0.05em] shadow-[5px_5px_0_#171717] transition-transform hover:-translate-y-1">
                  <Download className="h-4 w-4" aria-hidden /> Get the apps
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12px] font-bold text-[#171717]/65">
                <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-[#171717]" aria-hidden /> Free forever</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-[#171717]" aria-hidden /> No card needed</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-[#171717]" aria-hidden /> Private by default</span>
              </div>
            </div>

            <div id="preview" className="relative">
              <div className="absolute -right-4 -top-5 z-20 rotate-6 rounded-xl border-[3px] border-[#171717] bg-[#ff8a3d] px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.06em] shadow-[3px_3px_0_#171717]">
                Live timer!
              </div>
              <div className="rotate-1 rounded-[28px] border-[3px] border-[#171717] bg-white p-3 shadow-[10px_10px_0_#171717]">
                <div className="flex items-center justify-between border-b-2 border-dashed border-[#171717]/25 px-1 pb-2.5">
                  <div className="flex gap-1.5" aria-hidden>
                    <span className="h-3 w-3 rounded-full border-2 border-[#171717] bg-[#ff8fc7]" />
                    <span className="h-3 w-3 rounded-full border-2 border-[#171717] bg-[#fff7d6]" />
                    <span className="h-3 w-3 rounded-full border-2 border-[#171717] bg-[#9df28a]" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.12em] text-[#171717]/45">kairos app</span>
                  <span className="w-8" aria-hidden />
                </div>
                <Image src={dashboardShot} alt="Kairos dashboard" className="mt-3 w-full rounded-2xl border-2 border-[#171717]" priority />
              </div>
              <div className="absolute -bottom-6 -left-5 hidden -rotate-3 items-center gap-2 rounded-2xl border-[3px] border-[#171717] bg-[#9df28a] px-4 py-2.5 shadow-[4px_4px_0_#171717] sm:flex">
                <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#171717] bg-white"><Timer className="h-3.5 w-3.5" aria-hidden /></span>
                <span className="text-[11px] font-black uppercase tracking-[0.04em]">Synced everywhere</span>
              </div>
            </div>
          </div>
        </section>

        <section className="overflow-hidden border-b-[3px] border-[#171717] bg-[#171717] py-3 text-[#fff7d6]">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-1 text-[12px] font-black uppercase tracking-[0.14em]">
            <span className="text-[#ff8a3d]">One-tap timers</span>✦
            <span className="text-[#7fe3ff]">Drag week calendar</span>✦
            <span className="text-[#ff8fc7]">Roll-up goals</span>✦
            <span className="text-[#9df28a]">Pomodoro</span>✦
            <span className="text-[#ff8a3d]">Offline apps</span>✦
            <span className="text-[#7fe3ff]">Free to start</span>✦
          </div>
        </section>

        <section id="perks" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="inline-block -rotate-1 rounded-lg border-2 border-[#171717] bg-[#ff8fc7] px-3 py-1 text-[11px] font-black uppercase tracking-[0.1em] shadow-[2px_2px_0_#171717]">Good stuff</span>
              <h2 className="mt-4 max-w-2xl text-[40px] font-black leading-[0.95] tracking-[-0.05em] md:text-[54px]">
                Everything you need. Nothing that nags.
              </h2>
            </div>
            <p className="max-w-sm text-[14.5px] font-medium leading-7 text-[#171717]/65">
              Built for freelancers, students, side-project people, and teams who would rather look at their week
              than at a dashboard full of guilt.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {perks.map((perk, index) => (
              <article key={perk.title} className={`relative rounded-[26px] border-[3px] border-[#171717] p-7 shadow-[6px_6px_0_#171717] ${perk.bg} ${index % 2 ? "sm:translate-y-4" : ""}`}>
                <span className="absolute right-5 top-5 -rotate-3 rounded-full border-2 border-[#171717] bg-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.06em]">
                  {perk.tag}
                </span>
                <span className="grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-[#171717] bg-white shadow-[3px_3px_0_#171717]">
                  <perk.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-6 text-[26px] font-black tracking-[-0.04em]">{perk.title}</h3>
                <p className="mt-2 max-w-md text-[14px] font-medium leading-7 text-[#171717]/75">{perk.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y-[3px] border-[#171717] bg-[#2f5bff] py-20 text-white md:py-28">
          <div className="mx-auto max-w-[1240px] px-5 md:px-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-block rotate-1 rounded-lg border-2 border-white bg-[#ff8a3d] px-3 py-1 text-[11px] font-black uppercase tracking-[0.1em] text-[#171717]">Peek inside</span>
                <h2 className="mt-4 max-w-2xl text-[40px] font-black leading-[0.95] tracking-[-0.05em] md:text-[54px]">
                  A week that finally makes sense.
                </h2>
              </div>
              <Link href={`${basePath}/download`} className="inline-flex w-fit items-center gap-2 rounded-2xl border-[3px] border-[#171717] bg-[#fff7d6] px-5 py-3 text-[12px] font-black uppercase tracking-[0.06em] text-[#171717] shadow-[4px_4px_0_#171717] transition-transform hover:-translate-y-0.5">
                Take it offline <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <figure className="rotate-[-0.8deg] rounded-[26px] border-[3px] border-[#171717] bg-[#fff7d6] p-3 shadow-[8px_8px_0_#171717]">
                <Image src={calendarShot} alt="Kairos calendar" className="w-full rounded-2xl border-2 border-[#171717]" />
                <figcaption className="flex items-center justify-between px-2 pb-1 pt-3 text-[12px] font-black uppercase tracking-[0.04em] text-[#171717]">
                  <span>The week board</span>
                  <span className="rounded-full border-2 border-[#171717] bg-[#9df28a] px-2.5 py-0.5 text-[10px]">Drag anything</span>
                </figcaption>
              </figure>
              <div className="grid gap-6">
                <figure className="rotate-[0.8deg] rounded-[26px] border-[3px] border-[#171717] bg-[#fff7d6] p-3 shadow-[8px_8px_0_#171717]">
                  <Image src={goalsShot} alt="Kairos goals" className="w-full rounded-2xl border-2 border-[#171717]" />
                  <figcaption className="px-2 pb-1 pt-3 text-[12px] font-black uppercase tracking-[0.04em] text-[#171717]">Goals that do the math</figcaption>
                </figure>
                <div className="rounded-[26px] border-[3px] border-[#171717] bg-[#ff8fc7] p-6 text-[#171717] shadow-[8px_8px_0_#171717]">
                  <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.08em]">
                    <Globe className="h-3.5 w-3.5" aria-hidden /> Offline mode
                  </span>
                  <h3 className="mt-4 text-[28px] font-black leading-[1.0] tracking-[-0.04em]">
                    No Wi-Fi? No problem. The clock keeps going.
                  </h3>
                  <p className="mt-3 text-[13.5px] font-medium leading-6 text-[#171717]/75">
                    Start, pause, switch projects, add notes, and stop timers offline on macOS, Windows, and Android.
                    When you reconnect, Kairos syncs everything and resolves conflicts on screen.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-28">
          <div className="text-center">
            <span className="inline-block -rotate-2 rounded-lg border-2 border-[#171717] bg-[#9df28a] px-3 py-1 text-[11px] font-black uppercase tracking-[0.1em] shadow-[2px_2px_0_#171717]">Pricing, plainly</span>
            <h2 className="mx-auto mt-5 max-w-2xl text-[40px] font-black leading-[0.95] tracking-[-0.05em] md:text-[54px]">
              Free to start. Six bucks to go all in.
            </h2>
          </div>
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
            <div className="rounded-[28px] border-[3px] border-[#171717] bg-white p-8 shadow-[7px_7px_0_#171717]">
              <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#171717]/50">Free forever</p>
              <p className="mt-4 text-[54px] font-black leading-none tracking-[-0.06em]">$0</p>
              <p className="mt-2 text-[13px] font-medium text-[#171717]/55">Plenty to start tracking today</p>
              <ul className="mt-7 space-y-3 text-[14px] font-semibold text-[#171717]/80">
                {["Unlimited tracking", "Week calendar + history", "5 active projects", "3 active goals", "Core analytics"].map((item) => (
                  <li key={item} className="flex items-center gap-2.5"><span className="grid h-5 w-5 place-items-center rounded-full border-2 border-[#171717] bg-[#9df28a]"><Check className="h-3 w-3" aria-hidden /></span>{item}</li>
                ))}
              </ul>
              <Link href="/signup" className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-2xl border-[3px] border-[#171717] bg-[#fff7d6] text-[12px] font-black uppercase tracking-[0.08em] shadow-[4px_4px_0_#171717] transition-transform hover:-translate-y-0.5">
                Start free
              </Link>
            </div>
            <div className="relative rounded-[28px] border-[3px] border-[#171717] bg-[#ff8a3d] p-8 shadow-[7px_7px_0_#171717]">
              <span className="absolute -right-3 -top-4 rotate-6 rounded-full border-[3px] border-[#171717] bg-[#2f5bff] px-3 py-1 text-[10px] font-black uppercase tracking-[0.06em] text-white shadow-[2px_2px_0_#171717]">
                Best value
              </span>
              <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#171717]/60">Pro</p>
              <p className="mt-4 text-[54px] font-black leading-none tracking-[-0.06em]">{monthlyPrice}</p>
              <p className="mt-2 text-[13px] font-semibold text-[#171717]/65">{yearlyPrice} billed yearly</p>
              <ul className="mt-7 space-y-3 text-[14px] font-semibold text-[#171717]/85">
                {["Everything in Free", "Unlimited projects & goals", "Pomodoro focus cycles", "Advanced analytics", "Desktop & Android apps"].map((item) => (
                  <li key={item} className="flex items-center gap-2.5"><span className="grid h-5 w-5 place-items-center rounded-full border-2 border-[#171717] bg-white"><Check className="h-3 w-3" aria-hidden /></span>{item}</li>
                ))}
              </ul>
              <Link href="/signup" className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-2xl border-[3px] border-[#171717] bg-[#171717] text-[12px] font-black uppercase tracking-[0.08em] text-[#fff7d6] shadow-[4px_4px_0_#171717] transition-transform hover:-translate-y-0.5">
                Go Pro
              </Link>
            </div>
          </div>
        </section>

        <section id="faq" className="border-y-[3px] border-[#171717] bg-[#9df28a] py-20 md:py-24">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 md:grid-cols-[0.8fr_1.2fr] md:px-8">
            <div>
              <span className="inline-block rotate-1 rounded-lg border-2 border-[#171717] bg-[#fff7d6] px-3 py-1 text-[11px] font-black uppercase tracking-[0.1em] shadow-[2px_2px_0_#171717]">FAQ</span>
              <h2 className="mt-4 text-[40px] font-black leading-[0.95] tracking-[-0.05em] md:text-[50px]">
                Questions?
                <br />
                We got you.
              </h2>
            </div>
            <div className="space-y-4">
              {[
                ["Is Kairos free?", "Yes! Free forever covers unlimited time tracking, the week calendar, history, 5 projects, and 3 goals. Pro adds unlimited projects and goals, Pomodoro, and advanced analytics."],
                ["Does it work offline?", "The native macOS, Windows, and Android apps do. Start, pause, edit notes, and stop timers without Wi-Fi; Kairos syncs when you reconnect."],
                ["Can I edit mistakes?", "Definitely. Drag calendar blocks or open any entry to change project, start time, duration, or notes."],
                ["Where is my data?", "In your private workspace. No ads, no data selling, and you can export whenever you want."],
              ].map(([q, a]) => (
                <details key={q} className="group rounded-[20px] border-[3px] border-[#171717] bg-[#fff7d6] px-6 py-4 shadow-[4px_4px_0_#171717]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-black tracking-[-0.015em]">
                    {q}
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-[#171717] bg-white text-[15px] transition-transform group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="mt-3 text-[13.5px] font-medium leading-6 text-[#171717]/75">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden px-5 py-20 text-center md:px-8 md:py-28">
          <div className="pointer-events-none absolute left-10 top-12 hidden h-20 w-20 -rotate-12 rounded-2xl border-[3px] border-[#171717] bg-[#ff8fc7] shadow-[5px_5px_0_#171717] md:block" aria-hidden />
          <div className="pointer-events-none absolute bottom-12 right-12 hidden h-16 w-16 rotate-12 rounded-full border-[3px] border-[#171717] bg-[#7fe3ff] shadow-[5px_5px_0_#171717] md:block" aria-hidden />
          <h2 className="mx-auto max-w-3xl text-[46px] font-black leading-[0.9] tracking-[-0.06em] md:text-[72px]">
            Your time is cool.
            <br />
            <span className="inline-block -rotate-1 rounded-2xl border-[3px] border-[#171717] bg-[#ff8a3d] px-4 pb-1 shadow-[6px_6px_0_#171717]">Go track it!</span>
          </h2>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#171717] bg-[#2f5bff] px-8 py-4 text-[14px] font-black uppercase tracking-[0.06em] text-white shadow-[5px_5px_0_#171717] transition-transform hover:-translate-y-1">
              Start free <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/login" className="inline-flex items-center rounded-2xl border-[3px] border-[#171717] bg-white px-8 py-4 text-[14px] font-black uppercase tracking-[0.06em] shadow-[5px_5px_0_#171717] transition-transform hover:-translate-y-1">
              Log in
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t-[3px] border-[#171717] bg-[#171717] px-5 py-8 text-[#fff7d6] md:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <Link href={basePath} className="flex items-center gap-2 text-[19px] font-black lowercase tracking-[-0.05em]">
            <Image src="/brand/kairos-mark.png" alt="" width={24} height={24} className="h-6 w-6 rounded-lg" />
            kairos
          </Link>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-black uppercase tracking-[0.08em] text-[#fff7d6]/65">
            <Link href="#perks" className="hover:text-white">Features</Link>
            <Link href="#pricing" className="hover:text-white">Pricing</Link>
            <Link href={`${basePath}/download`} className="hover:text-white">Download</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
          </nav>
          <p className="text-[11px] font-bold text-[#fff7d6]/40">© {new Date().getFullYear()} Kairos</p>
        </div>
      </footer>
    </div>
  );
}

export function PlaygroundDownload({ signedIn, basePath = "/preview/playground" }: { signedIn: boolean; basePath?: string }) {
  const homeHref = basePath || "/";
  return (
    <div className="min-h-dvh bg-[#fff7d6] text-[#171717] antialiased">
      <header className="sticky top-0 z-50 border-b-[3px] border-[#171717] bg-[#fff7d6]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-4 px-5 md:px-8">
          <PlayMark href={homeHref} />
          <nav className="hidden items-center gap-2 lg:flex">
            <Link href={`${homeHref}#perks`} className="rounded-full border-2 border-transparent px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.04em] hover:border-[#171717] hover:bg-white">Features</Link>
            <Link href={`${homeHref}#pricing`} className="rounded-full border-2 border-transparent px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.04em] hover:border-[#171717] hover:bg-white">Pricing</Link>
            <span className="rounded-full border-2 border-[#171717] bg-[#7fe3ff] px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.04em] shadow-[3px_3px_0_#171717]">Download</span>
          </nav>
          {signedIn ? (
            <Link href="/dashboard" className="inline-flex h-10 items-center gap-1.5 rounded-full border-[3px] border-[#171717] bg-[#33d17a] px-5 text-[12px] font-black uppercase tracking-[0.06em] shadow-[3px_3px_0_#171717]">
              Dashboard <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          ) : (
            <Link href="/signup" className="inline-flex h-10 items-center rounded-full border-[3px] border-[#171717] bg-[#ff8a3d] px-5 text-[12px] font-black uppercase tracking-[0.06em] shadow-[3px_3px_0_#171717]">
              Start free
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-block -rotate-2 rounded-lg border-2 border-[#171717] bg-[#7fe3ff] px-3 py-1 text-[11px] font-black uppercase tracking-[0.1em] shadow-[2px_2px_0_#171717]">
            Free with your Kairos account
          </span>
          <h1 className="mt-6 text-[50px] font-black leading-[0.9] tracking-[-0.06em] md:text-[76px]">
            Put Kairos on
            <br />
            <span className="inline-block rotate-1 rounded-2xl border-[3px] border-[#171717] bg-[#ff8fc7] px-4 pb-1 shadow-[6px_6px_0_#171717]">everything!</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-[15.5px] font-medium leading-7 text-[#171717]/70">
            Menu-bar timer on Mac, tray timer on Windows, pocket timer on Android — plus the web app in any browser.
            Native apps keep tracking when the internet takes a break.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {PLATFORM_DOWNLOADS.map((platform, index) => {
            const colors = ["bg-[#ff8a3d]", "bg-[#7fe3ff]", "bg-[#9df28a]"];
            return (
              <article key={platform.id} className={`flex flex-col rounded-[26px] border-[3px] border-[#171717] bg-white p-7 shadow-[7px_7px_0_#171717] ${index === 1 ? "lg:-translate-y-3" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className={`rounded-xl border-[3px] border-[#171717] px-3 py-2 text-[12px] font-black uppercase tracking-[0.06em] shadow-[3px_3px_0_#171717] ${colors[index]}`}>
                    {platform.os}
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-full border-[3px] border-[#171717] bg-[#fff7d6]">
                    <Download className="h-4 w-4" aria-hidden />
                  </span>
                </div>
                <h2 className="mt-5 text-[26px] font-black leading-none tracking-[-0.04em]">{platform.product}</h2>
                <p className="mt-2 text-[12.5px] font-semibold text-[#171717]/55">{platform.architecture}</p>
                <dl className="mt-5 flex-1 space-y-2 border-t-2 border-dashed border-[#171717]/20 pt-4 text-[12px] font-medium">
                  <div className="flex justify-between gap-3"><dt className="text-[#171717]/50">Version</dt><dd className="font-bold">{platform.version} · {platform.build}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#171717]/50">Requires</dt><dd className="text-right font-bold">{platform.minOS}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#171717]/50">Size</dt><dd className="font-mono font-bold">{platform.size}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#171717]/50">SHA-256</dt><dd className="font-mono font-bold" title={platform.sha256}>{shortHash(platform.sha256)}</dd></div>
                </dl>
                <a href={platform.url} download className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-2xl border-[3px] border-[#171717] bg-[#2f5bff] px-5 text-[12px] font-black uppercase tracking-[0.06em] text-white shadow-[4px_4px_0_#171717] transition-transform hover:-translate-y-0.5">
                  <Download className="h-4 w-4" aria-hidden /> {platform.cta}
                </a>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-[26px] border-[3px] border-[#171717] bg-[#ff8fc7] p-7 shadow-[6px_6px_0_#171717] md:flex-row md:items-center">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.12em] text-[#171717]/55">No install needed</p>
            <h2 className="mt-2 text-[27px] font-black leading-none tracking-[-0.04em]">{WEB_APP.product}</h2>
            <p className="mt-2 text-[13.5px] font-medium text-[#171717]/70">{WEB_APP.detail} — open the tab and track.</p>
          </div>
          <Link href="/login" className="inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#171717] bg-white px-6 py-3.5 text-[12px] font-black uppercase tracking-[0.06em] shadow-[4px_4px_0_#171717] transition-transform hover:-translate-y-0.5">
            {WEB_APP.cta} <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            ["1", "Make an account", "Free plan, no card. You are tracking in under a minute.", "bg-[#9df28a]"],
            ["2", "Pick a platform", "Install the Mac, Windows, or Android app — or just use the web.", "bg-[#7fe3ff]"],
            ["3", "Track anywhere", "Go offline on a plane or train. Reconnect and everything syncs up.", "bg-[#ff8a3d]"],
          ].map(([n, title, body, bg]) => (
            <div key={n} className="rounded-[24px] border-[3px] border-[#171717] bg-white p-6 shadow-[5px_5px_0_#171717]">
              <span className={`grid h-11 w-11 place-items-center rounded-full border-[3px] border-[#171717] text-[18px] font-black shadow-[2px_2px_0_#171717] ${bg}`}>{n}</span>
              <h3 className="mt-4 text-[20px] font-black tracking-[-0.03em]">{title}</h3>
              <p className="mt-2 text-[13.5px] font-medium leading-6 text-[#171717]/65">{body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t-[3px] border-[#171717] bg-[#171717] px-5 py-8 text-[#fff7d6] md:px-8">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-3 text-[11px] font-black uppercase tracking-[0.08em] text-[#fff7d6]/60 sm:flex-row sm:items-center">
          <Link href={homeHref} className="hover:text-white">← Back to overview</Link>
          <p>© {new Date().getFullYear()} Kairos · go track it!</p>
        </div>
      </footer>
    </div>
  );
}
