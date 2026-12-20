// Some article URLs lose their identity when the query is removed. Share
// the same allowlist between paper detection and locally saved source links.
export function paperLinkFromQuery(url) {
  if (!url.search) return null;
  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname;
  const params = url.searchParams;
  if (host === 'journals.plos.org' && /^\/plos[a-z]+\/article(?:\/file)?\/?$/i.test(path)) {
    const id = params.get('id');
    if (!/^10\.1371\/journal\.[a-z]{2,16}\.\d{1,10}$/i.test(id)) return null;
    if (/\/file\/?$/i.test(path)) {
      return params.get('type') === 'printable' ? { kind: 'pdf', params: { id, type: 'printable' } } : null;
    }
    return { kind: 'publisher', params: { id } };
  }
  if (host === 'openreview.net' && /^\/(?:forum|pdf)\/?$/.test(path)) {
    const id = params.get('id');
    if (!id || !/^[\w-]{1,32}$/.test(id)) return null;
    return { kind: path.startsWith('/pdf') ? 'pdf' : 'publisher', params: { id } };
  }
  if (/(^|\.)scielo\.(?:org|br)$/.test(host) && path === '/scielo.php') {
    const script = params.get('script');
    const pid = params.get('pid');
    if (/^sci_(?:arttext|abstract|pdf)$/.test(script) && /^S\d{4}-\d{3}[\dX]\d{12,16}$/i.test(pid)) {
      return { kind: script === 'sci_pdf' ? 'pdf' : 'publisher', params: { script, pid } };
    }
  }
  return null;
}
