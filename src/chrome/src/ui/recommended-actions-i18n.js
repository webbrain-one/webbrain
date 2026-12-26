// Lightweight translator bridge so recommended-actions.js can be imported by
// both UI pages (with full i18n.js) and MV3 service workers (where top-level
// await in i18n.js is disallowed).
const FALLBACK_STRINGS = Object.freeze({
  'sp.recommended.audio_only': 'Audio only',
  'sp.recommended.video_max': 'Video up to {height}p',
  'sp.recommended.share.label': 'Share this…',
  'sp.recommended.share.on': 'Share this on {outlet}',
  'sp.recommended.paper_baselines': 'Chart results against top baselines',
  'sp.recommended.paper_reproduction': 'Make a reproduction checklist',
  'sp.recommended.paper_reading_path': 'Build a five-paper reading path',
  'sp.recommended.paper_followups': 'Who tested or challenged the main claim?',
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
