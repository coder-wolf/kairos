export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.12",
  build: "18",
  fileName: "Kairos-1.0.12.dmg",
  url: "/downloads/Kairos-1.0.12.dmg",
  size: "4.3 MB",
  bytes: 4281159,
  sha256: "17a9aabf06a41b80d5c2d18ad0427772ed51555cfb2144db3ba7dd8a3bcda135",
  minMacOS: "macOS 14 Sonoma or later",
  architecture: "Universal — Apple silicon and Intel",
  page: "/download",
} as const;


export const WINDOWS_DOWNLOAD = {
  product: "Kairos for Windows",
  version: "1.0.7",
  build: "8",
  fileName: "Kairos-Windows-1.0.7.zip",
  url: "/downloads/windows/Kairos-Windows-1.0.7.zip",
  size: "18.5 MB",
  bytes: 18539926,
  sha256: "d0a8621c155d591ea2b387be4fcf2944f11420ca82f95a3309a35598b67cf961",
  minOS: "Windows 11 (x64)",
  architecture: "x64 · ARM64 via emulation",
  page: "/download#windows",
} as const;


export const ANDROID_DOWNLOAD = {
  product: "Kairos for Android",
  version: "1.4.43",
  build: "69",
  fileName: "Kairos-1.4.43.apk",
  url: "/downloads/Kairos-1.4.43.apk",
  size: "2.8 MB",
  bytes: 2766955,
  sha256: "ed01521d68a8620f4465a468fd444b7a378c3d128314181de4af118fb48cde69",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
