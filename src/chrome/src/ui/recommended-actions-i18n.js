// Lightweight translator bridge so recommended-actions.js can be imported by
// both UI pages (with full i18n.js) and MV3 service workers (where top-level
// await in i18n.js is disallowed).
const FALLBACK_STRINGS = Object.freeze({
  'sp.recommended.audio_only': 'Audio only',
  'sp.recommended.video_max': 'Video up to {height}p',
  'sp.recommended.share.label': 'Share this…',
  'sp.recommended.share.on': 'Share this on {outlet}',
  'sp.recommended.paper_summary': 'Summarize this paper',
  'sp.recommended.paper_authors': 'Research the authors',
  'sp.recommended.paper_status': 'Check retraction & status',
  'sp.recommended.paper_cite': 'Get citation & BibTeX',
  'sp.recommended.paper_related': 'Find related & citing papers',
  'sp.recommended.paper_code': 'Find code & datasets',
  'sp.recommended.paper_baselines': 'Chart results against top baselines',
  'sp.recommended.paper_reproduction': 'Make a reproduction checklist',
  'sp.recommended.paper_reading_path': 'Build a five-paper reading path',
  'sp.recommended.paper_followups': 'Who tested or challenged the main claim?',
  'sp.recommended.paper_review': 'Review this paper',
  'sp.recommended.paper_verify': 'Verify citations',
  'sp.recommended.paper_audit': 'Check the paper’s code',
  'sp.recommended.paper_compare': 'Compare two papers',
  'sp.recommended.lit_topic': 'Find papers on a topic',
  'sp.recommended.lit_author': 'Find papers by author',
  'sp.recommended.lit_deep': 'Review the evidence in depth',
  'sp.recommended.lit_draft': 'Draft a literature review',
});

let translator = (key, params) => {
  let s = FALLBACK_STRINGS[key] || key;
  if (params) {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (params[k] != null ? String(params[k]) : `{${k}}`));
  }
  return s;
};

export function setRecommendedActionsTranslator(fn) {
  if (typeof fn === 'function') translator = fn;
}

export function t(key, params) {
  return translator(key, params);
}
