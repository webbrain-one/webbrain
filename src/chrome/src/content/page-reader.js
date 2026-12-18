// Top-frame, on-demand reader. A token ties each highlight to the nodes
// found during a single, user-initiated visit to the panel's reader.
(() => {
  const api = globalThis.browser || globalThis.chrome;
  if (window !== top || !api?.runtime?.onMessage) return;
  const panel = api.runtime.getURL('src/ui/sidepanel.html');
  const ignore = 'script,style,noscript,template,input,textarea,select,[hidden],[inert],[aria-hidden="true"],[contenteditable]';
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  const visible = el => el && !el.closest(ignore) && getComputedStyle(el).visibility === 'visible'
    && (el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? el.getClientRects().length > 0);
  const text = (el, max) => clean(el?.innerText).slice(0, max);
  let session;

  function clear() {
    if (!session) return;
    session.hide?.();
    clearTimeout(session.expiry);
    session = null;
  }

  function outline() {
    const root = document.querySelector('main, [role=main], article') || document.body;
    const entries = [];
    const seen = new Set();
    function collect(selector) {
      for (const el of root.querySelectorAll(selector)) {
        if (entries.length >= 60) break;
        if (!visible(el) || el.closest('nav,footer,aside,[role=navigation]')) continue;
        if (el.querySelector(ignore)) continue;
        const title = text(el, 145) || clean(el.getAttribute('aria-label')).slice(0, 145);
        if (!title || seen.has(title)) continue;
        seen.add(title);
        let sibling = el.nextElementSibling || el.parentElement?.nextElementSibling;
        let detail = '';
        for (let i = 0; sibling && i < 4; i++, sibling = sibling.nextElementSibling) {
          if (sibling.matches('h1,h2,h3,h4,[role=heading]')) break;
          if (visible(sibling) && !sibling.querySelector(ignore)) detail = text(sibling, 500);
          if (detail) break;
        }
        entries.push({ el, title, text: detail });
      }
    }
    collect('h1,h2,h3,h4,[role=heading],summary');
    if (entries.length < 2) collect('p,legend,figcaption,caption,button,[role=button]');
    return entries;
  }

  function pageLinks() {
    const seen = new Set();
    const links = [];
    const root = document.querySelector('main, [role=main], article') || document.body;
    for (const a of root.querySelectorAll('a[href]')) {
      if (links.length >= 150) break;
      if (!visible(a) || a.querySelector(ignore)) continue;
      let url;
      try { url = new URL(a.href); } catch { continue; }
      if (!/^https?:$/.test(url.protocol) || url.username || url.password) continue;
      url.hash = '';
      if (url.href.length > 1800 || seen.has(url.href) || url.href === location.href.split('#')[0]) continue;
      seen.add(url.href);
      const context = a.closest('p,li,blockquote,figcaption');
      links.push({ title: text(a, 150) || url.hostname, url: url.href,
        context: context && !context.querySelector(ignore) ? text(context, 500) : '' });
    }
    return links;
  }

  function matches(passages) {
    // Map literal matches back to text nodes, including across inline markup.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let raw = '';
    let block;
    let n = 0;
    for (let node; (node = walker.nextNode());) {
      if (++n > 50000 || raw.length + node.length > 1800000) return [];
      if (!visible(node.parentElement)) continue;
      const next = node.parentElement.closest('p,div,section,li,h1,h2,h3,h4,td,th,tr,blockquote,article');
      if (next !== block) raw += '\n';
      block = next;
      nodes.push({ node, start: raw.length });
      raw += node.data;
    }
    const found = [];
    for (const phrase of passages.slice(0, 24)) {
      const quote = clean(phrase);
      if (quote.length < 8 || quote.length > 420) continue;
      const pattern = quote.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&').replaceAll(' ', '\\s+');
      const re = new RegExp(pattern, 'gu');
      const hit = re.exec(raw);
      if (!hit) continue;
      re.lastIndex = hit.index + 1;
      if (re.exec(raw)) continue;
      const end = hit.index + hit[0].length;
      const from = nodes.findLast(it => it.start <= hit.index);
      const to = nodes.findLast(it => it.start < end);
      if (!from || !to) continue;
      const range = document.createRange();
      range.setStart(from.node, hit.index - from.start);
      range.setEnd(to.node, end - to.start);
      if (!range.getClientRects().length || found.some(item => item.quote.includes(quote))) continue;
      found.push({ quote, range, el: from.node.parentElement });
      if (found.length >= 8) break;
    }
    return found;
  }

  function show(entry) {
    if (!entry?.el.isConnected || !visible(entry.el)) return false;
    const { range, el } = entry;
    if (range && (!range.startContainer.isConnected || !range.endContainer.isConnected
        || clean(range.toString()) !== entry.quote)) return false;
    if (!range && (text(el, 145) || clean(el.getAttribute('aria-label')).slice(0, 145)) !== entry.title) return false;
    session.hide?.();
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483646;overflow:hidden';
    const root = overlay.attachShadow({ mode: 'closed' });
    let frame;
    function draw() {
      frame = 0;
      root.replaceChildren();
      for (const r of [...(range || el).getClientRects()].slice(0, 50)) {
        const box = document.createElement('div');
        box.style.cssText = 'position:absolute;pointer-events:none;border-radius:3px;background:#ffca284d;box-shadow:0 1px #e0a300';
        Object.assign(box.style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' });
        root.append(box);
      }
    }
    const update = () => { if (!frame) frame = requestAnimationFrame(draw); };
    (window.__wbPageMonitorDecorations ??= new WeakSet()).add(overlay);
    document.documentElement.append(overlay);
    draw();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    session.hide = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      overlay.remove();
    };
    return true;
  }

  api.runtime.onMessage.addListener((msg, sender, respond) => {
    if (msg?.type !== 'WB_PAGE_READER' || sender.id !== api.runtime.id
        || sender.url?.split(/[?#]/)[0] !== panel || !msg.token) return;
    if (msg.op === 'clear') {
      if (msg.token === session?.token) clear();
      respond({ ok: true });
      return;
    }
    if (msg.url !== location.href || !document.body) return;
    if (!['show', 'links', 'match', 'guide'].includes(msg.op)) return;
    if (msg.op === 'show') {
      respond({ ok: msg.token === session?.token && show(session.entries[msg.index]) });
      return;
    }
    if (msg.op === 'links') {
      respond({ links: pageLinks() });
      return;
    }
    clear();
    const guide = msg.op === 'guide';
    const entries = guide ? outline() : matches(msg.passages || []);
    session = { token: msg.token, entries, expiry: setTimeout(clear, 300000) };
    const items = entries.map(({ quote, title, text }, index) => guide ? { title, text, index } : { quote, index });
    respond(guide ? { steps: items } : { matches: items });
  });
  window.addEventListener('pagehide', clear);
})();
