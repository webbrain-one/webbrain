import { t } from './i18n.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const MIN_SIZE = 4;
let selecting = false;

function element(parent, tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

// Keep the selection in source pixels, independent of panel zoom and display scale.
function chooseArea(dialog, image) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  dialog.className = 'explain-area';
  dialog.setAttribute('aria-labelledby', 'explain-area-title');
  const header = element(dialog, 'div', 'area-header');
  element(header, 'h2', 'area-title', t('sp.area.title')).id = 'explain-area-title';
  const dimensions = element(header, 'output', 'area-size');
  const stage = element(dialog, 'div', 'area-stage');
  stage.tabIndex = 0;
  stage.setAttribute('role', 'application');
  stage.setAttribute('aria-label', t('sp.area.drag'));
  stage.setAttribute('aria-describedby', 'explain-area-keys');
  image.alt = t('sp.screenshot.alt');
  image.draggable = false;
  stage.append(image);
  const frame = element(stage, 'div', 'area-frame');
  const preview = element(dialog, 'div', 'area-preview');
  const hint = element(preview, 'p', 'area-hint', t('sp.area.drag'));
  const sample = element(preview, 'canvas', 'area-sample');
  sample.setAttribute('role', 'img');
  sample.setAttribute('aria-label', t('sp.area.preview'));
  element(dialog, 'p', 'area-keys', t('sp.area.keys')).id = 'explain-area-keys';
  element(dialog, 'p', 'area-privacy', t('sp.area.privacy'));
  const actions = element(dialog, 'div', 'area-actions');
  const cancel = element(actions, 'button', 'area-cancel', t('sp.plan.cancel'));
  const accept = element(actions, 'button', 'area-add', t('sp.area.add'));

  let drag;
  let selection;
  function update(rect) {
    selection = rect && rect.w >= MIN_SIZE && rect.h >= MIN_SIZE ? rect : null;
    accept.disabled = !selection || !!drag;
    frame.hidden = sample.hidden = !selection;
    hint.hidden = !!selection;
    dimensions.textContent = selection ? `${rect.w} × ${rect.h} px` : '';
    if (!selection) return;

    const { x, y, w, h } = selection;
    frame.style.left = `${x / width * 100}%`;
    frame.style.top = `${y / height * 100}%`;
    frame.style.width = `${w / width * 100}%`;
    frame.style.height = `${h / height * 100}%`;
    // Bound the live preview cost on high-DPI displays. Encode at full size only on acceptance.
    const scale = Math.min(1, 1200 / w, 480 / h);
    sample.width = Math.max(1, Math.round(w * scale));
    sample.height = Math.max(1, Math.round(h * scale));
    sample.getContext('2d').drawImage(image, x, y, w, h, 0, 0, sample.width, sample.height);
  }

  function point(event) {
    const bounds = image.getBoundingClientRect();
    return {
      x: clamp(Math.round((event.clientX - bounds.left) * width / bounds.width), 0, width),
      y: clamp(Math.round((event.clientY - bounds.top) * height / bounds.height), 0, height),
    };
  }
  stage.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0 || !event.isPrimary) return;
    stage.focus({ preventScroll: true });
    stage.setPointerCapture(event.pointerId);
    drag = { ...point(event), id: event.pointerId, previous: selection };
    update(null);
  });
  function draw(event) {
    if (event.pointerId !== drag?.id) return;
    const start = drag;
    const end = point(event);
    if (event.type === 'pointerup') drag = null;
    update({
      x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
      w: Math.abs(start.x - end.x), h: Math.abs(start.y - end.y),
    });
  }
  stage.addEventListener('pointermove', draw);
  stage.addEventListener('pointerup', draw);
  stage.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== drag?.id) return;
    const previous = drag.previous;
    drag = null;
    update(previous);
  });
  stage.addEventListener('keydown', event => {
    if (drag || event.ctrlKey || event.metaKey || event.altKey) return;
    const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
    const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
    if (!dx && !dy) return;
    event.preventDefault();
    const { x, y, w, h } = selection || {
      x: Math.floor(width / 4), y: Math.floor(height / 4),
      w: Math.floor(width / 2), h: Math.floor(height / 2),
    };
    const step = Math.max(1, Math.round(Math.min(width, height) / 100));
    update(event.shiftKey ? {
      x, y, w: clamp(w + dx * step, MIN_SIZE, width - x), h: clamp(h + dy * step, MIN_SIZE, height - y),
    } : {
      x: clamp(x + dx * step, 0, width - w), y: clamp(y + dy * step, 0, height - h), w, h,
    });
  });

  update(null);
  return new Promise(resolve => {
    cancel.addEventListener('click', () => dialog.close());
    accept.addEventListener('click', () => dialog.close('add'));
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'add' ? selection : null), { once: true });
    document.body.append(dialog);
    dialog.showModal();
  });
}

async function cropFile(image, { x, y, w, h }) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(image, x, y, w, h, 0, 0, w, h);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error(t('sp.area.failed'));
  return new File([blob], 'webbrain-area.png', { type: 'image/png' });
}

export async function selectArea(tabId) {
  if (selecting) return null;
  selecting = true;
  const api = globalThis.browser?.tabs?.query ? globalThis.browser : globalThis.chrome;
  const dialog = document.createElement('dialog');
  let source;
  let changed = false;
  function invalidate() {
    changed = true;
    if (dialog.open) dialog.close();
  }
  function onActivated(info) {
    if (info.windowId === source?.windowId && info.tabId !== tabId) invalidate();
  }
  function onUpdated(id, changes) {
    if (id === tabId && (changes.status === 'loading' || changes.url != null)) invalidate();
  }
  function onRemoved(id) {
    if (id === tabId) invalidate();
  }
  async function verifyTab() {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    if (changed || !tab?.active || tab.id !== tabId || !tab.url || tab.pendingUrl || tab.windowId == null
        || (source && (tab.windowId !== source.windowId || tab.url !== source.url))) {
      throw new Error(t('sp.area.changed'));
    }
    return tab;
  }
  try {
    source = await verifyTab();
    // Detect even a switch away and back between the pre/post capture checks.
    api.tabs.onActivated.addListener(onActivated);
    api.tabs.onUpdated.addListener(onUpdated);
    api.tabs.onRemoved.addListener(onRemoved);
    // The existing viewport route hides indicators and applies the user's redaction policy.
    // Preview and crop the same model-facing pixels. Never put the full capture into chat.
    const result = await api.runtime.sendMessage({ target: 'background', action: 'capture_viewport_screenshot', tabId });
    await verifyTab();
    const pixels = result?.modelDataUrl ?? result?.dataUrl;
    if (!result?.ok || !/^data:image\/(?:png|jpeg);base64,/i.test(pixels)) {
      throw new Error(result?.error || t('sp.area.failed'));
    }
    const image = new Image();
    image.src = pixels;
    await image.decode();
    if (changed) throw new Error(t('sp.area.changed'));
    const area = await chooseArea(dialog, image);
    if (changed) throw new Error(t('sp.area.changed'));
    if (!area) return null;
    const file = await cropFile(image, area);
    await verifyTab();
    return file;
  } finally {
    selecting = false;
    api.tabs.onActivated.removeListener(onActivated);
    api.tabs.onUpdated.removeListener(onUpdated);
    api.tabs.onRemoved.removeListener(onRemoved);
    dialog.remove();
  }
}
