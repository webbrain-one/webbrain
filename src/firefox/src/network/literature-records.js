// Opt-in metadata view for /lit. OpenAlex only supports top-level select
// fields. One authorships array with affiliations can consume a whole
// fetch_url window. Keep names and identifiers inside the original work.
export const LITERATURE_FIELDS = 'id,doi,title,publication_year,open_access,authorships';
export const ABSTRACT_FIELDS = LITERATURE_FIELDS + ',abstract_inverted_index';

// OpenAlex maps each word to its positions. Never join across missing
// positions or allocate from an untrusted offset. Keep excerpts in source order.
function abstractExcerpt(index, budget) {
  if (!index || typeof index !== 'object' || Array.isArray(index) || budget < 30) return '';
  const words = [];
  for (const [word, positions] of Object.entries(index)) {
    if (!Array.isArray(positions) || !word.trim() || word.length > 256) return '';
    for (const pos of positions) {
      if (!Number.isSafeInteger(pos) || pos < 0) return '';
      if (pos >= 768) continue;
      if (words[pos] !== undefined) return '';
      words[pos] = word;
    }
  }
  if (!words.length || words.includes(undefined)) return '';
  const sentences = words.join(' ').split(/(?<=[.!?。！？])\s+(?=[\p{Lu}\d])/u);
  const ranked = sentences.map((text, i) => {
    const contribution = /\bwe (?:introduce|present|propose|develop|provide|study|investigate|explore)\b/i.test(text);
    const finding = /\b(?:results?|outperform\w*|achiev\w*|we (?:show|find|evaluate|demonstrate))\b|\d%/i.test(text);
    return { text, i, score: (contribution ? 3 : 0) + (finding ? 2 : 0) };
  }).sort((a, b) => b.score - a.score);
  const chosen = [];
  let excerpt = '';
  for (const sentence of ranked) {
    if (!/[.!?。！？]$/u.test(sentence.text)) continue;
    const next = [...chosen, sentence].sort((a, b) => a.i - b.i);
    const text = next.map((s, i) => (i && s.i > next[i - 1].i + 1 ? '… ' : '') + s.text).join(' ');
    if (JSON.stringify(text).length > budget) continue;
    excerpt = text;
    chosen.push(sentence);
    if (chosen.length === 3) break;
  }
  return excerpt;
}

function authorInfo(entry) {
  const author = entry?.author;
  const name = [author?.display_name, entry?.raw_author_name].find(value => typeof value === 'string' && value.trim());
  const id = /^https:\/\/openalex\.org\/(A\d+)$/i.exec(author?.id)?.[1];
  return { name: name?.trim() || null, id: id || null };
}

function workInfo(work, targetAuthor, limit) {
  const authors = Array.isArray(work.authorships) ? work.authorships : [];
  const first = authors.slice(0, limit).map(authorInfo);
  const row = {
    id: work.id, title: work.title, publication_year: work.publication_year ?? null,
    authors: first, doi: work.doi ?? null, oa_url: work.open_access?.oa_url ?? null,
  };
  if (authors.length > first.length) row.more_authors = authors.length - first.length;
  // An author search may match a contributor far down the byline. Preserve
  // their identity without promoting them to lead author.
  if (targetAuthor && !first.some(author => author.id === targetAuthor)) {
    const match = authors.find(entry => entry?.author?.id === 'https://openalex.org/' + targetAuthor);
    row.matched_author = match ? authorInfo(match) : null;
  }
  return row;
}

function literatureRequest(requestUrl, responseUrl) {
  const url = new URL(requestUrl);
  if (url.username || url.password || (responseUrl && new URL(responseUrl).href !== url.href)) return null;
  const fields = url.searchParams.get('select')?.split(',');
  if (url.origin === 'https://api.crossref.org') {
    const required = ['DOI', 'title', 'author', 'URL', 'published'];
    if (url.pathname !== '/works' || (!url.searchParams.get('query.bibliographic') && !url.searchParams.get('query.author'))
        || fields?.length !== required.length || !required.every(key => fields.includes(key))) return null;
    const author = url.searchParams.get('query.author')?.trim() || '';
    return { crossref: true, author };
  }
  if (url.origin !== 'https://api.openalex.org') return null;
  const withAbstract = fields?.includes('abstract_inverted_index');
  const required = (withAbstract ? ABSTRACT_FIELDS : LITERATURE_FIELDS).split(',');
  if (fields?.length !== required.length || !required.every(key => fields.includes(key))) return null;
  const single = /^\/works\/(W\d+)$/i.exec(url.pathname)?.[1].toUpperCase();
  const target = /^author\.id:(A\d+)$/i.exec(url.searchParams.get('filter'))?.[1].toUpperCase();
  if (!single && (url.pathname !== '/works' || (!url.searchParams.get('search') && !target))) return null;
  return { single, target, withAbstract };
}

function crossrefName(author) {
  return [author?.given, author?.family].filter(part => typeof part === 'string').join(' ')
    || (typeof author?.name === 'string' ? author.name : null);
}

// Compare names ignoring case, punctuation and word order so a query like
// "Han, Kai" still matches a byline written as "Kai Han".
function nameKey(name) {
  if (typeof name !== 'string') return '';
  return name.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .split(' ').filter(Boolean).sort().join(' ');
}

