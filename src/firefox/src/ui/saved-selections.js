// Page selections and metadata are untrusted. This path formats plain text for
// the clipboard or local storage only. It never calls a model or fetches a URL.
const KEY = 'wbSavedSelections';
const MESSAGE = 'WB_SELECTION_LOCAL';
const MAX_ROWS = 100;
const MAX_TEXT = 8000;
const api = () => globalThis.browser || globalThis.chrome;

export function isSelectionChange(changes) {
  return Object.hasOwn(changes || {}, KEY);
}

// Use the sender's URL, never a page-supplied canonical URL. Drop fragments,
// query secrets, private hosts and common bearer-link paths. Preserve a few
// public identifiers without which the resulting link would be meaningless.
export function selectionSourceUrl(value, page) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    if (!/^https?:$/.test(url.protocol) || !host.includes('.') || /^[\d.]+$/.test(host)
        || /(?:^|\.)(?:localhost|local|localdomain|internal|intranet|lan|home|corp|private|test|invalid|example|onion|arpa)$/.test(host)
        || !/\.(?:[a-z]{2,63}|xn--[a-z\d-]+)$/.test(host)) return '';
    const path = decodeURIComponent(url.pathname);
    if (url.pathname.length > 1500 || /(?:^|\/)(?:auth|oauth2?|invite|login|reset[-_]?password|token|session|private|magic[-_]?link|share)(?:\/|$)|[?@#\\]|(?:token|key|password|sessionid)=/i.test(path)
        || /(?:^|\/)(?:[a-zA-Z0-9_]{32,}|[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12})(?:\/|\.|$)/i.test(path)
        || /^(?:docs|drive)\.google\.com$/.test(host) && /\/(?:d|folders)\//.test(path)) return '';
    const idKey = /^(?:www\.)?youtube\.com$/.test(host) && path === '/watch' ? 'v'
      : host === 'openreview.net' && path === '/forum' ? 'id'
      : host === 'ieeexplore.ieee.org' ? 'arnumber' : '';
    const id = idKey && url.searchParams.get(idKey);
    url.username = url.password = url.search = url.hash = '';
    if (id && /^[\w-]{1,32}$/.test(id)) url.searchParams.set(idKey, id);
    if (Number.isSafeInteger(page) && page > 0) url.hash = 'page=' + page;
    return url.href;
  } catch { return ''; }
}

function field(value) {
  if (typeof value !== 'string') return '';
  return value.slice(0, 512).replace(/\b(?:\w+-extension|https?|file):\/\/\S+/gi, '')
    .replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]|\s+/g, ' ').trim();
}

function storedRow(row) {
  if (!row || typeof row.id !== 'string' || !/^[a-f0-9-]{36}$/i.test(row.id)
      || typeof row.text !== 'string' || !row.text.trim() || row.text.length > MAX_TEXT) return null;
  const page = Number.isSafeInteger(row.page) && row.page > 0 ? row.page : undefined;
  return {
    id: row.id, text: row.text, title: field(row.title),
    url: selectionSourceUrl(row.url, page), ...(page ? { page } : {}),
    savedAt: Number.isFinite(row.savedAt) ? row.savedAt : 0,
  };
}

export async function loadSelections() {
  const rows = (await api().storage.local.get(KEY))[KEY];
  return Array.isArray(rows) ? rows.slice(0, MAX_ROWS).map(storedRow).filter(Boolean) : [];
}

async function changeList(action, id) {
  const response = await api().runtime.sendMessage({ type: MESSAGE, action, id });
  if (!response?.ok) throw new Error('Could not update saved selections.');
}

export async function removeSelection(id) { await changeList('remove', id); }
export async function clearSelections() { await changeList('clear'); }

function authorNames(name) {
  const comma = name.indexOf(',');
  const split = comma < 0 ? name.lastIndexOf(' ') : comma;
  if (split <= 0 || split === name.length - 1) return { apa: name, mla: name, full: name };
  const surname = comma < 0 ? name.slice(split + 1) : name.slice(0, split);
  const given = (comma < 0 ? name.slice(0, split) : name.slice(split + 1)).trim();
  const initials = given.split(/\s+/).map(part => Array.from(part)[0] + '.').join(' ');
  return { apa: surname + ', ' + initials, mla: surname + ', ' + given, full: given + ' ' + surname };
}

