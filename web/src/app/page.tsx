import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import analyticsShot from "../../docs/screenshots/analytics.png";
import calendarShot from "../../docs/screenshots/calendar.png";
import dashboardShot from "../../docs/screenshots/dashboard.png";
import goalsShot from "../../docs/screenshots/goals.png";
import timerShot from "../../docs/screenshots/timer.png";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";
import {
  BarChart3,
  BatteryFull,
  Bluetooth,
  CalendarRange,
  Check,
  Download,
  Flame,
  Headphones,
  Heart,
  Laptop,
  Lock,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Wifi,
  X,
} from "lucide-react";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://kairos-app.live";
const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";
const yearlyPrice = process.env.NEXT_PUBLIC_PRO_YEARLY_PRICE || "$60/yr";

export const metadata: Metadata = {
  title: "Kairos — Time tracking that respects your focus",
  description:
    "Kairos is a calm, dark-mode-first time tracker with one-click timers, a drag-and-drop week calendar, time-based goals, a built-in Pomodoro, and honest analytics. Free to start, no credit card required.",
  keywords: [
    "time tracker",
    "time tracking app",
    "pomodoro timer",
    "time blocking calendar",
    "productivity app",
    "goal tracking",
    "freelance time tracking",
    "personal time management",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Kairos",
    title: "Kairos — Time tracking that respects your focus",
    description:
      "One-click timers, a drag-and-drop week calendar, goals that roll up across projects, and Pomodoro focus blocks. Free to start.",
    images: [
      {
        url: "/og-kairos.png",
        width: 1200,
        height: 630,
        alt: "Kairos dashboard showing time tracked, goals, and projects",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kairos — Time tracking that respects your focus",
    description:
      "One-click timers, a drag-and-drop week calendar, goals that roll up across projects, and Pomodoro focus blocks. Free to start.",
    images: ["/og-kairos.png"],
  },
};

const features = [
  {
    icon: Timer,
    title: "One-click timers",
    body: "Start tracking in a second. Pause, resume, or switch projects mid-session without losing a second of the clock.",
  },
  {
    icon: CalendarRange,
    title: "Drag-and-drop calendar",
    body: "Draw a block to add time, drag it to move it, right-click to edit. Fixing your week takes seconds, not spreadsheets.",
  },
  {
    icon: Target,
    title: "Goals that roll up",
    body: "Set daily, weekly, or monthly targets across several projects. Progress, pace, and streaks update automatically.",
  },
  {
    icon: Flame,
    title: "Pomodoro built in",
    body: "Run focus and break cycles beside your normal timer, then see every completed block in your history.",
  },
  {
    icon: BarChart3,
    title: "Analytics with context",
    body: "Compare periods, spot your strongest days, and see where hours actually went — down to the minute.",
  },
  {
    icon: ShieldCheck,
    title: "Calm and private",
    body: "Dark mode by default, no gamified noise, and your data stays inside your own workspace.",
  },
];

const faqs = [
  {
    question: "is kairos free?",
    answer:
      "Yes. The free plan includes core time tracking, a full calendar and history, up to 5 active projects, and 3 active goals. Pro removes those limits and adds Pomodoro and advanced analytics.",
  },
  {
    question: "do i need to install anything?",
    answer:
      "No. Kairos runs entirely in your browser on desktop, tablet, and phone. There are also native Mac, Windows, and Android apps if you want a menu bar or tray timer, Pomodoro, and a multi-day calendar without another tab.",
  },
  {
    question: "how is kairos different from other time trackers?",
    answer:
      "Kairos is built around calm precision: one-click timers that never block you on a project choice, a drag-and-drop week calendar for fixing entries after the fact, and goals that roll up across nested projects automatically.",
  },
  {
    question: "does kairos include a pomodoro timer?",
    answer:
      "Yes. Pro includes focus and break cycles with custom durations, presets, and automatic history. If a Pomodoro is running, the timer page opens straight into it.",
  },
  {
    question: "can i edit time entries after tracking them?",
    answer:
      "Every entry can be edited, moved, or deleted. Drag blocks on the week calendar, right-click for actions, or open an entry to change its project, start time, duration, or notes.",
  },
  {
    question: "is my data private?",
    answer:
      "Your sessions, projects, and goals belong to your workspace. Kairos does not sell your data, and exports are available whenever you want a copy.",
  },
];

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Kairos",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Time Tracking",
  operatingSystem: "Web, macOS, Windows, Android",
  url: appUrl,
  image: `${appUrl}/og-kairos.png`,
  description:
    "A calm, dark-mode-first time tracker with one-click timers, a drag-and-drop week calendar, time-based goals, Pomodoro focus blocks, and honest analytics.",
  featureList: features.map((feature) => feature.title),
  offers: [
    {
      "@type": "Offer",
      name: "Free",
      price: "0",
      priceCurrency: "USD",
      description: "Core time tracking with up to 5 active projects and 3 active goals.",
      url: `${appUrl}/signup`,
    },
    {
      "@type": "Offer",
      name: "Pro",
      price: monthlyPrice.replace(/[^0-9.]/g, "") || "6",
      priceCurrency: "USD",
      description: "Unlimited projects and goals, Pomodoro, and advanced analytics.",
      url: `${appUrl}/billing`,
    },
  ],
  publisher: {
    "@type": "Organization",
    name: "Kairos",
    url: appUrl,
    logo: `${appUrl}/brand/kairos-mark.png`,
  },
};

const macSoftwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Kairos for Mac",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "macOS 14 or later",
  softwareVersion: MAC_DOWNLOAD.version,
  downloadUrl: `${appUrl}${MAC_DOWNLOAD.url}`,
  url: `${appUrl}/download`,
  image: `${appUrl}/brand/mac-timer.png`,
  description:
    "A native macOS companion with a menu bar timer, Pomodoro, and an editable 3, 5, or 7-day calendar.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    description: "Free download. A Kairos account is required.",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Kairos",
  url: appUrl,
  description: "Time tracking that respects your focus.",
  inLanguage: "en",
};

