# Kairos for macOS

A native SwiftUI companion app for Kairos. Timer and Pomodoro first, an editable calendar that adapts between 3, 5, and 7 days as the window widens, and Goals & Habits mirrored from the web workspace. Everything else lives on the web.

**Status:** v1 scaffold — builds and runs; core timer, Pomodoro, menu bar, editable 3-day calendar, offline cache, and settings are implemented. The visual system is a custom warm-ink shell using the official Kairos violet mark, a matching app icon, and a first-run split sign-in. Signing, notarization, Sparkle, and custom shortcut editing are next.

---

## Requirements

- macOS 14 (Sonoma) or later
- Xcode 26 or later (full Xcode, not only Command Line Tools)
- [XcodeGen](https://github.com/yonaskolb/XcodeGen): `brew install xcodegen`

If `xcode-select` points at Command Line Tools, either:

```bash
sudo xcode-select -s /Applications/Xcode.app
```

or prefix builds with:

```bash
export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
```

## Build and run

```bash
cd macos
xcodegen generate
open Kairos.xcodeproj
```

Or from the terminal:

```bash
DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer \
xcodebuild -project Kairos.xcodeproj -scheme Kairos \
  -configuration Debug -destination 'platform=macOS' \
  CODE_SIGNING_ALLOWED=NO build
```

The app is written to DerivedData:

```
~/Library/Developer/Xcode/DerivedData/Kairos-*/Build/Products/Debug/Kairos.app
```

Open it with `open -a <path>`.

## UI snapshots

Debug builds can render every screen to PNG without screen-recording permissions:

```bash
"$APP/Contents/MacOS/Kairos" --snapshot /tmp/kairos-shots
```

This writes the timer, day, menu bar, sign-in, settings, offline, and free-plan states in light and dark mode. Use it to review visual changes quickly.

> First launch: click **Connect this Mac**. The app opens the Kairos website in a secure system sheet, you approve the device, and a token is stored in the app's sandboxed storage. Nothing is stored until you approve.

## Local development against the web repo

The app defaults to `https://kairos-app.live`. Debug builds can point at a local dev server:

```bash
defaults write live.kairos-app.mac apiBaseURL http://localhost:3000
```

The `apiBaseURL` override is ignored by Release builds, so a shipped app always talks to production.

To skip the sign-in sheet while developing, create a device token on the server (or use the final token printed by a handoff exchange) and set:

```bash
defaults write live.kairos-app.mac debugToken "kdt_..."
```

`debugToken` is only read in `DEBUG` builds. Remove both overrides before shipping:

```bash
defaults delete live.kairos-app.mac apiBaseURL
defaults delete live.kairos-app.mac debugToken
```

The web side exposes the API under `/api/desktop/v1`. The connect flow lives at `/desktop/connect` (auth required).

## What is implemented

- **Menu bar** via `NSStatusItem` + `NSPopover` (custom, not `MenuBarExtra`, which conflicted with the main window on this toolchain)
  - Idle / running / paused / Pomodoro / offline icons
  - Start, pause, resume, stop, project picker, Pomodoro controls
  - Optional elapsed-time text
  - Signed-out prompt that opens the main app
- **Native timer** with display type, project hierarchy picker, description (debounced save), start/pause/resume/stop, billable toggling (including Pomodoro), ±1 minute elapsed-time adjustment from the menu bar and Timer page (including a pre-start head start), and keyboard-shortcut starts that reuse the last tracked project
- **Custom shell**: no sidebar; a compact top bar with Timer/Day/Habits tabs, sync state, and account menu
- **Today panel**: daily total, mini timeline, and most recent sessions
- **App icon** and brand mark in the asset catalog
- **Pomodoro** (Pro)
  - Focus/short/long phases, configurable durations, completed count
  - Project and details are saved with each focus block
  - Persists across relaunch, including a phase that ended while the app was closed
  - Native notifications at phase changes
  - Saves completed focus blocks via the desktop API
  - Mutually exclusive with the regular timer
- **Calendar (3 / 5 / 7 days, editable)**
  - Adaptive day count based on window width, centered on the selected day
  - 24-hour timeline, hour grid, current-time line with a jump to now
  - Blocks with color, name, time range, duration, and overlap lanes
  - Live timer and active Pomodoro rendered as growing blocks
  - Drag empty time to select a range and create an entry
  - Drag an entry’s bottom edge to resize it
  - Click a block to edit project, start/end, and details; delete entries
  - Pomodoro focus sessions count toward the day total and logs
- **Goals & Habits**
  - Mirrors the web Goals & Habits page: filter pills with counts, search,
    persisted sort, and goal cards with progress and metadata
  - Monthly rhythm grid with per-day tracked minutes and no time / below pace /
    half pace / pace met tones, plus a totals column and month navigation
  - Last 24 weeks 7-row habit heatmap on every goal card
  - Start a timer from a goal or open its full detail view on the web
- **Offline behavior**
  - JSON cache in Application Support
  - Offline icon + last-synced time, frozen elapsed time
  - Controls disabled with a reason
  - Retry with exponential backoff (5s → 5min), on network change, and every 30s
  - Server wins on reconnect; no queued writes
- **Settings**
  - Launch at login, menu bar elapsed time, Pomodoro durations
  - Notification permission, shortcut reference, account/plan, sign out, links, version
- **Global shortcuts** (Carbon)
  - `⌃⌥Space` start/pause
  - `⌃⌥⇧Space` stop
  - `⌃⌥K` open app
  - `⌘1` Timer tab, `⌘2` Calendar tab, `⌘3` Habits tab
- **Auth**
  - `ASWebAuthenticationSession` + PKCE-style challenge
  - One-time code exchange for a revocable device token in app storage
- **Dock menu:** Start timer, start Pomodoro, open app
- **Deep links:** `kairos://timer`, `kairos://calendar`, `kairos://calendar/YYYY-MM-DD`, `kairos://habits`
- **Minimum window:** 900 × 800 so no timer or calendar content is clipped by a resize

## Not yet implemented

- Sparkle auto-updates and appcast
- Notification actions (Pause / Start break / Skip)
- Settings toggle to show archived projects
- Drag-to-move blocks across the day (drag-to-create and drag-to-resize are implemented)
- Developer ID signing / notarization / DMG packaging
- Settings UI to customize shortcuts (defaults are fixed)
- Menu bar icon animation/progress ring
- Crash reporting
- Tests

## Structure

```
macos/
├── project.yml                 XcodeGen spec
├── Kairos/
│   ├── App/
│   │   ├── KairosApp.swift     App + NSStatusItem/popover delegate
│   │   ├── AppModel.swift      State, API calls, cache, day loading
│   │   ├── PomodoroEngine.swift
│   │   └── Snapshot.swift      Debug-only screen renderer for UI review
│   ├── Core/
│   │   ├── APIClient.swift     Typed client for /api/desktop/v1
│   │   ├── Models.swift        DTOs matching the API
│   │   ├── DesktopAuth.swift   ASWebAuthenticationSession + PKCE
│   │   ├── TokenStore.swift    Device token file in the sandbox container
│   │   ├── CacheStore.swift
│   │   ├── HotKeys.swift       Carbon global shortcuts
│   │   ├── LaunchAtLogin.swift
│   │   └── Notifications.swift
│   ├── UI/
│   │   ├── Theme.swift         Palette, type, components, button styles
│   │   ├── RootView.swift      Shell, top bar, tabs, offline banner
│   │   ├── TimerView.swift
│   │   ├── DayCalendarView.swift
│   │   ├── HabitsView.swift
│   │   ├── SessionEditor.swift
│   │   ├── MenuBarView.swift
│   │   ├── SettingsView.swift
│   │   ├── SignInView.swift
│   │   └── Theme.swift
│   ├── Info.plist
│   └── Kairos.entitlements
└── PRD.md
```

## API contract

All endpoints are JSON, under `https://kairos-app.live/api/desktop/v1`, authenticated with `Authorization: Bearer <device token>` except `handoff/exchange` and `health`.

```
GET    /health
GET    /me
GET    /items
GET    /timer
POST   /timer/start        { itemId?, description? }
POST   /timer/pause
POST   /timer/resume
POST   /timer/stop
PATCH  /timer              { itemId?, description? }
GET    /goals?month=YYYY-MM
GET    /sessions?from&to
POST   /sessions           { itemId?, startTime, endTime, description? }
PATCH  /sessions/:id       { itemId?, startTime?, endTime?, description? }
DELETE /sessions/:id
POST   /pomodoro/sessions  { itemId?, startTime, endTime, description? }
POST   /handoff/exchange   { code, verifier }
POST   /devices/revoke
```

The web app implements the same timer behavior through shared server services, so the Mac and web cannot diverge.

## Signing (when ready)

1. Set `DEVELOPMENT_TEAM` and `CODE_SIGN_IDENTITY` in `project.yml` or Xcode.
2. Enable hardened runtime and the App Sandbox (already in entitlements) with outgoing network access.
3. Archive, export with Developer ID, notarize with `notarytool`, staple, and package a DMG.
4. Add Sparkle and host a signed appcast.
