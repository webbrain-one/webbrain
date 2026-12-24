/**
 * WebBrain In-Page Overlay UI (content script, Chrome MV3 & Firefox MV2)
 *
 * Replaces the default side-panel open on normal webpages with a 3-stage
 * floating interface inside a closed Shadow DOM:
 *   1. Bottom Floating Command Bar  — compact frosted-glass bar with Ask/Act toggle
 *   2. Retracted Thinking Capsule   — bar dissolves so the page stays unobstructed;
 *                                     neural-circuit brain mark + live step + Stop
 *   3. Page-Top Editorial Overlay   — centered translucent answer card with safe
 *                                     Markdown, copy, inline follow-up, and Side Panel handoff
 *
 * Automatically adapts between Warm Cream Light Glass (on light pages) and
 * Dark Indigo Glass (on dark pages) by sampling the active host webpage's
 * background luminance and observing live theme changes.
 *
 * Isolation & safety:
 *   - Top frame only.
 *   - Closed Shadow DOM registered in window.__wbPageMonitorDecorations so
 *     accessibility-tree.js and page-monitor.js never inspect it.
 *   - Hides cleanly during WB_HIDE_FOR_TOOL_USE vision captures and restores
 *     on WB_SHOW_AFTER_TOOL_USE.
 *   - Safe DOM-based Markdown renderer (no unsafe HTML injection).
 */
