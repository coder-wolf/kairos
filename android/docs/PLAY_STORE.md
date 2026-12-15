# Publishing Kairos on Google Play — checklist

Prepared 2026-12-15 for version **1.4.8 (versionCode 34)**, package
`live.kairos.android`. Account type: **personal, verified** (12-tester rule
applies only if the account was created after 13 Nov 2023 — check yours).

## Status (2026-12-15, evening)

Done: web deployed with account deletion + Play Billing verification;
Play app created with Play App Signing; internal releases 34 (14 MB) and
35 (R8-shrunk, 1.94 MB new-install size) published; store listing created
(icon/feature/screenshots/descriptions, saved); **all 12 dashboard setup
tasks complete** (privacy, sign-in demo instructions, ads, content rating
(ESRB Everyone/PEGI 3), target audience 13+, data safety via CSV import,
government/financial/health declarations, trader status, category +
contact); advertising ID declaration (No); foreground-service declaration
with demo video (youtu.be/Z5qQ739O-FE); closed testing track “Alpha”
created with 1.4.9 promoted, 178 countries; **14 changes submitted for
review** (closed release + listing + declarations) and in review.

Still required, in order:

1. **Google Payments merchant account** (owner-only: legal/tax/bank) —
   blocks creating subscription products.
2. **Recruit ≥12 closed testers** (emails), add to the Alpha track's
   Testers tab; 14 continuous opted-in days, then apply for production.
3. **Play Developer API service account** → Vercel env
   `GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL` / `GOOGLE_PLAY_PRIVATE_KEY`
   (billing verification returns 503 until set).
4. **Subscription products** `kairos_pro_monthly` $6 / `kairos_pro_yearly`
   $60 + licence tester (account email) after merchant setup.
5. **Bitwarden backup** of `kairos-upload.jks` (`scripts/secrets.sh
   import`) — still outstanding.

## 0. Before you upload (blocking)

- [ ] **Deploy the web changes.** Account deletion and `/delete-account`
      only exist locally until `web/` is deployed to Vercel. Play review
      talks to the live server at kairos-app.live.
- [ ] **Back up the new upload key.** `android/keystore/kairos-upload.jks`
      and `android/keystore.properties` exist only on this machine.
      Unlock Bitwarden (`bw status` was `locked`), then run
      `scripts/secrets.sh import` (it now derives the keystore filename
      from `storeFile`) and keep a second copy somewhere separate.
      Losing the upload key is recoverable via Play's upload-key reset
      *only* with Play App Signing enabled — which is mandatory below.
- [ ] Commit the signing changes (`app/build.gradle.kts` config renamed
      `preview` → `upload`; secrets themselves stay git-ignored).

## 1. Create the app in Play Console

1. Play Console → **Create app** → name **Kairos**, language English,
   app (not game), free, declarations as below.
2. **App signing: enrol in Play App Signing.** Google generates and holds
   the app-signing key; your `kairos-upload.jks` becomes the *upload* key
   (fingerprint SHA-256
   `4E:04:1A:CC:17:5C:81:C2:CA:25:2A:9B:A5:3E:06:6E:CA:D0:75:18:0E:ED:1F:EE:83:48:F9:CC:1B:AC:A9:E6`).
   The old `kairos-preview` key is retired for releases.
3. Upload **`app/build/outputs/bundle/release/app-release.aab`**
   (also copied to `dist/Kairos-Android-1.4.8.aab`), v1.4.8 / code 34.
   Bump `versionCode`/`versionName` in `app/build.gradle.kts` for every
   later upload.
4. Release notes (testing track): “First Play build: focus timer,
   Pomodoro, calendar, habits/goals, stats. Account deletion added in
   Settings.”

## 2. Testing tracks

- Personal accounts created **after 13 Nov 2023**: production stays locked
  until a **closed test with ≥12 testers opted in continuously for
  ≥14 days**, then apply for production access on the Dashboard
  (3-part questionnaire; ~7 days review). Recruit testers early — this is
  the long pole. Internal testing works immediately regardless.
- Recommended order: Internal → Closed (if required) → Production,
  staged rollout.

## 3. Store listing (assets in `docs/play-store/`)

| Asset | File | Requirement |
|---|---|---|
| App icon | `icon-512.png` (512×512) | required |
| Feature graphic | `feature-graphic-1024x500.png` (1024×500) | required |
| Phone screenshots | `../screenshots/01-launch.png`, `03-calendar.png`, `04-habits.png`, `05-projects.png`, `06-stats.png`, `07-timer-running.png` (1080×2400) | ≥2, use all 6 |

Draft copy (verify lengths in Console):

- **Short description (≤80):**
  “Calm time tracker with focus timer, Pomodoro, calendar, habits and stats.”
- **Full description:** Kairos is a calm, fast time tracker. Start a
  stopwatch or Pomodoro from one focus surface, see your days in a
  multi-day calendar, and build time-based habits and goals with monthly
  heatmaps and streaks. Everything syncs with the web, macOS and Windows
  apps on the same account. No ads, no screen recording, no keystroke or
  window tracking — Kairos only records timers you explicitly start.
  Works offline for the timer; calendar and goal edits need a connection.