// Bibliography entries come only from document metadata, never inferred from a URL.
function citation(style, source, meta) {
  const authors = Array.isArray(meta.authors) ? meta.authors.slice(0, 20).map(field).filter(Boolean) : [];
  const year = field(meta.date).match(/\b(?:1\d{3}|20\d{2})\b/)?.[0];
  const journal = field(meta.journal);
  const volume = field(meta.volume);
  const issue = field(meta.issue);
  const pages = [...new Set([field(meta.firstPage), field(meta.lastPage)].filter(Boolean))];
  const doi = /^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(meta.doi || '') ? meta.doi : '';
  const link = doi ? 'https://doi.org/' + doi : source.url;
  const title = source.title;
  if (!title || !authors.length || !year) return '';
  if (style === 'bibtex') {
    const key = authors[0].split(',')[0].split(' ').at(-1).replace(/[^a-z0-9]/gi, '') || 'source';
    const fields = { title, author: authors.join(' and '), year, journal, volume, number: issue, pages: pages.join('--'), doi, url: source.url };
    const rows = Object.entries(fields).filter(([, value]) => value).map(([name, value]) => {
      // Remove TeX control sequences and grouping characters in the same
      // pass that quotes punctuation. Page data cannot supply an escape.
      const safe = value.replace(/[\\{}%&#_$]/g, char => '\\{}'.includes(char) ? '' : '\\' + char);
      return '  ' + name + ' = {' + safe + '}';
    });
    return '@' + (journal ? 'article' : 'misc') + '{' + key + year + ',\n' + rows.join(',\n') + '\n}';
  }
  const names = authors.map(authorNames);
  const publication = journal || field(meta.site);
  const heading = /[.?!]$/.test(title) ? title : title + '.';
  if (style === 'apa') {
    const by = names.map(({ apa }, index) => index && index === names.length - 1 ? '& ' + apa : apa).join(', ');
    const details = [publication, volume + (issue && '(' + issue + ')'), pages.join('–')].filter(Boolean).join(', ');
    return [by.endsWith('.') ? by : by + '.', '(' + year + ').', heading, details && details + '.', link].filter(Boolean).join(' ');
  }
  const by = names[0].mla + (names.length > 2 ? ', et al' : names.length > 1 ? ', and ' + names[1].full : '');
  const details = [publication, volume && 'vol. ' + volume, issue && 'no. ' + issue, year,
    pages.length && (pages.length === 1 ? 'p. ' : 'pp. ') + pages.join('–'), link];
  return by + '. “' + heading + '” ' + details.filter(Boolean).join(', ') + '.';
}

function markdownText(value) {
  return value.replace(/[\\`*_[\]<>#!|~]/g, '\\$&');
}

export function formatSelection(action, source, meta = {}) {
  if (['apa', 'mla', 'bibtex'].includes(action)) return citation(action, source, meta);
  const { text, url, title, page } = source;
  const label = [title, page && 'p. ' + page].filter(Boolean).join(', ');
  if (action === 'markdown') {
    const quote = text.split(/\r\n?|\n/).map(line => '> ' + markdownText(line)).join('\n');
    const link = url ? '[' + markdownText(label || url) + '](<' + url + '>)' : markdownText(label);
    return [quote, link].filter(Boolean).join('\n\n');
  }
  return [text, [label, url].filter(Boolean).join('\n')].filter(Boolean).join('\n\n');
}

async function localAction(msg, sender) {
  const { runtime, storage, tabs } = api();
  const from = String(sender?.url || '').split(/[?#]/)[0];
  if (sender?.id !== runtime.id) return { ok: false };
  if (msg.action === 'remove' || msg.action === 'clear') {
    if (from !== runtime.getURL('src/ui/sidepanel.html')) return { ok: false };
    if (msg.action === 'clear') await storage.local.remove(KEY);
    else await storage.local.set({ [KEY]: (await loadSelections()).filter(row => row.id !== msg.id) });
    return { ok: true };
  }
  const pdf = from === runtime.getURL('src/ui/pdf-handler.html');
  let tab = sender.tab;
  if (pdf) {
    const params = new URL(sender.url).searchParams;
    if (!Number.isInteger(msg.tabId) || msg.tabId < 0 || (params.has('tabId') && Number(params.get('tabId')) !== msg.tabId)
        || (tab && tab.id !== msg.tabId)) return { ok: false };
    tab ??= await tabs.get(msg.tabId);
  } else if (!tab || sender.frameId !== 0 || !/^(?:https?|file):/.test(from)) return { ok: false };

  const page = pdf && Number.isSafeInteger(msg.page) && msg.page > 0 ? msg.page : undefined;
  const url = selectionSourceUrl(pdf ? msg.originalUrl : sender.url, page);
  const title = pdf ? (url && field(decodeURIComponent(new URL(url).pathname.split('/').at(-1)))) || 'PDF' : field(msg.meta?.title);
  const text = typeof msg.text === 'string' ? msg.text.trim() : '';
  if (!text) return { ok: false };
  const source = { text, title, url, ...(page ? { page } : {}) };
  if (msg.action !== 'save') {
    if (!['copy', 'markdown', 'apa', 'mla', 'bibtex'].includes(msg.action)) return { ok: false };
    const value = formatSelection(msg.action, source, msg.meta);
    return { ok: !!value, value };
  }
  if (tab.incognito !== false || msg.incognito) return { ok: false, reason: 'private' };
  if (text.length > MAX_TEXT) return { ok: false, reason: 'long' };
  const rows = await loadSelections();
  const existing = rows.find(row => row.text === text && row.url === url && (url || row.title === title) && row.page === page);
  if (!existing && rows.length >= MAX_ROWS) return { ok: false, reason: 'full' };
  const row = { ...source, id: existing?.id || crypto.randomUUID(), savedAt: Date.now() };
  await storage.local.set({ [KEY]: [row, ...rows.filter(item => item !== existing)] });
  return { ok: true };
}

// Serialize list changes in the background so simultaneous saves from two tabs
// and deletes from the panel cannot each overwrite the other's snapshot.
export function registerSelectionSaving() {
  let pending = Promise.resolve();
  api().runtime.onMessage.addListener((msg, sender, respond) => {
    if (msg?.type !== MESSAGE) return;
    const task = () => localAction(msg, sender);
    const write = ['save', 'remove', 'clear'].includes(msg.action);
    const result = write ? pending.then(task) : task();
    if (write) pending = result.catch(() => {});
    result.then(respond, () => respond({ ok: false }));
    return true;
  });
}
