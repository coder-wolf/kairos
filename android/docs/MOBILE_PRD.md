# Kairos for Android — Mobile PRD

**Status:** Draft v0.1  
**Platform:** Android native — Kotlin + Jetpack Compose  
**Package:** `live.kairos.android` (proposed)  
**Related:** [User flows](USER_FLOW.md) · [Sitemap](SITEMAP.md) · [Design system](DESIGN_SYSTEM.md) · [Open questions](OPEN_QUESTIONS.md)

---

## 1. Summary

Kairos for Android is a calm, fast, beautiful mobile time tracker. It takes the best parts of Toggl Track — one-tap timing, project context, an editable calendar — and improves on them with:

1. **One focus component** for both a normal stopwatch timer and Pomodoro. There is never more than one active timer.
2. **A genuinely pleasant timer surface**, not a form with a clock attached.
3. **A calendar that feels like the macOS app**, adapted properly to a phone and a tablet.
4. **Time-based goals and habits**, with an at-a-glance habit list and a monthly green completion calendar.

The timer is the product’s front door. Everything else supports returning to it quickly.

---

## 2. Positioning

### Toggl Track is good at
- Fast timer start
- Project/time entry list
- Reports
- Cross-platform continuity

### Toggl Track is weak at
- Pomodoro feels like a separate product or is missing from the core flow
- Calendar editing is functional, not delightful
- Habits are bolted on as checkboxes, disconnected from tracked time
- UI is dense and corporate

### Kairos wins by
- Making stopwatch and Pomodoro the **same focus surface**, with one deliberate mode switch
- Treating time as the unit of habits, not a binary checkbox
- Making the calendar feel like a first-class planning surface
- Using a restrained, tactile visual language instead of dashboard clutter
- Keeping projects, goals, analytics, and billing quiet until they are needed

---

## 3. Goals and success metrics

### Product goals
- Start a timer within **2 taps** of opening the app.
- Let a user understand their day and current focus in **under 3 seconds**.
- Make calendar correction feel as easy as moving a block in a calendar app.
- Make habits progress visible at a glance without opening every habit.
- Keep the app usable when the network is unreliable.

### Success metrics
- 7-day retention of users who start ≥ 3 timers in week 1
- Median time-to-first-timer after sign-in < 20 seconds
- ≥ 40% of active users use both timer and calendar in the first week
- ≥ 25% of users open a habit detail at least once per week
- Crash-free sessions ≥ 99.7%
- Timer start → first frame < 250 ms perceived; cold start < 2 s on a mid-range device

---

## 4. Users and jobs to be done

### Primary personas

**The maker / indie builder**
- Works across several projects and needs a quick timer.
- Uses Pomodoro to start difficult work.
- Wants a clean day view, not a corporate dashboard.
- Needs to see progress on deep-work habits.

**The consultant / freelancer**
- Tracks billable time in short bursts.
- Fixes entries later on the calendar.
- Needs project context and details on every session.
- Values accurate totals and easy edits.

**The habit builder**
- Wants to read, exercise, practise, or study for a target amount of time.
- Thinks in weekly/daily consistency, not checkboxes.
- Wants a green calendar that shows effort, including partial days.

### Jobs to be done
- “When I sit down to work, I want to start the right timer immediately.”
- “When I get interrupted, I want to pause without losing the thread.”
- “When I forget to start a timer, I want to fix my day in under a minute.”
- “When I open the habit list, I want to know what needs attention today.”
- “When I open a habit, I want to see whether I’ve actually been showing up.”

---

## 5. Product principles

1. **One focus.** One active timer. Stopwatch and Pomodoro are modes of the same component, not separate products.
2. **Calm first.** No confetti, streak guilt, ads, or upsell interruptions during a focus session.
3. **Time is the truth.** All goals, habits, and calendar records are backed by tracked time.
4. **Fast before rich.** The common paths (start, pause, stop, fix a block) are always one or two taps.
5. **Beautiful, not decorative.** Motion and color explain state; they never compete with the clock.
6. **Honest states.** Offline, pending sync, paused, and unsaved states are always explicit.
7. **Accessible by default.** Every gesture has a visible alternative. Color is never the only signal.

---

## 6. Scope

