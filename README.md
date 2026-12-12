# Kairos

### Time well spent.

Kairos is a personal productivity workspace built around one idea: **if something matters, give it time, track that time, and watch your consistency add up.**

It combines flexible project organization, frictionless time tracking, independent time-based goals, habit streaks, Pomodoro focus blocks, a weekly time-blocking calendar, and calm analytics into one workspace — dark by default. Native companions for macOS, Windows and Android put the timer where you already are.

[**Live app**](https://kairos-app.live) · [**Demo**](https://kairos-app.live) — `demo@kairos.app` / `demo1234` · [**Download**](https://kairos-app.live/download)

<p>
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" />
  <img alt="Prisma" src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" />
</p>

<p>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/web.yml"><img alt="web" src="https://github.com/coder-wolf/kairos/actions/workflows/web.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml"><img alt="macos" src="https://github.com/coder-wolf/kairos/actions/workflows/macos.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml"><img alt="windows" src="https://github.com/coder-wolf/kairos/actions/workflows/windows.yml/badge.svg?branch=main" /></a>
  <a href="https://github.com/coder-wolf/kairos/actions/workflows/android.yml"><img alt="android" src="https://github.com/coder-wolf/kairos/actions/workflows/android.yml/badge.svg?branch=main" /></a>
</p>

![Kairos dashboard](web/docs/screenshots/dashboard.png)

## Why Kairos

Most time trackers answer "how many hours did I work?" Kairos answers better questions:

- How much time did I invest in my startup this week?
- Which project has been getting neglected?
- Am I actually reading every day, or only intending to?
- Is my time aligned with the priorities I chose?
- How has my allocation changed over the last six months?

Time is the unit of progress here — not task checkboxes or vague productivity scores.

## Platforms

This is a monorepo of four independent clients. They share **no source code** — only the HTTP API exposed by `web` — so a change to the API is a multi-platform change.

| Platform | Stack | Status |
|---|---|---|
| **Web** (`web/`) | Next.js 16 · React 19 · Prisma · PostgreSQL | Live — also the backend and download site |
| **macOS** (`macos/`) | SwiftUI · XcodeGen | v1.0.3 preview |
| **Windows** (`windows/`) | C# / .NET 10 · Avalonia 12 | v1.0.3 preview |
| **Android** (`android/`) | Kotlin · Jetpack Compose | v1.4.2 preview |

## Repository layout

```
web/        Next.js app, Prisma schema, API routes, public downloads
macos/      SwiftUI app (project.yml is the source of truth; .xcodeproj is generated)
windows/    Avalonia desktop app
android/    Kotlin/Compose app
scripts/    Cross-platform maintenance scripts (secrets)
.github/    Per-platform CI workflows
```

Top-level docs: `PRD.md` (product requirements), `Marketing.md`, `UserPersona.md`,
`SECRETS.md` (credential handling), `AGENTS.md` (notes for AI coding agents).

## Quick start

### Web

Requires Node 24 and pnpm 10.

```bash
cd web
pnpm install
cp .env.example .env      # set DATABASE_URL and SESSION_SECRET
pnpm db:generate
pnpm db:push              # or: pnpm db:migrate
pnpm db:seed              # optional demo data
pnpm dev                  # http://localhost:3000
```

### macOS

Requires macOS 14+, full Xcode, and XcodeGen (`brew install xcodegen`).

```bash
cd macos
xcodegen generate
open Kairos.xcodeproj
```

### Windows

Requires the .NET 10 SDK. Avalonia also runs on macOS for development.

```bash
cd windows/Kairos.Windows
dotnet run
```

### Android

Requires JDK 17 and the Android SDK.

```bash
cd android
./gradlew :app:assembleDebug
```

Each platform has its own `README.md` with environment quirks, local-API overrides and release steps.

## CI

Four independent workflows, each filtered to its own directory so a change to one platform does not rebuild the others:

| Workflow | Runner | Gate |
|---|---|---|
| [`web.yml`](.github/workflows/web.yml) | ubuntu · Node 24 · pnpm | lint + build |
| [`macos.yml`](.github/workflows/macos.yml) | macOS · Xcode | unsigned Debug build |
| [`windows.yml`](.github/workflows/windows.yml) | windows · .NET 10 | Release build |
| [`android.yml`](.github/workflows/android.yml) | ubuntu · JDK 17 | debug APK + artifact |

Builds are currently unsigned/debug; release signing and notarization are handled locally (see `macos/RELEASE.md`).

## Secrets

This repository is **public**. Credentials are never committed — they live in a Bitwarden vault and are synced into place with `scripts/secrets.sh`. See [`SECRETS.md`](SECRETS.md) for the inventory and recovery procedure.

## Contributing

Small, focused changes are welcome. Please:

- Keep platform-specific work inside that platform's directory.
- Run the matching build/lint locally before opening a PR — CI runs only that platform's workflow.
- Never commit `.env`, keystores, or `local.properties`.

## License

No license has been chosen yet, so all rights are reserved. If you intend to accept
external contributions, add a `LICENSE` file first.
