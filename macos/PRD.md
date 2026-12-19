# Kairos for macOS — Product Requirements Document

**Status:** Draft for review
**Owner:** Kairos (solo maker)
**Last updated:** December 9, 2026
**Related:** `../PRD.md`, `../UserPersona.md`, `../Marketing.md`

---

## 1. Summary

Kairos for macOS is a **small, fast, native companion app** for the two things a desktop user needs most:

1. **Timer and Pomodoro first** — start, pause, and stop from the menu bar or a compact native window.
2. **An editable adaptive time-block calendar** — see 3, 5, or 7 days at once as the window widens, with the current time and live entry.

Everything else lives on the web: projects management, editing entries, goals, analytics, history, week view, billing, and settings that aren’t Mac-specific. The app provides clear “Open on web” links instead of rebuilding the workspace.

It is **fully native SwiftUI from v1.0** — no web view, no wrapper, no incremental migration. It shares the same account, timer, sessions, and Pro entitlement as the web app.

**Lightweight is a feature.** No database, no embedded browser engine, no background sync framework. Target: on the order of **10–15 MB download**, **under 40 MB installed**, **under 100 MB idle memory**, and **under 1 second** to a usable menu bar.

### Decision log
| Date | Decision | Notes |
|---|---|---|
| 2026-12-09 | **Fully native SwiftUI in v1.0** | No web view, no wrapper, no incremental migration. |
| 2026-12-09 | **Timer + Pomodoro first, day viewer second** | The app is intentionally smaller than the web app. |
| 2026-12-09 | **Direct DMG only** | No Mac App Store; Developer ID signing, notarization, Sparkle. |
| 2026-12-09 | **Default shortcuts** | `⌃⌥Space` start/pause, `⌃⌥⇧Space` stop, `⌃⌥K` open app; configurable. |
| 2026-12-09 | **Pomodoro in v1.0** | Native cycle, menu bar state, notifications, saves focus sessions. |
| 2026-12-09 | **Device-token auth via native handoff** | `ASWebAuthenticationSession`, Keychain token, one-time code. |
| 2026-12-09 | **Read-only offline mode** | Superseded 2026-12-19: timer controls work offline and queue changes. |
| 2026-12-19 | **Offline timer queue with conflict resolution** | Start/pause/resume/stop/switch project/note work offline; queued timer changes sync on reconnect, with deterministic conflict handling against other devices. Calendar entry editing stays online-only. |
| 2026-12-09 | **macOS 14.0+, universal** | Apple silicon and Intel. |
| 2026-12-09 | **App identity** | Name “Kairos”; bundle `live.kairos-app.mac`; scheme `kairos`. |
| 2026-12-09 | **Telemetry** | Opt-in crash reports plus server-side aggregate counts. |

---

## 2. Why this shape

The web app is the full workspace. The Mac app exists to remove the browser from the daily loop without duplicating the product:

- Timers in under two seconds from any app.
- Pomodoro with reliable system notifications.
- A quick look at today’s blocks.
- A clear offline state instead of a broken page.

**The app is a companion, not a replacement.** Its restraint is what makes it fast, small, and calm.

---

## 3. Goals and non-goals

### Goals
1. Timer control in **under two seconds** from any app.
2. A **Pomodoro-first** experience with menu bar presence and native notifications.
3. An **editable 3-day calendar** that shows blocks, totals, the live timer, and the current time clearly.
4. Fully native, signed, notarized, auto-updating app.
5. A genuinely small footprint: no web view, no local database, minimal background work.
6. Honest offline behavior with cached visibility and safe recovery.
7. Better daily tracking retention for Mac users.

### Non-goals (v1)
- Freeform drag-to-move gestures (drag-to-create, drag-to-resize, click-to-edit, and delete are in v1).
- Week or month calendar views.
- Project creation, renaming, archiving, or reordering (web only; the app only selects).
- Goals, habits, streaks, analytics, and history browsing.
- Week or month calendar views.
- Billing checkout, plan changes, or invoices.
- Team features, sharing, imports, or exports.
- Automatic tracking, screenshots, or window-title capture.
- Queued offline writes.
- iOS, iPadOS, watchOS, Windows, or Linux.
- Native widgets, Shortcuts actions, or AppleScript (post-v1).

