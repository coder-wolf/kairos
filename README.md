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
  <img alt="macOS" src="https://img.shields.io/badge/macOS-1.0.3-000?logo=apple&logoColor=white" />
  <img alt="Windows" src="https://img.shields.io/badge/Windows-1.0.3-0078D4?logo=windows&logoColor=white" />
  <img alt="Android" src="https://img.shields.io/badge/Android-1.4.2-3DDC84?logo=android&logoColor=black" />
</p>

<p>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/web.yml"><img alt="web" src="https://github.com/coder-wolf/kairos/actions/workflows/web.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml"><img alt="macos" src="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml"><img alt="windows" src="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/android.yml"><img alt="android" src="https://github.com/coder-wolf/kairos/actions/workflows/android.yml/badge.svg?branch=main" /></a>
</p>

<br /><br />

<a href="https://kairos-app.live">
  <img src="web/docs/screenshots/dashboard.png" alt="Kairos dashboard" width="820">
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
| **macOS** | `macos/` | SwiftUI · XcodeGen | v1.0.3 preview |
| **Windows** | `windows/` | C# / .NET 10 · Avalonia 12 | v1.0.3 preview |
| **Android** | `android/` | Kotlin · Jetpack Compose | v1.4.2 preview |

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
