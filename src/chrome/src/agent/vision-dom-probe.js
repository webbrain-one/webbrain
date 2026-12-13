// What is under a viewport point, for vision-mode dispatch checks: a double
// click that would repeat a button's action, a drag that is really a click,
// a wheel over a focused number field, a native <select>, an embedded frame
// whose content cannot be inspected, the background of an open dialog.
// Shared verbatim by both builds.
//
// visionDomProbe runs inside the page (Chrome: an isolated world through CDP;
// Firefox: tabs.executeScript in the content-script world, so page scripts
// cannot redefine the DOM methods it calls). It is serialized with
// toString(), so it must stay self-contained: no imports, no outer names.

import { textHoldsEmail, textHoldsPhone } from './screenshot-redaction.js';

/**
 * @param {{points: {x:number,y:number}[], pair?: boolean, focusSelect?: boolean, focus?: boolean, describeControl?: boolean}} request
 *   points are CSS pixels of the top-level viewport. `pair` asks what a
 *   press at points[0] and a release at points[1] would click. `focusSelect`
 *   focuses a native <select> under points[0] (a click on it is answered
 *   with type_text instead of an OS popup no screenshot can show). `focus`
 *   asks whether the focused element is a text field at points[0] (keyboard
 *   input right after a click there goes where the model clicked).
 *   `describeControl` adds the role and accessible name of the control a
 *   click at points[0] activates (controlRole, controlName).
 */
