'use strict';

const { execFileSync } = require('node:child_process');
const path = require('node:path');

// Direct electron-builder invocations bypass npm's predist. Electron calls
// this hook once per architecture. Both slices must embed the same app.
let staged = false;
module.exports = async ({ electronPlatformName }) => {
  if (electronPlatformName !== 'darwin' || staged) return;
  execFileSync(process.execPath, [path.join(__dirname, 'fetch-companion.mjs'), 'darwin-x64', 'darwin-arm64', '--force'],
    { stdio: 'inherit' });
  staged = true;
};
