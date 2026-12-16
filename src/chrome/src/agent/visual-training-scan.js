// An index into this fixed vocabulary can be drawn on the *masked* copy.
// Never use a field value, page-supplied font, accessible name or raw pixels
// to render a label. Keep these phrases compatible with the worker OCR list.
export const visualLabels = Object.freeze([
  'Home', 'Back', 'Next', 'Previous', 'Search', 'Filter', 'Results', 'Help', 'Menu',
  'Open', 'Close', 'Show', 'Hide', 'Expand', 'Collapse', 'More', 'Options', 'Settings',
  'Language', 'Theme', 'Select', 'Apply', 'Cancel', 'Save', 'Edit', 'Copy', 'Clear',
  'Reset', 'Submit', 'Continue', 'Done', 'OK', 'Documentation', 'Docs', 'Index',
  'Contents', 'Tutorial', 'Reference', 'Guide', 'Download', 'Downloads', 'Numbers',
  'Library Reference', 'Language Reference', 'Python Documentation', 'Python Library Reference', 'Getting Started',
  'Geri', 'İleri', 'Sonraki', 'Önceki', 'Ara', 'Arama', 'Sonuçlar', 'Yardım', 'Menü',
  'Aç', 'Kapat', 'Göster', 'Gizle', 'Seçenekler', 'Ayarlar', 'Dil', 'Tema', 'Seç',
  'Uygula', 'İptal', 'Kaydet', 'Düzenle', 'Kopyala', 'Temizle', 'Gönder', 'Devam',
  'Tamam', 'Belgeler', 'İndir',
]);

// Both the DOM and vision paths must pass the same catalogue, including on
// Firefox versions that serialize the whole function into an isolated world.
export async function readVisualScan(api, tabId, target = null) {
  const args = [target, visualLabels];
  return api.scripting?.executeScript
    ? (await api.scripting.executeScript({ target: { tabId, frameIds: [0] }, func: scanVisualViewport, args }))[0]?.result
    : (await api.tabs.executeScript(tabId, { frameId: 0,
      code: '(' + scanVisualViewport.toString() + ')(...' + JSON.stringify(args) + ')' }))[0];
}

