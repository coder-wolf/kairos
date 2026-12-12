# Kairos Android — User Flows

**Status:** Draft v0.1  
**Related:** [PRD](MOBILE_PRD.md) · [Sitemap](SITEMAP.md) · [Design system](DESIGN_SYSTEM.md)

---

## 1. App entry and authentication

```mermaid
flowchart TD
    A[Launch] --> B{Stored device token?}
    B -- No --> C[Welcome]
    C --> D[Connect this phone]
    D --> E[Open Kairos in Custom Tab]
    E --> F{Browser result}
    F -- Approved --> G[Deep link kairos://auth/callback]
    F -- Cancelled --> C1[Welcome + 'Sign-in cancelled']
    F -- Expired/mismatch --> C2[Error + Try again]
    G --> H[Exchange one-time code]
    H --> I[Store token in Android Keystore]
    I --> J[Bootstrap workspace]
    J --> K[Timer tab]
    B -- Yes --> L[Lightweight splash + sync]
    L --> M{Session valid?}
    M -- Yes --> N{Network?}
    N -- Online --> K
    N -- Offline + cache --> O[Timer tab in Offline mode]
    M -- Revoked --> P[This phone was disconnected]
    P --> C
```

### Rules
- Never ask for a Kairos password inside the app.
- Custom Tab closes automatically when the callback is handled.
- If the user abandons the browser, the app remains on Welcome; no partial token is stored.
- A revoked token clears local auth state but keeps a “Reconnect” entry point.
- First-run coach marks appear only after a successful first sync.

---

## 2. One focus component: full state machine

```mermaid
stateDiagram-v2
    [*] --> Idle

    Idle --> StopwatchRunning: Start timer
    StopwatchRunning --> StopwatchPaused: Pause
    StopwatchPaused --> StopwatchRunning: Resume
    StopwatchRunning --> SessionComplete: Stop
    StopwatchPaused --> SessionComplete: Stop
    SessionComplete --> Idle: Done / Edit closed

    Idle --> PomodoroFocusReady: Switch to Pomodoro
    PomodoroFocusReady --> PomodoroFocusRunning: Start focus
    PomodoroFocusRunning --> PomodoroFocusPaused: Pause
    PomodoroFocusPaused --> PomodoroFocusRunning: Resume
    PomodoroFocusRunning --> FocusComplete: Timer reaches zero
    PomodoroFocusRunning --> BreakReady: Skip focus
    PomodoroFocusPaused --> BreakReady: End / Skip
    FocusComplete --> BreakReady: Save focus block
    BreakReady --> BreakRunning: Start break
    BreakRunning --> BreakPaused: Pause
    BreakPaused --> BreakRunning: Resume
    BreakRunning --> BreakComplete: Timer reaches zero
    BreakRunning --> PomodoroFocusReady: Skip break
    BreakPaused --> PomodoroFocusReady: End
    BreakComplete --> PomodoroFocusReady: Ready for next round
    PomodoroFocusReady --> Idle: End Pomodoro
    BreakReady --> Idle: End Pomodoro
    BreakComplete --> Idle: End Pomodoro
```

### One-timer invariant
At all times, exactly one of these is true:
- No focus session
- A stopwatch session
- A Pomodoro session (focus or break phase)

The app **must not** allow a stopwatch and Pomodoro to be active at the same time, locally or through a server conflict.

### Mode switch while active
```mermaid
flowchart TD
    A[Tap other mode] --> B{Focus active?}
    B -- No --> C[Switch mode immediately]
    B -- Yes --> D[Bottom sheet]
    D --> E[End current session and switch]
    D --> F[Keep current session]
    E --> G[Save current session]
    G --> H[Switch to requested mode]
    F --> I[Stay on current mode]
```

---

## 3. Start and finish a stopwatch timer

```mermaid
flowchart TD
    A[Timer tab] --> B{Project selected?}
    B -- No --> C[Keep 'No project' or pick one]
    B -- Yes --> D[Optional note]
    C --> D
    D --> E[Start timer]
    E --> F[Live card: clock, project, note]
    F --> G{User action}
    G -- Pause --> H[Paused: Resume / Stop]
    H -- Resume --> F
    G -- Change project --> I[PATCH timer item]
    G -- Edit note --> J[Debounced PATCH description]
    G -- Stop --> K[POST timer/stop]
    K --> L[Session complete sheet]
    L --> M{Keep?}
    M -- Done --> N[Today + Calendar refresh]
    M -- Edit entry --> O[Full session editor]
    O --> N
    L --> P{Under 30 seconds?}
    P -- Yes --> Q[Keep or Discard]
    Q -- Discard --> R[Delete session]
    Q -- Keep --> N
```

