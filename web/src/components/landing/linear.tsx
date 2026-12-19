import Image from "next/image";
import Link from "next/link";
import calendarShot from "../../../docs/screenshots/calendar.png";
import dashboardShot from "../../../docs/screenshots/dashboard.png";
import goalsShot from "../../../docs/screenshots/goals.png";
import mobileAmberCrt from "../../../docs/screenshots/mobile/amber-crt.webp";
import mobileBlueprint from "../../../docs/screenshots/mobile/blueprint.webp";
import mobileGlassObsidian from "../../../docs/screenshots/mobile/glass-obsidian.webp";
import mobileGreenCrt from "../../../docs/screenshots/mobile/green-crt.webp";
import mobileVaporwave from "../../../docs/screenshots/mobile/vaporwave.webp";
import mobileNewsprint from "../../../docs/screenshots/mobile/newsprint.webp";
import mobileRainforest from "../../../docs/screenshots/mobile/rainforest-rain.webp";
import mobileSageLcd from "../../../docs/screenshots/mobile/sage-lcd.webp";
import mobileTokyoNight from "../../../docs/screenshots/mobile/tokyo-night.webp";
import mobileYellow from "../../../docs/screenshots/mobile/yellow-contrast.webp";
import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";
import { PLATFORM_DOWNLOADS, WEB_APP, shortHash } from "../preview/variants/shared";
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
  Zap,
} from "lucide-react";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://kairos-app.live";
const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

const steps = [
  {
    title: "Set up your workspace",
    body: "Create areas and projects as deep as you need. Kairos keeps every hour attributable to the right place.",
  },
  {
    title: "Start a timer",
    body: "Pick a project or choose No project. Add details when you stop — the clock never makes you fill a form first.",
  },
  {
    title: "Review and adjust",
    body: "Move blocks on the calendar, check analytics, and let goals tell you whether the week matched your intent.",
  },
];

export const linearFaqs = [
  {
    question: "Is Kairos free?",
    answer:
      "Yes. The free plan includes core time tracking, a full calendar and history, up to 5 active projects, and 3 active goals. Pro removes those limits and adds Pomodoro and advanced analytics.",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "No. Kairos runs entirely in your browser on desktop, tablet, and phone. There are also native Mac, Windows, and Android apps if you want a menu bar or tray timer, Pomodoro, and a multi-day calendar without another tab.",
  },
  {
    question: "How is Kairos different from other time trackers?",
    answer:
      "Kairos is built around calm precision: one-click timers that never block you on a project choice, a drag-and-drop week calendar for fixing entries after the fact, and goals that roll up across nested projects automatically.",
  },
  {
    question: "Does Kairos include a Pomodoro timer?",
    answer:
      "Yes. Pro includes focus and break cycles with custom durations, presets, and automatic history. If a Pomodoro is running, the timer page opens straight into it.",
  },
  {
    question: "Can I edit time entries after tracking them?",
    answer:
      "Every entry can be edited, moved, or deleted. Drag blocks on the week calendar, right-click for actions, or open an entry to change its project, start time, duration, or notes.",
  },
  {
    question: "Is my data private?",
    answer:
      "Your sessions, projects, and goals belong to your workspace. Kairos does not sell your data, and exports are available whenever you want a copy.",
  },
];

const calendarMini: Array<Array<{ color: string; h: string }>> = [
  [
    { color: "bg-[#7c6df2]", h: "h-4" },
    { color: "bg-[#4f8df7]/70", h: "h-2.5" },
  ],
  [
    { color: "bg-[#3ecf8e]/80", h: "h-5" },
    { color: "bg-[#7c6df2]/60", h: "h-2" },
  ],
  [
    { color: "bg-[#f5a623]/80", h: "h-4" },
    { color: "bg-[#f06b8a]/70", h: "h-3" },
  ],
  [
    { color: "bg-[#7c6df2]/75", h: "h-3.5" },
    { color: "bg-[#3ecf8e]/70", h: "h-3" },
  ],
  [{ color: "bg-[#4f8df7]/70", h: "h-3" }],
  [{ color: "bg-[#f06b8a]/65", h: "h-4" }],
  [{ color: "bg-[#f5a623]/60", h: "h-2.5" }],
];

const habitDots = new Set([0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 14, 15, 17, 18, 19, 20, 22]);

type MobileTheme = {
  name: string;
  category: string;
  image: typeof mobileGlassObsidian;
  glow: string;
  tilt: number;
  lift: number;
};

const retroThemes: MobileTheme[] = [
  {
    name: "Sage LCD '83",
    category: "Retro",
    image: mobileSageLcd,
    glow: "#b9d78c",
    tilt: -4,
    lift: 9,
  },
  {
    name: "Amber CRT",
    category: "Retro",
    image: mobileAmberCrt,
    glow: "#ffb32d",
    tilt: -2,
    lift: 4,
  },
  {
    name: "Green Phosphor CRT",
    category: "Retro",
    image: mobileGreenCrt,
    glow: "#4dff78",
    tilt: 0,
    lift: 0,
  },
  {
    name: "Vaporwave '86",
    category: "Retro",
    image: mobileVaporwave,
    glow: "#ff4fd8",
    tilt: 2,
    lift: 4,
  },
  {
    name: "Blueprint Drafting",
    category: "Retro",
    image: mobileBlueprint,
    glow: "#4f9dff",
    tilt: 4,
    lift: 9,
  },
];

const otherThemes: MobileTheme[] = [
  {
    name: "Glass Obsidian",
    category: "Glass / Aurora",
    image: mobileGlassObsidian,
    glow: "#4f8df7",
    tilt: -2,
    lift: 6,
  },
  {
    name: "Rainforest Rain",
    category: "Nature",
    image: mobileRainforest,
    glow: "#2dd4a8",
    tilt: -1,
    lift: 3,
  },
  {
    name: "Tokyo Night",
    category: "Terminal",
    image: mobileTokyoNight,
    glow: "#8b7cf6",
    tilt: 0,
    lift: 0,
  },
  {
    name: "Newsprint",
    category: "Paper / Print",
    image: mobileNewsprint,
    glow: "#e8dfcf",
    tilt: 1,
    lift: 3,
  },
  {
    name: "Black on Yellow",
    category: "High Contrast",
    image: mobileYellow,
    glow: "#ffe234",
    tilt: 2,
    lift: 6,
  },
];

const mobileThemes: MobileTheme[] = [...retroThemes, ...otherThemes];

