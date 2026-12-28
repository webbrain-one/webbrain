'use strict';

const api = window.bloodView;
const { locale, dir, strings } = api.i18n;
const $ = id => document.getElementById(id);
const page = $('page');
const address = $('address');
const canvas = page.getContext('2d', { alpha: false });
document.documentElement.lang = locale;
document.documentElement.dir = dir;
for (const el of document.querySelectorAll('[data-label]')) el.textContent = strings[el.dataset.label];
for (const el of document.querySelectorAll('[data-tip]')) {
  el.title = strings[el.dataset.tip];
  el.setAttribute('aria-label', el.title);
}
address.placeholder = strings['ui.addressPlaceholder'];
const size = () => ({ width: page.clientWidth, height: page.clientHeight });
const send = (command, data) => api.request(command, data).catch(() => false);
const focusAddress = () => { address.focus(); address.select(); };
let state = {}, initial = '', snapshot = false, reader = false, serial = 0;
let version = 0, generation = 0, origin = '';
const locationText = () => state.pending || state.url || initial;

function update(next) {
  state = next;
  if (document.activeElement !== address) address.value = locationText();
  const toggle = $('session-mode');
  const canSwitch = origin && state.url && new URL(state.url).origin === origin && !state.pending;
  toggle.disabled = !canSwitch;
  toggle.setAttribute('aria-pressed', String(!!state.shared));
  $('session-label').textContent = state.shared ? 'Chromium' : strings['blood.guest'];
  toggle.title = state.shared ? strings['blood.switchGuest']
    : canSwitch ? strings['blood.session'] : strings['blood.direct'];
  toggle.setAttribute('aria-label', $('session-label').textContent + ' · ' + toggle.title);
  $('back').disabled = !state.back;
  $('forward').disabled = !state.forward;
  $('reload').hidden = !!state.loading;
  $('stop').hidden = !state.loading;
  $('empty').hidden = !!state.url && !state.error;
  $('message').textContent = state.error ? strings['blood.failed'] : state.loading ? '…'
    : initial ? strings['blood.continue'] : strings['ui.addressPlaceholder'];
  document.title = (state.title ? state.title + ' · ' : '') + 'Blood Browser';
  document.querySelector('header').classList.toggle('loading', !!state.loading && !snapshot);
}

async function go() {
  const value = address.value.trim();
  if (!value) return focusAddress();
  const ticket = ++version;
  page.focus();
  update({ ...state, pending: value, loading: true, error: false });
  if (!await send('go', { value, size: size() }) && version === ticket) {
    update({ ...state, loading: false, error: true });
  }
}

function action(command) {
  if (command === 'location') {
    if (snapshot) mode(false);
    return focusAddress();
  }
  if (snapshot) {
    if (command === 'reload') readSnapshot();
    if (command === 'back') mode(false);
    return;
  }
  if (command === 'reload' && (!state.url || state.error)) return go();
  page.focus();
  send(command);
}

for (const name of ['back', 'forward', 'stop', 'reload']) $(name).onclick = () => action(name);
$('go').onclick = go;
$('session-mode').onclick = async () => {
  const ticket = ++version;
  page.focus();
  $('session-mode').disabled = true;
  if (!await send('switch', { size: size() }) && ticket === version) {
    update({ ...state, loading: false, error: true });
  }
};
address.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (e.key === 'Enter') go();
  if (e.key === 'Escape') { address.value = locationText(); page.focus(); }
});

let resizeTimer;
new ResizeObserver(() => {
  clearTimeout(resizeTimer);
  if (!snapshot) resizeTimer = setTimeout(() => { if (!snapshot) send('resize', size()); }, 70);
}).observe($('live'));

// Blood continuously paints its own viewport. Acknowledge a frame only
// after decoding so slow drawing cannot build an unbounded frame queue.
async function paint(bytes) {
  const token = generation;
  try {
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    if (token !== generation) return bitmap.close();
    if (page.width !== bitmap.width) page.width = bitmap.width;
    if (page.height !== bitmap.height) page.height = bitmap.height;
    canvas.drawImage(bitmap, 0, 0);
    bitmap.close();
  } finally {
    if (token === generation) send('painted');
  }
}

api.onUpdate((type, data) => {
  if (type === 'frame') paint(data).catch(() => update({ ...state, error: true }));
  if (type === 'reset') {
    generation++;
    canvas.clearRect(0, 0, page.width, page.height);
    $('link').hidden = true;
    update(data);
  }
  if (type === 'state') update(data);
  if (type === 'closed' || type === 'failed') {
    update({ pending: locationText(), error: true });
  }
  if (type === 'hover') {
    page.style.cursor = data.cursor;
    $('link').textContent = data.href;
    $('link').hidden = !data.href || !page.matches(':hover');
  }
  if (type === 'shortcut') action(data);
  if (type === 'detached') {
    $('modes').hidden = true;
    if (snapshot) mode(false);
  }
});