### Flow notes
- Starting with no project is valid.
- Project and note can change while running; the clock never stops for a form.
- A failed project/note update does not stop the timer; show an inline retry.
- Stop is immediate; the summary sheet is the recovery point for details.
- Session save is optimistic in UI but confirmed by the server; show “Pending sync” if offline.

---

## 4. Pomodoro flow

```mermaid
flowchart TD
    A[Switch to Pomodoro] --> B{Pro?}
    B -- No --> C[Calm upgrade sheet]
    B -- Yes --> D{Focus already active?}
    D -- Yes --> E[Mode conflict sheet]
    D -- No --> F[Focus ready: 25:00]
    F --> G[Optional project + details]
    G --> H[Start focus]
    H --> I[Ring counts down]
    I --> J{Action}
    J -- Pause --> K[Paused]
    K -- Resume --> I
    J -- Skip --> L[Save focus if >= 30s]
    J -- End --> M[Save focus if >= 30s then idle]
    I --> N{Reaches 00:00}
    N --> O[Focus complete notification + haptic]
    O --> L
    L --> P{Break type}
    P -- Short --> Q[Short break ready]
    P -- Long --> R[Long break ready]
    Q --> S[Start break]
    R --> S
    S --> T[Break running]
    T --> U{Complete or skip}
    U -- Complete --> V[Break complete notification]
    U -- Skip --> W[Focus ready]
    V --> W
```

### Edge cases
- App killed / process death during focus: foreground service keeps the notification; on relaunch, restore the session and recompute remaining time from monotonic + wall anchors.
- Device reboot: cannot trust elapsed background time; offer “Save elapsed focus” or “Discard”.
- Network loss: allow focus to continue; queue the saved session.
- Focus crosses midnight: save with exact start/end; both days’ totals split correctly.
- Focus saved but API fails: keep in outbox and show pending sync; never silently drop.

---

## 5. Calendar: view, create, edit, resize, move

```mermaid
flowchart TD
    A[Calendar tab] --> B[Auto-scroll to now]
    B --> C[3-day grid with one date row]
    C --> D{Interaction}
    D -- Tap session --> E[Session editor sheet]
    D -- Long-press empty --> F[Draft block]
    F --> G[Drag to extend]
    G --> H[Release: editor prefilled]
    D -- Tap empty --> I[30-minute draft]
    I --> H
    D -- Drag bottom handle --> J[Resize preview in 15-min steps]
    J --> K[Release: save resize]
    D -- Long-press session --> L[Move preview]
    L --> M[Release: save move]
    E --> N[Save / Delete / Cancel]
    N --> O[Refresh day + totals]
    K --> O
    M --> O
```

### Detailed flow: fixing a forgotten session
1. Open Calendar (3 days are visible in portrait).
2. Tap the correct day header to center it.
3. Long-press an empty slot near the actual start time.
4. Drag down to approximate the duration; release.
5. The editor opens with project, start, end, and details.
6. Choose project, adjust times if needed, add a note.
7. Save.
8. The block appears; the day total and any linked goals/habits update.
9. If the edit fails, the draft remains open with a retry message.

### Empty selection
- If all three visible days are empty, show “A clear stretch of days.”
- Primary: “Add entry” for the selected day.
- Secondary: “Start timer” → switches to Timer tab.

### Session editor validation
- End must be after start.
- Overlap is allowed; show “This overlaps another entry” with an amber note.
- Deleting asks for confirmation.
- If offline, editing is disabled with “Reconnect to edit the day.”

---

## 6. Goals and Habits flows

### 6.1 Habits home

Habits and Goals are the same underlying record. The filters only change presentation.

```mermaid
flowchart TD
    A[Habits tab] --> C[Habit cards]
    C --> E[Habit detail]
    C --> F[Create goal]
    E --> G[Month heatmap / day sheet]
    E --> H[Progress / heatmap / sessions]
```

### 6.2 At-a-glance habit review
1. Open the Habits tab.
2. Summary strip shows today’s completion, best streak, active goal count.
3. Today section lists habits due today, least progress first.
4. Each card shows target, progress, streak, and a mini month heatmap.
5. User immediately sees which habits need attention.
6. Tap a habit for detail.

### 6.3 Habit presentation detail

Same `GoalDetail` route as any goal; recurring goals render with habit emphasis.

```mermaid
flowchart TD
    A[Open recurring goal] --> B[Hero: target, schedule, streak]
    B --> C[Current period progress]
    C --> D[Monthly heatmap]
    D --> E{Tap day}
    E --> F[Day sheet: time, target, sessions]
    F --> G[Add time / edit session]
    D --> H[Change month]
    H --> D
    B --> I[Overflow: Edit / Pause / Archive]
```

