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
  let hostThemeDebounce = 0;
  let brainAnim = null;

  // Cached shadow elements
  let ui = null;

  const decorations = () => (window.__wbPageMonitorDecorations ??= new WeakSet());

  // ── Active Host-Page Light/Dark Detection ──────────────────────────────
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
      const bg = parseRgba(getComputedStyle(el).backgroundColor);
      if (bg && bg.a >= 0.45) return bg;
    }
    return null;
  }

  function detectHostPageTheme() {
    const samples = [];
    const w = window.innerWidth || 1200;
    const h = window.innerHeight || 800;

    // 1. Sample 5 spread points across the visible viewport first (captures
    //    full-bleed app shells like Gmail, GitHub, X, Notion, Docs, etc.).
    const pts = [
      [w * 0.5, h * 0.22],
      [w * 0.5, h * 0.5],
      [w * 0.2, h * 0.5],
      [w * 0.8, h * 0.5],
      [w * 0.5, h * 0.78],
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

    // 2. Fallback to document.body / document.documentElement backgroundColor.
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const c = parseRgba(getComputedStyle(el).backgroundColor);
      if (c) return relativeLuminance(c) < 0.42 ? 'dark' : 'light';
    }

    // 3. Fallback to explicit color-scheme declaration or OS preference.
    const cs = (getComputedStyle(document.documentElement).colorScheme || '').toLowerCase();
    if (cs.includes('dark') && !cs.includes('light')) return 'dark';
    if (cs.includes('light') && !cs.includes('dark')) return 'light';

    // Default unstyled HTML pages render with white canvas unless dark OS + dark scheme.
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
      * { box-sizing: border-box; }
      [hidden] { display: none !important; }

      .wb-root {
        --wb-ease: cubic-bezier(0.22, 1, 0.36, 1);
        --wb-ease-exit: cubic-bezier(0.4, 0, 1, 1);
        --font-mono: 'SF Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        position: fixed;
        inset: 0;
        pointer-events: none;
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Segoe UI', Roboto, sans-serif;
        -webkit-font-smoothing: antialiased;
      }

      .wb-root[data-wb-theme="dark"] {
        --wb-surface: rgba(20, 22, 40, 0.88);
        --wb-overlay-surface: rgba(21, 23, 44, 0.95);
        --wb-surface-solid: #171930;
        --wb-surface-elevated: rgba(32, 36, 66, 0.95);
        --wb-surface-subtle: rgba(255, 255, 255, 0.06);
        --wb-surface-hover: rgba(255, 255, 255, 0.10);
        --wb-ink: #f1f2f8;
        --wb-ink-dim: #b4b7d0;
        --wb-ink-muted: #7e82a3;
        --wb-border: rgba(255, 255, 255, 0.13);
        --wb-border-strong: rgba(139, 132, 255, 0.50);
        --wb-accent: #6c63ff;
        --wb-accent-bright: #9b95ff;
        --wb-accent-glow: rgba(108, 99, 255, 0.32);
        --wb-accent-soft: rgba(108, 99, 255, 0.18);
        --wb-success: #4ade80;
        --wb-warn: #fbbf24;
        --wb-danger: #fb7185;
        --wb-danger-soft: rgba(251, 113, 133, 0.15);
        --wb-shadow-bar:
          0 22px 60px -12px rgba(4, 6, 18, 0.68),
          0 8px 24px -6px rgba(4, 6, 18, 0.45),
          inset 0 1px 0 rgba(255, 255, 255, 0.14);
        --wb-shadow-overlay:
          0 34px 90px -16px rgba(3, 4, 14, 0.78),
          0 12px 32px -8px rgba(3, 4, 14, 0.52),
          inset 0 1px 0 rgba(255, 255, 255, 0.16);
        --wb-scrim: rgba(8, 10, 22, 0.52);
        color-scheme: dark;
      }

      .wb-root[data-wb-theme="light"] {
        --wb-surface: rgba(255, 253, 248, 0.92);
        --wb-overlay-surface: rgba(255, 253, 248, 0.96);
        --wb-surface-solid: #fffdf8;
        --wb-surface-elevated: rgba(247, 241, 230, 0.97);
        --wb-surface-subtle: rgba(89, 55, 25, 0.055);
        --wb-surface-hover: rgba(89, 55, 25, 0.10);
        --wb-ink: #2c1810;
        --wb-ink-dim: #665441;
        --wb-ink-muted: #92806b;
        --wb-border: rgba(89, 55, 25, 0.16);
        --wb-border-strong: rgba(91, 82, 232, 0.46);
        --wb-accent: #5b52e8;
        --wb-accent-bright: #4338ca;
        --wb-accent-glow: rgba(91, 82, 232, 0.22);
        --wb-accent-soft: rgba(91, 82, 232, 0.11);
        --wb-success: #15803d;
        --wb-warn: #b45309;
        --wb-danger: #c5363c;
        --wb-danger-soft: rgba(197, 54, 60, 0.11);
        --wb-shadow-bar:
          0 20px 54px -12px rgba(44, 24, 16, 0.24),
          0 6px 20px -4px rgba(44, 24, 16, 0.12),
          inset 0 1px 0 rgba(255, 255, 255, 0.92);
        --wb-shadow-overlay:
          0 32px 84px -16px rgba(44, 24, 16, 0.30),
          0 12px 30px -8px rgba(44, 24, 16, 0.16),
          inset 0 1px 0 rgba(255, 255, 255, 0.96);
        --wb-scrim: rgba(20, 14, 10, 0.30);
        color-scheme: light;
      }

      /* ── State 1: Bottom Floating Command Bar ── */
      .wb-command-dock {
        position: fixed;
        left: 50%;
        bottom: 24px;
        transform: translate(-50%, 16px) scale(0.97);
        width: min(676px, calc(100vw - 28px));
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.24s var(--wb-ease), transform 0.3s var(--wb-ease);
      }
      .wb-root[data-stage="bar"] .wb-command-dock {
        opacity: 1;
        pointer-events: auto;
        transform: translate(-50%, 0) scale(1);
      }
      .wb-root[data-stage="thinking"] .wb-command-dock {
        opacity: 0;
        pointer-events: none;
        transform: translate(-50%, 14px) scale(0.94);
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
        gap: 9px;
        min-height: 54px;
        padding: 7px 8px 7px 13px;
        border-radius: 18px;
        background: var(--wb-surface);
        backdrop-filter: blur(24px) saturate(1.55);
        -webkit-backdrop-filter: blur(24px) saturate(1.55);
        border: 1px solid var(--wb-border);
        box-shadow: var(--wb-shadow-bar);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }
      .wb-bar-shell::before {
        content: "";
        position: absolute;
        inset: -1px;
        border-radius: 19px;
        padding: 1px;
        background: linear-gradient(90deg, rgba(108, 99, 255, 0) 8%, rgba(149, 143, 255, 0.55) 50%, rgba(108, 99, 255, 0) 92%);
        -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
        pointer-events: none;
        opacity: 0.72;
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

      /* ── State 2: Compact Ambient Thinking Capsule ── */
      .wb-thinking-pill {
        position: fixed;
        left: 50%;
        bottom: 22px;
        transform: translate(-50%, 14px) scale(0.92);
        display: inline-flex;
        align-items: center;
        gap: 10px;
        height: 40px;
        padding: 4px 7px 4px 12px;
        border-radius: 999px;
        background: var(--wb-surface);
        backdrop-filter: blur(22px) saturate(1.5);
        -webkit-backdrop-filter: blur(22px) saturate(1.5);
        border: 1px solid var(--wb-border-strong);
        box-shadow: 0 14px 36px -8px rgba(4, 6, 18, 0.45), 0 0 24px -4px var(--wb-accent-glow);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.26s var(--wb-ease), transform 0.3s var(--wb-ease);
      }
      .wb-root[data-stage="thinking"] .wb-thinking-pill {
        opacity: 1;
        pointer-events: auto;
        transform: translate(-50%, 0) scale(1);
        transition-delay: 0.06s;
      }
      .wb-thinking-pill canvas { width: 22px; height: 22px; display: block; flex-shrink: 0; }
      .wb-thinking-label {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--wb-ink);
        white-space: nowrap;
        max-width: min(320px, 50vw);
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wb-thinking-step {
        font-size: 11px;
        color: var(--wb-ink-muted);
        font-family: var(--font-mono);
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
      }
      .wb-stop-btn:hover { filter: brightness(1.1); }

      /* ── State 3: Page-Top Editorial Overlay ── */
      .wb-overlay-scrim {
        position: fixed;
        inset: 0;
        background: var(--wb-scrim);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.26s var(--wb-ease);
      }
      .wb-root[data-stage="overlay"] .wb-overlay-scrim {
        opacity: 1;
        pointer-events: auto;
      }

      .wb-overlay-card {
        width: min(740px, calc(100vw - 28px));
        max-height: min(700px, calc(100vh - 72px));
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
        transform: translateY(18px) scale(0.96);
        opacity: 0;
        transition: transform 0.34s var(--wb-ease), opacity 0.26s var(--wb-ease);
      }
      .wb-root[data-stage="overlay"] .wb-overlay-card {
        transform: translateY(0) scale(1);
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

  function ensureSurface() {
    if (host) {
      if (!host.isConnected) (document.documentElement || document.body)?.appendChild(host);
      return;
    }

    host = document.createElement('div');
    host.id = 'webbrain-overlay-host';
    host.setAttribute('data-webbrain-overlay-host', 'true');
    host.setAttribute('aria-hidden', 'true');
    decorations().add(host);
    host.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:none;pointer-events:none;z-index:2147483646;';
    shadow = host.attachShadow({ mode: 'closed' });

    const styleEl = document.createElement('style');
    styleEl.textContent = buildStyles();
    shadow.appendChild(styleEl);

    rootEl = document.createElement('div');
    rootEl.className = 'wb-root';
    rootEl.setAttribute('data-stage', 'idle');
    rootEl.setAttribute('data-wb-theme', resolvedTheme);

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

    barForm.append(barMark, ctxPill, barInput, modePill, themeBtn, sidepanelBtn, sendBtn);
    dock.append(starterRow, barForm);

    // ── State 2: Thinking Capsule ──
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
    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'wb-stop-btn';
    stopBtn.textContent = 'Stop · Esc';

    thinkingPill.append(brainCanvas, thinkingLabel, thinkingStep, stopBtn);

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

    rootEl.append(dock, thinkingPill, scrim);
    shadow.appendChild(rootEl);

    ui = {
      dock, starterRow, resumeChip, barForm, ctxText, barInput, askBtn, actBtn,
      themeBtn, sidepanelBtn, thinkingPill, thinkingLabel, thinkingStep, stopBtn,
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
    stage = next;
    window.__wbOverlayOwnsStopButton = (next === 'thinking');

    if (next === 'idle') {
      rootEl.setAttribute('data-stage', 'idle');
      host.setAttribute('aria-hidden', 'true');
      brainAnim?.stop();
      stopHostThemeObserver();
      setTimeout(() => {
        if (stage === 'idle' && host) host.style.display = 'none';
      }, 280);
      return;
    }

    applyTheme(true);
    startHostThemeObserver();
    host.style.display = 'block';
    if (!hiddenForToolUse) host.style.visibility = 'visible';
    host.setAttribute('aria-hidden', 'false');
    ui.ctxText.textContent = currentHostLabel();
    ui.resumeChip.hidden = !lastAnswer || next !== 'bar';

    // Force layout before setting stage so enter transitions animate smoothly.
    void rootEl.offsetHeight;
    rootEl.setAttribute('data-stage', next);

    if (next === 'bar') {
      brainAnim?.stop();
      ui.barInput.focus();
      requestAnimationFrame(() => {
        if (stage === 'bar') ui.barInput.focus();
      });
    } else if (next === 'thinking') {
      brainAnim?.start();
    } else if (next === 'overlay') {
      brainAnim?.stop();
      renderOverlayContent();
      ui.followupInput.focus();
      requestAnimationFrame(() => {
        if (stage === 'overlay') ui.followupInput.focus();
      });
    }
  }

  async function startRun(text, runMode) {
    ensureSurface();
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
    setStage('thinking');

    const res = await sendBg({
      type: 'WB_OVERLAY_RUN',
      requestId,
      text,
      mode: lastMode,
    });

    // Ignore stale responses if the user aborted or started another request.
    if (activeRequestId !== requestId) return;
    activeRequestId = null;

    if (res?.aborted) {
      setStage('bar');
      return;
    }

    if (res?.error) {
      lastError = String(res.error);
      lastAnswer = streamedBuffer || '';
      setStage('overlay');
      return;
    }

    const content = typeof res?.content === 'string' && res.content.trim()
      ? res.content
      : streamedBuffer;
    lastAnswer = content || 'Completed.';
    setStage('overlay');
  }

  function abortActiveRun() {
    const req = activeRequestId;
    activeRequestId = null;
    void sendBg({ type: 'WB_OVERLAY_ABORT', requestId: req });
    setStage('bar');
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

  // Global keyboard handler: Esc stops thinking or closes bar/overlay.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || stage === 'idle') return;
    e.preventDefault();
    e.stopPropagation();
    if (stage === 'thinking') abortActiveRun();
    else setStage('idle');
  }, true);

  // Clicking outside the bottom Command Bar dismisses it back to idle.
  document.addEventListener('pointerdown', (e) => {
    if (stage !== 'bar') return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(host)) return;
    setStage('idle');
  }, true);

  // Listen to background messages (toolbar toggle, live agent updates, screenshot hiding).
  api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'WB_OVERLAY_TOGGLE') {
      if (stage === 'idle') setStage('bar');
      else if (stage === 'bar' || stage === 'overlay') setStage('idle');
      else if (stage === 'thinking') {
        // Clicking icon while thinking opens overlay preview if text started or stays visible.
        applyTheme(true);
      }
      sendResponse?.({ ok: true, stage });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_AGENT_UPDATE') {
      handleAgentUpdate(msg);
      return false;
    }

    if (msg.type === 'WB_HIDE_FOR_TOOL_USE') {
      hiddenForToolUse = true;
      if (host) host.style.visibility = 'hidden';
      return false;
    }

    if (msg.type === 'WB_SHOW_AFTER_TOOL_USE') {
      hiddenForToolUse = false;
      if (host && stage !== 'idle') host.style.visibility = 'visible';
      return false;
    }
  });

  // On page load (e.g. after navigation during an Act run), restore active overlay state if any.
  sendBg({ type: 'WB_OVERLAY_GET_STATE' }).then((state) => {
    if (!state?.ok) return;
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

  // Expose pure theme helper for automated tests only when explicitly queried.
  window.__webbrainOverlayUi = {
    detectHostPageTheme,
    getStage: () => stage,
    getResolvedTheme: () => resolvedTheme,
  };
})();
