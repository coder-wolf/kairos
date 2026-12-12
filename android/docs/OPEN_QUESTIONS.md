# Kairos Android — Decisions and Open Questions

**Status:** Draft v0.2  
**Related:** [PRD](MOBILE_PRD.md) · [User flows](USER_FLOW.md) · [Sitemap](SITEMAP.md)

---

## Resolved

### 1. Habits and Goals are the same thing

There is **one Goal entity**. No separate habit table, kind, or duplicate model.

- Daily/weekly recurring goals are presented as **habits**.
- Monthly/custom/longer-range goals are presented as **goals**.
- One Habits view reads all Goal records.
- The heatmap and progress views are presentation variants over the same daily time totals.

### 2. Pomodoro gating matches desktop and web

Pomodoro stays a **Pro** feature, exactly as on web, macOS, and Windows.

### 3. One focus session, enforced by the server

The server is the authority for the active focus session across Android, web, Mac, and Windows.

- Starting a second stopwatch/Pomodoro returns the existing focus session.
- The app adopts it or shows a conflict sheet.
- Backend work is required: a `/focus` state endpoint and desktop/web adoption of it.

### 4. Offline behavior

- Timer and Pomodoro continue offline and queue their saved result.
- Calendar edits require a network connection.
- Goal/habit edits require a network connection.
- Cached reads remain available.
- On reconnect, reconcile focus state and upload queued sessions.

### 5. Calendar density

- **Phone portrait:** 3-day hour grid, centered on the selected day.
- **Tablet and landscape:** 7-day grid.
- No 5-day intermediate mode in v1.

### 6. Billing is web-only

- No in-app purchases.
- No Google Play Billing.
- No prices or checkout UI in the app — for now.
- “Manage plan” / “Upgrade” open the Kairos web billing page.
- Revisit only as a separate project with policy, entitlement sync, and store review.

---

## Still open

### 1. Can users create projects on mobile?

Options:
- A. Select only; project management stays on web.
- B. Quick-create (name, color, parent) but no deep editing.
- C. Full project hierarchy editor.

**Recommendation: B.** A picker that cannot create a missing project is a dead end.

---

### 2. Light theme in v1?

**Recommendation:** dark-first plus a polished light theme. A timer app is used at night and early morning; dark is the identity. Light improves daylight use and accessibility.

**Question:** Dark-only for v1, or dark + light?

---

### 3. Is a Reports view required in v1?

The brief names Timer, Calendar, and Goals/Habits. A fifth tab would dilute focus.

**Recommendation:** no Reports tab in v1. Today summary lives on Timer; goal detail covers its own analytics. Add Reports after beta.

---

### 4. Are habit reminders in v1?

**Recommendation:** yes, but opt-in and local. No marketing notifications.

- One reminder time per goal/habit.
- Only fires if the goal is due and incomplete.
- Respects notification permission and channel settings.

**Question:** Is this worth v1 scope, or post-launch?

---

### 5. Should Pomodoro breaks auto-start?

**Recommendation:**
- Auto-start breaks: off by default
- Auto-start next focus: off by default
- Long break after 4 rounds by default
- Skip and End always available

**Question:** Do you want a more guided Pomodoro that auto-starts breaks?

---

### 6. “Explore without an account”?

**Recommendation: no.** The app is workspace-backed. A local demo mode creates confusion and a second data model. A short welcome screen is enough.

---

### 7. Minimum Android version and tablet floor

**Recommendation:** minSdk 26, target latest, phones + tablets, portrait + landscape, window size classes.

**Question:** Any specific minimum device or tablet requirement?

---

### 8. Habit detail: monthly calendar + 90-day strip?

The brief asks for a monthly calendar view. The web app also has a 90-day strip.

**Recommendation:** monthly calendar is primary. Add a compact “Last 90 days” strip below as secondary for long-range pattern recognition.

**Question:** Is the monthly calendar enough, or should the 90-day GitHub strip be the primary view?

---

## Assumptions the draft currently uses

- Four tabs: Timer, Calendar, Goals, You
- Pomodoro lives inside Timer, never its own tab
- One active focus session, server-enforced
- Habits and Goals are one Goal entity, two filters
- One Habits list is the default and only goals view
- Workspace time zone is authoritative
- Dark-first with light theme
- No Reports tab
- No in-app purchases; billing on web
- No widgets or Wear OS in v1
- Server-computed goal progress with live timer adjustments on device
- Browser handoff for auth, no password in app
- Quick project create on mobile
- Phone calendar 3 days; tablet/landscape 7 days
- Offline timing and reads; edits require connectivity
