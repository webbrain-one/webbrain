// Resolve only local PDF destinations. In particular, URI, Launch, JavaScript,
// remote GoTo and form actions never go through this viewer's jump controls.
async function localDestination(pdf, dest) {
  if (typeof dest === 'string') dest = await pdf.getDestination(dest);
  if (!Array.isArray(dest)) return null;
  const [ref, zoom, a, b, , top] = dest;
  const index = Number.isInteger(ref) ? ref : await pdf.getPageIndex(ref);
  if (!Number.isInteger(index) || index < 0 || index >= pdf.numPages) return null;
  const number = index + 1;
  switch (zoom?.name) {
    case 'XYZ': return { number, x: a, y: b };
    case 'FitR': return { number, x: a, y: top };
    case 'FitH': case 'FitBH': return { number, y: a };
    case 'FitV': case 'FitBV': return { number, x: a };
    case 'Fit': case 'FitB': return { number };
    default: return null;
  }
}

const reference = /\b(?:fig(?:ure)?\.?|table)\s+\d{1,3}(?:\.\d{1,2})?[a-z]?\b|\[\d{1,3}\]/gi;
const caption = /^(?:(?:fig(?:ure)?\.?|table)\s+\d{1,3}(?:\.\d{1,2})?[a-z]?(?=\s*[:.\u2013\u2014-](?:\s|$))|\[\d{1,3}\](?=\s+\S))/i;
const keyFor = label => label.toLowerCase().replace(/^fig(?:ure)?\.?/, 'fig').replace(/\s+/g, '');

// Only scan for unlinked targets after a reader activates one. A partial
// scan cannot prove uniqueness, so decline guesses on large documents.
async function captionIndex(pdf) {
  const targets = new Map();
  let remaining = 2_000_000;
  let itemsLeft = 150_000;
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const { items } = await page.getTextContent();
    let line = '';
    let start;
    function finishLine() {
      const label = caption.exec(line)?.[0];
      if (label && start) {
        const key = keyFor(label);
        const [, , , , x, y] = start.transform;
        targets.set(key, targets.has(key) ? null : { number, x, y, label });
      }
      line = '';
      start = null;
    }
    for (const item of items) {
      if (--itemsLeft < 0 || (remaining -= item.str?.length || 0) < 0) return new Map();
      if (item.str?.trim()) {
        start ??= item;
        if (line.length < 256) line += (line ? ' ' : '') + item.str.trim().slice(0, 256);
      }
      if (item.hasEOL) finishLine();
    }
    finishLine();
  }
  return targets;
}

function annotationBox(viewport, rect) {
  if (!Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isFinite)) return null;
  const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(rect);
  const left = Math.max(0, Math.min(x1, x2));
  const top = Math.max(0, Math.min(y1, y2));
  const width = Math.min(viewport.width, Math.max(x1, x2)) - left;
  const height = Math.min(viewport.height, Math.max(y1, y2)) - top;
  return width > 0 && height > 0 ? { left, top, width, height } : null;
}

