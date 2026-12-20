// Proceedings sites also host volumes, author indexes and supplementary PDFs.
// Only opt in the individual work or its primary PDF on these exact hosts.
const NEURIPS = /^\/(?:paper_files\/)?paper\/\d{4}\/(?:hash\/[a-f0-9]{32}-Abstract(?:-[\w-]+)?\.html|file\/[a-f0-9]{32}-Paper(?:-[\w-]+)?\.pdf)$/i;
const PAPER_ROUTES = new Map([
  // Legacy volumes use x000. Newer volumes reserve paper number zero.
  ['aclanthology.org', /^\/(?:[A-Z]\d{2}-\d(?!000)\d{3}|\d{4}\.[\w-]+\.[1-9]\d*)(?:\.pdf|\/?)$/i],
  ['proceedings.mlr.press', /^\/v\d+\/([\w-]+\d{2}[a-z]+)(?:\.html|\/\1\.pdf)$/i],
  ['proceedings.neurips.cc', NEURIPS],
  ['papers.nips.cc', NEURIPS],
  ['openaccess.thecvf.com', /^\/content[\/_](?:CVPR|ICCV|WACV)_?\d{4}\/(?:html\/[^/]+_paper\.html|papers\/[^/]+_paper\.pdf)$/i],
  ['researchsquare.com', /^\/article\/rs-\d+\/v[1-9]\d*(?:\.pdf|\/?)$/i],
  ['preprints.org', /^\/manuscript\/\d{4}(?:0[1-9]|1[0-2])\.\d+(?:\/v[1-9]\d*)?\/?$/i],
  ['nber.org', /^\/(?:papers\/w\d+\/?|system\/files\/working_papers\/(w\d+)\/\1\.pdf)$/i],
  ['jamanetwork.com', /^\/journals\/[a-z]+\/fullarticle\/\d+\/?$/i],
  ['journals.aps.org', /^\/[a-z]+\/(?:abstract|pdf)\/10\.1103\/[\w.-]+$/i],
]);

export function matchesPaperRoute(host, path) {
  return PAPER_ROUTES.get(host)?.test(path) ?? false;
}

// Some article URLs lose their identity when the query is removed. Share
// the same allowlist between paper detection and locally saved source links.
export function paperLinkFromQuery(url) {
  if (!url.search) return null;
  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname;
  const params = url.searchParams;
  if (host === 'papers.ssrn.com' && path === '/sol3/papers.cfm') {
    const id = params.get('abstract_id');
    if (/^[1-9]\d{0,9}$/.test(id)) return { kind: 'publisher', params: { abstract_id: id } };
  }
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
  if ((host === 'cell.com' || host === 'thelancet.com') && path === '/action/showPdf') {
    const pii = params.get('pii');
    if (/^S\d{4}-\d{3}[\dX]\(\d{2}\)\d{5}-[\dX]$/i.test(pii)) return { kind: 'pdf', params: { pii } };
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
