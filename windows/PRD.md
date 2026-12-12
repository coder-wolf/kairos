# Kairos for Windows — Product Requirements (v1.0)

**Status:** Runnable foundation  
**Platform:** Windows 11 23H2 or later  
**Distribution:** Direct download; installer/MSIX after signing  
**Backend:** Existing Kairos API at `https://kairos-app.live/api/desktop/v1`

> **Implementation note:** The reference Windows client is built with **Avalonia 12 / C# / .NET 10**, not WinUI 3, so it can be built and visually tested from the current macOS environment and cross-published to Windows. It is still a native desktop app with no webview. Product requirements below are unchanged; `README.md` describes the current implementation and gaps.

---

## 1. Summary

Kairos for Windows is a native, tray-first companion to the Kairos web workspace. It mirrors the Mac app’s job: start and stop time in one keystroke, run a Pomodoro, and fix the day on a calendar that shows 3, 5, or 7 days as the window widens.

It is a **new client**, not a code port. The SwiftUI/AppKit code cannot run on Windows. The backend, API contract, design language, interaction model, and PRD carry over.

**Locked decisions:**

| Decision | Choice |
|---|---|
| UI stack | **Avalonia 12 / C# / .NET 10** (WinUI 3 remains a future native-port option) |
| Language/runtime | **C# on .NET 10 LTS** |
| Minimum OS | **Windows 11 23H2** |
| Architectures | **x64 and ARM64** |
| Packaging | **Portable self-contained EXE first**, MSIX/App Installer when signed |
| Distribution | Direct download; signing required before public release |
| Tray | **Avalonia TrayIcon** |
| Global hotkeys | **Win32 `RegisterHotKey`** |
| Notifications | Windows toast (next milestone; in-app notification surface first) |
| Token storage | **Windows Credential Locker (CredWrite/CredRead)** |
| Local storage | **JSON only, no database** |
| Crash reporting | **None in v1.0**, opt-in in v1.1 |
| Store | **Later, after direct distribution is stable** |

Rationale: WinUI 3 is the only option that delivers the Mac app’s native, small, tray-first feel on Windows without shipping a browser engine. Tauri/Electron would be faster to build but are webview apps; Flutter and Avalonia would be cross-platform but not native Windows. The app is small enough that the native path is worth it.

---

## 2. Product principles

1. **The tray is the product.** Starting and stopping time should take one keystroke.
2. **Native, not a wrapped website.** WinUI controls, Windows notifications, Windows credential storage, Windows updates.
3. **The server is the source of truth.** Timer state and sessions live on the server. The app presents and caches.
4. **Calm.** No gamification, no dock bounce equivalent, no pop-ups unless the user asked for one.
5. **Honest states.** Signed out, offline, saving, checking for updates, and failures are explicit.
6. **Send workspace work to the web.** Projects, goals, analytics, history, billing, and project CRUD stay on the web.

---

## 3. Goals and non-goals

### Goals

- A user can install Kairos and start a timer from the tray in under two minutes.
- The tray shows the same live states as the Mac menu bar: idle, running, paused, Pomodoro focus, Pomodoro break, offline.
- The main window is optional during normal use but complete when opened.
- The calendar is editable and adapts to 3 / 5 / 7 days by width.
- The Windows app and the Mac app see the same account, projects, timer, and sessions.
- The app stays small, starts fast, and never uses a webview.
- The app respects Windows conventions: tray, jump list, toasts, DPI, high contrast, keyboard navigation.

### Non-goals (v1.0)

- Microsoft Store distribution.
- Linux or mobile.
- Project creation/editing, goals, analytics, history, billing.
- Week or month calendar views.
- Automatic tracking, screenshots, or window-title capture.
- A local database.
- Team workspaces or sharing.
- Custom shortcut editing (the defaults ship in v1.0; editing comes later).
- Drag-to-move blocks (drag-to-create, drag-to-resize, click-to-edit, and delete are in v1.0).

---

## 4. Primary users and jobs

| User | Job |
|---|---|
| Consultant / freelancer | Start a billable timer without leaving the current app; fix the day later. |
| Developer / designer | Run focus blocks and see what the day actually looked like. |
| Operations / support | Track time across many projects from a tray icon. |
| Existing Kairos web user on Windows | Use the same account and data natively without a browser tab. |

Success is measured by tray usage, install completion, and week-one retention, not by time spent inside the app.

---

## 5. v1.0 scope

### 5.1 Authentication and onboarding

- First launch shows a compact welcome window explaining the browser handoff, privacy, and tray behavior.
- **Connect this PC** opens the system browser to `https://kairos-app.live/desktop/connect` with:
  - a generated PKCE-style verifier/challenge
  - a state value
  - the Windows machine name
  - `platform=windows`
