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
  version: "1.0.2",
  build: "3",
  fileName: "Kairos-Windows-1.0.2.zip",
  url: "/downloads/windows/Kairos-Windows-1.0.2.zip",
  size: "17 MB",
  bytes: 18064683,
  sha256: "6cc3315b4a214f4d2350f33a14fa4574026803785cfa64ce96593d90a7ebfb0e",
  minOS: "Windows 11 (x64)",
  architecture: "x64 · ARM64 via emulation",
  page: "/download#windows",
} as const;


export const ANDROID_DOWNLOAD = {
  product: "Kairos for Android",
  version: "1.2.6",
  build: "18",
  fileName: "Kairos-1.2.6.apk",
  url: "/downloads/Kairos-1.2.6.apk",
  size: "13.8 MB",
  bytes: 13845758,
  sha256: "1adb720bc6990ba893e73b1cfd21aaeb0b6bc388d3c3717c729f72f26977c90d",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
