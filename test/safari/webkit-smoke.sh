#!/bin/sh
# Requires macOS 15.4+ and Xcode 16.3+.
set -eu
if [ "$#" -lt 1 ] || [ "$#" -gt 2 ] || { [ "$#" -eq 2 ] && [ "$2" != "--manifest-only" ]; }; then
    echo "Usage: $0 <packaged Safari extension resources> [--manifest-only]" >&2
    exit 2
fi
resources=$(cd "$1" && pwd -P)
source_dir=$(cd "$(dirname "$0")" && pwd -P)
build_dir=$(mktemp -d)
trap 'rm -rf "$build_dir"' EXIT
xcrun swiftc -parse-as-library -module-cache-path "$build_dir/modules" \
    "$source_dir/WebKitSmoke.swift" -o "$build_dir/WebKitSmoke"
shift
"$build_dir/WebKitSmoke" "$resources" "$@"