### In scope for v1
- Android phone and tablet
- Browser device handoff (no password entered in the app)
- Stopwatch timer
- Pomodoro focus/break timer
- Project selection and notes
- Editable calendar (3-day grid on phone portrait, 7-day grid on tablets and landscape)
- Goals and habits, including create/edit/archive, at-a-glance list, heatmap detail
- Notifications and foreground timer
- Offline read cache with local-first focus timing
- Settings, plan awareness, connected devices, sign out
- Dark-first theme plus a light theme

### Explicitly not in v1
- A Reports tab
- In-app subscription purchase / Play Billing (billing stays on the web)
- Wear OS
- Home-screen widgets
- Full project administration (create with a quick action, but no deep hierarchy editor)
- Team workspaces, sharing, or billing management
- Desktop-level reporting/export
- Habit grace days, streak freezes, manual checkbox completion

---

## 7. Platform and technical constraints

- **Language:** Kotlin 2.x
- **UI:** Jetpack Compose + Material 3, edge-to-edge, custom design system
- **Architecture:** MVVM + unidirectional data flow; repository pattern; Kotlin Coroutines + Flow
- **DI:** Hilt
- **Network:** Retrofit + OkHttp + Kotlinx Serialization
- **Local storage:** Room for cached reads and a write outbox; DataStore for preferences and active focus state
- **Auth:** Chrome Custom Tabs + PKCE + `kairos://auth/callback` deep link, using the existing Kairos device handoff
- **Background:** foreground service for an active focus session; notification actions for pause/stop
- **Min SDK:** 26 (Android 8.0) proposed; target latest stable SDK
- **Form factor:** phones first; tablets/landscape supported from v1
- **Distribution:** Google Play internal testing first; production after signing and policy review

### Module shape (proposed)
```text
:app
:core:model
:core:network
:core:database
:core:datastore
:core:designsystem
:core:ui
:feature:auth
:feature:timer
:feature:calendar
:feature:goals
:feature:settings
```

---

## 8. Information architecture

The app has four root destinations:

1. **Timer** — default tab; stopwatch + Pomodoro in one component
2. **Calendar** — day/week planning and manual entries
3. **Habits** — every time-based goal, presented as a habit
4. **You** — account, preferences, plan, connected devices

Pomodoro is **not** a root tab. It is a mode inside Timer.

Full navigation graph: [SITEMAP.md](SITEMAP.md).

---

## 9. Core product rules

### 9.1 One focus session at a time

There is exactly one active focus session per user across the app:

```text
FocusSession =
  Stopwatch(mode = TIMER)
  | Pomodoro(mode = POMODORO, phase = FOCUS | SHORT_BREAK | LONG_BREAK)
  | none
```

- A stopwatch cannot start while Pomodoro is active.
- Pomodoro cannot start while the stopwatch is active.
- The mode switch is locked while a focus session is active.
- If the user taps the other mode while active, show a bottom sheet:
  - “End current session and switch” (stops and saves the current one)
  - “Keep going” (dismiss)
- The server enforces the same rule across devices. Starting a session on another device must block a new local start; the app adopts or resolves the server focus state described in §11.4.

### 9.2 One timer component, two modes

The Timer tab renders the same component in different visual states. The component owns:
- The clock/ring
- Project and note
- Primary action (Start/Pause/Resume)
- Secondary action (Stop/End)
- Mode selector
- Session status (Live/Paused/Complete)

The user should never feel they navigated to a different “Pomodoro app.”

### 9.3 Server truth, offline resilience

- The server remains the source of truth for sessions, projects, goals, and focus state.
- The app caches reads and keeps an active focus session locally so a network drop never loses time.
- Starting/stopping a focus session is queued in an outbox if offline, with an idempotency key.
- Manual session edits and goal/habit edits require connectivity in v1 (show a clear offline state).
- On reconnect, reconcile the local focus session with the server. If another device started a session, show a conflict sheet.

### 9.4 Time zone and day boundaries

- Use the user’s workspace time zone from `me.user.timezone`.
- Week start comes from `me.user.weekStartsOn`.
- The calendar and habit heatmaps use that time zone, not the device’s, to stay consistent with web and desktop.
- If the device time zone differs, show a small “Using workspace time” note in the calendar settings.
- The timer uses a monotonic clock for elapsed time; changing the device clock must not change elapsed duration.
- Midnight rollover updates “Today”, the timer mini-summary, and the selected day if the user was following today.

### 9.5 Goals and habits are one entity

