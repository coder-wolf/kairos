# Kairos for Windows

A native desktop companion for Kairos, built with **Avalonia 12 / C# / .NET 10**. It mirrors the Mac app’s core surfaces: tray access, timer, Today panel, Pomodoro, workspace projects, and a calendar view.

**Status:** feature-complete preview 1.0.6. Timer, Pomodoro, tray flyout, editable 3 / 5 / 7-day calendar, session editor, global shortcuts, notifications, settings, launch at login, and single-instance activation are implemented. Signing, auto-updates, and native toast actions remain before a public release.

## Why Avalonia instead of WinUI 3

The product PRD originally specified WinUI 3. WinUI cannot be built or run from macOS, so the reference Windows client is implemented in Avalonia instead:

- Real desktop app, no WebView
- Builds and runs on macOS for visual/behavioral QA
- Cross-publishes a Windows executable from this machine
- Same visual language and API contract as the Mac app

A pure WinUI 3 port remains an option if a Windows-native codebase is required later. The product requirements are unchanged.

## Requirements

- .NET 10 SDK
- Windows 11 for the intended target (Avalonia also runs on macOS for development)
- A Kairos account on `https://kairos-app.live`

## Run on macOS (development)

```bash
cd windows/Kairos.Windows
dotnet run
```

For a local API and a dev device token:

```bash
KAIROS_API_BASE=http://localhost:3000 \
KAIROS_TOKEN="kdt_..." \
dotnet run
```

`KAIROS_API_BASE` and `KAIROS_TOKEN` are only read in **Debug** builds. Release builds always use production and the browser handoff.

## Publish for Windows

```bash
cd windows/Kairos.Windows

dotnet publish -c Release -r win-x64 \
  --self-contained true \
  -o dist/win-x64
```

The result is `dist/win-x64/Kairos.Windows.exe`.

For ARM64:

```bash
dotnet publish -c Release -r win-arm64 \
  --self-contained true \
  -o dist/win-arm64
```

The Release project enables single-file compression and partial trimming, so the published executable is about 22 MB (17 MB zipped) instead of ~100 MB. The app assembly is rooted so Avalonia XAML and reflection-based JSON continue to work. A production distribution should still use a framework-dependent build plus an installer, or an MSIX with the shared runtime. Signing is required before a public release; unsigned builds will trigger SmartScreen.

## Authentication

The app opens the system browser to:

```text
https://kairos-app.live/desktop/connect?challenge=...&device=...&state=...&redirect=http://127.0.0.1:<port>/callback&platform=windows
```

The Windows app listens on a random localhost port. After the user approves the device on the web, the browser redirects to that port, the app validates `state`, exchanges the one-time code for a device token, and stores it in Windows Credential Locker (with a file fallback for macOS development).

The web’s connect page and `authorizeDesktop` action accept the localhost redirect. The existing `kairos://auth/callback` flow still works for the Mac app.

## What works

- Tray icon and a custom flyout with timer, Pomodoro, sync state, and quick actions
- Running timer time in the tray tooltip, tray menu, and window title
- Main window with Timer and Calendar tabs
- Server-authoritative timer: start, pause, resume, stop, project change, description, and billable toggling for upcoming or running timers
- Project hierarchy picker and “No project”
- Today total, recent sessions, and a scrollable 24-hour mini timeline that follows now
- Pomodoro engine with tomato ring, optional project/details, focus saving, pause/skip/end
- Editable 3 / 5 / 7-day hour-grid calendar with lanes, today-only highlighting, current-time badge, midnight rollover, drag-to-create, drag-to-resize, click-to-edit, and delete
- Session editor for projects, start/end time, and details
- Global shortcuts: `Ctrl+Alt+Space`, `Ctrl+Alt+Shift+Space`, `Ctrl+Alt+K`
- In-app corner notifications when Pomodoro phases complete
- Settings window with account, launch at login, Pomodoro durations, shortcuts, and notifications
- Single-instance activation: launching Kairos again brings the existing window forward
- Offline cache, retry, and error states
- Browser device handoff with localhost callback
- Windows Credential Locker token storage
- Cross-published x64 and ARM64 Windows builds

## Next

1. Code signing (Azure Trusted Signing, OV, or EV) and a signed installer or MSIX.
2. App Installer / auto-update flow, plus native Windows toast actions.
3. Verification of auth, Credential Locker, shortcuts, and notifications on physical Windows hardware.
4. Optional ARM64 packaging and a framework-dependent installer to reduce download size.

## Project layout

```text
windows/Kairos.Windows/
├── Models/ApiModels.cs
├── Services/
│   ├── ApiClient.cs
│   ├── AuthService.cs
│   ├── CacheStore.cs
│   ├── GlobalHotkeys.cs
│   ├── Notifications.cs
│   ├── PomodoroEngine.cs
│   ├── SingleInstance.cs
│   ├── StartupService.cs
│   └── TokenStore.cs
├── ViewModels/MainViewModel.cs
├── Views/
│   ├── MainWindow.axaml
│   ├── TimerPage.axaml
│   ├── CalendarPage.axaml
│   ├── SessionEditorWindow.axaml
│   ├── SettingsWindow.axaml
│   ├── TrayWindow.axaml
│   ├── NotificationWindow.axaml
│   └── SignInPanel.axaml
├── Controls/
│   ├── CalendarHeader.cs
│   ├── CalendarTimeline.cs
│   ├── MiniTimeline.cs
│   └── RingProgress.cs
├── Styles/Theme.axaml
└── App.axaml
```