function modifiers(e) {
  return Number(e.altKey) | (e.ctrlKey << 1) | (e.metaKey << 2) | (e.shiftKey << 3);
}
function pointer(e, type) {
  const rect = page.getBoundingClientRect();
  const fraction = n => Math.max(0, Math.min(1, n));
  return { type, x: fraction((e.clientX - rect.left) / rect.width), y: fraction((e.clientY - rect.top) / rect.height),
    buttons: e.buttons, detail: e.detail, modifiers: modifiers(e) };
}
let move, wheel, pressing = false;
function flush() {
  if (move) send('input', move);
  if (wheel) send('input', wheel);
  move = wheel = null;
}
page.onmousemove = e => {
  if (!move) requestAnimationFrame(flush);
  move = pointer(e, 'mouseMoved');
};
page.onmouseleave = () => { $('link').hidden = true; };
page.onmousedown = e => {
  if (e.button === 3 || e.button === 4) return action(e.button === 3 ? 'back' : 'forward');
  if (e.button !== 0) return;
  e.preventDefault();
  page.focus();
  flush();
  pressing = true;
  send('input', pointer(e, 'mousePressed'));
};
window.addEventListener('mouseup', e => {
  if (!pressing || e.button !== 0) return;
  pressing = false;
  flush();
  send('input', pointer(e, 'mouseReleased'));
});
page.addEventListener('wheel', e => {
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? page.clientHeight : 1;
  if (!wheel) {
    wheel = { ...pointer(e, 'mouseWheel'), deltaX: 0, deltaY: 0 };
    requestAnimationFrame(flush);
  }
  wheel.deltaX += e.deltaX * unit;
  wheel.deltaY += e.deltaY * unit;
}, { passive: false });

function key(e) {
  if (e.isComposing) return;
  if (e.key === 'Escape' && state.loading) return action('stop');
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'v') return;
  e.preventDefault();
  send('input', { type: e.type === 'keydown' ? 'keyDown' : 'keyUp', modifiers: modifiers(e),
    key: e.key, code: e.code, keyCode: e.keyCode, repeat: e.repeat });
}
page.onkeydown = page.onkeyup = key;
page.addEventListener('paste', e => {
  e.preventDefault();
  send('input', { type: 'insert', text: e.clipboardData.getData('text/plain') });
});
page.addEventListener('compositionend', e => send('input', { type: 'insert', text: e.data }));

function display(asText) {
  reader = asText;
  $('reader').setAttribute('aria-pressed', String(reader));
  $('visual').setAttribute('aria-pressed', String(!reader));
  $('text').hidden = !reader || $('reader').disabled;
  $('image').hidden = reader || $('visual').disabled;
  document.querySelector('main').scrollTop = 0;
}
function clearSnapshot() {
  $('text').textContent = '';
  $('image').removeAttribute('src');
  $('title').textContent = $('site').textContent;
}
async function readSnapshot() {
  const ticket = ++serial;
  clearSnapshot();
  $('status').hidden = false;
  $('status').textContent = '…';
  $('visual').disabled = $('reader').disabled = true;
  display(reader);
  const result = await send('snapshot');
  if (ticket !== serial) return;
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

function mode(showSnapshot) {
  if (showSnapshot === snapshot) return;
  snapshot = showSnapshot;
  $('nav').hidden = $('live').hidden = snapshot;
  $('snapshot').hidden = $('site').hidden = !snapshot;
  $('browse').setAttribute('aria-pressed', String(!snapshot));
  $('tab').setAttribute('aria-pressed', String(snapshot));
  update(state);
  if (snapshot) return readSnapshot();
  serial++;
  send('cancel');
  clearSnapshot();
  page.focus();
}

$('image').onerror = () => { $('visual').disabled = true; display(true); };
$('visual').onclick = () => display(false);
$('reader').onclick = () => display(true);
$('tab').onclick = () => mode(true);
$('browse').onclick = () => mode(false);
document.addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (snapshot && e.key === 'Escape') mode(false);
  const shortcut = (e.metaKey || e.ctrlKey)
    ? ({ l: 'location', r: 'reload', '[': 'back', ']': 'forward' })[e.key.toLowerCase()]
    : e.altKey ? ({ ArrowLeft: 'back', ArrowRight: 'forward' })[e.key] : null;
  if (!shortcut) return;
  e.preventDefault();
  e.stopPropagation();
  action(shortcut);
}, true);
send('info').then(info => {
  if (!info) return window.close();
  initial = info.url;
  origin = initial ? new URL(initial).origin : '';
  $('site').textContent = origin;
  $('modes').hidden = !info.snapshot;
  update({ shared: info.shared });
  if (info.automatic) go();
  else focusAddress();
});
