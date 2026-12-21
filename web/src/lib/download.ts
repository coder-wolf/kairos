export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.6",
  build: "12",
  fileName: "Kairos-1.0.6.dmg",
  url: "/downloads/Kairos-1.0.6.dmg",
  size: "3.6 MB",
  bytes: 3625642,
  sha256: "d7944f04fc16d07944681db2ab4c7014a3bec891dbeb2d24b138e3346366ee90",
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
  version: "1.4.36",
  build: "62",
  fileName: "Kairos-1.4.36.apk",
  url: "/downloads/Kairos-1.4.36.apk",
  size: "2.8 MB",
  bytes: 2750243,
  sha256: "09ad7c522bf93311d30751da9605600916da31f6ac88c6ea0c47ad0366873350",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
