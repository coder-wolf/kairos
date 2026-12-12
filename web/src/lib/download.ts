export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.3",
  build: "9",
  fileName: "Kairos-1.0.3.dmg",
  url: "/downloads/Kairos-1.0.3.dmg",
  size: "2.6 MB",
  bytes: 2762441,
  sha256: "1c979e1b3fdd223f36528179ab6bca0325619742e0528737c65dd9b055159019",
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
  version: "1.4.3",
  build: "29",
  fileName: "Kairos-1.4.3.apk",
  url: "/downloads/Kairos-1.4.3.apk",
  size: "13.9 MB",
  bytes: 13862146,
  sha256: "9c35c592aa1ec974fe6fe80726787989fa9cd2ec0641524b1f481e2f646aa6a5",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
