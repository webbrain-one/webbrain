#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync,
  rmSync, statSync, writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { assertSafeBuildPlan } from './build-unpacked.mjs';
import { assertPackageRootGplLicense, assertSingleRootExtensionManifest } from './build-zip.mjs';
import { zipSync } from '../src/firefox/vendor/fflate/browser.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const sourceDir = 'src/firefox';
// App Store Connect requires the manifest name to match the product name
// registered for this listing. Chrome and Firefox keep the plain "WebBrain".
const safariName = 'WebBrain \u2013 AI Browser Agent';
const safariPermissions = new Set([
  'activeTab', 'menus', 'webNavigation', 'webRequest', 'storage', 'cookies',
  'unlimitedStorage', 'tabs', 'alarms', 'clipboardWrite', 'scripting', '<all_urls>',
]);

// Safari never replaces the start page and doesn't ship a phone integration.
// Omit both the assets and the corresponding entry points from the Firefox
// sources shared with this target. Don't leave them behind a preference.
const excludedFiles = new Set([
  // These describe the Chrome/Firefox developer builds, not this extension.
  'ARCHITECTURE.md',
  'README.md',
  'skills/phonr-calls.md',
  'src/agent/smd-loader.js',
  'src/ui/newtab-handoff.js',
  'src/ui/tab-chat-backdrop.js',
  // Safari has no WebExtensions proxy API.
  'src/network/browser-proxy.js',
  'src/network/proxy-routes.js',
  'src/network/proxy-auth.js',
  'src/network/proxy-permissions.js',
  'src/network/proxy-providers.js',
  'src/ui/proxy-control.js',
  'src/ui/proxy-settings.js',
]);
const sharedTemplates = new Set([
  'src/agent/skills.js', 'src/background.js', 'src/ui/sidepanel.js',
  'src/ui/sidepanel.html', 'src/ui/settings.html',
]);

function renderSafariSource(file, source) {
  let excluding = false;
  const lines = source.split('\n').filter(line => {
    const marker = line.trim();
    if (marker === '// @firefox-only:start' || marker === '<!-- @firefox-only:start -->') {
      if (excluding) throw new Error(`Nested Firefox-only section in ${file}`);
      excluding = true;
      return false;
    }
    if (marker === '// @firefox-only:end' || marker === '<!-- @firefox-only:end -->') {
      if (!excluding) throw new Error(`Unexpected Firefox-only section end in ${file}`);
      excluding = false;
      return false;
    }
    return !excluding && !marker.endsWith('// @firefox-only');
  });
  if (excluding) throw new Error(`Unclosed Firefox-only section in ${file}`);
  return lines.join('\n');
}

