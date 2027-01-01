#!/bin/bash
set -eu
xcrun clang -dynamiclib -Os -arch arm64 -arch x86_64 -mmacosx-version-min=12.0 \
  -fobjc-arc -fblocks -framework Cocoa -framework AVFoundation -framework AudioToolbox \
  -install_name @rpath/LiveAudio.dylib "$(dirname "$0")/LiveAudio.m" -o "$1"
