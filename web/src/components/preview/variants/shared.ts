import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";

export type PreviewVariantId = "linear" | "pastel" | "glass" | "editorial" | "technical";

export type PreviewVariant = {
  id: PreviewVariantId;
  number: string;
  name: string;
  label: string;
  description: string;
  accent: string;
  bg: string;
  text: string;
  swatches: string[];
};

export const PREVIEW_VARIANTS: PreviewVariant[] = [
  {
    id: "linear",
    number: "01",
    name: "Linear Dark Bento",
    label: "Linear-inspired",
    description:
      "Premium dark SaaS: deep charcoal canvas, violet aurora, precision bento cards, real app screenshots, and crisp white calls to action.",
    accent: "#8b7cf6",
    bg: "#08090b",
    text: "#ffffff",
    swatches: ["#08090b", "#17152b", "#8b7cf6", "#3ecf8e"],
  },
  {
    id: "pastel",
    number: "02",
    name: "Pastel Daydream",
    label: "Amie-inspired",
    description:
      "Playful light design: lavender and peach gradients, chunky rounded cards, floating colorful widgets, friendly pill navigation, and cozy typography.",
    accent: "#ff7a59",
    bg: "#fbf7ff",
    text: "#211735",
    swatches: ["#fbf7ff", "#ffd9cc", "#d9c8ff", "#9fe3cf"],
  },
  {
    id: "glass",
    number: "03",
    name: "Cosmic Command Glass",
    label: "Raycast-inspired",
    description:
      "Futuristic glassmorphism: near-black space canvas, aurora glow, translucent command palette hero, hotkey chips, glossy gradient buttons, and floating panels.",
    accent: "#8b9cff",
    bg: "#05060b",
    text: "#ffffff",
    swatches: ["#05060b", "#141a3a", "#8b9cff", "#ff7ac8"],
  },
  {
    id: "editorial",
    number: "04",
    name: "Warm Editorial",
    label: "Stripe / magazine-inspired",
    description:
      "Warm ivory paper, large Instrument Serif display, terracotta accents, thin editorial rules, numbered sections, and generous archival whitespace.",
    accent: "#c94a2c",
    bg: "#f6f1e7",
    text: "#191611",
    swatches: ["#f6f1e7", "#e8dfcf", "#c94a2c", "#23201a"],
  },
  {
    id: "technical",
    number: "05",
    name: "Swiss Technical",
    label: "Vercel-inspired",
    description:
      "High-contrast Swiss grid: off-white paper, black rules, monospace metadata, oversized type, terminal snippets, and sharp orange accents.",
    accent: "#ff4d00",
    bg: "#f4f4f0",
    text: "#090909",
    swatches: ["#f4f4f0", "#090909", "#ff4d00", "#bdbdb4"],
  },
];

export function getPreviewVariant(id: string): PreviewVariant | undefined {
  return PREVIEW_VARIANTS.find((variant) => variant.id === id);
}

export function getPreviewVariantByPathname(pathname: string): PreviewVariantId {
  const match = pathname.match(/\/preview\/([^/]+)/);
  const requested = match?.[1] as PreviewVariantId | undefined;
  return requested && PREVIEW_VARIANTS.some((variant) => variant.id === requested) ? requested : "linear";
}

export type PlatformDownload = {
  id: "mac" | "windows" | "android";
  os: string;
  product: string;
  version: string;
  build: string;
  size: string;
  bytes: number;
  minOS: string;
  architecture: string;
  url: string;
  fileName: string;
  sha256: string;
  cta: string;
};

export const PLATFORM_DOWNLOADS: PlatformDownload[] = [
  {
    id: "mac",
    os: "macOS",
    product: MAC_DOWNLOAD.product,
    version: MAC_DOWNLOAD.version,
    build: MAC_DOWNLOAD.build,
    size: MAC_DOWNLOAD.size,
    bytes: MAC_DOWNLOAD.bytes,
    minOS: MAC_DOWNLOAD.minMacOS,
    architecture: MAC_DOWNLOAD.architecture,
    url: MAC_DOWNLOAD.url,
    fileName: MAC_DOWNLOAD.fileName,
    sha256: MAC_DOWNLOAD.sha256,
    cta: "Download for Mac",
  },
  {
    id: "windows",
    os: "Windows",
    product: WINDOWS_DOWNLOAD.product,
    version: WINDOWS_DOWNLOAD.version,
    build: WINDOWS_DOWNLOAD.build,
    size: WINDOWS_DOWNLOAD.size,
    bytes: WINDOWS_DOWNLOAD.bytes,
    minOS: WINDOWS_DOWNLOAD.minOS,
    architecture: WINDOWS_DOWNLOAD.architecture,
    url: WINDOWS_DOWNLOAD.url,
    fileName: WINDOWS_DOWNLOAD.fileName,
    sha256: WINDOWS_DOWNLOAD.sha256,
    cta: "Download for Windows",
  },
  {
    id: "android",
    os: "Android",
    product: ANDROID_DOWNLOAD.product,
    version: ANDROID_DOWNLOAD.version,
    build: ANDROID_DOWNLOAD.build,
    size: ANDROID_DOWNLOAD.size,
    bytes: ANDROID_DOWNLOAD.bytes,
    minOS: ANDROID_DOWNLOAD.minOS,
    architecture: ANDROID_DOWNLOAD.architecture,
    url: ANDROID_DOWNLOAD.url,
    fileName: ANDROID_DOWNLOAD.fileName,
    sha256: ANDROID_DOWNLOAD.sha256,
    cta: "Download APK",
  },
];

export const WEB_APP = {
  os: "Web",
  product: "Kairos for Web",
  detail: "Open in any modern browser",
  cta: "Open Kairos Web",
  url: "/login",
};

export function shortHash(hash: string): string {
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}
