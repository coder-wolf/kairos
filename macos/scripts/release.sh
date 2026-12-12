#!/usr/bin/env bash
set -euo pipefail

: "${SIGN_IDENTITY:?Set SIGN_IDENTITY to a \"Developer ID Application: …\" identity}"
: "${NOTARY_PROFILE:=kairos-notary}"
: "${VERSION:=1.0.0}"
: "${BUILD_NUMBER:=1}"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB="$(cd "$ROOT/../web" && pwd)"
DERIVED="$ROOT/build"
DIST="$ROOT/dist"
APP="$DERIVED/Build/Products/Release/Kairos.app"
DMG="$DIST/Kairos-$VERSION.dmg"
ZIP="$DIST/Kairos-$VERSION.zip"
DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"

export DEVELOPER_DIR

echo "==> Building Kairos $VERSION ($BUILD_NUMBER)"
cd "$ROOT"
xcodegen generate
rm -rf "$DERIVED" "$DIST"
mkdir -p "$DIST"

xcodebuild \
  -project Kairos.xcodeproj \
  -scheme Kairos \
  -configuration Release \
  -destination 'generic/platform=macOS' \
  -derivedDataPath "$DERIVED" \
  ARCHS="arm64 x86_64" \
  ONLY_ACTIVE_ARCH=NO \
  MARKETING_VERSION="$VERSION" \
  CURRENT_PROJECT_VERSION="$BUILD_NUMBER" \
  CODE_SIGNING_ALLOWED=NO \
  build

if [[ ! -d "$APP" ]]; then
  echo "Build finished but $APP does not exist." >&2
  exit 1
fi

echo "==> Signing the app"
codesign \
  --force \
  --options runtime \
  --timestamp \
  --sign "$SIGN_IDENTITY" \
  --entitlements "$ROOT/Kairos/Kairos.entitlements" \
  "$APP"

codesign --verify --deep --strict --verbose=2 "$APP"

echo "==> Notarizing the app"
ditto -c -k --keepParent "$APP" "$ZIP"
xcrun notarytool submit "$ZIP" --keychain-profile "$NOTARY_PROFILE" --wait
xcrun stapler staple "$APP"
xcrun stapler validate "$APP"

echo "==> Creating the DMG"
STAGE="$(mktemp -d)"
cp -R "$APP" "$STAGE/"
ln -s /Applications "$STAGE/Applications"
hdiutil create \
  -volname "Kairos" \
  -srcfolder "$STAGE" \
  -ov \
  -format UDZO \
  "$DMG"
rm -rf "$STAGE"

echo "==> Signing and notarizing the DMG"
codesign --force --timestamp --sign "$SIGN_IDENTITY" "$DMG"
xcrun notarytool submit "$DMG" --keychain-profile "$NOTARY_PROFILE" --wait
xcrun stapler staple "$DMG"
xcrun stapler validate "$DMG"

echo "==> Verifying Gatekeeper"
spctl -a -vvv -t exec "$APP"
spctl -a -vvv -t open --context context:primary-signature "$DMG"

echo "==> Copying to the website"
mkdir -p "$WEB/public/downloads"
cp "$DMG" "$WEB/public/downloads/Kairos-$VERSION.dmg"

BYTES="$(stat -f%z "$DMG")"
SHA="$(shasum -a 256 "$DMG" | awk '{print $1}')"
SIZE_MB="$(awk "BEGIN {printf \"%.1f\", $BYTES / 1000000}") MB"

echo
echo "Done."
echo "DMG:  $DMG"
echo "Size: $BYTES bytes ($SIZE_MB)"
echo "SHA:  $SHA"
echo
echo "Update web/src/lib/download.ts:"
echo "  version: \"$VERSION\","
echo "  build: \"$BUILD_NUMBER\","
echo "  fileName: \"Kairos-$VERSION.dmg\","
echo "  url: \"/downloads/Kairos-$VERSION.dmg\","
echo "  size: \"$SIZE_MB\","
echo "  bytes: $BYTES,"
echo "  sha256: \"$SHA\","
echo
echo "Then remove the unsigned-preview warning from web/src/app/download/page.tsx, commit, and push."
