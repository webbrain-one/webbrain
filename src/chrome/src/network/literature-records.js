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

export function literatureRecords(data, requestUrl, responseUrl) {
  const url = new URL(requestUrl);
  if (url.origin !== 'https://api.openalex.org' || url.username || url.password
      || (responseUrl && new URL(responseUrl).href !== url.href)) return null;
  const fields = url.searchParams.get('select')?.split(',');
  const withAbstract = fields?.includes('abstract_inverted_index');
  const required = (withAbstract ? ABSTRACT_FIELDS : LITERATURE_FIELDS).split(',');
  if (fields?.length !== required.length || !required.every(key => fields.includes(key))) return null;
  const single = /^\/works\/(W\d+)$/i.exec(url.pathname)?.[1].toUpperCase();
  const target = /^author\.id:(A\d+)$/i.exec(url.searchParams.get('filter'))?.[1].toUpperCase();
  if (!single && (url.pathname !== '/works' || (!url.searchParams.get('search') && !target))) return null;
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
