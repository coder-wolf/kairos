import { ANDROID_DOWNLOAD, MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/download";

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