- The user signs in on the web (if needed) and approves the device.
- The web redirects to the registered `kairos://auth/callback` URI.
- The app validates `state`, exchanges the one-time code via `POST /handoff/exchange`, and stores the returned device token in the **Windows Credential Locker**.
- The app never sees the password. The token can be revoked in web Settings → Connected devices.
- Sign out clears token, JSON cache, Pomodoro state, and timer UI.
- Free/Pro status is shown; upgrade opens web billing.
- Optional: notification permission prompt and launch-at-login offer during onboarding.

### 5.2 Tray (primary surface)

- Notification-area icon with states:
  - signed out
  - idle
  - running
  - paused
  - Pomodoro focus
  - Pomodoro break
  - offline
- Left-click opens a custom flyout (not a default context menu):
  - current project and description
  - elapsed/remaining time, ticking once per second
  - Start / Pause / Resume / Stop
  - project picker including **No project**
  - Pomodoro controls: start, pause/resume, skip, **End**
  - Open Kairos, Settings, Quit
- Right-click opens a native context menu with the same quick actions plus Open/Quit.
- Optional tray text/elapsed time is off by default; Windows tray text is less reliable than macOS, so the default is the icon plus a generated state glyph.
- Opening the flyout never changes timer state.
- Closing the flyout does not stop the timer.
- The tray process keeps running when the main window is closed.

### 5.3 Main window and shell

- A single main window with a custom title bar (Mica backdrop, Windows caption buttons).
- No sidebar. Top bar: Kairos mark/wordmark, **Timer / Calendar** segmented control, sync state, settings, account menu.
- Default size: 1040 × 820. Minimum: 900 × 800. Per-monitor DPI aware.
- Timer and Calendar tabs switch with **Ctrl+1** and **Ctrl+2** when the window is focused.
- Closing the window hides it to the tray. **Quit** exits the process.
- First launch opens the window. After sign-in, the app can start hidden in the tray on subsequent launches.
- Theme follows Windows light/dark, with a brand violet accent. High-contrast mode is supported.

### 5.4 Timer

Same behavior as the Mac app:

- Project hierarchy picker, **No project**, and a searchable picker in the main window.
- Description/details saved while running.
- Start, pause, resume, stop.
- Changing the project mid-session updates the running timer.
- 60-minute cycle bar.
- Today panel: total, mini timeline (24 hours, scrollable, opens focused on the current hour), and recent sessions.
- Start/pause/stop from tray, main window, global hotkeys, and jump list.
- Regular timer and Pomodoro are mutually exclusive. Starting one blocks the other with a visible explanation.

### 5.5 Pomodoro (Pro)

- Native focus/short-break/long-break cycle.
- Tomato-colored progress ring.
- Configurable focus, short break, long break, and rounds before a long break.
- Project and details are required at the same level as the regular timer, and are saved with the session.
- Tray and main window show phase, remaining time, and controls.
- Pause, resume, skip, and **End Pomodoro** in the tray.
- Completed focus blocks save as normal `POMODORO` time entries and count toward day totals, the calendar, the Today panel, and web history.
- Notifications at phase change, with actions: Pause, Start break, Skip.
- Focus time continues while the main window is closed; state is restored after relaunch.
- Free users see a clear upgrade path.

### 5.6 Calendar (3 / 5 / 7 days, editable)

- Adaptive day count based on width:
  - 3 days at the minimum window width
  - 5 days as the window widens
  - 7 days at the widest
- Window is centered on the selected day. Previous/next pages by the visible day count.
- **Only today is highlighted** with the accent marker. The selected/center day is not highlighted unless it is today.
- Current time is shown in today’s column with a time badge. The view opens focused on the current hour.
- **Drag empty time** to select a range and open the new-entry editor.
- **Drag an entry’s bottom edge** to resize it, snapped to 15 minutes.
- Click an entry to edit project, start/end, details, or delete it.
- New-entry editor: project picker, start/end pickers, details, character count, delete, save.
- Live timer and active Pomodoro render as growing blocks.
- Overnight sessions are clipped per day.
- Midnight rollover:
  - If the user is following today, the Today panel and calendar advance to the new day at midnight in the workspace timezone.
  - If the user is viewing another day, the window does not jump; today’s marker still moves when visible.
- Offline: cached blocks remain visible; editing is disabled with an explanation.
- Empty state: “Nothing tracked here yet. Drag empty time to add an entry.”

### 5.7 Settings

