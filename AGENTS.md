# AGENTS.md — Kairos monorepo

Agent-facing notes. Read this before changing anything: it records decisions that
are **not** obvious from the code. Human-facing docs: `PRD.md`, `SECRETS.md`, and
each platform's `README.md`.

## What this repo is

Kairos is a time-tracking + goals app. This is a **monorepo** of four independent
clients plus one backend. They share **no source code** — only the HTTP API
exposed by `web` — so a change to the API is a multi-platform change.

| Path | Stack | Runs on |
|---|---|---|
| `web/` | Next.js 16 (App Router) · React 19 · Prisma 6 · PostgreSQL | Vercel |
| `macos/` | SwiftUI · Xcode, generated from `project.yml` by XcodeGen | macOS 14+ |
| `windows/` | C# / .NET 10 · Avalonia 12 | Windows |
| `android/` | Kotlin · Compose · AGP 9.5.3 · Gradle 9.9.3 | Android 8+ (minSdk 26) |

`web` is the backend and the marketing/download site (it serves `web/public/downloads/`).

## First five minutes

```bash
git log --oneline -15
cat SECRETS.md
ls .github/workflows
git remote -v                # public repo: coder-wolf/kairos
```

If `bw status` says unauthenticated, read `SECRETS.md` before touching web env
or Android signing.

## Build & test (verified)

```bash
# web — needs web/.env (or dummy values; see below)
cd web && pnpm install && pnpm db:generate && pnpm lint && pnpm build

# android — needs JDK 17 and the Android SDK (android/local.properties)
cd android && ./gradlew :app:assembleDebug

# macos — needs Xcode; run xcodegen only if you edited project.yml
cd macos && xcodegen generate   # optional, regenerates Kairos.xcodeproj
xcodebuild -project macos/Kairos.xcodeproj -scheme Kairos \
  -configuration Debug -destination 'platform=macOS' build

# windows — needs .NET 10 SDK
dotnet build windows/Kairos.Windows/Kairos.Windows.csproj -c Release
```

`next build` works with **dummy** `DATABASE_URL` / `SESSION_SECRET`: every app
route is dynamic (`ƒ`), so nothing connects to Postgres at build time. CI relies
on this.

## CI

Four workflows in `.github/workflows/`, each filtered by path so they stay
independent. Editing a workflow file triggers that workflow.

| Workflow | Runner | Gate |
|---|---|---|
| `web.yml` | ubuntu, Node 24, pnpm 10.15.0 | lint + build |
| `android.yml` | ubuntu, JDK 17 | `assembleDebug` |
| `macos.yml` | macos-latest | unsigned Debug build |
| `windows.yml` | windows-latest | Release build |

All are currently unsigned/debug — no release signing yet. Add `scripts/**` or
new top-level dirs to the relevant `paths:` list if you want them gated.

## Secrets — see `SECRETS.md`

- Stored in a **Bitwarden** item named `Kairos secrets`; `scripts/secrets.sh`
  moves them in/out.
- **The repo is public.** Never commit `web/.env`, `android/keystore.properties`,
  `android/keystore/*.jks`, or `android/local.properties`. They are gitignored;
  verify with `git check-ignore -v <path>` and audit with
  `git ls-files | grep -Ei 'keystore|\.env$|local\.properties'` (must be empty).
- GitHub Actions secrets are **write-only** — usable by workflows, never a backup.
- Vercel env vars are authoritative for production.
- The Vercel project's **Root Directory must be `web`**. There is no root
  `package.json`, so if it resets to `.` every build dies in ~9s with
  `NEXT_NO_VERSION` while the site keeps serving the last good deployment —
  pushes look shipped but aren't.

## Hard-won gotchas

- **macOS ships bash 3.2.** Scripts must avoid `mapfile`, associative arrays, etc.
  Test with `/bin/bash -n`.
- **Heredoc + pipe conflict.** `cmd | python3 - <<'PY'` feeds the *script* to
  stdin, not `cmd`. Pass data via an env var instead (see `scripts/secrets.sh`).
- **Bitwarden free tier has no file attachments.** The `.jks` is embedded as
  `ANDROID_KEYSTORE_BASE64` in the note. Do not "fix" this by re-adding an
  attachment step without checking the plan.
- **Do not add `android-actions/setup-android@v3`** to CI. It tries to install the
  removed `tools` package and fails; the runner image already has the SDK and AGP
  auto-installs missing platforms.
- **`windows/Kairos.Windows/dist/`** is build output. It was once committed by
  mistake and purged from history; `windows/**/dist/` must stay ignored.
- **Node is pinned to 24.x** in `web/package.json` engines. A local Node 22 only
  prints an "Unsupported engine" warning and still builds.
- **`web/AGENTS.md`** contains a block that `next dev` regenerates. Don't strip it
  from diffs; committing it keeps the tree clean.
- `.gitattributes` normalizes text to LF except `*.bat` / `*.cmd` / `*.ps1` (CRLF).

## Git history (read before rewriting anything)

- The 146 commits of the original web-only repo were grafted under `web/` with
  `git-filter-repo --to-subdirectory-filter`. `git log --follow` works.
- The original web-only history is preserved on the remote as tag **`pre-monorepo`**
  (`bc4b637`). Do not delete it.
- `main` has been force-pushed twice (prefix graft, then a history split to drop
  Windows build output). Clones older than the force-push are stale — re-clone
  rather than merge.

## Conventions

- Keep platform-specific files in their own directory; put cross-platform docs,
  `AGENTS.md`, `SECRETS.md`, and `scripts/` at the root.
- Release tags are namespaced per platform: `macos/v1.2.0`, `android/v1.2.0`, …
- Don't introduce a root `package.json` or workspace tooling; the four builds are
  intentionally independent.
