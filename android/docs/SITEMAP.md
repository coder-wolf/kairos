# Kairos Android — Sitemap and Navigation

**Status:** Draft v0.1  
**Related:** [PRD](MOBILE_PRD.md) · [User flows](USER_FLOW.md)

---

## 1. Top-level structure

```text
App
├── Splash
├── Auth graph
│   ├── Welcome
│   ├── Connecting
│   └── Auth error
└── Main graph (signed in)
    ├── Timer tab (default)
    ├── Calendar tab
    ├── Habits tab
    └── You tab
```

Pomodoro is a **mode inside Timer**, not a destination.

---

## 2. Navigation graph

```mermaid
flowchart TD
    Splash --> AuthGate
    AuthGate -- signed out --> Welcome
    AuthGate -- signed in --> MainShell

    Welcome --> Connecting
    Connecting --> AuthError
    Connecting --> MainShell

    MainShell --> Timer
    MainShell --> Calendar
    MainShell --> Habits
    MainShell --> You

    Timer --> ProjectPicker
    Timer --> PomodoroSettings
    Timer --> ModeConflictSheet
    Timer --> SessionCompleteSheet
    Timer --> SessionEditor
    Timer --> PomodoroTuneSheet

    Calendar --> WeekPicker
    Calendar --> DayTimeline
    DayTimeline --> SessionEditor
    DayTimeline --> DayPicker
    DayTimeline --> MonthPicker

    Habits --> GoalDetail
    Habits --> GoalEditor
    GoalDetail --> DayDetailSheet
    GoalDetail --> SessionEditor
    GoalDetail --> GoalEditor
    DayDetailSheet --> SessionEditor

    You --> Account
    You --> TimerPreferences
    You --> NotificationSettings
    You --> Appearance
    You --> ConnectedDevicesWeb
    You --> SignOut
```

---

## 3. Routes

| Route | Root | Purpose | Deep link |
|---|---|---|---|
| `splash` | — | Startup, token check, sync | — |
| `welcome` | Auth | Explain product, connect device | — |
| `auth/connecting` | Auth | Browser handoff in progress | `kairos://auth/callback` |
| `auth/error` | Auth | Retryable auth error | — |
| `main/timer` | Timer | Default focus surface | `kairos://timer` |
| `main/calendar` | Calendar | Day/week planning | `kairos://calendar?date=` |
| `main/goals` | Habits | Habits home (all goals, one list) | `kairos://goals` |
| `main/goals/{goalId}` | Goals | Goal detail; habit presentation for recurring goals | `kairos://goals/{goalId}` |
| `main/goals/edit?goalId=` | Goals | Create/edit a goal (period determines habit presentation) | — |
| `main/you` | You | Account and preferences | — |
| `main/you/timer-preferences` | You | Pomodoro durations, focus behavior | — |
| `main/you/notifications` | You | Channels, reminders, permissions | — |
| `main/you/appearance` | You | Theme, motion | — |

Route names are illustrative; implementation uses type-safe Navigation Compose destinations.

---

## 4. Bottom navigation

| Tab | Icon | Label | Default? |
|---|---|---|---|
| 1 | timer | **Timer** | Yes |
| 2 | calendar | **Calendar** | No |
| 3 | target/flame | **Habits** | No |
| 4 | person | **You** | No |

Behavior:
- Tapping the selected tab scrolls its content to the top (second tap).
- Tab state is preserved across switches.
- System back from a detail pops to the tab root.
- System back from a tab root follows Android predictive back and exits the app.
- Deep links to a detail still show the bottom bar; the tab is selected accordingly.

---

## 5. Habits tab internal navigation

```text
Habits (one Goal entity)
├── Summary strip
├── Today
│   └── Habit card × N
├── Not today
├── Paused (collapsed)
└── Add habit
```

Every goal is shown as a habit. There is no Goals filter.

---

## 6. Sheets, dialogs, and overlays

