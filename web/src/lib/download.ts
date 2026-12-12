export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.4",
  build: "10",
  fileName: "Kairos-1.0.4.dmg",
  url: "/downloads/Kairos-1.0.4.dmg",
  size: "2.6 MB",
  bytes: 2768945,
  sha256: "114c2109ef238a2c4b207fddb93febf6b2d0528c186332261d79b6b95cf4912a",
  minMacOS: "macOS 14 Sonoma or later",
  architecture: "Universal — Apple silicon and Intel",
  page: "/download",
} as const;


export const WINDOWS_DOWNLOAD = {
  product: "Kairos for Windows",
  version: "1.0.4",
  build: "5",
  fileName: "Kairos-Windows-1.0.4.zip",
  url: "/downloads/windows/Kairos-Windows-1.0.4.zip",
  size: "17 MB",
  bytes: 18074484,
  sha256: "19d98157fa7d1ed4149d29255dd60729ffd9ef0ec52c6e1a788cc6ae1d6b4795",
  minOS: "Windows 11 (x64)",
  architecture: "x64 · ARM64 via emulation",
  page: "/download#windows",
} as const;


export const ANDROID_DOWNLOAD = {
  product: "Kairos for Android",
  version: "1.4.8",
  build: "34",
  fileName: "Kairos-1.4.8.apk",
  url: "/downloads/Kairos-1.4.8.apk",
  size: "13.9 MB",
  bytes: 13862142,
  sha256: "bdfc4eea7a1428424176b89bb9a58b9e44b4b12f48da5fe23b1dbbf705f10365",
  minOS: "Android 8.0 Oreo or later",
  architecture: "Universal APK",
  page: "/download#android",
} as const;
