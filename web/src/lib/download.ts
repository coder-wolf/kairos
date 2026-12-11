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
  version: "1.3.2",
  build: "24",
  fileName: "Kairos-1.3.2.apk",
  url: "/downloads/Kairos-1.3.2.apk",
  size: "13.8 MB",
  bytes: 13845758,
  sha256: "2eb7d9c9b57c303489148626079ba79476d54b119ade2807c8285f0967ec6a95",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
