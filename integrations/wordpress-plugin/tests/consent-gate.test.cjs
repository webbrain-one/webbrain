// Isolated regression: node --test integrations/wordpress-plugin/tests/consent-gate.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(process.env.MURSHID_AI_TEST_PLUGIN_DIR || join(__dirname, '../murshid-ai'), 'assets/js/consent-gate.js'), 'utf8');
const url = 'https://sites.webbrain.one/embed.js';
function fixture({ type, fallback, allowed, saved = {}, siteId = 'site_test', category = 'preferences', wpError = false } = {}) {
  const requests = [], nodes = [], events = {};
  const state = { allowed };
  const node = tag => ({
    tag, children: [], attrs: {}, events: {}, hidden: false,
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k] ?? null; },
    addEventListener(k, cb) { this.events[k] = cb; },
    appendChild(n) { n.parentNode = this; this.children.push(n); if (n.tag === 'script') requests.push(n.src); },
    removeChild(n) { this.children = this.children.filter(x => n !== x); },
  });
  const body = node('body');
  const document = {
    body, readyState: 'complete', querySelectorAll: () => [],
    createElement(tag) { const n = node(tag); nodes.push(n); return n; },
    addEventListener(k, cb) { events[k] = cb; },
  };
  const window = {
    webbrainAiAssistantGate: { embedUrl: url, siteId, category },
    localStorage: { getItem: k => saved[k] ?? null, setItem(k, v) { saved[k] = v; }, removeItem(k) { delete saved[k]; } },
    setInterval() { throw new Error('Unexpected inference polling'); },
  };
  if (type !== undefined) window.wp_consent_type = type;
  if (fallback !== undefined) window.wp_fallback_consent_type = fallback;
  if (allowed !== undefined || wpError) window.wp_has_consent = () => { if (wpError) throw Error('CMP not ready'); return state.allowed; };
  runInNewContext(source, { window, document });
  return {
    requests, saved, state, emit(name, detail) { events[name]?.({ detail }); },
    accept(trusted = true) { nodes.find(n => n.className === 'webbrain-consent-gate-accept').events.click({ isTrusted: trusted }); },
  };
}
test('API absent: only a trusted explicit approval loads the script, once', () => {
  const f = fixture();
  assert.deepEqual(f.requests, []);
  f.accept(false);
  assert.deepEqual(f.requests, []);
  f.accept();
  f.accept();
  assert.deepEqual(f.requests, [url]);
});
test('API alone returns true but cannot unlock the gate', () => {
  const f = fixture({ allowed: true });
  assert.deepEqual(f.requests, []);
  f.emit('wp_listen_for_consent_change', { preferences: 'allow' });
  f.emit('webbrain:consent-granted');
  assert.deepEqual(f.requests, []);
  f.accept();
  assert.deepEqual(f.requests, [url]);
});
test('opt-out defaults are not affirmative permission', () => {
  const f = fixture({ type: 'optout', allowed: true });
  assert.deepEqual(f.requests, []);
  f.emit('wp_listen_for_consent_change', { preferences: 'allow' });
  assert.deepEqual(f.requests, []);
});
test('opt-in false or another category event cannot unlock', () => {
  const f = fixture({ type: 'optin', allowed: false });
  assert.deepEqual(f.requests, []);
  f.emit('wp_listen_for_consent_change', { preferences: 'allow' });
  assert.deepEqual(f.requests, []);
  f.state.allowed = true;
  f.emit('wp_listen_for_consent_change', { marketing: 'allow' });
  assert.deepEqual(f.requests, []);
  f.emit('wp_listen_for_consent_change', { preferences: 'allow' });
  assert.deepEqual(f.requests, [url]);
});
test('explicit opt-in allows loading, including documented fallback type', () => {
  assert.deepEqual(fixture({ type: 'optin', allowed: true }).requests, [url]);
  assert.deepEqual(fixture({ fallback: 'optin', allowed: true }).requests, [url]);
  assert.deepEqual(fixture({ type: 'optout', fallback: 'optin', allowed: true }).requests, []);
});
test('throwing CMP fails closed', () => {
  assert.deepEqual(fixture({ type: 'optin', wpError: true }).requests, []);
});
test('local grant is site/category scoped and legacy grant is ignored', () => {
  const saved = { webbrain_ai_assistant_consent: 'granted' };
  const f = fixture({ saved });
  assert.deepEqual(f.requests, []);
  f.accept();
  assert.deepEqual(fixture({ saved }).requests, [url]);
  assert.deepEqual(fixture({ saved, siteId: 'site_other' }).requests, []);
  assert.deepEqual(fixture({ saved, category: 'marketing' }).requests, []);
});
test('CMP false prevents local grant reuse; withdrawal clears remembered consent', () => {
  const saved = {};
  fixture({ saved }).accept();
  assert.deepEqual(fixture({ saved, type: 'optin', allowed: false }).requests, []);
  const f = fixture({ saved, type: 'optin', allowed: true });
  assert.deepEqual(f.requests, [url]);
  f.emit('wp_listen_for_consent_change', { preferences: 'deny' });
  assert.deepEqual(fixture({ saved }).requests, []);
});