export function visionDomProbe(request) {
  const CLICKABLE = [
    'a[href]', 'area[href]', 'button', 'summary', 'label', 'select', 'option', '[onclick]',
    '[role="button"]', '[role="link"]', '[role="menuitem"]', '[role="menuitemcheckbox"]',
    '[role="menuitemradio"]', '[role="tab"]', '[role="checkbox"]', '[role="radio"]',
    '[role="switch"]', '[role="option"]',
    'input[type="submit"]', 'input[type="button"]', 'input[type="reset"]', 'input[type="image"]',
    'input[type="checkbox"]', 'input[type="radio"]', 'input[type="file"]', 'input[type="color"]',
  ].join(',');
  // A click inside a text field only places the caret, even when a <label>
  // or link wraps the field, so the walk up stops there.
  const TEXT_ENTRY = [
    'textarea', '[contenteditable=""]', '[contenteditable="true"]', '[contenteditable="plaintext-only"]',
    'input:not([type])', 'input[type="text"]', 'input[type="search"]', 'input[type="email"]',
    'input[type="url"]', 'input[type="tel"]', 'input[type="password"]', 'input[type="number"]',
    'input[type="date"]', 'input[type="datetime-local"]', 'input[type="time"]', 'input[type="month"]',
    'input[type="week"]', 'input[type="range"]',
  ].join(',');
  // Where a press-move-release is the control's own gesture, a pointer
  // cursor around it does not make the drag a click.
  const DRAG_AFFORDANCE = '[draggable="true"],[role="slider"],[role="scrollbar"],[role="separator"],input[type="range"]';
  const DRAG_CURSORS = ['grab', 'grabbing', 'move', 'all-scroll', 'col-resize', 'row-resize', 'ew-resize', 'ns-resize',
    'nesw-resize', 'nwse-resize', 'e-resize', 'w-resize', 'n-resize', 's-resize', 'ne-resize', 'nw-resize', 'se-resize', 'sw-resize'];
  const req = request && typeof request === 'object' ? request : {};
  // Composed parent: through shadow roots to their host and out of
  // same-origin frames to the frame element.
  const up = node => {
    if (!node) return null;
    if (node.nodeType === 9) {
      try { return (node.defaultView && node.defaultView.frameElement) || null; } catch (e) { return null; }
    }
    const parent = node.parentNode;
    if (parent && parent.nodeType === 11) return parent.host || null;
    return parent || null;
  };
  // How a point of a document maps into a same-origin frame drawn in it
  // (content.js _visionFrameMap does the same for Firefox input): the
  // frame's position, borders and padding are taken off, and whatever scale
  // a CSS transform or zoom draws it at is undone, by comparing its drawn box
  // with the size of its own viewport. Null when the frame or an ancestor is
  // rotated, skewed, flipped, set on a motion path or drawn in 3D, which no
  // scale maps.
  const frameMap = (frame, innerView) => {
    const view = frame.ownerDocument && frame.ownerDocument.defaultView;
    if (!view) return null;
    const length = value => Number.parseFloat(value) || 0;
    for (let node = frame, depth = 0; node && node.nodeType === 1 && depth < 256; depth++) {
      const style = view.getComputedStyle(node);
      const transform = String(style.transform || 'none');
      if (transform !== 'none') {
        const matrix = /^matrix\(([^)]*)\)$/.exec(transform);
        const parts = matrix ? matrix[1].split(',').map(Number) : [];
        if (!matrix || Math.abs(parts[1]) > 1e-6 || Math.abs(parts[2]) > 1e-6 || !(parts[0] > 0) || !(parts[3] > 0)) return null;
      }
      const rotate = String(style.rotate || 'none');
      if (rotate !== 'none' && !/^0(deg|rad|grad|turn)?$/.test(rotate)) return null;
      const scale = String(style.scale || 'none');
      if (scale !== 'none' && scale.split(/\s+/).some(part => !(length(part) > 0))) return null;
      // A motion path turns the element along it.
      if (String(style.offsetPath || 'none') !== 'none') return null;
      const root = node.getRootNode ? node.getRootNode() : null;
      node = node.parentElement || (root && root.nodeType === 11 ? root.host : null);
    }
    const rect = frame.getBoundingClientRect();
    const style = view.getComputedStyle(frame);
    const left = length(style.borderLeftWidth) + length(style.paddingLeft);
    const top = length(style.borderTopWidth) + length(style.paddingTop);
    const right = length(style.borderRightWidth) + length(style.paddingRight);
    const bottom = length(style.borderBottomWidth) + length(style.paddingBottom);
    const innerWidth = Number(innerView && innerView.innerWidth) || Math.max(0, frame.clientWidth - length(style.paddingLeft) - length(style.paddingRight));
    const innerHeight = Number(innerView && innerView.innerHeight) || Math.max(0, frame.clientHeight - length(style.paddingTop) - length(style.paddingBottom));
    const width = innerWidth + left + right;
    const height = innerHeight + top + bottom;
    // An unscaled frame's drawn box differs from that size by rounding only.
    const sx = width > 0 && Math.abs(rect.width - width) > 1 ? rect.width / width : 1;
    const sy = height > 0 && Math.abs(rect.height - height) > 1 ? rect.height / height : 1;
    return (px, py) => ({ x: (px - rect.left) / sx - left, y: (py - rect.top) / sy - top });
  };
  const hit = (x, y) => {
    let doc = document;
    let cx = x;
    let cy = y;
    for (let depth = 0; depth < 8; depth++) {
      let el = doc.elementFromPoint(cx, cy);
      for (let i = 0; el && el.shadowRoot && i < 8; i++) {
        const inner = el.shadowRoot.elementFromPoint(cx, cy);
        if (!inner || inner === el) break;
        el = inner;
      }
      if (!el) return { el: null, opaque: false };
      const tag = String(el.tagName || '').toUpperCase();
      if (tag === 'IFRAME' || tag === 'FRAME' || tag === 'OBJECT' || tag === 'EMBED') {
        let inner = null;
        try { inner = el.contentDocument; } catch (e) { inner = null; }
        const map = inner && inner.documentElement && (tag === 'IFRAME' || tag === 'FRAME') ? frameMap(el, inner.defaultView) : null;
        if (map) {
          const point = map(cx, cy);
          cx = point.x;
          cy = point.y;
          doc = inner;
          continue;
        }
        // A cross-origin frame (or plugin), or one drawn at an angle no
        // scale maps: what is under the point inside it cannot be read.
        return { el, opaque: true };
      }
      return { el, opaque: false };
    }
    return { el: null, opaque: false };
  };
  const cursorOf = el => {
    try {
      const view = el && el.ownerDocument && el.ownerDocument.defaultView;
      return view ? String(view.getComputedStyle(el).cursor || '') : '';
    } catch (e) { return ''; }
  };
  // The control a click at `node` activates: a semantic control on its
  // ancestor chain, nothing inside a text field, otherwise an element drawn
  // with a pointer cursor (framework buttons are often a bare <div> with a
  // listener; the cursor is the one sign of that a page script cannot hide
  // from this world).
  const controlOf = node => {
    for (let n = node, i = 0; n && i < 256; n = up(n), i++) {
      if (n.nodeType === 1 && typeof n.matches === 'function') {
        try {
          if (n.matches(CLICKABLE)) return { el: n, kind: String(n.tagName || '').toLowerCase() };
          if (n.matches(TEXT_ENTRY)) return null;
        } catch (e) { /* invalid in this document */ }
      }
    }
    return node && node.nodeType === 1 && cursorOf(node) === 'pointer' ? { el: node, kind: 'clickable element' } : null;
  };
  const dragAffordance = node => {
    if (DRAG_CURSORS.includes(cursorOf(node))) return true;
    for (let n = node, i = 0; n && i < 64; n = up(n), i++) {
      if (n.nodeType === 1 && typeof n.matches === 'function') {
        try { if (n.matches(DRAG_AFFORDANCE)) return true; } catch (e) { /* invalid in this document */ }
      }
    }
    return false;
  };
  // A point on an open dialog's own background rather than on anything in
  // it: 'backdrop' for the layer that dims the page around the dialog (often
  // the dialog element itself, its content box drawn inside it, or a modal's
  // full-viewport overlay), 'empty' for an empty area of the dialog's own
  // box. A click there reports success while the button the model aimed at
  // is elsewhere (a composer's Post button missed ten times in a trace).
  const DIALOG = 'dialog,[role="dialog"],[role="alertdialog"],[aria-modal="true"]';
  const dialogBackgroundOf = (el, x, y) => {
    if (!el || el.nodeType !== 1 || typeof el.matches !== 'function') return '';
    const tag = String(el.tagName || '').toUpperCase();
    if (tag === 'HTML' || tag === 'BODY') return '';
    const doc = el.ownerDocument;
    const view = doc && doc.defaultView;
    if (!view) return '';
    let rect = null;
    try { rect = el.getBoundingClientRect(); } catch (e) { return ''; }
    const covers = rect.width >= view.innerWidth * 0.8 && rect.height >= view.innerHeight * 0.8;
    let dialog = false;
    try { dialog = el.matches(DIALOG); } catch (e) { dialog = false; }
    if (dialog) {
      // A modal <dialog>'s ::backdrop is hit as the dialog element itself,
      // outside its own box.
      const outside = doc === document && (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom);
      return covers || outside ? 'backdrop' : 'empty';
    }
    // A fixed full-viewport layer outside an open modal: its overlay.
    if (!covers) return '';
    let fixed = false;
    try { fixed = view.getComputedStyle(el).position === 'fixed'; } catch (e) { fixed = false; }
    if (!fixed) return '';
    let modals = [];
    try { modals = Array.from(doc.querySelectorAll('[aria-modal="true"],dialog[open]')); } catch (e) { modals = []; }
    const modal = modals.find(node => {
      if (node === el || node.contains(el)) return false;
      if (String(node.tagName || '').toUpperCase() !== 'DIALOG') return true;
      try { return node.matches(':modal'); } catch (e) { return false; }
    });
    return modal ? 'backdrop' : '';
  };
  // The role and accessible name of the control a click activates, for the
  // click's result: once the screenshot it was aimed at has left the
  // context, that result is the model's only record of what it clicked (a
  // deletion it could not confirm having made, in a trace). Only the
  // control's own label: never a text field's value, a select's options or
  // the text of a field the control contains. Page text, so cut short here
  // and bounded again by the agent (visionClickedControl).
  const NAME_SOURCE_MAX = 200;
  // Fields whose content is rendered as text (an <input>'s value never is).
  const FIELD = 'textarea,select,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]';
  // Roles a name comes from content for (WAI-ARIA); a generic element, such
  // as a <div> drawn with a pointer cursor, is named only by its attributes.
  const NAME_FROM_CONTENT = ['button', 'link', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'tab', 'option',
    'checkbox', 'radio', 'switch', 'treeitem', 'cell', 'gridcell', 'row', 'columnheader', 'rowheader', 'heading', 'tooltip'];
  let nameTooLong = false;
  const flat = value => {
    const text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
    if (text.length > NAME_SOURCE_MAX) { nameTooLong = true; return ''; }
    return text;
  };
  const attr = (el, name) => {
    try { return el && el.getAttribute ? String(el.getAttribute(name) || '') : ''; } catch (e) { return ''; }
  };
  const roleOf = el => {
    if (!el || el.nodeType !== 1) return '';
    const explicit = attr(el, 'role').trim().toLowerCase().split(/\s+/)[0];
    if (/^[a-z]{2,32}$/.test(explicit)) return explicit;
    const tag = String(el.tagName || '').toLowerCase();
    if (tag === 'input') {
      const type = attr(el, 'type').toLowerCase();
      if (type === 'checkbox' || type === 'radio') return type;
      return ['submit', 'button', 'reset', 'image', 'file', 'color'].includes(type) ? 'button' : '';
    }
    if (tag === 'a' || tag === 'area') return el.hasAttribute('href') ? 'link' : '';
    if (tag === 'button' || tag === 'summary') return 'button';
    if (tag === 'option') return 'option';
    return '';
  };
  // The visible text of a control or label, or an icon-only control's
  // alternative text; nothing for one that holds a field.
  const textOf = el => {
    try {
      if (el.matches(FIELD) || el.isContentEditable || el.querySelector(FIELD)) return '';
      const text = flat(el.innerText != null ? el.innerText : el.textContent);
      if (text) return text;
      const icon = el.querySelector('img[alt],[role="img"][aria-label],svg title');
      if (!icon) return '';
      const tag = String(icon.tagName || '').toLowerCase();
      return flat(tag === 'img' ? attr(icon, 'alt') : tag === 'title' ? icon.textContent : attr(icon, 'aria-label'));
    } catch (e) { return ''; }
  };
  const nameOf = (el, role) => {
    const ids = attr(el, 'aria-labelledby').trim().split(/\s+/).filter(Boolean).slice(0, 8);
    if (ids.length) {
      let root = null;
      try { root = el.getRootNode ? el.getRootNode() : el.ownerDocument; } catch (e) { root = el.ownerDocument; }
      const parts = [];
      for (const id of ids) {
        let ref = null;
        try { ref = root && root.getElementById ? root.getElementById(id) : el.ownerDocument.getElementById(id); } catch (e) { ref = null; }
        let field = false;
        try { field = !!ref && ref.matches(FIELD); } catch (e) { field = true; }
        if (ref && !field) parts.push(flat(attr(ref, 'aria-label')) || textOf(ref));
      }
      const joined = flat(parts.join(' '));
      if (joined) return joined;
    }
    const label = flat(attr(el, 'aria-label'));
    if (label) return label;
    const tag = String(el.tagName || '').toLowerCase();
    if (tag === 'input') {
      const type = attr(el, 'type').toLowerCase();
      // A button input's value is its label.
      if (type === 'submit' || type === 'button' || type === 'reset') {
        let value = '';
        try { value = flat(el.value); } catch (e) { value = ''; }
        if (value) return value;
      }
      if (type === 'image' && flat(attr(el, 'alt'))) return flat(attr(el, 'alt'));
      let labels = [];
      try { labels = Array.from(el.labels || []).slice(0, 4); } catch (e) { labels = []; }
      for (const labelEl of labels) {
        const text = textOf(labelEl);
        if (text) return text;
      }
    } else if (tag === 'label' || NAME_FROM_CONTENT.includes(role)) {
      const text = textOf(el);
      if (text) return text;
    }
    return flat(attr(el, 'title'));
  };
  const describe = el => {
    let role = roleOf(el);
    // A label's click goes to its field: the field's role, the label's text.
    if (!role && String(el.tagName || '').toLowerCase() === 'label') {
      try { role = el.control ? roleOf(el.control) : ''; } catch (e) { role = ''; }
    }
    nameTooLong = false;
    const name = nameOf(el, role);
    return { role, name: nameTooLong ? '' : name, nameTooLong };
  };
  const points = Array.isArray(req.points) ? req.points.slice(0, 2) : [];
  const found = points.map(point => hit(Number(point && point.x), Number(point && point.y)));
  const infos = found.map((item, index) => {
    const el = item.el;
    if (!el) return { found: false };
    const control = controlOf(el);
    const info = {
      found: true,
      tag: String(el.tagName || '').toLowerCase(),
      clickable: !!control,
      opaqueFrame: item.opaque === true,
    };
    const role = el.getAttribute ? el.getAttribute('role') : '';
    if (role) info.role = String(role).slice(0, 32);
    if (control) info.control = control.kind;
    if (control && index === 0 && req.describeControl === true) {
      const described = describe(control.el);
      if (described.role) info.controlRole = described.role;
      if (described.nameTooLong) info.controlNameWithheld = true;
      else if (described.name) info.controlName = described.name;
    }
    if (!control && !info.opaqueFrame) {
      const point = points[index] || {};
      const background = dialogBackgroundOf(el, Number(point.x), Number(point.y));
      if (background) info.dialogBackground = background;
      // A portal menu can disappear on an outside click. Its disappearance
      // is not evidence that an item in it was activated.
      if (index === 0 && req.describeControl === true && !background && el.ownerDocument === document) {
        const menus = document.querySelectorAll('[role="menu"],.dropdown-menu');
        for (const menu of menus) {
          if (menu.contains(el) || !menu.querySelector('[role="menuitem"],.dropdown-menu__item')) continue;
          if (menu.checkVisibility && !menu.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          const rect = menu.getBoundingClientRect();
          const left = Math.max(0, rect.left), right = Math.min(innerWidth, rect.right);
          const top = Math.max(0, rect.top), bottom = Math.min(innerHeight, rect.bottom);
          if (right <= left || bottom <= top) continue;
          if (point.x >= left && point.x <= right && point.y >= top && point.y <= bottom) continue;
          const middle = document.elementFromPoint((left + right) / 2, (top + bottom) / 2);
          if (middle && menu.contains(middle)) {
            info.outsideVisibleMenu = true;
            break;
          }
        }
      }
    }
    if (typeof el.matches === 'function' && el.matches('input[type="number"]')) {
      const root = el.getRootNode ? el.getRootNode() : el.ownerDocument;
      info.focusedNumberInput = !!root && root.activeElement === el;
    }
    const select = el.closest ? el.closest('select') : null;
    if (select && !select.multiple && !(select.size > 1)) {
      const options = Array.from(select.options || []).slice(0, 60).map(option => String(option.text || '').trim());
      const current = select.options && select.options[select.selectedIndex]
        ? String(select.options[select.selectedIndex].text || '').trim() : '';
      info.select = { current, options };
      if (index === 0 && req.focusSelect === true) {
        try { select.focus(); } catch (e) { /* focus is best effort */ }
      }
    }
    return info;
  });
  const result = { points: infos };
  if (req.focus === true) {
    // The focused element through shadow roots and same-origin frames.
    let active = document.activeElement;
    for (let i = 0; active && i < 16; i++) {
      const inner = active.shadowRoot && active.shadowRoot.activeElement;
      if (inner && inner !== active) { active = inner; continue; }
      const tag = String(active.tagName || '').toUpperCase();
      if (tag === 'IFRAME' || tag === 'FRAME') {
        let doc = null;
        try { doc = active.contentDocument; } catch (e) { doc = null; }
        if (doc && doc.activeElement && doc.activeElement !== doc.body) { active = doc.activeElement; continue; }
      }
      break;
    }
    const under = found[0] && found[0].el;
    const within = (node, ancestor) => {
      for (let n = node, i = 0; n && i < 256; n = up(n), i++) if (n === ancestor) return true;
      return false;
    };
    let editable = false;
    try {
      editable = !!active && active.nodeType === 1 && active !== active.ownerDocument.body
        && (active.isContentEditable === true || (active.matches(TEXT_ENTRY) && !active.matches('input[type="range"]')));
    } catch (e) { editable = false; }
    result.focus = { editable, matchesPoint: !!active && !!under && (within(under, active) || within(active, under)) };
  }
  if (req.pair === true && found.length === 2) {
    if (!found[0].el || !found[1].el) {
      result.pair = { known: false };
    } else {
      // The click a press and release produce goes to their nearest common
      // ancestor; it activates a control when that ancestor is (inside) one.
      const ancestors = new Set();
      for (let n = found[1].el, i = 0; n && i < 256; n = up(n), i++) ancestors.add(n);
      let common = null;
      for (let n = found[0].el, i = 0; n && i < 256; n = up(n), i++) {
        if (ancestors.has(n)) { common = n; break; }
      }
      let control = common ? controlOf(common) : null;
      // A pointer cursor alone does not turn a slider or handle drag into a click.
      if (control && control.kind === 'clickable element' && dragAffordance(found[0].el)) control = null;
      result.pair = { known: true, clickEquivalent: !!control };
      if (control) result.pair.control = control.kind;
    }
  }
  if (req.listCandidates === true) {
    const CAND_SELECTOR = [
      'a[href]', 'button', 'select', 'textarea', 'summary',
      'input:not([type="hidden"])', '[role="button"]', '[role="link"]',
      '[role="tab"]', '[role="menuitem"]', '[role="checkbox"]', '[role="radio"]',
      '[role="switch"]', '[role="option"]', '[role="textbox"]',
      '[role="combobox"]', '[role="searchbox"]', '[onclick]',
      '[contenteditable=""]', '[contenteditable="true"]', '[contenteditable="plaintext-only"]',
    ].join(',');
    const FIELD_CAND_SEL = 'textarea,select,[role="textbox"],[role="combobox"],[role="searchbox"],[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"],input:not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]):not([type="checkbox"]):not([type="radio"]):not([type="file"])';
    const vw = window.innerWidth || document.documentElement?.clientWidth || 0;
    const vh = window.innerHeight || document.documentElement?.clientHeight || 0;
    const isHiddenEl = el => {
      for (let n = el, i = 0; n && n.nodeType === 1 && i < 64; n = up(n), i++) {
        if (n.hasAttribute('hidden') || n.getAttribute('aria-hidden') === 'true' || n.hasAttribute('inert')) return true;
        if (n.disabled === true || n.getAttribute('aria-disabled') === 'true') return true;
        const st = n.ownerDocument?.defaultView?.getComputedStyle?.(n);
        if (st && (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0')) return true;
      }
      return false;
    };
    const sanitizeLabel = raw => String(raw || '')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
      .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, '[phone]')
      .replace(/\s+/g, ' ')
      .trim();
    const labelOfCand = (el, role) => {
      const aria = sanitizeLabel(attr(el, 'aria-label'));
      if (aria) return aria;
      const placeholder = sanitizeLabel(attr(el, 'placeholder'));
      if (placeholder) return placeholder;
      const isField = typeof el.matches === 'function' && (() => { try { return el.matches(FIELD_CAND_SEL); } catch (e) { return false; } })();
      if (!isField) {
        nameTooLong = false;
        const desc = nameOf(el, role);
        const clean = sanitizeLabel(desc);
        if (clean) return clean;
        const txt = sanitizeLabel(textOf(el));
        if (txt) return txt;
      } else if (el.id) {
        try {
          const lbl = el.ownerDocument.querySelector('label[for="' + el.id.replace(/["\\]/g, '\\$&') + '"]');
          if (lbl) {
            const ltxt = sanitizeLabel(textOf(lbl));
            if (ltxt) return ltxt;
          }
        } catch (e) {}
      }
      return sanitizeLabel(attr(el, 'title'));
    };
    const kindOfCand = (el, role) => {
      const tag = String(el.tagName || '').toLowerCase();
      if (tag === 'select') return 'select';
      if (tag === 'textarea' || el.isContentEditable || role === 'textbox' || role === 'combobox' || role === 'searchbox') return 'textbox';
      if (tag === 'input') {
        const t = attr(el, 'type').toLowerCase();
        if (t === 'checkbox' || t === 'radio') return 'checkbox';
        if (['submit', 'button', 'reset', 'image'].includes(t)) return 'button';
        if (t !== 'file' && t !== 'color' && t !== 'range') return 'textbox';
      }
      if (role === 'tab') return 'tab';
      if (role === 'checkbox' || role === 'radio' || role === 'switch') return 'checkbox';
      if (role === 'button' || role === 'menuitem') return 'button';
      if (tag === 'a' || role === 'link') return 'link';
      if (tag === 'button') return 'button';
      return 'control';
    };
    // A header or footer inside a document section belongs to that section.
    // Keep explicit navigation separate, even when nested inside a header.
    const candidateArea = el => {
      let toolbar = false, headerOrFooter = false;
      for (let n = el, d = 0; n && d < 12; n = up(n), d++) {
        if (n.nodeType !== 1) continue;
        const role = attr(n, 'role').toLowerCase();
        const tag = n.localName;
        if (role === 'toolbar') toolbar = true;
        if (tag === 'nav' || tag === 'aside' || role === 'navigation' || role === 'complementary') {
          return { inNavigation: true, toolbar, headerOrFooter: false };
        }
        if (tag === 'header' || tag === 'footer' || role === 'banner' || role === 'contentinfo') headerOrFooter = true;
        if (tag === 'main' || role === 'main' || n === topModal
            || (headerOrFooter && (tag === 'article' || tag === 'section' || role === 'article' || role === 'region'))) {
          return { inNavigation: false, toolbar, headerOrFooter };
        }
      }
      return { inNavigation: headerOrFooter, toolbar, headerOrFooter };
    };
    let activeEl = document.activeElement;
    for (let i = 0; activeEl && i < 16; i++) {
      const inner = activeEl.shadowRoot && activeEl.shadowRoot.activeElement;
      if (inner && inner !== activeEl) { activeEl = inner; continue; }
      break;
    }
    const visibleModals = [];
    // Reuse open roots only within this synchronous probe. A second
    // querySelectorAll('*') is expensive on pages with large rendered diffs.
    const roots = [];
    const collectModals = root => {
      roots.push(root);
      try {
        root.querySelectorAll('dialog[open],[aria-modal="true"],[role="dialog"],[role="alertdialog"]').forEach(el => {
          if (isHiddenEl(el)) return;
          const r = el.getBoundingClientRect();
          if (r.width >= 60 && r.height >= 60 && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw) {
            visibleModals.push(el);
          }
        });
        root.querySelectorAll('*').forEach(host => { if (host.shadowRoot) collectModals(host.shadowRoot); });
      } catch (e) {}
    };
    collectModals(document);
    const topModal = visibleModals.length ? visibleModals[visibleModals.length - 1] : null;
    const rawCands = [];
    const seenEls = new Set();
    const walkCands = root => {
      try {
        root.querySelectorAll(CAND_SELECTOR).forEach(el => {
          if (seenEls.has(el)) return;
          seenEls.add(el);
          // Retain offscreen parents in seenEls for nested deduplication,
          // but skip their full style and ancestor walks.
          const r = el.getBoundingClientRect();
          if (r.width < 6 || r.height < 6) return;
          if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) return;
          for (let p = up(el), d = 0; p && d < 16; p = up(p), d++) {
            if (seenEls.has(p)) {
              const pr = p.getBoundingClientRect?.();
              if (pr && Math.abs(pr.left - r.left) < 4 && Math.abs(pr.top - r.top) < 4) return;
            }
          }
          if (isHiddenEl(el)) return;
          const st = el.ownerDocument?.defaultView?.getComputedStyle?.(el);
          if (st && st.pointerEvents === 'none') return;
          const x0 = Math.max(0, r.left), y0 = Math.max(0, r.top);
          const x1 = Math.min(vw, r.right), y1 = Math.min(vh, r.bottom);
          if (x1 - x0 < 6 || y1 - y0 < 6) return;
          const cx = Math.round((x0 + x1) / 2);
          const cy = Math.round((y0 + y1) / 2);
          const hitAt = hit(cx, cy);
          if (!hitAt.el) return;
          const hEl = hitAt.el;
          if (hEl !== el && !(el.contains && el.contains(hEl)) && !(hEl.contains && hEl.contains(el))) return;
          const role = roleOf(el);
          // A mark must use the same accessible name as the dispatch probe.
          // Keep the complete, bounded name local to mark selection and rechecks.
          const markName = req.clickMarks && role ? sanitizeLabel(describe(el).name) : null;
          const label = markName === null ? labelOfCand(el, role).slice(0, 60)
            : Array.from(markName).slice(0, 60).join('').trimEnd();
          const ac = attr(el, 'autocomplete').toLowerCase();
          const idName = `${attr(el, 'id')} ${attr(el, 'name')}`;
          const isPwd = String(el.tagName || '').toLowerCase() === 'input' && attr(el, 'type').toLowerCase() === 'password';
          const sensitive = isPwd || /^(?:current-password|new-password|one-time-code|cc-)/.test(ac)
            || /password|passwd|passcode|\botp\b|secret|card.?number|\bcvv\b|\bcvc\b|\bssn\b/i.test(`${markName ?? label} ${idName}`);
          const kind = kindOfCand(el, role);
          const { inNavigation, toolbar, headerOrFooter } = candidateArea(el);
          rawCands.push({
            kind,
            role: role || '',
            label,
            markName,
            rect: { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) },
            cx,
            cy,
            focused: el === activeEl,
            sensitive,
            isPwd,
            inNavigation,
            toolbarAction: !!label && !sensitive && (toolbar || (headerOrFooter && kind !== 'link')),
          });
        });
        // A dialog gets its own scoped walk so background controls stay out.
        if (topModal) root.querySelectorAll('*').forEach(host => { if (host.shadowRoot) walkCands(host.shadowRoot); });
      } catch (e) {}
    };
    if (topModal) walkCands(topModal);
    else for (const root of roots) walkCands(root);
    const deduped = [];
    for (const c of rawCands) {
      if (deduped.some(prev => Math.abs(prev.cx - c.cx) < 8 && Math.abs(prev.cy - c.cy) < 8)) continue;
      deduped.push(c);
    }
    const totalVisible = deduped.length;
    const freq = new Map();
    for (const c of deduped) {
      if (!c.label) continue;
      const k = `${c.kind}:${c.label.toLowerCase()}`;
      freq.set(k, (freq.get(k) || 0) + 1);
    }
    const scoreCand = c => (c.focused ? 100 : 0)
      + (c.kind === 'textbox' ? 40 : 0)
      + (c.label && freq.get(`${c.kind}:${c.label.toLowerCase()}`) === 1 ? 30 : 0)
      // Global navigation can have dozens of unique links. Keep controls
      // in the work area ahead of otherwise equivalent navigation items.
      + (c.inNavigation ? 0 : 12)
      + (c.label ? 15 : 0)
      + (c.kind === 'button' ? 10 : 0);
    let capped;
    // Only the extension ranks by task text. Return a bounded local pool
    // in priority order, without putting any user instructions in the page.
    const limit = req.candidatePool === true ? 96 : 24;
    if (deduped.length > 24) {
      const perKeySeen = new Map();
      const primaryPool = [];
      const extraPool = [];
      for (const c of deduped) {
        if (c.focused || !c.label) {
          primaryPool.push(c);
          continue;
        }
        const k = `${c.kind}:${c.label.toLowerCase()}`;
        const n = perKeySeen.get(k) || 0;
        perKeySeen.set(k, n + 1);
        if (n < 2) primaryPool.push(c);
        else extraPool.push(c);
      }
      primaryPool.sort((a, b) => scoreCand(b) - scoreCand(a));
      // Keep a few distinct actions inside both the 96-control pool and
      // the first 18 marks, even when the request shares no label words.
      // A long toolbar cannot claim the entire shortlist this way.
      const actions = new Set();
      for (const c of primaryPool) {
        if (c.toolbarAction && freq.get(`${c.kind}:${c.label.toLowerCase()}`) === 1) actions.add(c);
        if (actions.size === 4) break;
      }
      capped = [...actions, ...primaryPool.filter(c => !actions.has(c))].slice(0, limit);
      if (capped.length < limit && extraPool.length) {
        extraPool.sort((a, b) => scoreCand(b) - scoreCand(a));
        capped = capped.concat(extraPool.slice(0, limit - capped.length));
      }
    } else {
      capped = deduped.slice();
    }
    if (req.candidatePool !== true) {
      capped.sort((a, b) => (Math.abs(a.rect.y - b.rect.y) > 6 ? a.rect.y - b.rect.y : a.rect.x - b.rect.x));
    }
    const hasPasswordField = deduped.some(c => c.isPwd);
    let focusedKind = '';
    let focusedEmpty = false;
    if (activeEl && activeEl.nodeType === 1 && activeEl !== document.body) {
      const aKind = kindOfCand(activeEl, roleOf(activeEl));
      if (aKind === 'textbox') {
        focusedKind = 'textbox';
        try {
          const val = 'value' in activeEl && typeof activeEl.value === 'string' ? activeEl.value : (activeEl.textContent || '');
          focusedEmpty = !String(val).trim();
        } catch (e) {}
      } else {
        focusedKind = aKind;
      }
    }
    result.candidates = capped.map((c, idx) => ({
      id: String(idx + 1),
      kind: c.kind,
      ...(c.role ? { role: c.role } : {}),
      label: c.label,
      ...(c.markName && c.markName !== c.label ? { markName: c.markName } : {}),
      rect: c.rect,
      cx: c.cx,
      cy: c.cy,
      ...(c.focused ? { focused: true } : {}),
      ...(c.sensitive ? { sensitive: true } : {}),
    }));
    result.candidatesMeta = {
      hasModal: !!topModal,
      focusedKind,
      focusedEmpty,
      hasPasswordField,
      totalVisible,
    };
  }
  return result;
}

/** An expression that evaluates visionDomProbe(request) in a page. */
export function visionDomProbeExpression(request) {
  return `(${visionDomProbe.toString()})(${JSON.stringify(request || {})})`;
}

/** Longest control name a vision click result carries, in characters. */
export const VISION_CONTROL_NAME_MAX = 80;

// Control and format characters (bidi overrides, zero-width marks) that can
// hide or reorder the rest of a name.
const NAME_HIDDEN_RANGES = [[0x00, 0x1f], [0x7f, 0x9f], [0xad, 0xad], [0x61c, 0x61c], [0x115f, 0x1160], [0x180e, 0x180e],
  [0x200b, 0x200f], [0x2028, 0x202e], [0x2060, 0x206f], [0xfeff, 0xfeff]];
const visibleNameText = text => Array.from(String(text), char => {
  const code = char.codePointAt(0);
  return NAME_HIDDEN_RANGES.some(([from, to]) => code >= from && code <= to) ? ' ' : char;
}).join('');

/**
 * The control a vision click activated, for its result: { role?, name? },
 * or null when the point is on no control or the probe says nothing about
 * it. The name is page text: one line, at most VISION_CONTROL_NAME_MAX
 * characters, and it travels only inside the click result, which the agent
 * wraps as untrusted page content ('click' in UNTRUSTED_CONTENT_TOOLS) and
 * digests to a content-free line when history is trimmed. A name holding an
 * e-mail address is withheld (a signed-in header's account button names the
 * person and their address in a label the screenshot never shows), and with
 * screenshot `redaction` on so is one holding a phone number, which the
 * screenshot pixelates; `nameWithheld` says so.
 */
export function visionClickedControl(point, { redaction = false } = {}) {
  const control = visionControlIdentity(point, { redaction });
  if (!control?.name) return control;
  const chars = Array.from(control.name);
  if (chars.length > VISION_CONTROL_NAME_MAX) control.name = `${chars.slice(0, VISION_CONTROL_NAME_MAX - 1).join('').trimEnd()}…`;
  return control;
}

/** Compare names before the click result's display limit can hide a changed suffix. */
export function visionControlIdentity(point, { redaction = false } = {}) {
  if (!point || point.found !== true || point.clickable !== true) return null;
  const role = typeof point.controlRole === 'string' && /^[a-z]{2,32}$/.test(point.controlRole) ? point.controlRole : '';
  const name = typeof point.controlName === 'string'
    ? visibleNameText(point.controlName).replace(/\s+/g, ' ').trim() : '';
  const withheld = point.controlNameWithheld === true || (!!name && (textHoldsEmail(name) || (redaction === true && textHoldsPhone(name))));
  if (!role && !name && !withheld) return null;
  return {
    ...(role ? { role } : {}),
    ...(name && !withheld ? { name } : {}),
    ...(withheld ? { nameWithheld: true } : {}),
  };
}

/** Minimum press-to-release distance (CSS px) for drag_at. */
export const VISION_MIN_DRAG_CSS_PX = 6;

/**
 * Dispatch checks shared by both builds. Each returns a no-dispatch result
 * to send back to the model, or null when the action may go ahead.
 */
export function visionMultiClickRefusal(probe, { clickCount = 1, recipientGuarded = false, submitDetected = false } = {}) {
  if (!(clickCount > 1)) return null;
  const point = probe?.points?.[0];
  const reason = recipientGuarded ? 'this is a protected messaging page'
    : submitDetected ? 'the point is a submit control'
      : !point || !point.found ? 'WebBrain could not check what is under the pointer'
        : point.opaqueFrame ? 'the point is inside an embedded frame WebBrain cannot inspect'
          : point.clickable ? `the point is on a ${point.control || 'control'}`
            : '';
  if (!reason) return null;
  return {
    success: false, dispatched: false, noDispatch: true, visionInputRefused: 'repeated_click',
    error: `Not dispatched: a ${clickCount === 2 ? 'double' : 'triple'} click was refused because ${reason}, where every extra click would repeat the control's action (for example submit twice). Use click_at with clicks: 1. Double and triple clicks are for selecting text.`,
  };
}

export function visionDragRefusal(probe, from, to) {
  const distance = Math.hypot((Number(to?.x) || 0) - (Number(from?.x) || 0), (Number(to?.y) || 0) - (Number(from?.y) || 0));
  const refuse = (code, reason) => ({
    success: false, dispatched: false, noDispatch: true, visionInputRefused: code,
    error: `Not dispatched: ${reason}`,
  });
  if (distance < VISION_MIN_DRAG_CSS_PX) {
    return refuse('drag_too_short', 'a drag this short is a click. Use click_at to click.');
  }
  if (!probe?.points || probe.points.length < 2 || !probe.pair) {
    return refuse('drag_unchecked', 'WebBrain could not check what is under the pointer. Take a screenshot and try again, or use click_at / scroll_at.');
  }
  if (probe.points.some(point => point?.opaqueFrame)) {
    return refuse('drag_opaque_frame', 'the drag starts or ends inside an embedded frame whose content WebBrain cannot inspect, so it could act as a click there. Use click_at or scroll_at instead.');
  }
  if (!probe.pair.known) {
    return refuse('drag_unchecked', 'there is nothing under one end of the drag. Choose points on the page.');
  }
  if (probe.pair.clickEquivalent) {
    return refuse('drag_is_click', `pressing and releasing there would click the ${probe.pair.control || 'control'} under both ends. Use click_at to click it; drag_at is for sliders, reordering and selecting.`);
  }
  return null;
}

export function visionWheelRefusal(probe) {
  const point = probe?.points?.[0];
  if (!point?.focusedNumberInput) return null;
  return {
    success: false, dispatched: false, noDispatch: true, visionInputRefused: 'wheel_number_input',
    error: 'Not dispatched: the point is over a focused number field, and the mouse wheel would change its value instead of scrolling. Scroll at another point, or press Escape / click elsewhere first.',
  };
}