There is **one Goal model**. Habits are not a separate entity, table, or kind. A habit is the recurring presentation of a time-based goal.

- A goal with a `DAILY` or `WEEKLY` period, plus its schedule, is presented as a **habit**.
- A goal with a `MONTHLY` or `CUSTOM` period is presented as a **goal**.
- The Habits view queries the `/goals` collection. There is no separate Goals filter or record.
- The habit heatmap and the goal progress view read the same daily time totals.
- Moving a goal between period types changes which view it appears in; its history is preserved.

Goal independence rules from the root PRD still apply:
- Parent and child targets are independent.
- A session can count toward multiple goals.
- A goal counts time from its linked items and its descendants.

### 9.6 Plan gating and billing

- Pomodoro is Pro-gated on Android, matching the desktop and web versions.
- Free plan keeps the timer, calendar, and a limited number of active goals.
- Goal limit follows the existing web `FREE_GOAL_LIMIT`.
- Do not show upgrade messaging during an active focus session.
- **Billing is web-only. There are no in-app purchases or Play Billing in the Android app — for now.**
- “Manage plan” and “Upgrade” are plain links that open the Kairos web billing page.
- The app never displays prices, purchase buttons, or a checkout flow.
- If product later decides to add Play Billing, that is a separate project with policy, entitlement-sync, and store-review work.

### 9.7 Accuracy and trust

- Never silently discard a focus block.
- Under 30 seconds: ask “Keep this short session?” instead of auto-deleting.
- On stop, always show a session summary with project, note, and duration.
- Show “Pending sync” when a session is saved locally but not yet accepted by the server.

---

## 10. Feature requirements

### 10.1 Onboarding and authentication

#### First launch
- Splash with the Kairos mark.
- Welcome screen:
  - Product promise: “Time tracking that respects your focus.”
  - Three quiet value points: one timer, editable calendar, time-based habits.
  - Primary: **Connect this phone**
  - Secondary: **Explore without an account** *(optional; see open questions — recommended: no, because the app is account-backed)*
- After tapping Connect, open the Kairos browser handoff in a Custom Tab.
- On callback, exchange the code, store the token in Keystore-backed storage, bootstrap the workspace, and land on Timer.

#### Returning launch
- If a token exists, show a lightweight splash while syncing.
- If the network is unavailable but cached data exists, enter the app in offline mode with a clear banner.
- If the token is revoked or invalid, show “This phone was disconnected” and return to Welcome.

#### Auth states
| State | UI |
|---|---|
| Signed out | Welcome / Connect |
| Connecting | Custom Tab open; in-app progress state |
| Exchanging | “Connecting this phone…” |
| Success | Timer tab, first-run coach marks |
| Cancelled | Welcome with “Sign-in cancelled.” |
| Expired / mismatch | Error with retry |
| Offline with token | Cached app + Offline pill |
| Revoked | Reconnect screen |

#### First-run coach marks
Only three, each dismissible and never repeated:
1. “Start here. One timer for everything.” (timer)
2. “Swipe the day strip. Tap a block to edit.” (calendar)
3. “Habits are time-based. Green means you showed up.” (goals)

No carousel tour.

---

### 10.2 Timer page

#### Visual hierarchy
1. Current mode and status (Live / Paused / Focus / Break)
2. The clock or Pomodoro ring
3. Project + note
4. Primary/secondary controls
5. Today summary and recent sessions

#### Idle state
- Mode segmented control: **Timer · Pomodoro** (Timer default)
- Large project chip with search
- One-line note field
- Large primary button: **Start timer** or **Start focus**
- Small helper: “A timer keeps counting until you stop it. Pomodoro saves each focus block.”
- Today total, a compact timeline, and the last 2–3 sessions below the fold.

#### Stopwatch running
- Huge tabular clock, `HH:MM:SS`.
- Live status dot; ambient violet glow.
- Project can be changed mid-session; note autosaves.
- Primary: **Pause**; secondary: **Stop**.
- No mode switch while running.
- 60-minute cycle is **not** shown on mobile; it implies a limit the stopwatch does not have. Use a subtle “live” pulse instead.

#### Stopwatch paused
- Clock remains; status becomes amber “Paused”.
- Primary: **Resume**; secondary: **Stop**.
- A quiet “Started at 09:41” line.

