import { formatBibliography, selectionSourceUrl } from './saved-selections.js';
import { validatedEvidencePages } from '../agent/paper-evidence.js';

// The model reports what the evidence means. This independent list only
// records public links from successful reads, never links found in prose.
const active = new WeakMap();
const readers = new Set(['read_page', 'read_pdf', 'fetch_url', 'research_url']);

export function isResearchAction(action) {
  return action?.mode === 'ask' && /^(?:paper-|lit-|summarize-paper$|cite-paper$|related-papers$)/.test(action.id);
}

// Accept one public source, preserving article IDs such as OpenReview's ?id=.
// Reject links carrying extra query data rather than silently switching targets.
export function publicResearchUrl(input) {
  if (typeof input !== 'string' || !/^https?:\/\//i.test(input) || /[\s\\]/.test(input)) return '';
  try {
    const url = new URL(input);
    if (url.username || url.password || url.port) return '';
    url.hash = '';
    // Normalize query encoding and order on both sides. PLOS, for example,
    // accepts a literal slash or %2F in its DOI parameter.
    const safe = selectionSourceUrl(url.href);
    if (!safe) return '';
    const canonical = new URL(safe);
    canonical.searchParams.sort();
    url.searchParams.sort();
    return canonical.href === url.href ? safe : '';
  } catch {
    return '';
  }
}

export function createResearchReads(tabUrl) {
  let source = tabUrl;
  if (/^(?:chrome|moz)-extension:\/\/[^/]+\/src\/ui\/pdf-handler\.html\?/.test(source)) {
    source = new URL(source).searchParams.get('url');
  }
  return { source: publicResearchUrl(source), pending: new Map(), rows: [] };
}

export function startResearchSources(assistant, tabUrl) {
  active.set(assistant, createResearchReads(tabUrl));
  assistant.dataset.research = 'true';
}

export function researchSource(result, requestedUrl, tool) {
  // The content script returns { text } for a plain read_page. Network
  // requests and PDF extraction also carry an explicit success flag.
  const pageRead = tool === 'read_page' && result?.success == null && typeof result?.text === 'string' && result.text.trim();
  if ((!pageRead && result?.success !== true) || result.error || Number(result.status) >= 400) return null;
  const url = publicResearchUrl(result.url || result.finalUrl || requestedUrl);
  if (!url) return null;
  // A title can include a URL, a query or a page-controlled control character.
  const title = (typeof result.title === 'string' ? result.title : '')
    .replace(/(?:https?|file|[\w-]+-extension):\/\/\S+/gi, '')
    .replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]|\s+/g, ' ').trim().slice(0, 160);
  return { url, title };
}

