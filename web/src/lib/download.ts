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
  version: "1.4.24",
  build: "50",
  fileName: "Kairos-1.4.24.apk",
  url: "/downloads/Kairos-1.4.24.apk",
  size: "2.7 MB",
  bytes: 2730127,
  sha256: "f9548c506d77acb6250982194609481623612050e8492b1bdc59021b115ae4f5",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