---

## 4. Target users

From `../UserPersona.md`:

| Persona | Mac need |
|---|---|
| **Sam — solo founder** | Start a timer between tools without a browser tab. |
| **Noor — engineer** | Menu bar timer and Pomodoro that survive full-screen apps. |
| **Priya — consultant** | A quick daily view of billable vs. internal blocks. |
| **Dana — learner** | Study Pomodoros with native notifications. |
| **Lena — portfolio life** | A quiet daily glance at where the day went. |

Launch audience: existing Kairos users on macOS, then new users from the website and Product Hunt.

---

## 5. Product principles

1. **The menu bar is the product.** The fastest path is the timer.
2. **Native all the way.** Real SwiftUI, real sheets, real notifications. No web view.
3. **Small by design.** Every feature must justify its memory, binary size, and cognitive cost.
4. **One source of truth.** The server owns timers and sessions; the app owns presentation and cache.
5. **Calm.** No dock bounce, streak badges, or gamified noise.
6. **Honest states.** Offline, saving, signed out, and failed are explicit.
7. **Send people to the web when that’s the right tool.**

---

## 6. v1.0 scope

### 6.1 Authentication and onboarding
- First launch explains the app, privacy, and the web handoff.
- **Sign in** via `ASWebAuthenticationSession` to `kairos-app.live/desktop/connect`.
- One-time code exchanged for a **device token** in the app's sandboxed storage.
- Device is listed and revocable in web Settings → Connected devices.
- Onboarding asks for notification permission and offers shortcut setup.
- Sign out clears token, cache, and Pomodoro state.
- Free/Pro status shown; upgrade opens web billing.

### 6.2 Menu bar (primary surface)
- `MenuBarExtra` with template icon states: signed out, idle, running, paused, Pomodoro focus, Pomodoro break, offline.
- Popover:
  - Current project and description.
  - Elapsed/remaining time, updating once per second.
  - Start / pause / resume / stop.
  - Project picker including **No project**.
  - Pomodoro start and phase controls (pause, skip, end).
  - “Open Kairos”, “Settings”, “Quit”.
- Optional menu bar elapsed text.
- Opening the popover never changes timer state.

### 6.3 Timer
- Native dial with elapsed time and a 60-minute ring.
- Project selector (read-only hierarchy, searchable) with “No project”.
- Description field (saved while running, 280 characters).
- Start, pause, resume, stop.
- Changing project mid-session updates the running timer.
- Regular timer and Pomodoro are mutually exclusive; the app states which is active.
- Short-session rules match the web.
- Stopping saves on the server and refreshes the day view.

### 6.4 Pomodoro (Pro)
- Native focus/break cycle with presets and custom durations.
- Menu bar phase state, remaining time, and progress.
- Start, pause, resume, skip, end.
- Native notifications with actions (“Pause”, “Start break”, “Skip”), optional sound.
- Focus blocks save as `POMODORO` sessions; partial blocks follow the web’s 30-second rule.
- Runs while the main window is closed; restored after relaunch.
- Free users see a clear upgrade path to the web.
- Cannot run alongside a regular timer.

### 6.5 Calendar (3 / 5 / 7 days, editable)
A native multi-day view centered on the selected day. The window shows 3, 5, or 7 days depending on available width.

- 24-hour vertical timeline with hour lines, column separators, and overlap lanes.
- **Current time:** shown with a line and time badge in the today column; the view scrolls to it by default.
- **Navigation:** previous/next page of days, Today, jump-to-now, and New entry.
- **Columns:** each day has its own header, total, session count, and live blocks.
- **Live timer and Pomodoro** appear as growing blocks in the today column.
- **Editing:** click a block to edit project, start/end, and details; drag its bottom edge to resize; delete from the sheet.
- **Creating:** drag empty time in any column to select a range, or use New entry.
- Overnight sessions are clipped to each day with a marker.
- Empty state: “Nothing tracked here yet. Start a timer, or click an empty spot to add time.”
- Offline: cached blocks remain visible; timer runs locally and queued timer sessions appear immediately; calendar entry editing is disabled until reconnect.
- Pomodoro focus sessions are saved as normal time sessions and count in daily totals.