- Launch at login.
- Tray behavior and optional elapsed text.
- Pomodoro durations and rounds.
- Global shortcut list and conflict feedback.
- Notification permission and sound.
- Timezone display (server value; Windows timezone for reference).
- Check for updates.
- Sign out.
- Version, build, privacy note, feedback link.
- Connected devices link to web settings.
- Custom shortcut editing is v1.1.

### 5.8 Offline

- Cache `/me`, `/items`, `/timer`, and a 7-day session window as JSON in the app’s local data folder.
- Read-only offline state:
  - tray icon and window show offline + last synced time
  - elapsed time is frozen, not fake-live
  - start/pause/resume/stop/edit controls are disabled with a reason
  - no queued writes
- Retry with exponential backoff, on network change, and on app activation.
- Server wins on reconnect; the UI reconciles.
- Pomodoro remains local, but saving focus sessions requires the server; failures are explicit.

### 5.9 Native integrations

- Global hotkeys:
  - **Ctrl+Alt+Space** start/pause
  - **Ctrl+Alt+Shift+Space** stop
  - **Ctrl+Alt+K** open Kairos
  - **Ctrl+1 / Ctrl+2** switch tabs while focused
- Windows toast notifications at Pomodoro phase changes, with actions.
- Launch at login through the Windows App SDK `StartupTask`.
- Deep links: `kairos://timer`, `kairos://calendar`, `kairos://calendar/YYYY-MM-DD`.
- Single-instance activation; opening a link focuses the existing instance.
- Jump list: Start Timer, Start Pomodoro, Open Kairos.
- Tray context menu: Open, Settings, Start timer, Start Pomodoro, Quit.
- No screen capture, window titles, or automatic tracking.

### 5.10 Updates and distribution

- MSIX package, x64 and ARM64.
- Framework-dependent Windows App SDK runtime; the App Installer resolves dependencies.
- Direct download from `kairos-app.live/download`.
- `.appinstaller` file for automatic updates.
- In-app **Check for updates** uses `Package.Current.CheckUpdateAvailabilityAsync` and opens the installer flow.
- Signed installer and package. SmartScreen warnings are unacceptable for the public release.
- Microsoft Store later, once the direct build is stable.

---

## 6. Windows UX conventions

- **Tray, not menu bar.** The flyout is a small frameless window anchored near the notification area, with a native acrylic/Mica surface where available.
- **Title bar.** Extend content into the title bar, keep Windows caption buttons, and provide a drag region.
- **Typography.** Segoe UI Variable for UI. Timer numerals use tabular figures; fall back to Cascadia Mono/Consolas if needed.
- **Icons.** Segoe Fluent Icons; the Kairos mark for the brand and tray.
- **Colors.** Kairos violet brand accent, warm ink surfaces, tomato Pomodoro ring, green live/synced, amber paused/offline.
- **DPI.** Per-monitor V2; test 100%, 150%, 200%; no clipped cards at minimum size.
- **Keyboard.** Full keyboard access, visible focus, Escape closes flyouts/dialogs, Enter saves.
- **Notifications.** Respect Focus Assist and Windows notification settings; actions are real buttons.
- **High contrast.** Critical text and controls use system high-contrast resources; project colors are never the only signal.
- **Motion.** Respect reduced motion; no gratuitous animation.

---

## 7. Functional acceptance criteria

### Install and first run

- The MSIX installs on a clean Windows 11 23H2 x64 and ARM64 machine without admin rights.
- First launch opens a window; closing it leaves the tray running.
- Browser handoff completes and the app appears in web Settings → Connected devices.
- The token survives app restart and is stored in Credential Locker, not a plaintext file.

### Timer

- Start/pause/resume/stop works from the tray, window, and global hotkeys.
- The elapsed clock ticks smoothly and survives relaunch via the server.
- Starting a regular timer changes the tray state within one second.
- A failed stop leaves the timer visibly running and not saved; no false success.

### Pomodoro

- Phase countdown ticks while the main window is closed.
- Phase completion creates a `POMODORO` session with the selected project and details.
- The tomato ring is used consistently in the window and tray.
- End from the tray ends and saves the active focus block.

### Calendar

- 3/5/7-day layouts switch based on width.
- Only today is highlighted.
- Current time is visible and auto-focused on open.
- Drag-to-create opens the editor with the selected range.
- Drag-to-resize saves the new end time and updates totals.
- Editing and deleting persist to the server and web.
- Midnight rollover advances the Today panel and calendar when following today.

### Offline

- With the network disabled, cached data remains visible, controls are disabled, and elapsed time is frozen.
- Reconnecting restores the live state without duplicate sessions.
- Editing is blocked with a clear explanation.

### Distribution

- The `.msixbundle` and `.appinstaller` are served from the website over HTTPS.
- The app checks for updates and can install a new version without data loss.
- The package is signed; SmartScreen does not block the current installer.

