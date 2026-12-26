export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.7",
  build: "13",
  fileName: "Kairos-1.0.7.dmg",
  url: "/downloads/Kairos-1.0.7.dmg",
  size: "3.7 MB",
  bytes: 3659461,
  sha256: "68152b1dea7720e2e48105a7c0bf88333dfbd2bacb5f0f47d925982afc305852",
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
  version: "1.4.40",
  build: "66",
  fileName: "Kairos-1.4.40.apk",
  url: "/downloads/Kairos-1.4.40.apk",
  size: "2.8 MB",
  bytes: 2750535,
  sha256: "472363b038edffc46205bcd1368e45f8bb752aef187dca0ef5f979a2b00dc8b4",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