const featureRows = [
  {
    bubble: "kairos, start a timer",
    heading: "just start the thing",
    body: "Pick a project or don’t. Kairos starts the clock first and asks questions later — pause, resume, or switch projects mid-session without losing a second.",
    image: timerShot,
    title: "Timer — Kairos",
    caption: "timer.png",
    alt: "Kairos timer with a running session, project selector, and session details",
  },
  {
    bubble: "show me my week",
    heading: "fix your week in seconds",
    body: "Drag empty space to create an entry, drag a block to move it, right-click for actions. Your whole week stays readable at a glance, with second-level detail when you need it.",
    image: calendarShot,
    title: "Calendar — Kairos",
    caption: "calendar.png",
    alt: "Kairos week calendar with color-coded time blocks across Monday to Sunday",
  },
  {
    bubble: "how are my habits?",
    heading: "goals that keep up",
    body: "Set daily, weekly, or monthly targets across several projects. Streaks, pace, and the monthly rhythm grid update automatically — whether you’re on track or need to catch up.",
    image: goalsShot,
    title: "Goals & Habits — Kairos",
    caption: "goals.png",
    alt: "Kairos goals and habits page with monthly rhythm, streaks, and progress",
  },
  {
    bubble: "where did the time go?",
    heading: "see the real shape of it",
    body: "Compare periods, spot your strongest days, and see where hours actually went — down to the minute, without turning tracking into a second job.",
    image: analyticsShot,
    title: "Analytics — Kairos",
    caption: "analytics.png",
    alt: "Kairos analytics with tracked hours, daily average, active days, and a time trend chart",
  },
];

const calendarColumns = [
  [
    { color: "#8ebcff", height: 26 },
    { color: "#b9a6ff", height: 16 },
  ],
  [
    { color: "#90d7a0", height: 18 },
    { color: "#8ebcff", height: 24 },
  ],
  [
    { color: "#ffc680", height: 30 },
    { color: "#ff9eb5", height: 12 },
  ],
  [
    { color: "#b9a6ff", height: 22 },
    { color: "#90d7a0", height: 18 },
  ],
  [{ color: "#8ebcff", height: 14 }],
  [{ color: "#ff9eb5", height: 20 }],
  [{ color: "#ffc680", height: 12 }],
];

const habitDots = new Set([0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 14, 15, 17, 18, 19, 20, 22]);

const wallTones = [
  "bg-[#f1d7dc]",
  "bg-[#dbe7fa]",
  "bg-[#d9ebd8]",
  "bg-[#f3e5c8]",
  "bg-[#e6dff7]",
  "bg-[#f3d8cf]",
];

const wallRotations = [
  "lg:-rotate-[0.6deg]",
  "lg:rotate-[0.5deg]",
  "lg:-rotate-[0.35deg]",
  "lg:rotate-[0.6deg]",
  "lg:-rotate-[0.45deg]",
  "lg:rotate-[0.35deg]",
];

const WAVE_BARS = [6, 10, 14, 8, 18, 12, 6, 16, 9, 13, 7, 15, 10, 5];

function TrafficLights() {
  return (
    <span className="flex items-center gap-[5px]" aria-hidden>
      <span className="h-[8px] w-[8px] rounded-full border border-[#e0443e] bg-[#ff5f57]" />
      <span className="h-[8px] w-[8px] rounded-full border border-[#dea123] bg-[#febc2e]" />
      <span className="h-[8px] w-[8px] rounded-full border border-[#1aab29] bg-[#28c840]" />
    </span>
  );
}