### 6.6 Project selection (read-only)
- Browse the workspace hierarchy and search.
- Select for the timer or Pomodoro.
- Archived items hidden; toggle in settings.
- Creating, renaming, moving, and archiving projects stays on the web.
- “Open projects on the web” link in the picker.

### 6.7 Settings
- Launch at login (opt-in).
- Show elapsed time in the menu bar.
- Global shortcut editor with conflict detection.
- Notification permission status and sound toggle.
- Pomodoro presets and durations.
- Timezone display (uses the server value; Mac timezone shown for reference).
- “Check for updates”.
- Sign out.
- Version/build, privacy note, feedback link.

### 6.8 Offline
The timer works offline; calendar entry editing waits for reconnect:
- Cache the last `/me`, `/items`, `/timer`, and the selected day’s sessions, plus pending offline timer state.
- Menu bar offline icon + “last synced” time.
- Start, pause, resume, stop, project switch, and notes work offline using the local clock; elapsed time keeps counting while running.
- Offline timer sessions appear immediately in the day list and totals.
- Pending timer state survives relaunch.
- Exponential backoff + retry on activation/network change.
- On reconnect, upload standalone offline sessions, slide baseline timer elapsed time to the local value, and continue local timers.
- Conflict resolution: if another device stopped/replaced the baseline timer, the server state wins and the conflict is announced; offline timer sessions still upload, and a timer started offline takes over (finalizing any server timer) so no tracked time is lost.
- Calendar create/edit/delete stays online-only with a clear reconnect message.

### 6.9 Native integrations
- Global shortcuts (configurable).
- System notifications respecting Focus modes.
- Dock menu: Start timer, Start Pomodoro, Open app.
- Deep links: `kairos://timer`, `kairos://calendar`, `kairos://calendar/<date>`.
- Launch at login via `ServiceManagement`.
- Sparkle auto-updates; opt-in crash reports.
- Light/dark appearance; VoiceOver and full keyboard navigation.

---

## 7. Where each feature lives

| Feature | Mac app | Web |
|---|---|---|
| Timer | Yes (primary) | Yes |
| Pomodoro | Yes (primary, Pro) | Yes |
| Menu bar timer | Yes | No (browser floating timer) |
| Calendar | **3-day editable** | Week calendar |
| Create/edit/delete blocks | Yes | Yes |
| Drag to move/resize blocks | Later refinement | Yes |
| Manual time entry | Yes | Yes |
| Projects management | Select only | Full CRUD |
| Goals, habits, streaks | No | Yes |
| Analytics, history | No | Yes |
| Week/month calendar | No | Yes |
| Billing / upgrade | Link only | Full |
| Settings | Mac-specific only | Full account settings |
| Offline | Timer works offline; edits wait for reconnect | Browser behavior |

Every “No” includes a clear link to the exact web page.

---

## 8. Technical architecture

### 8.1 Stack
- **Language/UI:** Swift 6, SwiftUI; AppKit where needed (status item, hotkeys, window).
- **Minimum target:** macOS 14.0, universal binary.
- **Modules:**
  - `KairosCore` — API client, models, timer engine, cache, token storage.
  - `KairosUI` — design system, timer dial, day timeline, pickers.
  - `KairosApp` — scenes, `MenuBarExtra`, settings, deep links.
- **Concurrency:** async/await; `@Observable` view models; actors for token, cache, and timer mutations.
- **Persistence:** versioned JSON cache in Application Support; token in a 0600 file in the sandboxed container. **No database.**
- **Networking:** `URLSession`, typed API client, redacted logs.
- **Dependencies:** `KeyboardShortcuts` (or a small Carbon wrapper), Sparkle. Nothing else unless justified.
- **Build:** Xcode project + Swift packages; GitHub Actions on `macos-14`; Developer ID, hardened runtime, notarization, stapled DMG.

