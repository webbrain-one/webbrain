#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
PLUGIN_DIR="$ROOT_DIR/webbrain-ai-assistant-for-websites"
DIST_DIR="$ROOT_DIR/dist"

VERSION="$(grep -E '^ \* Version:' "$PLUGIN_DIR/webbrain-ai-assistant-for-websites.php" | head -n 1 | awk '{print $3}')"
if [[ -z "$VERSION" ]]; then
	echo "Error: Could not read plugin version from webbrain-ai-assistant-for-websites.php" >&2
	exit 1
fi

OUT_ZIP="$DIST_DIR/webbrain-ai-assistant-for-websites-${VERSION}.zip"
mkdir -p "$DIST_DIR"
rm -f "$OUT_ZIP"

(
	cd "$ROOT_DIR"
	zip -r -X "$OUT_ZIP" webbrain-ai-assistant-for-websites -x "*/.DS_Store" "*/.git*" "*.map"
)

echo "Built: $OUT_ZIP"
shasum -a 256 "$OUT_ZIP"
