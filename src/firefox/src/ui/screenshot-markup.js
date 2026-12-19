import { t } from './i18n.js';

// Full-page captures can exceed a browser's canvas limits. Only the small
// transparent preview is allocated while drawing. Render a bounded copy on Save.
function fit(width, height, edge, pixels) {
  const scale = Math.min(1, edge / Math.max(width, height), Math.sqrt(pixels / (width * height)));
  return [Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale))];
}

function paint(ctx, { tool, from, to }, width) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (tool !== 'arrow') {
    ctx.fillStyle = tool === 'cover' ? '#111827' : 'rgba(255, 208, 0, 0.46)';
    ctx.fillRect(Math.min(from.x, to.x), Math.min(from.y, to.y), Math.abs(dx), Math.abs(dy));
    return;
  }
  const stroke = Math.max(2, width / 200);
  const length = Math.hypot(dx, dy);
  const head = Math.min(length * 0.55, 4 * stroke);
  ctx.save();
  ctx.translate(from.x, from.y);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.moveTo(length - head, -head * 0.65);
  ctx.lineTo(length, 0);
  ctx.lineTo(length - head, head * 0.65);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = stroke * 1.6;
  ctx.stroke();
  ctx.strokeStyle = '#e3342f';
  ctx.lineWidth = stroke;
  ctx.stroke();
  ctx.restore();
}

async function saveCopy(dialog, image, marks, width, height) {
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const ctx = copy.getContext('2d');
  ctx.drawImage(image, 0, 0, width, height);
  for (const mark of marks) paint(ctx, mark, width);
  const png = await new Promise(resolve => copy.toBlob(resolve, 'image/png'));
  copy.width = copy.height = 0;
  if (!dialog.open) return;
  if (!png) throw new Error('PNG encoding failed');
  const link = document.createElement('a');
  const url = URL.createObjectURL(png);
  link.href = url;
  link.download = 'webbrain-screenshot-marked.png';
  dialog.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    // The browser may still be resolving the blob when the dialog closes.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  dialog.close();
}

function add(parent, tag, className, label = '') {
  const child = document.createElement(tag);
  child.className = className;
  child.textContent = label;
  if (tag === 'button') child.type = 'button';
  parent.append(child);
  return child;
}

function enableDrawing(dialog, image, stage, size, hint, controls, save, error) {
  const [width, height] = fit(image.naturalWidth, image.naturalHeight, 16384, 16_000_000);
  const original = `${image.naturalWidth} × ${image.naturalHeight}`;
  const output = `${width} × ${height}`;
  size.textContent = original === output ? output : `${original} → ${output}`;

  const surface = add(stage, 'div', 'markup-surface');
  image.alt = '';
  image.draggable = false;
  surface.append(image);
  const canvas = add(surface, 'canvas', 'markup-preview');
  [canvas.width, canvas.height] = fit(width, height, 8192, 2_000_000);
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / width, canvas.height / height);
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-describedby', hint.id);
  const cursor = add(surface, 'span', 'markup-cursor');
  cursor.hidden = true;
  const marks = [];
  let tool = 'arrow';
  let pointer = null;
  let from = null;
  let point = { x: Math.round(width / 2), y: Math.round(height / 2) };
  let saving = false;
  const tools = ['arrow', 'highlight', 'cover'].map(name => {
    const button = add(controls, 'button', `markup-${name}`, t(`sp.markup.${name}`));
    button.addEventListener('click', () => {
      tool = name;
      reset();
    });
    return button;
  });
  const history = add(controls, 'div', 'markup-history');
  const undo = add(history, 'button', 'markup-undo', t('sp.markup.undo'));
  const clear = add(history, 'button', 'markup-clear', t('sp.markup.clear'));

  function render() {
    ctx.clearRect(0, 0, width, height);
    for (const mark of marks) paint(ctx, mark, width);
    if (from) paint(ctx, { tool, from, to: point }, width);
    undo.disabled = clear.disabled = save.disabled = saving || !marks.length || !!from;
  }

  function reset() {
    from = pointer = null;
    cursor.hidden = true;
    for (const button of tools) {
      const selected = button.classList.contains(`markup-${tool}`);
      button.setAttribute('aria-pressed', String(selected));
      if (selected) canvas.setAttribute('aria-label', button.textContent);
    }
    render();
  }

  function finish() {
    const moved = tool === 'arrow'
      ? from.x !== point.x || from.y !== point.y
      : from.x !== point.x && from.y !== point.y;
    if (moved) marks.push({ tool, from, to: point });
    reset();
  }

  const clamp = (n, max) => Math.max(0, Math.min(max, Math.round(n)));
  function position(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((event.clientX - rect.left) * width / rect.width, width),
      y: clamp((event.clientY - rect.top) * height / rect.height, height),
    };
  }

  canvas.addEventListener('pointerdown', event => {
    if (saving || event.button !== 0 || pointer !== null) return;
    canvas.setPointerCapture(event.pointerId);
    pointer = event.pointerId;
    cursor.hidden = true;
    from = point = position(event);
    render();
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    point = position(event);
    render();
  });
  canvas.addEventListener('pointerup', event => {
    if (pointer !== event.pointerId) return;
    point = position(event);
    finish();
  });
  canvas.addEventListener('lostpointercapture', event => {
    if (pointer === event.pointerId) reset();
  });

  canvas.addEventListener('keydown', event => {
    if (saving || pointer !== null) return;
    const step = event.shiftKey ? 1 : Math.max(1, Math.round(width / 60));
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (event.key === 'Enter' && !event.repeat) {
      if (from) finish();
      else from = point;
    } else if (Object.hasOwn(moves, event.key)) {
      const [dx, dy] = moves[event.key];
      point = { x: clamp(point.x + dx, width), y: clamp(point.y + dy, height) };
    } else return;
    event.preventDefault();
    cursor.style.left = `${100 * point.x / width}%`;
    cursor.style.top = `${100 * point.y / height}%`;
    cursor.hidden = false;
    cursor.scrollIntoView({ block: 'nearest' });
    render();
  });
  canvas.addEventListener('blur', () => {
    if (pointer === null) reset();
  });

  undo.addEventListener('click', () => { marks.pop(); reset(); });
  clear.addEventListener('click', () => { marks.length = 0; reset(); });
  dialog.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      undo.click();
    }
  });
  save.addEventListener('click', async () => {
    saving = true;
    render();
    save.textContent = t('sp.screenshot.saving');
    try {
      await saveCopy(dialog, image, marks, width, height);
    } catch {
      saving = false;
      save.textContent = t('sp.markup.save');
      error.textContent = t('sp.markup.error');
      render();
    }
  });
  reset();
}