#### Stop flow
1. User taps Stop.
2. Stopwatch stops and saves immediately.
3. A **Session complete** sheet appears:
   - Duration
   - Project picker
   - Note
   - “Edit entry” (opens the full session editor)
   - “Done”
4. If duration < 30 s: “You tracked 12 seconds. Keep it?”
   - Keep / Discard.

#### Pomodoro mode
- A large ring wraps the remaining time.
- Phase label: Focus / Short break / Long break.
- Round indicator: dots or “Round 2 of 4”.
- Controls:
  - Primary: Start / Pause / Resume
  - Secondary: Skip (focus or break)
  - End (ends the Pomodoro and returns to idle)
- Project and details are optional.
- Focus completion automatically saves a `POMODORO` session; the break does not.
- Completion shows a local notification and haptic, then transitions to the break state.
- Break completion transitions back to focus-ready; it does not auto-start the next focus unless the user enables “Auto-start next focus” (default off).
- Pomodoro settings: focus length, short break, long break, rounds. Open from a small tune icon; also available in You → Timer preferences.
- If the user lacks Pro, show a calm upgrade sheet; do not start the session.

#### Project picker
- Search field.
- Recent projects first.
- Full hierarchy with indentation and color dots.
- “No project” at the top.
- “Create project” quick action:
  - Name + color + parent (optional)
  - v1 allows a quick create; full hierarchy editing stays on web.
- Changing project while a focus session is active updates the session immediately (server patch); a failed update keeps the old project and shows a retry.

#### Note
- Multiline-capable but visually one line initially.
- Max 280 characters.
- Debounced save after 700 ms while a session is active.
- On stop, the complete sheet gives a final chance to edit.

#### Today summary
- Total tracked today
- Session count
- Compact 24-hour timeline with colored blocks and a now marker
- Last 3 sessions with project, time range, duration
- “Open day” goes to Calendar

---

### 10.3 Pomodoro requirements

#### Timing
- Defaults: 25 / 5 / 15 minutes, 4 rounds.
- User-configurable ranges:
  - Focus 5–90
  - Short break 1–30
  - Long break 5–60
  - Rounds 2–8
- Changing settings during a running phase does not alter the current phase.
- Timer accuracy is based on `SystemClock.elapsedRealtime`, not tick count.
- Pause preserves remaining time exactly.
- Process death / app kill restores an active Pomodoro from DataStore and the foreground service.
- Device reboot: an active Pomodoro cannot be resumed with accurate wall-clock time; on launch, offer to save elapsed focus up to the last known timestamp or discard.

#### Focus saving
- On phase completion, skip, or end, save a session if at least 30 seconds of focus elapsed.
- Description defaults to “Pomodoro focus”.
- Source is `POMODORO`.
- Project is optional; if none, the server’s Unassigned item is used.
- A saved focus block counts toward today totals, calendar, goals, and habits.

#### Notifications
- Focus running: foreground notification with “Focus · 18:42”, Pause/Resume action, Stop action.
- Break running: same, with break label.
- Completion: high-priority notification with “Focus complete” and “Start break” action.
- Do not play sound during focus; completion sound is user-controlled.
- Channel: “Focus timer” (low importance for ongoing, default for completions).

---

### 10.4 Calendar page

The calendar should feel like the macOS app, not like a list of entries.

#### Phone portrait — 3 days
- Header: month/year, Today button, week navigation.
- No separate week strip: the three day headers are the single date row. Tap a header to select that day.
- Three-day hour grid, centered on the selected day:
  - **Yesterday · Selected · Tomorrow** as three equal columns.
  - Shared 56 dp hour gutter, 24 hours, 15-minute snap.
  - Each column header: weekday, day number, total, session count.
  - Selected day column has a subtle tint; **only actual today** gets the today marker and accent underline.
  - Auto-scroll to now on open; “Now” button returns.
  - Session blocks with project color, abbreviated title, time range, and duration.
  - Overlapping sessions use lanes within their day column.
  - Current-time badge on today's column.
- Swiping horizontally moves the 3-day window by one day; tapping a date in the strip centers that day.
- Interactions:
  - Tap a block → session editor sheet.
  - Long-press empty space → create a draft block at that time; drag to extend; release → editor.
  - Tap empty space → create a 30-minute draft at that time.
  - Drag the bottom handle of a block → resize in 15-minute increments.
  - Long-press a block → move it vertically to a new time, with haptic feedback.
  - Pull-to-refresh.