## 4. Policy declarations

- **Privacy policy URL:** `https://kairos-app.live/privacy`
- **Account deletion URL:** `https://kairos-app.live/delete-account`
  (in-app deletion: Settings → Delete account; web: Settings → Danger zone)
- **Support email:** support@kairos-app.live
- **Ads:** No ads, no advertising SDK.
- **Target audience:** 13+ (not directed at children; no kids content).
- **Content rating:** no violence/sexual/profanity/drugs/gambling;
  user-entered text is private to the account (no social sharing);
  **contains in-app purchases: Pro subscriptions via Google Play
  Billing** (see §6) — declare this so the listing shows the
  in-app-purchases label.
- **App access (reviewer):** the app needs an account. Create a reviewer
  account at kairos-app.live/signup, put its credentials in Play Console →
  App access, and note sign-in happens via browser handoff
  (`kairos://auth/callback`). Reviewers can also register fresh.
- **Foreground service (specialUse):** declare type
  `FOREGROUND_SERVICE_SPECIAL_USE` with subtype `focus_timer`.
  Justification: *Kairos shows a persistent notification and keeps an
  accurate timer/Pomodoro running while the user is in other apps or the
  screen is off; without a foreground service the timer would be killed
  and the ongoing notification (including Android 16 live updates)
  cannot be shown.* Play may ask for a demo video — record starting a
  timer, leaving the app, and the notification counting.
- **Photo/video permissions:** none requested.

## 5. Data safety draft

Collected (never sold, never shared for advertising/cross-context
targeting; processors Vercel/Neon/Polar act only as service providers):

| Data | Collected | Shared | Purpose |
|---|---|---|---|
| Name, email, user ID | yes | no | Account management, app functionality |
| Purchase/subscription status (via Polar) | yes | no | Account management |
| Time entries, projects, goals, descriptions (user-created) | yes | no | App functionality, analytics within the service |
| Device token / device name, last-active | yes | no | Security, account management |
| IP address / user agent in server logs | yes | no | Security, fraud prevention |

Encrypted in transit: yes (HTTPS). Data can be deleted: yes — in-app,
web settings, `/delete-account`, or by email. No data is collected from
signed-out users beyond standard server logs.

## 6. Billing — Google Play Billing (implemented in the Android build)

The Android app now sells Pro through **Google Play Billing Library
9.2.1** (`PlayBillingManager`, paywall sheet, restore). There are still
**no purchase links to the web** in the Android build — a web (Polar)
subscription is simply honoured everywhere, and Play purchases set the
same server-side `BillingAccount` row (`provider = "google_play"`), so
web/macOS/Windows see Pro too. External web checkout from inside the
Play build would need a Google external-billing program enrolment
(US/EEA/UK/JP/AU) — not used.

Before purchases can work in any Play track, **you** must:

1. **Create the products** in Play Console → Monetize → Products →
   Subscriptions:
   - `kairos_pro_monthly` — monthly base plan, auto-renew on, price set.
   - `kairos_pro_yearly` — yearly base plan, auto-renew on, price set.
   (IDs are hardcoded in `data/PlayBillingManager.kt` and
   `web/src/lib/google-play.ts`.)
2. **Add licence testers** (Play Console → Settings → Licence testing)
   so internal/closed testers can buy free without charge.
3. **Create the Play Developer API service account**: Google Cloud →
   create service account → key (JSON) → in Play Console → Users &
   permissions invite that email with access to view subscription/order
   data. Put on Vercel (Production):
   - `GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL`
   - `GOOGLE_PLAY_PRIVATE_KEY` (PEM; literal `\n` escapes are handled)
   Until these are set, `POST /api/desktop/v1/billing/verify-play`
   returns 503 and the app acknowledges purchases without granting
   entitlement (a later Restore verifies them) — configure this
   **before** testers buy anything.
4. Redeploy web, upload the AAB to a testing track, buy with a licence
   test account, confirm Pro unlocks Pomodoro and shows in
   Settings → plan `google_play`.

Notes/limits of this v1 integration: entitlement is (re)verified with
Google whenever the app restores purchases (sign-in, paywall Restore,
purchase completion). Renewals/cancellations by users who never reopen
the app are reconciled on their next verify; a future RTDN (Pub/Sub)
webhook can make expiry/cancel instant. Google Play subscriptions
cannot be cancelled server-side — the app links to Play's subscription
page, and account deletion tells users to cancel Play subscriptions
in the Play Store app.

## 7. Known non-blockers tracked separately

- Lint warnings remain (locked portrait orientation on large screens,
  icon shape, newer dependency notices) — not release errors.
- `POST_PROMOTED_NOTIFICATIONS` is used for Android 16 live updates;
  no Play declaration is required for it.
- Version footer in Settings now reads the real `VERSION_NAME`.