// Crossref author affiliations can split a five-work fallback across windows.
// Keep the citation fields together and derive the link only from the DOI.
function crossrefRecords(data, targetAuthor) {
  const items = data?.message?.items;
  if (data?.status !== 'ok' || data['message-type'] !== 'work-list' || !Array.isArray(items)
      || !items.length || items.length > 10) return null;
  const wanted = nameKey(targetAuthor);
  const results = items.map(item => {
    const byline = Array.isArray(item?.author) ? item.author : [];
    const authors = byline.slice(0, 2).map(author => ({ name: crossrefName(author) }));
    const year = item?.published?.['date-parts']?.[0]?.[0];
    const doi = typeof item?.DOI === 'string' ? 'https://doi.org/' + item.DOI : '';
    const row = {
      title: Array.isArray(item?.title) && typeof item.title[0] === 'string' ? item.title[0] : null,
      publication_year: Number.isInteger(year) ? year : null,
      authors, ...(byline.length > authors.length ? { more_authors: byline.length - authors.length } : {}),
      doi: doiUrl.test(doi) && new URL(doi).href === doi ? doi : null,
      access: 'metadata-only',
    };
    // An author search may match a contributor far down the byline. Preserve
    // their identity without promoting them to lead author.
    if (wanted && !authors.some(author => nameKey(author.name) === wanted)) {
      const match = byline.find(author => nameKey(crossrefName(author)) === wanted);
      if (match) row.matched_author = { name: crossrefName(match) };
    }
    return row;
  });
  const count = data.message['total-results'];
  return { index: 'Crossref', metadata_only: true, ...(Number.isSafeInteger(count) ? { count } : {}), results };
}

export function literatureRecords(data, requestUrl, responseUrl) {
  const request = literatureRequest(requestUrl, responseUrl);
  if (!request) return null;
  if (request.crossref) return responseUrl ? crossrefRecords(data, request.author) : null;
  const { single, target, withAbstract } = request;
  if (single && data?.id !== 'https://openalex.org/' + single) return null;
  const works = single ? [data] : data?.results;
  if (!Array.isArray(works) || !works.length || works.length > 10 ||
      !works.every(row => /^https:\/\/openalex\.org\/W\d+$/i.test(row?.id) && typeof row.title === 'string')) return null;
  const result = {
    ...(Number.isInteger(data?.meta?.count) ? { count: data.meta.count } : {}),
    results: works.map(work => workInfo(work, target, withAbstract ? 1 : 2)),
  };
  if (withAbstract) {
    const budget = Math.min(520, Math.floor((5500 - JSON.stringify(result).length) / works.length) - 55);
    result.results.forEach((row, i) => {
      const excerpt = abstractExcerpt(works[i].abstract_inverted_index, budget);
      row.access = excerpt ? 'abstract-only' : 'metadata-only';
      if (excerpt) row.abstract_excerpt = excerpt;
    });
    return result;
  }
  result.metadata_only = true;
  // Leave space for JSON escaping and the normal tool envelope. Unusually
  // long results still use fetch_url's standard nextOffset continuation.
  if (JSON.stringify(result).length > 5500) result.results = works.map(work => workInfo(work, target, 1));
  return result;
}

const workUrl = /^https:\/\/openalex\.org\/W\d{1,20}$/i;
const doiUrl = /^https:\/\/doi\.org\/10\.\d{4,9}\/[-._;()/:a-z0-9]{1,256}$/i;

function reference(row) {
  if (typeof row?.url !== 'string' || typeof row.title !== 'string'
      || !['abstract-only', 'metadata-only'].includes(row.access)
      || (!workUrl.test(row.url) && !doiUrl.test(row.url)) || new URL(row.url).href !== row.url) return [];
  const title = row.title.replace(/(?:https?|file|[\w-]+-extension):\/\/\S+/gi, '')
    .replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]|\s+/g, ' ').trim().slice(0, 160);
  return [{ url: row.url, title, access: row.access }];
}

function bibliography(rows, crossref) {
  const sources = rows.slice(0, 10).flatMap(reference);
  if (crossref) {
    const refs = sources.filter(row => row.access === 'metadata-only' && doiUrl.test(row.url));
    return refs.length ? { crossref: refs } : {};
  }
  return sources.length ? { openAlex: sources } : {};
}

// Only the opt-in views above have these shapes. Keep their identifiers
// outside the answer, without retaining the query, abstract or an unverified
// full-text link. A partial fetch window is not a record.
export function literatureReferences({ result, openAlex, crossref }) {
  if (result?.success !== true || result.error) return {};
  // Persisting the journal compacts already compacted events a second time.
  if (Object.keys(result).length === 1) {
    if (Array.isArray(openAlex)) return bibliography(openAlex, false);
    if (Array.isArray(crossref)) return bibliography(crossref, true);
  }
  if (result.status !== 200 || result.offset !== 0
      || result.truncated || result.hasMore || typeof result.json !== 'string'
      || result.json.length !== result.originalLength || typeof result.url !== 'string') return {};
  try {
    const request = literatureRequest(result.url);
    if (!request) return {};
    const data = JSON.parse(result.json);
    const rows = data?.results;
    if (!Array.isArray(rows) || rows.length > 10 || (!request.withAbstract && data.metadata_only !== true)) return {};
    if (request.crossref && data.index !== 'Crossref') return {};
    if (request.single && (rows.length !== 1 || rows[0]?.id !== 'https://openalex.org/' + request.single)) return {};
    const refs = rows.flatMap(row => {
      if (!Array.isArray(row?.authors)) return [];
      if (request.crossref) return [{ url: row.doi, title: row.title, access: row.access }];
      if (typeof row.id !== 'string' || !workUrl.test(row.id)) return [];
      const access = request.withAbstract ? row.access : 'metadata-only';
      const url = typeof row.doi === 'string' && doiUrl.test(row.doi) ? row.doi : row.id;
      return [{ url, title: row.title, access }];
    });
    return bibliography(refs, request.crossref);
  } catch { return {}; }
}