async function openEditor(src) {
  const dialog = add(document.body, 'dialog', 'screenshot-markup');
  const header = add(dialog, 'header', 'markup-header');
  const title = add(header, 'h2', '', t('sp.markup.edit'));
  title.id = 'markup-title';
  const size = add(header, 'span', 'markup-size');
  size.dir = 'ltr';
  const note = add(dialog, 'p', 'markup-note', t('sp.markup.note'));
  note.id = 'markup-note';
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.setAttribute('aria-describedby', note.id);
  const controls = add(dialog, 'div', 'markup-controls');
  const stage = add(dialog, 'div', 'markup-stage');
  const hint = add(dialog, 'p', 'markup-hint', t('sp.markup.hint'));
  hint.id = 'markup-hint';
  const error = add(dialog, 'p', 'markup-error');
  error.setAttribute('role', 'alert');
  const actions = add(dialog, 'footer', 'markup-actions');
  const cancel = add(actions, 'button', '', t('sp.plan.cancel'));
  const save = add(actions, 'button', 'markup-save', t('sp.markup.save'));
  save.disabled = true;
  cancel.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.addEventListener('keydown', event => event.stopPropagation());
  dialog.showModal();
  try {
    // Always decode a fresh local PNG. Never follow a restored image's srcset.
    const image = new Image();
    image.src = src;
    await image.decode();
    if (!dialog.open) return;
    enableDrawing(dialog, image, stage, size, hint, controls, save, error);
    controls.firstElementChild.focus();
  } catch {
    hint.hidden = controls.hidden = stage.hidden = true;
    error.textContent = t('sp.markup.error');
  }
}

// Saved chat HTML predates this action. Rebuild it alongside the original
// download button, without changing the screenshot or its staged metadata.
export function bindScreenshotMarkup(root) {
  for (const actions of root.querySelectorAll('.screenshot-result-actions')) {
    const image = actions.closest('.screenshot-result')?.querySelector('.screenshot-result-image');
    const previous = actions.querySelector('.screenshot-markup-btn');
    if (!image?.matches('[src^="data:image/png;base64," i]')) {
      previous?.remove();
      continue;
    }
    const button = previous || add(actions, 'button', 'screenshot-markup-btn');
    button.textContent = t('sp.markup.edit');
    button.dataset.i18n = 'sp.markup.edit';
    button.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      const src = image.getAttribute('src') || '';
      if (/^data:image\/png;base64,/i.test(src) && !document.querySelector('.screenshot-markup[open]')) {
        openEditor(src);
      }
    };
  }
}