- Add entry uses the selected (center) day.

#### Tablet / landscape — 7 days
- Seven-day week grid matching the macOS density: Monday–Sunday by default, or the user's week start.
- Each column has its own header total and session count.
- Only actual today is highlighted.
- The hour grid remains vertical; the same block interactions apply.
- No 5-day intermediate mode in v1. Compact portrait is 3 days; expanded/landscape/tablet is 7 days.

#### Session editor sheet
- Project
- Start date/time
- End date/time
- Details (280 chars)
- Duration preview
- Save / Delete
- Validation: end must be after start; overlapping sessions are allowed but warned.
- Save updates Today, Calendar totals, goals, and habits.
- Delete requires confirmation.

#### Edge cases
- Empty day: “A clear day. Add a block or start the timer.”
- Sessions spanning midnight show on both days in the calendar view; totals split by day.
- Future days: viewing allowed; adding future entries allowed with a subtle “future” label.
- Offline: timeline and entries read from cache; editing is disabled with “Reconnect to edit the day.”
- Deep link from a notification: open the day and scroll to the session.

---

### 10.5 Habits

#### 10.5.1 Habits home

One root tab: **Habits**.

There is one Goal entity and one list. Every time-based goal is presented as a habit. Daily/weekly cadence is highlighted on recurring cards; monthly/custom goals use the same card and detail language with a longer period label. There is no separate Goals filter, table, or entity.

A top summary strip:
- “Today” habit completion count
- Current best streak
- Active goals / on track
- A small average-progress metric

Keep this strip compact; it must not push the list below the fold.

#### 10.5.2 Habit list

The Habits screen shows every active goal — presented as a habit — at a glance.

Sections:
1. **Today** — habits scheduled for today, sorted by least progress first.
2. **Not today** — scheduled habits not due today.
3. **Paused** — collapsed by default.

Each habit card:
- Color dot and linked project path
- Habit name
- Current period target (e.g., “30m today” or “3h this week”)
- Progress ring or slim bar with actual / target
- Current streak chip with flame
- A **compact month heatmap**: 7 columns × up to 6 rows, green intensity by daily percent; today ring; future days muted.
- Tap → habit detail.

Empty state:
- “No habits yet. Build one from a project and a time target.”
- Add goal button (the period makes it a habit).

At-a-glance quality bar:
- A user can see every habit’s current status and recent pattern without tapping.
- Cards must not all look identical; color and heatmap provide identity.
- No more than 6 rows of heatmap per card.

#### 10.5.3 One card language

Every goal uses the same card:
- Progress ring or bar
- Actual / target
- Current period label
- Status chip: On track, At risk, Completed, Missed, Paused
- Pace line: “You’re at 64% with 40% of the week left.”
- Linked project(s)
- Compact month heatmap

Sections: Active, Paused.

#### 10.5.4 Habit presentation (same Goal record)

- Hero: name, project path, schedule, target.
- Current period progress card: actual / target, percent, remaining, pace.
- Streak row: Current, Longest, Consistency.
- **Monthly heatmap calendar**:
  - 7 columns (Mon–Sun based on week start), 5–6 rows.
  - Green intensity:
    - 0% or unscheduled: neutral surface
    - 1–33%: pale green
    - 34–66%: medium green
    - 67–99%: strong green
    - 100%: full green
    - 125%+: deep green with a small dot
  - Days outside the habit range: muted.
  - Future days: outline only.
  - Today: ring.
  - Tap a day → day sheet with tracked time, target, sessions, and “Add time”.
- Month navigation and “jump to today.”
- Period history: last 6 daily/weekly periods with bars.
- Recent sessions that count.
- Edit, pause, archive in overflow.

#### 10.5.5 Goal detail

- Same header/progress/streak ideas where relevant.
- Heatmap calendar is still shown (user explicitly wants it).
- Progress by period chart (last 10 periods) with target reference.
- Pace/status explanation.
- Linked projects and time contribution.
- Recent sessions.
- Edit, pause, archive.

#### 10.5.6 Create / edit goal

There is one editor and one Goal record. The period choice changes the cadence and period label; the goal always appears in the single Habits list.

Fields:
- Name
- Linked project(s) — one or more; defaults to the current project
- Target duration (number + unit)
- Period: Daily / Weekly / Monthly / Custom date range
- Schedule days for recurring types (defaults to every day for daily goals, weekdays for work goals)
- Start date; optional end date
- Reminder toggle + time
- Status: Active / Paused
- Color inherits from the primary linked project; optional override later

