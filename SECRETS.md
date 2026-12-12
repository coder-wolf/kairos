# Secrets inventory & recovery

Nothing here is stored in git — that is intentional. This file records **what
exists**, **where the real value lives**, and **what breaks if it is lost**, so a
lost laptop or a new machine is an afternoon of setup, not a dead product.

> Never commit the values themselves. Never paste them into an issue or chat.

## What exists today

| Secret | Location (git-ignored) | Used by | If lost |
|---|---|---|---|
| Android keystore file | `android/keystore/*.jks` | Android release signing | Cannot sign updates to an existing Play listing |
| Android keystore passwords | `android/keystore.properties` | Android release signing | Keystore is unusable without it |
| `DATABASE_URL` | `web/.env` | Web app, Prisma | App cannot start locally |
| `SESSION_SECRET` | `web/.env` | Web session cookies (jose/HS256) | Rotating it signs out every user |
| Android SDK path | `android/local.properties` | Local Android build | Regenerated automatically by Android Studio / Gradle |

`web/.env.example` (committed) lists the full expected set, including keys not
yet in use locally: `RESEND_API_KEY`, `EMAIL_FROM`, `REQUIRE_EMAIL_VERIFICATION`,
`LEMON_SQUEEZY_*`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_PRO_*_PRICE`.

## What is recoverable from the repository

Clone the repo on any machine and it builds — no secrets are required to
compile. The only local-only files are the ones above.

- `android/local.properties` — **no backup needed.** It stores `sdk.dir`; Android
  Studio rewrites it. Recreate by hand if needed:
  ```properties
  sdk.dir=/path/to/Android/sdk
  ```
- Everything else — **back it up out of band** (see below).

## Backup procedure (do this once)

1. **Password manager** — store, as separate secure notes/items:
   - the four values from `android/keystore.properties`
     (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`)
   - `DATABASE_URL`
   - `SESSION_SECRET`
2. **Encrypted attachment** — attach `android/keystore/*.jks` to the same
   password-manager item (it is a binary file; do not email it, do not commit it).
3. **Database** — confirm `DATABASE_URL`'s password is also visible in your DB
   provider's dashboard (Neon/Supabase/RDS). Provider access is the real backup.
4. **Deploy platform** — keep production values in your host's env store
   (e.g. Vercel Project → Settings → Environment Variables). That copy is
   authoritative for production and survives a dead laptop.

Test the backup by restoring one value into a throwaway clone and building.

## CI secrets (GitHub → Settings → Secrets and variables → Actions)

The current workflows build **unsigned / debug** artifacts only, so none of these
are required yet. Add them when you wire up release signing:

| Secret | Purpose |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | `base64 -i keystore.jks \| pbcopy` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore store password |
| `ANDROID_KEY_ALIAS` | key alias |
| `ANDROID_KEY_PASSWORD` | key password |
| `MACOS_CERT_P12` / `MACOS_CERT_PASSWORD` | Developer ID Application cert |
| `MACOS_NOTARY_APPLE_ID` / `MACOS_NOTARY_TEAM_ID` / `MACOS_NOTARY_APP_PASSWORD` | notarization |
| `DATABASE_URL`, `SESSION_SECRET`, `LEMON_SQUEEZY_*` | web deploy |

## Android signing: decide before the first production upload

The keystore currently in use is a **preview** key (`kairos-preview`). That is
fine for test builds, but app identity on Google Play is tied to the signing key:

- **Enable Play App Signing** before the first production upload. Google then
  holds the real signing key and your `.jks` becomes only the *upload* key.
  Losing it is then recoverable via Google's "upload key reset" flow.
- **Without Play App Signing**, losing the keystore means you can never update
  that listing again — only publish a new app under a new package name, losing
  installs and reviews.

Generate the production keystore only when you choose to ship, store it per the
procedure above, and back it up in two separate places.
