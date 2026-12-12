<p align="center">
  <img src="web/public/brand/readme-banner.png" alt="Kairos — time well spent" width="100%">
</p>

<p align="center">
  <a href="https://kairos-app.live"><b>Live app</b></a> &nbsp;·&nbsp;
  <a href="https://kairos-app.live/login"><b>Demo</b></a> &nbsp;·&nbsp;
  <a href="https://kairos-app.live/download"><b>Download</b></a> &nbsp;·&nbsp;
  <a href="PRD.md"><b>Product doc</b></a>
</p>

<p align="center">
  <sub>Demo workspace &nbsp;·&nbsp; <code>demo@kairos.app</code> / <code>demo1234</code></sub>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
  <img alt="SwiftUI" src="https://img.shields.io/badge/SwiftUI-macOS_14+-F05138?logo=swift&logoColor=white" />
  <img alt="Avalonia" src="https://img.shields.io/badge/Avalonia-.NET_10-512BD4?logo=dotnet&logoColor=white" />
  <img alt="Kotlin" src="https://img.shields.io/badge/Kotlin-Compose-7F52FF?logo=kotlin&logoColor=white" />
</p>

<p align="center">
  <sub><a href="#why-kairos">Why</a> &nbsp;·&nbsp; <a href="#tour">Tour</a> &nbsp;·&nbsp; <a href="#native-companions">Native apps</a> &nbsp;·&nbsp; <a href="#architecture">Architecture</a> &nbsp;·&nbsp; <a href="#quick-start">Quick start</a> &nbsp;·&nbsp; <a href="#ci">CI</a> &nbsp;·&nbsp; <a href="#documentation">Docs</a></sub>
</p>

<table>
  <tr>
    <td align="center" width="25%"><h3>4</h3><sub>client platforms</sub></td>
    <td align="center" width="25%"><h3>1</h3><sub>shared HTTP contract</sub></td>
    <td align="center" width="25%"><h3>0</h3><sub>lines shared between clients</sub></td>
    <td align="center" width="25%"><h3>146</h3><sub>commits of history preserved</sub></td>
  </tr>
</table>

---

<sub><b>01 — PRODUCT</b></sub>

## Why Kairos

> Most trackers tell you how long you worked.
> Kairos tells you whether that time went where you said it mattered.

| | |
|---|---|
| **One-click timers** | Start tracking immediately, or run a Pomodoro block with a keystroke. |
| **Time-based goals** | Give any project a weekly or monthly target; actual time rolls up against it. |
| **Time-blocking calendar** | Drag sessions across a week and fix your schedule in minutes, not lists. |
| **Habits & streaks** | Consistency measured in minutes of real attention, not checkboxes. |
| **Calm analytics** | Where the weeks actually went — without a wall of vanity metrics. |
| **Native companions** | The timer lives in your menu bar, system tray, or phone. |

---

<sub><b>02 — TOUR</b></sub>

## A week in Kairos

<table>
  <tr>
    <td width="100%" align="center"><img src="web/docs/screenshots/dashboard.png" alt="Kairos dashboard" width="100%"></td>
  </tr>
</table>

**The dashboard answers the week in one screen** — today's total, the weekly
total, how much of it was goal-directed, and the current streak.

<table>
  <tr>
    <td width="33%" align="center"><img src="web/docs/screenshots/timer.png" alt="Focus timer" width="100%"><br/><sub><b>1 · Start</b><br/>One click, or a Pomodoro block.</sub></td>
    <td width="33%" align="center"><img src="web/docs/screenshots/calendar.png" alt="Calendar" width="100%"><br/><sub><b>2 · Place</b><br/>Drag the week into shape.</sub></td>
    <td width="33%" align="center"><img src="web/docs/screenshots/analytics.png" alt="Analytics" width="100%"><br/><sub><b>3 · Review</b><br/>See where the hours went.</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="52%" align="center"><img src="web/docs/screenshots/goals.png" alt="Goals" width="100%"><br/><sub><b>Goals roll up across the project tree</b></sub></td>
    <td width="48%" valign="middle">
      <p><b>Goals are hierarchical.</b> Set a weekly or monthly target at any level
      — a project, a folder, or the whole workspace — and time logged below rolls
      up into it.</p>
      <p><b>Streaks count minutes.</b> Consistency means real attention, so a day
      counts when you actually put time in, not when you ticked a box.</p>
    </td>
  </tr>
</table>

---

<sub><b>03 — COMPANIONS</b></sub>

## Native companions

The web app is the source of truth. The desktop and mobile clients are thin, fast
surfaces around the same API — and all of them sign in through the browser, so a
password never enters the native app.

