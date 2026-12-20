import { paperLinkFromQuery } from './paper-links.js';

// Page selections and metadata are untrusted. This path formats plain text for
// the clipboard or local storage only. It never calls a model or fetches a URL.
const KEY = 'wbSavedSelections';
const LINKS_KEY = 'wbSavedLinks';
const LINK_WRITES = new Set(['saveLinks', 'removeLink', 'clearLinks']);
const MESSAGE = 'WB_SELECTION_LOCAL';
const MAX_ROWS = 100;
const MAX_TEXT = 8000;
const api = () => globalThis.browser || globalThis.chrome;

export function isSelectionChange(changes) {
  return Object.hasOwn(changes || {}, KEY) || Object.hasOwn(changes || {}, LINKS_KEY);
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
      : host === 'ieeexplore.ieee.org' ? 'arnumber' : '';
    const id = idKey && url.searchParams.get(idKey);
    const paper = paperLinkFromQuery(url);
    url.username = url.password = url.search = url.hash = '';
    if (id && /^[\w-]{1,32}$/.test(id)) url.searchParams.set(idKey, id);
    if (paper) url.search = new URLSearchParams(paper.params).toString();
    if (Number.isSafeInteger(page) && page > 0) url.hash = 'page=' + page;
    return url.href;
  } catch { return ''; }
}

function field(value) {
  if (typeof value !== 'string') return '';
  return value.slice(0, 512).replace(/\b(?:\w+-extension|https?|file):\/\/\S+/gi, '')
    .replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]|\s+/g, ' ').trim();
}

// Keep only the citation fields that the selection menu already reads. Reapply
// the same bounds on load, including for data from older extension builds.
function citationMeta(raw) {
  const meta = {};
  if (Array.isArray(raw?.authors)) {
    const authors = raw.authors.slice(0, 20).map(name => field(name).slice(0, 128)).filter(Boolean);
    if (authors.length) meta.authors = authors;
  }
  for (const key of ['date', 'journal', 'site', 'volume', 'issue', 'firstPage', 'lastPage']) {
    const value = field(raw?.[key]);
    if (value) meta[key] = value;
  }
  const doi = typeof raw?.doi === 'string' && raw.doi.length <= 256
    ? raw.doi.trim().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i, '') : '';
  if (/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i.test(doi)) meta.doi = doi;
  return meta;
}

function validId(id) {
  return typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id);
}

function storedRow(row) {
  if (!validId(row?.id)
      || typeof row.text !== 'string' || !row.text.trim() || row.text.length > MAX_TEXT) return null;
  const page = Number.isSafeInteger(row.page) && row.page > 0 ? row.page : undefined;
  const meta = citationMeta(row.meta);
  return {
    id: row.id, text: row.text, title: field(row.title),
    ...(Object.keys(meta).length ? { meta } : {}),
    url: selectionSourceUrl(row.url, page), ...(page ? { page } : {}),
    savedAt: Number.isFinite(row.savedAt) ? row.savedAt : 0,
  };
}

export async function loadSelections() {
  const rows = (await api().storage.local.get(KEY))[KEY];
  return Array.isArray(rows) ? rows.slice(0, MAX_ROWS).map(storedRow).filter(Boolean) : [];
}

// Saving a different URL after stripping a query could change the resource or
// turn a private link into a misleading public one. Reject such links outright.
function savedLink(item) {
  if (typeof item?.url !== 'string' || item.url.length > 1800) return null;
  let parsed;
  try { parsed = new URL(item.url); } catch { return null; }
  parsed.hash = '';
  if (selectionSourceUrl(parsed.href) !== parsed.href) return null;
  return { title: field(item.title) || parsed.hostname, url: parsed.href };
}