// Firefox's instructions for disabling its start page are specific to
// about:preferences. Keep them out of the Safari translation dictionaries.
function safariLocale(source) {
  return source.split('\n').filter(line =>
    !/^\s*["'](?:ob\.newtab_firefox\.note|st\.display\.newtab_firefox\.(?:label|desc_html))["']\s*:/.test(line)
  ).join('\n');
}

// Safari on macOS supports the Firefox background page. Its persistent
// lifetime keeps active runs and webRequest observers alive when the user
// dismisses the toolbar popup.
export function createSafariManifest(firefox) {
  const { chrome_url_overrides, sidebar_action, optional_permissions, ...manifest } = firefox;
  const { _execute_sidebar_action, _execute_browser_action, ...commands } = firefox.commands;
  const primaryActionCommand = _execute_browser_action || _execute_sidebar_action;
  return {
    ...manifest,
    name: safariName,
    description: 'Ask about a page or use Act to click, fill forms and send messages through websites where you are signed in.',
    // App Store Connect flags these as unsupported manifest keys. Safari
    // never honored the Firefox/Chrome extras; page-monitor-shadow.js falls
    // back to the main-world <script> loader injected by the agent.
    // Don't inject a media recorder into social sites at document_start.
    // Act can still load the DOM helper in the isolated world during a task.
    content_scripts: firefox.content_scripts
      .filter(script => !script.js?.includes('src/agent/smd-loader.js'))
      .map(({ match_about_blank, match_origin_as_fallback, world, ...script }) => script),
    web_accessible_resources: firefox.web_accessible_resources.filter(
      file => file !== 'src/agent/social-media-downloader.js',
    ),
    options_ui: { page: firefox.options_ui.page },
    permissions: firefox.permissions.filter(permission => safariPermissions.has(permission))
      .map(permission => permission === 'menus' ? 'contextMenus' : permission),
    browser_specific_settings: { safari: { strict_min_version: '16.4' } },
    icons: { ...firefox.icons, 512: 'icons/icon512.png', 1024: 'icons/icon1024.png' },
    browser_action: { ...firefox.browser_action, default_popup: sidebar_action.default_panel },
    content_security_policy: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'; connect-src * data: blob: http://* ws://*;",
    // Safari limits the number of suggested shortcuts. Leave the optional
    // commands available to assign in Settings.
    commands: {
      ...(primaryActionCommand ? { _execute_browser_action: primaryActionCommand } : {}),
      ...Object.fromEntries(Object.entries(commands).map(([key, command]) => [key, { description: command.description }])),
    },
  };
}

export function buildSafari({ rootDir = root, outDir = 'build' } = {}) {
  const [plan] = assertSafeBuildPlan([{
    browser: 'safari', sourceDir, outDir: path.join(outDir, 'safari'),
  }], rootDir);
  const output = plan.outputPath;
  const source = plan.sourcePath;
  const firefox = JSON.parse(readFileSync(path.join(source, 'manifest.json'), 'utf8'));
  const { version } = JSON.parse(readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  if (firefox.manifest_version !== 2 || firefox.version !== version) {
    throw new Error(`Expected a Firefox MV2 manifest matching package version ${version}.`);
  }
  const manifest = createSafariManifest(firefox);

  // Follow the repository's asset inventory. Also pick up new JS modules
  // during development without sweeping untracked profiles, logs or media
  // into the app.
  const list = (...args) => execFileSync('git', ['ls-files', '-z', ...args], {
    cwd: source, encoding: 'utf8',
  }).split('\0').filter(Boolean);
  const files = [
    ...list('--cached', '--', '.'),
    ...list('--others', '--exclude-standard', '--', 'src/*.js', 'src/ui/locales/*-copy.mjs'),
  ];
  assertSingleRootExtensionManifest(files, 'Safari resources');
  assertPackageRootGplLicense(readFileSync(path.join(source, 'LICENSE'), 'utf8'), 'Safari LICENSE');

  const parent = path.dirname(output);
  mkdirSync(parent, { recursive: true });
  const stage = mkdtempSync(path.join(parent, '.safari-'));
  try {
    for (const file of files) {
      if (file === 'manifest.json' || file.split('/').some(part => part.startsWith('.'))) continue;
      if (file.startsWith('newtab/') || excludedFiles.has(file)) continue;
      const sourcePath = path.join(source, file);
      // git ls-files still lists a file staged-then-deleted in the worktree.
      if (!existsSync(sourcePath)) continue;
      const destination = path.join(stage, file);
      mkdirSync(path.dirname(destination), { recursive: true });
      if (sharedTemplates.has(file)) {
        writeFileSync(destination, renderSafariSource(file, readFileSync(sourcePath, 'utf8')));
      } else if (/^src\/ui\/locales\/[a-z]{2}\.js$/.test(file)) {
        writeFileSync(destination, safariLocale(readFileSync(sourcePath, 'utf8')));
      } else {
        copyFileSync(sourcePath, destination);
      }
    }
    for (const size of [512, 1024]) {
      copyFileSync(path.join(rootDir, 'assets', `logo-github-${size}.png`), path.join(stage, 'icons', `icon${size}.png`));
    }
    writeFileSync(path.join(stage, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
    if (existsSync(output)) {
      const previous = JSON.parse(readFileSync(path.join(output, 'manifest.json'), 'utf8'));
      // Accept either product name so the App Store rename can replace its own
      // build directory, while still refusing to clobber unrelated output.
      if (!/^WebBrain\b/.test(previous.name || '') || !previous.browser_specific_settings?.safari) {
        throw new Error(`Refusing to replace an unrelated directory at ${output}.`);
      }
      rmSync(output, { recursive: true });
    }
    renameSync(stage, output);
    writeFileSync(path.join(parent, 'safari-version.xcconfig'), `MARKETING_VERSION = ${version}\n`);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  return { version, output };
}

function packageSafari({ version, output }) {
  const entries = {};
  for (const file of readdirSync(output, { recursive: true }).sort()) {
    const localPath = path.join(output, file);
    if (statSync(localPath).isFile()) entries[file.split(path.sep).join('/')] = readFileSync(localPath);
  }
  assertSingleRootExtensionManifest(Object.keys(entries), 'App Store Connect ZIP');
  const archive = path.join(path.dirname(output), `webbrain-safari-${version}.zip`);
  const stage = mkdtempSync(path.join(path.dirname(output), '.safari-zip-'));
  try {
    const tempArchive = path.join(stage, 'extension.zip');
    // ZIP uses DOS local time. A constant local timestamp and sorted entries
    // keep identical sources byte-for-byte reproducible across machines.
    writeFileSync(tempArchive, zipSync(entries, { mtime: new Date(1980, 0, 1), level: 6 }));
    renameSync(tempArchive, archive);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  return archive;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const built = buildSafari();
  console.log(`Built Safari extension v${built.version}: ${built.output}`);
  if (process.argv.includes('--zip')) console.log(`Packaged Safari extension: ${packageSafari(built)}`);
}
