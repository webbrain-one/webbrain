// The extraction cap bounds the PDF.js read. The separate tool-result cap
// bounds serialized JSON, including escapes and continuation metadata.
function integer(value, fallback) {
  const n = Math.floor(Number(value));
  return Number.isSafeInteger(n) && n > 0 ? n : fallback;
}

// Offsets count UTF-16 code units in the normalized page text. Never end a
// window between the two halves of a character.
function prefix(text, count) {
  if (count < text.length && /[\uD800-\uDBFF]/.test(text[count - 1])
      && /[\uDC00-\uDFFF]/.test(text[count])) count--;
  return text.slice(0, count);
}

function pdfWindow(info, pages, endPage, partial, opts) {
  const toPage = info.fromPage + pages.length - 1;
  const hasMore = partial || toPage < endPage;
  const result = { ...info, toPage, pageCount: pages.length, pages, truncated: hasMore, hasMore };
  if (hasMore) {
    const nextPage = partial ? toPage : toPage + 1;
    result.nextPage = nextPage;
    result.continuationTool = 'read_pdf';
    result.continuationArgs = {
      ...(opts.url ? { url: opts.url } : {}),
      fromPage: nextPage,
      ...(opts.toPage ? { toPage: endPage } : {}),
      ...(opts.maxChars ? { maxChars: opts.maxChars } : {}),
      ...(partial ? { pageOffset: (info.pageOffset || 0) + pages[0].length } : {}),
    };
  }
  return result;
}

// Adjacent PDF.js runs can be parts of one value, e.g. a superscript.
// Group by physical gaps within a line without reordering any text.
function pdfRows(items, text) {
  const rows = [];
  let row = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (row && text[i].trim()) {
      const x = item.transform?.[4];
      const prev = row.at(-1);
      if (!Number.isFinite(x) || !(item.width > 0) || !(item.height > 0)
          || item.transform[1] || item.transform[2] || item.dir === 'rtl' || (prev && x < prev.x)) {
        row = null;
      } else if (!prev || x - prev.end > item.height * 0.8) {
        row.push({ x, end: x + item.width, height: item.height, first: i, last: i });
      } else {
        prev.end = Math.max(prev.end, x + item.width);
        prev.last = i;
      }
    }
    if (item?.hasEOL || i === items.length - 1) {
      rows.push(row || []);
      row = [];
    }
  }

  return rows;
}

// A decimal point can use a different math font. Join the three runs only
// when they touch on the same baseline, before we insert word separators.
function touches(left, right) {
  const a = left.transform, b = right.transform;
  const tolerance = left.height * 0.02;
  return !left.hasEOL && left.dir === 'ltr' && right.dir === 'ltr'
    && left.width > 0 && right.width > 0 && tolerance > 0
    && a && b && !a[1] && !a[2] && !b[1] && !b[2]
    && Math.abs(left.height - right.height) <= tolerance
    && Math.abs(a[5] - b[5]) <= tolerance
    && Math.abs(a[4] + left.width - b[4]) <= tolerance;
}

// PDF.js emits a wide space for both an ordinary column gap and a missing
// value. Mark blanks only when a heading and a complete numeric row agree
// on column centers. Leave prose and ambiguous spans untouched.
function normalizedPageText(items) {
  const text = items.map(item => typeof item?.str === 'string' ? item.str : '');
  const rows = pdfRows(items, text);
  for (let i = 1; i < text.length - 1; i++) {
    if (text[i] !== '.' || !/^\d+$/.test(text[i - 1]) || !/^\d+$/.test(text[i + 1])) continue;
    if (touches(items[i - 1], items[i]) && touches(items[i], items[i + 1])) {
      text[i - 1] += '.' + text[i + 1];
      text[i] = text[i + 1] = '';
    }
  }
  const center = cell => (cell.x + cell.end) / 2;
  const numeric = cell => /^\s*[+−-]?\d/.test(text[cell.first]);
  for (let h = 0; h < rows.length - 2; h++) {
    const heading = rows[h];
    if (heading.length < 2 || heading.length > 16
        || heading.some(cell => numeric(cell) || !/\p{L}/u.test(text[cell.first]))) continue;
    const label = rows[h + 1][0];
    if (!label) continue;
    const columns = heading.filter(cell => cell.x > label.end);
    if (columns.length < 2) continue;
    const gaps = [];
    let confirmed = false;
    for (let r = h + 1; r < rows.length; r++) {
      if (rows[r].length > columns.length + 1) break;
      const [name, ...values] = rows[r];
      if (!values.length || Math.abs(name.x - label.x) > label.height / 2
          || numeric(name) || !values.every(numeric)) break;
      const positions = values.map(value => columns.findIndex(col =>
        Math.abs(center(value) - center(col)) <= col.height / 3));
      if (positions.some((p, i) => p < 0 || (i && p <= positions[i - 1]))) break;
      if (values.length === columns.length) confirmed = true;
      else {
        positions.push(columns.length);
        for (let i = 0; i < positions.length; i++) {
          const count = positions[i] - (positions[i - 1] ?? -1) - 1;
          if (count) gaps.push({ index: rows[r][i].last, count });
        }
      }
    }
    if (confirmed) {
      for (const { index, count } of gaps) text[index] += ' —'.repeat(count);
    }
  }
  return text.join(' ').replace(/\s+/g, ' ').trim();
}

