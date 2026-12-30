// Only the runtime can install this projection, never tool arguments or page data.
// The normal read_pdf gate, tool events and untrusted result wrapper still apply.
export const PAPER_READER = Symbol('paperReader');
const MAX_PROJECTION_CHARS = 7900;

const ARXIV_ID = /(?:\barxiv\s*:\s*|\barxiv\.org\/(?:pdf|abs)\/|\babs\/)(\d{4}\.\d{4,5}(?:v[1-9]\d*)?)(?![\w/])/gi;
const BRACKET = /\[(\d{1,4})\]/g;
const TABLE = /\b(?:table|tablo|tab\.?)\s+(\d+)\b/i;

export function paperPdfUrl(url) {
  try {
    const u = new URL(url);
    if (u.origin !== 'https://arxiv.org' || u.username || u.password) return '';
    const id = /^\/(?:abs|html|pdf)\/(\d{4}\.\d{4,5}(?:v[1-9]\d*)?)(?:\.pdf)?\/?$/.exec(u.pathname)?.[1];
    return id ? 'https://arxiv.org/pdf/' + id : '';
  } catch { return ''; }
}

// Keep literal substrings and the reader's physical page numbers. A partial
// read or a match is never a verdict about the claim.
function passage(page, at, before, after) {
  return { page: page.number, text: page.text.slice(Math.max(0, at - before), at + after) };
}