(function () {
  if (window.top !== window || window.__webbrainOverlayUiInjected) return;
  window.__webbrainOverlayUiInjected = true;

  const api = globalThis.browser || globalThis.chrome;
  if (!api?.runtime) return;

  // WebBrain mono mark (optical small variant, viewBox 0 0 100 100, fill-rule evenodd).
  const WB_MARK_PATH = 'M46.6 93.2C46 92.7 45.5 91.5 45 89.6C44.6 87.9 44 86 43.7 85.2C42.8 83.1 42.9 82.9 44.7 81.9C45.6 81.4 47.2 80.2 48.2 79.3L50 77.6L51.5 78.9C52.2 79.7 53.7 80.8 54.7 81.5C57.1 83.1 57.1 83.3 56.2 85.6C55.8 86.7 55.2 88.6 55 89.9C54.3 93.2 53.5 93.8 50 93.8C48.1 93.8 47.2 93.7 46.6 93.2ZM26.6 81.8C24.1 80.9 21.6 79.3 20.6 77.8C19.2 75.8 19.3 75.5 21.5 75.2C23.4 75 26.9 73.1 26.9 72.3C26.9 72 26.5 71.9 25.7 72.1C19.4 73.3 16 72 14.6 67.9C14.4 67.1 14 66.5 13.8 66.5C12.5 66.5 13.1 69.9 14.8 72.1C16.3 74 16.1 74.1 13.2 73.3C3.5 70.4 5.5 55.2 15.3 57.3C17.9 57.8 18 57.1 15.7 55.9C11.7 53.8 5.8 56.7 4.5 61.4C4 63.3 3.8 63.4 3 62.4C-0.1 59 -0 50.7 3.1 47.9C3.7 47.3 3.8 47.4 4.4 48.3C5.3 49.7 5.9 49.5 5.6 47.7C5.3 46 5.9 43.5 6.9 42.2C7.8 41 7.9 40.8 7.2 40.8C6.7 40.8 5.1 42.3 3.4 44.5C1.6 46.9 1.6 40.5 3.4 37C4.5 35 5.3 34.1 7.1 32.9C8.4 32 8.5 31.8 8.6 29.9C8.7 27.1 10.4 23.9 12.6 21.9C17.9 17.2 29 17.5 28.9 22.2C28.9 25.5 28.5 26.4 26.8 26.7C24 27.2 22.9 28.5 25.3 28.5C28.7 28.5 31.2 31.5 31.2 35.6C31.2 39 31.7 40.2 34.2 42.9C37.2 46.1 38.1 49 36.7 52.2C36.2 53.5 36.2 53.6 36.8 54.3C37.8 55.4 37.8 55.4 41.5 48.4C46.3 39.5 47.7 38.2 51.5 39.2C53.7 39.8 54.6 40.9 58.3 48C62 55 62.2 55.3 63.2 54.3C63.8 53.7 63.8 53.5 63.3 52.2C61.9 49 62.7 46.3 66 42.7C67.3 41.2 68.5 40 68.5 39.9C68.5 39.9 68.7 38.1 68.8 36.1C69.2 31 70.7 29 74.4 28.6C75.4 28.4 76.2 28.2 76.2 27.9C76.2 27.4 73.7 26.5 72.4 26.5C71.8 26.5 71.5 26.3 71.5 25.6C71.5 25.1 71.4 24.2 71.1 23.6C70.4 21.4 73 18.5 75.7 18.5C76.9 18.5 77.1 17.7 76.1 17.4C74.8 16.9 72 17.6 70.6 18.6L69.3 19.6L67.6 17.9C65.8 16.3 62.9 14.7 62.4 15.1C62.3 15.2 63.2 16.3 64.4 17.4C68.3 20.9 70.1 26.3 68.3 29L67.6 30.1L66.7 29.2C65.4 28 65 28.6 65.8 30.3C66.4 31.5 66.5 32.2 66.2 35.2C65.9 39.4 65.3 40.5 62.8 41.6C61.6 42.1 61.2 42.5 61.3 42.9C61.4 43.3 61.3 44 60.9 44.7L60.3 45.9L58.8 43C57 39.7 55.4 37.9 53.4 36.9C51.8 36.1 51.5 35.6 51.5 33.1C51.6 30.9 52.3 29.9 54.7 28.9C57 27.9 56.8 27.1 54.5 27.4C53.6 27.5 52.6 27.7 52.2 27.9C51.7 28.1 51.6 27.8 51.3 26C50.8 21.8 51.6 20 54.5 19C57.1 18.1 56.3 17.1 53.5 17.7C51.3 18.2 51.4 18.3 51.4 13.9C51.4 8.8 51.6 8.3 53.6 7.2C57.4 5.2 64.6 6.5 67.2 9.8C68.2 11.1 68.3 11.2 71 11.2C75.5 11.2 78.7 13.2 80.4 17C81 18.5 81.4 18.9 82.5 19.2C87 20.4 90.5 24.4 91.4 29C91.6 30.1 91.5 30.5 91 30.9C90.4 31.4 90.5 31.5 92.4 32.6C94.5 33.8 96.2 35.7 97.2 38.2C97.9 39.7 98.2 43.9 97.8 44.5C97.4 45.2 96.3 44.8 96 43.9C95.7 42.9 93.1 40.6 92.8 40.9C92.7 41.1 92.7 41.5 93 41.8C94 43.2 94.4 44.5 94.5 46.7C94.5 48 94.6 49.1 94.6 49.2C94.6 49.3 95.1 48.9 95.6 48.3C96.5 47.2 96.5 47.1 97.1 47.9C99.5 50.9 100.1 56.1 98.5 59.9C97.4 62.4 96.3 63.5 95.9 62.5C94.9 59.1 93.4 57.3 91 56.1C89 55 85.9 55 84.2 56C82.8 56.8 82.6 57.6 83.8 57.4C89.5 56.3 93.1 59 93.1 64.5C93.1 68.9 90.9 72.1 86.9 73.3C83.9 74.1 83.6 74 84.8 72.6C86.1 71.1 86.9 69.2 86.9 67.9C86.9 66.4 86.2 66.4 85.6 67.8C83.8 72.1 80.4 73.4 74.3 72.1C73.6 71.9 73.1 72 73.1 72.2C73.1 73 76.7 75 78.5 75.2C80.6 75.5 80.8 75.9 79.5 77.7C74.1 85.7 54.2 82.4 51.4 73C51 71.9 50.8 70.5 50.8 70C50.8 67.3 49.4 68.3 49.1 71.2C48.4 77.4 41.7 81.7 32.1 82.1C29.5 82.3 27.8 82.1 26.6 81.8ZM34.5 78.6C36 78 37.7 76.7 37.7 76.1C37.7 75.5 36.2 75.8 34 76.9C32.8 77.6 31.4 78.1 30.8 78.1C29.7 78.1 29 78.5 29.5 79C30 79.4 33.1 79.2 34.5 78.6ZM70.5 78.7C70.5 78.4 69.7 78.1 68.9 78C68 77.9 66.5 77.3 65.4 76.7C63.2 75.4 61.7 75.6 62.9 77C64.5 78.8 70.8 80.1 70.5 78.7ZM40.9 69.4C42.2 69.1 43.8 68.8 44.4 68.8C45.3 68.7 45.6 68.5 45.5 67.9C45.4 67.4 45.9 66.1 46.6 64.9C47.3 63.8 48.3 61.9 48.8 60.8C50.1 58.3 50 58.3 51.6 61.6C52.3 63.1 53.3 65 53.9 65.8C54.6 66.7 54.8 67.4 54.6 67.7C54.1 68.5 54.5 68.8 56.2 68.8C57 68.8 58.1 69 58.4 69.2C59.7 69.9 63.2 70.1 65 69.6C66.4 69.3 67.3 68.6 69.6 66.1C72.6 63 73.8 62.3 76.4 62.3C78.2 62.3 78 61.6 75.9 60.7C74.2 60 74.2 59.9 74.5 58.5C75.4 53.5 77.8 51.1 82.7 50C85 49.6 87.9 47.9 88.3 47C88.6 46.1 88.2 46 86.9 46.8C85.7 47.4 79.2 48.6 78.9 48.2C78.2 47.5 81.7 40.9 84 38.7C87.6 35.3 87.9 31.3 84.8 28.5C83.7 27.4 83.2 27.6 83.9 28.9C85.3 31.6 84.1 35.5 81.2 37.2C79.4 38.4 79.3 38.5 76.7 44.7C68.2 65.1 67.1 66.9 62.1 66.9C58.2 66.9 56.9 65.6 53 58C51.6 55.1 50.2 52.7 50 52.7C49.8 52.7 48.3 55.5 46.5 58.8C42.9 65.9 42.2 66.6 38.3 66.8C33.4 67.1 32.2 65.5 25.5 50L20.6 38.4L18.6 37.1C15.9 35.3 15.1 32.4 16.3 28.6C16.8 27.2 15.9 27.5 14.6 29.3C12.2 32.6 12.9 36.2 16.4 39.1C18.2 40.6 21.8 47.6 21.1 48.2C20.8 48.5 14.3 47.4 13.2 46.8C10.7 45.5 11.6 47.3 14.2 49C14.8 49.3 16.2 49.8 17.3 50C21.5 50.9 23.3 52.3 24.8 56.1C26.1 59.2 26.1 60.2 24.7 60.6C21.7 61.3 21.9 62.1 25.2 62.5C27 62.7 27.3 63 29.8 65.6C34 69.9 36 70.6 40.9 69.4ZM39.1 44.8C38.8 44.1 38.6 43.3 38.6 43C38.6 42.6 38 42 36.9 41.5C34.5 40.2 33.9 39 33.8 34.8C33.7 32.2 33.8 31 34.3 30.1C35.1 28.6 34.7 28.2 33.3 29.2L32.3 30L31.7 29C29.9 26.3 31.8 20.8 35.6 17.4C37 16.2 37.6 15.4 37.3 15.2C36.8 14.9 32.9 17.2 31.7 18.6L30.8 19.7L29.5 18.7C27.8 17.5 26.1 16.9 22.8 16.7C19.7 16.4 19.6 16.3 21 14.6C22.9 12.4 25.1 11.4 28.7 11.2C31.8 11.1 31.9 11 32.9 9.8C36.1 5.5 46.9 5 48.5 9.1C48.9 10.3 49 17.6 48.5 17.8C48.4 17.9 47.6 17.9 46.7 17.7C45.8 17.5 45 17.5 44.5 17.7C43.6 18.2 43.9 18.7 45.3 19C48.2 19.5 49.5 22.6 48.7 26.7C48.5 28 48.3 28.1 47.6 27.8C46.3 27.4 44.1 27.4 44 27.9C43.9 28.1 44.7 28.7 45.8 29.1C49.1 30.5 50 35 47.2 36.5C44.9 37.7 43.1 39.7 41.4 42.8L39.7 45.9L39.1 44.8Z';

  // Traced W & brain outline geometry (from src/ui/activity-brain.js).
  const BRAIN_W = [[-0.66, -0.38], [-0.34, 0.3], [0, -0.1], [0.34, 0.3], [0.66, -0.38]];
  const BRAIN_OUTLINE = [
    0.00, -0.82, -0.07, -0.87, -0.15, -0.89, -0.24, -0.88, -0.31, -0.84, -0.38, -0.79,
    -0.47, -0.79, -0.54, -0.75, -0.60, -0.69, -0.65, -0.63, -0.73, -0.59, -0.79, -0.53,
    -0.83, -0.46, -0.84, -0.37, -0.91, -0.32, -0.95, -0.25, -0.97, -0.16, -0.95, -0.08,
    -0.97, -0.01, -1.00, 0.07, -0.99, 0.16, -0.96, 0.23, -0.90, 0.28, -0.86, 0.35,
    -0.82, 0.43, -0.75, 0.47, -0.66, 0.48, -0.61, 0.53, -0.56, 0.60, -0.49, 0.64,
    -0.40, 0.65, -0.31, 0.65, -0.23, 0.63, -0.22, 0.55, -0.15, 0.51, -0.06, 0.51,
    0.00, 0.47, 0.07, 0.51, 0.16, 0.51, 0.22, 0.55, 0.23, 0.63, 0.32, 0.65,
    0.41, 0.65, 0.49, 0.63, 0.56, 0.59, 0.61, 0.52, 0.66, 0.47, 0.74, 0.47,
    0.82, 0.43, 0.86, 0.35, 0.89, 0.28, 0.96, 0.23, 0.99, 0.16, 1.00, 0.07,
    0.97, -0.01, 0.95, -0.08, 0.97, -0.16, 0.95, -0.25, 0.90, -0.32, 0.84, -0.37,
    0.83, -0.46, 0.79, -0.53, 0.73, -0.59, 0.65, -0.63, 0.60, -0.69, 0.54, -0.75,
    0.47, -0.79, 0.38, -0.79, 0.31, -0.85, 0.24, -0.88, 0.15, -0.89, 0.07, -0.87,
  ];

  const TOOL_LABELS = {
    get_accessibility_tree: 'Reading page structure…',
    read_page: 'Reading page content…',
    get_interactive_elements: 'Scanning controls…',
    get_window_info: 'Checking viewport…',
    extract_data: 'Extracting page data…',
    get_selection: 'Reading selection…',
    scroll: 'Scrolling page…',
    wait_for_stable: 'Waiting for page…',
    calculate: 'Calculating…',
    click: 'Clicking element…',
    click_ax: 'Clicking element…',
    type_text: 'Typing into field…',
    type_ax: 'Typing into field…',
    set_field: 'Updating form field…',
    set_checked: 'Updating checkbox…',
    press_keys: 'Sending keystrokes…',
    navigate: 'Opening page…',
    find_text: 'Searching page text…',
    wait_for_element: 'Waiting for element…',
    take_screenshot: 'Inspecting page visuals…',
    web_search: 'Searching the web…',
    done: 'Finishing up…',
  };

  let host = null;
  let shadow = null;
  let rootEl = null;
  let stage = 'idle'; // 'idle' | 'bar' | 'thinking' | 'overlay'
  let themePreference = 'auto'; // 'auto' | 'dark' | 'light'
  let resolvedTheme = 'dark';
  let mode = 'ask'; // 'ask' | 'act'
  let midRunMode = 'steer'; // 'steer' | 'queue'
  let midRunOpen = false;
  let queuedFollowUps = [];
  let activeRequestId = null;
  let lastQuestion = '';
  let lastAnswer = '';
  let lastMode = 'ask';
  let lastError = '';
  let needsPanelHandoffReason = '';
  let streamedBuffer = '';
  let stepCount = 0;
  let hiddenForToolUse = false;
  let hostThemeObserver = null;
  let hostAttachObserver = null;
  let hostThemeDebounce = 0;
  let hideHostTimer = 0;
  let brainAnim = null;

  // Cached shadow elements
  let ui = null;

  const decorations = () => (window.__wbPageMonitorDecorations ??= new WeakSet());

  // ── Active Host-Page Light/Dark Detection ──────────────────────────────
  const NON_SURFACE_TAGS = new Set([
    'IMG', 'VIDEO', 'CANVAS', 'SVG', 'PICTURE', 'FIGURE', 'PRE', 'CODE', 'IFRAME',
  ]);

  function parseRgba(colorStr) {
    if (!colorStr || colorStr === 'transparent' || colorStr === 'none') return null;
    const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)$/i.exec(colorStr.trim());
    if (!m) return null;
    const a = m[4] == null ? 1 : Number(m[4]);
    if (!Number.isFinite(a) || a < 0.08) return null;
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: Math.min(1, Math.max(0, a)) };
  }

  function relativeLuminance({ r, g, b }) {
    const lin = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function samplePointBg(x, y) {
    if (typeof document.elementsFromPoint !== 'function') return null;
    let els = [];
    try {
      els = document.elementsFromPoint(x, y) || [];
    } catch {
      return null;
    }
    for (const el of els) {
      if (!el || el === host || el.hasAttribute?.('data-webbrain-overlay-host')) continue;
      if (el.id === 'webbrain-agent-stop-container' || el.id === 'webbrain-selection-shortcut-host') continue;
      if (NON_SURFACE_TAGS.has(el.tagName)) continue;
      const bg = parseRgba(getComputedStyle(el).backgroundColor);
      if (bg && bg.a >= 0.45) return bg;
    }
    return null;
  }

  function detectHostPageTheme() {
    // 1. Prefer opaque body/html page canvas first: stable across scrolling and
    //    immune to dark hero photos, videos, or code blocks passing under the viewport.
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const c = parseRgba(getComputedStyle(el).backgroundColor);
      if (c && c.a >= 0.5) return relativeLuminance(c) < 0.42 ? 'dark' : 'light';
    }

    // 2. Fallback to sampling spread points across the viewport for full-bleed
    //    app shells (e.g. React/Next wrappers) where html/body stay transparent.
    const samples = [];
    const w = window.innerWidth || 1200;
    const h = window.innerHeight || 800;
    const pts = [
      [w * 0.12, h * 0.25],
      [w * 0.88, h * 0.25],
      [w * 0.5, h * 0.5],
      [w * 0.12, h * 0.78],
      [w * 0.88, h * 0.78],
    ];
    for (const [x, y] of pts) {
      const c = samplePointBg(x, y);
      if (c) samples.push(relativeLuminance(c));
    }
    if (samples.length >= 2) {
      samples.sort((a, b) => a - b);
      const median = samples[Math.floor(samples.length / 2)];
      return median < 0.42 ? 'dark' : 'light';
    }

    // 3. Fallback to explicit color-scheme / data-theme declaration.
    for (const el of [document.documentElement, document.body]) {
      if (!el) continue;
      const attr = `${el.getAttribute?.('data-theme') || ''} ${el.getAttribute?.('data-color-mode') || ''}`.toLowerCase();
      if (/\bdark\b/.test(attr)) return 'dark';
      if (/\blight\b/.test(attr)) return 'light';
    }
    const cs = (getComputedStyle(document.documentElement).colorScheme || '').toLowerCase();
    if (cs.includes('dark') && !cs.includes('light')) return 'dark';
    if (cs.includes('light') && !cs.includes('dark')) return 'light';

    // Default unstyled HTML pages render on a light canvas.
    return 'light';
  }

  function applyTheme(forceDetect = false) {
    if (themePreference === 'dark' || themePreference === 'light') {
      resolvedTheme = themePreference;
    } else if (forceDetect || !resolvedTheme) {
      resolvedTheme = detectHostPageTheme();
    }
    if (rootEl) {
      rootEl.setAttribute('data-wb-theme', resolvedTheme);
    }
    if (ui?.themeBtn) {
      const label = themePreference === 'auto'
        ? `Auto (${resolvedTheme === 'dark' ? 'Dark' : 'Cream'})`
        : themePreference === 'dark' ? 'Dark' : 'Cream';
      ui.themeBtn.title = `Theme: ${label} — click to cycle`;
      ui.themeBtn.textContent = themePreference === 'auto' ? 'Auto' : (themePreference === 'dark' ? 'Dark' : 'Cream');
    }
  }

  function startHostThemeObserver() {
    if (hostThemeObserver || !document.documentElement) return;
    const schedule = () => {
      if (themePreference !== 'auto' || stage === 'idle') return;
      clearTimeout(hostThemeDebounce);
      hostThemeDebounce = setTimeout(() => applyTheme(true), 180);
    };
    hostThemeObserver = new MutationObserver(schedule);
    hostThemeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme', 'data-color-mode'],
    });
    if (document.body) {
      hostThemeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme', 'data-color-mode'],
      });
    }
  }

  function stopHostThemeObserver() {
    if (hostThemeObserver) {
      hostThemeObserver.disconnect();
      hostThemeObserver = null;
    }
    clearTimeout(hostThemeDebounce);
  }

  // ── Neural Brain Indicator Canvas (matching src/ui/activity-brain.js) ──
  function createBrainCanvasController(canvas) {
    const SIZE = 22;
    const dpr = Math.max(2, window.devicePixelRatio || 1);
    canvas.width = canvas.height = SIZE * dpr;
    const ctx = canvas.getContext('2d');
    const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;

    const toPx = ([x, y]) => [SIZE * (0.5 + x * 0.43), SIZE * (0.52 + y * 0.43)];
    const wPts = BRAIN_W.map(toPx);
    const outlinePts = [];
    for (let i = 0; i < BRAIN_OUTLINE.length; i += 2) {
      outlinePts.push(toPx([BRAIN_OUTLINE[i], BRAIN_OUTLINE[i + 1]]));
    }

    const segLens = [];
    let wTotal = 0;
    for (let i = 1; i < wPts.length; i++) {
      const d = Math.hypot(wPts[i][0] - wPts[i - 1][0], wPts[i][1] - wPts[i - 1][1]);
      segLens.push(d);
      wTotal += d;
    }

    function pointOnW(u) {
      let target = Math.max(0, Math.min(1, u)) * wTotal;
      for (let i = 0; i < segLens.length; i++) {
        if (target <= segLens[i] || i === segLens.length - 1) {
          const t = segLens[i] ? target / segLens[i] : 0;
          return [
            wPts[i][0] + (wPts[i + 1][0] - wPts[i][0]) * t,
            wPts[i][1] + (wPts[i + 1][1] - wPts[i][1]) * t,
          ];
        }
        target -= segLens[i];
      }
      return wPts[wPts.length - 1];
    }

    let raf = 0;
    let running = false;

    function draw(now) {
      const dark = resolvedTheme !== 'light';
      const strokeBase = dark ? 'rgba(180, 183, 212, 0.36)' : 'rgba(107, 91, 71, 0.35)';
      const accent = dark ? [139, 132, 255] : [91, 82, 232];
      const hot = dark ? [242, 240, 255] : [67, 56, 202];

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);

      const cycle = reduced() ? 0.42 : ((now % 1550) / 1550);
      const active = cycle < 0.65;
      const headU = active ? cycle / 0.65 : 1;

      // Brain outline
      ctx.beginPath();
      outlinePts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      const outlineBoost = active ? 0.25 + 0.45 * Math.sin(headU * Math.PI) : 0.2;
      ctx.strokeStyle = `rgba(${accent[0]},${accent[1]},${accent[2]},${outlineBoost.toFixed(3)})`;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // Base W
      ctx.beginPath();
      wPts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = strokeBase;
      ctx.lineWidth = 1.45;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Glowing spark running along the W
      if (active) {
        const tailU = Math.max(0, headU - 0.32);
        const steps = 12;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const [x, y] = pointOnW(tailU + ((headU - tailU) * i) / steps);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${accent[0]},${accent[1]},${accent[2]},0.95)`;
        ctx.lineWidth = 1.9;
        ctx.stroke();

        const [hx, hy] = pointOnW(headU);
        const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 3.8);
        g.addColorStop(0, `rgba(${hot[0]},${hot[1]},${hot[2]},0.95)`);
        g.addColorStop(0.45, `rgba(${accent[0]},${accent[1]},${accent[2]},0.6)`);
        g.addColorStop(1, `rgba(${accent[0]},${accent[1]},${accent[2]},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hx, hy, 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function tick(now) {
      if (!running) return;
      draw(now);
      raf = requestAnimationFrame(tick);
    }

    return {
      start() {
        if (running) return;
        running = true;
        raf = requestAnimationFrame(tick);
      },
      stop() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      },
    };
  }

  // ── Safe DOM-Only Markdown Renderer (no innerHTML for model output) ────
  function appendInlineNodes(parent, text) {
    const tokenRe = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))/g;
    let lastIndex = 0;
    let match;
    while ((match = tokenRe.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const raw = match[0];
      if (raw.startsWith('`')) {
        const code = document.createElement('code');
        code.className = 'wb-inline-code';
        code.textContent = raw.slice(1, -1);
        parent.appendChild(code);
      } else if (raw.startsWith('**')) {
        const strong = document.createElement('strong');
        strong.textContent = raw.slice(2, -2);
        parent.appendChild(strong);
      } else if (raw.startsWith('*')) {
        const em = document.createElement('em');
        em.textContent = raw.slice(1, -1);
        parent.appendChild(em);
      } else if (match[2] && match[3]) {
        const a = document.createElement('a');
        a.href = match[3];
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = match[2];
        parent.appendChild(a);
      }
      lastIndex = tokenRe.lastIndex;
    }
    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function renderMarkdownSafe(container, markdown) {
    container.textContent = '';
    const src = String(markdown || '').replace(/\r\n/g, '\n').trim();
    if (!src) {
      const p = document.createElement('p');
      p.textContent = 'Done.';
      container.appendChild(p);
      return;
    }

    const lines = src.split('\n');
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      if (/^\s*```/.test(line)) {
        const lang = line.replace(/^\s*```/, '').trim();
        const codeLines = [];
        i += 1;
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;
        const pre = document.createElement('pre');
        pre.className = 'wb-code-block';
        if (lang) {
          const badge = document.createElement('span');
          badge.className = 'wb-code-lang';
          badge.textContent = lang;
          pre.appendChild(badge);
        }
        const code = document.createElement('code');
        code.textContent = codeLines.join('\n');
        pre.appendChild(code);
        container.appendChild(pre);
        continue;
      }

      // Blank line
      if (!line.trim()) {
        i += 1;
        continue;
      }

      // Heading
      const heading = /^(#{1,4})\s+(.+)$/.exec(line);
      if (heading) {
        const h = document.createElement('h' + Math.min(4, heading[1].length + 1));
        h.className = 'wb-md-heading';
        appendInlineNodes(h, heading[2].trim());
        container.appendChild(h);
        i += 1;
        continue;
      }

      // Markdown table
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const parseCells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
        const headers = parseCells(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          rows.push(parseCells(lines[i]));
          i += 1;
        }
        const table = document.createElement('table');
        table.className = 'wb-mini-table';
        const thead = document.createElement('thead');
        const hr = document.createElement('tr');
        for (const text of headers) {
          const th = document.createElement('th');
          appendInlineNodes(th, text);
          hr.appendChild(th);
        }
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = document.createElement('tbody');
        for (const r of rows) {
          const tr = document.createElement('tr');
          for (let c = 0; c < headers.length; c++) {
            const td = document.createElement('td');
            appendInlineNodes(td, r[c] || '');
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        container.appendChild(table);
        continue;
      }

      // Blockquote
      if (/^\s*>\s?/.test(line)) {
        const bq = document.createElement('blockquote');
        bq.className = 'wb-blockquote';
        const qLines = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          qLines.push(lines[i].replace(/^\s*>\s?/, ''));
          i += 1;
        }
        appendInlineNodes(bq, qLines.join(' '));
        container.appendChild(bq);
        continue;
      }

      // Unordered list
      if (/^\s*[-*•]\s+/.test(line)) {
        const ul = document.createElement('ul');
        ul.className = 'wb-md-list';
        while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
          const li = document.createElement('li');
          appendInlineNodes(li, lines[i].replace(/^\s*[-*•]\s+/, '').trim());
          ul.appendChild(li);
          i += 1;
        }
        container.appendChild(ul);
        continue;
      }

      // Ordered list
      if (/^\s*\d+\.\s+/.test(line)) {
        const ol = document.createElement('ol');
        ol.className = 'wb-md-list wb-md-ol';
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          const li = document.createElement('li');
          appendInlineNodes(li, lines[i].replace(/^\s*\d+\.\s+/, '').trim());
          ol.appendChild(li);
          i += 1;
        }
        container.appendChild(ol);
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length
        && lines[i].trim()
        && !/^\s*(```|#{1,4}\s|>\s?|[-*•]\s|\d+\.\s)/.test(lines[i])
      ) {
        pLines.push(lines[i]);
        i += 1;
      }
      const p = document.createElement('p');
      p.className = 'wb-md-p';
      appendInlineNodes(p, pLines.join(' '));
      container.appendChild(p);
    }
  }

  // ── Messaging helpers ──────────────────────────────────────────────────
  function sendBg(payload) {
    return new Promise((resolve) => {
      try {
        const res = api.runtime.sendMessage(payload, (response) => {
          const err = api.runtime.lastError;
          if (err) resolve({ ok: false, error: err.message });
          else resolve(response || { ok: false, error: 'No response from WebBrain.' });
        });
        if (res && typeof res.then === 'function') {
          res.then((r) => resolve(r || { ok: false, error: 'No response from WebBrain.' }))
            .catch((e) => resolve({ ok: false, error: e?.message || String(e) }));
        }
      } catch (e) {
        resolve({ ok: false, error: e?.message || String(e) });
      }
    });
  }

  function currentHostLabel() {
    try {
      return (location.hostname || 'this page').replace(/^www\./, '');
    } catch {
      return 'this page';
    }
  }

  // ── Build Closed Shadow DOM Surface ────────────────────────────────────
  function buildStyles() {
    return `
      :host {
        all: initial;
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Segoe UI', Roboto, sans-serif;
      }
      :host::backdrop {
        display: none !important;
        background: transparent !important;
        pointer-events: none !important;
      }
      * { box-sizing: border-box; }
      [hidden] { display: none !important; }

      .wb-root {
        --wb-ease: cubic-bezier(0.22, 1, 0.36, 1);
        --wb-ease-exit: cubic-bezier(0.4, 0, 1, 1);
        --font-mono: 'SF Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        isolation: isolate;
        pointer-events: none;
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Segoe UI', Roboto, sans-serif;
        -webkit-font-smoothing: antialiased;
      }

      .wb-root[data-wb-theme="dark"] {
        --wb-surface: rgba(20, 22, 40, 0.90);
        --wb-overlay-surface: rgba(21, 23, 44, 0.96);
        --wb-surface-solid: #171930;
        --wb-surface-elevated: rgba(32, 36, 66, 0.96);
        --wb-surface-subtle: rgba(255, 255, 255, 0.06);
        --wb-surface-hover: rgba(255, 255, 255, 0.11);
        --wb-ink: #f1f2f8;
        --wb-ink-dim: #b4b7d0;
        --wb-ink-muted: #7e82a3;
        --wb-border: rgba(255, 255, 255, 0.14);
        --wb-border-strong: rgba(139, 132, 255, 0.52);
        --wb-accent: #6c63ff;
        --wb-accent-bright: #9b95ff;
        --wb-accent-glow: rgba(108, 99, 255, 0.32);
        --wb-accent-soft: rgba(108, 99, 255, 0.18);
        --wb-success: #4ade80;
        --wb-warn: #fbbf24;
        --wb-warn-soft: rgba(251, 191, 36, 0.16);
        --wb-danger: #fb7185;
        --wb-danger-soft: rgba(251, 113, 133, 0.15);
        --wb-shadow-bar:
          0 22px 60px -12px rgba(4, 6, 18, 0.68),
          0 8px 24px -6px rgba(4, 6, 18, 0.45),
          inset 0 1px 0 rgba(173, 168, 255, 0.28);
        --wb-shadow-overlay:
          0 34px 90px -16px rgba(3, 4, 14, 0.78),
          0 12px 32px -8px rgba(3, 4, 14, 0.52),
          inset 0 1px 0 rgba(255, 255, 255, 0.16);
        --wb-scrim: rgba(8, 10, 22, 0.52);
        color-scheme: dark;
      }

      .wb-root[data-wb-theme="light"] {
        --wb-surface: rgba(255, 253, 248, 0.94);
        --wb-overlay-surface: rgba(255, 253, 248, 0.97);
        --wb-surface-solid: #fffdf8;
        --wb-surface-elevated: rgba(247, 241, 230, 0.98);
        --wb-surface-subtle: rgba(89, 55, 25, 0.055);
        --wb-surface-hover: rgba(89, 55, 25, 0.10);
        --wb-ink: #2c1810;
        --wb-ink-dim: #665441;
        --wb-ink-muted: #92806b;
        --wb-border: rgba(89, 55, 25, 0.16);
        --wb-border-strong: rgba(91, 82, 232, 0.48);
        --wb-accent: #5b52e8;
        --wb-accent-bright: #4338ca;
        --wb-accent-glow: rgba(91, 82, 232, 0.22);
        --wb-accent-soft: rgba(91, 82, 232, 0.11);
        --wb-success: #15803d;
        --wb-warn: #b45309;
        --wb-warn-soft: rgba(180, 83, 9, 0.12);
        --wb-danger: #c5363c;
        --wb-danger-soft: rgba(197, 54, 60, 0.11);
        --wb-shadow-bar:
          0 20px 54px -12px rgba(44, 24, 16, 0.24),
          0 6px 20px -4px rgba(44, 24, 16, 0.12),
          inset 0 1px 0 rgba(255, 255, 255, 0.95);
        --wb-shadow-overlay:
          0 32px 84px -16px rgba(44, 24, 16, 0.30),
          0 12px 30px -8px rgba(44, 24, 16, 0.16),
          inset 0 1px 0 rgba(255, 255, 255, 0.96);
        --wb-scrim: rgba(20, 14, 10, 0.30);
        color-scheme: light;
      }

      /* ── State 1: Bottom Floating Command Bar ── */
      .wb-command-dock {
        position: absolute;
        left: 50%;
        bottom: 24px;
        transform: translate3d(-50%, 16px, 0);
        width: min(696px, calc(100% - 28px));
        opacity: 0;
        pointer-events: none;
        backface-visibility: hidden;
        transition: opacity 0.22s var(--wb-ease), transform 0.28s var(--wb-ease);
      }
      .wb-root[data-stage="bar"] .wb-command-dock {
        opacity: 1;
        pointer-events: auto;
        transform: translate3d(-50%, 0, 0);
      }
      .wb-root[data-stage="thinking"] .wb-command-dock {
        opacity: 0;
        pointer-events: none;
        transform: translate3d(-50%, 14px, 0);
        transition: opacity 0.18s var(--wb-ease-exit), transform 0.22s var(--wb-ease-exit);
      }

      .wb-starter-row {
        display: flex;
        align-items: center;
        gap: 7px;
        margin-bottom: 9px;
        padding: 0 2px;
        flex-wrap: wrap;
      }
      .wb-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface);
        backdrop-filter: blur(20px) saturate(1.4);
        -webkit-backdrop-filter: blur(20px) saturate(1.4);
        color: var(--wb-ink-dim);
        font: 550 12px/1.2 inherit;
        cursor: pointer;
        box-shadow: 0 8px 20px -8px rgba(0, 0, 0, 0.24);
        transition: border-color 0.15s ease, color 0.15s ease, transform 0.15s ease, background 0.15s ease;
      }
      .wb-chip:hover {
        color: var(--wb-ink);
        border-color: var(--wb-border-strong);
        background: var(--wb-surface-elevated);
        transform: translateY(-1px);
      }
      .wb-chip-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--wb-accent-bright);
      }
      .wb-chip.is-resume {
        margin-left: auto;
        color: var(--wb-accent-bright);
        border-color: var(--wb-border-strong);
      }

      .wb-bar-shell {
        position: relative;
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 54px;
        padding: 7px 8px 7px 13px;
        border-radius: 18px;
        background: var(--wb-surface);
        backdrop-filter: blur(24px) saturate(1.5);
        -webkit-backdrop-filter: blur(24px) saturate(1.5);
        border: 1px solid var(--wb-border);
        box-shadow: var(--wb-shadow-bar);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .wb-bar-shell:focus-within {
        border-color: var(--wb-border-strong);
        box-shadow: var(--wb-shadow-bar), 0 0 0 4px var(--wb-accent-soft);
      }

      .wb-mark-badge {
        width: 28px;
        height: 28px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--wb-accent-soft);
        color: var(--wb-accent-bright);
        flex-shrink: 0;
      }
      .wb-mark-badge svg { width: 17px; height: 17px; display: block; }

      .wb-context-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 999px;
        background: var(--wb-surface-subtle);
        border: 1px solid var(--wb-border);
        color: var(--wb-ink-dim);
        font-size: 11.5px;
        font-weight: 550;
        white-space: nowrap;
        max-width: 140px;
        overflow: hidden;
        text-overflow: ellipsis;
        flex-shrink: 0;
      }
      .wb-context-pill .live-dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--wb-success);
        flex-shrink: 0;
      }

      .wb-bar-input {
        flex: 1;
        min-width: 100px;
        border: none;
        outline: none;
        background: transparent;
        color: var(--wb-ink);
        font: 450 14.5px/1.4 inherit;
      }
      .wb-bar-input::placeholder { color: var(--wb-ink-muted); }

      .wb-mode-pill {
        display: inline-flex;
        padding: 2px;
        border-radius: 10px;
        background: var(--wb-surface-subtle);
        border: 1px solid var(--wb-border);
        flex-shrink: 0;
      }
      .wb-mode-pill button {
        border: none;
        background: transparent;
        color: var(--wb-ink-muted);
        font: 600 11.5px/1 inherit;
        padding: 6px 9px;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .wb-mode-pill button.is-on {
        background: var(--wb-surface-elevated);
        color: var(--wb-ink);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.20);
      }

      .wb-icon-btn {
        height: 32px;
        min-width: 32px;
        padding: 0 7px;
        border-radius: 9px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--wb-ink-dim);
        font: 600 11px/1 inherit;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .wb-icon-btn:hover {
        background: var(--wb-surface-hover);
        color: var(--wb-ink);
      }

      .wb-send-btn {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        border: none;
        background: linear-gradient(135deg, var(--wb-accent), #8b5cf6);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        box-shadow: 0 6px 16px -4px var(--wb-accent-glow);
        transition: transform 0.15s ease, filter 0.15s ease;
      }
      .wb-send-btn:hover { filter: brightness(1.08); transform: translateY(-1px); }
      .wb-send-btn:active { transform: scale(0.96); }

      /* ── State 2: Compact Ambient Thinking Stack (Capsule + Steer/Queue Drawer) ── */
      .wb-thinking-stack {
        position: absolute;
        left: 50%;
        bottom: 22px;
        top: auto;
        transform: translate3d(-50%, 14px, 0);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        max-width: calc(100% - 24px);
        opacity: 0;
        pointer-events: none;
        backface-visibility: hidden;
        transition: opacity 0.24s var(--wb-ease), transform 0.28s var(--wb-ease);
      }
      .wb-root[data-thinking-edge="top"] .wb-thinking-stack {
        bottom: auto;
        top: 18px;
        flex-direction: column-reverse;
        transform: translate3d(-50%, -14px, 0);
      }
      .wb-root[data-stage="thinking"] .wb-thinking-stack {
        opacity: 1;
        transform: translate3d(-50%, 0, 0);
        transition-delay: 0.05s;
      }

      .wb-queue-strip {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
        max-width: min(580px, calc(100vw - 32px));
        pointer-events: auto;
      }
      .wb-queue-chip {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        max-width: min(440px, calc(100vw - 44px));
        padding: 5px 8px 5px 10px;
        border-radius: 999px;
        background: var(--wb-surface);
        backdrop-filter: blur(20px) saturate(1.4);
        -webkit-backdrop-filter: blur(20px) saturate(1.4);
        border: 1px solid var(--wb-border);
        box-shadow: 0 10px 26px -10px rgba(4, 6, 18, 0.36);
        color: var(--wb-ink-dim);
        font-size: 12px;
      }
      .wb-queue-badge {
        font-size: 10.5px;
        font-weight: 650;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--wb-warn-soft);
        color: var(--wb-warn);
        flex-shrink: 0;
      }
      .wb-queue-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--wb-ink);
        font-weight: 500;
      }
      .wb-queue-remove {
        border: none;
        background: transparent;
        color: var(--wb-ink-muted);
        width: 20px;
        height: 20px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        font-size: 13px;
        line-height: 1;
      }
      .wb-queue-remove:hover {
        background: var(--wb-surface-hover);
        color: var(--wb-ink);
      }

      .wb-midrun-drawer {
        width: min(560px, calc(100vw - 28px));
        padding: 10px 11px 11px;
        border-radius: 17px;
        background: var(--wb-surface);
        backdrop-filter: blur(24px) saturate(1.5);
        -webkit-backdrop-filter: blur(24px) saturate(1.5);
        border: 1px solid var(--wb-border-strong);
        box-shadow: var(--wb-shadow-bar);
        pointer-events: auto;
      }
      .wb-midrun-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }
      .wb-midrun-mode {
        display: inline-flex;
        padding: 2px;
        border-radius: 9px;
        background: var(--wb-surface-subtle);
        border: 1px solid var(--wb-border);
      }
      .wb-midrun-mode button {
        border: none;
        background: transparent;
        color: var(--wb-ink-muted);
        font: 600 11.5px/1 inherit;
        padding: 5px 10px;
        border-radius: 7px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .wb-midrun-mode button.is-on {
        background: var(--wb-surface-elevated);
        color: var(--wb-ink);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.18);
      }
      .wb-midrun-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
      }
      .wb-midrun-dot.is-steer { background: var(--wb-accent-bright); }
      .wb-midrun-dot.is-queue { background: var(--wb-warn); }
      .wb-midrun-hint {
        flex: 1;
        min-width: 0;
        font-size: 11.5px;
        color: var(--wb-ink-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wb-midrun-close {
        width: 24px;
        height: 24px;
        border-radius: 7px;
        border: none;
        background: transparent;
        color: var(--wb-ink-muted);
        cursor: pointer;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .wb-midrun-close:hover {
        background: var(--wb-surface-hover);
        color: var(--wb-ink);
      }
      .wb-midrun-form {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 5px 6px 5px 12px;
        border-radius: 12px;
        background: var(--wb-surface-solid);
        border: 1px solid var(--wb-border);
      }
      .wb-midrun-form:focus-within {
        border-color: var(--wb-border-strong);
        box-shadow: 0 0 0 3px var(--wb-accent-soft);
      }
      .wb-midrun-input {
        flex: 1;
        min-width: 80px;
        border: none;
        outline: none;
        background: transparent;
        color: var(--wb-ink);
        font: 450 13.5px/1.35 inherit;
      }
      .wb-midrun-input::placeholder { color: var(--wb-ink-muted); }
      .wb-midrun-submit {
        height: 30px;
        padding: 0 12px;
        border-radius: 9px;
        border: none;
        background: linear-gradient(135deg, var(--wb-accent), #8b5cf6);
        color: #ffffff;
        font: 600 12px/1 inherit;
        cursor: pointer;
        flex-shrink: 0;
        white-space: nowrap;
      }
      .wb-midrun-submit.is-queue {
        background: var(--wb-surface-elevated);
        color: var(--wb-ink);
        border: 1px solid var(--wb-border-strong);
      }
      .wb-midrun-submit:hover { filter: brightness(1.07); }

      .wb-thinking-pill {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        height: 40px;
        padding: 4px 7px 4px 12px;
        border-radius: 999px;
        background: var(--wb-surface);
        backdrop-filter: blur(22px) saturate(1.5);
        -webkit-backdrop-filter: blur(22px) saturate(1.5);
        border: 1px solid var(--wb-border-strong);
        box-shadow: 0 14px 36px -8px rgba(4, 6, 18, 0.45), 0 0 24px -4px var(--wb-accent-glow);
        pointer-events: none;
      }
      .wb-root[data-stage="thinking"] .wb-thinking-pill {
        pointer-events: auto;
      }
      .wb-thinking-pill canvas { width: 22px; height: 22px; display: block; flex-shrink: 0; }
      .wb-thinking-label {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--wb-ink);
        white-space: nowrap;
        max-width: min(260px, 40vw);
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wb-thinking-step {
        font-size: 11px;
        color: var(--wb-ink-muted);
        font-family: var(--font-mono);
      }
      .wb-steer-toggle {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 26px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        color: var(--wb-ink-dim);
        font: 600 11.5px/1 inherit;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .wb-steer-toggle:hover,
      .wb-steer-toggle.is-open {
        background: var(--wb-accent-soft);
        border-color: var(--wb-border-strong);
        color: var(--wb-ink);
      }
      .wb-steer-count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 16px;
        height: 16px;
        padding: 0 4px;
        border-radius: 999px;
        background: var(--wb-warn-soft);
        color: var(--wb-warn);
        font-size: 10.5px;
        font-weight: 700;
      }
      .wb-stop-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 26px;
        padding: 0 11px;
        border-radius: 999px;
        border: 1px solid rgba(251, 113, 133, 0.38);
        background: var(--wb-danger-soft);
        color: var(--wb-danger);
        font: 650 11.5px/1 inherit;
        cursor: pointer;
        white-space: nowrap;
      }
      .wb-stop-btn:hover { filter: brightness(1.1); }

      /* ── State 3: Page-Top Editorial Overlay ── */
      .wb-overlay-scrim {
        position: absolute;
        inset: 0;
        background: var(--wb-scrim);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overscroll-behavior: contain;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.24s var(--wb-ease);
      }
      .wb-root[data-stage="overlay"] .wb-overlay-scrim {
        opacity: 1;
        pointer-events: auto;
      }

      .wb-overlay-card {
        width: min(740px, calc(100% - 28px));
        max-height: min(700px, calc(100% - 72px));
        display: flex;
        flex-direction: column;
        border-radius: 22px;
        background: var(--wb-overlay-surface);
        backdrop-filter: blur(32px) saturate(1.5);
        -webkit-backdrop-filter: blur(32px) saturate(1.5);
        border: 1px solid var(--wb-border);
        box-shadow: var(--wb-shadow-overlay);
        color: var(--wb-ink);
        overflow: hidden;
        transform: translate3d(0, 16px, 0);
        opacity: 0;
        backface-visibility: hidden;
        transition: transform 0.3s var(--wb-ease), opacity 0.24s var(--wb-ease);
      }
      .wb-root[data-stage="overlay"] .wb-overlay-card {
        transform: translate3d(0, 0, 0);
        opacity: 1;
      }

      .wb-overlay-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 13px 15px 12px 17px;
        border-bottom: 1px solid var(--wb-border);
        background: linear-gradient(180deg, var(--wb-surface-subtle), transparent);
      }
      .wb-prompt-title {
        flex: 1;
        min-width: 0;
        font-size: 13.5px;
        font-weight: 600;
        color: var(--wb-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wb-meta-pill {
        font-size: 11px;
        font-weight: 600;
        padding: 3px 9px;
        border-radius: 999px;
        background: var(--wb-accent-soft);
        color: var(--wb-accent-bright);
        white-space: nowrap;
      }
      .wb-header-actions {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }
      .wb-action-pill {
        height: 28px;
        padding: 0 9px;
        border-radius: 8px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        color: var(--wb-ink-dim);
        font: 600 11.5px/1 inherit;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .wb-action-pill:hover { background: var(--wb-surface-hover); color: var(--wb-ink); }

      .wb-overlay-body {
        flex: 1;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 18px 22px 20px;
        font-size: 14px;
        line-height: 1.65;
        color: var(--wb-ink);
      }

      .wb-handoff-banner,
      .wb-error-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 11px 14px;
        border-radius: 12px;
        margin-bottom: 14px;
        font-size: 13px;
        line-height: 1.45;
      }
      .wb-handoff-banner {
        background: var(--wb-accent-soft);
        border: 1px solid var(--wb-border-strong);
        color: var(--wb-ink);
      }
      .wb-error-banner {
        background: var(--wb-danger-soft);
        border: 1px solid rgba(251, 113, 133, 0.35);
        color: var(--wb-danger);
      }

      .wb-md-p { margin: 0 0 11px; color: var(--wb-ink); }
      .wb-md-p:last-child { margin-bottom: 0; }
      .wb-md-heading {
        margin: 16px 0 8px;
        font-size: 14.5px;
        font-weight: 700;
        color: var(--wb-ink);
      }
      .wb-md-heading:first-child { margin-top: 0; }
      .wb-md-list {
        margin: 0 0 12px;
        padding-left: 20px;
        color: var(--wb-ink-dim);
      }
      .wb-md-list li { margin-bottom: 5px; }
      .wb-md-list strong, .wb-md-p strong { color: var(--wb-ink); font-weight: 650; }
      .wb-overlay-body a { color: var(--wb-accent-bright); text-decoration: underline; }
      .wb-inline-code {
        font-family: var(--font-mono);
        font-size: 12.5px;
        padding: 1px 5px;
        border-radius: 5px;
        background: var(--wb-surface-subtle);
        border: 1px solid var(--wb-border);
      }
      .wb-code-block {
        position: relative;
        margin: 10px 0 14px;
        padding: 12px 14px;
        border-radius: 11px;
        background: var(--wb-surface-solid);
        border: 1px solid var(--wb-border);
        overflow-x: auto;
        font-family: var(--font-mono);
        font-size: 12.5px;
        line-height: 1.5;
      }
      .wb-code-lang {
        display: block;
        font-size: 10.5px;
        text-transform: uppercase;
        color: var(--wb-ink-muted);
        margin-bottom: 6px;
      }
      .wb-blockquote {
        margin: 10px 0 14px;
        padding: 9px 14px;
        border-left: 3px solid var(--wb-accent);
        background: var(--wb-accent-soft);
        border-radius: 0 10px 10px 0;
        color: var(--wb-ink);
      }
      .wb-mini-table {
        width: 100%;
        border-collapse: collapse;
        margin: 10px 0 14px;
        border-radius: 11px;
        overflow: hidden;
        border: 1px solid var(--wb-border);
        font-size: 13px;
      }
      .wb-mini-table th, .wb-mini-table td {
        text-align: left;
        padding: 8px 11px;
        border-bottom: 1px solid var(--wb-border);
      }
      .wb-mini-table th {
        font-size: 11.5px;
        font-weight: 650;
        color: var(--wb-ink-muted);
        background: var(--wb-surface-subtle);
      }
      .wb-mini-table tr:last-child td { border-bottom: none; }

      .wb-overlay-footer {
        padding: 11px 15px 13px;
        border-top: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
      }
      .wb-followup-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 5px 6px 5px 13px;
        border-radius: 13px;
        background: var(--wb-surface-solid);
        border: 1px solid var(--wb-border);
      }
      .wb-followup-row:focus-within { border-color: var(--wb-border-strong); }
      .wb-followup-row input {
        flex: 1;
        border: none;
        outline: none;
        background: transparent;
        color: var(--wb-ink);
        font: 450 13.5px/1.35 inherit;
      }
      .wb-followup-row input::placeholder { color: var(--wb-ink-muted); }
      .wb-followup-send {
        height: 30px;
        padding: 0 12px;
        border-radius: 9px;
        border: none;
        background: var(--wb-accent);
        color: #ffffff;
        font: 600 12px/1 inherit;
        cursor: pointer;
      }
      .wb-followup-hints {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 7px;
        font-size: 11.5px;
        color: var(--wb-ink-muted);
      }

      @media (max-width: 640px) {
        .wb-context-pill, .wb-meta-pill { display: none; }
      }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { transition-duration: 0.01ms !important; }
      }
    `;
  }

  function makeMarkSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('d', WB_MARK_PATH);
    svg.appendChild(path);
    return svg;
  }

  const HOST_BASE_STYLE = [
    'position: fixed !important',
    'top: 0 !important',
    'left: 0 !important',
    'right: 0 !important',
    'bottom: 0 !important',
    'width: 100% !important',
    'height: 100% !important',
    'max-width: none !important',
    'max-height: none !important',
    'min-width: 0 !important',
    'min-height: 0 !important',
    'margin: 0 !important',
    'padding: 0 !important',
    'border: 0 !important',
    'outline: none !important',
    'background: transparent !important',
    'overflow: visible !important',
    'transform: none !important',
    'filter: none !important',
    'contain: none !important',
    'clip-path: none !important',
    'opacity: 1 !important',
    'pointer-events: none !important',
    'z-index: 2147483647 !important',
    'display: none !important',
  ].join('; ');

  function showHostLayer() {
    if (!host) return;
    if (!host.isConnected) (document.documentElement || document.body)?.appendChild(host);
    host.style.setProperty('display', 'block', 'important');
    if (typeof host.showPopover === 'function') {
      try {
        if (!host.matches(':popover-open')) host.showPopover();
      } catch { /* fallback to fixed z-index */ }
    }
  }

  function hideHostLayer() {
    if (!host) return;
    if (typeof host.hidePopover === 'function') {
      try {
        if (host.matches(':popover-open')) host.hidePopover();
      } catch { /* ignore */ }
    }
    host.style.setProperty('display', 'none', 'important');
  }

  function startHostAttachObserver() {
    if (hostAttachObserver || !document.documentElement) return;
    hostAttachObserver = new MutationObserver(() => {
      if (stage === 'idle' || !host) return;
      if (!host.isConnected) {
        (document.documentElement || document.body)?.appendChild(host);
        showHostLayer();
      }
    });
    hostAttachObserver.observe(document.documentElement, { childList: true });
  }

  function stopHostAttachObserver() {
    if (hostAttachObserver) {
      hostAttachObserver.disconnect();
      hostAttachObserver = null;
    }
  }

  function focusNoScroll(el) {
    if (!el) return;
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
  }

  function syncQueueToBg() {
    void sendBg({
      type: 'WB_OVERLAY_SYNC_QUEUE',
      queuedFollowUps: queuedFollowUps.map((q) => ({ id: q.id, text: q.text, mode: q.mode })),
    });
  }

  function renderQueuedFollowUps() {
    if (!ui) return;
    ui.queueStrip.textContent = '';
    ui.queueStrip.hidden = queuedFollowUps.length === 0;
    ui.steerCount.hidden = queuedFollowUps.length === 0;
    ui.steerCount.textContent = queuedFollowUps.length > 0 ? String(queuedFollowUps.length) : '';

    for (const item of queuedFollowUps) {
      const chip = document.createElement('div');
      chip.className = 'wb-queue-chip';

      const badge = document.createElement('span');
      badge.className = 'wb-queue-badge';
      badge.textContent = 'Next ↗';

      const txt = document.createElement('span');
      txt.className = 'wb-queue-text';
      txt.textContent = item.text;
      txt.title = item.text;

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'wb-queue-remove';
      rm.title = 'Remove queued follow-up';
      rm.setAttribute('aria-label', 'Remove queued follow-up');
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        queuedFollowUps = queuedFollowUps.filter((q) => q.id !== item.id);
        renderQueuedFollowUps();
        syncQueueToBg();
      });

      chip.append(badge, txt, rm);
      ui.queueStrip.appendChild(chip);
    }
  }

  function enqueueFollowUp(text, followMode = mode, id = null) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    const itemId = id ? String(id) : `ov-q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    if (queuedFollowUps.some((q) => q.id === itemId)) return false;
    if (queuedFollowUps.length >= 8) return false;
    queuedFollowUps.push({
      id: itemId,
      text: clean,
      mode: followMode === 'act' ? 'act' : 'ask',
    });
    renderQueuedFollowUps();
    syncQueueToBg();
    return true;
  }

  function setMidRunMode(next) {
    midRunMode = next === 'queue' ? 'queue' : 'steer';
    if (!ui) return;
    ui.steerModeBtn.classList.toggle('is-on', midRunMode === 'steer');
    ui.queueModeBtn.classList.toggle('is-on', midRunMode === 'queue');
    ui.midRunSubmit.classList.toggle('is-queue', midRunMode === 'queue');
    if (midRunMode === 'steer') {
      ui.midRunHint.textContent = 'Redirects current run immediately';
      ui.midRunInput.placeholder = 'Steer this run (e.g., focus only on enterprise plan)…';
      ui.midRunSubmit.textContent = 'Steer ↵';
    } else {
      ui.midRunHint.textContent = 'Runs automatically after this finishes';
      ui.midRunInput.placeholder = 'Queue a follow-up to run right after this finishes…';
      ui.midRunSubmit.textContent = 'Queue ↵';
    }
  }

  function setMidRunOpen(open) {
    midRunOpen = Boolean(open) && stage === 'thinking';
    if (!ui) return;
    ui.midRunDrawer.hidden = !midRunOpen;
    ui.steerToggleBtn.classList.toggle('is-open', midRunOpen);
    ui.steerToggleBtn.setAttribute('aria-expanded', midRunOpen ? 'true' : 'false');
    if (midRunOpen) {
      focusNoScroll(ui.midRunInput);
      requestAnimationFrame(() => {
        if (midRunOpen && stage === 'thinking') focusNoScroll(ui.midRunInput);
      });
    }
  }

  async function submitMidRunInput(event) {
    event.preventDefault();
    if (!ui || stage !== 'thinking') return;
    const text = ui.midRunInput.value.trim();
    if (!text) return;

    if (midRunMode === 'queue') {
      enqueueFollowUp(text, mode);
      ui.midRunInput.value = '';
      setMidRunOpen(false);
      return;
    }

    // Mid-run live steering requires a trusted human gesture.
    if (!event.isTrusted) return;
    if (text.startsWith('/')) {
      ui.thinkingLabel.textContent = 'Slash commands run after current turn';
      enqueueFollowUp(text, mode);
      ui.midRunInput.value = '';
      setMidRunOpen(false);
      return;
    }

    const reqId = activeRequestId;
    const messageId = `ov-steer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    ui.midRunInput.value = '';
    setMidRunOpen(false);
    ui.thinkingLabel.textContent = 'Sending steer…';

    const res = await sendBg({
      type: 'WB_OVERLAY_STEER',
      requestId: reqId,
      messageId,
      text,
    });

    if (activeRequestId !== reqId) {
      // Run ended while steer was in flight — preserve as follow-up if not aborted.
      if (stage === 'overlay' && ui.followupInput && !ui.followupInput.value) {
        ui.followupInput.value = text;
      }
      return;
    }

    if (res?.accepted) {
      ui.thinkingLabel.textContent = 'Steering sent ✓';
    } else {
      // Run is already wrapping up — seamlessly queue it as the next turn.
      enqueueFollowUp(text, lastMode, messageId);
      ui.thinkingLabel.textContent = 'Run finishing — queued next';
    }
  }

  function keepThinkingStackClear(points) {
    if (stage !== 'thinking' || !rootEl || !ui?.thinkingStack || !Array.isArray(points)) return false;
    const list = points.slice(0, 8)
      .map((p) => ({ x: Number(p?.x), y: Number(p?.y) }))
      .filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y));
    if (!list.length) return false;
    const rect = ui.thinkingStack.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return false;
    const pad = 16;
    const hits = list.some(({ x, y }) => (
      x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad
    ));
    if (!hits) return false;
    const currentEdge = rootEl.getAttribute('data-thinking-edge') === 'top' ? 'top' : 'bottom';
    rootEl.setAttribute('data-thinking-edge', currentEdge === 'top' ? 'bottom' : 'top');
    return true;
  }

  function ensureSurface() {
    if (host) {
      if (!host.isConnected) (document.documentElement || document.body)?.appendChild(host);
      return;
    }

    host = document.createElement('div');
    host.id = 'webbrain-overlay-host';
    host.setAttribute('data-webbrain-overlay-host', 'true');
    host.setAttribute('aria-hidden', 'true');
    if (typeof host.showPopover === 'function') {
      try {
        host.setAttribute('popover', 'manual');
      } catch { /* ignore */ }
    }
    decorations().add(host);
    host.style.cssText = HOST_BASE_STYLE;
    shadow = host.attachShadow({ mode: 'closed' });

    const styleEl = document.createElement('style');
    styleEl.textContent = buildStyles();
    shadow.appendChild(styleEl);

    rootEl = document.createElement('div');
    rootEl.className = 'wb-root';
    rootEl.setAttribute('data-stage', 'idle');
    rootEl.setAttribute('data-wb-theme', resolvedTheme);
    rootEl.setAttribute('data-thinking-edge', 'bottom');

    // ── State 1: Command Bar Dock ──
    const dock = document.createElement('div');
    dock.className = 'wb-command-dock';
    dock.setAttribute('role', 'dialog');
    dock.setAttribute('aria-label', 'WebBrain Command Bar');

    const starterRow = document.createElement('div');
    starterRow.className = 'wb-starter-row';
    const starters = [
      { label: 'Summarize page', prompt: 'Summarize this page concisely with key takeaways.' },
      { label: 'Key facts & numbers', prompt: 'Extract the key facts, limits, and numbers from this page.' },
      { label: 'Explain simply', prompt: 'Explain what this page is about in plain language.' },
    ];
    for (const s of starters) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'wb-chip';
      const dot = document.createElement('span');
      dot.className = 'wb-chip-dot';
      chip.appendChild(dot);
      chip.appendChild(document.createTextNode(s.label));
      chip.addEventListener('click', () => startRun(s.prompt, 'ask'));
      starterRow.appendChild(chip);
    }

    const resumeChip = document.createElement('button');
    resumeChip.type = 'button';
    resumeChip.className = 'wb-chip is-resume';
    resumeChip.hidden = true;
    resumeChip.textContent = 'Last answer ↗';
    resumeChip.addEventListener('click', () => setStage('overlay'));
    starterRow.appendChild(resumeChip);

    const barForm = document.createElement('form');
    barForm.className = 'wb-bar-shell';

    const barMark = document.createElement('span');
    barMark.className = 'wb-mark-badge';
    barMark.appendChild(makeMarkSvg());

    const ctxPill = document.createElement('span');
    ctxPill.className = 'wb-context-pill';
    const liveDot = document.createElement('span');
    liveDot.className = 'live-dot';
    const ctxText = document.createElement('span');
    ctxText.textContent = currentHostLabel();
    ctxPill.appendChild(liveDot);
    ctxPill.appendChild(ctxText);

    const barInput = document.createElement('input');
    barInput.type = 'text';
    barInput.className = 'wb-bar-input';
    barInput.placeholder = 'Ask or instruct WebBrain on this page…';
    barInput.autocomplete = 'off';

    const modePill = document.createElement('div');
    modePill.className = 'wb-mode-pill';
    const askBtn = document.createElement('button');
    askBtn.type = 'button';
    askBtn.textContent = 'Ask';
    askBtn.className = 'is-on';
    const actBtn = document.createElement('button');
    actBtn.type = 'button';
    actBtn.textContent = 'Act';
    modePill.appendChild(askBtn);
    modePill.appendChild(actBtn);

    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'wb-icon-btn';
    themeBtn.textContent = 'Auto';

    const makeStrokeSvg = (size, strokes) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', String(size));
      svg.setAttribute('height', String(size));
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', size === 16 ? '2.4' : '2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');
      for (const [tag, attrs] of strokes) {
        const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
        svg.appendChild(node);
      }
      return svg;
    };

    const sidepanelBtn = document.createElement('button');
    sidepanelBtn.type = 'button';
    sidepanelBtn.className = 'wb-icon-btn';
    sidepanelBtn.title = 'Open full Side Panel';
    sidepanelBtn.appendChild(makeStrokeSvg(15, [
      ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '3' }],
      ['line', { x1: '15', y1: '3', x2: '15', y2: '21' }],
    ]));

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'wb-send-btn';
    sendBtn.title = 'Send (Enter)';
    sendBtn.appendChild(makeStrokeSvg(16, [
      ['line', { x1: '5', y1: '12', x2: '19', y2: '12' }],
      ['polyline', { points: '12 5 19 12 12 19' }],
    ]));

    const barCloseBtn = document.createElement('button');
    barCloseBtn.type = 'button';
    barCloseBtn.className = 'wb-icon-btn';
    barCloseBtn.title = 'Close WebBrain bar (Esc)';
    barCloseBtn.setAttribute('aria-label', 'Close WebBrain bar');
    barCloseBtn.appendChild(makeStrokeSvg(14, [
      ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
      ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
    ]));

    barForm.append(barMark, ctxPill, barInput, modePill, themeBtn, sidepanelBtn, sendBtn, barCloseBtn);
    dock.append(starterRow, barForm);

    // ── State 2: Thinking Stack (Queued Chips + Mid-Run Steer/Queue Drawer + Capsule) ──
    const thinkingStack = document.createElement('div');
    thinkingStack.className = 'wb-thinking-stack';

    const queueStrip = document.createElement('div');
    queueStrip.className = 'wb-queue-strip';
    queueStrip.hidden = true;

    const midRunDrawer = document.createElement('div');
    midRunDrawer.className = 'wb-midrun-drawer';
    midRunDrawer.hidden = true;

    const midRunHead = document.createElement('div');
    midRunHead.className = 'wb-midrun-head';

    const midRunModeWrap = document.createElement('div');
    midRunModeWrap.className = 'wb-midrun-mode';
    const steerModeBtn = document.createElement('button');
    steerModeBtn.type = 'button';
    steerModeBtn.className = 'is-on';
    const steerDot = document.createElement('span');
    steerDot.className = 'wb-midrun-dot is-steer';
    steerModeBtn.append(steerDot, document.createTextNode('Steer now'));

    const queueModeBtn = document.createElement('button');
    queueModeBtn.type = 'button';
    const queueDot = document.createElement('span');
    queueDot.className = 'wb-midrun-dot is-queue';
    queueModeBtn.append(queueDot, document.createTextNode('Queue next'));

    midRunModeWrap.append(steerModeBtn, queueModeBtn);

    const midRunHint = document.createElement('span');
    midRunHint.className = 'wb-midrun-hint';
    midRunHint.textContent = 'Redirects current run immediately';

    const midRunCloseBtn = document.createElement('button');
    midRunCloseBtn.type = 'button';
    midRunCloseBtn.className = 'wb-midrun-close';
    midRunCloseBtn.title = 'Collapse (Esc)';
    midRunCloseBtn.setAttribute('aria-label', 'Collapse steer box');
    midRunCloseBtn.textContent = '×';

    midRunHead.append(midRunModeWrap, midRunHint, midRunCloseBtn);

    const midRunForm = document.createElement('form');
    midRunForm.className = 'wb-midrun-form';
    const midRunInput = document.createElement('input');
    midRunInput.type = 'text';
    midRunInput.className = 'wb-midrun-input';
    midRunInput.placeholder = 'Steer this run (e.g., focus only on enterprise plan)…';
    midRunInput.autocomplete = 'off';
    const midRunSubmit = document.createElement('button');
    midRunSubmit.type = 'submit';
    midRunSubmit.className = 'wb-midrun-submit';
    midRunSubmit.textContent = 'Steer ↵';
    midRunForm.append(midRunInput, midRunSubmit);

    midRunDrawer.append(midRunHead, midRunForm);

    const thinkingPill = document.createElement('div');
    thinkingPill.className = 'wb-thinking-pill';
    thinkingPill.setAttribute('role', 'status');
    thinkingPill.setAttribute('aria-live', 'polite');

    const brainCanvas = document.createElement('canvas');
    brainAnim = createBrainCanvasController(brainCanvas);
    const thinkingLabel = document.createElement('span');
    thinkingLabel.className = 'wb-thinking-label';
    thinkingLabel.textContent = 'Thinking…';
    const thinkingStep = document.createElement('span');
    thinkingStep.className = 'wb-thinking-step';
    thinkingStep.textContent = '';

    const steerToggleBtn = document.createElement('button');
    steerToggleBtn.type = 'button';
    steerToggleBtn.className = 'wb-steer-toggle';
    steerToggleBtn.setAttribute('aria-expanded', 'false');
    steerToggleBtn.title = 'Steer this run or queue a follow-up';
    const steerToggleText = document.createElement('span');
    steerToggleText.textContent = '+ Steer / Follow up';
    const steerCount = document.createElement('span');
    steerCount.className = 'wb-steer-count';
    steerCount.hidden = true;
    steerToggleBtn.append(steerToggleText, steerCount);

    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'wb-stop-btn';
    stopBtn.textContent = 'Stop · Esc';

    thinkingPill.append(brainCanvas, thinkingLabel, thinkingStep, steerToggleBtn, stopBtn);
    thinkingStack.append(queueStrip, midRunDrawer, thinkingPill);

    // ── State 3: Page-Top Overlay Card ──
    const scrim = document.createElement('div');
    scrim.className = 'wb-overlay-scrim';

    const card = document.createElement('section');
    card.className = 'wb-overlay-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', 'WebBrain Answer Overlay');

    const header = document.createElement('header');
    header.className = 'wb-overlay-header';
    const overlayMark = document.createElement('span');
    overlayMark.className = 'wb-mark-badge';
    overlayMark.appendChild(makeMarkSvg());
    const promptTitle = document.createElement('div');
    promptTitle.className = 'wb-prompt-title';
    const metaPill = document.createElement('span');
    metaPill.className = 'wb-meta-pill';
    const headerActions = document.createElement('div');
    headerActions.className = 'wb-header-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'wb-action-pill';
    copyBtn.textContent = 'Copy';

    const newChatBtn = document.createElement('button');
    newChatBtn.type = 'button';
    newChatBtn.className = 'wb-action-pill';
    newChatBtn.textContent = 'New';
    newChatBtn.title = 'Clear conversation for this tab';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'wb-action-pill';
    pinBtn.textContent = 'Side panel ↗';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wb-action-pill';
    closeBtn.textContent = 'Esc ✕';

    headerActions.append(copyBtn, newChatBtn, pinBtn, closeBtn);
    header.append(overlayMark, promptTitle, metaPill, headerActions);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'wb-overlay-body';

    const footer = document.createElement('footer');
    footer.className = 'wb-overlay-footer';
    const followupForm = document.createElement('form');
    followupForm.className = 'wb-followup-row';
    const followupInput = document.createElement('input');
    followupInput.type = 'text';
    followupInput.placeholder = 'Ask a follow-up about this page…';
    followupInput.autocomplete = 'off';
    const followupSend = document.createElement('button');
    followupSend.type = 'submit';
    followupSend.className = 'wb-followup-send';
    followupSend.textContent = 'Ask ↵';
    followupForm.append(followupInput, followupSend);

    const hints = document.createElement('div');
    hints.className = 'wb-followup-hints';
    const hintLeft = document.createElement('span');
    hintLeft.textContent = 'Adaptive theme matches this page';
    const hintRight = document.createElement('span');
    hintRight.textContent = 'Click backdrop or press Esc to return';
    hints.append(hintLeft, hintRight);
    footer.append(followupForm, hints);

    card.append(header, bodyEl, footer);
    scrim.appendChild(card);

    rootEl.append(dock, thinkingStack, scrim);
    shadow.appendChild(rootEl);

    ui = {
      dock, starterRow, resumeChip, barForm, ctxText, barInput, askBtn, actBtn,
      themeBtn, sidepanelBtn, barCloseBtn,
      thinkingStack, queueStrip, midRunDrawer, steerModeBtn, queueModeBtn,
      midRunHint, midRunCloseBtn, midRunForm, midRunInput, midRunSubmit,
      thinkingPill, thinkingLabel, thinkingStep, steerToggleBtn, steerCount, stopBtn,
      scrim, card, promptTitle, metaPill, copyBtn, newChatBtn, pinBtn, closeBtn,
      bodyEl, followupForm, followupInput, followupSend, hintLeft,
    };

    // ── Interactions ──
    const setMode = (next) => {
      mode = next === 'act' ? 'act' : 'ask';
      askBtn.classList.toggle('is-on', mode === 'ask');
      actBtn.classList.toggle('is-on', mode === 'act');
      followupSend.textContent = mode === 'act' ? 'Act ↵' : 'Ask ↵';
    };
    askBtn.addEventListener('click', () => setMode('ask'));
    actBtn.addEventListener('click', () => setMode('act'));

    themeBtn.addEventListener('click', () => {
      themePreference = themePreference === 'auto' ? 'dark' : (themePreference === 'dark' ? 'light' : 'auto');
      applyTheme(true);
    });

    const openSidePanel = () => {
      setStage('idle');
      void sendBg({ type: 'WB_OVERLAY_OPEN_SIDEPANEL' });
    };
    sidepanelBtn.addEventListener('click', openSidePanel);
    pinBtn.addEventListener('click', openSidePanel);
    barCloseBtn.addEventListener('click', () => setStage('idle'));

    barForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = barInput.value.trim();
      if (!text) return;
      startRun(text, mode);
    });

    followupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = followupInput.value.trim();
      if (!text) return;
      followupInput.value = '';
      startRun(text, mode);
    });

    steerToggleBtn.addEventListener('click', () => {
      setMidRunOpen(!midRunOpen);
    });
    midRunCloseBtn.addEventListener('click', () => setMidRunOpen(false));
    steerModeBtn.addEventListener('click', () => {
      setMidRunMode('steer');
      focusNoScroll(midRunInput);
    });
    queueModeBtn.addEventListener('click', () => {
      setMidRunMode('queue');
      focusNoScroll(midRunInput);
    });
    midRunForm.addEventListener('submit', (e) => {
      void submitMidRunInput(e);
    });

    stopBtn.addEventListener('click', abortActiveRun);
    closeBtn.addEventListener('click', () => setStage('idle'));
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim) setStage('idle');
    });

    copyBtn.addEventListener('click', () => {
      const textToCopy = lastAnswer || bodyEl.textContent || '';
      if (!textToCopy) return;
      navigator.clipboard?.writeText(textToCopy).then(() => {
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1400);
      }).catch(() => {});
    });

    newChatBtn.addEventListener('click', async () => {
      lastQuestion = '';
      lastAnswer = '';
      lastError = '';
      needsPanelHandoffReason = '';
      queuedFollowUps = [];
      renderQueuedFollowUps();
      barInput.value = '';
      await sendBg({ type: 'WB_OVERLAY_CLEAR' });
      setStage('bar');
    });

    (document.documentElement || document.body)?.appendChild(host);
  }

  function renderOverlayContent() {
    if (!ui) return;
    ui.promptTitle.textContent = lastQuestion || 'WebBrain';
    ui.metaPill.textContent = `${lastMode === 'act' ? 'Act' : 'Ask'} · ${currentHostLabel()}`;
    ui.bodyEl.textContent = '';

    if (needsPanelHandoffReason) {
      const banner = document.createElement('div');
      banner.className = 'wb-handoff-banner';
      const msg = document.createElement('span');
      msg.textContent = needsPanelHandoffReason;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wb-action-pill';
      btn.textContent = 'Open Side Panel ↗';
      btn.addEventListener('click', () => {
        setStage('idle');
        void sendBg({ type: 'WB_OVERLAY_OPEN_SIDEPANEL' });
      });
      banner.append(msg, btn);
      ui.bodyEl.appendChild(banner);
    }

    if (lastError) {
      const errBanner = document.createElement('div');
      errBanner.className = 'wb-error-banner';
      const msg = document.createElement('span');
      msg.textContent = lastError;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wb-action-pill';
      btn.textContent = 'Side panel ↗';
      btn.addEventListener('click', () => {
        setStage('idle');
        void sendBg({ type: 'WB_OVERLAY_OPEN_SIDEPANEL' });
      });
      errBanner.append(msg, btn);
      ui.bodyEl.appendChild(errBanner);
    }

    const answerContainer = document.createElement('div');
    if (lastAnswer) {
      renderMarkdownSafe(answerContainer, lastAnswer);
      ui.bodyEl.appendChild(answerContainer);
    } else if (!lastError && !needsPanelHandoffReason) {
      renderMarkdownSafe(answerContainer, 'No response returned.');
      ui.bodyEl.appendChild(answerContainer);
    }
  }

  function setStage(next) {
    ensureSurface();
    clearTimeout(hideHostTimer);
    stage = next;
    window.__wbOverlayOwnsStopButton = (next === 'thinking');
    if (next !== 'thinking') {
      setMidRunOpen(false);
      rootEl.setAttribute('data-thinking-edge', 'bottom');
    }

    if (next === 'idle') {
      rootEl.setAttribute('data-stage', 'idle');
      host.setAttribute('aria-hidden', 'true');
      brainAnim?.stop();
      stopHostThemeObserver();
      stopHostAttachObserver();
      hideHostTimer = setTimeout(() => {
        if (stage === 'idle') hideHostLayer();
      }, 260);
      return;
    }

    applyTheme(true);
    startHostThemeObserver();
    startHostAttachObserver();
    showHostLayer();
    if (!hiddenForToolUse) host.style.setProperty('visibility', 'visible', 'important');
    host.setAttribute('aria-hidden', 'false');
    ui.ctxText.textContent = currentHostLabel();
    ui.resumeChip.hidden = !lastAnswer || next !== 'bar';

    // Force layout before setting stage so enter transitions animate smoothly.
    void rootEl.offsetHeight;
    rootEl.setAttribute('data-stage', next);

    if (next === 'bar') {
      brainAnim?.stop();
      focusNoScroll(ui.barInput);
      requestAnimationFrame(() => {
        if (stage === 'bar') focusNoScroll(ui.barInput);
      });
    } else if (next === 'thinking') {
      renderQueuedFollowUps();
      brainAnim?.start();
    } else if (next === 'overlay') {
      brainAnim?.stop();
      renderOverlayContent();
      focusNoScroll(ui.followupInput);
      requestAnimationFrame(() => {
        if (stage === 'overlay') focusNoScroll(ui.followupInput);
      });
    }
  }

  function finishRun(requestId, res) {
    if (activeRequestId !== requestId) return;
    activeRequestId = null;

    if (res?.aborted) {
      const held = queuedFollowUps.map((q) => q.text);
      queuedFollowUps = [];
      renderQueuedFollowUps();
      setStage('bar');
      if (held.length && ui?.barInput && !ui.barInput.value.trim()) {
        ui.barInput.value = held.join(' ');
      }
      return;
    }

    if (res?.error) {
      lastError = String(res.error);
      lastAnswer = streamedBuffer || '';
      const held = queuedFollowUps.map((q) => q.text);
      queuedFollowUps = [];
      renderQueuedFollowUps();
      setStage('overlay');
      if (held.length && ui?.followupInput && !ui.followupInput.value.trim()) {
        ui.followupInput.value = held.join(' ');
      }
      return;
    }

    const content = typeof res?.content === 'string' && res.content.trim()
      ? res.content
      : streamedBuffer;
    lastAnswer = content || 'Completed.';

    if (!needsPanelHandoffReason && queuedFollowUps.length > 0) {
      const next = queuedFollowUps.shift();
      renderQueuedFollowUps();
      syncQueueToBg();
      void startRun(next.text, next.mode);
      return;
    }

    setStage('overlay');
  }

  async function startRun(text, runMode) {
    ensureSurface();
    hiddenForToolUse = false;
    const requestId = `ov-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    activeRequestId = requestId;
    lastQuestion = text;
    lastMode = runMode === 'act' ? 'act' : 'ask';
    lastError = '';
    needsPanelHandoffReason = '';
    streamedBuffer = '';
    stepCount = 0;

    ui.barInput.value = '';
    ui.thinkingLabel.textContent = lastMode === 'act' ? 'Inspecting page…' : 'Reading page…';
    ui.thinkingStep.textContent = '';
    rootEl.setAttribute('data-thinking-edge', 'bottom');
    setStage('thinking');

    const res = await sendBg({
      type: 'WB_OVERLAY_RUN',
      requestId,
      text,
      mode: lastMode,
      queuedFollowUps: queuedFollowUps.map((q) => ({ id: q.id, text: q.text, mode: q.mode })),
    });

    finishRun(requestId, res);
  }

  function abortActiveRun() {
    const req = activeRequestId;
    activeRequestId = null;
    const unsentMidRun = ui?.midRunInput?.value?.trim() || '';
    const held = [
      ...queuedFollowUps.map((q) => q.text),
      ...(unsentMidRun ? [unsentMidRun] : []),
    ];
    queuedFollowUps = [];
    if (ui?.midRunInput) ui.midRunInput.value = '';
    renderQueuedFollowUps();
    void sendBg({ type: 'WB_OVERLAY_ABORT', requestId: req });
    setStage('bar');
    if (held.length && ui?.barInput && !ui.barInput.value.trim()) {
      ui.barInput.value = held.join(' ');
    }
  }

  function handleAgentUpdate(msg) {
    if (!msg || (activeRequestId && msg.requestId && msg.requestId !== activeRequestId)) return;
    const type = msg.eventType;
    const data = msg.data || {};

    if (type === 'tool_call' && data.name) {
      stepCount += 1;
      if (ui) {
        ui.thinkingLabel.textContent = TOOL_LABELS[data.name] || `Running ${data.name}…`;
        ui.thinkingStep.textContent = `#${stepCount}`;
      }
    } else if (type === 'tool_progress' && (data.message || data.label)) {
      if (ui) ui.thinkingLabel.textContent = String(data.message || data.label);
    } else if (type === 'steering_applied') {
      streamedBuffer = '';
      if (ui && stage === 'thinking') {
        ui.thinkingLabel.textContent = 'Adjusting course…';
      }
    } else if (type === 'steering_queued' && Array.isArray(data.messages)) {
      if (data.stopped === true) {
        const texts = data.messages.map((m) => String(m?.text || '').trim()).filter(Boolean);
        if (texts.length && ui?.barInput && !ui.barInput.value.trim()) {
          ui.barInput.value = texts.join(' ');
        }
      } else {
        for (const m of data.messages) {
          if (m?.text) enqueueFollowUp(m.text, lastMode, m.id || null);
        }
      }
    } else if (type === 'text' && typeof data.content === 'string') {
      streamedBuffer = data.replace ? data.content : (streamedBuffer + data.content);
      if (ui && stage === 'thinking' && streamedBuffer.trim().length > 20) {
        ui.thinkingLabel.textContent = 'Drafting answer…';
      }
    } else if (['plan_review', 'clarify', 'guard_choice', 'captcha_gate'].includes(type)) {
      needsPanelHandoffReason = 'WebBrain needs your review or confirmation to continue this step.';
      lastAnswer = streamedBuffer || lastAnswer;
      setStage('overlay');
    } else if (type === 'warning' && data.message && stage === 'thinking') {
      if (ui) ui.thinkingLabel.textContent = String(data.message).slice(0, 64);
    }
  }

  // Contain typing inside our Shadow DOM inputs so host-page shortcuts (Space, /, j, k, etc.)
  // never hijack keys or scroll the page while typing in WebBrain.
  for (const evtType of ['keydown', 'keyup', 'keypress']) {
    window.addEventListener(evtType, (e) => {
      if (stage === 'idle' || !host) return;
      const inSurface = e.composedPath?.().includes(host);
      if (evtType === 'keydown' && e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (stage === 'thinking') {
          if (midRunOpen) setMidRunOpen(false);
          else abortActiveRun();
        } else {
          setStage('idle');
        }
        return;
      }
      if (inSurface) {
        e.stopImmediatePropagation();
      }
    }, true);
  }

  // Listen to background messages (toolbar toggle, live agent updates, screenshot hiding).
  api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'WB_OVERLAY_TOGGLE') {
      hiddenForToolUse = false;
      if (stage === 'idle') setStage('bar');
      else if (stage === 'bar' || stage === 'overlay') setStage('idle');
      else if (stage === 'thinking') {
        applyTheme(true);
        setMidRunOpen(!midRunOpen);
      }
      sendResponse?.({ ok: true, stage });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_AGENT_UPDATE') {
      handleAgentUpdate(msg);
      return false;
    }

    if (msg.type === 'WB_OVERLAY_RUN_COMPLETE') {
      finishRun(msg.requestId, msg);
      return false;
    }

    if (msg.type === 'WB_AGENT_POINTER_AT') {
      const moved = keepThinkingStackClear(msg.points);
      if (moved) sendResponse?.({ moved: true });
      return false;
    }

    if (msg.type === 'WB_HIDE_FOR_TOOL_USE') {
      hiddenForToolUse = true;
      if (host) host.style.setProperty('visibility', 'hidden', 'important');
      return false;
    }

    if (msg.type === 'WB_SHOW_AFTER_TOOL_USE') {
      hiddenForToolUse = false;
      if (host && stage !== 'idle') host.style.setProperty('visibility', 'visible', 'important');
      return false;
    }
  });

  // On page load (e.g. after navigation during an Act run), restore active overlay state if any.
  sendBg({ type: 'WB_OVERLAY_GET_STATE' }).then((state) => {
    if (!state?.ok) return;
    if (Array.isArray(state.queuedFollowUps) && state.queuedFollowUps.length) {
      queuedFollowUps = state.queuedFollowUps.map((q) => ({
        id: String(q.id || `ov-q-${Math.random().toString(36).slice(2, 8)}`),
        text: String(q.text || '').trim(),
        mode: q.mode === 'act' ? 'act' : 'ask',
      })).filter((q) => q.text);
    }
    if (state.running && state.requestId) {
      activeRequestId = state.requestId;
      lastQuestion = state.question || '';
      lastMode = state.mode === 'act' ? 'act' : 'ask';
      ensureSurface();
      ui.thinkingLabel.textContent = state.statusLabel || 'Continuing on this page…';
      setStage('thinking');
    } else if (state.lastAnswer && state.openOverlay) {
      lastQuestion = state.question || '';
      lastAnswer = state.lastAnswer;
      lastMode = state.mode === 'act' ? 'act' : 'ask';
      setStage('overlay');
    }
  }).catch(() => {});

  // Expose read-only inspection hooks for automated tests.
  window.__webbrainOverlayUi = {
    detectHostPageTheme,
    getStage: () => stage,
    getResolvedTheme: () => resolvedTheme,
    isMidRunOpen: () => midRunOpen,
    getMidRunMode: () => midRunMode,
    getQueuedFollowUps: () => queuedFollowUps.map((q) => ({ ...q })),
    getThinkingLabel: () => ui?.thinkingLabel?.textContent || '',
    getBarInputValue: () => ui?.barInput?.value || '',
    openMidRunDrawer: (targetMode) => {
      if (targetMode) setMidRunMode(targetMode);
      setMidRunOpen(true);
    },
  };
})();
