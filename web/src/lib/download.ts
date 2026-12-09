export const MAC_DOWNLOAD = {
  product: "Kairos for Mac",
  version: "1.0.1",
  build: "7",
  fileName: "Kairos-1.0.1.dmg",
  url: "/downloads/Kairos-1.0.1.dmg",
  size: "2.6 MB",
  bytes: 2713568,
  sha256: "37f3cf0113605933bf5b747ab95da1ec8c5aae7e592728dde40451ab6922ded4",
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
