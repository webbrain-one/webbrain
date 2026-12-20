// Build once for both slices of a universal Murshid package. The bundled
// Companion updates with Murshid. Never let its updater edit a signed parent.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.resolve(root, '../webbrain-systray');
const name = 'WebBrain Companion';

export function buildMacCompanion(tmp) {
  const app = path.join(tmp, 'macos', name + '.app');
  const ready = path.join(tmp, 'mac-signed');
  if (fs.existsSync(ready)) return app;
  const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Expected a numeric Murshid version');
  const slices = ['amd64', 'arm64'].map(arch => {
    const out = path.join(tmp, 'companion-' + arch);
    execFileSync('go', ['build', '-trimpath', '-ldflags', '-s -w -X main.version=murshid-' + version, '-o', out, '.'], {
      cwd: source, stdio: 'inherit', env: { ...process.env, GOOS: 'darwin', GOARCH: arch, CGO_ENABLED: '0' },
    });
    return out;
  });
  const contents = path.join(app, 'Contents');
  const binary = path.join(contents, 'MacOS', name);
  fs.mkdirSync(path.dirname(binary), { recursive: true });
  fs.mkdirSync(path.join(contents, 'Resources'));
  execFileSync('lipo', ['-create', ...slices, '-output', binary]);
  fs.chmodSync(binary, 0o755);
  const template = fs.readFileSync(path.join(source, 'packaging/macos/Info.plist'), 'utf8');
  fs.writeFileSync(path.join(contents, 'Info.plist'), template.replaceAll('__VERSION__', version));
  fs.writeFileSync(path.join(contents, 'PkgInfo'), 'APPL????');
  fs.copyFileSync(path.join(source, 'assets/icons/app.icns'), path.join(contents, 'Resources/app.icns'));
  // electron-builder re-signs the embedded bundle when signing the parent.
  execFileSync('codesign', ['--force', '--sign', '-', '--entitlements',
    path.join(root, 'packaging/entitlements.mac.plist'), app], { stdio: 'inherit' });
  fs.writeFileSync(ready, '');
  return app;
}