Validation:
- Target > 0
- At least one project
- End > start
- Free plan limit
- A daily or weekly period automatically presents the goal as a habit

#### 10.5.7 Heatmap intensity definition

For each day:
```text
expectedDailySeconds = dailyTarget (habit)
                     = targetSeconds / scheduledDaysInPeriod (weekly/monthly goal)
percent = daySeconds / expectedDailySeconds
intensity = min(percent / 1.5, 1.0)
```

- Unscheduled days are neutral and never counted against the habit.
- Partial effort is visible; it is not treated as failure.
- Green is reserved for time tracked; red is never used for missed days.

#### 10.5.8 Streak rules

- Daily habit: consecutive scheduled days meeting the target.
- Weekly habit: consecutive weeks meeting the target.
- The current incomplete period does **not** break a streak until it ends.
- Longest streak is retained.
- Consistency = completed scheduled periods / elapsed scheduled periods in the requested range.
- Grace days are deferred.

---

### 10.6 Settings / You

- Account row: avatar, name, email, plan chip.
- Workspace row: workspace name, workspace time zone, sync state, last synced.
- Timer preferences:
  - Pomodoro durations and rounds
  - Auto-start next focus (off by default)
  - Keep screen awake during focus (off by default)
- Notifications:
  - Focus completion
  - Break completion
  - Goal/habit reminder time
  - Permission status
- Appearance:
  - System / Dark / Light
  - Reduce motion
- Connected devices → opens web settings.
- Download desktop apps → web download.
- Privacy note and data use.
- Sign out with confirmation; revokes the device token.

---

### 10.7 Notifications, foreground service, and background behavior

#### Foreground service
- Required while a stopwatch or Pomodoro is active.
- Notification includes:
  - Chronometer or remaining time
  - Project / phase
  - Pause/Resume and Stop actions
- Service state survives activity recreation and process death.
- On Android 14+, declare the appropriate foreground service type and justification.

#### Notifications
- Runtime notification permission requested at the right moment (after first timer start or in settings), not at first launch.
- Channels:
  - `focus_ongoing` — low importance, silent
  - `focus_complete` — default importance, sound/haptic
  - `habit_reminder` — default, user-selected time
- Deep links:
  - Focus complete → Timer tab
  - Habit reminder → goal detail in habit presentation
  - Calendar reminder → day timeline

#### Android 12+ exact alarms
- Pomodoro completion can use a foreground service with a scheduled callback.
- Do not require exact-alarm permission for the core timer; if the OS delays a background completion, reconcile on return.

---

### 10.8 Offline mode

#### Reads
- Bootstrap data, projects, today, calendar range, goals, habits, and heatmap are cached in Room.
- Cached data is labeled with “Last synced 10:42.”

#### Active focus
- Stopwatch and Pomodoro state persist locally.
- Start/pause/resume/stop are written to an outbox if offline.
- On reconnect:
  1. Reconcile server focus state.
  2. If no conflict, upload queued actions.
  3. If another device started a session, show a conflict sheet with durations.
- Never lose a local focus block because the network is unavailable.

#### Writes
- Manual session edits and goal/habit edits require connectivity in v1.
- The UI disables actions with an explanation instead of failing after submission.

---

### 10.9 Search and quick actions

- Project picker search.
- Global quick action from the app icon long-press (Android shortcuts):
  - Start timer
  - Open calendar
  - Open habits
- No global floating action button; it would compete with the timer.

---

## 11. Data and API requirements

### 11.1 Existing APIs to reuse
- `GET /api/desktop/v1/me`
- `GET /api/desktop/v1/items`
- `GET /api/desktop/v1/timer`
- `POST /api/desktop/v1/timer/start|pause|resume|stop`
- `PATCH /api/desktop/v1/timer`
- `GET /api/desktop/v1/sessions?from&to`
- `POST/PATCH/DELETE /api/desktop/v1/sessions`
- `POST /api/desktop/v1/pomodoro/sessions`
- `POST /api/desktop/v1/devices/revoke`

### 11.2 New mobile endpoints (recommended)

A mobile BFF keeps the app fast and prevents duplicating goal math on the client.