const platforms = [
  {
    icon: Laptop,
    name: "macOS",
    detail: `14+ · ${MAC_DOWNLOAD.size}`,
  },
  {
    icon: Monitor,
    name: "Windows",
    detail: `11 · ${WINDOWS_DOWNLOAD.size}`,
  },
  {
    icon: Smartphone,
    name: "Android",
    detail: `8+ · ${ANDROID_DOWNLOAD.size}`,
  },
  {
    icon: Globe,
    name: "Web",
    detail: "Any modern browser",
  },
];

function AppWindow({
  children,
  label,
  className = "",
}: {
  children: React.ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative rounded-[16px] border border-white/[0.09] bg-white/[0.025] p-1.5 shadow-[0_30px_100px_-40px_rgba(100,80,240,0.55)] backdrop-blur ${className}`}
    >
      <div className="overflow-hidden rounded-[11px] border border-white/[0.06] bg-[#0c0d11]">
        <div className="flex h-9 items-center justify-between border-b border-white/[0.06] bg-[#111218] px-3.5">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          {label ? (
            <span className="truncate px-3 text-[10px] font-medium text-white/30">{label}</span>
          ) : (
            <span />
          )}
          <span className="w-10" aria-hidden />
        </div>
        {children}
      </div>
    </div>
  );
}

function BentoCard({
  children,
  className = "",
  glow = "bg-[#7c6df2]/15",
}: {
  children: React.ReactNode;
  className?: string;
  glow?: string;
}) {
  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0f1014] p-6 transition-colors duration-300 hover:border-white/[0.16] ${className}`}
    >
      <div
        aria-hidden
        className={`pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full blur-3xl ${glow}`}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <div className="relative z-10">{children}</div>
    </article>
  );
}

function IconBadge({
  icon: Icon,
  color = "text-[#b3a7ff]",
}: {
  icon: React.ComponentType<{ className?: string }>;
  color?: string;
}) {
  return (
    <span
      className={`grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] ${color}`}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </span>
  );
}

function MobileThemePhone({
  theme,
  index,
  className = "",
}: {
  theme: MobileTheme;
  index: number;
  className?: string;
}) {
  return (
    <figure className={`group relative shrink-0 snap-center hover:z-20 ${className}`}>
      <div
        className="theme-fan-item relative"
        style={
          {
            "--theme-tilt": `${theme.tilt}deg`,
            "--theme-lift": `${theme.lift}px`,
          } as React.CSSProperties
        }
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-7 -inset-y-8 rounded-[3.5rem] opacity-55 blur-3xl transition-opacity duration-700 group-hover:opacity-90"
          style={{
            background: `radial-gradient(ellipse at 50% 50%, ${theme.glow}80, transparent 68%)`,
          }}
        />
        <div className="theme-phone-frame relative rounded-[2.28rem] p-[2px]">
          <span aria-hidden className="theme-phone-button theme-phone-button-left top-[19%] h-6" />
          <span aria-hidden className="theme-phone-button theme-phone-button-left top-[29%] h-10" />
          <span aria-hidden className="theme-phone-button theme-phone-button-right top-[24%] h-12" />
          <div className="rounded-[calc(2.28rem-2px)] bg-gradient-to-b from-[#16171d] to-[#08090d] p-[5px] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_-1px_0_rgba(255,255,255,0.04)]">
            <div className="rounded-[calc(2.28rem-12px)] border border-black/80 bg-black p-[1.5px] shadow-[0_0_0_1px_rgba(255,255,255,0.04)]">
              <div className="theme-phone-screen relative overflow-hidden rounded-[1.88rem] bg-black">
                <Image
                  src={theme.image}
                  alt={`${theme.name} Android timer theme`}
                  placeholder="blur"
                  sizes="(min-width: 1024px) 190px, 178px"
                  className="h-auto w-full"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-[7px] z-20 h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-[#020307] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16),0_0_0_1px_rgba(0,0,0,0.7)]"
                >
                  <span className="absolute left-[1.4px] top-[1.4px] h-[2.2px] w-[2.2px] rounded-full bg-[#7fc6ff]/75" />
                </span>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[1.88rem] shadow-[inset_0_0_1px_rgba(255,255,255,0.18),inset_0_0_22px_rgba(0,0,0,0.42)]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.20),rgba(255,255,255,0.045)_20%,transparent_34%,transparent_72%,rgba(255,255,255,0.075)_86%,transparent)] opacity-70 mix-blend-screen"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/[0.08] to-transparent"
                />
              </div>
            </div>
          </div>
        </div>
        <figcaption className="relative mt-4 text-center">
          <p
            className="font-mono text-[8.5px] font-medium uppercase tracking-[0.18em]"
            style={{ color: theme.glow }}
          >
            {String(index + 1).padStart(2, "0")} / {theme.category}
          </p>
          <p className="mt-1 text-[12px] font-semibold tracking-[-0.01em] text-white/85">{theme.name}</p>
        </figcaption>
      </div>
    </figure>
  );
}