### macOS

<table>
  <tr>
    <td width="52%" valign="middle">
      <p><b>A menu-bar-first SwiftUI app.</b> The timer lives in your menu bar and
      expands into a full window when you need it.</p>
      <ul>
        <li>Menu bar popover with idle, running, paused and offline states</li>
        <li>Native timer and Pomodoro that survive relaunch</li>
        <li>Calendar adapts between 3, 5 and 7 days with window width</li>
        <li>Offline cache with exponential-backoff reconnect</li>
        <li><code>⌃⌥Space</code> start/pause · <code>⌃⌥⇧Space</code> stop · <code>⌃⌥K</code> open</li>
        <li>Deep links: <code>kairos://timer</code>, <code>kairos://calendar/YYYY-MM-DD</code></li>
      </ul>
      <p><sub><b>Requires</b> macOS 14 Sonoma+ · Universal binary · <a href="https://kairos-app.live/download">Download the DMG →</a> · <a href="macos/README.md">Build from source</a></sub></p>
    </td>
    <td width="48%" align="center"><img src="web/public/brand/mac-timer.png" alt="Kairos for macOS — timer" width="100%"><br/><sub><b>Timer, Today panel and Pomodoro</b></sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="43%" align="center"><img src="web/public/brand/mac-calendar.png" alt="Kairos for macOS — calendar" width="100%"><br/><sub><b>Editable 3 / 5 / 7-day calendar</b></sub></td>
    <td width="57%" align="center"><img src="macos/Design/menu-bar-dark.png" alt="Kairos menu bar popover" width="72%"><br/><sub><b>The menu bar popover — start, pause, pick a project and run Pomodoro without leaving your current app</b></sub></td>
  </tr>
</table>

### Android

<table>
  <tr>
    <td width="38%" align="center"><img src="android/docs/screenshots/kairos-demo.gif" alt="Kairos for Android — start a timer, switch to the calendar" width="100%"></td>
    <td width="62%" valign="middle">
      <p><b>One focus surface, two modes.</b> Stopwatch and Pomodoro share a
      single dial and are mutually exclusive, with an immersive full-screen mode.</p>
      <ul>
        <li>Editable calendar — tap to create, drag to move, drag the edge to resize</li>
        <li>Habits with monthly heatmaps, current and longest streak</li>
        <li>Stats — week/month reports, 8-week trend, weekday and time-of-day patterns</li>
        <li>Offline cache and local timer fallback with a foreground notification</li>
        <li>Browser device handoff; billing stays on the web, no in-app purchases</li>
      </ul>
      <p><sub><b>Requires</b> Android 8 Oreo+ (minSdk 26) · <a href="android/README.md">Build from source</a></sub></p>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%" align="center"><img src="android/docs/screenshots/07-timer-running.png" alt="Running timer" width="100%"><br/><sub><b>Running timer</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/03-calendar.png" alt="Calendar" width="100%"><br/><sub><b>Three-day calendar</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/04-habits.png" alt="Habits" width="100%"><br/><sub><b>Habits &amp; heatmaps</b></sub></td>
  </tr>
  <tr>
    <td width="33%" align="center"><img src="android/docs/screenshots/05-projects.png" alt="Projects" width="100%"><br/><sub><b>Project hierarchy</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/06-stats.png" alt="Stats" width="100%"><br/><sub><b>Stats</b></sub></td>
    <td width="33%" align="center"><img src="android/docs/screenshots/01-launch.png" alt="Sign in" width="100%"><br/><sub><b>Browser sign-in</b></sub></td>
  </tr>
</table>

### Windows

**Avalonia 12 / .NET 10** — the same surfaces as the Mac app: tray access, timer,
Today panel, Pomodoro, workspace projects and the editable 3 / 5 / 7-day
calendar, with global shortcuts, notifications, launch at login and
single-instance activation. Avalonia was chosen over WinUI 3 so the code builds
and can be visually checked on macOS while still cross-publishing a Windows
executable.

<sub><b>Requires</b> Windows 11 (x64) · <a href="windows/README.md">Build from source</a></sub>

### Feature matrix

|  | Web | macOS | Windows | Android |
|---|:---:|:---:|:---:|:---:|
| Timer | ✓ | ✓ | ✓ | ✓ |
| Pomodoro | ✓ | ✓ | ✓ | ✓ |
| Calendar | ✓ | 3 / 5 / 7 d | 3 / 5 / 7 d | 3 / 7 d |
| Goals &amp; habits | ✓ | — | — | ✓ |
| Analytics | ✓ | — | — | ✓ |
| Browser sign-in | — | ✓ | — | ✓ |
| Billing | ✓ | web | web | web |

