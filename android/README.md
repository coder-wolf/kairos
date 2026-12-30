# Kairos for Android

Native Android app written in Kotlin and Jetpack Compose, with the product and UX definition kept alongside it. A signed preview APK and AAB are built locally.

## Android implementation

The Kotlin/Jetpack Compose app is in `app/`. It currently implements the focus surface, three-day phone calendar, goals/habits heatmap view, settings, browser handoff, offline timer fallback, and foreground focus notification.

### Build

```bash
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
ANDROID_HOME="$HOME/Library/Android/sdk" \
./gradlew :app:assembleDebug
```

For a local API from an Android emulator:

```bash
./gradlew :app:assembleDebug -PKAIROS_API_BASE=http://10.0.2.2:3000
```

The debug build accepts a development token for UI testing:

```bash
adb shell am start -n live.kairos.android/.MainActivity --es devToken "kdt_..."
```

The release build ignores `devToken` and uses the browser handoff.

### Build artifacts

Built locally:

- `dist/Kairos-Android-1.4.44.aab` — release Android App Bundle for Play upload (current `versionName`)
- Older `dist/Kairos-Android-1.0.0.*` files are historical preview artifacts signed with the retired preview key

Releases are signed with the Play **upload key** in `keystore/` (`kairos-upload.jks`, signing config `upload`) for Google Play App Signing — Google holds the app-signing key. The old `kairos-preview` key is retired for releases. See [docs/PLAY_STORE.md](docs/PLAY_STORE.md) for the full publishing checklist, including Play Billing setup.

If an older debug build is already installed, uninstall it first because it is signed with a different key:

```bash
adb uninstall live.kairos.android
adb install dist/Kairos-Android-1.0.0.apk
```

### Current implementation status

- Focus surface: no-scroll stopwatch + Pomodoro dials, mutually exclusive, with an immersive full-screen mode
- Server-backed stopwatch with full offline timer operations, persisted local sessions, and reconnect reconciliation
- Billable toggle on the timer surface, with per-entry snapshots and offline sync
- Timer theme picker: Classic colored with a curated accent palette is free; styled themes are Pro with a 10-minute free preview that reverts to Classic colored
- Three-day calendar on phones, seven-day on tablets/landscape
- Timeline session editing, manual entry, drag-to-move, and drag-to-resize
- Goals/habits share one `Goal` entity; the UI presents a single Habits view
- Monthly green heatmaps, streaks, detail pages, and goal editing
- Google Play Pro subscriptions (monthly/yearly) with restore; Pro bought on the web is honoured too
- Foreground notification and ringing alarm notification with vibration when a Pomodoro focus or break completes
- Background watcher that notices a timer started on another Kairos client and offers Pause / Resume / Stop from the notification
- Snappy, optimistic billable toggle with haptic feedback, including before a timer starts
- Styled themes keep their full look on the Timer page, while Calendar, Habits, Projects, Stats, Settings and sign-in use a calm dark app chrome with a readable accent from the theme
- Stats tab: week/month reports, 8-week trend, weekday and time-of-day patterns, focus sources, session lengths, project heatmaps, habit streaks, consistency, and time entries

Still next: cross-device focus enforcement on the backend, real-device end-to-end auth/handoff testing, and a purchase test with a licence tester once Play Console products exist (see [docs/PLAY_STORE.md](docs/PLAY_STORE.md)).

## Documents

- [Mobile PRD](docs/MOBILE_PRD.md) — product requirements, rules, feature specs, API needs, release plan
- [User flows](docs/USER_FLOW.md) — first-run, timer/Pomodoro state machine, calendar, goals/habits, offline and notification flows
- [Sitemap](docs/SITEMAP.md) — navigation graph, routes, sheets, deep links, responsive rules
- [Design system](docs/DESIGN_SYSTEM.md) — visual direction, tokens, components, motion, accessibility
- [Open questions](docs/OPEN_QUESTIONS.md) — decisions to confirm before implementation

## Product in one sentence

A calm, fast Android time tracker with one beautiful focus surface for both stopwatch timing and Pomodoro, an editable multi-day calendar close to the macOS app, and time-based goals and habits with a monthly heatmap.

## Scope for v1

- Timer + Pomodoro in a single mutually exclusive focus component
- Calendar with a 3-day timeline on phones and a 7-day timeline on tablets and landscape
- A single Habits view over time-based goals, with at-a-glance cards, monthly green calendars, streaks, and linked projects
- Browser-based device handoff, offline read cache, foreground timer, and notifications
- Settings, web-only plan management, connected devices, and sign out

## Locked decisions

- Every time-based goal is one Goal entity and is presented as a habit in a single Habits view.
- Pomodoro is Pro-gated, matching web and desktop.
- One focus session is enforced inside the app. Cross-device server enforcement is the next backend milestone.
- Timer works offline; calendar and goal edits require a network connection.
- Phone calendar shows 3 days on phones; tablets show 7 days.
- Billing uses Google Play subscriptions in-app, with web purchases honoured on Android.

Not in v1: reports, in-app purchases, wearables, widgets.
