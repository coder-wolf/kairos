<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="web/public/brand/kairos-logo-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="web/public/brand/kairos-logo-light.png">
  <img alt="Kairos" src="web/public/brand/kairos-logo-light.png" width="320">
</picture>

### Time well spent.

**A calm time-tracking workspace that asks whether your hours match your intentions.**

[**Live app**](https://kairos-app.live) &nbsp;·&nbsp; [**Try the demo**](https://kairos-app.live/login) &nbsp;·&nbsp; [**Download**](https://kairos-app.live/download)

<sub>Demo account: <code>demo@kairos.app</code> / <code>demo1234</code></sub>

<br />

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
</p>

<p>
  <img alt="macOS" src="https://img.shields.io/badge/macOS-1.0.12-000?logo=apple&logoColor=white" />
  <img alt="Windows" src="https://img.shields.io/badge/Windows-1.0.7-0078D4?logo=windows&logoColor=white" />
  <img alt="Android" src="https://img.shields.io/badge/Android-1.4.43-3DDC84?logo=android&logoColor=black" />
</p>

<p>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/web.yml"><img alt="web" src="https://github.com/coder-wolf/kairos/actions/workflows/web.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml"><img alt="macos" src="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml"><img alt="windows" src="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/android.yml"><img alt="android" src="https://github.com/coder-wolf/kairos/actions/workflows/android.yml/badge.svg?branch=main" /></a>
</p>

<br /><br />

<a href="https://kairos-app.live">
  <img src="web/public/brand/readme-banner.png" alt="Kairos — Own your hours. A calm time tracker that asks whether your hours matched your intent." width="100%">
</a>

</div>

---

## Why Kairos

> Most time trackers answer *"how many hours did I work?"*
> Kairos answers *"did I spend my hours on what I said mattered?"*

| | |
|---|---|
| **⏱️ One-click timers** | Start tracking immediately — or run a Pomodoro block with a single keystroke. |
| **🎯 Time-based goals** | Give any project a weekly or monthly target and watch actual time roll up against it. |
| **🗓️ Time-blocking calendar** | Drag sessions onto a week view and fix your schedule in minutes, not lists. |
| **🔥 Habits & streaks** | Consistency measured in minutes of real attention, not checkboxes. |
| **📊 Calm analytics** | See where the weeks actually went, without a wall of vanity metrics. |
| **🖥️ Native companions** | The timer lives in your menu bar, system tray, or phone — not another browser tab. |

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center"><img src="web/docs/screenshots/timer.png" alt="Timer" width="100%"><br/><sub><b>Focus timer</b></sub></td>
    <td width="50%" align="center"><img src="web/docs/screenshots/calendar.png" alt="Calendar" width="100%"><br/><sub><b>Time-blocking calendar</b></sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="web/docs/screenshots/goals.png" alt="Goals" width="100%"><br/><sub><b>Goals &amp; streaks</b></sub></td>
    <td width="50%" align="center"><img src="web/docs/screenshots/analytics.png" alt="Analytics" width="100%"><br/><sub><b>Analytics</b></sub></td>
  </tr>
</table>

---

## Native companions

The web app is the source of truth. The desktop and mobile apps are thin, fast
surfaces around the same API — and all of them sign in through the browser, so a
password never enters the native app.

### macOS

<table>
  <tr>
    <td width="57%" align="center"><img src="web/public/brand/mac-timer.png" alt="Kairos for macOS — timer" width="100%"><br/><sub><b>Timer, Today panel and Pomodoro</b></sub></td>
    <td width="43%" align="center"><img src="web/public/brand/mac-calendar.png" alt="Kairos for macOS — calendar" width="100%"><br/><sub><b>Editable 3 / 5 / 7-day calendar</b></sub></td>
  </tr>
</table>

A **menu-bar-first** SwiftUI app: the timer lives in your menu bar and expands
into a full window when you need it.

<p align="center">
  <img src="macos/Design/menu-bar-dark.png" alt="Kairos menu bar popover" width="270">
  <br/><sub><b>The menu bar popover — start, pause, project and Pomodoro without leaving your current app</b></sub>
</p>

- **Menu bar popover** — start, pause, resume, stop, project picker and Pomodoro
  controls, with distinct idle / running / paused / offline icons and an optional
  elapsed-time readout.
- **Native timer** with project hierarchy, debounced description saving, billable toggling for upcoming, running, and Pomodoro timers, and a ±1 minute elapsed-time stepper in the menu bar and Timer page. Keyboard-shortcut starts reuse the last tracked project.
- **Pomodoro (Pro)** — focus/short/long phases, configurable durations, native
  notifications, and state that survives relaunch (including a phase that ended
  while the app was closed).
- **Adaptive calendar** — 3, 5 or 7 days depending on window width, 24-hour
  timeline, drag to create, drag the bottom edge to resize, click to edit.
  Live timers and Pomodoro blocks render as growing entries.
- **Goals & Habits** — the web workspace layout on desktop: monthly rhythm
  spreadsheet, last-24-weeks heatmaps, filters, search, sort, and start-timer
  from any goal.
- **Offline mode** — local JSON cache, frozen elapsed time, exponential-backoff
  reconnect (5s → 5min); the server wins on reconnect.
- **Global shortcuts** — `⌃⌥Space` start/pause, `⌃⌥⇧Space` stop, `⌃⌥K` open,
  `⌘1` Timer, `⌘2` Calendar, `⌘3` Habits.
- **Deep links** — `kairos://timer`, `kairos://calendar`, `kairos://calendar/YYYY-MM-DD`, `kairos://habits`.
- Launch at login, native notifications, and a 900 × 800 minimum window.

<sub><b>Requires</b> macOS 14 Sonoma or later · Universal binary (Apple silicon + Intel) · <a href="https://kairos-app.live/download">Download the DMG →</a> · <a href="macos/README.md">Build from source</a></sub>

### Windows

An **Avalonia 12 / .NET 10** desktop app that mirrors the Mac surfaces — tray
access, timer, Today panel, Pomodoro, workspace projects and the editable
3 / 5 / 7-day calendar — with global shortcuts, notifications, launch at login
and single-instance activation. Avalonia was chosen over WinUI 3 so the same
code can be built and visually checked on macOS; it cross-publishes a Windows
executable from one machine.

<sub><b>Requires</b> Windows 11 (x64) · <a href="windows/README.md">Build from source</a></sub>

### Android

<p align="center">
  <img src="android/docs/screenshots/kairos-demo.gif" alt="Kairos for Android — start a timer, switch to the calendar" width="300">
  <br/><sub><b>Start a timer, then move to the calendar</b></sub>
</p>

A single **focus surface** that switches between stopwatch and Pomodoro, a
three-day calendar on phones (seven on tablets), and habits driven by time
rather than checkboxes.

- **One focus surface** — stopwatch and Pomodoro are mutually exclusive, both
  live in the same dial, with an immersive full-screen mode.
- **Editable calendar** — 3-day timeline on phones, 7-day on tablets and
  landscape; tap to create, drag to move, drag the edge to resize.
- **Habits** — every time-based goal is one entity with a monthly green heatmap,
  current and longest streak, and a linked project.
- **Stats** — week/month reports, 8-week trend, weekday and time-of-day patterns,
  focus sources, session lengths, project heatmaps and consistency.
- **Works offline** — start, pause, resume, switch project, edit notes and stop
  locally; sessions queue on the device and reconcile deterministically when
  you reconnect. Calendar edits stay online.
- **Timer themes** — Classic colored with a curated accent palette is free.
  Every styled theme is Pro and restyles the timer, fullscreen, and app chrome;
  free accounts can preview any styled theme for 10 minutes before it reverts
  to Classic colored.
- **Browser sign-in** — device handoff, so the password never enters the app.
  Pro subscriptions are available through Google Play in Settings, and Pro
  bought on the web is honoured here too.

<table>
  <tr>
    <td width="33%" align="center"><img src="android/docs/screenshots/07-timer-running.png" alt="Running timer" width="100%"><br/><sub><b>Running timer</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/03-calendar.png" alt="Calendar" width="100%"><br/><sub><b>Calendar</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/habits-streaks-expanded.png" alt="Habits and streaks" width="100%"><br/><sub><b>Habits, heatmaps &amp; streaks</b></sub></td>
  </tr>
  <tr>
    <td width="33%" align="center"><img src="android/docs/screenshots/05-projects.png" alt="Projects" width="100%"><br/><sub><b>Project hierarchy</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/06-stats.png" alt="Stats" width="100%"><br/><sub><b>Stats</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/01-launch.png" alt="Sign in" width="100%"><br/><sub><b>Browser sign-in</b></sub></td>
  </tr>
</table>

<h4>Theme gallery</h4>

<table>
  <tr>
    <td width="33%" align="center"><img src="android/docs/screenshots/retro-10-styles.png" alt="Ten retro Android timer themes" width="100%"><br/><sub><b>Retro — ten hardware eras</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/glass-liquid.png" alt="Glass and liquid Android timer themes" width="100%"><br/><sub><b>Glass, frost &amp; aurora</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/nature-replaced.png" alt="Nature Android timer themes" width="100%"><br/><sub><b>Nature &amp; botanical</b></sub></td>
  </tr>
  <tr>
    <td width="33%" align="center"><img src="android/docs/screenshots/styled-sheet-1.png" alt="Minimal, nature, glass and neon Android timer themes" width="100%"><br/><sub><b>Minimal · Nature · Glass · Neon</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/styled-sheet-2.png" alt="Sci-fi, tactile, print and terminal Android timer themes" width="100%"><br/><sub><b>Sci-fi · Tactile · Print · Terminal</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/styled-sheet-3.png" alt="High contrast and seasonal Android timer themes" width="100%"><br/><sub><b>High contrast · Seasonal</b></sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://github.com/coder-wolf/kairos/tree/main/android/docs/screenshots/styled">All styled theme screenshots</a> ·
  <a href="https://github.com/coder-wolf/kairos/tree/main/android/docs/screenshots/retro">All retro theme screenshots</a>
</p>

<sub><b>Requires</b> Android 8 Oreo or later (minSdk 26) · <a href="android/README.md">Build from source</a></sub>

---

## Architecture

Four independent clients, one API. They share **no source code** — only the HTTP
contract exposed by the `web` app — so an API change is a multi-platform change.

```mermaid
flowchart LR
    subgraph Clients
        M["macOS<br/>SwiftUI"]
        W["Windows<br/>Avalonia · .NET 10"]
        A["Android<br/>Compose · Kotlin"]
        B["Browser<br/>React"]
    end
    APP["Next.js app<br/>web/ · API routes"]
    DB[("PostgreSQL<br/>Prisma")]

    M --> APP
    W --> APP
    A --> APP
    B --> APP
    APP --> DB
```

| Platform | Directory | Stack | Status |
|---|---|---|---|
| **Web** | `web/` | Next.js 16 · React 19 · Prisma · PostgreSQL | Live — also backend & download site |
| **macOS** | `macos/` | SwiftUI · XcodeGen | v1.0.12 preview |
| **Windows** | `windows/` | C# / .NET 10 · Avalonia 12 | v1.0.7 preview |
| **Android** | `android/` | Kotlin · Jetpack Compose | v1.4.43 preview |

---

## Quick start

<details open>
<summary><b>Web</b> — Node 24 + pnpm 10</summary>

```bash
cd web
pnpm install
cp .env.example .env      # set DATABASE_URL and SESSION_SECRET
pnpm db:generate
pnpm db:push              # or: pnpm db:migrate
pnpm db:seed              # optional demo data
pnpm dev                  # http://localhost:3000
```

</details>

<details>
<summary><b>macOS</b> — macOS 14+, full Xcode, XcodeGen</summary>

```bash
brew install xcodegen
cd macos
xcodegen generate
open Kairos.xcodeproj
```

If `xcode-select` points at Command Line Tools only:
`sudo xcode-select -s /Applications/Xcode.app`

</details>

<details>
<summary><b>Windows</b> — .NET 10 SDK</summary>

```bash
cd windows/Kairos.Windows
dotnet run
```

Avalonia also runs on macOS for development and visual QA.

</details>

<details>
<summary><b>Android</b> — JDK 17 + Android SDK</summary>

```bash
cd android
./gradlew :app:assembleDebug
```

Point a build at a local API with
`-PKAIROS_API_BASE=http://10.0.2.2:3000` (emulator loopback).

</details>

Each platform's own `README.md` covers environment quirks, local-API overrides
and release steps.

---

## CI

Four independent workflows, each filtered to its own directory so a change to one
platform never rebuilds the others.

| Workflow | Runner | Gate |
|---|---|---|
| [`web.yml`](.github/workflows/web.yml) | ubuntu · Node 24 · pnpm | lint + build |
| [`macos.yml`](.github/workflows/macos.yml) | macOS · Xcode | unsigned Debug build |
| [`windows.yml`](.github/workflows/windows.yml) | windows · .NET 10 | Release build |
| [`android.yml`](.github/workflows/android.yml) | ubuntu · JDK 17 | debug APK + artifact |

Builds are currently unsigned/debug. Release signing and notarization are handled
locally — see [`macos/RELEASE.md`](macos/RELEASE.md).

---

## Documentation

| Document | What's in it |
|---|---|
| [`PRD.md`](PRD.md) | Product requirements and scope |
| [`UserPersona.md`](UserPersona.md) | Who this is for |
| [`Marketing.md`](Marketing.md) | Positioning, funnel, launch plan |
| [`marketing/README.md`](marketing/README.md) | Campaign kit: key art, social graphics, press kit, copy |
| [`SECRETS.md`](SECRETS.md) | Credential inventory, storage and recovery |
| [`AGENTS.md`](AGENTS.md) | Conventions and gotchas for AI coding agents |

---

## Security

This repository is **public**. Credentials are never committed — they live in a
Bitwarden vault and are synced into place with `scripts/secrets.sh`. See
[`SECRETS.md`](SECRETS.md) before touching environment files or Android signing.

## Contributing

Small, focused changes are welcome.

- Keep platform-specific work inside that platform's directory.
- Run the matching build or lint locally — CI only runs the affected platform's workflow.
- Never commit `.env`, keystores, or `local.properties`.

---

<div align="center">
  <sub>
    <b>Kairos</b> — time well spent.<br />
    No license chosen yet; all rights reserved. Add a <code>LICENSE</code> before accepting external contributions.
  </sub>
</div>