function WindowChrome({
  title,
  children,
  tone = "bg-[#ededed]",
  bodyClassName = "bg-white",
  className = "",
  titleClassName = "text-black/40",
  showClose = true,
}: {
  title?: string;
  children: React.ReactNode;
  tone?: string;
  bodyClassName?: string;
  className?: string;
  titleClassName?: string;
  showClose?: boolean;
}) {
  return (
    <div
      className={`kairos-window-shadow overflow-hidden rounded-[12px] border border-black/20 bg-white ${className}`}
    >
      <div className={`relative flex h-[30px] items-center px-2.5 ${tone}`}>
        <TrafficLights />
        {title ? (
          <span
            className={`pointer-events-none absolute inset-x-10 truncate text-center text-[10px] font-medium tracking-[0.01em] ${titleClassName}`}
          >
            {title}
          </span>
        ) : null}
        {showClose ? (
          <X className={`ml-auto h-3 w-3 opacity-50 ${titleClassName}`} aria-hidden />
        ) : (
          <span className="ml-auto" />
        )}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}

function ScreenshotWindow({
  src,
  alt,
  title,
  caption,
  className = "",
  bodyClassName = "relative bg-black",
  priority = false,
  sizes,
  overlay,
}: {
  src: StaticImageData | string;
  alt: string;
  title: string;
  caption?: string;
  className?: string;
  bodyClassName?: string;
  priority?: boolean;
  sizes?: string;
  overlay?: React.ReactNode;
}) {
  return (
    <figure className={className}>
      <WindowChrome title={title} className="rounded-[14px]" bodyClassName={bodyClassName}>
        {typeof src === "string" ? (
          <Image src={src} alt={alt} width={1000} height={700} sizes={sizes} className="h-auto w-full" />
        ) : (
          <Image
            src={src}
            alt={alt}
            priority={priority}
            placeholder="blur"
            sizes={sizes ?? "(min-width: 1024px) 600px, 100vw"}
            className="h-auto w-full"
          />
        )}
        {overlay}
      </WindowChrome>
      {caption ? (
        <figcaption className="mt-2.5 text-center font-mono text-[10.5px] text-black/35">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function StickyNote({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[2px] bg-[#3b82f6] px-1.5 pb-1.5 pt-1 shadow-[0_2px_7px_rgba(0,0,0,0.18)] ${className}`}
    >
      <div className="h-1.5 rounded-[1px] bg-black/15" />
      <p className="mt-1.5 whitespace-nowrap text-center font-serif text-[12px] italic leading-none text-white">
        {children}
      </p>
    </div>
  );
}

function DesktopFolder({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative block h-[34px] w-[44px] ${className}`}>
      <span className="absolute left-0 top-0 h-[9px] w-[19px] rounded-t-[4px] border border-b-0 border-white/60 bg-[#7ac8ff]" />
      <span className="absolute inset-x-0 bottom-0 top-[5px] rounded-[5px] border border-white/60 bg-gradient-to-b from-[#92d4ff] to-[#49a6f5] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_3px_8px_rgba(20,90,170,0.25)]" />
    </span>
  );
}

function DesktopTrash({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative block h-[42px] w-[34px] ${className}`}>
      <span className="absolute left-[7px] top-[4px] h-[5px] w-[8px] rotate-[-14deg] rounded-[2px] bg-[#ffd45c]" />
      <span className="absolute right-[6px] top-[3px] h-[5px] w-[8px] rotate-[18deg] rounded-[2px] bg-[#8fd0ff]" />
      <span className="absolute inset-x-0 bottom-0 top-[8px] rounded-b-[7px] border border-white/70 bg-gradient-to-b from-white/85 to-[#c7c7c7]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_8px_rgba(0,0,0,0.12)]" />
      <span className="absolute left-[-2px] right-[-2px] top-0 h-[9px] rounded-full border border-white/80 bg-gradient-to-b from-white to-[#d9d9d9] shadow-[0_2px_4px_rgba(0,0,0,0.12)]" />
      <span className="absolute left-[11px] top-[13px] h-[20px] w-[1.5px] rotate-[-7deg] rounded-full bg-black/10" />
      <span className="absolute right-[11px] top-[13px] h-[20px] w-[1.5px] rotate-[7deg] rounded-full bg-black/10" />
    </span>
  );
}

function MiniTimerWindow({ className = "" }: { className?: string }) {
  return (
    <WindowChrome title="Timer" className={className}>
      <div className="bg-[#e8f2ff] p-3">
        <div className="flex items-center justify-between text-[8px] font-semibold text-black/45">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#30c46c]" />
            focus
          </span>
          <span>startup work</span>
        </div>
        <p className="mt-2 text-center font-mono text-[22px] font-medium tracking-[-0.05em] text-[#0f172a]">
          00:24:18
        </p>
        <div className="mt-2.5 flex items-center justify-center gap-2">
          <span className="kairos-glossy-blue inline-flex h-6 items-center rounded-full px-3 text-[8.5px] font-semibold text-black">
            pause
          </span>
          <span className="kairos-glossy-white inline-flex h-6 items-center rounded-full px-3 text-[8.5px] font-semibold text-black">
            stop
          </span>
        </div>
      </div>
    </WindowChrome>
  );
}

function MiniCalendarWindow({ className = "" }: { className?: string }) {
  return (
    <WindowChrome title="Calendar" className={className}>
      <div className="bg-[#fff5ec] p-3">
        <div className="flex items-center justify-between text-[8px] font-semibold text-black/45">
          <span>this week</span>
          <span>17h</span>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[6.5px] font-semibold text-black/35">
          {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
            <span key={`${day}-${i}`}>{day}</span>
          ))}
        </div>
        <div className="mt-1.5 flex items-start gap-1">
          {calendarColumns.map((blocks, i) => (
            <div key={i} className="flex h-[44px] flex-1 flex-col gap-1">
              {blocks.map((block, j) => (
                <span
                  key={j}
                  className="block w-full rounded-[2px]"
                  style={{ backgroundColor: block.color, height: `${Math.min(block.height, 30)}px` }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </WindowChrome>
  );
}

function MiniGoalsWindow({ className = "" }: { className?: string }) {
  return (
    <WindowChrome title="Habits" className={className}>
      <div className="bg-[#eff9f1] p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[9.5px] font-semibold text-black/80">read every day</p>
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[8px] font-medium text-[#d98016]">
            <Flame className="h-2.5 w-2.5" aria-hidden /> 1 day
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/10">
          <div className="h-full w-[62%] rounded-full bg-[#36c46c]" />
        </div>
        <div className="mt-2.5 grid grid-cols-12 gap-[3px]">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 rounded-[2px] ${habitDots.has(i) ? "bg-[#3bc56f]" : "bg-black/10"}`}
            />
          ))}
        </div>
      </div>
    </WindowChrome>
  );
}

function MiniStatsWindow({ className = "" }: { className?: string }) {
  return (
    <WindowChrome title="Analytics" className={className}>
      <div className="bg-[#f3f0ff] p-3">
        <div className="flex items-center justify-between text-[8px] font-semibold text-black/45">
          <span>this week</span>
          <span className="text-[11px] text-black/80">17h</span>
        </div>
        <div className="mt-2 flex h-[46px] items-end gap-1.5">
          {[60, 78, 45, 68, 92, 32, 22].map((height, i) => (
            <span
              key={i}
              className="flex-1 rounded-t-[3px]"
              style={{
                height: `${height}%`,
                background:
                  i < 5
                    ? "linear-gradient(180deg,#9b8cff,#7b68f2)"
                    : "rgba(123,104,242,0.22)",
              }}
            />
          ))}
        </div>
      </div>
    </WindowChrome>
  );
}

function Waveform({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center gap-[3px] ${className}`}>
      {WAVE_BARS.map((height, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full ${i % 3 === 0 ? "bg-black/55" : "bg-black/15"}`}
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
}

function BrickStairs({ side }: { side: "left" | "right" }) {
  const counts =
    side === "left"
      ? [3, 5, 8, 10, 12, 10, 8, 7, 6, 5, 4]
      : [4, 6, 8, 10, 12, 10, 8, 7, 6, 5, 3];

  return (
    <div aria-hidden className={`flex items-end gap-[4px] ${side === "right" ? "flex-row-reverse" : ""}`}>
      {counts.map((count, ci) => {
        const hue =
          side === "left"
            ? 240 + (ci / Math.max(counts.length - 1, 1)) * 72
            : 102 - (ci / Math.max(counts.length - 1, 1)) * 42;
        return (
          <div key={ci} className="flex flex-col gap-[3px]">
            {Array.from({ length: count }).map((_, ri) => (
              <span
                key={ri}
                className="block h-[11px] w-[21px] rounded-[4px] border border-white/35"
                style={{
                  background: `linear-gradient(180deg, hsl(${hue} 90% 84%) 0%, hsl(${hue} 78% 69%) 100%)`,
                  opacity: 0.9,
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

const KAIROS_GLYPHS: Record<string, string[]> = {
  k: ["10000", "10010", "10100", "11000", "10100", "10010", "10001"],
  a: ["01110", "10001", "00001", "01111", "10001", "10001", "01111"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  r: ["00000", "10110", "11001", "10000", "10000", "10000", "10000"],
  o: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  s: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
};

function BrickWordmark() {
  return (
    <div aria-hidden className="flex items-end gap-[clamp(4px,0.5vw,10px)]">
      {"kairos".split("").map((letter, gi) => (
        <div key={`${letter}-${gi}`} className="grid grid-cols-5 gap-[clamp(2px,0.25vw,4px)]">
          {KAIROS_GLYPHS[letter].flatMap((row, ri) =>
            row.split("").map((bit, ci) => (
              <span
                key={`${ri}-${ci}`}
                className={`kairos-brick ${bit === "1" ? "" : "opacity-0"}`}
              />
            )),
          )}
        </div>
      ))}
    </div>
  );
}

function CloudSkyBackground() {
  return <div aria-hidden className="kairos-clouds pointer-events-none absolute inset-0" />;
}

export default async function HomePage() {
  const session = await getSession();
  const signedInUser = session
    ? await db.user.findUnique({ where: { id: session.userId }, select: { id: true } })
    : null;
  const isSignedIn = Boolean(signedInUser);

  return (
    <div className="kairos-landing min-h-dvh overflow-x-hidden bg-[#f5f5f5] text-[#0a0a0a]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([websiteJsonLd, softwareJsonLd, macSoftwareJsonLd, faqJsonLd]),
        }}
      />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#2f7df6] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Desktop menu bar */}
      <header className="sticky top-0 z-50 h-[52px] border-b border-black/[0.07] bg-white/80 backdrop-blur-xl">
        <div className="relative mx-auto grid h-full max-w-[1440px] grid-cols-2 items-center px-4 md:px-6 lg:grid-cols-3">
          <nav aria-label="Main navigation" className="hidden items-center gap-4 text-[12px] font-medium text-black/70 lg:flex lg:gap-5">
            <Link href="/#features" className="transition-colors hover:text-black">features</Link>
            <Link href="/#pricing" className="transition-colors hover:text-black">pricing</Link>
            <Link href="/#details" className="transition-colors hover:text-black">details</Link>
            <Link href="/download" className="transition-colors hover:text-black">download</Link>
            <Link href="/#faq" className="hidden transition-colors hover:text-black lg:inline">faq</Link>
          </nav>
          <Link href="/" aria-label="Kairos home" className="justify-self-start lg:justify-self-center">
            <Image
              src="/brand/kairos-mark.png"
              alt=""
              width={26}
              height={26}
              className="h-[24px] w-[24px] rounded-[7px] shadow-sm"
              priority
            />
          </Link>
          <div className="flex items-center justify-end justify-self-end gap-3">
            <div className="hidden items-center gap-2.5 text-black/55 xl:flex" aria-hidden>
              <Wifi className="h-3.5 w-3.5" />
              <Headphones className="h-3.5 w-3.5" />
              <Bluetooth className="h-3.5 w-3.5" />
              <BatteryFull className="h-4 w-4" />
              <span className="ml-1 font-mono text-[11px] tabular-nums text-black/65">9:41 AM</span>
            </div>
            {isSignedIn ? (
              <Link href="/dashboard" className="text-[12.5px] font-semibold text-[#2f7df6] hover:underline">
                open kairos
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden text-[12px] font-medium text-black/55 hover:text-black sm:inline">
                  log in
                </Link>
                <Link href="/signup" className="text-[12.5px] font-semibold text-[#2f7df6] hover:underline">
                  start free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="kairos-dots">
        {/* Desktop hero */}
        <section className="relative overflow-hidden" aria-labelledby="hero-heading">
          <div className="relative mx-auto max-w-[1440px] px-4 pb-16 pt-4 sm:px-6 lg:pb-24">
            <div className="relative min-h-0 lg:min-h-[590px]">
              {/* Floating desktop windows (desktop only) */}
              <div aria-hidden className="pointer-events-none hidden lg:block">
                <div className="absolute left-[2.5%] top-[18px] w-[215px] -rotate-[2.5deg]">
                  <MiniCalendarWindow />
                  <p className="mt-2 text-center font-mono text-[10.5px] text-black/35">calendar.png</p>
                </div>
                <div className="absolute left-[8.5%] top-[248px] w-[205px] rotate-[1.5deg]">
                  <MiniStatsWindow />
                  <p className="mt-2 text-center font-mono text-[10.5px] text-black/35">analytics.png</p>
                </div>
                <div className="absolute left-[27%] top-[2px] w-[184px] -rotate-[1deg]">
                  <MiniTimerWindow />
                  <p className="mt-2 text-center font-mono text-[10.5px] text-black/35">timer.png</p>
                </div>
                <div className="absolute right-[3%] top-[20px] w-[224px] rotate-[2deg]">
                  <MiniGoalsWindow />
                  <p className="mt-2 text-center font-mono text-[10.5px] text-black/35">goals.png</p>
                </div>
                <div className="absolute right-[10%] top-[250px] w-[166px] -rotate-[1.5deg]">
                  <ScreenshotWindow
                    src="/brand/mac-timer.png"
                    alt=""
                    title="Kairos for Mac"
                    sizes="200px"
                  />
                  <p className="-mt-0.5 text-center font-mono text-[10.5px] text-black/35">mac-timer.png</p>
                </div>

                <StickyNote className="absolute left-[21%] top-[6px] -rotate-[5deg]">kairos</StickyNote>
                <StickyNote className="absolute right-[20%] top-[120px] rotate-[4deg] bg-[#ef4444]">
                  time well spent
                </StickyNote>
                <div className="absolute left-[24%] top-[296px] -rotate-[6deg]">
                  <DesktopFolder />
                </div>
                <div className="absolute left-[13%] top-[455px] hidden xl:block">
                  <DesktopTrash />
                </div>
                <div className="absolute right-[24%] top-[392px] rotate-[7deg]">
                  <DesktopFolder />
                </div>
                <span className="absolute left-[35%] top-[185px] text-[22px] text-[#f0a500]">✦</span>
                <span className="absolute right-[31%] top-[210px] text-[18px] font-medium text-black/35">⌘</span>
                <span className="absolute left-[3%] top-[455px] text-[19px] font-medium text-black/30">(⌘_⌘)</span>
              </div>

              {/* Hero copy */}
              <div className="relative z-20 mx-auto flex max-w-3xl flex-col items-center pt-10 text-center sm:pt-14 lg:pt-[204px]">
                <h1
                  id="hero-heading"
                  className="text-[clamp(4.2rem,10.5vw,9.5rem)] font-bold leading-[0.88] tracking-[-0.075em] text-[#0a0a0a]"
                >
                  kairos
                </h1>
                <p className="mt-5 max-w-xl text-[17px] font-medium leading-snug tracking-[-0.015em] text-black/85 md:text-[19px]">
                  time tracking that respects your focus
                </p>
                <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
                  <Link
                    href="/signup"
                    className="kairos-glossy-blue inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full px-7 text-[14px] font-semibold text-black transition-transform sm:w-auto"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                    start tracking free
                  </Link>
                  <Link
                    href="/download"
                    className="kairos-glossy-white inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full px-7 text-[14px] font-semibold text-black transition-transform sm:w-auto"
                  >
                    <Download className="h-4 w-4" aria-hidden />
                    download for desktop
                  </Link>
                </div>
                <div className="mt-4 flex flex-col items-center justify-center gap-1 text-[10.5px] leading-4 text-black/35 sm:flex-row sm:gap-10">
                  <span>free to start · no credit card</span>
                  <span>macOS {MAC_DOWNLOAD.size} · Windows · Android</span>
                </div>
              </div>
            </div>

            {/* Mobile mini windows */}
            <div aria-hidden className="mx-auto mt-8 grid max-w-xl grid-cols-2 gap-3 sm:gap-4 lg:hidden">
              <div className="rotate-[-1.5deg]">
                <MiniCalendarWindow />
              </div>
              <div className="rotate-[1.5deg]">
                <MiniTimerWindow />
              </div>
            </div>

            {/* Big central app window */}
            <div className="relative mx-auto mt-8 max-w-[900px] lg:mt-2">
              <ScreenshotWindow
                src={dashboardShot}
                alt="Kairos home dashboard showing projects, weekly time tracked, and habit streaks"
                title="Home — Kairos"
                caption="dashboard.png"
                priority
                sizes="(min-width: 1024px) 900px, 100vw"
                className="relative z-10"
                overlay={
                  <div className="absolute inset-0 flex items-center justify-center p-4">
                    <Link
                      href="/signup"
                      className="kairos-glossy-blue inline-flex h-[48px] whitespace-nowrap items-center gap-2 rounded-full px-7 text-[14px] font-semibold text-black shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition-transform hover:scale-[1.02]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                      start tracking free
                    </Link>
                  </div>
                }
              />
            </div>
          </div>
        </section>

        {/* Feature stories */}
        <section id="features" className="scroll-mt-16 py-12 md:py-20" aria-label="Kairos features">
          <div className="mx-auto max-w-5xl space-y-24 px-5 md:space-y-36 md:px-8">
            {featureRows.map((row, index) => {
              const reversed = index % 2 === 1;
              return (
                <div
                  key={row.bubble}
                  className="grid items-center gap-10 md:grid-cols-2 md:gap-14"
                >
                  <div className={reversed ? "md:order-2 md:pl-4" : "md:pr-4"}>
                    <Waveform className={reversed ? "md:ml-auto md:justify-end" : ""} />
                    <div className={`relative mt-5 inline-flex ${reversed ? "md:float-right" : ""}`}>
                      <span className="kairos-bubble relative inline-flex rounded-[18px] px-4 py-2 text-[16px] font-medium tracking-[-0.01em] text-black">
                        {row.bubble}
                      </span>
                    </div>
                    <div className={`clear-both ${reversed ? "md:text-right" : ""}`}>
                      <h2 className="mt-7 text-[22px] font-semibold leading-tight tracking-[-0.025em] text-black md:text-[24px]">
                        {row.heading}
                      </h2>
                      <p
                        className={`mt-2.5 max-w-sm text-[13.5px] leading-[1.65] text-black/50 ${
                          reversed ? "md:ml-auto" : ""
                        }`}
                      >
                        {row.body}
                      </p>
                    </div>
                  </div>
                  <div className={reversed ? "md:order-1" : ""}>
                    <ScreenshotWindow
                      src={row.image}
                      alt={row.alt}
                      title={row.title}
                      caption={row.caption}
                      sizes="(min-width: 768px) 480px, 100vw"
                      className={index % 2 === 0 ? "md:rotate-[-0.6deg]" : "md:rotate-[0.6deg]"}
                    />
                  </div>
                </div>
              );
            })}

            {/* Desktop & mobile apps */}
            <div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
              <div className="md:order-2 md:pl-4">
                <Waveform className="md:ml-auto md:justify-end" />
                <div className="relative mt-5 inline-flex md:float-right">
                  <span className="kairos-bubble relative inline-flex rounded-[18px] px-4 py-2 text-[16px] font-medium tracking-[-0.01em] text-black">
                    your timer, one keystroke away
                  </span>
                </div>
                <div className="clear-both md:text-right">
                  <h2 className="mt-7 text-[22px] font-semibold leading-tight tracking-[-0.025em] text-black md:text-[24px]">
                    on your desktop &amp; phone too
                  </h2>
                  <p className="ml-auto mt-2.5 max-w-sm text-[13.5px] leading-[1.65] text-black/50">
                    A small native companion for the days when opening another tab is one step too many. Start and
                    stop from the menu bar or tray, run a Pomodoro, and fix the day on an editable calendar. Same
                    account everywhere.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-black/45 md:justify-end">
                    <span className="inline-flex items-center gap-1.5">
                      <Laptop className="h-3.5 w-3.5" aria-hidden /> macOS {MAC_DOWNLOAD.size}
                    </span>
                    <span>Windows {WINDOWS_DOWNLOAD.size}</span>
                    <span>Android {ANDROID_DOWNLOAD.size}</span>
                  </div>
                  <Link
                    href="/download"
                    className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#2f7df6] hover:underline md:justify-end"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden />
                    download kairos
                  </Link>
                </div>
              </div>
              <div className="md:order-1">
                <ScreenshotWindow
                  src="/brand/mac-timer.png"
                  alt="Kairos for Mac showing the timer, today summary, and Pomodoro"
                  title="Kairos for Mac"
                  caption="mac-timer.png"
                  sizes="(min-width: 768px) 480px, 100vw"
                  className="md:rotate-[-0.6deg]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* The dream / notes window */}
        <section className="relative overflow-hidden py-16 md:py-24" aria-labelledby="dream-heading">
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[31%] items-center pl-2 xl:flex">
            <BrickStairs side="left" />
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[31%] items-center justify-end pr-2 xl:flex">
            <BrickStairs side="right" />
          </div>

          <div className="relative z-10 mx-auto max-w-5xl px-5">
            <div className="flex justify-center">
              <span className="rounded-full border border-black/20 bg-white/55 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-black/55">
                the dream
              </span>
            </div>
            <h2 id="dream-heading" className="sr-only">
              The dream behind Kairos
            </h2>
            <div className="relative mx-auto mt-6 max-w-[560px]">
              <div className="pointer-events-none absolute -left-12 top-14 hidden rotate-[-8deg] text-[28px] drop-shadow-sm sm:block">
                🧘
              </div>
              <div className="pointer-events-none absolute -right-12 top-28 hidden rotate-[8deg] text-[26px] drop-shadow-sm sm:block">
                🗂️
              </div>
              <WindowChrome
                title="notes"
                tone="bg-[#e7dfc5]"
                className="rounded-[12px]"
                bodyClassName="bg-white"
              >
                <div className="space-y-4 px-7 py-7 text-[16px] leading-[1.65] tracking-[-0.01em] text-black/65">
                  <p>
                    we all have the same 24 hours. yet most of us never see where they actually go.
                  </p>
                  <p>we think that’s an interface problem.</p>
                  <p>
                    so kairos starts the clock in one click, lets you fix your week by dragging blocks around,
                    and rolls goals up across everything you’re already working on. time tracking should feel
                    like{" "}
                    <mark className="bg-[#fff2a8] px-0.5 text-black/85">
                      a quiet desk, not a spreadsheet with a stopwatch.
                    </mark>
                  </p>
                  <p>
                    it’s early! try it for a week and see what your hours actually look like.
                    <span className="ml-0.5 inline-block h-[18px] w-[2px] translate-y-[3px] animate-pulse bg-black/70" />
                  </p>
                </div>
                <div className="flex items-end justify-between gap-4 px-7 pb-7">
                  <div className="flex items-center gap-3">
                    <Image
                      src="/brand/kairos-mark.png"
                      alt=""
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-[13px] font-semibold text-black/85">kairos</p>
                      <p className="text-[11px] text-black/40">time well spent</p>
                    </div>
                  </div>
                  <span className="font-serif text-[26px] italic leading-none tracking-[-0.03em] text-black/80">
                    kairos
                  </span>
                </div>
              </WindowChrome>
            </div>
            <div className="mx-auto mt-14 max-w-4xl border-t border-dashed border-black/15" />
          </div>
        </section>

        {/* Details / feature windows wall */}
        <section id="details" className="scroll-mt-16 py-16 md:py-24" aria-labelledby="details-heading">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="relative overflow-hidden text-center">
              <span className="relative z-10 inline-flex rounded-full border border-black/20 bg-white/55 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-black/55">
                the details
              </span>
              <div className="relative mt-5 flex items-center justify-center">
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[clamp(2.6rem,7vw,5.4rem)] font-bold tracking-[-0.055em] text-black/[0.08]"
                >
                  time well spent · time well spent · time well spent
                </span>
                <h2
                  id="details-heading"
                  className="relative z-10 max-w-3xl text-[clamp(2rem,4.6vw,3.7rem)] font-bold leading-[1.05] tracking-[-0.05em] text-black"
                >
                  everything you need, nothing you don’t
                </h2>
              </div>
            </div>

            <div className="mx-auto mt-12 max-w-5xl columns-1 gap-4 md:columns-2 lg:columns-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className={`mb-4 break-inside-avoid transition-transform duration-300 hover:!rotate-0 ${wallRotations[index]}`}
                  >
                    <WindowChrome
                      title="kairos.app"
                      tone={wallTones[index]}
                      className="rounded-[12px]"
                      bodyClassName="bg-white"
                    >
                      <div className="p-4">
                        <div className="flex items-start gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#111827] text-white">
                            <Icon className="h-4 w-4" aria-hidden />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-black/90">
                              {feature.title}
                            </p>
                            <p className="text-[11.5px] text-black/40">@kairos</p>
                          </div>
                        </div>
                        <p className="mt-3 text-[13px] leading-[1.6] text-black/75">{feature.body}</p>
                        <div className="mt-4 flex items-center justify-between text-[10.5px] text-black/35">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="h-3 w-3" aria-hidden /> built in
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Heart className="h-3 w-3" aria-hidden /> free to start
                          </span>
                        </div>
                      </div>
                    </WindowChrome>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Banner strip */}
        <section className="py-8 md:py-12" aria-label="Start tracking">
          <div className="mx-auto max-w-5xl px-5 md:px-8">
            <WindowChrome
              tone="bg-white/80"
              className="rounded-[8px]"
              bodyClassName="bg-white/80"
              showClose={false}
            >
              <div className="relative flex items-center justify-center gap-4 px-6 py-6">
                <div className="absolute left-[8%] top-1/2 hidden w-[56px] -translate-y-1/2 rotate-[-5deg] overflow-hidden rounded-[5px] border border-black/15 bg-black shadow-[0_5px_12px_rgba(0,0,0,0.2)] sm:block lg:left-[18%]">
                  <Image
                    src="/brand/mac-timer.png"
                    alt=""
                    width={1000}
                    height={700}
                    className="h-auto w-full"
                  />
                </div>
                <p className="text-center text-[14.5px] font-medium tracking-[-0.01em] text-black">
                  start your first timer in the next thirty seconds.{" "}
                  <Link href="/signup" className="text-[#2f7df6] underline underline-offset-2 hover:text-[#1f62cf]">
                    start free
                  </Link>
                </p>
              </div>
            </WindowChrome>
          </div>
        </section>

        {/* Pricing over sky */}
        <section id="pricing" className="kairos-clouds relative scroll-mt-12 overflow-hidden py-20 md:py-24">
          <CloudSkyBackground />
          <div className="relative z-10 mx-auto max-w-5xl px-5 md:px-8">
            <div className="mx-auto max-w-2xl text-center text-white">
              <span className="inline-flex rounded-full border border-white/70 bg-white/80 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-black/55">
                pricing
              </span>
              <h2 className="mt-5 text-[clamp(2.2rem,5vw,3.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]">
                kairos, your way
              </h2>
              <p className="mt-3 text-[15px] font-medium text-white/90">
                free for the core. pro when you outgrow it.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-2">
              <WindowChrome
                tone="bg-[#d7e5f8]"
                className="rounded-[11px]"
                bodyClassName="bg-white/95 backdrop-blur"
              >
                <div className="p-7 text-center text-black">
                  <h3 className="text-[26px] font-semibold tracking-[-0.035em]">free</h3>
                  <p className="mt-1 text-[14.5px] font-medium">see what the fuss is about.</p>
                  <p className="mt-0.5 text-[11px] text-black/40">best for trying it out</p>
                  <div className="my-6 border-t border-dashed border-black/15 pt-5">
                    <p className="text-[44px] font-semibold leading-none tracking-[-0.05em]">$0</p>
                    <p className="mt-2 text-[11px] text-black/45">forever · no card needed</p>
                  </div>
                  <Link
                    href="/signup"
                    className="kairos-glossy-white inline-flex h-10 items-center justify-center rounded-full px-6 text-[13px] font-semibold text-black transition-transform"
                  >
                    start free
                  </Link>
                  <div className="mt-7 border-t border-dashed border-black/15 pt-5 text-left">
                    <p className="text-[11px] text-black/40">includes</p>
                    <ul className="mt-3 space-y-2.5 text-[12.5px] font-medium text-black/85">
                      {[
                        "unlimited time tracking",
                        "full week calendar and history",
                        "up to 5 active projects",
                        "up to 3 active goals",
                        "core analytics",
                      ].map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-black text-white">
                            <Check className="h-2.5 w-2.5" aria-hidden />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </WindowChrome>

              <div className="relative">
                <span className="absolute left-1/2 top-[-11px] z-10 -translate-x-1/2 rounded-full border border-black/25 bg-[#e9f1ff] px-3.5 py-0.5 text-[10px] font-semibold text-black shadow-[0_2px_5px_rgba(0,0,0,0.15)]">
                  popular
                </span>
                <WindowChrome
                  tone="bg-[#1f73ff]"
                  titleClassName="text-white/80"
                  className="rounded-[11px]"
                  bodyClassName="bg-white/95 backdrop-blur"
                >
                  <div className="p-7 text-center text-black">
                    <h3 className="text-[26px] font-semibold tracking-[-0.035em]">pro</h3>
                    <p className="mt-1 text-[14.5px] font-medium">unlimited projects, pomodoro, deeper insight.</p>
                    <p className="mt-0.5 text-[11px] text-black/40">best for everyday use</p>
                    <div className="my-6 border-t border-dashed border-black/15 pt-5">
                      <p className="text-[44px] font-semibold leading-none tracking-[-0.05em]">{monthlyPrice}</p>
                      <p className="mt-2 text-[11px] text-black/45">
                        or {yearlyPrice} billed yearly · cancel anytime
                      </p>
                    </div>
                    <Link
                      href="/signup"
                      className="kairos-glossy-blue inline-flex h-10 items-center justify-center rounded-full px-6 text-[13px] font-semibold text-black transition-transform"
                    >
                      get pro
                    </Link>
                    <div className="mt-7 border-t border-dashed border-black/15 pt-5 text-left">
                      <p className="text-[11px] text-black/40">everything in free, plus</p>
                      <ul className="mt-3 space-y-2.5 text-[12.5px] font-medium text-black/85">
                        {[
                          "unlimited projects and goals",
                          "pomodoro focus and break cycles",
                          "advanced analytics and comparisons",
                          "all future pro features",
                        ].map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-black text-white">
                              <Check className="h-2.5 w-2.5" aria-hidden />
                            </span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </WindowChrome>
              </div>
            </div>

            {/* Dark terminal callout */}
            <div className="relative mx-auto mt-7 max-w-4xl">
              <WindowChrome
                title="kairos — zsh"
                tone="bg-[#222222]"
                titleClassName="text-white/35"
                className="rounded-[11px]"
                bodyClassName="bg-[#181818]"
              >
                <div className="relative flex flex-col gap-5 px-7 py-7 md:flex-row md:items-center">
                  <div className="font-mono text-[12.5px] leading-6">
                    <p className="text-white">&lt; free forever plan &gt;</p>
                    <p className="mt-2 max-w-xl text-white/45">
                      no credit card. no trial countdown. just start the clock and see what your week actually
                      looks like.
                    </p>
                  </div>
                  <Link
                    href="/signup"
                    className="kairos-glossy-white inline-flex shrink-0 items-center justify-center rounded-full px-6 py-2.5 text-[13px] font-semibold text-black transition-transform md:ml-auto"
                  >
                    create workspace
                  </Link>
                  <span className="pointer-events-none absolute -top-4 right-8 -rotate-3 font-serif text-[19px] italic text-white [text-shadow:1px_1px_0_#ff5fa2,-1px_-1px_0_#59b7f2]">
                    time well spent
                  </span>
                </div>
              </WindowChrome>
              <p className="mt-4 text-center text-[10.5px] text-white/60">
                *free to start. pro from {monthlyPrice} or {yearlyPrice} billed yearly.*
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 py-20 md:py-28" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-3xl px-5 md:px-8">
            <div className="text-center">
              <span className="inline-flex rounded-full border border-black/20 bg-white/55 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-black/55">
                faq
              </span>
              <h2
                id="faq-heading"
                className="mt-5 text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.05em] text-black"
              >
                frequently asked questions
              </h2>
              <p className="mt-3 text-[14px] text-black/50">
                what to know about kairos, privacy, and getting started.
              </p>
            </div>

            <div className="relative mt-10 space-y-2.5">
              <div className="pointer-events-none absolute -right-48 top-4 hidden xl:block">
                <div className="rotate-[5deg] rounded-[4px] border border-black/10 bg-[#dbeafe] px-3 py-2 text-center shadow-[0_4px_12px_rgba(0,0,0,0.12)]">
                  <p className="font-serif text-[14px] italic text-black/70">psst — it’s free</p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-black/35">
                    no card needed
                  </p>
                </div>
              </div>
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-[6px] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] md:px-6"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[14.5px] font-medium tracking-[-0.01em] text-black [&::-webkit-details-marker]:hidden">
                    <h3 className="text-[14.5px] font-medium">{faq.question}</h3>
                    <Plus
                      className="h-4 w-4 shrink-0 text-black/60 transition-transform duration-200 group-open:rotate-45"
                      aria-hidden
                    />
                  </summary>
                  <p className="mt-3 max-w-2xl text-[13px] leading-6 text-black/45">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#f5f5f5] pb-8 pt-14 text-black">
        <div className="mx-auto max-w-5xl px-5 md:px-8">
          <div className="grid gap-8 text-[12px] sm:grid-cols-2 md:grid-cols-4">
            <nav aria-label="Product">
              <p className="font-semibold text-black/85">product</p>
              <ul className="mt-3 space-y-2 text-black/50">
                <li><Link href="/#features" className="transition-colors hover:text-black">features</Link></li>
                <li><Link href="/#pricing" className="transition-colors hover:text-black">pricing</Link></li>
                <li><Link href="/download" className="transition-colors hover:text-black">desktop apps</Link></li>
                <li><Link href="/download#mac" className="transition-colors hover:text-black">for mac</Link></li>
                <li><Link href="/download#windows" className="transition-colors hover:text-black">for windows</Link></li>
                <li><Link href="/download#android" className="transition-colors hover:text-black">for android</Link></li>
              </ul>
            </nav>
            <nav aria-label="Resources">
              <p className="font-semibold text-black/85">resources</p>
              <ul className="mt-3 space-y-2 text-black/50">
                <li><Link href="/privacy" className="transition-colors hover:text-black">privacy</Link></li>
                <li><Link href="/terms" className="transition-colors hover:text-black">terms</Link></li>
                <li><Link href="/refund" className="transition-colors hover:text-black">refund policy</Link></li>
                <li><Link href="/#faq" className="transition-colors hover:text-black">faq</Link></li>
                <li>
                  <a href="mailto:support@kairos-app.live" className="transition-colors hover:text-black">
                    support
                  </a>
                </li>
              </ul>
            </nav>
            <nav aria-label="Connect">
              <p className="font-semibold text-black/85">connect</p>
              <ul className="mt-3 space-y-2 text-black/50">
                <li>
                  <a href="https://github.com/coder-wolf/kairos" target="_blank" rel="noreferrer" className="transition-colors hover:text-black">
                    github
                  </a>
                </li>
                <li>
                  <a href="https://www.producthunt.com/posts/kairos-21" target="_blank" rel="noreferrer" className="transition-colors hover:text-black">
                    product hunt
                  </a>
                </li>
                <li>
                  <Link href={isSignedIn ? "/dashboard" : "/login"} className="transition-colors hover:text-black">
                    {isSignedIn ? "dashboard" : "log in"}
                  </Link>
                </li>
                <li>
                  <Link href="/signup" className="transition-colors hover:text-black">
                    create account
                  </Link>
                </li>
              </ul>
            </nav>
            <div>
              <p className="font-semibold text-black/85">disclaimer</p>
              <p className="mt-3 max-w-[220px] text-[11.5px] leading-[1.65] text-black/45">
                *kairos only records the timers and time blocks you start — no ads, no screen recording, no
                keystroke tracking. your data stays yours.*
              </p>
            </div>
          </div>

          <div className="relative mt-12 flex justify-center">
            <div className="pointer-events-none absolute -left-24 top-1/2 hidden -translate-y-1/2 xl:block">
              <DesktopTrash />
            </div>
            <Link href="/" aria-label="Kairos home" className="block transition-transform hover:-translate-y-0.5">
              <BrickWordmark />
            </Link>
            <div className="pointer-events-none absolute -right-24 top-1/2 hidden -translate-y-1/2 rotate-[8deg] xl:block">
              <DesktopFolder className="scale-150" />
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center gap-2 text-[10.5px] text-black/35 sm:flex-row sm:justify-between">
            <p>© {new Date().getFullYear()} Kairos. time well spent.</p>
            <p className="inline-flex items-center gap-1.5">
              <Lock className="h-3 w-3" aria-hidden /> private by default · free forever plan · pro from {monthlyPrice}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