```text
GET  /api/mobile/v1/bootstrap
     -> me, workspace, items, activeFocus, todaySummary, goalSummary

GET  /api/mobile/v1/focus
POST /api/mobile/v1/focus/start
POST /api/mobile/v1/focus/pause
POST /api/mobile/v1/focus/resume
POST /api/mobile/v1/focus/stop
POST /api/mobile/v1/focus/skip
     body: mode, projectId, note, clientId, idempotencyKey

GET  /api/mobile/v1/goals?view=habits|goals&status=...
GET  /api/mobile/v1/goals/{id}
POST /api/mobile/v1/goals
PATCH /api/mobile/v1/goals/{id}
POST /api/mobile/v1/goals/{id}/pause
POST /api/mobile/v1/goals/{id}/resume
DELETE /api/mobile/v1/goals/{id}        (archive by default)

GET  /api/mobile/v1/goals/{id}/progress?at=...
GET  /api/mobile/v1/goals/{id}/heatmap?from=...&to=...&month=...
GET  /api/mobile/v1/goals/{id}/periods?count=10
```

### 11.3 Goal DTO requirements

Return computed values from the server:
- `isHabit` (computed from period type), `status`, `periodType`, `targetSeconds`, `scheduleDays`
- `linkedItems`
- `progress`: actual, target, percent, remaining, pace, status
- `streak`: current, longest, consistency
- `heatmap`: `date`, `seconds`, `targetSeconds`, `percent`, `scheduled`, `complete`, `future`
- `periods`: label, actual, target, percent

The client may recompute **live** values for an active session on top of the server snapshot, but server values win after sync.

### 11.4 Focus DTO

```json
{
  "id": "focus_...",
  "mode": "STOPWATCH|POMODORO",
  "phase": "FOCUS|SHORT_BREAK|LONG_BREAK|null",
  "projectId": "...",
  "note": "...",
  "status": "RUNNING|PAUSED",
  "startedAt": "2026-...",
  "remainingSeconds": 318,
  "round": 2,
  "elapsedSeconds": 743
}
```

- Only one focus object may exist per user.
- Starting a second one returns `409` with the existing focus object.
- The mobile client uses this to show the conflict sheet.

### 11.5 Errors and retries
- All writes accept `Idempotency-Key`.
- `401` → reconnect flow.
- `409` focus conflict → show current focus; let the user resume it or stop it.
- `402` Pro required → upgrade sheet.
- Network errors → local outbox + pending sync state.
- Validation errors → field-level messages.

---

## 12. Visual and interaction design

Full detail in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Highlights:

- Dark-first, warm ink and violet; light theme with the same bones.
- Expressive timer, restrained everything else.
- One-handed primary controls in the bottom third.
- Soft layered surfaces, 1 px borders, no heavy shadows.
- Motion 180–320 ms; spring for mode switch; no looping decoration while focused.
- Haptic feedback on start, pause, stop, phase completion, and drag snap.
- Accessibility: 48 dp targets, TalkBack descriptions, dynamic type to 200%, reduced motion, heatmap day descriptions.

---

## 13. Analytics

Privacy-respecting, first-party, content-free events:
- `auth_started`, `auth_succeeded`, `auth_failed(reason)`
- `timer_started(mode)`, `timer_paused`, `timer_resumed`, `timer_stopped(durationBucket)`
- `pomodoro_phase_completed(phase)`, `pomodoro_skipped`, `pomodoro_settings_changed`
- `calendar_session_created(source)`, `calendar_session_edited`, `calendar_session_deleted`
- `habit_list_viewed`, `habit_detail_opened`, `habit_created`, `habit_edited`
- `goal_detail_opened`, `goal_created`, `goal_edited`
- `offline_entered`, `sync_conflict_shown`, `sync_recovered`

Never send note text, project names, email addresses, or exact timestamps.

Opt-out in settings. Crash reporting uses symbolicated stacks with PII scrubbing.

---

## 14. Performance and quality targets

- Cold start: < 2 s on a mid-range Android device
- Timer start → first frame: < 250 ms
- Scroll/jank: < 1% dropped frames on a Pixel 6-class device
- App size: < 30 MB download target
- Timer accuracy: ±1 s over 8 hours (monotonic clock)
- Calendar: 24-hour timeline with 20 blocks renders at 60/120 fps
- Heatmap: 6 months of days renders without layout jank
- Crash-free sessions ≥ 99.7%
- Full offline read path for the last synced state

