import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { LANGUAGES } from '../src/chrome/src/ui/i18n.js';

test('Chrome store descriptions cover every WebBrain UI language', () => {
  const root = new URL('../src/chrome/', import.meta.url);
  const readJSON = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
  const manifest = readJSON('manifest.json');
  assert.equal(manifest.default_locale, 'en');
  assert.equal(manifest.description, '__MSG_extDescription__');

  const chromeCodes = { tl: 'fil', pt: 'pt_BR', zh: 'zh_CN' };
  const expected = LANGUAGES.map(({ code }) => chromeCodes[code] ?? code);
  assert.deepEqual(readdirSync(new URL('_locales/', root)).sort(), expected.sort());
  const descriptions = new Set();
  for (const code of expected) {
    const { message } = readJSON(`_locales/${code}/messages.json`).extDescription;
    assert.ok(message.trim() && message.length <= 132, code);
    assert.ok(!descriptions.has(message), `Duplicate description for ${code}`);
    descriptions.add(message);
  }
});
