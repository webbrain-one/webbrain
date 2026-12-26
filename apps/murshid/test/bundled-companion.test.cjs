'use strict';

// Run on a staged macOS release candidate, or directly after npm run companion.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
const { version, build } = require('../package.json');
const result = (program, ...args) => execFileSync(program, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

test('Mac host and embedded app keep the audio entitlement', () => {
  for (const file of [build.mac.entitlements, build.mac.entitlementsInherit]) {
    const plist = fs.readFileSync(path.resolve(root, file), 'utf8');
    assert.match(plist, /<key>com\.apple\.security\.device\.audio-input<\/key>\s*<true\/>/);
  }
  assert.ok(build.mac.extendInfo.NSMicrophoneUsageDescription);
});

test('staged Mac builds contain one universal, signed, microphone-enabled Companion', {
  skip: process.platform !== 'darwin' || !process.env.MURSHID_TEST_BUNDLED_VOICE,
}, () => {
  const binaries = [];
  for (const arch of ['x64', 'arm64']) {
    const app = path.resolve(root, 'vendor/companion/darwin-' + arch, 'WebBrain Companion.app');
    const bin = path.join(app, 'Contents/MacOS/WebBrain Companion');
    binaries.push(bin);
    result('codesign', '--verify', '--deep', '--strict', app);
    assert.match(result('codesign', '-d', '--entitlements', '-', app), /com\.apple\.security\.device\.audio-input/);
    assert.ok(result('plutil', '-extract', 'NSMicrophoneUsageDescription', 'raw', path.join(app, 'Contents/Info.plist')));
    assert.deepEqual(result('lipo', '-archs', bin).split(/\s+/).sort(), ['arm64', 'x86_64']);
    assert.equal(result(bin, '--version'), 'WebBrain Companion murshid-' + version);
  }
  result('cmp', ...binaries);
});