---

<sub><b>04 — SYSTEM</b></sub>

## Architecture

Four independent clients, one API. They share **no source code** — only the HTTP
contract exposed by `web` — so an API change is a multi-platform change.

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
| **macOS** | `macos/` | SwiftUI · XcodeGen | v1.0.3 preview |
| **Windows** | `windows/` | C# / .NET 10 · Avalonia 12 | v1.0.3 preview |
| **Android** | `android/` | Kotlin · Jetpack Compose | v1.4.2 preview |

### Repository map

```
web/        Next.js app · Prisma schema · API routes · public downloads
macos/      SwiftUI app (project.yml is the source of truth; .xcodeproj generated)
windows/    Avalonia desktop app
android/    Kotlin + Compose app
scripts/    Cross-platform maintenance (secrets)
.github/    Per-platform CI workflows
```

---

<sub><b>05 — BUILD</b></sub>

## Quick start

| Platform | Needs | Command |
|---|---|---|
| Web | Node 24 · pnpm 10 | `cd web && pnpm install && pnpm db:generate && pnpm dev` |
| macOS | macOS 14+ · Xcode · XcodeGen | `cd macos && xcodegen generate && open Kairos.xcodeproj` |
| Windows | .NET 10 SDK | `cd windows/Kairos.Windows && dotnet run` |
| Android | JDK 17 · Android SDK | `cd android && ./gradlew :app:assembleDebug` |

<details>
<summary><b>Web — full setup</b></summary>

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
<summary><b>macOS — Xcode notes</b></summary>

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
<summary><b>Windows — running on macOS for QA</b></summary>

Avalonia builds and runs on macOS, which is how the Windows client is visually
checked. Point a build at a local API with `KAIROS_API_BASE=http://localhost:3000`.

</details>

<details>
<summary><b>Android — local API</b></summary>

```bash
cd android
./gradlew :app:assembleDebug -PKAIROS_API_BASE=http://10.0.2.2:3000
```

`10.0.2.2` is the host loopback as seen from the emulator.

</details>

Each platform's own `README.md` covers environment quirks, local-API overrides
and release steps.

---

<sub><b>06 — OPERATE</b></sub>

## CI

Four independent workflows, each filtered to its own directory so a change to one
platform never rebuilds the others.

<p>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/web.yml"><img alt="web" src="https://github.com/coder-wolf/kairos/actions/workflows/web.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml"><img alt="macos" src="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml"><img alt="windows" src="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/android.yml"><img alt="android" src="https://github.com/coder-wolf/kairos/actions/workflows/android.yml/badge.svg?branch=main" /></a>
</p>

| Workflow | Runner | Gate |
|---|---|---|
| [`web.yml`](.github/workflows/web.yml) | ubuntu · Node 24 · pnpm | lint + build |
| [`macos.yml`](.github/workflows/macos.yml) | macOS · Xcode | unsigned Debug build |
| [`windows.yml`](.github/workflows/windows.yml) | windows · .NET 10 | Release build |
| [`android.yml`](.github/workflows/android.yml) | ubuntu · JDK 17 | debug APK + artifact |

Builds are currently unsigned/debug. Release signing and notarization are handled
locally — see [`macos/RELEASE.md`](macos/RELEASE.md).

## Security

This repository is **public**. Credentials are never committed — they live in a
Bitwarden vault and are synced into place with `scripts/secrets.sh`. See
[`SECRETS.md`](SECRETS.md) before touching environment files or Android signing.

---

<sub><b>07 — REFERENCE</b></sub>

## Documentation

| Document | What's in it |
|---|---|
| [`PRD.md`](PRD.md) | Product requirements and scope |
| [`UserPersona.md`](UserPersona.md) | Who this is for |
| [`Marketing.md`](Marketing.md) | Positioning, funnel, launch plan |
| [`SECRETS.md`](SECRETS.md) | Credential inventory, storage and recovery |
| [`AGENTS.md`](AGENTS.md) | Conventions and gotchas for AI coding agents |

## Contributing

Small, focused changes are welcome.

- Keep platform-specific work inside that platform's directory.
- Run the matching build or lint locally — CI only runs the affected platform's workflow.
- Never commit `.env`, keystores, or `local.properties`.

---

<p align="center">
  <sub>
    <b>Kairos</b> — time well spent.<br />
    No license chosen yet; all rights reserved. Add a <code>LICENSE</code> before accepting external contributions.
  </sub>
</p>
