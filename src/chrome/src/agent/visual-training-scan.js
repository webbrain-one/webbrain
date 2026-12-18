// Visual training keeps the screenshot the browser actually took. There is no
// text masking, no caption vocabulary, no synthetic field paint and no
// per-element "this pixel must not be shown" catalogue: a capture is either
// stored with its real pixels or not stored at all. Eligibility is therefore a
// property of the whole capture, decided before a single pixel is encoded.
//
// What the scan still has to prove is the geometry that ties a screenshot to
// an action, because every capture is inspected twice: the viewport, the
// control boxes, their states and the document generation must be identical
// before and after the pixels are read. That is what keeps a frame from being
// paired with a stale or mismatched action.

export async function readVisualScan(api, tabId, target = null) {
  const args = [target];
  return api.scripting?.executeScript
    ? (await api.scripting.executeScript({ target: { tabId, frameIds: [0] }, func: scanVisualViewport, args }))[0]?.result
    : (await api.tabs.executeScript(tabId, { frameId: 0,
      code: '(' + scanVisualViewport.toString() + ')(...' + JSON.stringify(args) + ')' }))[0];
}

// Serialized into the extension's isolated world. Module scope is not available
// here, so every pattern and helper this function needs lives inside it.
export function scanVisualViewport(dom = null) {
  const view = window.visualViewport;
  // Controls the training record can name: a box, a role and a hit-testable
  // centre. Everything else on the page is stored as pixels and never described.
  const CONTROL_SELECTOR = ['a[href]', 'area[href]', 'button', 'select', 'textarea', 'input', 'summary',
    '[role=link]', '[role=button]', '[role=checkbox]', '[role=radio]', '[role=switch]',
    '[role=menuitem]', '[role=menuitemcheckbox]', '[role=menuitemradio]', '[role=option]',
    '[role=tab]', '[role=combobox]', '[role=listbox]', '[role=searchbox]', '[role=textbox]'].join(',');
  if (!view || view.scale !== 1 || view.offsetLeft || view.offsetTop
      || document.visibilityState !== 'visible' || document.readyState !== 'complete'
      || document.designMode === 'on') return null;
  const width = view.width, height = view.height;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return null;

  // A sensitive capture is skipped whole, never redrawn. These patterns only
  // decide whether this page may be recorded at all.
  // A field hint is an id, name, placeholder, title, label or aria-label, so
  // "card" in an article about card games never matches.
  // A hyphen and an underscore separate words as often as a space does, so
  // "one-time-code" and "card-number" are read the same way as "card number".
  const credential = /pass(?:word|phrase|code)|passwd|parola|şifre|güvenlik[\s_-]*kod|tek[\s_-]*kullanım|doğrulama[\s_-]*kod|kimlik[\s_-]*(?:no|numarası)|vergi[\s_-]*no|security[\s_-]*code|verification[\s_-]*code|confirmation[\s_-]*code|one[\s_-]*time[\s_-]*code|\botp\b|2fa|mfa|two[\s_-]*factor|auth(?:enticator|ization[\s_-]*code)|recovery[\s_-]*(?:code|phrase|key)|seed[\s_-]*phrase|mnemonic|private[\s_-]*key|api[\s_-]*key|access[\s_-]*token|secret[\s_-]*key|credential|signing[\s_-]*key|iban|sort[\s_-]*code|swift[\s_-]*code|cvv|cvc|card[\s_-]*number|credit[\s_-]*card|debit[\s_-]*card|bank[\s_-]*account|routing[\s_-]*number|\bssn\b|social[\s_-]*security/i;
  // "signing" (DNSSEC signing keys, a signing table) is not signing in, exactly
  // as in the URL and task test in visual-training.js.
  const authPage = /sign[\s_-]*in(?!g)|sign[\s_-]*ing[\s_-]+in|log[\s_-]*in(?!g)|log(?:ging|ing)[\s_-]+in|log[\s_-]*on|oturum|giriş[\s_-]*yap|kayıt[\s_-]*ol|password|parola|şifre|checkout|payment|billing|invoice|wallet|subscription|inbox|mailbox|webmail|messages?|dm\b|chat\b|conversation|compose/i;
  const privateField = /\binbox\b|unread|compose[\s_-]*(?:message|mail|email|new)|direct[\s_-]*message|private[\s_-]*message|new[\s_-]*conversation|support[\s_-]*ticket|ticket[\s_-]*(?:no|number|id)\b/i;
  // A PIN is a credential the moment a field asks for one, but the bare word
  // also labels ordinary buttons ("Pin it"), so it only counts inside field
  // hints, never in surrounding label or button text.
  const pinHint = /(?:^|[\W_]+)pin(?:$|[\W_]+)/i;
  // Third-party credential, payment and captcha surfaces render their own
  // pixels; their content is never ours to store.
  const hostedWidget = /stripe|paypal|braintree|adyen|mollie|klarna|iyzic|paytr|authoriz|squared\.money|securepay|garanti|akbank|yapıkredi|işbankası|accounts\.google|accounts\.youtube|oauth|openid|sso|signin|login|auth(?:enticate|or)?|recaptcha|hcaptcha|challenges\.cloudflare|_TURNSTILE/i;
  const dangerousField = [
    'input[type=password]', 'input[type=file]', 'input[autocomplete*="password" i]',
    'input[autocomplete*="cc-" i]', 'input[autocomplete*="one-time-code" i]',
    'input[autocomplete*="username" i]', 'input[autocomplete*="current-password" i]',
    'input[autocomplete*="new-password" i]', 'textarea[autocomplete*="password" i]',
    'textarea[autocomplete*="cc-" i]', 'textarea[autocomplete*="one-time-code" i]',
    'select[autocomplete*="cc-" i]', 'textarea[name*="card" i]', 'textarea[name*="cvv" i]',
    'textarea[name*="password" i]', 'textarea[name*="passwd" i]',
    'input[name*="password" i]',
    'input[name*="passwd" i]', 'input[name*="parola" i]', 'input[name*="sifre" i]',
    'input[name*="card" i]', 'input[name*="cvv" i]', 'input[name*="otp" i]',
    'input[name*="token" i]', 'input[name*="secret" i]', 'input[name*="key" i]',
    'input[name*="iban" i]', 'input[placeholder*="password" i]', 'select[name*="card" i]',
  ].join(',');
  // Only these tags can host an author shadow root, so closed roots can be
  // inspected for credential fields without walking every node on the page.
  const shadowHost = new Set(['body', 'article', 'aside', 'blockquote', 'div', 'figure',
    'figcaption', 'footer', 'header', 'main', 'nav', 'p', 'section', 'span', 'form',
    'button', 'a', 'input', 'select', 'textarea', 'ul', 'ol', 'li', 'table', 'tbody',
    'tr', 'td', 'th', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'details', 'summary']);
  const domApi = globalThis.browser?.dom || globalThis.chrome?.dom;
  // A capture whose hidden content cannot be inspected is an uncertain capture.
  if (!('openOrClosedShadowRoot' in Element.prototype)
      && typeof domApi?.openOrClosedShadowRoot !== 'function') return null;
  const closedRoot = node => {
    if (!node.localName.includes('-') && !shadowHost.has(node.localName)) return null;
    try {
      // An element from a readable frame belongs to that frame's realm, so
      // realm checks are made against its own window, never the top one.
      const view = node.ownerDocument?.defaultView;
      if (view && 'openOrClosedShadowRoot' in view.Element.prototype) return node.openOrClosedShadowRoot || null;
      if (view && node instanceof view.HTMLElement) return domApi.openOrClosedShadowRoot(node) || null;
    } catch { /* A tag this API does not accept hosts no author shadow root. */ }
    return null;
  };

  // Field names are the reliable signal for credentials and private mail. Page
  // prose is deliberately not scanned: it would drop ordinary articles that
  // merely mention a password. The same inspection runs on every tree the
  // screenshot can show: the light DOM, each reachable shadow root and each
  // readable embedded document. A credential inside a component or an iframe
  // is the same ask as one in the top document.
  const byId = (tree, id) => tree.getElementById
    ? tree.getElementById(id)
    : tree.querySelector('#' + (globalThis.CSS?.escape?.(id) || id));
  const inspectTree = tree => {
    if (tree.querySelector(dangerousField)) return true;
    // Native fields and contenteditable regions both hold typed text whose
    // pixels are uploaded unchanged, so both get the hint inspection.
    for (const el of tree.querySelectorAll('input,select,textarea,[contenteditable]:not([contenteditable="false" i])')) {
      let labelled = '';
      try {
        // aria-labelledby points at exactly the text a screen reader would
        // hear, so a card field labelled from a span cannot hide.
        labelled = (el.getAttribute('aria-labelledby') || '').split(/\s+/)
          .map(id => id && (byId(tree, id)?.textContent || '')).join(' ');
      } catch { /* An odd reference simply adds no text. */ }
      // autocomplete is a machine-readable label: "cc-number" says what the
      // field holds even when its visible label does not.
      const text = [el.id, el.name, el.placeholder, el.title, el.getAttribute('aria-label'),
        el.getAttribute('autocomplete'), labelled].join(' ');
      if (el.getAttribute('autocomplete') && /cc[-_]|one[\s_-]*time[\s_-]*code|current[\s_-]*password|new[\s_-]*password|^password$|^username$/i
        .test(el.getAttribute('autocomplete'))) return true;
      // Every field is tested on its own: a long list of ordinary fields can
      // never budget away the one that asks for a credential.
      if (credential.test(text) || privateField.test(text) || pinHint.test(text)) return true;
    }
    for (const el of tree.querySelectorAll('label,legend,button,figcaption,caption,th')) {
      const text = el.textContent || '';
      if (credential.test(text) || privateField.test(text)) return true;
    }
    for (const form of Array.from(tree.querySelectorAll('form')).slice(0, 20)) {
      const action = form.getAttribute('action') || '';
      if (action && (credential.test(action) || authPage.test(action))) return true;
    }
    return false;
  };
  // The node budget bounds the walk; running out is uncertainty, and
  // uncertainty skips the capture.
  const trees = [document];
  let nodes = 0, unsafe = false, live = false;
  for (let index = 0; index < trees.length && !unsafe; index++) {
    const tree = trees[index];
    try {
      if (inspectTree(tree)) { unsafe = true; break; }
      // A page with self-painting surfaces - canvas, video, embeds, running
      // animations, animated images or SMIL - can change its screen with no
      // DOM record at all. Such a page is still captured, but never from a
      // borrowed screenshot. Only a rendered surface paints by itself; a
      // hidden one shows nothing until a mutation (which the generation and
      // counter already catch) reveals it.
      if (!live) for (const el of tree.querySelectorAll(
        'canvas,video,iframe,frame,object,embed,img,animate,animateTransform,animateMotion,set')) {
        const tag = el.tagName.toLowerCase();
        if (tag === 'img') {
          const src = String(el.currentSrc || el.src || '').toLowerCase();
          if (el.getClientRects().length
              && /(?:\.(?:gif|apng|webp)(?:$|[?#])|^data:image\/(?:gif|apng|webp);)/i.test(src)) { live = true; break; }
          continue;
        }
        if (tag.startsWith('animate') || tag === 'set') {
          if (el.namespaceURI === 'http://www.w3.org/2000/svg'
              && (el.ownerSVGElement || el.closest?.('svg'))?.getClientRects().length) { live = true; break; }
          continue;
        }
        if (el.getClientRects().length) { live = true; break; }
      }
      for (const box of tree.querySelectorAll('iframe,frame,object,embed')) {
        const src = box.getAttribute('src') || box.getAttribute('data') || '';
        if (src && hostedWidget.test(src)) { unsafe = true; break; }
        // A same-origin or srcdoc frame is readable, so its pixels are proven.
        // A cross-origin frame is not, but refusing every embed would drop
        // ordinary maps, players and buttons; only a known credential, payment
        // or captcha host (checked above) makes one unwritable.
        try { if (box.contentDocument) trees.push(box.contentDocument); } catch { /* Unreadable. */ }
      }
      for (const node of tree.querySelectorAll('*')) {
        if (++nodes > 30000) { unsafe = true; break; }
        const inner = closedRoot(node);
        if (inner) trees.push(inner);
      }
    } catch { unsafe = true; }
  }
  if (unsafe) return null;
  if (nodes > 30000) return null;
  if (!live) try { live = document.getAnimations().some(a => a.playState === 'running'); } catch { live = true; }
  if (authPage.test(document.title || '') || credential.test(document.title || '')) return null;

  const clip = rect => {
    const x = Math.max(0, rect.left), y = Math.max(0, rect.top);
    const w = Math.min(width, rect.right) - x, h = Math.min(height, rect.bottom) - y;
    return w > 0 && h > 0 ? { x, y, w, h } : null;
  };
  // Opaque identities survive both scans of one capture. An id attribute can be
  // reused by a replacement node, and popoverTargetElement can be set directly
  // without a popovertarget attribute.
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

  // Resolve the action's target in the same isolated world as the accessibility
  // tree, never in page code. A DOM sample refers to one live element.
  let target, selected, fields;
  if (dom && !dom.navigation) {
    if (dom.refs) {
      const resolved = dom.refs.map(ref => window.__wb_ax_lookup?.(ref));
      target = resolved[0]?.form;
      if (!target || !resolved.every(el => el?.form === target && target.contains(el))) return null;
      fields = new Set(resolved);
      if (fields.size !== dom.refs.length) return null;
    } else if (dom.ref) target = window.__wb_ax_lookup?.(dom.ref);
    else if (dom.focused) target = document.activeElement;
    else if (dom.selector) {
      const matches = document.querySelectorAll(dom.selector);
      if (matches.length === 1) target = matches[0];
    }
    if (!target?.isConnected || target.ownerDocument !== document) return null;
  }

  const controls = [], states = [], textTargets = [];
  const hidden = new WeakSet();
  let filled = true;
  // A record may only name a role the dataset already understands.
  const ROLES = new Set(['button', 'checkbox', 'combobox', 'link', 'menuitem', 'option',
    'other', 'radio', 'switch', 'tab', 'textbox']);
  // Every ordinary writable field, not just the ones a redactor could safely
  // repaint. Types that hold a credential are excluded with the page above.
  const WRITABLE = new Set(['', 'text', 'search', 'url', 'tel', 'email', 'number', 'date',
    'time', 'week', 'month', 'datetime-local']);
  // Custom elements, canvas, video, transforms, animations, filters, background
  // images, generated content and shadow trees are ordinary pixels now. They are
  // captured unchanged; only a control whose box cannot be described and
  // hit-tested is left out of the candidate list.
  for (const el of document.querySelectorAll(CONTROL_SELECTOR)) {
    if (hidden.has(el.parentElement)) continue;
    if (el.matches(':not(:defined)')) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none') {
      hidden.add(el);
      continue;
    }
    if (el.matches('iframe,frame,embed,object') || el.closest('iframe,frame')) continue;

    const inputType = el.matches('input') ? el.type : null;
    const writable = el.matches('textarea,[role=textbox],[role=searchbox]')
      || (el.matches('input') && WRITABLE.has(inputType) && style.display !== 'contents'
        && !el.closest('[contenteditable]:not([contenteditable="false" i])'));
    const role = el.matches('select') ? 'combobox'
      : writable ? 'textbox'
      : el.getAttribute('role') === 'searchbox' ? 'textbox'
      : el.getAttribute('role') === 'listbox' ? 'combobox'
      : el.getAttribute('role') === 'menuitemcheckbox' || el.getAttribute('role') === 'menuitemradio' ? 'menuitem'
      : el.getAttribute('role') || (el.matches('a[href],area[href]') ? 'link'
        : el.matches('button,summary,input[type=button],input[type=submit],input[type=reset],input[type=image]') ? 'button'
        : el.matches('input[type=checkbox],input[type=radio]') ? el.type : '');
    if (!ROLES.has(role)) continue;

    const box = clip(el.getBoundingClientRect());
    if (!box || box.w < 6 || box.h < 6 || !el.getClientRects().length) continue;
    if (el.matches(':disabled,[aria-disabled=true]')) continue;

    // A name is a local identity only: it never leaves the device. A field's own
    // label, placeholder or id keeps two fields apart, and a control with nothing
    // to name is still a real candidate, because the model is looking at the
    // pixels of the page rather than at a described one.
    const name = el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.id || el.name
      || (el.textContent || '').replace(/\s+/g, ' ').trim();
    // A link never holds a credential; it points at some other page. Such a
    // link is left out of the candidate list. Only a control that asks for a
    // credential makes this capture unwritable, and then it is unwritable whole.
    if (credential.test(name + ' ' + el.id) || credential.test(el.name || '')) {
      if (role === 'link' && el !== target) continue;
      return null;
    }
    if (name.length > 80) continue;
    const hit = document.elementFromPoint(box.x + box.w / 2, box.y + box.h / 2);
    if (!hit || !el.contains(hit)) continue;

    // Name and state stay local. This structure is never serialized into a
    // model request, a trace, storage or an upload.
    const status = role === 'combobox' ? el.selectedIndex
      : role === 'textbox' ? Boolean(el.value) : clickState(el, role);
    states.push(status);
    if (fields?.has(el)) {
      if (role !== 'textbox' || el.readOnly || el.multiple) return null;
      textTargets.push(controls.length);
      fields.delete(el);
      if (!status) filled = false;
    }
    if (!fields && el === target) {
      const ref = dom.ref || window.__wb_ax_ref?.(el);
      if (!ref || window.__wb_ax_lookup?.(ref) !== el || el.readOnly || el.multiple) return null;
      selected = { ref, index: controls.length, state: status,
        href: el.matches('a[href],area[href]') ? el.href : undefined };
    }
    controls.push(dom ? { ...box, role } : { ...box, role, name, state: status });
    if (controls.length > 1024) return null;
  }
  if (fields) {
    // A multi-field form is recorded as its containing form, never as an
    // invented rectangle spanning unrelated controls.
    const box = clip(target.getBoundingClientRect());
    const ref = window.__wb_ax_ref?.(target);
    if (fields.size || !box || !ref || window.__wb_ax_lookup?.(ref) !== target || controls.length >= 1024) return null;
    selected = { ref, index: controls.length, state: filled, textTargets };
    controls.push({ ...box, role: 'other' });
  }
  if (!controls.length || (target && !selected)) return null;

  // A single short-lived, isolated-world generation. Two scans of one capture
  // must agree on the viewport, the control geometry, the control states, the
  // paint counter and this id, so a node replaced at the same position, or a
  // page that moved while the pixels were read, invalidates the frame.
  const key = Symbol.for('webbrain.visual.generation');
  let generation = window[key];
  if (generation) generation.flush();
  let observer;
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
        if (!node) {
          if (record.type === 'childList') return invalidate();
          // An attribute change or a rewritten text node can repaint without
          // moving or restating any control: a class-only color swatch, a
          // fixed-width price, a status line. That cannot invalidate the
          // geometry contract, so it raises the paint counter instead. Two
          // scans of one capture must see the same counter, and the DOM path
          // may only borrow a previous canvas while it has not moved.
          generation.paint++;
        }
      }
    };
    // A node added or removed makes a captured frame stale outright. A style,
    // attribute or text change either moves a box, restates a control or
    // raises the paint counter, and the two scans compare all three, so churn
    // on a busy single-page app is not a reason to throw the capture away.
    observer = new MutationObserver(changed);
    const timer = setTimeout(invalidate, 8000);
    generation = window[key] = { id: crypto.randomUUID(), paint: 0, seen: new Set(), observer,
      flush: () => changed(observer.takeRecords()) };
    // A pointer moving over a CSS :hover control repaints it with no mutation
    // and no animation. That is a paint, so it raises the counter; the two
    // scans of one capture and every borrowed canvas must agree on it.
    window.addEventListener('pointermove', () => {
      if (window[key] === generation) generation.paint++;
    }, { capture: true, passive: true, signal: controller.signal });
    for (const type of ['pagehide', 'visibilitychange', 'resize', 'scroll', 'input', 'change',
      'focusin', 'focusout', 'load', 'pointerdown']) {
      window.addEventListener(type, invalidate, { capture: true, passive: true, signal: controller.signal });
    }
  } else observer = generation.observer;
  // Every tree the screenshot can show is watched, not just the top document:
  // a price rewritten inside a component or an embedded document is the same
  // repaint. A tree created after this point arrives through a childList
  // record, which ends the generation anyway.
  for (const tree of trees) if (!generation.seen.has(tree)) {
    generation.seen.add(tree);
    observer.observe(tree, { subtree: true, childList: true, attributes: true, characterData: true });
  }
  return { width, height, left: view.pageLeft, top: view.pageTop, url: location.href,
    documentStart: performance.timeOrigin, controls, states, paint: generation.paint, live,
    generation: generation.id, dpr: window.devicePixelRatio, innerWidth, innerHeight,
    ...(dom ? { selected } : {}) };
}
