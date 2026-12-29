export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.10",
  build: "16",
  fileName: "Kairos-1.0.10.dmg",
  url: "/downloads/Kairos-1.0.10.dmg",
  size: "4.3 MB",
  bytes: 4256597,
  sha256: "ed6a72378d54948c4465eb44fd65ac3f17f62aff2fe05f375a021a77155fddd9",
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
  version: "1.4.42",
  build: "68",
  fileName: "Kairos-1.4.42.apk",
  url: "/downloads/Kairos-1.4.42.apk",
  size: "2.8 MB",
  bytes: 2766955,
  sha256: "79b1ecf1f67012bc6dd2db9b6ad49f24a0b73347b8219439eecbb532b01ca5b9",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
