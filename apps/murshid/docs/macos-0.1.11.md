# Murshid 0.1.11 for macOS

Build on a Mac with the Developer ID Application identity used for the previous Murshid release. The updater checks the app signature. Leave the existing macOS 0.1.10 links and feed in place until the new universal build passes verification.

## Build from the release tag

Use a fresh checkout. The commands below start at the repository root.

```sh
git fetch https://github.com/webbrain-one/webbrain.git refs/tags/murshid-v0.1.11
git switch --detach FETCH_HEAD
cd apps/murshid
npm ci
node -p "require('./package.json').version"
node -p "require('../../src/chrome/manifest.json').version"
security find-identity -v -p codesigning
node scripts/fetch-companion.mjs darwin-x64 darwin-arm64
npx electron-builder --mac dmg zip --universal --publish never -c.directories.output=dist/mac011
```

Expect Murshid 0.1.11, WebBrain 52.0.0 and Companion 0.4.0. Use the release keychain and existing Apple notarization configuration where available. Keep signing credentials out of the repository and logs.

## Verify both deliverables

- Check `Murshid-0.1.11-macos-universal.dmg` with `hdiutil verify`. Mount it and check the app with `codesign --verify --deep --strict --verbose=2`. Confirm the Developer ID and TeamIdentifier match 0.1.10, and `lipo -archs` on the main executable includes arm64 and x86_64.
- Extract `Murshid-0.1.11-macos-universal.zip` with `ditto -x -k` into a fresh directory. Repeat the same signature, version and architecture checks. Verify notarization status and describe it accurately on the download page.
- Test a clean launch with an isolated `MURSHID_PROFILE`, check that Help Improve starts unchecked, and test the native update from a disposable 0.1.10 installation. Calculate SHA-256 on both final files after any stapling or repackaging.

## Add macOS to the existing release

1. Use the existing GitHub release `webbrain-one/webbrain` at `murshid-v0.1.11`. Preserve all Windows and Linux assets. Download its current `SHA256SUMS.txt`, add the two verified macOS entries in the same format, and upload the DMG and ZIP. Verify asset sizes and digests before replacing the checksum file. Update the release notes to include macOS and the verified signing and notarization status.
2. Start from the current production site files, including all existing downloads. A fresh clone omits `web/download/`. Recover the complete set from the live `https://murshid.one/download/SHA256SUMS.txt` and the named files under `https://murshid.one/download/`. Verify each SHA-256 before adding the new DMG, ZIP and their checksum entries. The website checksum file covers several versions.
3. Update the Mac download link, size and version in `web/index.html` and the translations under `scripts/i18n/`. Run `npm run web:i18n`, `npm run web:i18n -- --check`, `npm run updates:feed`, `npm test` and `npm run test:updates`. Confirm every platform now selects 0.1.11 and the existing Windows and Linux hashes are unchanged.
4. Deploy the contents of `apps/murshid/web/` to the existing Murshid Vercel project. Verify the staged site before promotion. Check the production feed, both Mac downloads, the Windows and Linux links, and all ten locales. Commit the source changes on a branch for review.
