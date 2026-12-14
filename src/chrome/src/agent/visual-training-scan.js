// Serialized into the extension's isolated world. This is stricter than the
// optional model screenshot redactor. An unsupported surface loses the sample.
export function scanVisualViewport() {
  const view = window.visualViewport;
  if (!view || view.scale !== 1 || view.offsetLeft || view.offsetTop
      || document.visibilityState !== 'visible' || document.readyState !== 'complete'
      || document.querySelector('iframe,frame,embed,object,[contenteditable],textarea,'
        + 'input[type=password],input[type=file],input[type=email],input[type=tel],'
        + '[autocomplete*="password" i],[autocomplete*="cc-" i],[autocomplete*="one-time-code" i]')) return null;
  // A plain div can hide a whole sign-in form in a closed shadow tree.
  // The isolated extension context must be able to detect closed roots.
  const dom = globalThis.browser?.dom || globalThis.chrome?.dom;
  if (!dom?.openOrClosedShadowRoot && !('openOrClosedShadowRoot' in Element.prototype)) return null;
  const width = view.width, height = view.height;
  const elements = document.querySelectorAll('*');
  if (elements.length > 4000 || document.getAnimations().some(a => a.playState === 'running' && a.effect?.target?.getClientRects().length)) return null;
  const masks = [], controls = [];
  const sensitive = /password|passcode|secret|authenticator|one.?time.?code|credit.?card|card.?number|cvv|\botp\b|sign.?in|log.?in|payment|checkout|billing|banking|patient|medical|inbox|private.?message|wallet|recovery.?phrase/i;
  if (sensitive.test(document.title)) return null;
  const clip = r => {
    const x = Math.max(0, r.left), y = Math.max(0, r.top);
    const w = Math.min(width, r.right) - x, h = Math.min(height, r.bottom) - y;
    return w > 0 && h > 0 ? { x, y, w, h } : null;
  };
  const mask = rect => {
    const box = clip(rect);
    if (box) masks.push(box);
    if (masks.length > 1500) throw new Error('Mask limit');
  };
  const range = document.createRange();
  for (const el of elements) {
    // Chrome's dom API accepts only HTMLElements. Even a hidden Stop
    // button contains SVG children. Keep inspecting their paint bounds below.
    if (el.shadowRoot || el.openOrClosedShadowRoot || el.localName.includes('-')
        || (el instanceof HTMLElement && dom?.openOrClosedShadowRoot?.(el))) return null;
    if (el.matches('input') && !['hidden', 'radio', 'checkbox', 'button', 'submit', 'reset'].includes(el.type)
        && (el.value || el.type !== 'search')) return null;
    const rect = el.getBoundingClientRect();
    const box = clip(rect);
    const style = getComputedStyle(el);
    // SVG descendants can paint beyond even a zero-sized viewport. Only
    // trust the viewport mask when the SVG clips its content on both axes.
    if (el.matches('svg') && style.display !== 'none' && (style.display === 'contents'
        || style.overflowX !== 'hidden' || style.overflowY !== 'hidden')) return null;
    if (style.display === 'none' || (!el.getClientRects().length && style.display !== 'contents')) continue;
    if (el.matches('canvas,video') || !['none', 'normal'].includes(style.content)) return null;
    if (style.textShadow !== 'none' || style.filter !== 'none' || style.transform !== 'none') return null;
    // Reject generated text and images which can paint outside the host.
    for (const part of ['::before', '::after', '::marker']) {
      const pseudo = getComputedStyle(el, part);
      if (!['none', 'normal', '""'].includes(pseudo.content) || pseudo.backgroundImage !== 'none') return null;
    }
    if (style.backgroundImage !== 'none' || style.listStyleImage !== 'none' || style.borderImageSource !== 'none'
        || el.matches('img,svg,picture,select,input:not([type=checkbox]):not([type=radio])')) {
      for (const r of el.getClientRects()) mask(r);
    }
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue;
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) mask(r);
    }
    if (!box || el.matches(':disabled,[aria-disabled=true]')) continue;
    const role = el.getAttribute('role') || (el.matches('a[href]') ? 'link'
      : el.matches('button') ? 'button' : el.matches('input[type=checkbox],input[type=radio]') ? el.type : '');
    if (!['link', 'button', 'tab', 'checkbox', 'radio', 'switch', 'option', 'menuitem'].includes(role)) continue;
    const name = (el.getAttribute('aria-label') || el.innerText || '').replace(/\s+/g, ' ').trim();
    if (sensitive.test(name + ' ' + el.id)) return null;
    if (!name || name.length > 80 || box.w < 6 || box.h < 6 || el.matches('button[type=submit],button:not([type])') && el.form) continue;
    const hit = document.elementFromPoint(box.x + box.w / 2, box.y + box.h / 2);
    if (!hit || !el.contains(hit)) continue;
    const state = el.matches('input') ? String(el.checked)
      : el.getAttribute('aria-checked') ?? el.getAttribute('aria-selected') ?? el.getAttribute('aria-expanded');
    // Name and state are local identity checks only. Never serialize this
    // structure into the model request, a trace, storage or an upload.
    controls.push({ ...box, role, name, state });
    if (controls.length > 100) return null;
  }
  if (!masks.length) return null;
  return { width, height, left: view.pageLeft, top: view.pageTop, url: location.href,
    documentStart: performance.timeOrigin, masks, controls };
}
