# Signing and notarizing Kairos for Mac

The app is distributed directly as a DMG, outside the Mac App Store, so it needs a **Developer ID Application** certificate and Apple **notarization**. This is what removes the “unidentified developer” warning.

> **Notarization requires a paid Apple Developer Program membership.** There is no free notarization path. Without it, the app can still be distributed ad-hoc, but every user has to approve the first launch. Apple offers fee waivers for eligible nonprofits, educational institutions, and government organizations.

Notarization is three separate things:

1. **Sign** the app with a Developer ID certificate and the hardened runtime.
2. **Submit** the signed app/DMG to Apple’s notary service.
3. **Staple** the notarization ticket so Gatekeeper can verify it offline.

## One-time setup

### 1. Apple Developer Program

Join the [Apple Developer Program](https://developer.apple.com/programs/) with the Apple ID that should own the app. A paid membership is required for Developer ID certificates and notarization checks. Find your **Team ID** in [Certificates, Identifiers & Profiles](https://developer.apple.com/account/resources/certificates/list).

### 2. Create a Developer ID Application certificate

In Xcode:

1. **Xcode → Settings → Accounts** and add the Apple ID.
2. Select the team → **Manage Certificates**.
3. Click **+** → **Developer ID Application**.
4. The certificate is installed in your login Keychain.

Verify it:

```bash
security find-identity -v -p codesigning
```

You want an identity like:

```text
Developer ID Application: Your Name (ABCDE12345)
```

### 3. Create an app-specific password

Go to [appleid.apple.com](https://appleid.apple.com) → **Sign-In and Security** → **App-Specific Passwords** → create one for `notarytool`. Use this password only for notarization, not your Apple ID password.

### 4. Store notary credentials in the Keychain

```bash
xcrun notarytool store-credentials "kairos-notary" \
  --apple-id "you@example.com" \
  --team-id "ABCDE12345" \
  --password "xxxx-xxxx-xxxx-xxxx"
```

This stores the credentials in the macOS Keychain under the profile name `kairos-notary`. You do not need to put the password in a file or the repo.

You can also use an App Store Connect API key instead of an app-specific password; `notarytool` supports `--key`, `--key-id`, and `--issuer`.

## Release script

A script is included at `scripts/release.sh`. Set the signing identity and run it:

```bash
cd macos

SIGN_IDENTITY="Developer ID Application: Your Name (ABCDE12345)" \
NOTARY_PROFILE="kairos-notary" \
VERSION="1.0.0" \
BUILD_NUMBER="2" \
./scripts/release.sh
```

The script:

- builds a Release universal app for Apple silicon and Intel
- signs it with the Developer ID certificate, hardened runtime, and `Kairos.entitlements`
- verifies the signature
- zips and notarizes the app
- staples the app
- creates the DMG with an `/Applications` shortcut
- signs and notarizes the DMG
- staples and validates the DMG
- copies the DMG into `web/public/downloads/`
- prints the byte size and SHA-256 to update `web/src/lib/download.ts`

After it succeeds, update the website:

```ts
// web/src/lib/download.ts
export const MAC_DOWNLOAD = {
  version: "1.0.0",
  build: "2",
  fileName: "Kairos-1.0.0.dmg",
  url: "/downloads/Kairos-1.0.0.dmg",
  size: "2.4 MB",
  bytes: 2519235,
  sha256: "…",
  minMacOS: "macOS 14 Sonoma or later",
  architecture: "Universal — Apple silicon and Intel",
  page: "/download",
} as const;
```

Then remove the “not notarized” warning from `web/src/app/download/page.tsx`, commit, and push.

## Manual commands

If you prefer to do it by hand:

### Build

```bash
cd macos
xcodegen generate

DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer \
xcodebuild \
  -project Kairos.xcodeproj \
  -scheme Kairos \
  -configuration Release \
  -destination 'generic/platform=macOS' \
  -derivedDataPath build \
  ARCHS="arm64 x86_64" \
  ONLY_ACTIVE_ARCH=NO \
  MARKETING_VERSION="1.0.0" \
  CURRENT_PROJECT_VERSION="2" \
  CODE_SIGNING_ALLOWED=NO \
  build
```

The app is at `build/Build/Products/Release/Kairos.app`.

### Sign

```bash
codesign \
  --force \
  --options runtime \
  --timestamp \
  --sign "Developer ID Application: Your Name (ABCDE12345)" \
  --entitlements Kairos/Kairos.entitlements \
  build/Build/Products/Release/Kairos.app

codesign --verify --deep --strict --verbose=2 \
  build/Build/Products/Release/Kairos.app
```

`--options runtime` enables the hardened runtime, which notarization requires. `--timestamp` is also required.

If you add Sparkle or any embedded helper/framework later, sign the nested code first, then sign the app. Avoid `--deep` as a substitute for signing nested code.

### Notarize the app

Zip the app:

```bash
ditto -c -k --keepParent \
  build/Build/Products/Release/Kairos.app \
  Kairos.zip
```

Submit and wait:

```bash
xcrun notarytool submit Kairos.zip \
  --keychain-profile "kairos-notary" \
  --wait
```

Staple the app:

```bash
xcrun stapler staple build/Build/Products/Release/Kairos.app
xcrun stapler validate build/Build/Products/Release/Kairos.app
```

### Create and notarize the DMG

```bash
STAGE="$(mktemp -d)"
cp -R build/Build/Products/Release/Kairos.app "$STAGE/"
ln -s /Applications "$STAGE/Applications"

hdiutil create \
  -volname "Kairos" \
  -srcfolder "$STAGE" \
  -ov \
  -format UDZO \
  dist/Kairos-1.0.0.dmg

rm -rf "$STAGE"
```

Sign the DMG:

```bash
codesign --force --timestamp \
  --sign "Developer ID Application: Your Name (ABCDE12345)" \
  dist/Kairos-1.0.0.dmg
```

Notarize and staple it:

```bash
xcrun notarytool submit dist/Kairos-1.0.0.dmg \
  --keychain-profile "kairos-notary" \
  --wait

xcrun stapler staple dist/Kairos-1.0.0.dmg
xcrun stapler validate dist/Kairos-1.0.0.dmg
```

### Verify

```bash
spctl -a -vvv -t exec build/Build/Products/Release/Kairos.app
spctl -a -vvv -t open --context context:primary-signature dist/Kairos-1.0.0.dmg
```

The app should be reported as:

```text
accepted
source=Notarized Developer ID
```

If it still says “rejected”, the app was not signed with the Developer ID certificate, the hardened runtime or timestamp is missing, or the notarization ticket was not stapled.

## Testing without notarization

The current preview DMG is ad-hoc signed. If macOS blocks it, users can approve it once:

1. Try right-click → **Open** in Applications.
2. If that fails, open **System Settings → Privacy & Security**, scroll to Security, click **Open Anyway**, and authenticate.
3. Or install from Terminal:

```bash
curl -L -o ~/Downloads/Kairos-1.0.0.dmg \
  https://kairos-app.live/downloads/Kairos-1.0.0.dmg
hdiutil attach ~/Downloads/Kairos-1.0.0.dmg
rm -rf /Applications/Kairos.app
cp -R /Volumes/Kairos/Kairos.app /Applications/
xattr -dr com.apple.quarantine /Applications/Kairos.app
hdiutil detach /Volumes/Kairos
open /Applications/Kairos.app
```

This bypasses Gatekeeper for testers. It is not a substitute for notarization.

## Xcode GUI alternative

1. Set the team in **Signing & Capabilities** and choose **Developer ID Application** under signing.
2. **Product → Archive**.
3. In Organizer, **Distribute App → Direct Distribution**.
4. Choose **Upload your app to Apple for notarization**.
5. Export the notarized app.
6. Create the DMG with `hdiutil` as above and submit the DMG for notarization, or use the script.

Xcode can manage the signing certificate and notarization upload, but the script is reproducible and also handles the DMG and website copy.

## Troubleshooting

Get the notarization log for a submission:

```bash
xcrun notarytool log <submission-id> \
  --keychain-profile "kairos-notary"
```

Common rejections:

- **The app is not signed with a Developer ID certificate.** Check `security find-identity -v -p codesigning`; an “Apple Development” certificate is not sufficient.
- **The hardened runtime is not enabled.** Sign with `--options runtime`.
- **The timestamp is missing.** Sign with `--timestamp`.
- **Nested code is unsigned.** Sign embedded frameworks, helpers, and XPC services before signing the app.
- **The build still has debug entitlements.** `com.apple.security.get-task-allow` must not be present in a release build. Build the Release configuration, not Debug.
- **The DMG or app was modified after notarization.** Staple first, then create the DMG; if you change the app after stapling, repeat the process.
- **Gatekeeper cached the old result.** Test on a clean machine or after clearing the quarantine attribute on a newly downloaded copy.
