'use strict';

const api = window.bloodView;
const { locale, dir, strings } = api.i18n;
const $ = id => document.getElementById(id);
document.documentElement.lang = locale;
document.documentElement.dir = dir;
for (const el of document.querySelectorAll('[data-label]')) el.textContent = strings[el.dataset.label];
for (const el of document.querySelectorAll('[data-tip]')) {
  el.title = strings[el.dataset.tip];
  el.setAttribute('aria-label', el.title);
}

let source = 'tab';
let reader = false;
let serial = 0;
function display(asText) {
  reader = asText;
  $('reader').setAttribute('aria-pressed', String(reader));
  $('visual').setAttribute('aria-pressed', String(!reader));
  $('text').hidden = !reader || $('reader').disabled;
  $('image').hidden = reader || $('visual').disabled;
  document.querySelector('main').scrollTop = 0;
}

async function read(mode) {
  const ticket = ++serial;
  source = mode;
  $('tab').setAttribute('aria-pressed', String(mode === 'tab'));
  $('guest').setAttribute('aria-pressed', String(mode === 'guest'));
  $('detail').textContent = strings[mode === 'tab' ? 'blood.local' : 'blood.direct'];
  $('status').hidden = false;
  $('status').textContent = '…';
  $('status').classList.add('loading');
  $('title').textContent = $('site').textContent;
  $('reload').disabled = true;
  $('visual').disabled = $('reader').disabled = true;
  $('text').textContent = '';
  $('image').removeAttribute('src');
  display(reader);
  const result = await api.read(mode).catch(() => null);
  if (ticket !== serial) return;
  $('reload').disabled = false;
  $('status').classList.remove('loading');
  if (!result?.image && !result?.text) {
    $('status').textContent = strings[result?.cancelled ? 'blood.cancelled' : 'page.settings.bloodFailed'];
    return;
  }
  $('status').hidden = true;
  $('title').textContent = result.title || $('site').textContent;
  $('visual').disabled = !result.image;
  $('reader').disabled = !result.text;
  if (result.image) {
    $('image').src = 'data:image/png;base64,' + result.image;
    $('image').alt = $('title').textContent;
  }
  $('text').textContent = result.text || '';
  display(!result.image || (reader && Boolean(result.text)));
}

$('image').addEventListener('error', () => {
  if (!$('image').hasAttribute('src')) return;
  $('visual').disabled = true;
  display(true);
});
$('visual').onclick = () => display(false);
$('reader').onclick = () => display(true);
$('reload').onclick = () => read(source);
$('tab').onclick = () => { if (source !== 'tab') read('tab'); };
$('guest').onclick = () => { if (source !== 'guest') read('guest'); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') window.close(); });
api.read('info').then(info => {
  if (!info) return window.close();
  $('site').textContent = info.site;
  $('guest').hidden = !info.guest;
  read('tab');
});
