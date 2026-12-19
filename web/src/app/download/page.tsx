import type { Metadata } from "next";
import { LinearDownload } from "@/components/preview/variants/linear";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://kairos-app.live";

export const metadata: Metadata = {
  title: "Download Kairos for macOS, Windows & Android",
  description:
    "Download the native Kairos apps for macOS, Windows, and Android. Menu bar and tray timers, Pomodoro, an editable multi-day calendar, stats, and projects.",
  alternates: { canonical: "/download" },
  openGraph: {
    type: "website",
    url: "/download",
    siteName: "Kairos",
    title: "Download Kairos for macOS, Windows & Android",
    description:
      "Native apps for macOS, Windows, and Android: timer, Pomodoro, editable calendar, stats, and projects.",
    images: [
      {
        url: "/brand/mac-timer.png",
        width: 1000,
        height: 700,
        alt: "Kairos desktop timer window",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Download Kairos for macOS, Windows & Android",
    description:
      "Native apps for macOS, Windows, and Android: timer, Pomodoro, editable calendar, stats, and projects.",
    images: ["/brand/mac-timer.png"],
  },
};

const softwareJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Kairos for Mac",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "macOS 14 or later",
    softwareVersion: MAC_DOWNLOAD.version,
    fileSize: `${MAC_DOWNLOAD.bytes} B`,
    downloadUrl: `${appUrl}${MAC_DOWNLOAD.url}`,
    url: `${appUrl}/download#mac`,
    image: `${appUrl}/brand/mac-timer.png`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Kairos for Windows",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Windows 11",
    softwareVersion: WINDOWS_DOWNLOAD.version,
    fileSize: `${WINDOWS_DOWNLOAD.bytes} B`,
    downloadUrl: `${appUrl}${WINDOWS_DOWNLOAD.url}`,
    url: `${appUrl}/download#windows`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Kairos for Android",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Android 8.0 or later",
    softwareVersion: ANDROID_DOWNLOAD.version,
    fileSize: `${ANDROID_DOWNLOAD.bytes} B`,
    downloadUrl: `${appUrl}${ANDROID_DOWNLOAD.url}`,
    url: `${appUrl}/download#android`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  },
];

export default async function DownloadPage() {
  const session = await getSession();
  const signedIn = session
    ? Boolean(await db.user.findUnique({ where: { id: session.userId }, select: { id: true } }))
    : false;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-[#ff4d00] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <LinearDownload signedIn={signedIn} basePath="" />
    </>
  );
}
