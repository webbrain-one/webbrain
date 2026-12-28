import { getLocale } from './i18n.js';
import { collectSites, siteFlow, encodeSites, decodeSites, MAX_BYTES } from './murshid-sites.js';
import { copy } from './locales/murshid-copy.mjs';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const receiving = params.has('receive');
const requested = params.get('receive') || getLocale();
const locale = Object.hasOwn(copy, requested) ? requested : 'en';
const text = copy[locale];
const number = new Intl.NumberFormat(locale);
document.documentElement.lang = locale;
document.documentElement.dir = ['fa', 'ar', 'he'].includes(locale) ? 'rtl' : 'ltr';
document.title = $('title').textContent = receiving ? text.receive : text.send;
$('intro').textContent = receiving ? text.start : text.pick;
$('privacy').textContent = text.privacy;
$('select-label').textContent = text.all;
$('drop-label').textContent = text.drop;
$('choose').textContent = text.choose;
$('drag-label').textContent = text.drag;
$('save').textContent = text.save;
$('drag').hidden = $('save').hidden = receiving;
$('drop').hidden = $('open').hidden = !receiving;

const rows = new Map();
const selected = () => [...rows].filter(([, box]) => box.checked && !box.disabled).map(([site]) => site);
const batchSize = 10;
let opening = false;
let reading = false;

function status(message = '') {
  $('status').textContent = message;
  $('status').hidden = !message;
}

function update() {
  const count = selected().length;
  const total = [...rows.values()].filter(box => !box.disabled).length;
  $('all').checked = count > 0 && count === total;
  $('all').indeterminate = count > 0 && count < total;
  $('all').disabled = !total;
  $('count').textContent = number.format(count) + ' / ' + number.format(total);
  $('open').textContent = text.open + ' (' + number.format(Math.min(batchSize, count)) + ')';
  $('open').disabled = $('save').disabled = opening || !count;
  $('drag').draggable = count > 0;
  $('drag').setAttribute('aria-disabled', String(!count));
}

// Open a site's own approval screen beside the original Chrome tab. Never
// supply a code or submit an authorization on behalf of the user.
async function showApproval(site) {
  const tab = await chrome.tabs.get(site.tabId);
  const current = tab && collectSites([tab])[0];
  const url = siteFlow(site).approval;
  if (!url || current?.origin !== site.origin || siteFlow(current).approval !== url) throw Error('Tab changed');
  await chrome.tabs.create({ url, windowId: tab.windowId, index: tab.index + 1 });
  await chrome.windows.update(tab.windowId, { focused: true });
}

function review(sites) {
  rows.clear();
  $('sites').replaceChildren();
  $('review').hidden = !sites.length;
  if (!sites.length) return status(text.empty);
  status();
  for (const site of sites) {
    const flow = siteFlow(site);
    const li = document.createElement('li');
    const label = document.createElement('label');
    const host = document.createElement('bdi');
    host.dir = 'ltr';
    host.textContent = new URL(site.origin).host;
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = receiving;
    box.onchange = update;
    rows.set(site, box);
    label.append(box, host);
    li.append(label);
    if (flow.help) {
      if (!receiving && flow.approval) {
        const button = document.createElement('button');
        button.textContent = text.switchTab;
        button.onclick = () => showApproval(site).catch(() => status(text.missing));
        li.append(button);
      }
      const note = document.createElement('small');
      const title = document.createElement('strong');
      title.textContent = flow.label;
      note.append(title, ' — ', text[flow.help]);
      li.append(note);
    }
    $('sites').append(li);
  }
  update();
}

$('all').onchange = () => {
  for (const box of rows.values()) if (!box.disabled) box.checked = $('all').checked;
  update();
};

function offer(event) {
  try {
    const data = encodeSites(selected());
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copy';
      event.dataTransfer.setData('text/plain', data);
    } else {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      link.download = 'webbrain-murshid.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }
    status();
  } catch {
    event.preventDefault();
    status(text.limit);
  }
}

// No auto-open, even on a valid drop. A forged file or a drag from the web
// must go through the exact same canonical-origin preview and explicit click.
async function receive(file, data) {
  if (opening || reading) return;
  reading = true;
  try {
    if (file && file.size > MAX_BYTES) throw Error('Too large');
    review(decodeSites(file ? await file.text() : data));
    $('drop').hidden = true;
    $('intro').textContent = text.review;
    $('all').focus();
  } catch { status(text.invalid); }
  finally { reading = false; }
}

async function openSites() {
  if (opening) return;
  const next = selected().slice(0, batchSize);
  opening = true;
  $('review').inert = true;
  try {
    const here = await chrome.tabs.getCurrent();
    if (!here || here.incognito || here.windowId < 0 || here.url !== location.href) throw Error('Inactive');
    for (const site of next) {
      const tab = await chrome.tabs.create({ url: siteFlow(site).url, windowId: here.windowId, active: next.length === 1 });
      if (!tab?.id) throw Error('Unavailable');
      const box = rows.get(site);
      box.checked = false;
      box.disabled = true;
    }
    status(text.opened);
  } catch { status(text.error); }
  finally {
    opening = false;
    $('review').inert = false;
    update();
  }
}

if (receiving) {
  $('another').hidden = false;
  $('another').textContent = text.choose;
  $('another').onclick = () => {
    review([]);
    status();
    $('drop').hidden = false;
    $('intro').textContent = text.start;
    $('choose').focus();
  };
  $('choose').onclick = () => $('file').click();
  $('file').onchange = () => {
    if ($('file').files.length === 1) receive($('file').files[0]);
    $('file').value = '';
  };
  document.ondragover = event => event.preventDefault();
  $('drop').ondragover = () => $('drop').classList.add('over');
  $('drop').ondragleave = () => $('drop').classList.remove('over');
  document.ondrop = event => {
    event.preventDefault();
    $('drop').classList.remove('over');
    if ($('drop').hidden || !$('drop').contains(event.target)) return;
    const data = event.dataTransfer;
    if (data.files.length > 1) return status(text.invalid);
    receive(data.files[0], data.getData('text/plain'));
  };
  $('open').onclick = openSites;
} else {
  $('drag').ondragstart = offer;
  $('save').onclick = offer;
  try {
    const tabs = await chrome.tabs.query({ windowType: 'normal', url: 'https://*/*' });
    review(collectSites(tabs));
  } catch { status(text.error); }
}
document.querySelector('main').hidden = false;
