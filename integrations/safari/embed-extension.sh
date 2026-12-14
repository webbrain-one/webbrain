#!/bin/sh
set -eu

assets="$SRCROOT/../../build/safari"
version=$(/usr/bin/plutil -extract version raw "$assets/manifest.json")
if [ "$version" != "$MARKETING_VERSION" ]; then
    echo "error: Safari manifest version $version differs from Xcode's $MARKETING_VERSION. Run npm run build:safari." >&2
    exit 1
fi

# Only the web assets live in the appex Resources directory. Remove obsolete
# files on incremental builds so the signed bundle matches the release payload.
resources="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH"
mkdir -p "$resources"
/usr/bin/rsync -rl --delete "$assets/" "$resources/"
