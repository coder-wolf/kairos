#!/usr/bin/env bash
# Move Kairos secrets to/from Bitwarden (cloud) instead of the local Keychain.
#
#   scripts/secrets.sh login    # print login/unlock instructions
#   scripts/secrets.sh import   # push local secret files into Bitwarden
#   scripts/secrets.sh list     # show the Bitwarden item and attachment
#   scripts/secrets.sh restore  # pull them back into the repo
#
# Auth: run `bw login` once, then `bw unlock --raw > ~/.config/kairos/bw-session`.
# Set BW_SESSION in the environment instead if you prefer.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ITEM_NAME="Kairos secrets"

# The keystore filename follows storeFile in keystore.properties
# (kairos-upload.jks for production; the old preview key was kairos-preview.jks).
keystore_name() {
  local sf
  sf="$(sed -n 's/^storeFile=//p' "$ROOT/android/keystore.properties" 2>/dev/null | head -1)"
  [ -n "$sf" ] || sf="keystore/kairos-upload.jks"
  basename "$sf"
}
SESSION_FILE="${BW_SESSION_FILE:-$HOME/.config/kairos/bw-session}"

load_session() {
  if [ -z "${BW_SESSION:-}" ]; then
    if [ -f "$SESSION_FILE" ]; then
      BW_SESSION="$(cat "$SESSION_FILE")"
    else
      echo "Not unlocked. Run: bw login  (once), then" >&2
      echo "  mkdir -p \"$(dirname "$SESSION_FILE")\" && bw unlock --raw > \"$SESSION_FILE\" && chmod 600 \"$SESSION_FILE\"" >&2
      exit 1
    fi
  fi
  export BW_SESSION
  bw sync >/dev/null 2>&1 || true
}

item_id() {
  bw get item "$ITEM_NAME" 2>/dev/null \
    | python3 -c 'import sys,json; print(json.load(sys.stdin).get("id",""))' 2>/dev/null || true
}

read_local() {
  local p="$ROOT/android/keystore.properties"
  [ -f "$p" ] || { echo "missing $p" >&2; exit 1; }
  [ -f "$ROOT/web/.env" ] || { echo "missing $ROOT/web/.env" >&2; exit 1; }
  sed -n 's/^SESSION_SECRET=//p' "$ROOT/web/.env" | head -1 | sed 's/^"//; s/"$//'
  sed -n 's/^DATABASE_URL=//p' "$ROOT/web/.env" | head -1 | sed 's/^"//; s/"$//'
  sed -n 's/^storePassword=//p' "$p" | head -1
  sed -n 's/^keyPassword=//p' "$p" | head -1
  sed -n 's/^keyAlias=//p' "$p" | head -1
  sed -n 's/^storeFile=//p' "$p" | head -1
}

do_import() {
  load_session
  local session db sp kp ka sf b64
  { read -r session; read -r db; read -r sp; read -r kp; read -r ka; read -r sf; } < <(read_local)
  b64="$(base64 -i "$ROOT/android/keystore/$(keystore_name)" | tr -d '\n')"
  local notes
  notes="$(printf 'SESSION_SECRET=%s\nDATABASE_URL=%s\nANDROID_STORE_PASSWORD=%s\nANDROID_KEY_PASSWORD=%s\nANDROID_KEY_ALIAS=%s\nANDROID_STORE_FILE=%s\nANDROID_KEYSTORE_BASE64=%s\n' \
    "$session" "$db" "$sp" "$kp" "$ka" "$sf" "$b64")"

  local id; id="$(item_id)"
  if [ -n "$id" ]; then
    bw get item "$id" \
      | NOTES="$notes" python3 -c 'import os,sys,json; t=json.load(sys.stdin); t["notes"]=os.environ["NOTES"]; print(json.dumps(t))' \
      | bw encode | bw edit item "$id" >/dev/null
    echo "Updated Bitwarden item: $ITEM_NAME"
  else
    bw get template item \
      | NAME="$ITEM_NAME" NOTES="$notes" python3 -c 'import os,sys,json; t=json.load(sys.stdin); t.update({"name":os.environ["NAME"],"notes":os.environ["NOTES"],"type":2}); t.setdefault("secureNote",{"type":0}); print(json.dumps(t))' \
      | bw encode | bw create item >/dev/null
    echo "Created Bitwarden item: $ITEM_NAME"
  fi
  echo "Stored 6 values + keystore (base64) — free accounts cannot attach files."
}

do_list() {
  load_session
  if [ -n "$(item_id)" ]; then
    echo "Bitwarden: item '$ITEM_NAME' present"
  else
    echo "Bitwarden: item '$ITEM_NAME' MISSING"
  fi
}

do_restore() {
  load_session
  local id; id="$(item_id)"
  [ -n "$id" ] || { echo "Item '$ITEM_NAME' not found in Bitwarden" >&2; exit 1; }

  local data; data="$(bw get item "$id")"
  ITEM_JSON="$data" KS_NAME="$(keystore_name)" python3 - "$ROOT" <<'PY'
import base64, json, sys, os
root = sys.argv[1]
ks_name = os.environ["KS_NAME"] or "kairos-upload.jks"
item = json.loads(os.environ["ITEM_JSON"])
notes = dict(
    line.split("=", 1) for line in item.get("notes", "").splitlines() if "=" in line
)
os.makedirs(os.path.join(root, "web"), exist_ok=True)
os.makedirs(os.path.join(root, "android", "keystore"), exist_ok=True)
with open(os.path.join(root, "web", ".env"), "w") as f:
    f.write(f"SESSION_SECRET={notes['SESSION_SECRET']}\n")
    f.write(f"DATABASE_URL={notes['DATABASE_URL']}\n")
with open(os.path.join(root, "android", "keystore.properties"), "w") as f:
    f.write(f"storeFile={notes['ANDROID_STORE_FILE']}\n")
    f.write(f"storePassword={notes['ANDROID_STORE_PASSWORD']}\n")
    f.write(f"keyAlias={notes['ANDROID_KEY_ALIAS']}\n")
    f.write(f"keyPassword={notes['ANDROID_KEY_PASSWORD']}\n")
if notes.get("ANDROID_KEYSTORE_BASE64"):
    with open(os.path.join(root, "android", "keystore", ks_name), "wb") as f:
        f.write(base64.b64decode(notes["ANDROID_KEYSTORE_BASE64"]))
PY
  chmod 600 "$ROOT/web/.env" "$ROOT/android/keystore.properties" "$ROOT/android/keystore/$(keystore_name)"
  echo "Restored web/.env, android/keystore.properties, android/keystore/$(keystore_name)"
}

case "${1:-}" in
  login)
    cat <<EOF
One-time setup (needs your Bitwarden email, master password and 2FA):

  bw login
  mkdir -p "$(dirname "$SESSION_FILE")"
  bw unlock --raw > "$SESSION_FILE"
  chmod 600 "$SESSION_FILE"

Then run: scripts/secrets.sh import
EOF
    ;;
  import)  do_import ;;
  list)    do_list ;;
  restore) do_restore ;;
  *) echo "usage: $0 {login|import|list|restore}" >&2; exit 2 ;;
esac