// Chrome supplies PDF.js from its offscreen document, Firefox from the
// background page. Both use the same text normalization on each continuation.
export async function extractPdfTextFromBytes(pdfjs, bytes, opts = {}) {
  const fromPage = integer(opts.fromPage, 1);
  const pageOffset = Number(opts.pageOffset ?? 0);
  if (!Number.isSafeInteger(pageOffset) || pageOffset < 0) {
    throw new Error('read_pdf pageOffset must be a non-negative integer from continuationArgs.');
  }
  const maxChars = Math.max(1000, integer(opts.maxChars, 50000));
  // PDF.js may transfer the buffer to a worker and detach it.
  const byteLength = bytes.length;
  const pdf = await pdfjs.getDocument({ data: bytes, verbosity: 0 }).promise;
  const totalPages = pdf.numPages;
  const startPage = Math.min(fromPage, totalPages);
  const requestedTo = integer(opts.toPage, 0);
  const endPage = requestedTo ? Math.min(totalPages, Math.max(startPage, requestedTo)) : totalPages;
  const readThrough = requestedTo ? endPage : Math.min(endPage, startPage + 49);
  let title = '';
  try {
    const meta = await pdf.getMetadata();
    if (typeof meta?.info?.Title === 'string') title = meta.info.Title;
  } catch { /* best-effort metadata */ }

  const pages = [];
  let remaining = maxChars;
  let observedChars = 0;
  let partial = false;
  for (let pageNumber = startPage; pageNumber <= readThrough; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    try {
      const content = await page.getTextContent();
      const text = normalizedPageText(content.items);
      observedChars += text.length;
      const offset = pageNumber === startPage ? pageOffset : 0;
      if (offset && (offset >= text.length || /[\uDC00-\uDFFF]/.test(text[offset]))) {
        throw new Error('read_pdf pageOffset no longer matches this page. Reread it without pageOffset.');
      }
      const rest = text.slice(offset);
      if (rest.length > remaining) {
        // Only split a page when even a window of its own cannot hold it.
        if (!pages.length) {
          pages.push(prefix(rest, remaining));
          partial = true;
        }
        break;
      }
      pages.push(rest);
      remaining -= rest.length;
    } finally {
      page.cleanup?.();
    }
  }

  return pdfWindow({
    success: true, title, totalPages, fromPage: startPage, byteLength,
    ...(pageOffset ? { pageOffset } : {}),
    // A short tail of a long text page is not a scanned document.
    hasExtractableText: observedChars > 100,
  }, pages, endPage, partial, { toPage: requestedTo, maxChars: opts.maxChars ? maxChars : 0 });
}

// Measure the actual JSON. Quotes and backslashes in a page can easily
// double its size. This never modifies the full text used by local readers.
export function serializePdfResult(result, limit, args) {
  if (!result?.success || !Number.isInteger(result.fromPage) || !Number.isInteger(result.toPage)
      || !Number.isInteger(result.totalPages) || !Array.isArray(result.pages) || !result.pages.length
      || !result.pages.every(page => typeof page === 'string')) return null;
  const { pages, fromPage, totalPages, toPage, continuationArgs, pageOffset } = result;
  const endPage = continuationArgs?.toPage ?? (result.hasMore ? totalPages : toPage);
  // Never turn a URL found in a PDF, or a read_page redirect, into a
  // network argument. Explicit requests must continue on the original URL.
  const opts = {
    url: result.redirectedFrom !== 'read_page' && typeof args?.url === 'string' ? args.url : '',
    toPage: args?.toPage || continuationArgs?.toPage || endPage < totalPages,
    maxChars: integer(args?.maxChars, continuationArgs?.maxChars),
  };
  const title = typeof result.title === 'string' ? result.title : '';
  const info = {
    success: true, title: prefix(title, 512), totalPages, fromPage,
    ...(title.length > 512 ? { titleTruncated: true } : {}),
    ...(pageOffset ? { pageOffset } : {}),
    hasExtractableText: result.hasExtractableText, byteLength: result.byteLength,
    method: result.method, description: result.description, note: result.note,
    redirectedFrom: result.redirectedFrom, warning: result.warning, cancelled: result.cancelled,
  };
  // Strip forged boundary tags within each string. An unfinished tag in
  // one field must not make _wrapUntrusted consume JSON up to a later '>'.
  const encode = (batch, partial) => JSON.stringify(pdfWindow(info, batch, endPage, partial, opts),
    (_key, value) => typeof value === 'string'
      ? value.replace(/<\/?untrusted_page_content\b(?:[^>]*>)?/gi, '[markup stripped]') : value);
  if (pages.length <= limit / 3 && pages.reduce((n, page) => n + page.length, 0) <= limit) {
    const full = encode(pages, !!continuationArgs?.pageOffset);
    if (full.length <= limit) return full;
  }

  // Prefer the largest prefix of complete pages. If the first page alone
  // exceeds the limit, resume inside that page using its exact text offset.
  function fit(high, build) {
    let low = 1;
    let best = '';
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      const json = build(mid);
      if (json.length <= limit) {
        best = json;
        low = mid + 1;
      } else high = mid - 1;
    }
    return best;
  }
  const whole = fit(Math.min(pages.length - 1, Math.floor(limit / 3)), count => encode(pages.slice(0, count), false));
  if (whole) return whole;
  const text = pages[0];
  const fragment = fit(Math.min(text.length - 1, limit), count => {
    const part = prefix(text, count);
    return part ? encode([part], true) : '';
  });
  return fragment || JSON.stringify({
    success: false, errorCode: 'pdf_continuation_too_large',
    error: 'PDF continuation details exceed the result limit. Open the PDF in a tab and call read_pdf without a URL.',
  });
}