export function createPdfJumps({ pdf, stage, back, renderedPage, scrollToPage, setStatus }) {
  const history = [];
  const viewports = new WeakMap();
  let index;
  let busy = false;
  let marker;

  function renderBack() {
    const previous = history.at(-1);
    back.hidden = !previous;
    if (previous) back.textContent = '← Back to page ' + previous.number;
  }

  // Store a PDF point at the edge of the scrollport, not a document scrollTop.
  // Intermediate virtualized pages can change height when they are rendered.
  function remember(page, id) {
    const bounds = page.getBoundingClientRect();
    const frame = stage.getBoundingClientRect();
    const [x, y] = viewports.get(page).convertToPdfPoint(frame.left - bounds.left, frame.top - bounds.top);
    return { number: Number(page.dataset.pageNumber), x, y, id };
  }

  async function visit(target, returning) {
    const page = await renderedPage(target.number);
    const viewport = page && viewports.get(page);
    if (!viewport) throw new Error('Page unavailable');
    marker?.remove();
    scrollToPage(target.number);
    const x = Number.isFinite(target.x) ? target.x : viewport.viewBox[0];
    const y = Number.isFinite(target.y) ? target.y : viewport.viewBox[3];
    const [left, top] = viewport.convertToViewportPoint(x, y);
    const bounds = page.getBoundingClientRect();
    const frame = stage.getBoundingClientRect();
    if (returning) {
      stage.scrollBy({ left: bounds.left + left - frame.left, top: bounds.top + top - frame.top, behavior: 'instant' });
      const source = page.querySelector('[data-jump-id="' + target.id + '"]');
      (source || stage).focus({ preventScroll: true });
      return;
    }
    if (left >= 0 && left <= viewport.width && top >= 0 && top <= viewport.height) {
      const horizontal = bounds.left + left - frame.left;
      stage.scrollBy({
        left: horizontal < 0 || horizontal > stage.clientWidth ? horizontal - stage.clientWidth / 3 : 0,
        top: bounds.top + top - frame.top - Math.min(100, stage.clientHeight / 4),
        behavior: 'instant',
      });
      if (Number.isFinite(target.y)) {
        marker = document.createElement('span');
        marker.className = 'pdf-jump-target';
        marker.style.left = left + 'px';
        marker.style.top = top + 'px';
        page.append(marker);
        const mark = marker;
        setTimeout(() => mark.remove(), 4000);
      }
    }
  }

  async function jump(page, id, resolve) {
    if (busy) return;
    busy = true;
    try {
      const previous = remember(page, id);
      const target = await resolve();
      if (!target) return setStatus('No unique destination found in this PDF.', 'warning');
      if (!viewports.has(page) || !page.isConnected) return;
      await visit(target, false);
      history.push(previous);
      if (history.length > 32) history.shift();
      renderBack();
      back.focus({ preventScroll: true });
    } catch {
      setStatus('Could not open this reference.', 'warning');
    } finally {
      busy = false;
    }
  }

  back.addEventListener('click', async () => {
    if (busy || !history.length) return;
    busy = true;
    try {
      await visit(history.at(-1), true);
      history.pop();
      renderBack();
    } catch {
      setStatus('Could not restore your reading position.', 'warning');
    } finally {
      busy = false;
    }
  });

  async function decorate(page, view, layer, viewport) {
    viewports.set(view, viewport);
    const annotations = await page.getAnnotations({ intent: 'display' });
    if (!layer.isConnected) return;
    const origin = view.getBoundingClientRect();
    const boxes = [];
    const controls = [];
    function add(box, title, resolve) {
      const button = document.createElement('button');
      const id = String(controls.length);
      button.type = 'button';
      button.className = 'pdf-reference';
      button.dataset.jumpId = id;
      button.title = title;
      button.setAttribute('aria-label', title);
      for (const key of ['left', 'top', 'width', 'height']) button.style[key] = box[key] + 'px';
      const activate = () => jump(view, id, resolve);
      button.addEventListener('click', activate);
      controls.push({ button, box, activate });
      view.append(button);
    }

    for (const item of annotations.slice(0, 1000)) {
      if (item.subtype !== 'Link' || controls.length >= 150) continue;
      const box = annotationBox(viewport, item.rect);
      if (!box) continue;
      boxes.push(box);
      if (!item.dest || item.url || item.unsafeUrl || item.action || item.actions || item.attachment) continue;
      add(box, 'Jump to a reference in this PDF', () => localDestination(pdf, item.dest));
    }

    if (pdf.numPages <= 100) {
      const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
      let budget = 40_000;
      for (let node = walker.nextNode(); node && controls.length < 150; node = walker.nextNode()) {
        if ((budget -= node.length + 1) < 0) break;
        for (const hit of node.data.matchAll(reference)) {
          if (controls.length >= 150) break;
          if (!hit.index && caption.test(node.data)) continue;
          const range = document.createRange();
          range.setStart(node, hit.index);
          range.setEnd(node, hit.index + hit[0].length);
          const rect = range.getBoundingClientRect();
          if (!rect.width || !rect.height) continue;
          const left = rect.left - origin.left;
          const top = rect.top - origin.top;
          if (boxes.some(b => b.left < left + rect.width && b.left + b.width > left
              && b.top < top + rect.height && b.top + b.height > top)) continue;
          const label = hit[0];
          add({ left, top, width: rect.width, height: rect.height }, 'Find ' + label + ' in this PDF', async () => {
            index ??= captionIndex(pdf);
            return (await index).get(keyFor(label));
          });
        }
      }
    }
    if (!controls.length) return;
    // Keep native text selection working across references. Pointer hit testing
    // stays on the text layer, while the buttons handle Tab and Enter.
    let hovered;
    function hitAt(event) {
      const bounds = view.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      return controls.find(({ box }) => x >= box.left && x <= box.left + box.width
        && y >= box.top && y <= box.top + box.height);
    }
    function hover(control) {
      if (control === hovered) return;
      hovered?.button.classList.remove('hovered');
      hovered = control;
      hovered?.button.classList.add('hovered');
      layer.style.cursor = hovered ? 'pointer' : '';
      layer.title = hovered?.button.title || '';
    }
    layer.addEventListener('pointermove', event => hover(hitAt(event)));
    layer.addEventListener('pointerleave', () => hover(null));
    layer.addEventListener('click', event => {
      if (event.button || event.defaultPrevented || event.detail > 1 || !window.getSelection()?.isCollapsed) return;
      hitAt(event)?.activate();
    });
  }

  return { decorate };
}
