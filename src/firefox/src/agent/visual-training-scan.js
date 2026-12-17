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
  'New', 'Newest', 'Past', 'Top', 'Ask', 'Jobs', 'News', 'Comments', 'Comment', 'Reply',
  'Parent', 'Context', 'Favorite', 'Unfavorite', 'Share', 'Report', 'Flag', 'Read more',
  'Add comment', 'Post comment', 'Sort by', 'View all', 'About', 'Contact', 'Feedback',
  'Yeni', 'Yorumlar', 'Yorum', 'Yanıtla', 'Paylaş', 'Tümünü göster', 'Daha fazla', 'Hakkında',
  'Forward', 'Find', 'Toggle', 'Less', 'Light', 'Dark', 'Auto', 'Default', 'Choose', 'Paste',
  'Yes', 'No', 'On', 'Off', 'Version', 'Library', 'Browser', 'Welcome', 'Sayfa', 'Otomatik', 'Sürüm',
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
  const masks = [], controls = [], states = [], textTargets = [];
  // Exclude the word "signing" (e.g. DNSSEC signing keys) while still blocking
  // "signing in", separated sign-in labels and identifiers like signInGoogle.
  const sensitive = /password|passcode|secret(?!ar(?:y|ies)\b)|authenticator|one.?time.?code|credit.?card|card.?number|cvv|\botp\b|sign(?:in(?!g\b)|.in|(?:ing)?[\W_]+(?:(?:me|you|us|them|back|the[\W_]+user)[\W_]+){0,2}in)|log(?:in|(?:ging)?[\W_]+(?:(?:me|you|us|them|back|the[\W_]+user)[\W_]+){0,2}in(?!dex(?:es)?\b))|payment|checkout|billing|banking|patient|medical|inbox|private.?message|wallet|recovery.?phrase/i;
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
  const isFlexGridItem = node => {
    const display = node.parentElement ? getComputedStyle(node.parentElement).display : '';
    return ['flex', 'inline-flex', 'grid', 'inline-grid'].includes(display);
  };
  const paintLayer = (style, stacking = false, flexGridItem = false) => {
    const z = style.zIndex === 'auto' ? 0 : parseInt(style.zIndex, 10) || 0;
    if (style.position !== 'static' || flexGridItem) {
      if (style.zIndex !== 'auto' && z < 0) return { layer: 0, z };
      if (style.zIndex !== 'auto' && z > 0) return { layer: 5, z };
      return { layer: 4, z: 0 };
    }
    if (stacking) return { layer: 4, z: 0 };
    if (style.float !== 'none') return { layer: 2, z: 0 };
    return { layer: style.display.startsWith('inline') ? 3 : 1, z: 0 };
  };
  const createsStackingContext = node => {
    const style = getComputedStyle(node);
    return style.position === 'fixed' || style.position === 'sticky'
      || ((style.position !== 'static' || isFlexGridItem(node)) && style.zIndex !== 'auto')
      || parseFloat(style.opacity) < 1 || style.transform !== 'none' || style.filter !== 'none'
      || style.clipPath !== 'none' || style.maskImage !== 'none'
      || /\b(?:paint|strict|content)\b/.test(style.contain || '');
  };
  // The participant in the common ancestor's stacking context: the highest
  // stacking-context ancestor-or-self below it, or the element itself when
  // no ancestor up to the common ancestor creates one. A plain static
  // wrapper does not hide a positioned descendant's z-index.
  const stackingParticipant = (node, common) => {
    let participant = node, stacking = false, positioned = null;
    for (let current = node; current && current !== common; current = current.parentElement) {
      if (createsStackingContext(current)) { participant = current; stacking = true; }
      else if (getComputedStyle(current).position !== 'static') positioned = current;
    }
    // A positioned z-index:auto ancestor groups its in-flow descendants at
    // its own paint layer even though it creates no stacking context.
    return positioned && !stacking ? { node: positioned, stacking: false } : { node: participant, stacking };
  };
  const paintsAbove = (other, el) => {
    const elPath = [], otherPath = [];
    for (let node = el; node; node = node.parentElement) elPath.push(node);
    for (let node = other; node; node = node.parentElement) otherPath.push(node);
    const otherSet = new Set(otherPath);
    const common = elPath.find(node => otherSet.has(node));
    if (!common) return true;
    const elPart = stackingParticipant(el, common), otherPart = stackingParticipant(other, common);
    if (elPart.node === otherPart.node) return false;
    const above = paintLayer(getComputedStyle(otherPart.node), otherPart.stacking, isFlexGridItem(otherPart.node));
    const below = paintLayer(getComputedStyle(elPart.node), elPart.stacking, isFlexGridItem(elPart.node));
    if (above.layer !== below.layer) return above.layer > below.layer;
    if ((above.layer === 0 || above.layer === 5) && above.z !== below.z) return above.z > below.z;
    return !!(otherPart.node.compareDocumentPosition(elPart.node) & Node.DOCUMENT_POSITION_PRECEDING);
  };
  const pseudoAbove = (other, part, pseudo, el) => {
    if (pseudo.position === 'static') return other === el ? part === '::after' : paintsAbove(other, el);
    const z = pseudo.zIndex === 'auto' ? 0 : parseInt(pseudo.zIndex, 10) || 0;
    if (other === el) return z >= 0;
    if (other.contains(el)) {
      let child = el;
      while (child.parentElement !== other) child = child.parentElement;
      const pseudoLayer = paintLayer(pseudo), childLayer = paintLayer(getComputedStyle(child), false, isFlexGridItem(child));
      if (pseudoLayer.layer !== childLayer.layer) return pseudoLayer.layer > childLayer.layer;
      if ((pseudoLayer.layer === 0 || pseudoLayer.layer === 5) && pseudoLayer.z !== childLayer.z)
        return pseudoLayer.z > childLayer.z;
      return part === '::after';
    }
    return z >= 0 && paintsAbove(other, el);
  };
  // Returns true/false when the clip shape can be evaluated at the point,
  // or null when the shape is not resolvable here (assume it still covers).
  const clipContainsPoint = (value, box, x, y) => {
    const match = typeof value === 'string' && value.match(/^([a-z]+)\((.*)\)$/i);
    if (!match) return null;
    const shape = match[1].toLowerCase();
    const length = (token, basis) => {
      if (token == null) return null;
      if (token.endsWith('%')) return parseFloat(token) / 100 * basis;
      const parsed = parseFloat(token);
      return Number.isNaN(parsed) ? null : parsed;
    };
    const position = tokens => {
      let pxPos = box.left + box.width / 2, pyPos = box.top + box.height / 2;
      let xSet = false, ySet = false;
      const offsets = { left: [box.left, 1], right: [box.right, -1], top: [box.top, 1], bottom: [box.bottom, -1] };
      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i], next = tokens[i + 1];
        const apply = (axis, base, sign) => {
          const offset = next && !['left', 'right', 'top', 'bottom', 'center'].includes(next)
            ? length(next, axis === 'x' ? box.width : box.height) : 0;
          if (offset !== null) i++;
          if (axis === 'x') { pxPos = base + sign * (offset || 0); xSet = true; }
          else { pyPos = base + sign * (offset || 0); ySet = true; }
        };
        if (token === 'left') apply('x', box.left, 1);
        else if (token === 'right') apply('x', box.right, -1);
        else if (token === 'top') apply('y', box.top, 1);
        else if (token === 'bottom') apply('y', box.bottom, -1);
        else if (token === 'center') { if (!xSet) { pxPos = box.left + box.width / 2; xSet = true; } else { pyPos = box.top + box.height / 2; ySet = true; } }
        else if (!xSet) { const parsed = length(token, box.width); if (parsed === null) return null; pxPos = box.left + parsed; xSet = true; }
        else if (!ySet) { const parsed = length(token, box.height); if (parsed === null) return null; pyPos = box.top + parsed; ySet = true; }
        else return null;
      }
      return [pxPos, pyPos];
    };
    const [main, at] = match[2].split(/\s+at\s+/);
    if (shape === 'inset') {
      const tokens = main.trim().split(/\s+/).filter(token => token !== 'round');
      const roundAt = tokens.indexOf('round');
      // Shorthand order is top, right, bottom, left; percentages for top/bottom
      // resolve against height, for left/right against width.
      const raw = (roundAt >= 0 ? tokens.slice(0, roundAt) : tokens).slice(0, 4);
      const top = length(raw[0], box.height), right = length(raw[1] ?? raw[0], box.width);
      const bottom = length(raw[2] ?? raw[0], box.height), left = length(raw[3] ?? raw[1] ?? raw[0], box.width);
      if ([top, right, bottom, left].includes(null)) return null;
      return x >= box.left + left && x <= box.right - right && y >= box.top + top && y <= box.bottom - bottom;
    }
    if (shape === 'circle' || shape === 'ellipse') {
      const center = at ? position(at.trim().split(/\s+/)) : [box.left + box.width / 2, box.top + box.height / 2];
      if (!center) return null;
      const [cx, cy] = center;
      const tokens = main.trim().split(/\s+/);
      const side = (which, axis) => {
        const distances = axis === 'x' ? [cx - box.left, box.right - cx] : [cy - box.top, box.bottom - cy];
        return which === 'closest-side' ? Math.min(...distances) : Math.max(...distances);
      };
      let rx, ry;
      if (shape === 'circle') {
        const token = tokens[0];
        if (token === 'closest-side' || token === 'farthest-side') {
          const dx = side(token, 'x'), dy = side(token, 'y');
          rx = ry = token === 'closest-side' ? Math.min(dx, dy) : Math.max(dx, dy);
        } else {
          rx = ry = length(token, Math.sqrt((box.width ** 2 + box.height ** 2) / 2));
        }
      } else {
        rx = tokens[0] === 'closest-side' || tokens[0] === 'farthest-side' ? side(tokens[0], 'x') : length(tokens[0], box.width);
        ry = tokens[1] === 'closest-side' || tokens[1] === 'farthest-side' ? side(tokens[1], 'y') : length(tokens[1], box.height);
      }
      if (rx === null || ry === null || (rx || 0) === 0 || (ry || 0) === 0)
        return (rx === null || ry === null) ? null : ((x - cx) ** 2 + (y - cy) ** 2) === 0;
      return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    }
    if (shape === 'polygon') {
      const points = main.split(',').map(point => point.trim().split(/\s+/))
        .filter(tokens => tokens.length === 2 && !['evenodd', 'nonzero'].includes(tokens[0]));
      const coords = points.map(([tx, ty]) => [length(tx, box.width), length(ty, box.height)]);
      if (!coords.length || coords.some(([pxPos, pyPos]) => pxPos === null || pyPos === null)) return null;
      const abs = coords.map(([pxPos, pyPos]) => [box.left + pxPos, box.top + pyPos]);
      let inside = false;
      for (let i = 0, j = abs.length - 1; i < abs.length; j = i++) {
        const [xi, yi] = abs[i], [xj, yj] = abs[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }
    if (shape === 'rect' || shape === 'xywh') {
      const tokens = main.trim().split(/\s+/).filter(token => token !== 'round');
      if (shape === 'rect') {
        const [top, right, bottom, left] = tokens.map((token, i) => length(token, i < 2 ? box.height : box.width));
        if ([top, right, bottom, left].includes(undefined) || [top, right, bottom, left].includes(null)) return null;
        return x >= box.left + left && x <= box.left + right && y >= box.top + top && y <= box.top + bottom;
      }
      const [pxPos, pyPos, w, h] = tokens.map((token, i) => length(token, i % 2 ? box.height : box.width));
      if ([pxPos, pyPos, w, h].includes(null)) return null;
      return x >= box.left + pxPos && x <= box.left + pxPos + w && y >= box.top + pyPos && y <= box.top + pyPos + h;
    }
    return null;
  };
  const occluderClipped = (other, x, y) => {
    for (let node = other; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (node !== other) {
        const box = node.getBoundingClientRect();
        const left = box.left + (node.clientLeft || 0), top = box.top + (node.clientTop || 0);
        const right = left + (node.clientWidth ?? box.width), bottom = top + (node.clientHeight ?? box.height);
        if ((style.overflowX !== 'visible' && (x < left || x > right))
            || (style.overflowY !== 'visible' && (y < top || y > bottom))) return true;
      }
      if (style.clipPath !== 'none'
          && clipContainsPoint(style.clipPath, node.getBoundingClientRect(), x, y) === false) return true;
    }
    return false;
  };
  const shadowCoversPoint = (value, box, x, y, transparentSurface) => {
    if (!value || value === 'none') return false;
    const parts = [];
    let depth = 0, current = '';
    for (const ch of value) {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { parts.push(current); current = ''; } else current += ch;
    }
    parts.push(current);
    for (const part of parts) {
      if (part.includes('transparent')) continue;
      const color = part.match(/rgba\(([^)]*)\)/);
      if (color && parseFloat(color[1].split(',').at(-1)) === 0) continue;
      const lengths = part.match(/-?\d+(?:\.\d+)?px/g)?.map(v => parseFloat(v)) || [];
      const [ox = 0, oy = 0, blur = 0, spread = 0] = lengths;
      if (part.includes('inset')) {
        const hole = { left: box.left + spread + ox - blur, right: box.right - spread + ox + blur,
          top: box.top + spread + oy - blur, bottom: box.bottom - spread + oy + blur };
        if (x < hole.left || x > hole.right || y < hole.top || y > hole.bottom) return true;
      } else {
        const rect = { left: box.left + ox - spread - blur, right: box.right + ox + spread + blur,
          top: box.top + oy - spread - blur, bottom: box.bottom + oy + spread + blur };
        const insideRect = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        const insideBox = x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
        if (insideRect && !insideBox) return true;
      }
    }
    return false;
  };
  const pseudoCoversCenter = (other, part, pseudo, el, rect, x, y) => {
    // In-flow pseudo boxes lay out outside the label text range.
    if (pseudo.position === 'static') return null;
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
    if (x < x1 || x > x2 || y < y1 || y > y2) return null;
    if (pseudo.clipPath !== 'none'
        && clipContainsPoint(pseudo.clipPath, { left: x1, top: y1, width: x2 - x1, height: y2 - y1 }, x, y) === false) return null;
    return [x1, y1, x2, y2];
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
            || !transparentPaint(pseudo.backgroundColor) || pseudo.backgroundImage !== 'none');
        const interval = pseudoCoversCenter(other, part, pseudo, el, rect, x, y);
        if (interval && pseudoAbove(other, part, pseudo, el) && !occluderClipped(other, x, y)) {
          const intervalBox = { left: interval[0], top: interval[1], right: interval[2], bottom: interval[3] };
          const shadowPainted = generates && pseudo.visibility === 'visible' && pseudo.opacity !== '0'
            && !effectivelyInvisible(other)
            && shadowCoversPoint(pseudo.boxShadow, intervalBox, x, y,
              transparentPaint(pseudo.backgroundColor) && pseudo.backgroundImage === 'none');
          if (painted || shadowPainted) return true;
        }
      }
      if (other === el || el.contains(other) || other.contains(el)) continue;
      const style = getComputedStyle(other);
      if (style.visibility !== 'visible' || effectivelyInvisible(other)) continue;
      const surfacePainted = !transparentPaint(style.backgroundColor) || style.backgroundImage !== 'none'
          || other.matches('img,picture,video,canvas,svg,iframe,input,textarea,select,embed,object');
      let textPainted = false;
      if (!surfacePainted && !transparentPaint(style.color)
          && !transparentPaint(style.getPropertyValue('-webkit-text-fill-color'))) {
        for (const node of other.childNodes) {
          if (node.nodeType !== 3 || !node.textContent.trim()) continue;
          const textRange = document.createRange();
          textRange.selectNodeContents(node);
          for (const textRect of textRange.getClientRects()) {
            if (x >= textRect.left - 1 && x <= textRect.right + 1
                && y >= textRect.top - 1 && y <= textRect.bottom + 1) textPainted = true;
          }
        }
      }
      const shadowPainted = shadowCoversPoint(style.boxShadow, box, x, y,
        transparentPaint(style.backgroundColor) && style.backgroundImage === 'none');
      const painted = surfacePainted || textPainted || shadowPainted;
      if (painted && paintsAbove(other, el) && !occluderClipped(other, x, y)) return true;
    }
    return false;
  };
  // The mask remains mandatory. At most one static caption can decorate a
  // fully visible, single-line control or heading. Never match substrings.
  const markLabel = (el, node, rect, box, style) => {
    if (!box || captionCount >= 100 || el.childNodes.length !== 1 || node.length > 64) return;
    const caption = labelIndex.get(node.data.trim().toLowerCase());
    if (caption === undefined) return;
    // A single text-only span is common inside links and buttons. Check both
    // paints; never promote part of a composite or multiply named control.
    const control = el.matches('span') ? el.parentElement : el;
    if (!control || (control !== el && (control.childNodes.length !== 1
        || control.hasAttribute('aria-labelledby') || sensitive.test(control.id)
        || (control.hasAttribute('aria-label') && control.getAttribute('aria-label') !== node.data.trim())))) return;
    if (!control.matches('a[href],button,h1,h2,h3,h4,h5,h6')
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
    // A pseudo-element has no DOM range. Only accept unpainted fallbacks
    // and punctuation whose entire line box we can mask.
    let maskInline = false;
    for (const part of ['::before', '::after', '::marker']) {
      const pseudo = getComputedStyle(el, part);
      if (pseudo.backgroundImage !== 'none') return null;
      if (['none', 'normal', '""'].includes(pseudo.content)) continue;
      // Firefox reports the alt fallback even on successfully loaded images.
      // The image itself is always masked below.
      if (part === '::before' && pseudo.content === '-moz-alt-content' && el instanceof HTMLImageElement
          && el.complete && el.naturalWidth && el.naturalHeight
          && style.overflowX === 'clip' && style.overflowY === 'clip') continue;
      if (part !== '::after' || pseudo.position !== 'static') return null;
      // A hidden zero-height dot is a common way to clear floats.
      if (pseudo.content === '"."' && pseudo.visibility === 'hidden'
          && pseudo.display === 'block' && pseudo.height === '0px') continue;
      // Inline note headings can end in a generated colon. Chromium may
      // resolve attr() to the same string, so cover every host fragment.
      if (pseudo.content !== '":"' || !(el instanceof HTMLElement)
          || el.childNodes.length !== 1 || el.firstChild.nodeType !== 3
          || style.display !== 'inline' || style.position !== 'static' || pseudo.display !== 'inline'
          || !pseudo.font || pseudo.font !== style.font || parseFloat(pseudo.fontSize) > 32
          || Array.from(document.fonts).some(face => face.status !== 'unloaded')
          || pseudo.writingMode !== 'horizontal-tb' || pseudo.verticalAlign !== 'baseline'
          || style.letterSpacing !== 'normal' || pseudo.letterSpacing !== 'normal'
          || !['normal', '0px'].includes(style.wordSpacing) || pseudo.webkitTextStrokeWidth !== '0px'
          || pseudo.margin !== '0px' || pseudo.padding !== '0px' || pseudo.borderWidth !== '0px'
          || pseudo.outlineStyle !== 'none' || pseudo.zoom !== '1'
          || pseudo.textDecorationLine !== 'none' || pseudo.textEmphasisStyle !== 'none'
          || [pseudo.transform, pseudo.translate, pseudo.rotate, pseudo.scale, pseudo.filter,
            pseudo.textShadow, pseudo.boxShadow, pseudo.maskImage, pseudo.borderImageSource,
            pseudo.listStyleImage, pseudo.getPropertyValue('-webkit-box-reflect') || 'none'].some(v => v !== 'none')) return null;
      maskInline = true;
    }
    if (maskInline || style.backgroundImage !== 'none' || style.listStyleImage !== 'none' || style.borderImageSource !== 'none'
        || el.matches('img,svg,picture,select,textarea,input:not([type=checkbox]):not([type=radio])')) {
      for (const r of el.getClientRects()) {
        const region = mask(r);
        if (region && field) region.field = el === document.activeElement ? 'focused' : 'plain';
      }
    }
    for (const node of el.childNodes) {
      if (node.nodeType !== 3 || !node.textContent.trim()) continue;
      range.selectNodeContents(node);
      const rects = range.getClientRects();
      for (const r of rects) {
        const region = mask(r);
        if (region) region.text = true;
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
      if (role === 'textbox') textTargets.push(controls.length);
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
    selected = { ref, index: controls.length, state: filled, textTargets };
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
