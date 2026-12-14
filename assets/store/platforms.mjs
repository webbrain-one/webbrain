import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const read = file => readFileSync(root + file, 'utf8').trim();
const nativeKeys = ['setup.title', 'setup.enabled', 'setup.instructions', 'setup.open', 'setup.error', 'setup.actions'];

// These lists describe dashboard availability, not the languages supported by the app.
// See README.md for the production lists. Do not substitute a different language.
const amoLocales = new Set('de en-US es-ES fa fr he ja ko nl pl pt-BR ru tr uk vi zh-CN'.split(' '));
const appleLocales = {
  en: 'en-US', ar: 'ar-SA', bn: 'bn', de: 'de-DE', es: 'es-ES', fr: 'fr-FR',
  he: 'he', hi: 'hi', id: 'id', ja: 'ja', ko: 'ko', ms: 'ms', nl: 'nl-NL',
  pl: 'pl', pt_BR: 'pt-BR', ru: 'ru', th: 'th', tr: 'tr', uk: 'uk', vi: 'vi', zh_CN: 'zh-Hans',
};

function firefoxCopy(text, capture) {
  // Chrome and Firefox share the feature list except for full-page capture.
  const lines = text.replaceAll('Chrome', 'Firefox').split('\n');
  const bullets = lines.flatMap((line, i) => line.startsWith('• ') ? [i] : []);
  assert.equal(bullets.length, 9);
  assert.equal(bullets[5], 12, 'Review screenshot bullet position');
  lines[bullets[5]] = '• ' + capture;
  return lines.join('\n');
}

export async function buildPlatforms(rows) {
  const blocks = read('platform-copy.txt').split(/\r?\n\s*\r?\n/).map(block => block.split(/\r?\n/));
  const copy = new Map(blocks.map(([key, ...fields]) => [key, fields]));
  assert.equal(blocks.length, rows.length);
  const catalog = { sourceLanguage: 'en', strings: {}, version: '1.0' };
  for (const key of nativeKeys) catalog.strings[key] = { extractionState: 'manual', localizations: {} };
  const listings = {};
  for (const [code, , , text] of rows) {
    const fields = copy.get(code);
    assert.equal(fields?.length, 11, code);
    assert(fields.every(field => field.trim()), code);
    const native = ({ zh_CN: 'zh-Hans', pt_BR: 'pt-BR' })[code] || code;
    const ui = ({ zh_CN: 'zh', pt_BR: 'pt', fil: 'tl' })[code] || code;
    const { default: dict } = await import(`../../src/firefox/src/ui/locales/${ui}.js`);
    const actions = dict['safari.capabilities'];
    assert(actions?.includes('WebBrain') && actions.includes('Telegram'), code);
    const host = [...fields.slice(0, 5), actions];
    nativeKeys.forEach((key, index) => {
      catalog.strings[key].localizations[native] = { stringUnit: { state: 'translated', value: host[index] } };
    });

    const [subtitle, keywords, intro, workflows, privacy, capture] = fields.slice(5);
    const amo = ({ en: 'en-US', es: 'es-ES', pt_BR: 'pt-BR', zh_CN: 'zh-CN' })[code] || code;
    const summary = JSON.parse(read(`../../src/chrome/_locales/${code}/messages.json`)).extDescription.message;
    const firefox = code === 'en'
      ? read('../store-listing-firefox.txt').split('\nDESCRIPTION:\n')[1].split('\nEND DESCRIPTION')[0].trim()
      : firefoxCopy(text, capture);
    const safari = [intro, actions, workflows, privacy].join('\n\n');
    const promo = intro.length <= 170 ? intro : intro.split('. ')[0] + '.';
    assert(summary.length <= 250 && firefox.includes('Firefox') && !/Chrome/i.test(firefox), code);
    assert(subtitle.length <= 30 && promo.length <= 170 && safari.length <= 4000, code);
    assert(Buffer.byteLength(keywords) <= 100, code);
    listings[code] = {
      firefox: { locale: amoLocales.has(amo) ? amo : null,
        fields: { Name: 'WebBrain', Summary: summary, Description: firefox } },
      safari: { locale: appleLocales[code] || null,
        fields: { Name: 'WebBrain – AI Browser Agent', Subtitle: subtitle, Keywords: keywords,
          'Promotional text': promo, Description: safari } },
    };
  }
  writeFileSync(root + '../../integrations/safari/Host/Localizable.xcstrings', JSON.stringify(catalog, null, 2) + '\n');
  writeFileSync(root + 'platforms.js', 'const listings = ' + JSON.stringify(listings, null, 2) + ';\n');
  execFileSync('python3', ['-c', `
import json, sys, zipfile
listings = json.load(sys.stdin)
for store in ['firefox', 'safari']:
    with zipfile.ZipFile('WebBrain-' + store + '.zip', 'w') as archive:
        for code, platforms in listings.items():
            entry = platforms[store]
            folder = entry['locale'] or 'reference/' + code
            for field, text in entry['fields'].items():
                archive.writestr(zipfile.ZipInfo(folder + '/' + field + '.txt'), text, compress_type=zipfile.ZIP_DEFLATED)
`], { cwd: root, input: JSON.stringify(listings) });
}