export function LinearLanding({ signedIn }: { signedIn: boolean }) {
  const isSignedIn = signedIn;

  return (
    <div className="min-h-dvh bg-[#08090b] text-white antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#08090b]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Kairos home">
            <Image
              src="/brand/kairos-mark.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 rounded-[8px]"
              priority
            />
            <span className="text-[16px] font-bold tracking-[-0.03em] text-white">kairos</span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 text-[13px] font-medium text-white/55 md:flex"
          >
            <Link href="#features" className="transition-colors hover:text-white">Features</Link>
            <Link href="#how-it-works" className="transition-colors hover:text-white">How it works</Link>
            <Link href="#pricing" className="transition-colors hover:text-white">Pricing</Link>
            <Link href="/download" className="transition-colors hover:text-white">Download</Link>
            <Link href="#faq" className="transition-colors hover:text-white">FAQ</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/download"
              aria-label="Download Kairos"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white md:hidden"
            >
              <Download className="h-4 w-4" />
            </Link>
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-4 text-[12.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90"
              >
                Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden h-9 items-center rounded-lg px-3 text-[12.5px] font-medium text-white/60 transition-colors hover:text-white sm:inline-flex"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-4 text-[12.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90"
                >
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="pt-16">
        {/* Hero */}
        <section className="relative overflow-hidden" aria-labelledby="hero-heading">
          <div aria-hidden className="kairos-hero-glow pointer-events-none absolute inset-0" />
          <div
            aria-hidden
            className="kairos-grid-lines kairos-grid-lines-fade pointer-events-none absolute inset-0 opacity-70"
          />

          <div className="relative mx-auto max-w-6xl px-5 pt-20 text-center md:px-8 md:pt-28">
            <Link
              href="/download"
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-white/60 backdrop-blur transition-colors hover:border-white/20 hover:text-white"
            >
              <span className="rounded-full bg-[#8b7cf6]/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#c1b7ff]">
                New
              </span>
              Android 1.4.22 · offline timer &amp; theme previews
              <ArrowRight className="h-3 w-3" aria-hidden />
            </Link>

            <h1
              id="hero-heading"
              className="mx-auto mt-7 max-w-4xl bg-gradient-to-b from-white via-white to-white/55 bg-clip-text text-[44px] font-semibold leading-[1.04] tracking-[-0.055em] text-transparent md:text-[72px]"
            >
              Time tracking,
              <br className="hidden sm:block" /> without the busywork.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-7 text-white/50 md:text-[17.5px]">
              Kairos is a calm workspace for one-click timers, an editable week calendar, habits, goals, and
              honest analytics. Start in a second. Fix your week in seconds.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-[13.5px] font-semibold text-[#08090b] shadow-[0_12px_30px_-10px_rgba(255,255,255,0.35)] transition-colors hover:bg-white/90 sm:w-auto"
              >
                Start tracking free
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <Link
                href="/download"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-5 text-[13.5px] font-semibold text-white/80 backdrop-blur transition-colors hover:border-white/25 hover:bg-white/[0.06] hover:text-white sm:w-auto"
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Download
              </Link>
            </div>
            <p className="mt-4 text-[11px] text-white/35">
              Free forever plan · No credit card required · macOS, Windows &amp; Android apps
            </p>

            {/* Product visual */}
            <div className="relative mx-auto mt-16 max-w-5xl text-left md:mt-20">
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-20 h-[360px] w-[78%] -translate-x-1/2 rounded-full bg-[#6f5ef2]/25 blur-[130px]"
              />
              <AppWindow label="Kairos — Home" className="relative">
                <div className="relative">
                  <Image
                    src={dashboardShot}
                    alt="Kairos home dashboard showing projects, weekly time tracked, and habit streaks"
                    priority
                    placeholder="blur"
                    sizes="(min-width: 1024px) 1024px, 100vw"
                    className="h-auto w-full"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0c0d11] via-[#0c0d11]/45 to-transparent"
                  />
                </div>
              </AppWindow>

              <div className="pointer-events-none absolute -left-14 top-[34%] hidden w-[190px] rounded-xl border border-white/[0.1] bg-[#101116]/90 p-3.5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl xl:block">
                <div className="flex items-center justify-between text-[10px] text-white/40">
                  <span>This week</span>
                  <span className="text-[#3ecf8e]">+66%</span>
                </div>
                <p className="mt-1 text-[23px] font-semibold tracking-[-0.045em]">17h 12m</p>
                <div className="mt-3 flex h-8 items-end gap-1">
                  {[45, 72, 58, 88, 66, 30, 22].map((height, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-t-[2px] bg-[#8b7cf6]"
                      style={{ height: `${height}%`, opacity: i < 5 ? 0.85 : 0.25 }}
                    />
                  ))}
                </div>
              </div>

              <div className="pointer-events-none absolute -right-14 top-[22%] hidden w-[186px] rounded-xl border border-white/[0.1] bg-[#101116]/90 p-3.5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl xl:block">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#f5a623]">
                    <Flame className="h-3 w-3" aria-hidden /> Pomodoro
                  </span>
                  <span className="text-white/35">Focus</span>
                </div>
                <p className="mt-2 font-mono text-[23px] font-medium tracking-[-0.05em] text-white">24:18</p>
                <p className="mt-1 text-[10px] text-white/35">Startup Work · deep focus</p>
              </div>
            </div>
          </div>
        </section>

        {/* Platform strip */}
        <section className="border-y border-white/[0.06] bg-white/[0.015]" aria-label="Available platforms">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-7 gap-y-3 px-5 py-5 text-[10.5px] font-semibold uppercase tracking-[0.17em] text-white/30 md:px-8">
            <span className="inline-flex items-center gap-2">
              <Globe className="h-3.5 w-3.5" aria-hidden /> Web app
            </span>
            <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" aria-hidden />
            <span className="inline-flex items-center gap-2">
              <Laptop className="h-3.5 w-3.5" aria-hidden /> macOS
            </span>
            <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" aria-hidden />
            <span className="inline-flex items-center gap-2">
              <Monitor className="h-3.5 w-3.5" aria-hidden /> Windows
            </span>
            <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" aria-hidden />
            <span className="inline-flex items-center gap-2">
              <Smartphone className="h-3.5 w-3.5" aria-hidden /> Android
            </span>
            <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" aria-hidden />
            <span>Offline timer</span>
            <span className="hidden h-1 w-1 rounded-full bg-white/15 sm:block" aria-hidden />
            <span>Cloud sync</span>
          </div>
        </section>

        {/* Android timer themes */}
        <section
          id="themes"
          className="relative scroll-mt-20 overflow-hidden border-b border-white/[0.06] bg-[#090a0e] py-24 md:py-32"
          aria-labelledby="themes-heading"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 26% 24% at 24% 32%, rgba(185,215,140,0.10), transparent 68%), radial-gradient(ellipse 26% 24% at 39% 32%, rgba(255,179,45,0.10), transparent 68%), radial-gradient(ellipse 26% 24% at 51% 32%, rgba(77,255,120,0.08), transparent 68%), radial-gradient(ellipse 26% 24% at 64% 32%, rgba(255,79,216,0.10), transparent 68%), radial-gradient(ellipse 26% 24% at 77% 32%, rgba(79,157,255,0.10), transparent 68%), radial-gradient(ellipse 42% 46% at 10% 58%, rgba(79,141,247,0.12), transparent 68%), radial-gradient(ellipse 40% 44% at 29% 60%, rgba(45,212,168,0.10), transparent 68%), radial-gradient(ellipse 38% 44% at 50% 58%, rgba(139,124,246,0.10), transparent 68%), radial-gradient(ellipse 36% 44% at 70% 60%, rgba(232,223,207,0.07), transparent 68%), radial-gradient(ellipse 42% 48% at 90% 58%, rgba(255,226,52,0.07), transparent 68%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
          <div className="relative mx-auto max-w-6xl px-5 md:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">
                Android timer themes
              </p>
              <h2
                id="themes-heading"
                className="mt-3 text-balance text-[32px] font-semibold leading-[1.06] tracking-[-0.045em] md:text-[46px]"
              >
                One timer. <span className="block text-white/35">A mood for every focus.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-[14.5px] leading-7 text-white/50">
                Five retro hardware classics, followed by five more favourites: obsidian glass, rainforest rain,
                terminal night, newsprint, and high-contrast yellow. Each one restyles the timer, fullscreen,
                and navigation.
              </p>
            </div>

            <div className="relative mt-14 lg:mt-20">
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[47%] hidden h-px w-full -translate-x-1/2 bg-gradient-to-r from-transparent via-white/[0.09] to-transparent lg:block"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[48%] h-[380px] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-[100%] bg-[#6f5ef2]/[0.09] blur-[120px]"
              />

              {/* Mobile and tablet: one continuous snap rail, retro first. */}
              <div className="theme-hide-scrollbar relative -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 pt-3 lg:hidden">
                {mobileThemes.map((theme, index) => (
                  <MobileThemePhone key={theme.name} theme={theme} index={index} className="w-[156px] sm:w-[178px]" />
                ))}
              </div>

              {/* Desktop: three retro hardware themes, then a row of other styles. */}
              <div className="hidden lg:block">
                <div className="relative space-y-14">
                  <div>
                    <div className="mb-8 flex items-center justify-center gap-4">
                      <span aria-hidden className="h-px w-12 bg-gradient-to-r from-transparent to-[#f6c177]/50" />
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#f6c177]/75">
                        Five retro hardware themes
                      </span>
                      <span aria-hidden className="h-px w-12 bg-gradient-to-l from-transparent to-[#f6c177]/50" />
                    </div>
                    <div className="grid grid-cols-5 items-start gap-4 px-2">
                      {retroThemes.map((theme, index) => (
                        <MobileThemePhone
                          key={theme.name}
                          theme={theme}
                          index={index}
                          className="mx-auto w-full max-w-[158px]"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="pb-4">
                    <div className="mb-8 flex items-center justify-center gap-4">
                      <span aria-hidden className="h-px w-12 bg-gradient-to-r from-transparent to-[#a99cff]/50" />
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[#a99cff]/75">
                        More timer themes
                      </span>
                      <span aria-hidden className="h-px w-12 bg-gradient-to-l from-transparent to-[#a99cff]/50" />
                    </div>
                    <div className="grid grid-cols-5 items-start gap-4 px-2">
                      {otherThemes.map((theme, index) => (
                        <MobileThemePhone
                          key={theme.name}
                          theme={theme}
                          index={retroThemes.length + index}
                          className="mx-auto w-full max-w-[158px]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:mt-12 sm:flex-row sm:gap-8">
              <Link
                href="/download#android"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 text-[12px] font-semibold text-white/80 backdrop-blur transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
              >
                <Smartphone className="h-3.5 w-3.5 text-[#b3a7ff]" aria-hidden />
                See Kairos for Android
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <p className="text-center text-[11px] text-white/35 sm:text-left">
                Styled themes are included with Pro · preview any theme free for 10 minutes
              </p>
            </div>
          </div>
        </section>

        {/* Bento features */}
        <section id="features" className="relative scroll-mt-20 py-24 md:py-32" aria-labelledby="features-heading">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">
                The system
              </p>
              <h2
                id="features-heading"
                className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.045em] md:text-[46px]"
              >
                Everything you need to <span className="text-white/35">own your time.</span>
              </h2>
              <p className="mt-4 max-w-xl text-[14.5px] leading-7 text-white/50">
                Six deliberate pieces that stay out of your way until you need them. No bloated dashboard, no
                noisy streak guilt — just the surface you need for the next hour.
              </p>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-6">
              {/* One-click timers */}
              <BentoCard className="md:col-span-4" glow="bg-[#7c6df2]/20">
                <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
                  <div className="sm:w-[46%]">
                    <IconBadge icon={Zap} />
                    <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">One-click timers</h3>
                    <p className="mt-2 text-[13px] leading-6 text-white/45">
                      Start the clock first and assign the project later. Pause, resume, or switch mid-session
                      without losing a second.
                    </p>
                  </div>
                  <div className="relative flex-1 rounded-xl border border-white/[0.07] bg-[#0a0b0f] p-4">
                    <div className="flex items-center justify-between text-[10px] text-white/40">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#3ecf8e]" />
                        Startup Work
                      </span>
                      <span className="font-mono">running</span>
                    </div>
                    <p className="mt-4 text-center font-mono text-[34px] font-medium tracking-[-0.05em] text-white">
                      00:31:07
                    </p>
                    <p className="mt-1 text-center text-[10px] text-white/30">
                      Publishing the onboarding flow
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-2">
                      <span className="rounded-lg border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-[10.5px] font-semibold text-white/75">
                        Pause
                      </span>
                      <span className="rounded-lg bg-[#f06b8a]/15 px-3 py-1.5 text-[10.5px] font-semibold text-[#f08aa2]">
                        Stop
                      </span>
                    </div>
                  </div>
                </div>
              </BentoCard>

              {/* Pomodoro */}
              <BentoCard className="md:col-span-2" glow="bg-[#f5a623]/10">
                <IconBadge icon={Timer} color="text-[#f5a623]" />
                <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">Pomodoro built in</h3>
                <p className="mt-2 text-[13px] leading-6 text-white/45">
                  Focus and break cycles with presets, custom timers, and automatic history.
                </p>
                <div className="mt-5 flex justify-center">
                  <div
                    className="grid h-32 w-32 place-items-center rounded-full"
                    style={{
                      background:
                        "conic-gradient(#8b7cf6 0 68%, rgba(255,255,255,0.08) 68% 100%)",
                    }}
                  >
                    <div className="grid h-[114px] w-[114px] place-items-center rounded-full bg-[#0f1014] text-center">
                      <div>
                        <p className="font-mono text-[22px] font-semibold tracking-[-0.04em]">25:00</p>
                        <p className="mt-0.5 text-[8.5px] uppercase tracking-[0.16em] text-white/35">focus</p>
                      </div>
                    </div>
                  </div>
                </div>
              </BentoCard>

              {/* Calendar */}
              <BentoCard className="md:col-span-2" glow="bg-[#4f8df7]/15">
                <IconBadge icon={CalendarRange} color="text-[#7fb1ff]" />
                <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">Drag-and-drop calendar</h3>
                <p className="mt-2 text-[13px] leading-6 text-white/45">
                  Draw a block to add time, drag it to move it, right-click to edit. Fixing your week takes
                  seconds.
                </p>
                <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#0a0b0f] p-3">
                  <div className="grid grid-cols-7 gap-1 text-center text-[8px] font-medium text-white/25">
                    {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                      <span key={`${day}-${index}`}>{day}</span>
                    ))}
                  </div>
                  <div className="mt-1.5 grid grid-cols-7 gap-1">
                    {calendarMini.map((blocks, day) => (
                      <div
                        key={day}
                        className="flex min-h-[56px] flex-col gap-1 rounded-md bg-white/[0.025] p-1"
                      >
                        {blocks.map((block, i) => (
                          <span key={i} className={`rounded-[3px] ${block.color} ${block.h}`} />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </BentoCard>

              {/* Goals & habits */}
              <BentoCard className="md:col-span-4" glow="bg-[#3ecf8e]/12">
                <div className="flex flex-col gap-7 sm:flex-row sm:items-start">
                  <div className="sm:w-[38%]">
                    <IconBadge icon={Target} color="text-[#3ecf8e]" />
                    <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">
                      Goals &amp; habits that keep up
                    </h3>
                    <p className="mt-2 text-[13px] leading-6 text-white/45">
                      Daily, weekly, or monthly targets across projects and habits. Streaks, pace, and the
                      monthly rhythm update automatically.
                    </p>
                  </div>
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="rounded-xl border border-white/[0.06] bg-[#0a0b0f] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-medium text-white/80">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3ecf8e]" />
                          <span className="truncate">Read every day</span>
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[#f5a623]">
                          <Flame className="h-3 w-3" aria-hidden /> 1 day
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div className="h-full w-[62%] rounded-full bg-[#3ecf8e]" />
                        </div>
                        <span className="font-mono text-[9px] text-white/35">62%</span>
                      </div>
                      <div className="mt-2.5 grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1">
                        {Array.from({ length: 24 }).map((_, i) => (
                          <span
                            key={i}
                            className={`aspect-square rounded-[2px] ${
                              habitDots.has(i) ? "bg-[#3ecf8e]" : "bg-white/[0.07]"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/[0.06] bg-[#0a0b0f] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex min-w-0 items-center gap-2 text-[11.5px] font-medium text-white/80">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f5a623]" />
                          <span className="truncate">Move the startup forward</span>
                        </span>
                        <span className="font-mono text-[9px] text-white/35">20h / wk</span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div className="h-full w-[30%] rounded-full bg-[#f5a623]" />
                        </div>
                        <span className="font-mono text-[9px] text-white/35">30%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </BentoCard>

              {/* Analytics */}
              <BentoCard className="md:col-span-3" glow="bg-[#f06b8a]/10">
                <IconBadge icon={BarChart3} color="text-[#f08aa2]" />
                <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">Analytics with context</h3>
                <p className="mt-2 text-[13px] leading-6 text-white/45">
                  Compare periods, spot your strongest days, and see where hours actually went — down to the
                  minute.
                </p>
                <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#0a0b0f] p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.14em] text-white/30">This week</p>
                      <p className="mt-1 text-[23px] font-semibold tracking-[-0.045em]">17h 12m</p>
                    </div>
                    <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[9px] text-white/40">
                      Weekly
                    </span>
                  </div>
                  <div className="mt-4 flex h-24 items-end gap-2">
                    {[58, 74, 42, 66, 90, 35, 24].map((height, i) => (
                      <div key={i} className="flex h-full flex-1 items-end">
                        <span
                          className="w-full rounded-t-[4px]"
                          style={{
                            height: `${height}%`,
                            background:
                              i === 4
                                ? "linear-gradient(180deg,#a99cff,#7c6df2)"
                                : i < 5
                                  ? "rgba(124,109,242,0.45)"
                                  : "rgba(255,255,255,0.06)",
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-1.5 flex justify-between text-[8px] text-white/25">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <span key={day}>{day}</span>
                    ))}
                  </div>
                </div>
              </BentoCard>

              {/* Calm and private */}
              <BentoCard className="md:col-span-3" glow="bg-[#4f8df7]/12">
                <IconBadge icon={ShieldCheck} color="text-[#7fb1ff]" />
                <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">Calm and private</h3>
                <p className="mt-2 text-[13px] leading-6 text-white/45">
                  Dark mode by default, no gamified noise, and your data stays inside your own workspace.
                  Exports are always available.
                </p>
                <div className="mt-6 space-y-2.5">
                  {["No ads, ever", "No screen recording", "No keystroke tracking"].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-2.5 text-[11.5px] text-white/60"
                    >
                      <span className="grid h-4 w-4 place-items-center rounded-full bg-[#8b7cf6]/20 text-[#b3a7ff]">
                        <Check className="h-2.5 w-2.5" aria-hidden />
                      </span>
                      {item}
                    </div>
                  ))}
                </div>
              </BentoCard>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y border-white/[0.06] bg-white/[0.015] py-20 md:py-24"
          aria-labelledby="how-heading"
        >
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">
                  How it works
                </p>
                <h2
                  id="how-heading"
                  className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.045em] md:text-[42px]"
                >
                  Three steps, then just <span className="text-white/35">live your week.</span>
                </h2>
              </div>
              <p className="max-w-sm text-[13.5px] leading-6 text-white/45">
                No onboarding marathon. Set up the shape of your work once, then let the timer get out of the
                way.
              </p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0f1014] p-6"
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
                  />
                  <span className="font-mono text-[11px] font-semibold text-[#a99cff]">
                    0{index + 1}
                  </span>
                  <h3 className="mt-4 text-[15.5px] font-semibold tracking-[-0.02em]">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-6 text-white/45">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Calendar */}
        <section className="relative overflow-hidden py-24 md:py-32" aria-labelledby="calendar-heading">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">
                Calendar
              </p>
              <h2
                id="calendar-heading"
                className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.045em] md:text-[42px]"
              >
                Fix your week <span className="text-white/35">in seconds.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/50">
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
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8b7cf6]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#b3a7ff] transition-colors hover:text-white"
              >
                Start your first week <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-8 rounded-full bg-[#6f5ef2]/15 blur-3xl"
              />
              <AppWindow label="Kairos — Calendar" className="relative">
                <Image
                  src={calendarShot}
                  alt="Kairos week calendar with color-coded time blocks across Monday to Sunday"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 580px, 100vw"
                  className="h-auto w-full"
                />
              </AppWindow>
            </div>
          </div>
        </section>

        {/* Goals & habits */}
        <section
          className="relative overflow-hidden border-y border-white/[0.06] bg-white/[0.015] py-24 md:py-32"
          aria-labelledby="goals-heading"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-16">
            <div className="relative order-2 lg:order-1">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-8 rounded-full bg-[#8b7cf6]/15 blur-3xl"
              />
              <AppWindow label="Kairos — Goals &amp; Habits" className="relative">
                <Image
                  src={goalsShot}
                  alt="Kairos goals and habits page with monthly rhythm, streaks, and progress"
                  placeholder="blur"
                  sizes="(min-width: 1024px) 580px, 100vw"
                  className="h-auto w-full"
                />
              </AppWindow>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">
                Goals &amp; habits
              </p>
              <h2
                id="goals-heading"
                className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.045em] md:text-[42px]"
              >
                Intent, measured <span className="text-white/35">honestly.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/50">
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
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3ecf8e]" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#b3a7ff] transition-colors hover:text-white"
              >
                Set your first goal <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        {/* Desktop & mobile */}
        <section id="download" className="relative scroll-mt-20 overflow-hidden py-24 md:py-32" aria-labelledby="desktop-heading">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">
                Desktop &amp; mobile
              </p>
              <h2
                id="desktop-heading"
                className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.045em] md:text-[42px]"
              >
                Your timer, <span className="text-white/35">one keystroke away.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/50">
                A small native companion for the days when opening another tab is one step too many. Start and
                stop from the menu bar or tray, keep a Pomodoro going, and fix the day on an editable calendar
                that grows with the window.
              </p>

              <div className="mt-7 grid grid-cols-2 gap-2.5">
                {platforms.map((platform) => {
                  const Icon = platform.icon;
                  return (
                    <div
                      key={platform.name}
                      className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5"
                    >
                      <Icon className="h-4 w-4 text-[#b3a7ff]" aria-hidden />
                      <p className="mt-2.5 text-[12.5px] font-semibold text-white/85">{platform.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-white/35">{platform.detail}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/download"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[13.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden />
                  Download Kairos
                </Link>
                <span className="text-[11px] text-white/35">Free with your Kairos account</span>
              </div>
            </div>

            <div className="relative">
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-8 rounded-full bg-[#6f5ef2]/15 blur-3xl"
              />
              <AppWindow label="Kairos for Mac" className="relative">
                <Image
                  src="/brand/mac-timer.png"
                  alt="Kairos for Mac showing the timer, today summary, and Pomodoro"
                  width={1000}
                  height={700}
                  sizes="(min-width: 1024px) 580px, 100vw"
                  className="h-auto w-full"
                />
              </AppWindow>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section
          id="pricing"
          className="relative scroll-mt-20 border-y border-white/[0.06] bg-white/[0.015] py-24 md:py-32"
          aria-labelledby="pricing-heading"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-80 w-[70%] -translate-x-1/2 rounded-full bg-[#6f5ef2]/10 blur-[120px]"
          />
          <div className="relative mx-auto max-w-6xl px-5 md:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">
                Pricing
              </p>
              <h2
                id="pricing-heading"
                className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.045em] md:text-[46px]"
              >
                Free to start. <span className="text-white/35">Pro when you need more.</span>
              </h2>
              <p className="mt-4 text-[14.5px] leading-7 text-white/50">
                No trial countdown, no credit card to start. Upgrade only when unlimited projects or focus
                blocks start to matter.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
              <div className="relative flex flex-col rounded-3xl border border-white/[0.08] bg-[#0f1014] p-7">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/40">Free</p>
                <p className="mt-4 text-[44px] font-semibold tracking-[-0.05em]">$0</p>
                <p className="mt-1 text-[12.5px] text-white/45">Forever. No card, no expiry.</p>
                <Link
                  href="/signup"
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.04] text-[13px] font-semibold text-white/85 transition-colors hover:bg-white/[0.08]"
                >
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
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8b7cf6]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative flex flex-col rounded-3xl border border-[#8b7cf6]/40 bg-gradient-to-b from-[#17152b] to-[#0f1014] p-7 shadow-[0_30px_90px_-40px_rgba(123,104,242,0.55)]">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#b3a7ff]/50 to-transparent"
                />
                <span className="absolute right-6 top-6 rounded-full border border-[#8b7cf6]/40 bg-[#8b7cf6]/15 px-2.5 py-1 text-[10px] font-semibold text-[#c9c1ff]">
                  Most popular
                </span>
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#b3a7ff]">Kairos Pro</p>
                <p className="mt-4 text-[44px] font-semibold tracking-[-0.05em]">{monthlyPrice}</p>
                <p className="mt-1 text-[12.5px] text-white/45">
                  or {yearlyPrice} billed yearly — cancel anytime.
                </p>
                <Link
                  href="/signup"
                  className="mt-6 inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-white text-[13px] font-semibold text-[#08090b] transition-colors hover:bg-white/90"
                >
                  Start free, upgrade later
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <ul className="mt-7 space-y-3 border-t border-white/[0.08] pt-6 text-[12.5px] text-white/65">
                  {[
                    "Everything in Free",
                    "Unlimited projects and goals",
                    "Pomodoro focus and break cycles",
                    "Advanced analytics and comparisons",
                    "All future Pro features",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#b3a7ff]" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 py-24 md:py-28" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-3xl px-5 md:px-8">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">FAQ</p>
              <h2
                id="faq-heading"
                className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.045em] md:text-[42px]"
              >
                Questions, answered.
              </h2>
              <p className="mt-3 text-[14px] text-white/45">
                What to know about Kairos, privacy, and getting started.
              </p>
            </div>

            <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {linearFaqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[14.5px] font-medium tracking-[-0.01em] text-white/85 transition-colors group-hover:text-white">
                      {faq.question}
                    </h3>
                    <Plus
                      className="h-4 w-4 shrink-0 text-white/35 transition-transform duration-200 group-open:rotate-45 group-hover:text-white/70"
                      aria-hidden
                    />
                  </summary>
                  <p className="mt-3 max-w-2xl pr-8 text-[13px] leading-7 text-white/45">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative overflow-hidden py-24 md:py-32" aria-labelledby="cta-heading">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_100%,rgba(123,104,242,0.26),transparent_70%)]"
          />
          <div className="relative mx-auto max-w-3xl px-5 text-center md:px-8">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.1] bg-white/[0.04] text-[#b3a7ff]">
              <Timer className="h-5 w-5" aria-hidden />
            </div>
            <h2
              id="cta-heading"
              className="mt-6 text-[34px] font-semibold leading-[1.05] tracking-[-0.05em] md:text-[52px]"
            >
              Your week is already happening.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-7 text-white/50">
              Start a timer in the next thirty seconds and see what your week actually looks like.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-[13.5px] font-semibold text-[#08090b] shadow-[0_12px_30px_-10px_rgba(255,255,255,0.35)] transition-colors hover:bg-white/90 sm:w-auto"
              >
                Create your free workspace
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] px-5 text-[13.5px] font-semibold text-white/80 transition-colors hover:border-white/25 hover:text-white sm:w-auto"
              >
                Log in
              </Link>
            </div>
            <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-white/30">
              <Lock className="h-3 w-3" aria-hidden />
              Private by default · No credit card · Cancel anytime
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] bg-[#060708]">
        <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <Link href="/" className="flex items-center gap-2.5" aria-label="Kairos home">
                <Image
                  src="/brand/kairos-mark.png"
                  alt=""
                  width={30}
                  height={30}
                  className="h-[30px] w-[30px] rounded-lg"
                />
                <span className="text-[16px] font-bold tracking-[-0.03em]">kairos</span>
              </Link>
              <p className="mt-3 max-w-xs text-[12px] leading-6 text-white/40">
                A calm time tracker for people who care where their hours go. Built dark-first, made to stay
                out of the way.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.02] px-2.5 py-1 text-[10px] text-white/35">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3ecf8e]" aria-hidden />
                Web · macOS · Windows · Android
              </p>
            </div>

            <nav aria-label="Product">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Product</p>
              <ul className="mt-3 space-y-2 text-[12px] font-medium text-white/50">
                <li><Link href="#features" className="transition-colors hover:text-white">Features</Link></li>
                <li><Link href="#pricing" className="transition-colors hover:text-white">Pricing</Link></li>
                <li><Link href="#themes" className="transition-colors hover:text-white">Themes</Link></li>
                <li><Link href="#faq" className="transition-colors hover:text-white">FAQ</Link></li>
                <li><Link href="/download" className="transition-colors hover:text-white">Desktop apps</Link></li>
                <li><Link href="/download#android" className="transition-colors hover:text-white">Android</Link></li>
              </ul>
            </nav>

            <nav aria-label="Account">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Account</p>
              <ul className="mt-3 space-y-2 text-[12px] font-medium text-white/50">
                <li><Link href="/login" className="transition-colors hover:text-white">Log in</Link></li>
                <li><Link href="/signup" className="transition-colors hover:text-white">Create account</Link></li>
                <li><Link href="/forgot-password" className="transition-colors hover:text-white">Reset password</Link></li>
                <li><Link href="/billing" className="transition-colors hover:text-white">Billing</Link></li>
              </ul>
            </nav>

            <nav aria-label="Elsewhere">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/30">Elsewhere</p>
              <ul className="mt-3 space-y-2 text-[12px] font-medium text-white/50">
                <li>
                  <a href="https://github.com/coder-wolf/kairos" className="transition-colors hover:text-white" rel="noreferrer" target="_blank">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href="https://www.producthunt.com/posts/kairos-21" className="transition-colors hover:text-white" rel="noreferrer" target="_blank">
                    Product Hunt
                  </a>
                </li>
                <li>
                  <a href="mailto:support@kairos-app.live" className="transition-colors hover:text-white">
                    Support
                  </a>
                </li>
                <li>
                  <a href={`${appUrl}/sitemap.xml`} className="transition-colors hover:text-white">
                    Sitemap
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-[11px] text-white/30 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Kairos. Time well spent.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium">
              <Link href="/terms" className="transition-colors hover:text-white/60">Terms</Link>
              <Link href="/privacy" className="transition-colors hover:text-white/60">Privacy</Link>
              <Link href="/refund" className="transition-colors hover:text-white/60">Refund Policy</Link>
              <p className="inline-flex items-center gap-1.5 font-normal">
                <Check className="h-3 w-3 text-[#3ecf8e]" aria-hidden />
                Free forever plan · Pro from {monthlyPrice}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}


export function LinearDownload({
  signedIn,
  basePath = "/preview/linear",
}: {
  signedIn: boolean;
  basePath?: string;
}) {
  const isSignedIn = signedIn;
  const homeHref = basePath || "/";
  const downloadHref = `${basePath}/download` || "/download";

  return (
    <div className="min-h-dvh bg-[#08090b] text-white antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] bg-[#08090b]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <Link href={homeHref} className="flex items-center gap-2.5" aria-label="Kairos home">
            <Image src="/brand/kairos-mark.png" alt="" width={28} height={28} className="h-7 w-7 rounded-[8px]" priority />
            <span className="text-[16px] font-bold tracking-[-0.03em] text-white">kairos</span>
          </Link>
          <nav aria-label="Download navigation" className="hidden items-center gap-7 text-[13px] font-medium text-white/55 md:flex">
            <Link href={`${homeHref}#features`} className="transition-colors hover:text-white">Features</Link>
            <Link href={`${homeHref}#pricing`} className="transition-colors hover:text-white">Pricing</Link>
            <Link href={downloadHref} className="text-white">Download</Link>
            <Link href={`${homeHref}#faq`} className="transition-colors hover:text-white">FAQ</Link>
          </nav>
          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <Link href="/dashboard" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-4 text-[12.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90">
                Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden h-9 items-center rounded-lg px-3 text-[12.5px] font-medium text-white/60 transition-colors hover:text-white sm:inline-flex">
                  Log in
                </Link>
                <Link href="/signup" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-4 text-[12.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="pt-16">
        <section className="relative overflow-hidden">
          <div aria-hidden className="kairos-hero-glow pointer-events-none absolute inset-0" />
          <div aria-hidden className="kairos-grid-lines kairos-grid-lines-fade pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-20 text-center md:px-8 md:pt-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-white/60 backdrop-blur">
              <span className="rounded-full bg-[#8b7cf6]/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#c1b7ff]">
                Download
              </span>
              Free with your Kairos account
            </span>
            <h1 className="mx-auto mt-7 max-w-3xl bg-gradient-to-b from-white via-white to-white/55 bg-clip-text text-[42px] font-semibold leading-[1.04] tracking-[-0.055em] text-transparent md:text-[66px]">
              Kairos, everywhere you work.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-7 text-white/50 md:text-[17px]">
              Start the same timer from a browser tab, your Mac menu bar, the Windows tray, or your Android
              phone. Everything syncs to the same calm workspace.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[13.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90">
                Create free account <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <Link href={homeHref} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-5 text-[13.5px] font-semibold text-white/80 transition-colors hover:border-white/25 hover:text-white">
                Back to overview
              </Link>
            </div>
          </div>
        </section>

        <section className="relative py-12 md:py-16" aria-labelledby="platforms-heading">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#a99cff]">Native downloads</p>
                <h2 id="platforms-heading" className="mt-2 text-[28px] font-semibold tracking-[-0.04em] md:text-[36px]">
                  Pick your platform.
                </h2>
              </div>
              <p className="max-w-md text-[12.5px] leading-6 text-white/40">
                Signed builds. SHA-256 checksums shown for every download. One account works across all of them.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {PLATFORM_DOWNLOADS.map((platform, index) => {
                const Icon = index === 0 ? Laptop : index === 1 ? Monitor : Smartphone;
                return (
                  <article
                    key={platform.id}
                    className={`relative flex flex-col overflow-hidden rounded-2xl border p-6 ${
                      index === 0
                        ? "border-[#8b7cf6]/40 bg-gradient-to-b from-[#17152b] to-[#0f1014] shadow-[0_30px_90px_-40px_rgba(123,104,242,0.5)]"
                        : "border-white/[0.08] bg-[#0f1014]"
                    }`}
                  >
                    <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#7c6df2]/15 blur-3xl" />
                    <div className="relative flex items-start justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#b3a7ff]">
                        <Icon className="h-[18px] w-[18px]" aria-hidden />
                      </span>
                      <span className="rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] text-white/40">
                        v{platform.version} · b{platform.build}
                      </span>
                    </div>
                    <h3 className="relative mt-5 text-[19px] font-semibold tracking-[-0.025em]">{platform.product}</h3>
                    <p className="relative mt-1 text-[12px] text-white/40">{platform.size} · {platform.minOS}</p>
                    <p className="relative mt-0.5 text-[11px] text-white/30">{platform.architecture}</p>
                    <div className="relative mt-6 flex-1" />
                    <a
                      href={platform.url}
                      download
                      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg text-[12.5px] font-semibold transition-colors ${
                        index === 0
                          ? "bg-white text-[#08090b] hover:bg-white/90"
                          : "border border-white/[0.12] bg-white/[0.04] text-white/85 hover:bg-white/[0.08]"
                      }`}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden />
                      {platform.cta}
                    </a>
                    <p className="relative mt-3 truncate font-mono text-[9px] text-white/25" title={platform.sha256}>
                      sha256 {shortHash(platform.sha256)}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0f1014] p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#b3a7ff]">
                  <Globe className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[14px] font-semibold tracking-[-0.02em]">{WEB_APP.product}</p>
                  <p className="mt-0.5 text-[11.5px] text-white/40">Nothing to install — {WEB_APP.detail.toLowerCase()}.</p>
                </div>
              </div>
              <Link href={WEB_APP.url} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.04] px-4 text-[12.5px] font-semibold text-white/85 transition-colors hover:bg-white/[0.08] sm:w-auto">
                {WEB_APP.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </section>

        <section className="border-y border-white/[0.06] bg-white/[0.015] py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <h2 className="text-[24px] font-semibold tracking-[-0.04em] md:text-[30px]">The same calm workspace, on every screen.</h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Timer, title: "Menu bar & tray timer", body: "Start, pause, and switch projects without opening another window." },
                { icon: Flame, title: "Pomodoro cycles", body: "Focus and break blocks with automatic history and presets." },
                { icon: CalendarRange, title: "Editable calendar", body: "A multi-day view that grows with the window and syncs everywhere." },
                { icon: Target, title: "Goals & habits", body: "Keep streaks and targets in view on desktop and mobile." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-xl border border-white/[0.07] bg-[#0f1014] p-5">
                    <Icon className="h-4 w-4 text-[#b3a7ff]" aria-hidden />
                    <h3 className="mt-4 text-[13.5px] font-semibold tracking-[-0.015em]">{item.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-5 text-white/40">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-4 px-5 md:grid-cols-3 md:px-8">
            {[
              { n: "01", title: "Download & install", body: "Grab the build for your platform. The macOS app is a universal DMG; Windows ships as a zip; Android installs from the APK." },
              { n: "02", title: "Sign in once", body: "Use the same Kairos account you use on the web. Projects, sessions, goals, and settings sync automatically." },
              { n: "03", title: "Start the clock", body: "Use the menu bar, tray, widget, or browser. The timer keeps running while you focus on the work." },
            ].map((step) => (
              <div key={step.n} className="rounded-2xl border border-white/[0.07] bg-[#0f1014] p-6">
                <span className="font-mono text-[11px] font-semibold text-[#a99cff]">{step.n}</span>
                <h3 className="mt-3 text-[15px] font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-2 text-[12.5px] leading-6 text-white/45">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden py-20 md:py-24">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_100%,rgba(123,104,242,0.26),transparent_70%)]" />
          <div className="relative mx-auto max-w-3xl px-5 text-center md:px-8">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.1] bg-white/[0.04] text-[#b3a7ff]">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-5 text-[32px] font-semibold leading-[1.06] tracking-[-0.05em] md:text-[44px]">
              Private by default. Fast on every platform.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[14px] leading-7 text-white/50">
              No ads, no screen recording, no keystroke tracking. Just the timer you started, synced to the
              places you work.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/signup" className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-[13.5px] font-semibold text-[#08090b] transition-colors hover:bg-white/90">
                Create your free workspace <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              <Link href={downloadHref} className="inline-flex h-11 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.03] px-5 text-[13.5px] font-semibold text-white/80 transition-colors hover:border-white/25 hover:text-white">
                Back to top
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] bg-[#060708]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-5 py-8 text-[11px] text-white/30 md:flex-row md:items-center md:px-8">
          <div className="flex items-center gap-2.5">
            <Image src="/brand/kairos-mark.png" alt="" width={24} height={24} className="h-6 w-6 rounded-md" />
            <span className="font-semibold text-white/55">kairos</span>
            <span>© {new Date().getFullYear()} Kairos. Time well spent.</span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium">
            <Link href={homeHref} className="transition-colors hover:text-white/60">Overview</Link>
            <Link href={`${homeHref}#pricing`} className="transition-colors hover:text-white/60">Pricing</Link>
            <Link href="/terms" className="transition-colors hover:text-white/60">Terms</Link>
            <Link href="/privacy" className="transition-colors hover:text-white/60">Privacy</Link>
            <Link href="/refund" className="transition-colors hover:text-white/60">Refund Policy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
