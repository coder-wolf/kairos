export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.8",
  build: "14",
  fileName: "Kairos-1.0.8.dmg",
  url: "/downloads/Kairos-1.0.8.dmg",
  size: "3.7 MB",
  bytes: 3658370,
  sha256: "f7d70bee83de09d0df1e228a84de3425eea5ea22ad77e2121c336d7fc2c42cbb",
  minMacOS: "macOS 14 Sonoma or later",
  architecture: "Universal — Apple silicon and Intel",
  page: "/download",
} as const;


export const WINDOWS_DOWNLOAD = {
  product: "Kairos for Windows",
  version: "1.0.6",
  build: "7",
  fileName: "Kairos-Windows-1.0.6.zip",
  url: "/downloads/windows/Kairos-Windows-1.0.6.zip",
  size: "18.5 MB",
  bytes: 18524897,
  sha256: "cc24a8af5d35618db3cf24ef08d3ae68d6e9b76c26d5252c95bc370b15473db4",
  minOS: "Windows 11 (x64)",
  architecture: "x64 · ARM64 via emulation",
  page: "/download#windows",
} as const;


export const ANDROID_DOWNLOAD = {
  product: "Kairos for Android",
  version: "1.4.41",
  build: "67",
  fileName: "Kairos-1.4.41.apk",
  url: "/downloads/Kairos-1.4.41.apk",
  size: "2.8 MB",
  bytes: 2766923,
  sha256: "a8453488ffe9f6164087fddfbca515d858f97bb3cb114110adb5cf3af6f9cfc3",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
