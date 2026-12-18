export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.5",
  build: "11",
  fileName: "Kairos-1.0.5.dmg",
  url: "/downloads/Kairos-1.0.5.dmg",
  size: "3.5 MB",
  bytes: 3461412,
  sha256: "19085ba692843f79e6b871c56757d68ca761b1159e6bfeea2cadf82dbfb11c6c",
  minMacOS: "macOS 14 Sonoma or later",
  architecture: "Universal — Apple silicon and Intel",
  page: "/download",
} as const;


export const WINDOWS_DOWNLOAD = {
  product: "Kairos for Windows",
  version: "1.0.5",
  build: "6",
  fileName: "Kairos-Windows-1.0.5.zip",
  url: "/downloads/windows/Kairos-Windows-1.0.5.zip",
  size: "18.5 MB",
  bytes: 18533144,
  sha256: "e589345040a67a31abe9ed40469fef0a508e2d059a6079c783a9300c8e35d885",
  minOS: "Windows 11 (x64)",
  architecture: "x64 · ARM64 via emulation",
  page: "/download#windows",
} as const;


export const ANDROID_DOWNLOAD = {
  product: "Kairos for Android",
  version: "1.4.13",
  build: "39",
  fileName: "Kairos-1.4.13.apk",
  url: "/downloads/Kairos-1.4.13.apk",
  size: "2.6 MB",
  bytes: 2581631,
  sha256: "8fc52733d28996e6755a9ead3ff842cb55bda639f0980b9ed2e27464344f2acc",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
