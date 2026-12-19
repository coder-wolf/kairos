import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";

export type PreviewVariantId = "manifesto" | "aurora" | "monolith" | "swiss" | "playground";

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
    id: "manifesto",
    number: "01",
    name: "Editorial Manifesto",
    label: "Story-first",
    description:
      "Warm paper, oversized serif headlines, pull quotes, numbered chapters, and one focused action per section — built to make the product's philosophy memorable.",
    accent: "#d4462c",
    bg: "#f5efe3",
    text: "#1b1813",
    swatches: ["#f5efe3", "#e6dcc9", "#d4462c", "#1b1813"],
  },
  {
    id: "aurora",
    number: "02",
    name: "Soft Aurora",
    label: "Warm gradient",
    description:
      "Airy daylight canvas, drifting pastel aurora glows, frosted cards, rounded pill navigation, and friendly product proof — built for broad consumer appeal.",
    accent: "#6d5efc",
    bg: "#f7f5ff",
    text: "#1a1830",
    swatches: ["#f7f5ff", "#dcd6ff", "#6d5efc", "#ffb7a3"],
  },
  {
    id: "monolith",
    number: "03",
    name: "Midnight Monolith",
    label: "Cinematic launch",
    description:
      "Deep-black stage, monumental display type, glowing product frame, and dramatic scroll pacing — built for a premium launch moment.",
    accent: "#d6ff3f",
    bg: "#08090a",
    text: "#f5f5f0",
    swatches: ["#08090a", "#16181c", "#d6ff3f", "#f5f5f0"],
  },
  {
    id: "swiss",
    number: "04",
    name: "Swiss Signal",
    label: "Clarity & evaluation",
    description:
      "Strict 12-column grid, crisp rules, comparison tables, specs, and fast scanning — built to help evaluators decide in minutes.",
    accent: "#e8442e",
    bg: "#f2f0ea",
    text: "#111111",
    swatches: ["#f2f0ea", "#d8d4c8", "#e8442e", "#111111"],
  },
  {
    id: "playground",
    number: "05",
    name: "Color Playground",
    label: "Playful & bold",
    description:
      "Neo-brutalist color blocks, thick outlines, sticker badges, marquee tickers, and chunky shadows — built to be memorable and shareable.",
    accent: "#2f5bff",
    bg: "#fff7d6",
    text: "#171717",
    swatches: ["#fff7d6", "#ff8a3d", "#2f5bff", "#33d17a"],
  },
];

export function getPreviewVariant(id: string): PreviewVariant | undefined {
  return PREVIEW_VARIANTS.find((variant) => variant.id === id);
}

export function getPreviewVariantByPathname(pathname: string): PreviewVariantId {
  const match = pathname.match(/\/preview\/([^/]+)/);
  const requested = match?.[1] as PreviewVariantId | undefined;
  return requested && PREVIEW_VARIANTS.some((variant) => variant.id === requested) ? requested : "manifesto";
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
