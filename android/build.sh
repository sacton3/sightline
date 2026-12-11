#!/usr/bin/env bash
# Builds Sightline Field (app-release.apk) without Gradle, using only the
# command-line Android build tools. Works with either:
#   - a regular Android SDK ($ANDROID_HOME with build-tools + platforms), or
#   - Debian/Ubuntu packages:
#       apt install android-sdk-platform-23 android-sdk-build-tools \
#                   dalvik-exchange apksigner zipalign default-jdk
#
# Usage:  ./build.sh            (rebuilds the web UI first)
#         SKIP_WEB=1 ./build.sh (reuse app/src/main/assets/www)
set -euo pipefail
cd "$(dirname "$0")"
ROOT=$(pwd)
OUT=$ROOT/build
SRC=$ROOT/app/src/main

# ── Locate tools ─────────────────────────────────────────────────────────
SDK=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/lib/android-sdk}}
PLATFORM_JAR=${PLATFORM_JAR:-$(ls -d "$SDK"/platforms/android-*/android.jar 2>/dev/null | sort -V | tail -1)}
BT=$(ls -d "$SDK"/build-tools/* 2>/dev/null | grep -v debian | sort -V | tail -1 || true)
pick() { for c in "$@"; do if [ -x "$c" ] || command -v "$c" >/dev/null 2>&1; then echo "$c"; return; fi; done; echo "missing: $1" >&2; exit 1; }
AAPT2=$(pick "$BT/aapt2" aapt2)
ZIPALIGN=$(pick "$BT/zipalign" zipalign)
APKSIGNER=$(pick "$BT/apksigner" apksigner)
if [ -x "$BT/d8" ]; then DEX="d8"; D8="$BT/d8"; else DEX="dx"; DX=$(pick dalvik-exchange "$BT/dx" dx); fi
echo "platform: $PLATFORM_JAR"; echo "dexer:    $DEX"

# ── 1. Web UI ────────────────────────────────────────────────────────────
if [ "${SKIP_WEB:-0}" != "1" ]; then
  (cd ../mobile && { [ -d node_modules ] || npm ci; } && npm run build)
fi
test -f "$SRC/assets/www/index.html" || { echo "web assets missing"; exit 1; }

rm -rf "$OUT"; mkdir -p "$OUT"/{res,gen,classes,dex}

# ── 2. Resources ─────────────────────────────────────────────────────────
"$AAPT2" compile --dir "$SRC/res" -o "$OUT/res/compiled.zip"
"$AAPT2" link -o "$OUT/base.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$SRC/AndroidManifest.xml" \
  --java "$OUT/gen" \
  -A "$SRC/assets" \
  --auto-add-overlay \
  "$OUT/res/compiled.zip"

# ── 3. Java → dex ────────────────────────────────────────────────────────
javac -nowarn --release 8 -Xlint:-options \
  -classpath "$PLATFORM_JAR" -d "$OUT/classes" \
  $(find "$SRC/java" "$OUT/gen" -name '*.java')
if [ "$DEX" = d8 ]; then
  "$D8" --release --min-api 23 --lib "$PLATFORM_JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
else
  "$DX" --dex --min-sdk-version=23 --output="$OUT/dex/classes.dex" "$OUT/classes"
fi

# ── 4. Package, align, sign ──────────────────────────────────────────────
cp "$OUT/base.apk" "$OUT/unsigned.apk"
(cd "$OUT/dex" && zip -q -j "$OUT/unsigned.apk" classes.dex)
"$ZIPALIGN" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

KS=${KEYSTORE:-$ROOT/keystore/sightline-dev.jks}
if [ ! -f "$KS" ]; then
  mkdir -p "$(dirname "$KS")"
  keytool -genkeypair -keystore "$KS" -storepass sightline -keypass sightline \
    -alias sightline -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Sightline Field Dev, O=Sightline, C=US" >/dev/null 2>&1
  echo "generated dev keystore: $KS"
fi
"$APKSIGNER" sign --ks "$KS" --ks-pass pass:${KS_PASS:-sightline} --ks-key-alias ${KS_ALIAS:-sightline} \
  --min-sdk-version 23 --out "$OUT/app-release.apk" "$OUT/aligned.apk"
"$APKSIGNER" verify --min-sdk-version 23 "$OUT/app-release.apk"

mkdir -p "$ROOT/../dist"
cp "$OUT/app-release.apk" "$ROOT/../dist/sightline-field.apk"
ls -la "$ROOT/../dist/sightline-field.apk"
echo "OK → dist/sightline-field.apk"