### 8.2 Navigation
- `MenuBarExtra` popover.
- `WindowGroup` with a compact two-tab sidebar:
  - **Timer**
  - **Calendar**
- Toolbar: Start/Pause, Today, previous/next day.
- `Settings` scene.
- Window frame and selected tab persisted.

### 8.3 Authentication handoff
1. App generates PKCE verifier/challenge and opens `ASWebAuthenticationSession` at `/desktop/connect?challenge=…&device=…`.
2. User signs in on the web and approves “Connect this Mac.”
3. Redirect to `kairos://auth/callback?code=…&state=…`.
4. App verifies state and exchanges the code for a **device token**.
5. Token in sandboxed app storage; sent as `Authorization: Bearer …`.
6. 401 → clear token, show sign-in; cached data remains read-only.

No password is stored. No web view is used.

### 8.4 API surface (`/api/desktop/v1`)
Read-mostly for workspace data; writes cover the timer, Pomodoro saves, and calendar entries. Reuse the same server services as web actions.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/me` | User, workspace, timezone, plan/Pro |
| `GET` | `/items` | Read-only hierarchy, colors/icons, archived flag |
| `GET` | `/timer` | Server-authoritative timer snapshot |
| `POST` | `/timer/start` | Start (`itemId`, `description`) |
| `POST` | `/timer/pause` `/resume` `/stop` | Control and finalize |
| `PATCH` | `/timer` | Change item/description |
| `GET` | `/sessions?from=&to=` | Sessions in a date window |
| `POST` | `/sessions` | Create a manual calendar entry |
| `PATCH` | `/sessions/:id` | Edit project, time range, or details |
| `DELETE` | `/sessions/:id` | Delete an entry |
| `POST` | `/pomodoro/sessions` | Save completed focus block (Pro) |
| `POST` | `/handoff/exchange` | Code → device token |
| `POST` | `/devices/revoke` | Revoke current device |

No item mutation endpoints in v1. Session create/update/delete is limited to time entries.

### 8.5 Timer engine
- All elapsed time derives from the server snapshot; local ticker renders only.
- Resync on mutation, every 30 seconds while running, and on activation.
- Mutations serialized through an actor.
- Optimistic UI limited to disabling controls and “Saving…”; failure reverts visibly.

### 8.6 Cache and offline
- Atomic JSON files with an offline timer queue and timestamp.
- Render cache immediately on launch, marked stale, then fetch `/timer` and `/me`.
- Offline timer actions persist immediately and reconcile on reconnect.
- Calendar entry edits stay disabled offline.
- On reconnect, resolve timer conflicts deterministically (local offline timer wins if server was untouched or server timer can be finalized; otherwise server wins with notice).
- Cache cleared on sign out.

### 8.7 Timezone
- Use the server timezone for sessions and display.
- Show the Mac timezone in settings for transparency.
- Deep-link dates are `yyyy-MM-dd` in the user’s timezone.

---

## 9. Security and privacy

- Developer ID signing, hardened runtime, notarization, Sparkle signature checks.
- App Sandbox, outgoing network only.
- Token in a 0600 file in the app container; no secrets in logs, prefs, or cache.
- Cache stays in the app container, excluded from Spotlight, cleared on sign out.
- No screen capture, window titles, accessibility snooping, or automatic tracking.
- Notification body shows project name only; descriptions opt-in.
- TLS only; device revocation invalidates tokens server-side.

---

## 10. Performance and footprint targets

| Metric | Target |
|---|---|
| DMG size | ≤ 15 MB |
| Installed size | ≤ 40 MB |
| Cold launch to menu bar ready | ≤ 1.0 s (Apple silicon) |
| Idle memory | ≤ 100 MB |
| Window open memory | ≤ 180 MB |
| Timer action round trip | ≤ 300 ms p95 |
| Offline detection | ≤ 5 s |
| Crash-free sessions | ≥ 99.5% |
| Update adoption | ≥ 80% within 14 days |

No polling faster than 1 Hz. No background work when idle beyond one 30-second reconciliation while a timer runs. No web engine in the binary.

---

## 11. Distribution and release

- Direct download from `kairos-app.live/download` as a signed, notarized DMG.
- Sparkle auto-updates with signed appcast; check on launch and every 24 hours.
- Beta channel via separate appcast; opt-in.
- Universal binary (arm64 + x86_64), macOS 14.0+.
- Previous signed build available for 30 days.
- App identity: **Kairos**, `live.kairos-app.mac`, `kairos://`.
- No Mac App Store, no StoreKit.