---

## 8. Required web changes

1. **Device-agnostic connect page**
   - `/desktop/connect` should say “Connect this device,” show the requested device name and platform, and keep the same one-time code flow.
   - The redirect remains `kairos://auth/callback`; Windows registers the scheme.
2. **Connected devices**
   - Web Settings should say “Connected devices,” not “Macs,” and show the platform/name.
   - Revoke works for both Mac and Windows tokens.
3. **Download page**
   - `/download` becomes a platform-aware page with **macOS** and **Windows** cards/tabs.
   - Windows card: Windows 11 23H2+, x64/ARM64, MSIX size, version, signing note, and an `.appinstaller` button.
   - The landing page Mac section becomes “Kairos for desktop” with both platforms.
   - Footer/nav links update to “Desktop app” or show both.
4. **Download metadata**
   - Add `WINDOWS_DOWNLOAD` next to `MAC_DOWNLOAD` with version, build, URL, size, SHA-256, min OS, and architecture.
5. **API**
   - No new desktop endpoints are required.
   - Optionally add `platform` and `version` to the handoff record for diagnostics.
6. **Sitemap/SEO**
   - Add the Windows download/update metadata to the sitemap and structured data.

---

## 9. Performance targets

| Metric | Target |
|---|---|
| MSIX download (framework-dependent) | ≤ 30 MB |
| Installed app (excluding shared runtime) | ≤ 60 MB |
| Idle memory | ≤ 150 MB |
| Cold start to tray ready | ≤ 1.5 s |
| Timer/tray update cadence | 1 s |
| Calendar resize/scroll | 60 fps at 150% DPI |
| Update check | on launch + every 24 h |

WinUI 3 has a larger baseline than SwiftUI. The goal is still “small and quiet,” not the Mac’s exact 7 MB footprint.

---

## 10. Privacy and telemetry

- No screen capture, window titles, keystrokes, or automatic tracking.
- Device token in Credential Locker; revocable from the web.
- Local cache contains only the last synced state needed for the UI.
- v1.0 has no analytics or crash-report SDK.
- v1.1 may add opt-in crash reports and aggregate counters; no PII, no session contents, no project names.

---

## 11. Milestones

| Week | Deliverable |
|---|---|
| 1 | Solution scaffold, WinUI shell, API client, Credential Locker, browser handoff |
| 2 | Tray + flyout, timer state, global hotkeys, launch at login |
| 3 | Main window timer, Today panel, project picker, settings |
| 4 | Pomodoro engine, tomato ring, toast notifications, focus log saving |
| 5 | Calendar 3/5/7, editing, drag-to-create/resize, current time, midnight rollover |
| 6 | Offline, deep links, single instance, updates, packaging, signing, QA, release |

One experienced Windows developer; 6–8 weeks including signing and store preparation. Add 1–2 weeks if the visual design is rebuilt from scratch at high fidelity.

---

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| WinUI 3 tray support is not built in | Use `H.NotifyIcon.WinUI` and keep a fallback `Shell_NotifyIcon` wrapper. |
| Global hotkeys conflict with other apps | Register at startup, detect failure, show a Settings error, and let the user choose alternate defaults. |
| SmartScreen blocks the installer | Budget for Azure Trusted Signing or an EV code-signing certificate; ship unsigned builds only to testers. |
| WinUI 3 startup/memory higher than Mac | Framework-dependent MSIX, trim XAML, lazy-load calendar, no background webview. |
| Calendar drag gestures fight scrolling | Use pointer capture on empty space and a wheel/trackpad scroll model; drag-to-create is an explicit calendar action. |
| Toast actions do not activate reliably from the tray | Use `AppNotificationManager` with explicit arguments and test both foreground and background activation. |
| Browser handoff loses state if the app restarts | The one-time code expires in two minutes; restart the handoff and show a clear retry message. |
| Midnight rollover while asleep | Combine a midnight dispatcher timer, `SystemEvents.TimeChanged`, resume/power events, and the 30-second fallback check. |

---

## 13. Success metrics

- Install → connected device conversion.
- Percentage of timers started from the tray.
- Percentage of Pomodoro focus blocks saved with a project and details.
- Week-one and week-four retention.
- Crash-free sessions.
- Median cold start and idle memory.
- Calendar edits per active user per week.
- SmartScreen completion rate after signing.

---

## 14. Out of scope for v1.0

- Microsoft Store.
- Custom shortcut recorder.
- Drag-to-move blocks.
- Archived-project toggle.
- Crash reporting and telemetry.
- Localization beyond English.
- Windows 10 support.
- Linux/mobile.
