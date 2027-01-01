#!/usr/bin/env bash
# Cross-build WebBrain Companion for Windows, macOS and Linux into dist/.
#
#   VERSION=0.5.0 ./scripts/build.sh
#
# CI provides TINYASR_WORKERS_DIR/<goos>-<goarch>/tinyasr-worker[.exe]
# for macOS and Windows targets. Without it, local Go builds use bundled WebAssembly.
#
# Optional: RCODESIGN=/path/to/rcodesign ad-hoc signs the macOS app bundle
# on Linux (on macOS the system codesign is used instead).
# Optional: SIGN_WINDOWS is a shell command that signs the file "$1" in place
# (Authenticode), run for each executable and the installer, e.g.
#   SIGN_WINDOWS='osslsigncode sign -pkcs12 cert.p12 -readpass pass.txt \
#     -t http://timestamp.digicert.com -in "$1" -out "$1.signed" && mv "$1.signed" "$1"'
# The Windows installer needs makensis (NSIS 3, apt install nsis).
set -euo pipefail

VERSION="${VERSION:-0.5.0}"
# Windows version resources want four numbers.
NUMVER=$(printf '%s' "$VERSION" | sed -nE 's/^([0-9]+)\.([0-9]+)\.([0-9]+).*/\1.\2.\3.0/p')
NUMVER="${NUMVER:-0.0.0.0}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$ROOT/dist"
STAGE="$DIST/.stage"
NAME="WebBrain-Companion-$VERSION"
LDFLAGS="-s -w -X main.version=$VERSION"
export CGO_ENABLED=0
workers=""
win_workers=""
if [ -n "${TINYASR_WORKERS_DIR:-}" ]; then
  workers=$(cd "$TINYASR_WORKERS_DIR" && pwd)
  for arch in amd64 arm64; do
    for worker in "windows-$arch/tinyasr-worker.exe" "darwin-$arch/tinyasr-worker"; do
      if [ ! -s "$workers/$worker" ]; then
        echo "Missing TinyASR worker: $workers/$worker" >&2
        exit 1
      fi
    done
  done
  win_workers="$STAGE/win"
elif [[ "${GITHUB_REF:-}" == refs/tags/systray-v* ]]; then
  echo "Companion releases require TINYASR_WORKERS_DIR" >&2
  exit 1
else
  echo "Warning: no native TinyASR workers supplied. Using the slower WebAssembly fallback." >&2
fi
cd "$ROOT"

rm -rf "$STAGE"
mkdir -p "$STAGE" "$DIST"

echo "==> Windows resources (icon, manifest, version info)"
go run github.com/tc-hib/go-winres@v0.3.3 simply \
  --icon assets/icons/app.ico --manifest gui \
  --product-name "WebBrain Companion" --file-description "WebBrain Companion" \
  --product-version "$NUMVER" --file-version "$NUMVER" \
  --copyright "Copyright 2026 Emre Sokullu" --original-filename "WebBrainCompanion.exe" \
  --arch amd64,arm64 --out rsrc

build() { # goos goarch out [extra ldflags] [package]
  echo "==> $1/$2 ${5:-.}"
  local flags="$LDFLAGS ${4:-}"
  if [ -n "$workers" ] && [ "$1" != linux ]; then
    flags+=" -X github.com/esokullu/webbrain-systray/internal/tinyasr.packaged=1"
  fi
  GOOS="$1" GOARCH="$2" go build -trimpath -ldflags "$flags" -o "$3" "${5:-.}"
}

sign_windows() {
  if [ -n "${SIGN_WINDOWS:-}" ]; then
    echo "   signing $(basename "$1")"
    bash -c "$SIGN_WINDOWS" _ "$1"
  fi
}

sign_macos_binary() {
  if command -v codesign >/dev/null 2>&1; then
    codesign --force -s - "$1"
  elif [ -n "${RCODESIGN:-}" ]; then
    "$RCODESIGN" sign "$1" >/dev/null
  fi
}

mkdir -p "$STAGE/win"
for arch in amd64 arm64; do
  build windows "$arch" "$STAGE/win/WebBrainCompanion-$arch.exe" "-H windowsgui"
  sign_windows "$STAGE/win/WebBrainCompanion-$arch.exe"
  if [ -n "$workers" ]; then
    cp "$workers/windows-$arch/tinyasr-worker.exe" "$win_workers/tinyasr-worker-$arch.exe"
    sign_windows "$win_workers/tinyasr-worker-$arch.exe"
  fi
done
echo "==> Windows installer"
makensis -V2 -INPUTCHARSET UTF8 \
  -DVERSION="$VERSION" -DNUMVER="$NUMVER" \
  -DSRC_X64="$STAGE/win/WebBrainCompanion-amd64.exe" -DSRC_ARM64="$STAGE/win/WebBrainCompanion-arm64.exe" \
  -DWORKER_DIR="$win_workers" -DNOTICES="$ROOT/THIRD_PARTY_NOTICES.md" \
  -DICON="$ROOT/assets/icons/app.ico" -DLICENSE="$ROOT/LICENSE" -DREADME="$ROOT/README.md" \
  -DOUTFILE="$DIST/$NAME-windows-setup.exe" \
  packaging/windows/installer.nsi
sign_windows "$DIST/$NAME-windows-setup.exe"