export async function loadLinks() {
  if (api().extension?.inIncognitoContext) return [];
  const rows = (await api().storage.local.get(LINKS_KEY))[LINKS_KEY];
  if (!Array.isArray(rows)) return [];
  const links = new Map();
  for (const row of rows.slice(0, MAX_ROWS)) {
    if (!validId(row?.id)) continue;
    const link = savedLink(row);
    if (!link || links.has(link.url)) continue;
    links.set(link.url, { ...link, id: row.id, savedAt: Number.isFinite(row.savedAt) ? row.savedAt : 0 });
  }
  return [...links.values()];
}

function linkError(code) {
  return Object.assign(new Error('Could not update saved links: ' + code), { code, reason: code });
}

async function changeLinks(action, fields = {}) {
  const { tabs, runtime, extension } = api();
  if (extension?.inIncognitoContext) throw linkError('private');
  const [tab] = await tabs.query({ active: true, currentWindow: true });
  if (tab?.incognito !== false) throw linkError('private');
  const result = await runtime.sendMessage({ type: MESSAGE, action, tabId: tab.id, ...fields });
  if (!result?.ok) throw linkError(result?.reason || 'storage');
  return result.added;
}

export async function saveLinks(items) {
  return changeLinks('saveLinks', { items: items.map(savedLink).filter(Boolean) });
}
export async function removeLink(id) { await changeLinks('removeLink', { id }); }
export async function clearLinks() { await changeLinks('clearLinks'); }

async function writeLinks(msg, sender) {
  const { tabs, storage } = api();
  // A side panel usually has no sender.tab. Recheck the owning tab in the
  // background so the privacy decision still holds after a queued write.
  if (api().extension?.inIncognitoContext || sender.tab?.incognito || msg.incognito
      || !Number.isInteger(msg.tabId) || msg.tabId < 0
      || (await tabs.get(msg.tabId))?.incognito !== false) return { ok: false, reason: 'private' };
  if (msg.action === 'clearLinks') {
    await storage.local.remove(LINKS_KEY);
    return { ok: true };
  }
  const rows = await loadLinks();
  if (msg.action === 'removeLink') {
    await storage.local.set({ [LINKS_KEY]: rows.filter(row => row.id !== msg.id) });
    return { ok: true };
  }
  if (!Array.isArray(msg.items)) return { ok: false };
  const seen = new Set(rows.map(row => row.url));
  const additions = [];
  for (const item of msg.items) {
    const link = savedLink(item);
    if (!link || seen.has(link.url)) continue;
    if (seen.size >= MAX_ROWS) return { ok: false, reason: 'full' };
    seen.add(link.url);
    additions.push({ ...link, id: crypto.randomUUID(), savedAt: Date.now() });
  }
  if (additions.length) await storage.local.set({ [LINKS_KEY]: [...additions, ...rows] });
  return { ok: true, added: additions.length };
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
  if (split <= 0 || split === name.length - 1) return { surname: name, apa: name, mla: name, full: name };
  const surname = (comma < 0 ? name.slice(split + 1) : name.slice(0, split)).trim();
  const given = (comma < 0 ? name.slice(0, split) : name.slice(split + 1)).trim();
  const initials = given.split(/\s+/).map(part => Array.from(part)[0] + '.').join(' ');
  return { surname, apa: surname + ', ' + initials, mla: surname + ', ' + given, full: given + ' ' + surname };
}

function publicationYear(meta) {
  return meta.date?.match(/\b(?:1\d{3}|20\d{2})\b/)?.[0];
}

// A journal's page range doesn't locate a particular quote. Use only the
// viewer's page for inline references. MLA omits the year.
export function inlineCitation(style, row) {
  if (style !== 'apa' && style !== 'mla') return '';
  const meta = citationMeta(row?.meta);
  const year = publicationYear(meta);
  const names = (meta.authors || []).map(name => authorNames(name).surname);
  if (!names.length || (style === 'apa' && !year)) return '';
  const by = names.length > 2 ? names[0] + ' et al.' : names.join(style === 'apa' ? ' & ' : ' and ');
  const page = Number.isSafeInteger(row.page) && row.page > 0 ? row.page : null;
  if (style === 'apa') return '(' + by + ', ' + year + (page ? ', p. ' + page : '') + ')';
  return '(' + by + (page ? ' ' + page : '') + ')';
}