export function sourceListText(links, style) {
  const rows = links.map(({ href, title }) => ({ url: publicResearchUrl(href), title })).filter(row => row.url);
  if (style === 'markdown') return formatBibliography('markdown', rows);
  // These are URL references, not inferred scholarly metadata. In particular,
  // never guess an author, DOI or year from a page title or a URL.
  const escape = text => String(text).replace(/[\\{}%&#_$^~]/g, c => /[\\{}^~]/.test(c) ? ' ' : '\\' + c);
  return rows.map(({ url, title }, i) => [
    '@misc{webbrain' + (i + 1) + ',',
    ...(title ? ['  title = {' + escape(title) + '},'] : []),
    '  url = {' + escape(url) + '}', '}',
  ].join('\n')).join('\n\n');
}

// Both interfaces derive links from successful tool events. Preserve only a
// page number measured by the PDF reader, never a caller-provided fragment.
export function recordResearchRead(state, event, data, literature = false) {
  if (!readers.has(data?.name)) return;
  const id = data.callId || data.name;
  if (event === 'tool_call') {
    const url = data.args?.url;
    state.pending.set(id, url ? publicResearchUrl(url) : /^read_/.test(data.name) ? state.source : '');
    return;
  }
  if (event !== 'tool_result') return;
  const row = researchSource(data.result, state.pending.get(id), data.name);
  state.pending.delete(id);
  const crossref = Array.isArray(data.crossref);
  const records = crossref ? data.crossref : data.openAlex;
  if (literature && data.name === 'fetch_url' && data.result?.success === true && !data.result.error
      && (data.result.status == null || data.result.status === 200) && Array.isArray(records)) {
    const added = [];
    for (const work of records.slice(0, 10)) {
      if (state.rows.length >= 40) break;
      if (!['abstract-only', 'metadata-only'].includes(work?.access)) continue;
      const url = publicResearchUrl(work.url);
      if (crossref && (work.access !== 'metadata-only' || url !== work.url || !url.startsWith('https://doi.org/'))) continue;
      if (!/^https:\/\/(?:doi\.org\/10\.\d{4,9}\/[-._;()/:a-z0-9]{1,256}|openalex\.org\/W\d+)$/i.test(url)
          || state.rows.some(item => item.url.toLowerCase() === url.toLowerCase())) continue;
      const reference = { url, title: work.title, access: work.access, ...(crossref ? { index: 'Crossref' } : {}) };
      state.rows.push(reference);
      added.push(reference);
    }
    return added;
  }
  if (!row) return;
  const page = data.evidencePage;
  const located = (data.name === 'read_pdf' || data.name === 'read_page')
    && Number.isInteger(page) && page >= 1 && page <= data.result.totalPages;
  const evidencePages = literature ? [] : validatedEvidencePages(data);
  const existing = state.rows.find(item => !item.access && item.url.split('#')[0] === row.url);
  if (existing && (existing.url.includes('#') || existing.evidencePages || (!located && !evidencePages.length))) return;
  if (!existing && state.rows.length >= 40) return;
  if (evidencePages.length) (existing || row).evidencePages = evidencePages;
  else if (located) row.url += '#page=' + page;
  if (existing) existing.url = row.url;
  else state.rows.push(row);
  return [existing || row];
}

export function trackResearchRead(assistant, event, data, t) {
  if (assistant?.dataset.research !== 'true' || !readers.has(data.name)) return;
  if (!active.has(assistant)) startResearchSources(assistant);
  const rows = recordResearchRead(active.get(assistant), event, data, assistant.dataset.literatureSearch === 'true');
  if (!rows?.length) return;
  const content = assistant.querySelector('.message-content');
  if (!content) return;
  for (const row of rows) appendResearchSource(content, row, t);
}

// Keep page jumps visible outside the collapsible bibliography, which should
// still copy just one entry per paper even when several excerpts share a page.
function appendExcerptLinks(details, row) {
  const pages = new Map();
  for (const { page, label } of row.evidencePages) {
    if (!pages.has(page)) pages.set(page, []);
    pages.get(page).push(label);
  }
  const line = document.createElement('div');
  line.className = 'research-sources paper-excerpts';
  line.textContent = 'PDF excerpts';
  for (const [page, labels] of pages) {
    const link = document.createElement('a');
    link.href = row.url + '#page=' + page;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = labels.join(', ') + ' p. ' + page;
    line.append(' · ', link);
  }
  details.before(line);
}

function appendResearchSource(content, row, t) {
  const index = row.access ? (row.index === 'Crossref' ? 'Crossref' : 'OpenAlex') : '';
  const kind = index ? '.' + index.toLowerCase() : ':not(.openalex,.crossref)';
  let details = content.querySelector('details.research-sources' + kind);
  if (!details) {
    details = document.createElement('details');
    details.className = 'research-sources';
    if (index) details.classList.add(index.toLowerCase());
    details.append(document.createElement('summary'), document.createElement('ol'));
    for (const style of ['markdown', 'bibtex']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.sourceCopy = style;
      button.textContent = t('sp.copy') + ' ' + (style === 'markdown' ? 'Markdown' : 'BibTeX');
      details.append(button);
    }
    content.insertBefore(details, content.querySelector(':scope > .message-actions'));
  }
  const list = details.querySelector('ol');
  const href = row.url;
  const existing = [...list.querySelectorAll('a')].find(a => a.href.split('#')[0] === href.split('#')[0]);
  if (existing?.hash) return;
  if (!existing && list.childElementCount >= 40) return;
  if (row.evidencePages && ![...content.querySelectorAll('.paper-excerpts a')].some(a => a.href.split('#')[0] === href)) {
    appendExcerptLinks(details, row);
  }
  if (existing) {
    existing.href = href;
    existing.textContent = href.replace(/^https?:\/\//, '');
    return;
  }
  const item = document.createElement('li');
  if (row.access && row.title) item.append(row.title + ' — ');
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.title = row.title;
  link.dir = 'ltr';
  link.textContent = href.replace(/^https?:\/\//, '');
  item.append(link);
  if (row.access) item.append(' (' + row.access + ')');
  list.append(item);
  const label = index || t('sp.research.sources');
  details.querySelector('summary').textContent = label + ' (' + list.childElementCount + ')';
}

// Delegate to keep the controls working on restored conversations.
export function installResearchSourceCopy(root, t) {
  root.addEventListener('click', async event => {
    const button = event.target.closest?.('details.research-sources button[data-source-copy]');
    if (!button || button.disabled) return;
    const links = [...button.closest('details').querySelectorAll('ol a')];
    const text = sourceListText(links, button.dataset.sourceCopy);
    if (!text) return;
    const original = button.textContent;
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = t('sp.copied');
    } catch { button.textContent = t('sp.page.copyFail'); }
    setTimeout(() => { button.textContent = original; button.disabled = false; }, 1500);
  });
}
