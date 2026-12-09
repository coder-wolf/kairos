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
  version: "1.0.1",
  build: "2",
  fileName: "Kairos-Windows-1.0.1.zip",
  url: "/downloads/windows/Kairos-Windows-1.0.1.zip",
  size: "43 MB",
  bytes: 44580116,
  sha256: "8c6ec95c9cc58669c66935a3d2398d01354a7cb1e8f197f7ac06eb3d0155a3a0",
  minOS: "Windows 11 (x64)",
  architecture: "x64 · ARM64 via emulation",
  page: "/download#windows",
} as const;