// Serialized into the extension's isolated world. This is stricter than the
// optional model screenshot redactor. An unsupported surface loses the sample.
export function scanVisualViewport(dom = null, labels = []) {
  const view = window.visualViewport;
  if (!view || view.scale !== 1 || view.offsetLeft || view.offsetTop
      || document.visibilityState !== 'visible' || document.readyState !== 'complete'
      || document.designMode === 'on'
      || document.querySelector('input[type=password],input[type=file],input[type=email],input[type=tel],'
        + '[autocomplete*="password" i],[autocomplete*="cc-" i],[autocomplete*="one-time-code" i]')) return null;
  // A plain div can hide a whole sign-in form in a closed shadow tree.
  // The isolated extension context must be able to detect closed roots.
  const shadow = globalThis.browser?.dom || globalThis.chrome?.dom;
  if (!shadow?.openOrClosedShadowRoot && !('openOrClosedShadowRoot' in Element.prototype)) return null;
  const width = view.width, height = view.height;
  const elements = document.querySelectorAll('*');
  if (elements.length > 4000 || document.getAnimations().some(a => a.playState === 'running' && a.effect?.target?.getClientRects().length)) return null;
  const masks = [], controls = [], states = [];
  // Exclude the word "signing" (e.g. DNSSEC signing keys) while still blocking
  // "signing in", separated sign-in labels and identifiers like signInGoogle.
  const sensitive = /password|passcode|secret|authenticator|one.?time.?code|credit.?card|card.?number|cvv|\botp\b|sign(?:in(?!g\b)|.in|(?:ing)?[\W_]+(?:(?:me|you|us|them|back|the[\W_]+user)[\W_]+){0,2}in)|log.?in|payment|checkout|billing|banking|patient|medical|inbox|private.?message|wallet|recovery.?phrase/i;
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
    return box;
  };
  // Keep opaque identities in the isolated world across both scans. An ID
  // attribute can be reused by a replacement node, and popoverTargetElement
  // can be set directly without a popovertarget attribute.
  const identity = node => {
    const ids = window[Symbol.for('webbrain.visual.nodes')] ??= new WeakMap();
    if (!ids.has(node)) ids.set(node, crypto.randomUUID());
    return ids.get(node);
  };
  const clickState = (el, role) => {
    const panel = role === 'button' && el.popoverTargetElement;
    if (panel?.isConnected && panel.ownerDocument === document && panel.hasAttribute('popover')) {
      // Firefox reports the default toggle action as an empty string.
      return { control: identity(el), target: identity(panel), action: el.popoverTargetAction || 'toggle',
        active: panel.matches(':popover-open') };
    }
    const pressed = role === 'button' && el.getAttribute('aria-pressed');
    if (pressed === 'true' || pressed === 'false') {
      return { control: identity(el), target: identity(el), action: 'toggle', active: pressed === 'true' };
    }
    return el.matches('input') ? String(el.checked)
      : el.getAttribute('aria-checked') ?? el.getAttribute('aria-selected') ?? el.getAttribute('aria-expanded');
  };
  // A DOM sample refers to one live element. Resolve the model's target in
  // the same isolated world as the accessibility tree, never in page code.
  let target, selected, fields;
  if (dom && !dom.navigation) {
    if (dom.refs) {
      const nodes = dom.refs.map(ref => window.__wb_ax_lookup?.(ref));
      target = nodes[0]?.form;
      if (!target || !nodes.every(el => el?.form === target && target.contains(el))) return null;
      fields = new Set(nodes);
      if (fields.size !== dom.refs.length) return null;
    } else if (dom.ref) target = window.__wb_ax_lookup?.(dom.ref);
    else if (dom.focused) target = document.activeElement;
    else if (dom.selector) {
      const matches = document.querySelectorAll(dom.selector);
      if (matches.length === 1) target = matches[0];
    }
    if (!target?.isConnected || target.ownerDocument !== document) return null;
  }
  const range = document.createRange();
  // Only the catalogue index survives. Use canonical casing even if the page
  // uses sentence case or capitals.
  const labelIndex = new Map(labels.map((text, i) => [text.toLowerCase(), i]));
  let captionCount = 0;
  // Computed opacity on el ignores its ancestors, so a label inside a
  // transparent container can look opaque here while painting invisibly.
  const hiddenAncestor = el => {
    for (let node = el.parentElement; node; node = node.parentElement) {
      const ancestor = getComputedStyle(node);
      if (ancestor.opacity !== '1' || ancestor.visibility !== 'visible') return true;
    }
    return false;
  };
  const effectivelyInvisible = node => {
    for (let current = node; current; current = current.parentElement) {
      if (parseFloat(getComputedStyle(current).opacity) === 0) return true;
    }
    return false;
  };
  // Transparent paint can leave visibility and opacity untouched while the
  // glyphs never reach the screenshot.
  const transparentPaint = value => {
    if (!value) return false;
    if (value === 'transparent') return true;
    const fn = value.match(/^[a-z]+\((.+)\)$/)?.[1];
    if (!fn) return false;
    const slash = fn.indexOf('/');
    const alpha = slash >= 0 ? fn.slice(slash + 1).trim()
      : (/^rgba?|^hsla?/.test(value) && fn.split(',').length === 4 ? fn.split(',').at(-1).trim() : null);
    return alpha !== null && parseFloat(alpha) === 0;
  };
  // Layout bounds ignore clipping. A range can report its full size while
  // clip-path, a mask or an overflow edge hides part of the text.
  const clippedLabel = (el, rect) => {
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.clipPath !== 'none' || style.maskImage !== 'none' || style.clip !== 'auto'
          || !['', 'none'].includes(style.getPropertyValue('-webkit-mask-image'))) return true;
      const box = node.getBoundingClientRect();
      const left = box.left + (node.clientLeft || 0), top = box.top + (node.clientTop || 0);
      const right = left + (node.clientWidth ?? box.width), bottom = top + (node.clientHeight ?? box.height);
      if ((style.overflowX !== 'visible' && (rect.left < left - 1 || rect.right > right + 1))
          || (style.overflowY !== 'visible' && (rect.top < top - 1 || rect.bottom > bottom + 1))) return true;
    }
    return false;
  };
  // Hit testing skips pointer-events:none overlays, so elementsFromPoint
  // cannot prove a label is visible. A painted element covering the centre
  // of the range disqualifies the caption only when it paints above el:
  // a background layer behind a positioned label is not an occluder.
  const paintLayer = style => {
    const z = style.zIndex === 'auto' ? 0 : parseInt(style.zIndex, 10) || 0;
    if (style.position !== 'static') {
      if (style.zIndex !== 'auto' && z < 0) return { layer: 0, z };
      if (style.zIndex !== 'auto' && z > 0) return { layer: 5, z };
      return { layer: 4, z: 0 };
    }
    if (style.float !== 'none') return { layer: 2, z: 0 };
    return { layer: style.display.startsWith('inline') ? 3 : 1, z: 0 };
  };
  const paintsAbove = (other, el) => {
    const elPath = [], otherPath = [];
    for (let node = el; node; node = node.parentElement) elPath.push(node);
    for (let node = other; node; node = node.parentElement) otherPath.push(node);
    const otherSet = new Set(otherPath);
    const common = elPath.find(node => otherSet.has(node));
    if (!common) return true;
    const elChild = elPath[elPath.indexOf(common) - 1];
    const otherChild = otherPath[otherPath.indexOf(common) - 1];
    if (!elChild || !otherChild || elChild === otherChild) return false;
    const above = paintLayer(getComputedStyle(otherChild)), below = paintLayer(getComputedStyle(elChild));
    if (above.layer !== below.layer) return above.layer > below.layer;
    if ((above.layer === 0 || above.layer === 5) && above.z !== below.z) return above.z > below.z;
    return !!(otherChild.compareDocumentPosition(elChild) & Node.DOCUMENT_POSITION_PRECEDING);
  };
  const pseudoAbove = (other, part, pseudo, el) => {
    if (pseudo.position === 'static') return other === el ? part === '::after' : paintsAbove(other, el);
    const z = pseudo.zIndex === 'auto' ? 0 : parseInt(pseudo.zIndex, 10) || 0;
    if (other === el) return z >= 0;
    if (other.contains(el)) {
      let child = el;
      while (child.parentElement !== other) child = child.parentElement;
      const pseudoLayer = paintLayer(pseudo), childLayer = paintLayer(getComputedStyle(child));
      if (pseudoLayer.layer !== childLayer.layer) return pseudoLayer.layer > childLayer.layer;
      if ((pseudoLayer.layer === 0 || pseudoLayer.layer === 5) && pseudoLayer.z !== childLayer.z)
        return pseudoLayer.z > childLayer.z;
      return part === '::after';
    }
    return z >= 0 && paintsAbove(other, el);
  };
  const pseudoCoversCenter = (other, part, pseudo, el, rect, x, y) => {
    // In-flow pseudo boxes lay out outside the label text range.
    if (pseudo.position === 'static') return false;
    let cbNode = null;
    if (pseudo.position === 'absolute') {
      for (let node = other; node; node = node.parentElement) {
        if (getComputedStyle(node).position !== 'static') { cbNode = node; break; }
      }
    }
    const cbBox = cbNode ? cbNode.getBoundingClientRect() : { width: innerWidth, height: innerHeight };
    const cbLeft = cbNode ? cbBox.left + (cbNode.clientLeft || 0) : 0;
    const cbTop = cbNode ? cbBox.top + (cbNode.clientTop || 0) : 0;
    const cbWidth = cbNode ? (cbNode.clientWidth ?? cbBox.width) : innerWidth;
    const cbHeight = cbNode ? (cbNode.clientHeight ?? cbBox.height) : innerHeight;
    const px = value => typeof value === 'string' && value.endsWith('px') ? parseFloat(value) : null;
    const hostBox = other.getBoundingClientRect(), hostStyle = getComputedStyle(other);
    const hostLeft = hostBox.left + (other.clientLeft || 0) + (parseFloat(hostStyle.paddingLeft) || 0);
    const hostRight = hostBox.right - ((other.clientWidth != null ? hostBox.width - other.clientWidth : 0))
      - (parseFloat(hostStyle.paddingRight) || 0);
    const hostTop = hostBox.top + (other.clientTop || 0) + (parseFloat(hostStyle.paddingTop) || 0);
    const hostBottom = hostBox.bottom - ((other.clientHeight != null ? hostBox.height - other.clientHeight : 0))
      - (parseFloat(hostStyle.paddingBottom) || 0);
    const resolve = (start, end, size, cbStart, cbSize, fallback) => {
      if (start !== null && size !== null) return [cbStart + start, cbStart + start + size];
      if (start !== null && end !== null) return [cbStart + start, cbStart + cbSize - end];
      if (end !== null && size !== null) return [cbStart + cbSize - end - size, cbStart + cbSize - end];
      if (size !== null) return [fallback, fallback + size];
      return [cbStart, cbStart + cbSize];
    };
    const width = px(pseudo.width), height = px(pseudo.height);
    const [x1, x2] = resolve(px(pseudo.left), px(pseudo.right), width, cbLeft, cbWidth,
      part === '::before' ? hostLeft : (other === el ? rect.right : hostRight - (width || 0)));
    const [y1, y2] = resolve(px(pseudo.top), px(pseudo.bottom), height, cbTop, cbHeight,
      part === '::before' ? hostTop : (other === el ? rect.bottom : hostBottom - (height || 0)));
    return x >= x1 && x <= x2 && y >= y1 && y <= y2;
  };
  const occludedLabel = (el, rect) => {
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    for (const other of elements) {
      const box = other.getBoundingClientRect();
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) continue;
      for (const part of ['::before', '::after']) {
        const pseudo = getComputedStyle(other, part);
        const generates = pseudo.display !== 'none' && !['none', 'normal'].includes(pseudo.content);
        const painted = generates && pseudo.visibility === 'visible' && pseudo.opacity !== '0'
          && !effectivelyInvisible(other)
          && ((!transparentPaint(pseudo.color) && pseudo.content !== '""')
            || !transparentPaint(pseudo.backgroundColor) || pseudo.backgroundImage !== 'none'
            || pseudo.boxShadow !== 'none');
        if (painted && pseudoAbove(other, part, pseudo, el)
            && pseudoCoversCenter(other, part, pseudo, el, rect, x, y)) return true;
      }
      if (other === el || el.contains(other) || other.contains(el)) continue;
      const style = getComputedStyle(other);
      if (style.visibility !== 'visible' || effectivelyInvisible(other)) continue;
      const painted = !transparentPaint(style.backgroundColor) || style.backgroundImage !== 'none'
          || style.boxShadow !== 'none'
          || other.matches('img,picture,video,canvas,svg,iframe,input,textarea,select,embed,object')
          || (!transparentPaint(style.color)
            && !transparentPaint(style.getPropertyValue('-webkit-text-fill-color'))
            && [...other.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()));
      if (painted && paintsAbove(other, el)) return true;
    }
    return false;
  };
  // The mask remains mandatory. At most one static caption can decorate a
  // fully visible, single-line control or heading. Never match substrings.
  const markLabel = (el, node, rect, box, style) => {
    if (!box || captionCount >= 100 || el.childNodes.length !== 1 || node.length > 64) return;
    const caption = labelIndex.get(node.data.trim().toLowerCase());
    if (caption === undefined || !el.matches('a[href],button,h1,h2,h3,h4,h5,h6')
        || style.visibility !== 'visible' || style.opacity !== '1' || hiddenAncestor(el)
        || transparentPaint(style.color)
        || transparentPaint(style.getPropertyValue('-webkit-text-fill-color')) || clippedLabel(el, rect)
        || occludedLabel(el, rect)
        || style.writingMode !== 'horizontal-tb' || style.textTransform !== 'none'
        || rect.left < 0 || rect.top < 0 || rect.right > width || rect.bottom > height
        || rect.height < 10 || rect.height > 64 || rect.width < 12
        || el.closest('dialog,[role=dialog],[role=alertdialog],[role=textbox],[aria-hidden=true],[inert],[hidden],[contenteditable],label,[aria-disabled=true],:disabled')) return;
    const ariaLabel = el.getAttribute('aria-label');
    if ((ariaLabel && ariaLabel !== node.data.trim())
        || el.hasAttribute('aria-labelledby') || sensitive.test(el.id)
        || document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2) !== el) return;
    box.caption = caption;
    captionCount++;
  };
  // querySelectorAll returns parents before their children. An empty rect
  // alone proves nothing (display:contents, overflow or an offscreen host).
  const hidden = new WeakSet();
  let filled = true;
  for (const el of elements) {
    // Chrome's dom API accepts only HTMLElements. Even a hidden Stop
    // button contains SVG children. Keep inspecting their paint bounds below.
    if (el.shadowRoot || el.openOrClosedShadowRoot
        || (el instanceof HTMLElement && shadow?.openOrClosedShadowRoot?.(el))) return null;
    // Vision and DOM captures use the same sensitive-field checks and mask
    // the entire native control. Never send field values or placeholder text.
    const field = el.matches('textarea,select,input:not([type]),input[type=text],input[type=search]');
    if (field) {
      // Reject sensitive controls even if the current step targets a different element.
      const labelRefs = el.getAttribute('aria-labelledby')?.trim().split(/\s+/) || [];
      if (labelRefs.length > 12) return null;
      const hints = [el.id, el.name, el.title, el.placeholder, el.getAttribute('aria-label'),
        ...labelRefs.map(id => document.getElementById(id)?.textContent),
        ...Array.from(el.labels || [], label => label.textContent)].join(' ');
      // A field requesting a signing key can hold credentials.
      if (sensitive.test(hints) || /email|e-mail|phone|passphrase|passwd|pin\b|card|token|api.?key|signing|address|birth|ssn|parola|şifre|telefon/i.test(hints)
          || !['', 'on', 'off'].includes(el.autocomplete) || el.hasAttribute('list')) return null;
    } else if (el.matches('input') && !['hidden', 'radio', 'checkbox', 'button', 'submit', 'reset'].includes(el.type)
        && (el.value || el.type !== 'search')) return null;
    const style = getComputedStyle(el);
    if (style.display === 'none' || hidden.has(el.parentElement)) {
      hidden.add(el);
      if (!el.getClientRects().length) continue;
      return null;
    }
    if (el.localName.includes('-') || el.matches('iframe,frame,embed,object,[contenteditable]:not([contenteditable="false" i])')
        || (field && style.display === 'contents')) return null;
    const box = clip(el.getBoundingClientRect());
    // SVG descendants can paint beyond even a zero-sized viewport. Only
    // trust the viewport mask when the SVG clips its content on both axes.
    if (el.matches('svg') && (style.display === 'contents'
        || style.overflowX !== 'hidden' || style.overflowY !== 'hidden')) return null;
    if (!el.getClientRects().length && style.display !== 'contents') continue;
    if (el.matches('canvas,video') || !['none', 'normal'].includes(style.content)) return null;
    if (style.textShadow !== 'none' || style.filter !== 'none' || style.transform !== 'none') return null;
    // Reject generated text and images which can paint outside the host.
    for (const part of ['::before', '::after', '::marker']) {
      const pseudo = getComputedStyle(el, part);
      if (!['none', 'normal', '""'].includes(pseudo.content) || pseudo.backgroundImage !== 'none') return null;
    }
    if (style.backgroundImage !== 'none' || style.listStyleImage !== 'none' || style.borderImageSource !== 'none'
        || el.matches('img,svg,picture,select,textarea,input:not([type=checkbox]):not([type=radio])')) {
      for (const r of el.getClientRects()) mask(r);
    }
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue;
      range.selectNodeContents(node);
      const rects = range.getClientRects();
      for (const r of rects) {
        const region = mask(r);
        if (rects.length === 1) markLabel(el, node, r, region, style);
      }
    }
    if (!box || el.matches(':disabled,[aria-disabled=true]')) continue;
    const role = field ? (el.matches('select') ? 'combobox' : 'textbox') : el.getAttribute('role') || (el.matches('a[href]') ? 'link'
      : el.matches('button') ? 'button' : el.matches('input[type=checkbox],input[type=radio]') ? el.type : '');
    if (!field && !['link', 'button', 'tab', 'checkbox', 'radio', 'switch', 'option', 'menuitem'].includes(role)) continue;
    const name = field ? '' : (el.getAttribute('aria-label') || el.innerText || '').replace(/\s+/g, ' ').trim();
    if (sensitive.test(name + ' ' + el.id)) {
      // A public index can link to a separate sign-in page. Only ignore a
      // plain navigation link, never a form, dialog, or the requested target.
      if (el !== target && role === 'link' && el.matches('a[href]') && el.protocol === 'https:'
          && !el.childElementCount && !el.closest('form,dialog,[role=dialog],[role=alertdialog]')
          && /^(?:sign|log)[ -]?in$/i.test(name) && (!el.id || /^(?:sign|log)[-_]?in$/i.test(el.id))) {
        for (const rect of el.getClientRects()) mask(rect);
        continue;
      }
      return null;
    }
    if ((!dom && !name) || name.length > 80 || box.w < 6 || box.h < 6 || el.matches('button[type=submit],button:not([type])') && el.form) continue;
    const hit = document.elementFromPoint(box.x + box.w / 2, box.y + box.h / 2);
    if (!hit || !el.contains(hit)) continue;
    // Name and state are local identity checks only. Never serialize this
    // structure into the model request, a trace, storage or an upload.
    const status = field ? (el.matches('select') ? el.selectedIndex : Boolean(el.value)) : clickState(el, role);
    states.push(status);
    if (fields?.has(el)) {
      if (!field || el.readOnly || el.multiple) return null;
      fields.delete(el);
      if (el.matches('select') ? status < 0 : !status) filled = false;
    }
    if (!fields && el === target) {
      const ref = dom.ref || window.__wb_ax_ref?.(el);
      if (!ref || window.__wb_ax_lookup?.(ref) !== el || el.readOnly || el.multiple) return null;
      selected = { ref, index: controls.length,
        state: status,
        href: el.matches('a[href]') ? el.href : undefined };
    }
    controls.push(dom ? { ...box, role } : { ...box, role, name, state: status });
    // Keep all controls for local overlap and identity checks. Reduce the
    // wire payload only after verifying an unambiguous action.
    if (controls.length > 512) return null;
  }
  if (fields) {
    // V1 has a single target. Only use a real visible form, never an
    // invented rectangle spanning unrelated controls.
    const box = clip(target.getBoundingClientRect());
    const ref = window.__wb_ax_ref?.(target);
    if (fields.size || !box || !ref || window.__wb_ax_lookup?.(ref) !== target || controls.length >= 512) return null;
    selected = { ref, index: controls.length, state: filled };
    controls.push({ ...box, role: 'other' });
  }
  if (!masks.length || (target && !selected)) return null;
  // A single short-lived, isolated-world generation. Never trust a URL
  // or identical rectangles alone (e.g. a replaced DOM node at the same
  // position). A change followed by a revert also invalidates the frame.
  const key = Symbol.for('webbrain.visual.generation');
  let generation = window[key];
  if (generation) generation.flush();
  if (!window[key]) {
    const controller = new AbortController();
    const invalidate = () => {
      observer.disconnect();
      controller.abort();
      clearTimeout(timer);
      if (window[key] === generation) delete window[key];
    };
    const changed = records => {
      for (const record of records) {
        let node = record.target;
        while (node && !window.__wbPageMonitorDecorations?.has(node)) node = node.parentNode;
        if (!node) return invalidate();
      }
    };
    const observer = new MutationObserver(changed);
    const timer = setTimeout(invalidate, 8000);
    generation = window[key] = { id: crypto.randomUUID(), flush: () => changed(observer.takeRecords()) };
    observer.observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
    for (const type of ['pagehide','visibilitychange','resize','scroll','input','change','focusin','focusout','load','pointerdown','pointermove']) {
      window.addEventListener(type, invalidate, { capture: true, passive: true, signal: controller.signal });
    }
  }
  return { width, height, left: view.pageLeft, top: view.pageTop, url: location.href,
    documentStart: performance.timeOrigin, masks, controls, states,
    generation: generation.id, dpr: window.devicePixelRatio, innerWidth, innerHeight,
    ...(dom ? { selected } : {}) };
}