function references(pages) {
  const records = new Map();
  const body = [];
  let inReferences = false;
  for (const page of pages) {
    const at = inReferences ? 0 : page.text.search(/\b(?:references|bibliography)\s+(?=\[\d+\])/i);
    if (at < 0) { body.push(page); continue; }
    if (at) body.push({ ...page, text: page.text.slice(0, at) });
    inReferences = true;
    const section = page.text.slice(at);
    for (const entry of section.matchAll(/\[(\d{1,4})\][^\[]{1,1100}(?=\[|$)/g)) {
      const ids = new Set(Array.from(entry[0].matchAll(ARXIV_ID), m => m[1]));
      const id = ids.size === 1 ? [...ids][0] : '';
      const number = entry[1];
      records.set(number, records.has(number) ? null : { page: page.number, text: entry[0].trim(), id });
    }
  }
  return { body, records };
}

function termsOf(text) {
  return [...new Set(text.toLowerCase().match(/[\p{L}\d][\p{L}\d-]{2,}/gu) || [])].slice(0, 20);
}

// PDF.js joins columns with spaces. When a labelled row has a clear run
// of measurements, isolate it from other methods in the same table. Keep
// the caption and column names as a separate, literal excerpt.
function tableRow(page, marker, values) {
  if (!values) return null;
  const before = page.text.slice(Math.max(0, marker.index - 1600), marker.index);
  const caption = [...before.matchAll(/\b(?:table|tablo|tab\.?)\s+\d+[:.]\s/gi)].at(-1);
  const label = before.match(/(?:^|\s)([\p{L}][\p{L}\d.+-]*(?:\s+[\p{L}][\p{L}\d.+-]*){0,5}\s*)$/u)?.[1];
  if (!caption || !label) return null;
  const prefix = before.slice(caption.index, before.length - label.length);
  const header = prefix.split(/\[\d{1,4}\]\s*\d/)[0].trim().slice(0, 650);
  return {
    header: { page: page.number, text: header },
    row: { page: page.number, text: label + marker[0] + values },
  };
}

function findClaim(pages, focus) {
  const { body, records } = references(pages);
  const requested = focus.match(/\[(\d{1,4})\]/)?.[1];
  const table = focus.match(TABLE)?.[1];
  const terms = termsOf(focus.replace(TABLE, '').replace(BRACKET, ''));
  let best;
  for (const page of body) {
    for (const marker of page.text.matchAll(BRACKET)) {
      const number = marker[1];
      if (requested && number !== requested) continue;
      const reference = records.get(number);
      const at = marker.index;
      const local = page.text.slice(Math.max(0, at - 120), at + 110).toLowerCase();
      const hits = terms.filter(t => local.includes(t)).length;
      const caption = page.text.slice(Math.max(0, at - 1500), at + 850).match(TABLE)?.[1];
      if (!requested && focus && !hits && !(table && caption === table)) continue;
      // A following cost such as 2.35 × 10¹⁸ is not another score. Never
      // take just its mantissa or backtrack into a shorter decimal.
      const rowValues = page.text.slice(at + marker[0].length)
        .match(/^(?:\s+\d+[.,]\d+(?!\d|\s*[·×]\s*10\b)){1,4}/)?.[0] || '';
      const isolated = tableRow(page, marker, rowValues);
      const rowStart = (isolated?.row.text || page.text.slice(Math.max(0, at - 45), at)).toLowerCase();
      const matches = terms.filter(t => rowStart.includes(t)).length;
      const measurements = rowValues.match(/[.,]/g)?.length || 0;
      const score = hits * 2 + (caption && caption === table ? 15 : 0)
        + matches * 8 + measurements * 3 + (reference?.id ? 2 : 0) + (reference?.id?.includes('v') ? 1 : 0);
      if (!best || score > best.score) {
        best = { score, number, reference, header: isolated?.header,
          row: isolated?.row || passage(page, at, 1550, 700), local: isolated?.row.text || local };
      }
    }
  }
  return best;
}

// A prose passage can mention several papers. Highlight only an unambiguous
// sentence containing the chosen citation, leaving the wider context intact.
function citedSentence(claim) {
  if (claim.header || typeof Intl.Segmenter !== 'function') return '';
  const marker = '[' + claim.number + ']';
  const text = claim.row.text;
  if (text.indexOf(marker) !== text.lastIndexOf(marker)) return '';
  const sentences = new Intl.Segmenter(undefined, { granularity: 'sentence' });
  for (const { segment } of sentences.segment(text)) {
    if (!segment.includes(marker)) continue;
    if (segment.length > 500 || segment.match(BRACKET)?.length !== 1) return '';
    return segment.trim();
  }
  return '';
}

function benchmarkScope(page, claim) {
  const method = claim.row.text.match(/^([\p{L}][\p{L}\d.+-]*)\s+\[/u)?.[1];
  const header = claim.header.text;
  const years = header.match(/(?:19|20)\d{2}\b/g);
  const tasks = header.match(/\b[A-Z][a-z]+-(?:to-)?[A-Z][a-z]+\b/g);
  if (!method || years?.length !== 1 || !tasks || tasks.length !== claim.row.text.match(/\d+[.,]\d+/g)?.length) return null;
  // Other named variants of this cited method may have their own source
  // tables. Keep both, but label those tables with the literal variant.
  const variants = [...page.text.matchAll(/\b([\p{L}][\p{L}\d.+-]{0,63})\s+([A-Za-z]{3,24})\s+\[(\d+)\]/gu)]
    .filter(m => m[1] === method && m[3] === claim.number);
  return { method, year: years[0], tasks, variants };
}

// A flattened benchmark table can repeat the same method under several
// dataset/task headings. For an automatically chosen row, use the caption's
// tasks and year to locate those sections, independent of the reported scores.
// If any condition is missing or ambiguous, keep the wider excerpts instead.
function benchmarkRows(pages, claim) {
  const { method, year, tasks, variants } = claim.scope;
  const metrics = claim.columns.text.split(/\s+/);
  const matches = [];
  const found = new Set();
  for (const page of pages) {
    const headings = [...page.text.matchAll(/\b[A-Z][A-Za-z]{1,14}['’-]?(\d{4}|\d{2})\s+([A-Z][a-z]+-(?:to-)?[A-Z][a-z]+)\s+([A-Z][A-Z0-9]{1,10})\b/g)];
    const firstCaption = page.text.search(/\b(?:table|tablo|tab\.?)\s+\d+[.:]\s/i);
    for (const [index, heading] of headings.entries()) {
      const task = tasks.find(t => t.replace('-to-', '-') === heading[2].replace('-to-', '-'));
      if (!year.endsWith(heading[1]) || !task || !metrics.includes(heading[3])) continue;
      const start = heading.index + heading[0].length;
      const nearby = page.text.slice(start, start + 1600);
      const caption = nearby.match(/\b(?:table|tablo|tab\.?)\s+\d+[.:]\s+[^.]{1,140}\./i);
      const terms = termsOf(caption?.[0] || '');
      const variant = variants.find(v => terms.includes(v[2].toLowerCase()) || terms.includes(v[2].toLowerCase() + 's'));
      const section = nearby.slice(0, Math.min((headings[index + 1]?.index ?? Infinity) - start, caption?.index ?? Infinity));
      for (const row of section.matchAll(/(?:^|\s)([\p{L}][\p{L}\d.+-]*)(?:\s+\([^)]{1,60}\))?\s+\d+[.,]\d+/gu)) {
        if (row[1] !== method) continue;
        // A caption above the rows may belong to this table. In that case
        // the next caption could name a different variant altogether.
        if (!caption || firstCaption !== start + caption.index) return [];
        // Keep a bare method only at the start of a section or after a
        // previous measurement. A preceding word may be part of its name.
        const before = section.slice(0, row.index).trimEnd();
        if (before && !/(?:^|\s|±)\d+[.,]\d+$/.test(before)) return [];
        if (!variant) found.add(task);
        matches.push({ page: page.number, table: caption[0], heading: heading[0], text: row[0].trim(), otherRow: variant?.[0] });
        if (matches.length > 8) return [];
      }
    }
  }
  return found.size === tasks.length ? matches : [];
}

// Rank source passages by method, conditions and nearby measurements. Keep
// alternate rows too, including values that may contradict the first paper.
function sourcePassages(pages, focus, claim) {
  if (!focus && claim.scope) {
    const rows = benchmarkRows(pages, claim);
    if (rows.length) return rows;
  }
  const terms = termsOf(focus + ' ' + claim.local);
  const values = [...new Set(claim.local.match(/\d+\.\d+/g))].slice(0, 10);
  const candidates = [];
  for (const page of pages) {
    for (let at = 0; at < page.text.length; at += 650) {
      const window = page.text.slice(Math.max(0, at - 120), at + 770).toLowerCase();
      const score = terms.filter(t => window.includes(t)).length +
        values.filter(v => window.includes(v)).length * 2 + (TABLE.test(window) ? 1 : 0);
      if (score) candidates.push({ page, at, score });
    }
  }
  const top = candidates.sort((a, b) => b.score - a.score);
  const first = top[0];
  if (!first) return [];
  const second = top.find(c => c.page !== first.page || Math.abs(c.at - first.at) > 2000);
  return [first, second].filter(Boolean).map(c => passage(c.page, c.at, 500, 1050));
}

// Surface a possible disagreement only when both passages use the same
// context and measurement phrase. The model still has to check the method,
// conditions and table. Do not silently pick a value from a repeated label.
function measurementPhrases(section) {
  const phrases = new Map();
  if (!section) return phrases;
  for (const match of section.text.matchAll(/\b((?:[\p{L}][\p{L}\d-]*\s+){3})(\d+\.\d+)\b/gu)) {
    const before = section.text.slice(Math.max(0, match.index - 160), match.index);
    const subject = before.split(/[.!?]\s+/).at(-1).replace(/^(?:abstract|results)\s+/i, '');
    const topic = termsOf(subject).slice(0, 3);
    if (topic.length < 3) continue;
    const key = topic.join(' ') + ' ' + match[1].toLowerCase();
    phrases.set(key, phrases.has(key) ? null : {
      page: section.page, value: match[2], text: subject + match[0],
    });
  }
  return phrases;
}

function possibleDiscrepancies(excerpts) {
  const abstract = measurementPhrases(excerpts.find(p => p.label === 'abstract'));
  const prose = measurementPhrases(excerpts.find(p => p.label === 'results prose'));
  const pairs = [];
  for (const [key, result] of prose) {
    const summary = abstract.get(key);
    if (!result || !summary || Number(result.value) === Number(summary.value)) continue;
    pairs.push({ resultsProse: result, abstract: summary });
    if (pairs.length === 2) break;
  }
  return pairs;
}

const SUMMARY_SECTIONS = [
  ['abstract', /\babstract\b/i, 0, 1000],
  ['method', /\b(?:methods?|model architecture|methodology|approach)\s+[A-Z]/i, 40, 700],
  ['results table', /\btable\s+\d+[.:]\s(?=.{0,800}\d+\.\d+\s+\d+\.\d+)/i, 50, 1200],
  ['results prose', /\b(?:results|experiments)\s+\d+/i, 80, 1400],
  ['discussion', /\b(?:limitations?|drawbacks?|disadvantages?|could be restricted|we leave|we plan to investigate)\b/i, 320, 570],
  ['conclusion', /\bconclusions?\s+/i, 50, 800],
];

// Keep only locations measured by the reader. These events can be replayed
// and compacted again, so never retain the excerpt text or an arbitrary label.
export function validatedEvidencePages(data) {
  const { name, result, evidencePages } = data || {};
  if ((name !== 'read_pdf' && name !== 'read_page') || result?.success !== true
      || result.error || Number(result.status) >= 400 || !Number.isSafeInteger(result.totalPages)
      || !Array.isArray(evidencePages)) return [];
  const pages = [];
  for (const entry of evidencePages.slice(0, SUMMARY_SECTIONS.length)) {
    const { page, label } = entry || {};
    if (!Number.isSafeInteger(page) || page < 1 || page > result.totalPages
        || !SUMMARY_SECTIONS.some(([kind]) => kind === label)
        || pages.some(p => p.label === label)) continue;
    pages.push({ page, label });
  }
  return pages;
}

function summaryPassages(pages) {
  const result = [];
  for (const [label, pattern, before, after] of SUMMARY_SECTIONS) {
    const page = pages.find(p => pattern.test(p.text));
    if (page) result.push({ label, ...passage(page, page.text.search(pattern), before, after) });
  }
  return result;
}

export function createPaperReader(url, action) {
  const verify = action.id === 'paper-verify';
  const primary = paperPdfUrl(url);
  if (!primary || (!verify && action.id !== 'summarize-paper')) return null;
  let focus = typeof action.focus === 'string' ? action.focus.slice(0, 1500).trim() : '';
  let claim;
  return {
    nextUrl: '',
    ready: false,
    project(tool, raw) {
      this.nextUrl = '';
      this.ready = false;
      if (!raw || raw.success === false || raw.error) return raw;
      if (tool === 'get_selection' && typeof raw.text === 'string') focus = raw.text.slice(0, 1500).trim();
      if (!Array.isArray(raw.pages) || !raw.pages.length || !raw.pages.every(p => typeof p === 'string')) {
        if (tool === 'read_page' || tool === 'get_selection') this.nextUrl = primary;
        return raw;
      }
      if (!Number.isInteger(raw.fromPage) || raw.fromPage < 1) return raw;
      const pages = raw.pages.map((text, i) => ({
        text: text.replace(/<\/?untrusted_page_content\b(?:[^>]*>)?/gi, '[markup stripped]'),
        number: raw.fromPage + i,
      }));
      const source = !!claim;
      const pdf = source ? 'https://arxiv.org/pdf/' + claim.reference.id : primary;
      const view = {
        success: true, url: pdf, access: 'partial (PDF excerpts only)',
        // A summary covers selected passages even if the reader scanned all
        // pages. Keep the document length on the raw result for UI validation.
        ...(verify ? { totalPages: raw.totalPages } : {}),
        identity: passage(pages[0], 0, 0, 450),
      };
      if (raw.hasMore) {
        view.hasMore = true;
        view.continuationArgs = { ...raw.continuationArgs, url: pdf };
      }
      if (!verify) {
        view.excerpts = summaryPassages(pages);
        if (!view.excerpts.length) return raw;
        const pairs = possibleDiscrepancies(view.excerpts);
        // A comparison must never displace the original excerpts.
        while (pairs.length) {
          view.possibleDiscrepancies = pairs;
          if (JSON.stringify(view).length <= MAX_PROJECTION_CHARS) break;
          delete view.possibleDiscrepancies;
          pairs.pop();
        }
        // A first-to-last range would imply coverage of pages we skipped.
        // Give the model a literal citation without displacing any evidence.
        const locations = view.excerpts.map(e => e.label + ' p. ' + e.page);
        view.sourceLine = pdf + ' — ' + view.access + ', ' + locations.join(', ');
        if (JSON.stringify(view).length > MAX_PROJECTION_CHARS) delete view.sourceLine;
      } else if (!source) {
        claim = findClaim(pages, focus);
        if (!claim) return raw;
        view.citation = '[' + claim.number + ']';
        view.tableHeading = claim.header;
        // With no user-selected claim the target is one row. Keep its column
        // names separate from the paper's broader assertions in the caption.
        if (!focus && claim.header) {
          const columns = claim.header.text.match(/^((?:table|tablo|tab\.?)\s+\d+)[.:]\s+.+[.!?]\s+([^.!?]+)$/i);
          if (columns) {
            claim.columns = { page: claim.header.page, label: columns[1], text: columns[2] };
            claim.scope = benchmarkScope(pages[claim.header.page - raw.fromPage], claim);
            if (claim.scope) {
              claim.columns.tasks = claim.scope.tasks;
              claim.columns.year = claim.scope.year;
            }
            view.tableHeading = claim.columns;
          }
        }
        view.claimContext = claim.row;
        view.claimContext.pageUrl = pdf + '#page=' + claim.row.page;
        view.bibliography = claim.reference;
        if (claim.reference?.id) {
          const target = 'https://arxiv.org/pdf/' + claim.reference.id;
          if (target !== primary) this.nextUrl = target;
        }
      } else {
        view.citedBy = '[' + claim.number + ']';
        view.candidatePassages = sourcePassages(pages, focus, claim)
          .map(p => ({ ...p, pageUrl: pdf + '#page=' + p.page }));
        if (!view.candidatePassages.length) return raw;
        view.currentPaper = { url: primary, bibliographyPage: claim.reference.page, tableHeading: claim.columns, claimContext: claim.row };
      }
      if (verify && !focus) {
        const sentence = citedSentence(claim);
        if (sentence) {
          view.citedSentence = sentence;
          if (JSON.stringify(view).length > MAX_PROJECTION_CHARS) delete view.citedSentence;
        }
      }
      if (JSON.stringify(view).length > MAX_PROJECTION_CHARS) return raw;
      this.ready = !verify || source;
      return view;
    },
  };
}
