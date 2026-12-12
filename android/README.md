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

- `dist/Kairos-Android-1.0.0.apk` — signed preview APK (production API, installable)
  - SHA-256: `e7957188f996a538958a1a97461fd0f6c316b05a72b17c91a8903e4711e3a89e`
  - Signed with APK Signature Scheme v2 using the local preview key
- `dist/Kairos-Android-1.0.0.aab` — signed preview Android App Bundle for Play upload testing

The preview signing key lives in `keystore/` and is intentionally **not** a Play Store production key. Replace it with your own upload key before publishing.

If an older debug build is already installed, uninstall it first because it is signed with a different key:

```bash
adb uninstall live.kairos.android
adb install dist/Kairos-Android-1.0.0.apk
```

### Current implementation status

- Focus surface: no-scroll stopwatch + Pomodoro dials, mutually exclusive, with an immersive full-screen mode
- Server-backed stopwatch, local fallback when offline
- Three-day calendar on phones, seven-day on tablets/landscape
- Timeline session editing, manual entry, drag-to-move, and drag-to-resize
- Goals/habits share one `Goal` entity; the UI presents a single Habits view
- Monthly green heatmaps, streaks, detail pages, and goal editing
- Web-only billing links, no Play Billing
- Foreground notification and completion notification for a running focus session
- Stats tab: week/month reports, 8-week trend, weekday and time-of-day patterns, focus sources, session lengths, project heatmaps, habit streaks, consistency, and time entries

Still next: Play Store production signing, cross-device focus enforcement on the backend, real-device end-to-end auth/handoff testing, and a release policy review.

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
- Billing is web-only. There are no in-app purchases for now.

Not in v1: reports, in-app purchases, wearables, widgets.
