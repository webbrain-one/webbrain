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

  const isMacPlatform = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const VOICE_SHORTCUT_HINT = isMacPlatform ? '⌃⇧Space' : 'Ctrl+Shift+Space';
  const VOICE_PUSH_TO_TALK_HOLD_MS = 350;
  let inPageOverlayEnabledPref = true;
  let voiceInputEnabledPref = true;
  let voiceShortcutHeld = false;
  let voiceShortcutDownAt = 0;

  try {
    const syncOverlayShortcutPrefs = (stored) => {
      if (!stored || typeof stored !== 'object') return;
      if (Object.prototype.hasOwnProperty.call(stored, 'inPageOverlayEnabled')) {
        inPageOverlayEnabledPref = stored.inPageOverlayEnabled !== false;
      }
      if (Object.prototype.hasOwnProperty.call(stored, 'voiceInputEnabled')) {
        voiceInputEnabledPref = stored.voiceInputEnabled !== false;
      }
    };
    const maybePromise = api.storage?.local?.get?.(['inPageOverlayEnabled', 'voiceInputEnabled'], syncOverlayShortcutPrefs);
    if (maybePromise && typeof maybePromise.then === 'function') {
      maybePromise.then(syncOverlayShortcutPrefs).catch(() => {});
    }
    api.storage?.onChanged?.addListener?.((changes, areaName) => {
      if (areaName && areaName !== 'local') return;
      if (Object.prototype.hasOwnProperty.call(changes, 'inPageOverlayEnabled')) {
        inPageOverlayEnabledPref = changes.inPageOverlayEnabled?.newValue !== false;
      }
      if (Object.prototype.hasOwnProperty.call(changes, 'voiceInputEnabled')) {
        voiceInputEnabledPref = changes.voiceInputEnabled?.newValue !== false;
      }
    });
  } catch { /* ignore in mocked environments without storage */ }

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
    read_page_source: 'Inspecting page source…',
    get_interactive_elements: 'Scanning controls…',
    get_window_info: 'Checking viewport…',
    inspect_viewport: 'Inspecting viewport…',
    extract_data: 'Extracting page data…',
    get_selection: 'Reading selection…',
    scroll: 'Scrolling page…',
    wait_for_stable: 'Waiting for page…',
    calculate: 'Calculating…',
    click: 'Clicking element…',
    click_ax: 'Clicking element…',
    iframe_click: 'Clicking inside frame…',
    hover: 'Hovering element…',
    drag_drop: 'Dragging element…',
    type_text: 'Typing into field…',
    type_ax: 'Typing into field…',
    iframe_type: 'Typing into frame…',
    set_field: 'Updating form field…',
    set_checked: 'Updating checkbox…',
    press_keys: 'Sending keystrokes…',
    navigate: 'Opening page…',
    find_text: 'Searching page text…',
    wait_for_element: 'Waiting for element…',
    screenshot: 'Inspecting page visuals…',
    take_screenshot: 'Inspecting page visuals…',
    full_page_screenshot: 'Capturing full page…',
    auto_screenshot: 'Inspecting page visuals…',
    staged_screenshot: 'Inspecting page visuals…',
    fetch_url: 'Fetching page…',
    research_url: 'Researching link…',
    delegate_research: 'Researching in background…',
    read_pdf: 'Reading PDF…',
    read_youtube_transcript: 'Reading transcript…',
    get_frames: 'Checking page frames…',
    iframe_read: 'Reading frame content…',
    upload_file: 'Uploading file…',
    download_resource_from_page: 'Downloading file…',
    download_files: 'Downloading files…',
    download_social_media: 'Downloading media…',
    download_public_media: 'Downloading media…',
    list_downloads: 'Checking downloads…',
    read_downloaded_file: 'Reading downloaded file…',
    verify_form: 'Verifying form…',
    load_skill: 'Loading skill…',
    web_search: 'Searching the web…',
    done: 'Finishing up…',
    done_json: 'Finishing up…',
  };

  function formatToolLabel(name) {
    if (!name) return 'Working…';
    if (TOOL_LABELS[name]) return TOOL_LABELS[name];
    return `Running ${String(name).replace(/_/g, ' ')}…`;
  }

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
  let shareViewOpen = false;
  let shareCreated = null;
  let pendingAttachments = [];
  let suggestedActions = [];
  let suggestedActionsUrl = '';
  let suggestionsReqSeq = 0;
  let openChipMenu = null;
  let openChipTrigger = null;
  let speechRecognition = null;
  let isListening = false;
  let offscreenDictationState = 'idle'; // 'idle' | 'starting' | 'recording' | 'processing'
  let dictationNoticeTimer = 0;
  let micInterimText = '';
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

  function makeIconSvg(size, nodes, strokeWidth = '2') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', String(strokeWidth));
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    for (const [tag, attrs] of nodes) {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      svg.appendChild(node);
    }
    return svg;
  }

  function renderThemeButtonIcon() {
    if (!ui?.themeBtn) return;
    const label = themePreference === 'auto'
      ? `Auto (${resolvedTheme === 'dark' ? 'Dark' : 'Cream'})`
      : themePreference === 'dark' ? 'Dark' : 'Cream';
    ui.themeBtn.title = `Theme: ${label} — click to cycle`;
    ui.themeBtn.setAttribute('aria-label', `Theme: ${label}`);
    ui.themeBtn.textContent = '';
    if (themePreference === 'dark') {
      ui.themeBtn.appendChild(makeIconSvg(15, [
        ['path', { d: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z' }],
      ]));
    } else if (themePreference === 'light') {
      ui.themeBtn.appendChild(makeIconSvg(15, [
        ['circle', { cx: '12', cy: '12', r: '4' }],
        ['line', { x1: '12', y1: '2', x2: '12', y2: '4.5' }],
        ['line', { x1: '12', y1: '19.5', x2: '12', y2: '22' }],
        ['line', { x1: '4.93', y1: '4.93', x2: '6.7', y2: '6.7' }],
        ['line', { x1: '17.3', y1: '17.3', x2: '19.07', y2: '19.07' }],
        ['line', { x1: '2', y1: '12', x2: '4.5', y2: '12' }],
        ['line', { x1: '19.5', y1: '12', x2: '22', y2: '12' }],
        ['line', { x1: '4.93', y1: '19.07', x2: '6.7', y2: '17.3' }],
        ['line', { x1: '17.3', y1: '6.7', x2: '19.07', y2: '4.93' }],
      ]));
    } else {
      // Auto: half-filled contrast circle
      ui.themeBtn.appendChild(makeIconSvg(15, [
        ['circle', { cx: '12', cy: '12', r: '8.5' }],
        ['path', { d: 'M12 3.5a8.5 8.5 0 0 1 0 17z', fill: 'currentColor', stroke: 'none' }],
      ]));
    }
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
    renderThemeButtonIcon();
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
        width: min(860px, calc(100% - 28px));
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
      .wb-chip-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .wb-chip-split {
        display: inline-flex;
        align-items: stretch;
        border-radius: 999px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface);
        backdrop-filter: blur(20px) saturate(1.4);
        -webkit-backdrop-filter: blur(20px) saturate(1.4);
        box-shadow: 0 8px 20px -8px rgba(0, 0, 0, 0.24);
        transition: border-color 0.15s ease, transform 0.15s ease, background 0.15s ease;
      }
      .wb-chip-split:hover {
        border-color: var(--wb-border-strong);
        background: var(--wb-surface-elevated);
        transform: translateY(-1px);
      }
      .wb-chip-split-main,
      .wb-chip-split-caret {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border: none;
        background: transparent;
        color: var(--wb-ink-dim);
        font: 550 12px/1.2 inherit;
        cursor: pointer;
        transition: color 0.15s ease, background 0.15s ease;
      }
      .wb-chip-split-main {
        padding: 6px 9px 6px 11px;
        border-radius: 999px 0 0 999px;
      }
      .wb-chip-split-caret {
        padding: 6px 9px 6px 7px;
        border-left: 1px solid var(--wb-border);
        border-radius: 0 999px 999px 0;
      }
      .wb-chip-split-main:hover,
      .wb-chip-split-caret:hover,
      .wb-chip-split-caret.is-open,
      .wb-chip.is-open {
        color: var(--wb-ink);
      }
      .wb-chip.is-open {
        border-color: var(--wb-border-strong);
        background: var(--wb-surface-elevated);
      }
      .wb-chip-chevron {
        font-size: 10px;
        line-height: 1;
        opacity: 0.72;
        transition: transform 0.16s ease;
      }
      .is-open .wb-chip-chevron {
        transform: rotate(180deg);
      }
      .wb-chip-menu {
        position: absolute;
        left: 0;
        bottom: calc(100% + 7px);
        min-width: 190px;
        max-width: min(300px, calc(100vw - 36px));
        padding: 5px;
        border-radius: 13px;
        border: 1px solid var(--wb-border-strong);
        background: var(--wb-overlay-surface);
        backdrop-filter: blur(24px) saturate(1.5);
        -webkit-backdrop-filter: blur(24px) saturate(1.5);
        box-shadow: var(--wb-shadow-bar);
        display: flex;
        flex-direction: column;
        gap: 2px;
        z-index: 4;
      }
      .wb-chip-menu-item {
        display: flex;
        align-items: center;
        gap: 7px;
        width: 100%;
        padding: 7px 10px;
        border: none;
        border-radius: 9px;
        background: transparent;
        color: var(--wb-ink);
        font: 500 12.5px/1.3 inherit;
        text-align: left;
        cursor: pointer;
        transition: background 0.12s ease;
      }
      .wb-chip-menu-item:hover {
        background: var(--wb-surface-hover);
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
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .wb-brand-logo {
        width: 26px;
        height: 26px;
        display: block;
        object-fit: contain;
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.16));
      }
      .wb-mark-badge svg { width: 20px; height: 20px; display: block; color: var(--wb-accent-bright); }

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
        width: 32px;
        padding: 0;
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
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .wb-icon-btn:hover {
        background: var(--wb-surface-hover);
        color: var(--wb-ink);
      }
      .wb-icon-btn.is-listening {
        background: var(--wb-danger-soft);
        border-color: rgba(251, 113, 133, 0.45);
        color: var(--wb-danger);
        animation: wb-mic-pulse 1.3s ease-in-out infinite;
      }
      @keyframes wb-mic-pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(251, 113, 133, 0.28); }
        50% { box-shadow: 0 0 0 5px rgba(251, 113, 133, 0); }
      }
      .wb-attach-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
        padding: 0 2px;
      }
      .wb-attach-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        max-width: 220px;
        padding: 4px 7px 4px 8px;
        border-radius: 10px;
        border: 1px solid var(--wb-border-strong);
        background: var(--wb-surface);
        backdrop-filter: blur(18px) saturate(1.4);
        -webkit-backdrop-filter: blur(18px) saturate(1.4);
        color: var(--wb-ink);
        font-size: 11.5px;
        font-weight: 550;
        box-shadow: 0 6px 16px -6px rgba(0, 0, 0, 0.22);
      }
      .wb-attach-thumb {
        width: 18px;
        height: 18px;
        border-radius: 4px;
        object-fit: cover;
        flex-shrink: 0;
      }
      .wb-attach-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .wb-attach-rm {
        border: none;
        background: transparent;
        color: var(--wb-ink-muted);
        width: 18px;
        height: 18px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 13px;
        line-height: 1;
        flex-shrink: 0;
      }
      .wb-attach-rm:hover {
        background: var(--wb-surface-hover);
        color: var(--wb-ink);
      }
      .wb-bar-shell.is-dragover {
        border-color: var(--wb-border-strong);
        box-shadow: var(--wb-shadow-bar), 0 0 0 4px var(--wb-accent-soft);
      }
      .wb-dictation-bar {
        display: flex;
        align-items: center;
        gap: 9px;
        margin-bottom: 8px;
        padding: 7px 10px 7px 12px;
        border-radius: 13px;
        border: 1px solid var(--wb-border-strong);
        background: var(--wb-surface);
        backdrop-filter: blur(22px) saturate(1.45);
        -webkit-backdrop-filter: blur(22px) saturate(1.45);
        box-shadow: 0 10px 28px -10px rgba(4, 6, 18, 0.36);
        color: var(--wb-ink);
        font-size: 12.5px;
      }
      .wb-dictation-bar.is-error {
        border-color: rgba(251, 113, 133, 0.45);
      }
      .wb-dictation-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--wb-danger);
        flex-shrink: 0;
      }
      .wb-dictation-bar.is-recording .wb-dictation-dot {
        animation: wb-mic-pulse 1.2s ease-in-out infinite;
      }
      .wb-dictation-bar.is-processing .wb-dictation-dot {
        background: var(--wb-accent-bright);
      }
      .wb-dictation-text {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-weight: 500;
      }
      .wb-dictation-action {
        height: 24px;
        padding: 0 9px;
        border-radius: 8px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        color: var(--wb-ink);
        font: 600 11.5px/1 inherit;
        cursor: pointer;
        flex-shrink: 0;
      }
      .wb-dictation-action:hover {
        background: var(--wb-surface-hover);
        border-color: var(--wb-border-strong);
      }
      .wb-dictation-action.is-primary {
        background: var(--wb-accent-soft);
        border-color: var(--wb-border-strong);
        color: var(--wb-accent-bright);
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

      /* ── State 2: Compact Ambient Thinking Capsule (Dynamic Island → Side Panel handoff) ── */
      .wb-thinking-stack {
        position: absolute;
        left: 50%;
        bottom: 22px;
        top: auto;
        transform: translate3d(-50%, 14px, 0);
        display: flex;
        flex-direction: column;
        align-items: center;
        max-width: calc(100% - 24px);
        opacity: 0;
        pointer-events: none;
        backface-visibility: hidden;
        transition: opacity 0.24s var(--wb-ease), transform 0.28s var(--wb-ease);
      }
      .wb-root[data-thinking-edge="top"] .wb-thinking-stack {
        bottom: auto;
        top: 18px;
        transform: translate3d(-50%, -14px, 0);
      }
      .wb-root[data-stage="thinking"] .wb-thinking-stack {
        opacity: 1;
        transform: translate3d(-50%, 0, 0);
        transition-delay: 0.05s;
      }

      .wb-thinking-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 40px;
        padding: 4px 6px 4px 5px;
        border-radius: 999px;
        background: var(--wb-surface);
        backdrop-filter: blur(22px) saturate(1.5);
        -webkit-backdrop-filter: blur(22px) saturate(1.5);
        border: 1px solid var(--wb-border-strong);
        box-shadow: 0 14px 36px -8px rgba(4, 6, 18, 0.45), 0 0 24px -4px var(--wb-accent-glow);
        pointer-events: none;
        transition: border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .wb-root[data-stage="thinking"] .wb-thinking-pill {
        pointer-events: auto;
      }
      .wb-thinking-main {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        height: 32px;
        padding: 0 8px 0 7px;
        border-radius: 999px;
        border: none;
        background: transparent;
        color: var(--wb-ink);
        font: inherit;
        cursor: pointer;
        transition: background 0.15s ease;
      }
      .wb-thinking-main:hover {
        background: var(--wb-surface-hover);
      }
      .wb-thinking-main:focus-visible {
        outline: 2px solid var(--wb-accent-bright);
        outline-offset: 1px;
      }
      .wb-thinking-main canvas { width: 22px; height: 22px; display: block; flex-shrink: 0; }
      .wb-thinking-label {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--wb-ink);
        white-space: nowrap;
        max-width: min(260px, 42vw);
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wb-thinking-step {
        font-size: 11px;
        color: var(--wb-ink-muted);
        font-family: var(--font-mono);
      }
      .wb-thinking-handoff {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 22px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        color: var(--wb-ink-dim);
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .wb-thinking-main:hover .wb-thinking-handoff {
        background: var(--wb-accent-soft);
        border-color: var(--wb-border-strong);
        color: var(--wb-ink);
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
      .wb-action-pill.is-active {
        background: var(--wb-accent-soft);
        border-color: var(--wb-border-strong);
        color: var(--wb-accent-bright);
      }

      /* ── Inline Share Sheet inside Overlay Card ── */
      .wb-share-sheet {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .wb-share-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .wb-share-title {
        font-size: 15px;
        font-weight: 700;
        color: var(--wb-ink);
        margin: 0;
      }
      .wb-share-options {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .wb-share-opt {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        cursor: pointer;
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .wb-share-opt:hover {
        border-color: var(--wb-border-strong);
        background: var(--wb-surface-hover);
      }
      .wb-share-opt input[type="checkbox"] {
        margin: 2px 0 0;
        width: 15px;
        height: 15px;
        accent-color: var(--wb-accent);
        flex-shrink: 0;
        cursor: pointer;
      }
      .wb-share-opt-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
      .wb-share-opt-text strong {
        font-size: 13px;
        font-weight: 600;
        color: var(--wb-ink);
      }
      .wb-share-opt-text small {
        font-size: 12px;
        color: var(--wb-ink-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wb-share-note {
        margin: 0;
        font-size: 12px;
        color: var(--wb-ink-muted);
        line-height: 1.45;
      }
      .wb-share-error {
        margin: 0;
        padding: 9px 12px;
        border-radius: 10px;
        background: var(--wb-danger-soft);
        border: 1px solid rgba(251, 113, 133, 0.35);
        color: var(--wb-danger);
        font-size: 12.5px;
      }
      .wb-share-primary {
        height: 36px;
        padding: 0 16px;
        border-radius: 10px;
        border: none;
        background: linear-gradient(135deg, var(--wb-accent), #8b5cf6);
        color: #ffffff;
        font: 600 13px/1 inherit;
        cursor: pointer;
        align-self: flex-start;
        box-shadow: 0 6px 16px -4px var(--wb-accent-glow);
      }
      .wb-share-primary:disabled { opacity: 0.6; cursor: default; }
      .wb-share-link-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .wb-share-url-input {
        flex: 1;
        min-width: 0;
        height: 36px;
        padding: 0 11px;
        border-radius: 10px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-solid);
        color: var(--wb-ink);
        font: 500 12.5px/1 var(--font-mono);
        outline: none;
      }
      .wb-share-url-input:focus { border-color: var(--wb-border-strong); }
      .wb-share-dests {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
      }
      .wb-share-dest-btn {
        height: 30px;
        padding: 0 12px;
        border-radius: 9px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        color: var(--wb-ink);
        font: 550 12px/1 inherit;
        cursor: pointer;
        transition: background 0.15s ease, border-color 0.15s ease;
      }
      .wb-share-dest-btn:hover {
        background: var(--wb-surface-hover);
        border-color: var(--wb-border-strong);
      }
      .wb-share-footer-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid var(--wb-border);
      }
      .wb-share-danger {
        height: 28px;
        padding: 0 10px;
        border-radius: 8px;
        border: 1px solid rgba(251, 113, 133, 0.35);
        background: var(--wb-danger-soft);
        color: var(--wb-danger);
        font: 600 11.5px/1 inherit;
        cursor: pointer;
      }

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

      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { transition-duration: 0.01ms !important; }
      }
    `;
  }

  function makeBrandLogoEl() {
    const iconUrl = typeof api?.runtime?.getURL === 'function'
      ? api.runtime.getURL('icons/icon128.png')
      : '';
    if (iconUrl) {
      const img = document.createElement('img');
      img.className = 'wb-brand-logo';
      img.src = iconUrl;
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.decoding = 'async';
      return img;
    }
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

  const SHARE_DESTINATIONS = Object.freeze([
    { id: 'x', label: 'X', buildUrl: (u) => `https://x.com/intent/tweet?url=${encodeURIComponent(u)}` },
    { id: 'linkedin', label: 'LinkedIn', buildUrl: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(u)}` },
    { id: 'reddit', label: 'Reddit', buildUrl: (u) => `https://www.reddit.com/submit?url=${encodeURIComponent(u)}` },
    { id: 'bluesky', label: 'Bluesky', buildUrl: (u) => `https://bsky.app/intent/compose?text=${encodeURIComponent(u)}` },
    { id: 'gmail', label: 'Gmail', buildUrl: (u) => `https://mail.google.com/mail/?view=cm&fs=1&body=${encodeURIComponent(u)}` },
    { id: 'whatsapp', label: 'WhatsApp', buildUrl: (u) => `https://wa.me/?text=${encodeURIComponent(u)}` },
    { id: 'email', label: 'Email', buildUrl: (u) => `mailto:?body=${encodeURIComponent(u)}` },
  ]);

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

  function handOffToSidePanel() {
    const req = activeRequestId;
    sendBg({ type: 'WB_OVERLAY_OPEN_SIDEPANEL', handoff: !!req }).then((res) => {
      if (res?.manualRequired) {
        if (ui?.thinkingHandoff && stage === 'thinking') {
          ui.thinkingHandoff.textContent = 'Click icon for sidebar ↗';
        }
        return;
      }
      activeRequestId = null;
      setStage('idle');
    });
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

  const DEFAULT_SUGGESTIONS = Object.freeze([
    { id: 'fallback-summarize', label: 'Summarize this page', prompt: 'Summarize this page concisely with key takeaways.', mode: 'ask' },
    { id: 'fallback-facts', label: 'Key facts & numbers', prompt: 'Extract the key facts, limits, and numbers from this page.', mode: 'ask' },
    { id: 'fallback-explain', label: 'Explain simply', prompt: 'Explain what this page is about in plain language.', mode: 'ask' },
  ]);

  const TEXT_EXT_RE = /\.(txt|md|markdown|csv|tsv|json|jsonl|xml|yaml|yml|toml|ini|log|html?|css|scss|less|js|mjs|cjs|ts|tsx|jsx|py|rb|go|rs|java|kt|swift|c|cpp|h|hpp|cs|php|sh|bash|zsh|sql|env)$/i;
  const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)$/i;

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = () => reject(r.error);
      r.readAsText(file);
    });
  }

  function renderAttachmentChips() {
    if (!ui?.attachRow) return;
    ui.attachRow.textContent = '';
    ui.attachRow.hidden = pendingAttachments.length === 0;
    pendingAttachments.forEach((att, idx) => {
      const chip = document.createElement('span');
      chip.className = 'wb-attach-chip';
      if (att.kind === 'image' && att.dataUrl) {
        const img = document.createElement('img');
        img.className = 'wb-attach-thumb';
        img.src = att.dataUrl;
        img.alt = '';
        chip.appendChild(img);
      }
      const name = document.createElement('span');
      name.className = 'wb-attach-name';
      name.textContent = att.name || 'Attachment';
      name.title = att.name || 'Attachment';
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'wb-attach-rm';
      rm.setAttribute('aria-label', `Remove ${att.name || 'attachment'}`);
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        pendingAttachments.splice(idx, 1);
        renderAttachmentChips();
      });
      chip.append(name, rm);
      ui.attachRow.appendChild(chip);
    });
  }

  async function addOverlayFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    for (const file of files) {
      if (pendingAttachments.length >= 6) break;
      const mime = String(file.type || '');
      const isImage = mime.startsWith('image/');
      const isPdf = mime === 'application/pdf' || /\.pdf$/i.test(file.name || '');
      const isText = mime.startsWith('text/') || mime === 'application/json' || TEXT_EXT_RE.test(file.name || '');
      const isVideo = !isImage && !isPdf && !isText && (mime.startsWith('video/') || VIDEO_EXT_RE.test(file.name || ''));
      if (!isImage && !isPdf && !isText && !isVideo) continue;
      const maxBytes = isText ? 5 * 1024 * 1024 : isVideo ? 25 * 1024 * 1024 : 16 * 1024 * 1024;
      if (file.size > maxBytes) continue;
      try {
        if (isText) {
          const [textContent, dataUrl] = await Promise.all([readFileAsText(file), readFileAsDataUrl(file)]);
          pendingAttachments.push({
            kind: 'text',
            name: file.name || 'file.txt',
            textContent,
            dataUrl,
            mimeType: mime,
            size: file.size,
            source: 'user_upload',
          });
        } else {
          const dataUrl = await readFileAsDataUrl(file);
          pendingAttachments.push({
            kind: isImage ? 'image' : isVideo ? 'video' : 'document',
            name: file.name || (isImage ? 'image.png' : 'document'),
            dataUrl,
            mimeType: mime || (isPdf ? 'application/pdf' : ''),
            size: file.size,
            source: 'user_upload',
          });
        }
      } catch { /* ignore unreadable file */ }
    }
    renderAttachmentChips();
  }

  function hideDictationBar() {
    clearTimeout(dictationNoticeTimer);
    if (!ui?.dictationBar) return;
    ui.dictationBar.hidden = true;
    ui.dictationBar.classList.remove('is-recording', 'is-processing', 'is-error');
    ui.dictationText.textContent = '';
    ui.dictationActions.textContent = '';
  }

  function showDictationBar({ mode: barMode = 'recording', text = '', buttons = [], autoHideMs = 0 } = {}) {
    if (!ui?.dictationBar) return;
    clearTimeout(dictationNoticeTimer);
    ui.dictationBar.hidden = false;
    ui.dictationBar.classList.toggle('is-recording', barMode === 'recording');
    ui.dictationBar.classList.toggle('is-processing', barMode === 'processing');
    ui.dictationBar.classList.toggle('is-error', barMode === 'error');
    ui.dictationText.textContent = text;
    ui.dictationActions.textContent = '';
    for (const def of buttons) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `wb-dictation-action${def.primary ? ' is-primary' : ''}`;
      b.textContent = def.label;
      b.addEventListener('click', def.onClick);
      ui.dictationActions.appendChild(b);
    }
    if (autoHideMs > 0) {
      dictationNoticeTimer = setTimeout(() => {
        if (offscreenDictationState === 'idle' && !isListening) hideDictationBar();
      }, autoHideMs);
    }
  }

  function setMicActiveVisual(active, titleText = '') {
    if (!ui?.micBtn) return;
    ui.micBtn.classList.toggle('is-listening', active);
    ui.micBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    ui.micBtn.title = titleText || (active
      ? `Stop voice input (${VOICE_SHORTCUT_HINT})`
      : `Voice input (${VOICE_SHORTCUT_HINT})`);
  }

  function stopBrowserSpeech() {
    if (!isListening && !speechRecognition) return;
    isListening = false;
    micInterimText = '';
    setMicActiveVisual(false);
    const rec = speechRecognition;
    speechRecognition = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try { rec.stop(); } catch { /* ignore */ }
    }
  }

  function stopVoiceDictation({ cancelRemote = true } = {}) {
    stopBrowserSpeech();
    if (offscreenDictationState !== 'idle') {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      hideDictationBar();
      if (cancelRemote) void sendBg({ type: 'WB_OVERLAY_DICTATION', op: 'cancel' });
    } else {
      hideDictationBar();
    }
  }

  function startBrowserSpeechFallback() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec || !ui?.barInput) {
      showDictationBar({
        mode: 'error',
        text: 'Browser speech recognition is unavailable here.',
        autoHideMs: 3600,
      });
      return;
    }
    try {
      const rec = new SpeechRec();
      speechRecognition = rec;
      isListening = true;
      micInterimText = '';
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = document.documentElement?.lang || navigator.language || 'en-US';
      setMicActiveVisual(true, 'Stop voice input');
      showDictationBar({
        mode: 'recording',
        text: 'Browser speech · listening…',
        buttons: [{ label: 'Stop', primary: true, onClick: () => stopBrowserSpeech() }],
      });
      focusNoScroll(ui.barInput);

      rec.onresult = (e) => {
        if (!isListening || speechRecognition !== rec || !ui?.barInput) return;
        if (micInterimText && ui.barInput.value.endsWith(micInterimText)) {
          ui.barInput.value = ui.barInput.value.slice(0, ui.barInput.value.length - micInterimText.length);
        }
        let interim = '';
        let finalText = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece = e.results[i][0]?.transcript || '';
          if (e.results[i].isFinal) finalText += piece;
          else interim += piece;
        }
        if (finalText) {
          const sep = ui.barInput.value && !/\s$/.test(ui.barInput.value) ? ' ' : '';
          ui.barInput.value += sep + finalText;
        }
        if (interim) {
          const sep = ui.barInput.value && !/\s$/.test(ui.barInput.value) ? ' ' : '';
          micInterimText = sep + interim;
          ui.barInput.value += micInterimText;
        } else {
          micInterimText = '';
        }
      };
      rec.onerror = (e) => {
        stopBrowserSpeech();
        hideDictationBar();
        if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed') {
          showDictationBar({
            mode: 'error',
            text: 'Microphone permission denied on this site.',
            autoHideMs: 4200,
          });
        }
      };
      rec.onend = () => {
        if (speechRecognition !== rec) return;
        stopBrowserSpeech();
        hideDictationBar();
      };
      rec.start();
    } catch {
      stopBrowserSpeech();
      hideDictationBar();
    }
  }

  function handleDictationEvent(msg) {
    if (!ui) return;
    const ev = msg.event;
    if (ev === 'recording') {
      offscreenDictationState = 'recording';
      setMicActiveVisual(true, `Stop (${msg.label || 'Whisper'})`);
      showDictationBar({
        mode: 'recording',
        text: `${msg.label || 'Whisper'} · listening…`,
        buttons: [
          {
            label: 'Stop',
            primary: true,
            onClick: () => { void sendBg({ type: 'WB_OVERLAY_DICTATION', op: 'stop' }); },
          },
          {
            label: 'Cancel',
            onClick: () => stopVoiceDictation({ cancelRemote: true }),
          },
        ],
      });
      return;
    }
    if (ev === 'preview') {
      if (offscreenDictationState !== 'recording') return;
      const previewText = String(msg.text || '').trim();
      if (previewText) {
        ui.dictationText.textContent = previewText;
      }
      return;
    }
    if (ev === 'processing') {
      offscreenDictationState = 'processing';
      setMicActiveVisual(false, 'Transcribing…');
      showDictationBar({
        mode: 'processing',
        text: msg.label || 'Transcribing…',
        buttons: [{ label: 'Cancel', onClick: () => stopVoiceDictation({ cancelRemote: true }) }],
      });
      return;
    }
    if (ev === 'final') {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      hideDictationBar();
      const text = String(msg.text || '').trim();
      if (text && ui.barInput) {
        const sep = ui.barInput.value && !/\s$/.test(ui.barInput.value) ? ' ' : '';
        ui.barInput.value += sep + text;
        focusNoScroll(ui.barInput);
      }
      return;
    }
    if (ev === 'cancelled') {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      hideDictationBar();
      return;
    }
    if (ev === 'error') {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      showDictationBar({
        mode: 'error',
        text: msg.error || 'Transcription failed.',
        autoHideMs: 4800,
      });
    }
  }

  async function toggleVoiceDictation() {
    if (isListening) {
      stopBrowserSpeech();
      hideDictationBar();
      return;
    }
    if (offscreenDictationState === 'recording') {
      offscreenDictationState = 'processing';
      setMicActiveVisual(false, 'Transcribing…');
      showDictationBar({
        mode: 'processing',
        text: 'Transcribing…',
        buttons: [{ label: 'Cancel', onClick: () => stopVoiceDictation({ cancelRemote: true }) }],
      });
      await sendBg({ type: 'WB_OVERLAY_DICTATION', op: 'stop' });
      return;
    }
    if (offscreenDictationState === 'starting' || offscreenDictationState === 'processing') {
      stopVoiceDictation({ cancelRemote: true });
      return;
    }

    offscreenDictationState = 'starting';
    setMicActiveVisual(true, 'Starting voice input…');
    showDictationBar({
      mode: 'processing',
      text: 'Starting microphone…',
      buttons: [{ label: 'Cancel', onClick: () => stopVoiceDictation({ cancelRemote: true }) }],
    });

    const res = await sendBg({ type: 'WB_OVERLAY_DICTATION', op: 'toggle' });
    if (offscreenDictationState !== 'starting') return;

    if (res?.mode === 'browser_speech') {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      hideDictationBar();
      startBrowserSpeechFallback();
      return;
    }

    if (res?.handedOff) {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      hideDictationBar();
      setStage('idle');
      return;
    }

    if (res?.needsSidePanelConsent) {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      showDictationBar({
        mode: 'processing',
        text: 'One-time audio consent is needed in Side Panel.',
        buttons: [
          {
            label: 'Allow in Side Panel ↗',
            primary: true,
            onClick: () => {
              hideDictationBar();
              sendBg({ type: 'WB_OVERLAY_OPEN_SIDEPANEL', startDictation: true }).then(() => setStage('idle'));
            },
          },
          { label: 'Dismiss', onClick: () => hideDictationBar() },
        ],
      });
      return;
    }

    if (res?.cancelled) {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      hideDictationBar();
      return;
    }

    if (!res?.ok) {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      showDictationBar({
        mode: 'error',
        text: res?.error || 'Could not start voice input.',
        autoHideMs: 5200,
      });
      return;
    }

    if (res.state === 'recording') {
      handleDictationEvent({ event: 'recording', label: res.label || 'Whisper' });
    }
  }

  function closeOpenChipMenu() {
    if (openChipMenu) {
      openChipMenu.hidden = true;
      openChipMenu = null;
    }
    if (openChipTrigger) {
      openChipTrigger.classList.remove('is-open');
      openChipTrigger.setAttribute('aria-expanded', 'false');
      openChipTrigger = null;
    }
  }

  function runSuggestedAction(action) {
    closeOpenChipMenu();
    if (!action) return;
    if (String(action.prompt || '').trim().startsWith('/record')) {
      handOffToSidePanel();
      return;
    }
    if (!String(action.prompt || '').trim()) return;
    void startRun(action.prompt, action.mode || 'ask', {
      displayQuestion: action.label || action.optionLabel || action.prompt,
      recommendedAction: action.runOptions || null,
    });
  }

  function buildDropdownMenu(options, triggerBtn) {
    const menu = document.createElement('div');
    menu.className = 'wb-chip-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    for (const opt of options) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'wb-chip-menu-item';
      item.setAttribute('role', 'menuitem');
      item.textContent = opt.optionLabel || opt.label || '';
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        runSuggestedAction(opt);
      });
      menu.appendChild(item);
    }
    const toggle = (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      closeOpenChipMenu();
      if (willOpen) {
        menu.hidden = false;
        triggerBtn.classList.add('is-open');
        triggerBtn.setAttribute('aria-expanded', 'true');
        openChipMenu = menu;
        openChipTrigger = triggerBtn;
      }
    };
    return { menu, toggle };
  }

  function renderSuggestedActionChips(actions) {
    if (!ui?.starterRow) return;
    closeOpenChipMenu();
    ui.starterRow.textContent = '';
    const list = (Array.isArray(actions) && actions.length ? actions : DEFAULT_SUGGESTIONS);
    const paperAnalysisActions = [];

    for (const action of list) {
      if (action.group === 'paper-analysis') {
        paperAnalysisActions.push(action);
        continue;
      }

      // 1. Dropdown-only chip (e.g. "Share this… ▾")
      if (Array.isArray(action.shareOptions) && action.shareOptions.length > 0) {
        const wrap = document.createElement('div');
        wrap.className = 'wb-chip-wrap';
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'wb-chip';
        chip.setAttribute('aria-haspopup', 'menu');
        chip.setAttribute('aria-expanded', 'false');
        const dot = document.createElement('span');
        dot.className = 'wb-chip-dot';
        const chev = document.createElement('span');
        chev.className = 'wb-chip-chevron';
        chev.textContent = '▾';
        chip.append(dot, document.createTextNode(action.label), chev);
        const { menu, toggle } = buildDropdownMenu(action.shareOptions, chip);
        chip.addEventListener('click', toggle);
        wrap.append(menu, chip);
        ui.starterRow.appendChild(wrap);
        continue;
      }

      // 2. Split chip with main click + options dropdown (e.g. "Download this video | ▾")
      if (Array.isArray(action.videoOptions) && action.videoOptions.length > 0) {
        const wrap = document.createElement('div');
        wrap.className = 'wb-chip-wrap';
        const split = document.createElement('div');
        split.className = 'wb-chip-split';

        const mainBtn = document.createElement('button');
        mainBtn.type = 'button';
        mainBtn.className = 'wb-chip-split-main';
        const dot = document.createElement('span');
        dot.className = 'wb-chip-dot';
        mainBtn.append(dot, document.createTextNode(action.label));
        mainBtn.addEventListener('click', () => runSuggestedAction(action));

        const caretBtn = document.createElement('button');
        caretBtn.type = 'button';
        caretBtn.className = 'wb-chip-split-caret';
        caretBtn.title = 'Download options';
        caretBtn.setAttribute('aria-label', 'Download options');
        caretBtn.setAttribute('aria-haspopup', 'menu');
        caretBtn.setAttribute('aria-expanded', 'false');
        const chev = document.createElement('span');
        chev.className = 'wb-chip-chevron';
        chev.textContent = '▾';
        caretBtn.appendChild(chev);

        const { menu, toggle } = buildDropdownMenu(action.videoOptions, caretBtn);
        caretBtn.addEventListener('click', toggle);

        split.append(mainBtn, caretBtn);
        wrap.append(menu, split);
        ui.starterRow.appendChild(wrap);
        continue;
      }

      // 3. Standard direct-action chip
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'wb-chip';
      const dot = document.createElement('span');
      dot.className = 'wb-chip-dot';
      chip.appendChild(dot);
      chip.appendChild(document.createTextNode(action.label));
      chip.addEventListener('click', () => runSuggestedAction(action));
      ui.starterRow.appendChild(chip);
    }

    // 4. Grouped "More paper actions ▾" dropdown for research papers
    if (paperAnalysisActions.length > 0) {
      const wrap = document.createElement('div');
      wrap.className = 'wb-chip-wrap';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'wb-chip';
      chip.setAttribute('aria-haspopup', 'menu');
      chip.setAttribute('aria-expanded', 'false');
      const dot = document.createElement('span');
      dot.className = 'wb-chip-dot';
      const chev = document.createElement('span');
      chev.className = 'wb-chip-chevron';
      chev.textContent = '▾';
      chip.append(dot, document.createTextNode('More paper actions'), chev);
      const { menu, toggle } = buildDropdownMenu(paperAnalysisActions, chip);
      chip.addEventListener('click', toggle);
      wrap.append(menu, chip);
      ui.starterRow.appendChild(wrap);
    }

    ui.resumeChip.hidden = !lastAnswer || stage !== 'bar';
    ui.starterRow.appendChild(ui.resumeChip);
  }

  async function refreshSuggestedActions() {
    const url = location.href;
    const seq = ++suggestionsReqSeq;
    if (suggestedActions.length && suggestedActionsUrl === url) {
      renderSuggestedActionChips(suggestedActions);
      return;
    }
    const res = await sendBg({ type: 'WB_OVERLAY_GET_SUGGESTIONS' });
    if (seq !== suggestionsReqSeq) return;
    if (res?.ok && Array.isArray(res.actions) && res.actions.length) {
      suggestedActions = res.actions;
      suggestedActionsUrl = url;
      renderSuggestedActionChips(suggestedActions);
    } else if (!suggestedActions.length) {
      renderSuggestedActionChips(DEFAULT_SUGGESTIONS);
    }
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

    const dictationBar = document.createElement('div');
    dictationBar.className = 'wb-dictation-bar';
    dictationBar.setAttribute('role', 'status');
    dictationBar.setAttribute('aria-live', 'polite');
    dictationBar.hidden = true;
    const dictationDot = document.createElement('span');
    dictationDot.className = 'wb-dictation-dot';
    const dictationText = document.createElement('span');
    dictationText.className = 'wb-dictation-text';
    const dictationActions = document.createElement('span');
    dictationActions.style.display = 'inline-flex';
    dictationActions.style.gap = '6px';
    dictationBar.append(dictationDot, dictationText, dictationActions);

    const attachRow = document.createElement('div');
    attachRow.className = 'wb-attach-row';
    attachRow.hidden = true;

    const starterRow = document.createElement('div');
    starterRow.className = 'wb-starter-row';

    const resumeChip = document.createElement('button');
    resumeChip.type = 'button';
    resumeChip.className = 'wb-chip is-resume';
    resumeChip.hidden = true;
    resumeChip.textContent = 'Last answer ↗';
    resumeChip.addEventListener('click', () => setStage('overlay'));

    const barForm = document.createElement('form');
    barForm.className = 'wb-bar-shell';

    const barMark = document.createElement('span');
    barMark.className = 'wb-mark-badge';
    barMark.appendChild(makeBrandLogoEl());

    const barInput = document.createElement('input');
    barInput.type = 'text';
    barInput.className = 'wb-bar-input';
    barInput.placeholder = 'Ask or instruct WebBrain on this page…';
    barInput.autocomplete = 'off';

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.hidden = true;
    fileInput.accept = 'image/*,application/pdf,video/*,text/*,.md,.csv,.json,.xml,.yaml,.yml,.js,.ts,.py,.html,.css,.sql,.sh';

    const attachBtn = document.createElement('button');
    attachBtn.type = 'button';
    attachBtn.className = 'wb-icon-btn';
    attachBtn.title = 'Attach file or image';
    attachBtn.setAttribute('aria-label', 'Attach file or image');
    attachBtn.appendChild(makeIconSvg(15, [
      ['path', { d: 'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48' }],
    ]));

    const micBtn = document.createElement('button');
    micBtn.type = 'button';
    micBtn.className = 'wb-icon-btn';
    micBtn.title = `Voice input (${VOICE_SHORTCUT_HINT})`;
    micBtn.setAttribute('aria-label', `Voice input (${VOICE_SHORTCUT_HINT})`);
    micBtn.setAttribute('aria-pressed', 'false');
    micBtn.appendChild(makeIconSvg(15, [
      ['rect', { x: '9', y: '2', width: '6', height: '12', rx: '3' }],
      ['path', { d: 'M5 10a7 7 0 0 0 14 0' }],
      ['line', { x1: '12', y1: '17', x2: '12', y2: '22' }],
      ['line', { x1: '9', y1: '22', x2: '15', y2: '22' }],
    ]));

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

    const sidepanelBtn = document.createElement('button');
    sidepanelBtn.type = 'button';
    sidepanelBtn.className = 'wb-icon-btn';
    sidepanelBtn.title = 'Open full Side Panel';
    sidepanelBtn.setAttribute('aria-label', 'Open full Side Panel');
    sidepanelBtn.appendChild(makeIconSvg(15, [
      ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '3' }],
      ['line', { x1: '15', y1: '3', x2: '15', y2: '21' }],
    ]));

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'wb-send-btn';
    sendBtn.title = 'Send (Enter)';
    sendBtn.setAttribute('aria-label', 'Send');
    sendBtn.appendChild(makeIconSvg(16, [
      ['line', { x1: '5', y1: '12', x2: '19', y2: '12' }],
      ['polyline', { points: '12 5 19 12 12 19' }],
    ], '2.4'));

    const barCloseBtn = document.createElement('button');
    barCloseBtn.type = 'button';
    barCloseBtn.className = 'wb-icon-btn';
    barCloseBtn.title = 'Close WebBrain bar (Esc)';
    barCloseBtn.setAttribute('aria-label', 'Close WebBrain bar');
    barCloseBtn.appendChild(makeIconSvg(14, [
      ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
      ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
    ]));

    barForm.append(barMark, barInput, attachBtn, micBtn, modePill, themeBtn, sidepanelBtn, sendBtn, barCloseBtn, fileInput);
    dock.append(dictationBar, attachRow, starterRow, barForm);

    // ── State 2: Thinking Capsule (clickable status + Steer / Follow up → Side Panel handoff) ──
    const thinkingStack = document.createElement('div');
    thinkingStack.className = 'wb-thinking-stack';

    const thinkingPill = document.createElement('div');
    thinkingPill.className = 'wb-thinking-pill';
    thinkingPill.setAttribute('role', 'status');
    thinkingPill.setAttribute('aria-live', 'polite');

    const thinkingMainBtn = document.createElement('button');
    thinkingMainBtn.type = 'button';
    thinkingMainBtn.className = 'wb-thinking-main';
    thinkingMainBtn.title = 'Open Side Panel to view live steps, steer, or follow up';
    thinkingMainBtn.setAttribute('aria-label', 'Open Side Panel to view live steps, steer, or follow up');

    const brainCanvas = document.createElement('canvas');
    brainAnim = createBrainCanvasController(brainCanvas);
    const thinkingLabel = document.createElement('span');
    thinkingLabel.className = 'wb-thinking-label';
    thinkingLabel.textContent = 'Thinking…';
    const thinkingStep = document.createElement('span');
    thinkingStep.className = 'wb-thinking-step';
    thinkingStep.textContent = '';
    const thinkingHandoff = document.createElement('span');
    thinkingHandoff.className = 'wb-thinking-handoff';
    thinkingHandoff.textContent = 'Steer / Follow up ↗';

    thinkingMainBtn.append(brainCanvas, thinkingLabel, thinkingStep, thinkingHandoff);

    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'wb-stop-btn';
    stopBtn.textContent = 'Stop · Esc';

    thinkingPill.append(thinkingMainBtn, stopBtn);
    thinkingStack.append(thinkingPill);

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
    overlayMark.appendChild(makeBrandLogoEl());
    const promptTitle = document.createElement('div');
    promptTitle.className = 'wb-prompt-title';
    const headerActions = document.createElement('div');
    headerActions.className = 'wb-header-actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'wb-action-pill';
    copyBtn.textContent = 'Copy';

    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'wb-action-pill';
    shareBtn.textContent = 'Share';
    shareBtn.title = 'Create an unlisted share link for this response';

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

    headerActions.append(copyBtn, shareBtn, newChatBtn, pinBtn, closeBtn);
    header.append(overlayMark, promptTitle, headerActions);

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
      dock, dictationBar, dictationText, dictationActions,
      attachRow, starterRow, resumeChip, barForm, barInput, fileInput, attachBtn, micBtn,
      askBtn, actBtn, themeBtn, sidepanelBtn, barCloseBtn,
      thinkingStack, thinkingPill, thinkingMainBtn, thinkingLabel, thinkingStep, thinkingHandoff, stopBtn,
      scrim, card, promptTitle, copyBtn, shareBtn, newChatBtn, pinBtn, closeBtn,
      bodyEl, followupForm, followupInput, followupSend, hintLeft,
    };
    renderThemeButtonIcon();
    renderSuggestedActionChips(DEFAULT_SUGGESTIONS);

    // ── Interactions ──
    const setMode = (next) => {
      mode = next === 'act' ? 'act' : 'ask';
      askBtn.classList.toggle('is-on', mode === 'ask');
      actBtn.classList.toggle('is-on', mode === 'act');
      followupSend.textContent = mode === 'act' ? 'Act ↵' : 'Ask ↵';
    };
    askBtn.addEventListener('click', () => setMode('ask'));
    actBtn.addEventListener('click', () => setMode('act'));

    attachBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      void addOverlayFiles(fileInput.files);
      fileInput.value = '';
    });
    barInput.addEventListener('paste', (e) => {
      const files = Array.from(e.clipboardData?.files || []);
      if (files.length) {
        e.preventDefault();
        void addOverlayFiles(files);
      }
    });
    barForm.addEventListener('dragover', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) {
        e.preventDefault();
        barForm.classList.add('is-dragover');
      }
    });
    barForm.addEventListener('dragleave', () => barForm.classList.remove('is-dragover'));
    barForm.addEventListener('drop', (e) => {
      barForm.classList.remove('is-dragover');
      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length) {
        e.preventDefault();
        void addOverlayFiles(files);
      }
    });

    micBtn.addEventListener('click', toggleVoiceDictation);

    themeBtn.addEventListener('click', () => {
      themePreference = themePreference === 'auto' ? 'dark' : (themePreference === 'dark' ? 'light' : 'auto');
      applyTheme(true);
    });

    const openSidePanel = () => handOffToSidePanel();
    sidepanelBtn.addEventListener('click', openSidePanel);
    pinBtn.addEventListener('click', openSidePanel);
    thinkingMainBtn.addEventListener('click', openSidePanel);
    barCloseBtn.addEventListener('click', () => setStage('idle'));

    barForm.addEventListener('pointerdown', () => closeOpenChipMenu());

    barForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = barInput.value.trim();
      if (!text && pendingAttachments.length === 0) return;
      void startRun(text, mode, { attachments: pendingAttachments.slice() });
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

    shareBtn.addEventListener('click', () => {
      if (!lastAnswer) return;
      shareViewOpen = !shareViewOpen;
      renderOverlayContent();
    });

    newChatBtn.addEventListener('click', async () => {
      lastQuestion = '';
      lastAnswer = '';
      lastError = '';
      needsPanelHandoffReason = '';
      shareViewOpen = false;
      shareCreated = null;
      barInput.value = '';
      await sendBg({ type: 'WB_OVERLAY_CLEAR' });
      setStage('bar');
    });

    (document.documentElement || document.body)?.appendChild(host);
  }

  function renderShareSheet() {
    if (!ui) return;
    const sheet = document.createElement('div');
    sheet.className = 'wb-share-sheet';

    const top = document.createElement('div');
    top.className = 'wb-share-top';
    const title = document.createElement('h3');
    title.className = 'wb-share-title';
    title.textContent = shareCreated ? 'Share link ready' : 'Share this response';
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'wb-action-pill';
    backBtn.textContent = '← Back to answer';
    backBtn.addEventListener('click', () => {
      shareViewOpen = false;
      renderOverlayContent();
    });
    top.append(title, backBtn);
    sheet.appendChild(top);

    if (shareCreated?.url) {
      const shareUrl = String(shareCreated.url);
      const readyNote = document.createElement('p');
      readyNote.className = 'wb-share-note';
      readyNote.textContent = 'Anyone with this unlisted link can view the shared content.';

      const linkRow = document.createElement('div');
      linkRow.className = 'wb-share-link-row';
      const urlInput = document.createElement('input');
      urlInput.type = 'text';
      urlInput.readOnly = true;
      urlInput.className = 'wb-share-url-input';
      urlInput.value = shareUrl;
      urlInput.setAttribute('aria-label', 'Share link');
      urlInput.addEventListener('focus', () => urlInput.select());

      const copyLinkBtn = document.createElement('button');
      copyLinkBtn.type = 'button';
      copyLinkBtn.className = 'wb-share-primary';
      copyLinkBtn.textContent = 'Copy link';
      copyLinkBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(shareUrl).then(() => {
          copyLinkBtn.textContent = 'Copied ✓';
          setTimeout(() => { copyLinkBtn.textContent = 'Copy link'; }, 1500);
        }).catch(() => {});
      });
      linkRow.append(urlInput, copyLinkBtn);

      const destWrap = document.createElement('div');
      destWrap.className = 'wb-share-dests';
      for (const dest of SHARE_DESTINATIONS) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wb-share-dest-btn';
        b.textContent = dest.label;
        b.addEventListener('click', () => {
          const targetUrl = dest.buildUrl(shareUrl);
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        });
        destWrap.appendChild(b);
      }

      const footerRow = document.createElement('div');
      footerRow.className = 'wb-share-footer-row';
      const statusSpan = document.createElement('span');
      statusSpan.className = 'wb-share-note';
      statusSpan.textContent = 'Destinations only paste the share link.';
      footerRow.appendChild(statusSpan);

      if (shareCreated.id && shareCreated.delete_token) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'wb-share-danger';
        delBtn.textContent = 'Delete link';
        delBtn.addEventListener('click', async () => {
          delBtn.disabled = true;
          delBtn.textContent = 'Deleting…';
          const delRes = await sendBg({
            type: 'WB_OVERLAY_DELETE_SHARE',
            id: shareCreated.id,
            deleteToken: shareCreated.delete_token,
          });
          if (delRes?.ok) {
            shareCreated = null;
            renderOverlayContent();
          } else {
            delBtn.disabled = false;
            delBtn.textContent = 'Delete link';
          }
        });
        footerRow.appendChild(delBtn);
      }

      sheet.append(readyNote, linkRow, destWrap, footerRow);
      ui.bodyEl.appendChild(sheet);
      return;
    }

    const opts = document.createElement('div');
    opts.className = 'wb-share-options';
    let includePrompt = false;
    let includePage = false;
    let includeScreenshot = false;

    const makeOpt = (label, subText, onChange, disabled = false) => {
      const row = document.createElement('label');
      row.className = 'wb-share-opt';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = false;
      cb.disabled = disabled;
      cb.addEventListener('change', () => onChange(cb.checked));
      const textWrap = document.createElement('span');
      textWrap.className = 'wb-share-opt-text';
      const strong = document.createElement('strong');
      strong.textContent = label;
      const small = document.createElement('small');
      small.textContent = subText;
      textWrap.append(strong, small);
      row.append(cb, textWrap);
      return row;
    };

    opts.append(
      makeOpt(
        'Include original question',
        lastQuestion ? lastQuestion.slice(0, 96) : 'Unavailable',
        (v) => { includePrompt = v; },
        !lastQuestion,
      ),
      makeOpt(
        'Include source page URL',
        `${document.title ? `${document.title.slice(0, 48)} · ` : ''}${currentHostLabel()}`,
        (v) => { includePage = v; },
      ),
      makeOpt(
        'Include page screenshot',
        'Captures the webpage underneath without this overlay',
        (v) => { includeScreenshot = v; },
      ),
    );

    const note = document.createElement('p');
    note.className = 'wb-share-note';
    note.textContent = 'Creates an unlisted share link on webbrain.one. Only the checked items above are included.';

    const errEl = document.createElement('p');
    errEl.className = 'wb-share-error';
    errEl.hidden = true;

    const createBtn = document.createElement('button');
    createBtn.type = 'button';
    createBtn.className = 'wb-share-primary';
    createBtn.textContent = 'Create share link';
    createBtn.addEventListener('click', async () => {
      createBtn.disabled = true;
      createBtn.textContent = 'Creating link…';
      errEl.hidden = true;
      const res = await sendBg({
        type: 'WB_OVERLAY_CREATE_SHARE',
        responseText: lastAnswer,
        prompt: lastQuestion,
        mode: lastMode,
        sourceUrl: location.href,
        sourceTitle: document.title || '',
        includePrompt,
        includePage,
        includeScreenshot,
      });
      if (res?.ok && res.url) {
        shareCreated = {
          id: res.id || '',
          url: res.url,
          delete_token: res.delete_token || '',
        };
        renderOverlayContent();
        return;
      }
      createBtn.disabled = false;
      createBtn.textContent = 'Create share link';
      errEl.textContent = res?.error || 'Could not create share link.';
      errEl.hidden = false;
    });

    sheet.append(opts, note, errEl, createBtn);
    ui.bodyEl.appendChild(sheet);
  }

  function renderOverlayContent() {
    if (!ui) return;
    ui.promptTitle.textContent = lastQuestion || 'WebBrain';
    ui.shareBtn.hidden = !lastAnswer;
    ui.shareBtn.classList.toggle('is-active', shareViewOpen);
    ui.bodyEl.textContent = '';

    if (shareViewOpen && lastAnswer) {
      renderShareSheet();
      return;
    }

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
      rootEl.setAttribute('data-thinking-edge', 'bottom');
    }

    if (next !== 'bar') {
      stopVoiceDictation();
      closeOpenChipMenu();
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
    ui.resumeChip.hidden = !lastAnswer || next !== 'bar';
    if (next !== 'overlay') {
      shareViewOpen = false;
    }

    // Force layout before setting stage so enter transitions animate smoothly.
    void rootEl.offsetHeight;
    rootEl.setAttribute('data-stage', next);

    if (next === 'bar') {
      brainAnim?.stop();
      renderAttachmentChips();
      void refreshSuggestedActions();
      focusNoScroll(ui.barInput);
      requestAnimationFrame(() => {
        if (stage === 'bar') focusNoScroll(ui.barInput);
      });
    } else if (next === 'thinking') {
      ui.thinkingHandoff.textContent = 'Steer / Follow up ↗';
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

    if (res?.handedOff) {
      setStage('idle');
      return;
    }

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

  async function startRun(text, runMode, options = {}) {
    ensureSurface();
    stopVoiceDictation();
    hiddenForToolUse = false;
    const attachments = Array.isArray(options.attachments) ? options.attachments : [];
    const requestId = `ov-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const displayQuestion = typeof options.displayQuestion === 'string' && options.displayQuestion.trim()
      ? options.displayQuestion.trim()
      : (text || attachments.map((a) => a?.name).filter(Boolean).join(', ') || 'Attached file');
    activeRequestId = requestId;
    lastQuestion = displayQuestion;
    lastMode = runMode === 'act' ? 'act' : 'ask';
    lastError = '';
    needsPanelHandoffReason = '';
    shareViewOpen = false;
    shareCreated = null;
    streamedBuffer = '';
    stepCount = 0;

    pendingAttachments = [];
    renderAttachmentChips();
    ui.barInput.value = '';
    ui.thinkingLabel.textContent = lastMode === 'act' ? 'Inspecting page…' : 'Reading page…';
    ui.thinkingStep.textContent = '';
    rootEl.setAttribute('data-thinking-edge', 'bottom');
    setStage('thinking');

    const res = await sendBg({
      type: 'WB_OVERLAY_RUN',
      requestId,
      text,
      displayQuestion,
      mode: lastMode,
      ...(attachments.length ? { attachments } : {}),
      ...(options.recommendedAction ? { recommendedAction: options.recommendedAction } : {}),
    });

    finishRun(requestId, res);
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
        ui.thinkingLabel.textContent = formatToolLabel(data.name);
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

  function isVoiceShortcutChord(e) {
    return e.code === 'Space' && e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey;
  }

  function triggerOverlayVoiceInput() {
    if (!inPageOverlayEnabledPref || !voiceInputEnabledPref) return false;
    if (stage === 'thinking') return false;
    hiddenForToolUse = false;
    if (stage !== 'bar') setStage('bar');
    void toggleVoiceDictation();
    return true;
  }

  // Unified Ctrl+Shift+Space voice shortcut (works on every normal webpage;
  // supports both tap-to-toggle and Companion-style hold >= 350ms push-to-talk)
  // AND Shadow DOM key containment so host-page shortcuts never hijack typing.
  for (const evtType of ['keydown', 'keyup', 'keypress']) {
    window.addEventListener(evtType, (e) => {
      if (evtType === 'keydown' && isVoiceShortcutChord(e)) {
        if (!inPageOverlayEnabledPref || !voiceInputEnabledPref || stage === 'thinking') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.repeat) return;
        if (isListening || offscreenDictationState !== 'idle') {
          voiceShortcutHeld = false;
          void toggleVoiceDictation();
          return;
        }
        voiceShortcutHeld = true;
        voiceShortcutDownAt = Date.now();
        triggerOverlayVoiceInput();
        return;
      }

      if (evtType === 'keyup' && voiceShortcutHeld) {
        if (e.code === 'Space' || e.key === 'Control' || e.key === 'Shift') {
          voiceShortcutHeld = false;
          const heldMs = Date.now() - voiceShortcutDownAt;
          if (heldMs >= VOICE_PUSH_TO_TALK_HOLD_MS) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (isListening) {
              stopBrowserSpeech();
              hideDictationBar();
            } else if (offscreenDictationState === 'recording') {
              void toggleVoiceDictation();
            } else if (offscreenDictationState === 'starting' && heldMs >= 700) {
              stopVoiceDictation({ cancelRemote: true });
            }
            return;
          }
        }
      }

      if (stage === 'idle' || !host) return;
      const inSurface = e.composedPath?.().includes(host);
      if (evtType === 'keydown' && e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        voiceShortcutHeld = false;
        if (stage === 'bar' && (offscreenDictationState !== 'idle' || isListening)) {
          stopVoiceDictation({ cancelRemote: true });
        } else if (stage === 'bar' && openChipMenu) {
          closeOpenChipMenu();
        } else if (stage === 'thinking') {
          abortActiveRun();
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

  window.addEventListener('blur', () => { voiceShortcutHeld = false; });
  window.addEventListener('pagehide', () => {
    voiceShortcutHeld = false;
    stopVoiceDictation({ cancelRemote: true });
  });

  // Clicking outside an open suggestion dropdown closes ONLY the dropdown (never the bar).
  document.addEventListener('pointerdown', (e) => {
    if (!openChipMenu) return;
    const path = e.composedPath ? e.composedPath() : [];
    if (path.includes(openChipMenu) || (openChipTrigger && path.includes(openChipTrigger))) return;
    closeOpenChipMenu();
  }, true);

  // Listen to background messages (toolbar toggle, live agent updates, screenshot hiding).
  api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'WB_OVERLAY_DISMISS') {
      activeRequestId = null;
      setStage('idle');
      sendResponse?.({ ok: true });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_TOGGLE') {
      hiddenForToolUse = false;
      if (stage === 'idle') setStage('bar');
      else if (stage === 'bar' || stage === 'overlay') setStage('idle');
      else if (stage === 'thinking') {
        handOffToSidePanel();
      }
      sendResponse?.({ ok: true, stage });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_VOICE_TRIGGER') {
      const ok = triggerOverlayVoiceInput();
      sendResponse?.({ ok, stage });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_DICTATION_EVENT') {
      handleDictationEvent(msg);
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
    formatToolLabel,
    getStage: () => stage,
    getResolvedTheme: () => resolvedTheme,
    getThinkingLabel: () => ui?.thinkingLabel?.textContent || '',
    getSuggestedLabels: () => Array.from(ui?.starterRow?.querySelectorAll('.wb-chip:not(.is-resume), .wb-chip-split-main') || [])
      .map((el) => el.textContent.replace(/▾$/, '').trim()),
    openChipDropdown: (index) => {
      const triggers = ui?.starterRow?.querySelectorAll('[aria-haspopup="menu"]') || [];
      triggers[index]?.click();
    },
    getOpenDropdownItems: () => openChipMenu
      ? Array.from(openChipMenu.querySelectorAll('.wb-chip-menu-item')).map((el) => el.textContent)
      : [],
    clickOpenDropdownItem: (index) => {
      openChipMenu?.querySelectorAll('.wb-chip-menu-item')?.[index]?.click();
    },
    hasAttachAndMic: () => Boolean(ui?.attachBtn && ui?.micBtn && ui?.fileInput),
    clickMic: () => ui?.micBtn?.click(),
    getDictationText: () => ui?.dictationText?.textContent || '',
    getBarInputValue: () => ui?.barInput?.value || '',
    getThemeButtonHasText: () => Boolean(ui?.themeBtn?.textContent?.trim()),
    clickThinkingStatus: () => ui?.thinkingMainBtn?.click(),
    clickShare: () => ui?.shareBtn?.click(),
    isShareViewOpen: () => shareViewOpen,
  };
})();