### 6.4 Goal detail
1. Open the Habits tab.
2. Tap a goal.
3. See current period progress, pace, status.
4. See progress by period.
5. See calendar heatmap for daily contribution.
6. See linked projects and recent sessions.
7. Edit / pause / archive from overflow.

The page is the same record and the same route; only the emphasis changes.

### 6.5 Create or edit a goal
There is no separate “create habit” flow. One editor, one Goal record.

1. Tap **Add goal** from either filter.
2. Enter name.
3. Pick one or more projects.
4. Choose target (e.g., 30 minutes).
5. Choose period: daily / weekly / monthly / custom.
6. If daily/weekly, choose schedule days; the goal will present as a habit.
7. Choose start date and optional end date.
8. Toggle reminder.
9. Save.
10. New card appears in the matching filter with an empty heatmap.

### 6.7 Pause / archive
- Pause: progress history remains visible; the goal leaves Today; can resume.
- Archive: hides from default lists; history remains accessible via “Archived.”
- Both require confirmation only if the goal has recent activity.

---

## 7. Settings flow

```mermaid
flowchart TD
    A[You tab] --> B[Account + workspace]
    B --> C[Plan / manage on web — no in-app purchase]
    B --> D[Connected devices → web]
    B --> E[Timer preferences]
    E --> F[Pomodoro durations + rounds]
    E --> G[Auto-start next focus]
    E --> H[Keep screen awake]
    B --> I[Notifications]
    I --> J[Permission status]
    I --> K[Habit reminder time]
    B --> L[Appearance]
    L --> M[System / Dark / Light]
    L --> N[Reduce motion]
    B --> O[Sign out]
    O --> P[Confirm + revoke token]
```

---

## 8. Offline and conflict flows

### 8.1 Entering offline mode
- Any network failure on bootstrap or refresh keeps cached data visible.
- Header pill changes to “Offline.”
- A dismissible banner explains what still works:
  - Timer and Pomodoro continue.
  - Reading the calendar and goals works.
  - Editing sessions and goals needs a connection.
- When the connection returns, sync automatically; show a brief “Synced” state.

### 8.2 Cross-device focus conflict
```mermaid
flowchart TD
    A[App resumes or starts focus] --> B[GET /focus]
    B --> C{Server focus exists?}
    C -- No --> D[Start local focus]
    C -- Same session --> E[Adopt server state]
    C -- Different session --> F[Conflict sheet]
    F --> G[Resume server session]
    F --> H[Stop server session and start mine]
    F --> I[Keep mine offline / cancel]
```

- Never discard a local focus block silently.
- The conflict sheet must show both durations and projects.

---

## 9. Notification flows

### 9.1 Timer running
- Start focus → foreground notification appears within 1 second.
- Notification shows project, elapsed/remaining, Pause/Resume, Stop.
- Tapping the notification opens Timer tab.
- Swiping it away does not stop the timer; the service remains.

### 9.2 Focus complete
- High-priority notification + haptic.
- Actions: “Start break” / “Dismiss.”
- Tapping opens the Timer tab in break-ready state.

### 9.3 Habit reminder
- Scheduled at the user’s chosen time, only if the habit is due and incomplete.
- Tapping deep-links to the habit detail.
- Respect system notification permission; offer a settings shortcut if denied.

---

## 10. Deep links

| Link | Destination |
|---|---|
| `kairos://auth/callback` | Auth exchange |
| `kairos://timer` | Timer tab |
| `kairos://calendar?date=YYYY-MM-DD` | Calendar for date |
| `kairos://goals/{goalId}` | Goal or habit detail |
| `https://kairos-app.live/app/...` | Future App Link; not required for v1 |

Only auth is required for v1. Other links are for notification actions and shortcuts.

---

## 11. Empty, loading, and error states

| Context | State | UI |
|---|---|---|
| App launch | Syncing | Logo + subtle progress |
| Timer | No sessions | “Start the timer. Your day will appear here.” |
| Timer | Offline | Amber banner + cached total |
| Calendar | Empty day | “A clear day” + Add entry |
| Calendar | Offline edit | Disabled editor + “Reconnect to edit the day.” |
| Habits | No habits | “Build your first time-based habit.” |
| Goals | None | “Set a time target for a project.” |
| Goals | Loading | Skeleton cards, not a spinner |
| Auth | Cancel/expire | Clear retry |
| Any | Server error | Inline message + Retry; never a dead end |
| Any | Pending sync | Subtle cloud/pending indicator |