---

## 12. Pricing and entitlement

- Included with a Kairos account; no desktop SKU.
- Free: timer, day viewer, project selection, offline state.
- Pro: Pomodoro; plan status read from `/me`.
- Upgrades open the web billing page; no in-app purchases.
- Devices are listed and revocable, not separately metered.

---

## 13. Analytics and success metrics

Opt-in crash reports and server-side aggregate counts only.

Track:
- Installs, sign-in completion, handoff success.
- Menu bar vs. window timer starts.
- Global shortcut usage.
- Pomodoro starts/completions.
- Day viewer opens and day navigation.
- Offline incidents and recovery.
- Day-7/day-14 tracking retention.
- Free → Pro conversions for Mac users.
- Crash-free sessions and update adoption.

**v1 success criteria**
- ≥ 50% of macOS web users install within 60 days.
- ≥ 60% of installed users start a timer from the menu bar in week one.
- ≥ 4 tracked days/week for active Mac users.
- Handoff success ≥ 95%; crash-free ≥ 99.5%.

---

## 14. Milestones

| Phase | Deliverable | Est. |
|---|---|---|
| 0 | Finalize API contract; install Xcode; signing/notarization in place | Week 0 |
| 1 | Backend: shared timer service, device auth/handoff, items and session APIs, Pomodoro save | Weeks 1–2 |
| 2 | Native shell: window, menu bar, settings, Keychain, deep links | Weeks 2–4 |
| 3 | Timer: dial, project picker, description, controls, reconciliation | Weeks 4–5 |
| 4 | Pomodoro: engine, menu bar state, notifications, Pro gate, saving | Weeks 5–6 |
| 5 | Day calendar viewer: timeline, now line, blocks, live entry, day nav | Weeks 6–7 |
| 6 | Offline/cache states; accessibility; polish | Weeks 7–8 |
| 7 | Sparkle, notarized DMG, download page, private beta | Weeks 8–9 |
| 8 | Public v1.0 launch | Week 10 |

The MVP remains useful even if the calendar slips: menu bar + timer + Pomodoro is the core.

---

## 15. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| App feels too thin | Users bounce to web | Make timer/Pomodoro/menu bar excellent; clear “Open on web” affordances; measure repeat use. |
| Auth handoff friction | Blocks onboarding | One screen, clear copy, retry, web-first fallback, 95% success bar. |
| Timer logic diverges | Wrong sessions | Shared server service; contract tests against web actions. |
| Offline confusion | Trust loss | Explicit offline state, live local timer, queued sync, and clear conflict notice. |
| Notarization/update delays | Launch slip | Configure Developer ID and Sparkle in week 0. |
| Xcode missing on build machine | Cannot build | Install full Xcode before Phase 1; CI on `macos-14`. |
| Scope creep | Bloat | This PRD is the scope; editing, goals, analytics, projects CRUD stay on web. |

---

## 16. Resolved decisions

- Fully native SwiftUI in v1; no web view.
- Timer + Pomodoro first; editable 3-day calendar second.
- Everything else via web.
- Direct DMG only.
- Device-token auth via `ASWebAuthenticationSession`.
- macOS 14.0+, universal.
- Name **Kairos**, `live.kairos-app.mac`, `kairos://`.
- Offline timer queue with conflict resolution; calendar entry edits stay online-only.
- Pomodoro in v1; goals/analytics/week view remain web.
- Opt-in crash reports only.
- Default shortcuts as listed; configurable.

---

## 17. Appendix — what the app deliberately is not

- Not a workspace replacement.
- Not a week/month calendar.
- Not an analytics app.
- Not a project manager.
- Not a web wrapper.
- Not a sync engine.

It is a small, native, always-available timer — with Pomodoro and a clean view of today.