// Bibliography entries come only from document metadata, never inferred from a URL.
function citation(style, source, meta, bibKeys = new Set()) {
  const { authors = [], journal, volume = '', issue = '', doi } = meta;
  const year = publicationYear(meta);
  const pages = [...new Set([meta.firstPage, meta.lastPage].filter(Boolean))];
  const link = doi ? 'https://doi.org/' + doi : source.url;
  const title = source.title;
  if (!title || !authors.length || !year) return '';
  if (style === 'bibtex') {
    const surname = authorNames(authors[0]).surname.replace(/[^a-z0-9]/gi, '') || 'source';
    const base = surname + year;
    let key = base;
    for (let index = 2; bibKeys.has(key); index++) key = base + '-' + index;
    bibKeys.add(key);
    const fields = { title, author: authors.join(' and '), year, journal, volume, number: issue, pages: pages.join('--'), doi, url: source.url };
    const rows = Object.entries(fields).filter(([, value]) => value).map(([name, value]) => {
      // Remove TeX control sequences and grouping characters in the same
      // pass that quotes punctuation. Page data cannot supply an escape.
      const safe = value.replace(/[\\{}%&#_$]/g, char => '\\{}'.includes(char) ? '' : '\\' + char);
      return '  ' + name + ' = {' + safe + '}';
    });
    return '@' + (journal ? 'article' : 'misc') + '{' + key + ',\n' + rows.join(',\n') + '\n}';
  }
  const names = authors.map(authorNames);
  const publication = journal || meta.site;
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

export function formatBibliography(style, rows) {
  if (!['markdown', 'apa', 'mla', 'bibtex'].includes(style) || !Array.isArray(rows)) return '';
  const sources = new Set();
  const bibKeys = new Set();
  const entries = [];
  for (const row of rows) {
    const meta = citationMeta(row?.meta);
    const title = field(row?.title);
    const url = selectionSourceUrl(row?.url);
    const doi = meta.doi || url.match(/^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i)?.[1];
    const ids = [url, doi && 'doi:' + doi.toLowerCase()].filter(Boolean);
    if (!ids.length) ids.push(JSON.stringify([title || row?.id, meta.authors, publicationYear(meta)]));
    if (ids.some(id => sources.has(id))) continue;
    let entry;
    if (style === 'markdown') {
      const label = markdownText(title || url || field(row?.text));
      if (!label) continue;
      entry = url ? '- [' + label + '](<' + url + '>)' : '- ' + label;
    } else {
      entry = citation(style, { title, url }, meta, bibKeys);
      if (!entry) continue;
    }
    for (const id of ids) sources.add(id);
    entries.push(entry);
  }
  if (style === 'apa' || style === 'mla') entries.sort((a, b) => a.localeCompare(b));
  return entries.join(style === 'bibtex' ? '\n\n' : '\n');
}

export function formatSelection(action, source, meta = source.meta) {
  if (['apa', 'mla', 'bibtex'].includes(action)) return citation(action, source, citationMeta(meta));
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
  if (LINK_WRITES.has(msg.action)) {
    if (from !== runtime.getURL('src/ui/sidepanel.html') || sender.frameId > 0) return { ok: false };
    return writeLinks(msg, sender);
  }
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
  const title = field(msg.meta?.title) || (pdf
    ? (url && field(decodeURIComponent(new URL(url).pathname.split('/').at(-1)))) || 'PDF'
    : '');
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
  const row = storedRow({ ...source, meta: msg.meta, id: existing?.id || crypto.randomUUID(), savedAt: Date.now() });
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
    const write = LINK_WRITES.has(msg.action) || ['save', 'remove', 'clear'].includes(msg.action);
    const result = write ? pending.then(task) : task();
    if (write) pending = result.catch(() => {});
    result.then(respond, error => respond({
      ok: false, reason: /quota|storage full|disk space/i.test(error?.message) ? 'full' : 'storage',
    }));
    return true;
  });
}
