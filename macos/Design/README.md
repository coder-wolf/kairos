# Kairos for Mac — visual direction

The v1 shell was a generic sidebar + form stack. It has been replaced with a single, deliberate surface built around the timer.

## Principles

1. **The timer is the room.** The running clock is the largest element in the app. Everything else is quiet supporting context.
2. **Warm, not clinical.** Official Kairos violet, warm ink surfaces, and off-white light mode. Project colors stay as small signals, not page paint.
3. **One shell.** No two-item sidebar. A compact top bar holds Timer/Day, sync state, and account. The menu bar uses the same visual language.
4. **Native where it matters.** Text fields, menus, toggles, steppers, sheets, and notifications are real AppKit/SwiftUI. The polish is in spacing, type, and hierarchy.
5. **Honest states.** Live, paused, ready, offline, and free-plan states change the copy, color, and control availability.

## Screens

| Screen | File |
| --- | --- |
| Timer, dark | `timer-dark.png` |
| Timer, light | `timer-light.png` |
| Timer, empty | `timer-empty-dark.png` |
| Pomodoro running | `timer-pomodoro-dark.png` |
| Menu bar popover | `menu-bar-dark.png` |
| Menu bar, Pomodoro running | `menu-bar-pomodoro-dark.png` |
| Minimum window, offline + free | `minimum-window-800.png` |
| 3-day calendar | `calendar-3day-dark.png` |
| Only today highlighted | `calendar-past-highlight.png` |
| 5-day calendar | `calendar-5day-dark.png` |
| 7-day calendar | `calendar-7day-dark.png` |
| Session editor | `session-editor-dark.png` |
| Drag-to-create selection | `calendar-3day-dark.png` |
| New entry, light | `session-new-light.png` |
| Sign in | `sign-in-dark.png` |
| Settings | `settings-light.png` |
| Offline | `offline-dark.png` |
| App icon | `app-icon.png` |
| Logo | `logo-kairos.png` |

## Type and color

- **Display:** SF Pro, semibold, tight tracking for the clock. The clock is tabular so digits do not jitter.
- **Labels:** 9–10 pt uppercase, wide tracking.
- **Accent:** Persimmon `#F48562` dark / `#C94A2C` light. Nocturne Dial brand mark: ink `#1B1C20`, cream ring `#F7F2E8`, persimmon hand `#E8623C`, saffron dot `#E7A43A`.
- **Surfaces:** near-black warm ink dark mode; warm paper light mode. Borders are 8% ink, never heavy.
- **Status:** green live, amber paused/offline, violet Pro.

## Regenerate the screenshots

```bash
APP=$(ls -d ~/Library/Developer/Xcode/DerivedData/Kairos-*/Build/Products/Debug/Kairos.app | head -1)
"$APP/Contents/MacOS/Kairos" --snapshot /tmp/kairos-shots
```

`Snapshot.swift` is compiled into debug builds only and renders every state offscreen, so UI can be reviewed without screen-recording permissions.
