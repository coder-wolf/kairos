export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.2",
  build: "8",
  fileName: "Kairos-1.0.2.dmg",
  url: "/downloads/Kairos-1.0.2.dmg",
  size: "2.7 MB",
  bytes: 2720876,
  sha256: "a68dc52ea873d5af6e429ef9356d6eee2ed4153bcba4ee27276e430cdadb6756",
  minMacOS: "macOS 14 Sonoma or later",
  architecture: "Universal — Apple silicon and Intel",
  page: "/download",
} as const;


export const WINDOWS_DOWNLOAD = {
  product: "Kairos for Windows",
  version: "1.0.3",
  build: "4",
  fileName: "Kairos-Windows-1.0.3.zip",
  url: "/downloads/windows/Kairos-Windows-1.0.3.zip",
  size: "17 MB",
  bytes: 18088529,
  sha256: "9e2ff1499aa0914d4421266983d1535d050363f5af3ed1d12daed95279b034e1",
  minOS: "Windows 11 (x64)",
  architecture: "x64 · ARM64 via emulation",
  page: "/download#windows",
} as const;


export const ANDROID_DOWNLOAD = {
  product: "Kairos for Android",
  version: "1.4.0",
  build: "26",
  fileName: "Kairos-1.4.0.apk",
  url: "/downloads/Kairos-1.4.0.apk",
  size: "13.9 MB",
  bytes: 13862138,
  sha256: "97b4efd4dc7e9bdf85255571b10a355cdcfd6431a607ad6197462153e6a2567b",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