Testing:
- Unit tests for focus/Pomodoro state machines, goal math, streak math, time zones, and heatmap intensity
- Compose UI tests for timer, calendar gestures, and goal creation
- Screenshot tests (Paparazzi/Roborazzi) for timer modes and heatmaps
- Macrobenchmark for cold start and timeline scroll
- Manual device matrix: Pixel, Samsung, small phone, tablet, Android 8/12/14/16

---

## 15. Security and privacy

- Device token stored with Android Keystore-backed encryption.
- No passwords in the app.
- TLS only; certificate pinning evaluated for production.
- No screen/window/app-usage tracking.
- Notes and project names excluded from analytics and logs.
- Token revocable from web and in-app settings.
- Optional biometric app lock (post-v1 unless requested).
- Foreground notification never reveals sensitive note text by default.

---

## 16. Release plan

| Milestone | Scope |
|---|---|
| M0 — Definition | PRD, flows, sitemap, design system, API contract |
| M1 — Foundation | Kotlin/Compose project, theme, auth handoff, secure token, bootstrap, offline cache skeleton |
| M2 — Focus | Stopwatch, Pomodoro, single-focus state machine, foreground service, session save, project picker |
| M3 — Calendar | 3-day phone grid, 7-day tablet/landscape grid, tap-header selection, create/edit/delete, resize/move |
| M4 — Habits | Habit list, detail, heatmap, create/edit, streaks, plan limits |
| M5 — Polish | Notifications, offline outbox, conflict handling, accessibility, motion, performance |
| M6 — Beta | Internal testing, Play policy review, crash/perf fixes, store assets |

---

## 17. Acceptance criteria

### Timer
- A user can start a stopwatch in ≤ 2 taps from app launch.
- Starting a second focus session is impossible without ending the first.
- Switching modes while active opens a clear conflict sheet.
- Pause/resume/stop preserve exact elapsed time.
- Stopping a session saves it and opens an editable summary.
- A Pomodoro focus block ≥ 30 s appears in Today, Calendar, and Habits.
- Timer survives activity recreation and process death.
- Notification actions pause/resume/stop correctly.

### Calendar
- The timeline opens near now.
- Only today is highlighted as today.
- Tapping a block opens an editor with correct values.
- Creating, resizing, moving, and deleting entries round-trips to the server.
- Totals update after every edit.
- Phone portrait shows a 3-day grid; tablet/landscape shows a 7-day grid.

### Habits
- There is one Goal entity and one Habits view; no separate Goals filter or model.
- The Habits screen shows every active goal with a mini heatmap.
- The habit presentation shows a monthly green heatmap with partial completion intensity.
- Tapping a day shows the records for that day.
- Goal detail uses the same record and shows progress, pace, and a calendar heatmap.
- Creating/editing a goal validates and persists; the period decides its filter.
- Streaks ignore unscheduled days and current incomplete periods.
- Free plan limits are enforced.

### Quality
- No critical accessibility violations; TalkBack can operate timer and calendar.
- Offline mode never loses an active focus session.
- Crash-free beta threshold met.

---

## 18. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Mobile goal/habit API does not exist yet | Blocks M4 | Build BFF first; reuse web computation functions on server |
| One focus across devices needs server state | Cross-device conflicts | Introduce `/focus`; if deferred, state is device-local and communicated |
| Foreground service restrictions | Timer stops in background | Correct FGS type, notification actions, process-death recovery |
| Google Play billing policy | Web upgrade link may be restricted | No in-app purchase; billing stays on web for now; review policy |
| Gesture conflicts on calendar | Frustrating edits | Visible handles, tap alternatives, 15-min snapping, haptics |
| Heatmap density on small phones | Clutter | Mini heatmap on cards; full calendar only on detail |
| Time zone mismatch | Wrong totals | Use workspace time zone consistently; expose it in settings |

---

## 19. Open decisions

See [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) for the decisions needed before implementation. The highest-impact ones are:

1. Can users create projects on mobile, or only select them?
2. Dark-only, or dark + light?
3. Is a lightweight Reports view required in v1?
4. Are habit reminders in v1?
5. Should Pomodoro breaks auto-start?
6. Is “explore without an account” needed?
7. What is the minimum Android version / tablet requirement?
8. Do we need a 90-day GitHub-style strip in addition to the monthly heatmap?