| Surface | Trigger | Dismiss | Notes |
|---|---|---|---|
| Mode conflict sheet | Tap other timer mode while active | Swipe / Keep going | End current or cancel |
| Project picker | Project chip | Back / select | Search, recents, No project, create |
| Session complete sheet | Stop timer/Pomodoro focus | Done / Edit | Final details, keep short session |
| Session editor | Tap block / Edit entry | Cancel / save | Full fields, delete |
| Pomodoro tune sheet | Tune icon | Save / dismiss | 4 steppers |
| Day detail sheet | Tap heatmap day | Dismiss | Records + Add time |
| Goal/habit editor | Add / Edit | Cancel / save | Full-screen sheet or route |
| Month picker | Calendar header | Select | Month grid |
| Upgrade sheet | Pro-gated action | Dismiss | Calm, no dark patterns |
| Sign-out dialog | Sign out | Confirm | Revokes token |

Sheets use the design system’s 28 dp top radius and a visible drag handle.

---

## 7. Responsive layout

### Compact portrait (< 600 dp)
- Timer: single column.
- Calendar: **3-day grid** with one date header row; tap a day header to select.
- Habits: one card per row.
- Bottom navigation visible.

### Medium / tablet (≥ 600 dp)
- Calendar: **7-day grid** (or 7-day week view in landscape).
- Habits: two-column grid.
- Navigation rail replaces bottom bar (recommended).
- Timer remains centered with a maximum content width of 520 dp.

### Expanded / landscape (≥ 840 dp)
- Calendar: **7-day grid**, mirroring the macOS density.
- Habits: 2–3 column grid.
- Navigation rail.
- Timer: clock stays central; secondary information can sit beside it, but the focus surface is never split into a dashboard.

Breakpoints are driven by window size classes, not device type.

---

## 8. Back stack rules

- Auth graph is cleared after success.
- Bottom tabs are sibling graphs; switching tabs preserves each stack.
- Opening a detail pushes onto the current tab graph.
- Deep links resolve to the right tab and clear an invalid stack.
- If a goal is archived/deleted while detail is open, replace the detail with the list and show a message.
- Pressing back during an active sheet dismisses the sheet, never the app.
- Pressing back during an active timer does not stop it.

---

## 9. Android system integrations

| Integration | Destination / behavior |
|---|---|
| App icon long-press | Shortcuts: Start timer, Calendar, Habits |
| Foreground notification | Timer tab; Pause/Resume/Stop actions |
| Focus complete notification | Timer tab in break-ready state |
| Habit reminder | Goal detail (habit presentation) |
| Calendar reminder | Calendar date |
| Share sheet | Not in v1 |
| Widgets | Not in v1 |
| Quick Settings tile | Post-v1 candidate |
| Wear OS | Not in v1 |

---

## 10. Screen inventory

### Auth
- Splash
- Welcome
- Connecting
- Auth error

### Timer
- Timer home (idle, stopwatch running/paused, Pomodoro focus/break, complete)
- Project picker sheet
- Pomodoro settings sheet
- Session complete sheet
- Session editor (shared)

### Calendar
- Calendar home (phone 3-day, tablet/landscape 7-day)
- Day headers / date picker
- Month picker
- Session editor
- Day summary (inline)

### Habits
- Habits home
- Habit detail (one Goal record)
- Goal editor
- Day detail sheet
- Archived goals list

### You
- Profile/account
- Workspace/sync
- Timer preferences
- Notification settings
- Appearance
- Connected devices (web handoff)
- About/legal
- Sign out

---

## 11. Content hierarchy rules

Every root screen follows the same rhythm:

1. A small contextual label (e.g., **TODAY**, **CALENDAR**, **HABITS**)
2. A human title
3. One primary metric or action
4. Content cards
5. Secondary actions

No screen starts with a wall of statistics. The timer is the only screen allowed to make a single number the hero.
