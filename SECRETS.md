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
| `POLAR_ACCESS_TOKEN` | `web/.env` | Web billing (Polar API) | Checkout, portal and cancellation stop; recreate in Polar → Settings → Access Tokens |
| `POLAR_WEBHOOK_SECRET` | `web/.env` | Local webhook testing (`polar webhook listen`) | Run `polar webhook listen --print-secret` for local tests; production uses the webhook endpoint's secret in Vercel |
| Android SDK path | `android/local.properties` | Local Android build | Regenerated automatically by Android Studio / Gradle |

`web/.env.example` (committed) lists the full expected set, including keys not
yet in use locally: `RESEND_API_KEY`, `EMAIL_FROM`, `REQUIRE_EMAIL_VERIFICATION`,
`POLAR_*`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_PRO_*_PRICE`.

## What is recoverable from the repository

Clone the repo on any machine and it builds — no secrets are required to
compile. The only local-only files are the ones above.

- `android/local.properties` — **no backup needed.** It stores `sdk.dir`; Android
  Studio rewrites it. Recreate by hand if needed:
  ```properties
  sdk.dir=/path/to/Android/sdk
  ```
- Everything else — **back it up out of band** (see below).

## Where the backups live

Secrets are stored in **Bitwarden** (cloud, end-to-end encrypted) as one item:

- Item: **`Kairos secrets`** — a Secure Note containing six `KEY=value` lines
  plus the keystore itself as `ANDROID_KEYSTORE_BASE64`. Bitwarden's free tier
  does not allow file attachments, so the `.jks` is embedded rather than attached.

CLI workflow:

```bash
bw login                                    # once, needs master password + 2FA
mkdir -p ~/.config/kairos
bw unlock --raw > ~/.config/kairos/bw-session
chmod 600 ~/.config/kairos/bw-session

scripts/secrets.sh list      # is the item present?
scripts/secrets.sh import    # local files -> Bitwarden
scripts/secrets.sh restore   # Bitwarden -> local files
```

Rotate a secret by editing the local file, running `import`, then restarting the
app and (if it is used in CI) updating the matching GitHub secret.

Other authoritative copies:

- **Production web env** — Vercel → Project → Settings → Environment Variables.
  `DATABASE_URL` and `SESSION_SECRET` already exist for Development/Preview/Production.
- **Database password** — your DB provider's dashboard.
- **`android/local.properties`** — nothing to back up; Android Studio recreates it.

The repo is **public**. Never commit any of these values; `.gitignore` and the
per-directory ignore files already cover the files above.

## CI secrets (GitHub → Settings → Secrets and variables → Actions)

Already set for Android (currently unused because the workflow builds a debug APK):

`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`,
`ANDROID_KEY_PASSWORD`

Still to add when you wire up release signing:

| Secret | Purpose |
|---|---|
| `MACOS_CERT_P12` / `MACOS_CERT_PASSWORD` | Developer ID Application cert |
| `MACOS_NOTARY_APPLE_ID` / `MACOS_NOTARY_TEAM_ID` / `MACOS_NOTARY_APP_PASSWORD` | notarization |

Note: GitHub secrets are **write-only** — they can be used by workflows but not
read back, so they are not a backup. The Bitwarden item is.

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
