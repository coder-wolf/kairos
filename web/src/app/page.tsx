import type { Metadata } from "next";
import { MonolithLanding, monolithFaqs } from "@/components/landing/monolith";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://kairos-app.live";
const monthlyPrice = process.env.NEXT_PUBLIC_PRO_MONTHLY_PRICE || "$6/mo";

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
        url: "/og-kairos.png?v=20261220",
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
    images: ["/og-kairos.png?v=20261220"],
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Kairos",
  url: appUrl,
  description: "Time tracking that respects your focus.",
  inLanguage: "en",
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Kairos",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Web, macOS, Windows, Android",
  description:
    "A calm time tracker with one-click timers, a drag-and-drop week calendar, goals that roll up, Pomodoro, and honest analytics.",
  url: appUrl,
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

const windowsSoftwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Kairos for Windows",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Windows 11",
  softwareVersion: WINDOWS_DOWNLOAD.version,
  downloadUrl: `${appUrl}${WINDOWS_DOWNLOAD.url}`,
  url: `${appUrl}/download#windows`,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const androidSoftwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Kairos for Android",
  applicationCategory: "ProductivityApplication",
  operatingSystem: "Android 8.0 or later",
  softwareVersion: ANDROID_DOWNLOAD.version,
  downloadUrl: `${appUrl}${ANDROID_DOWNLOAD.url}`,
  url: `${appUrl}/download#android`,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: monolithFaqs.map(([question, answer]) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default async function HomePage() {
  const session = await getSession();
  const signedInUser = session
    ? await db.user.findUnique({ where: { id: session.userId }, select: { id: true } })
    : null;
  const signedIn = Boolean(signedInUser);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            websiteJsonLd,
            softwareJsonLd,
            macSoftwareJsonLd,
            windowsSoftwareJsonLd,
            androidSoftwareJsonLd,
            faqJsonLd,
          ]),
        }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#ff4d00] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <MonolithLanding signedIn={signedIn} />
    </>
  );
}