echo "==> macOS universal app"
mkdir -p "$STAGE/mac"
build darwin arm64 "$STAGE/mac/companion-arm64"
build darwin amd64 "$STAGE/mac/companion-amd64"
APP="$STAGE/mac/WebBrain Companion.app"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
makefat=github.com/randall77/makefat@v0.0.0-20260406194835-1b91746796b7
go run "$makefat" "$APP/Contents/MacOS/WebBrain Companion" "$STAGE/mac/companion-arm64" "$STAGE/mac/companion-amd64"
chmod +x "$APP/Contents/MacOS/WebBrain Companion"
if [ -n "$workers" ]; then
  helper="$APP/Contents/MacOS/tinyasr-worker"
  go run "$makefat" "$helper" "$workers/darwin-arm64/tinyasr-worker" "$workers/darwin-amd64/tinyasr-worker"
  sign_macos_binary "$helper"
fi
audio="$APP/Contents/Frameworks/LiveAudio.dylib"
if [[ -n "$workers" && -s "$workers/darwin-arm64/LiveAudio.dylib" ]]; then
  mkdir -p "$(dirname "$audio")"
  cp "$workers/darwin-arm64/LiveAudio.dylib" "$audio"
elif [[ "$(uname)" == Darwin ]]; then
  mkdir -p "$(dirname "$audio")"
  bash packaging/macos/build-live.sh "$audio"
elif [[ -n "$workers" ]]; then
  echo "Missing universal macOS LiveAudio.dylib" >&2
  exit 1
fi
if [[ -s "$audio" ]]; then sign_macos_binary "$audio"; fi
sed "s/__VERSION__/$VERSION/g" packaging/macos/Info.plist > "$APP/Contents/Info.plist"
cp assets/icons/app.icns "$APP/Contents/Resources/app.icns"
cp packaging/macos/dictation.zsh "$APP/Contents/Resources/dictation.zsh"
printf 'APPL????' > "$APP/Contents/PkgInfo"
if command -v codesign >/dev/null 2>&1; then
  codesign --force --deep -s - "$APP"
elif [ -n "${RCODESIGN:-}" ]; then
  "$RCODESIGN" sign "$APP" >/dev/null
else
  echo "   (not signed: set RCODESIGN or build on macOS)"
fi
cp README.md LICENSE THIRD_PARTY_NOTICES.md "$STAGE/mac/"
(cd "$STAGE/mac" && rm -f "$DIST/$NAME-macos-universal.zip" && zip -qry "$DIST/$NAME-macos-universal.zip" "WebBrain Companion.app" README.md LICENSE THIRD_PARTY_NOTICES.md)

for arch in amd64 arm64; do
  label=$([ "$arch" = amd64 ] && echo x64 || echo arm64)
  dir="$STAGE/linux-$label/webbrain-companion"
  mkdir -p "$dir"
  build linux "$arch" "$dir/webbrain-companion"
  cp packaging/linux/webbrain-companion.desktop "$dir/"
  cp assets/icons/app-256.png "$dir/webbrain-companion.png"
  cp README.md LICENSE THIRD_PARTY_NOTICES.md "$dir/"
  tar -C "$STAGE/linux-$label" -czf "$DIST/$NAME-linux-$label.tar.gz" webbrain-companion
done

# Ship the CLI separately. Windows needs the console subsystem, and a
# single-architecture Mac binary keeps each terminal download small.
for arch in amd64 arm64; do
  label=$([ "$arch" = amd64 ] && echo x64 || echo arm64)
  dir="$STAGE/cli-$label"
  mkdir -p "$dir"
  cp CLI.md LICENSE THIRD_PARTY_NOTICES.md "$dir/"
  cp packaging/windows/Enable-WebBrainDictation.ps1 "$dir/"
  build windows "$arch" "$dir/wbc.exe" "" ./cmd/wbc
  sign_windows "$dir/wbc.exe"
  # Only the Windows CLI implements terminal dictation.
  if [ -n "$workers" ]; then
    cp "$win_workers/tinyasr-worker-$arch.exe" "$dir/tinyasr-worker.exe"
  fi
  archive="$DIST/$NAME-cli-windows-$label.zip"
  (cd "$dir" && rm -f "$archive" && zip -q "$archive" wbc.exe ${win_workers:+tinyasr-worker.exe} Enable-WebBrainDictation.ps1 CLI.md LICENSE THIRD_PARTY_NOTICES.md)
  build darwin "$arch" "$dir/wbc" "" ./cmd/wbc
  sign_macos_binary "$dir/wbc"
  tar -C "$dir" -czf "$DIST/$NAME-cli-macos-$label.tar.gz" wbc CLI.md LICENSE THIRD_PARTY_NOTICES.md
  build linux "$arch" "$dir/wbc" "" ./cmd/wbc
  tar -C "$dir" -czf "$DIST/$NAME-cli-linux-$label.tar.gz" wbc CLI.md LICENSE THIRD_PARTY_NOTICES.md
done

rm -rf "$STAGE"
(cd "$DIST" && sha256sum "$NAME"-*.exe "$NAME"-*.zip "$NAME"-*.tar.gz > "$NAME-SHA256SUMS.txt")
echo "==> done"
ls -lh "$DIST"
