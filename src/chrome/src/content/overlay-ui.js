/**
 * WebBrain In-Page Overlay UI (content script, Chrome MV3 & Firefox MV2)
 *
 * Replaces the default side-panel open on normal webpages with a 3-stage
 * floating interface inside a closed Shadow DOM:
 *   1. Bottom Floating Command Bar  — prompt and send controls beside a separate utility group
 *   2. Retracted Thinking Capsule   — bar dissolves so the page stays unobstructed;
 *                                     neural-circuit brain mark + live step + Stop
 *   3. Conversation Dialog         — message bubbles with safe Markdown, follow-up
 *                                     input, and Side Panel handoff
 *
 * Adapts to light and dark pages by sampling the host webpage's background
 * luminance and observing live theme changes.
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
  const runtimeId = api.runtime.id;
  function contextExpired() {
    try { return !!runtimeId && api.runtime.id !== runtimeId; }
    catch { return true; }
  }

  let host = null;
  let shadow = null;
  let rootEl = null;
  let inPageOverlayEnabledPref = true;
  let inPageOverlayBlur = 'medium';
  let voiceInputEnabledPref = true;
  let voiceShortcutHeld = false;
  let voiceShortcutDownAt = 0;

  try {
    const syncOverlayPrefs = (stored) => {
      if (!stored || typeof stored !== 'object') return;
      if (Object.prototype.hasOwnProperty.call(stored, 'inPageOverlayEnabled')) {
        inPageOverlayEnabledPref = stored.inPageOverlayEnabled !== false;
      }
      if (Object.prototype.hasOwnProperty.call(stored, 'inPageOverlayBlur')) {
        const level = stored.inPageOverlayBlur;
        inPageOverlayBlur = level === 'off' || level === 'light' ? level : 'medium';
        rootEl?.setAttribute('data-bar-blur', inPageOverlayBlur);
      }
      if (Object.prototype.hasOwnProperty.call(stored, 'voiceInputEnabled')) {
        voiceInputEnabledPref = stored.voiceInputEnabled !== false;
      }
    };
    const prefs = ['inPageOverlayEnabled', 'inPageOverlayBlur', 'voiceInputEnabled'];
    const maybePromise = globalThis.browser
      ? api.storage?.local?.get?.(prefs)
      : api.storage?.local?.get?.(prefs, syncOverlayPrefs);
    if (maybePromise && typeof maybePromise.then === 'function') {
      maybePromise.then(syncOverlayPrefs).catch(() => {});
    }
    api.storage?.onChanged?.addListener?.((changes, areaName) => {
      if (areaName && areaName !== 'local') return;
      for (const key of prefs) {
        if (changes[key]) syncOverlayPrefs({ [key]: changes[key].newValue });
      }
      // Changes made in another tab or the full Settings page should also
      // update an open composer. Do not touch its draft.
      if (ui && !changingSettings && (stage === 'bar' || stage === 'overlay')
          && ['activeProvider', 'providers', 'themeMode', 'inPageOverlayBlur', 'verboseMode', 'profileEnabled',
            'askBeforeConsequentialActions'].some(key => changes[key])) void loadQuickSettings();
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

  let stage = 'idle'; // 'idle' | 'bar' | 'thinking' | 'overlay'
  let themePreference = 'auto'; // 'auto' | 'dark' | 'light'
  let resolvedTheme = 'dark';
  let mode = 'auto'; // 'auto' | 'ask' | 'act'
  let activeRequestId = null;
  let inlineOverlayRun = false;
  let overlayTurns = []; // [{ requestId, question, answer, error?, streaming?, statusLabel? }]
  let lastQuestion = '';
  let lastAnswer = '';
  let lastMode = 'auto';
  let lastError = '';
  let recoveryBusy = false;
  let replacingStream = false;
  const prompts = new Map();
  let pendingCommand = null;
  let promptClock = null;
  let shareViewOpen = false;
  let shareCreated = null;
  let pendingAttachments = [];
  let attachmentReads = null;
  let submitAfterRead = null;
  let suggestedActions = [];
  let suggestedActionsUrl = '';
  let suggestionsReqSeq = 0;
  let openChipMenu = null;
  let openChipTrigger = null;
  let slashMenuMatches = [];
  let slashMenuIndex = 0;
  let slashMenuInput = null;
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
  let liveTurnAnswerEl = null;
  let liveTurnStatusEl = null;

  // Interactive page-acting tools that need an unobstructed viewport when Auto escalates to Act.
  const ACT_RETRACT_TOOLS = new Set([
    'navigate', 'click', 'click_ax', 'iframe_click', 'hover', 'drag_drop',
    'type_text', 'type_ax', 'iframe_type', 'set_field', 'set_checked',
    'press_keys', 'scroll', 'screenshot', 'take_screenshot',
    'full_page_screenshot', 'auto_screenshot', 'open_tab', 'switch_tab',
    'close_tab', 'upload_file', 'execute_js', 'run_script',
  ]);

  const MODE_OPTIONS = [
    ['auto', 'Auto', 'Smart'],
    ['ask', 'Ask', 'Read-only'],
    ['act', 'Act', 'Browser'],
  ];
  const COMPACT_BAR = '(max-width: 740px)';
  const NARROW_BAR = '(max-width: 400px)';

  function normalizeOverlayMode(value, fallback = 'auto') {
    const v = String(value || '').toLowerCase();
    return MODE_OPTIONS.some(([key]) => key === v) ? v : fallback;
  }

  // A command never becomes a model prompt by accident. Only mode commands
  // and the explicit run paths below start the agent.
  const OVERLAY_SLASH_COMMANDS = [
    ['/ask', 'Ask a read-only question', '[prompt]'],
    ['/act', 'Interact with this page', '[prompt]'],
    ['/dev', 'DevTools & debugging', '[prompt]'],
    ['/plan', 'Plan step by step', '[prompt]'],
    ['/reset', 'Clear this conversation'],
    ['/help', 'Show all commands'],
    ['/model', 'Choose a model'],
    ['/settings', 'Open quick settings'],
    ['/prompts', 'Insert a saved prompt', '[search]'],
    ['/schedule', 'Schedule a task on this tab', '[prompt] | --list'],
    ['/watch', 'Monitor this page', '[--keep] [--secs <30-120>] [--long | --short] <condition and action> [/beep]'],
    ['/workflow', 'List, save or run workflows', '[--save <name> | --run <id> | --delete <id> | --export <id> | --import --file]'],
    ['/teach', 'Record a browser skill', '[--start <name> | --end]'],
    ['/screenshot', 'Attach a screenshot', '[--full-page]'],
    ['/record', 'Record a tab or screen', '[--stop | --full-screen] [--hide-recording-indicator] [--transcribe]'],
    ['/export', 'Download chat as Markdown', '[--traces [--full] | --config]'],
    ['/import', 'Import settings', '[--replace] <json> | --file [--replace]'],
    ['/memory', 'View or update saved memory', '[--add <text> | --forget <id>]'],
    ['/scratchpad', 'Read or edit the scratchpad', '[--append <text> | --clear]'],
    ['/btw', 'Open a side question', '[prompt]'],
    ['/print', 'Print or save this page as PDF'],
    ['/verbose', 'Toggle verbose details'],
    ['/vision', 'Toggle vision screenshots'],
    ['/profile', 'Toggle saved profile info'],
    ['/progress', 'Show task progress'],
    ['/compact', 'Compact conversation context', '[prompt]'],
    ['/foreground', 'Keep the tab in front', '[prompt]'],
    ['/allow-api', 'Manage API changes for this conversation', '[prompt]'],
    ['/dangerously-skip-permissions', 'Review permission settings', '[prompt]'],
  ].filter(([value]) => value !== '/record' || !api.runtime.getBrowserInfo)
    .map(([value, desc, args = '']) => ({
      value, desc, args, acceptsPayload: !!args,
      runOnClick: !['/ask', '/act', '/plan', '/dev', '/watch', '/foreground', '/import'].includes(value),
    }));

  function parseOverlaySlashCommand(rawText, hasAttachments = false) {
    const text = String(rawText || '').trim();
    if (!text.startsWith('/')) return null;
    const match = /^(\/[a-z][a-z0-9-]*)(?:\s+([\s\S]*))?$/i.exec(text);
    const cmd = match?.[1].toLowerCase();
    const command = OVERLAY_SLASH_COMMANDS.find(item => item.value === cmd);
    if (!command) return { error: 'Unknown command. Type /help to see the available commands.' };
    const payload = (match[2] || '').trim();
    if (/^--help$/i.test(payload)) return { kind: 'help', command };
    if (command.research) {
      if (hasAttachments) return { error: 'Remove attachments before running a research command.' };
      if (!payload && command.requiresInput) return { kind: 'help', command };
      const flag = payload.match(/^--\S*/)?.[0].toLowerCase();
      const option = command.options.find(item => item.value === flag);
      const input = payload.slice(flag?.length || 0).trim();
      const value = input.replace(/^--(?:\s+|$)/, '');
      if (option) {
        if (/^--\S/.test(input) || (!option.label && input) || (option.label && !option.optional && !value)) {
          return { error: 'Usage: ' + cmd + ' ' + option.value + (option.label ? ' ' + option.label : '') };
        }
      } else if (payload && (!command.requiresInput || (flag && (flag !== '--' || !input)))) {
        return { error: 'Usage: ' + cmd + ' ' + command.args };
      }
      return { kind: 'research' };
    }
    const invalid = { error: 'Usage: ' + [cmd, command.args].filter(Boolean).join(' ') };
    const option = /^--\S+/.exec(payload)?.[0].toLowerCase();
    if ((!command.args && payload) || (option && !(command.args?.match(/--[a-z-]+/g) || []).includes(option)
        && !(cmd === '/screenshot' && option === '--full-screen'))) return invalid;
    if (cmd === '/reset') return { kind: 'reset' };
    if (['/ask', '/act', '/plan', '/dev', '/foreground'].includes(cmd)) {
      if (!payload && !hasAttachments && (cmd === '/dev' || cmd === '/foreground')) return { kind: 'draft', cmd };
      const prompt = payload.replace(/^--(?:\s+|$)/, '');
      return {
        kind: 'local_mode', cmd,
        mode: cmd === '/foreground' ? mode : cmd === '/plan' ? 'ask' : cmd.slice(1),
        payload: prompt,
        runText: cmd === '/plan' && prompt ? 'Plan the following step by step: ' + prompt : prompt,
        displayQuestion: text,
      };
    }
    if (cmd === '/help') return { kind: 'help' };
    if (cmd === '/workflow' && /^--run(?:\s|$)/i.test(payload)) {
      const id = payload.slice(5).trim();
      return id && !/\s/.test(id) && !hasAttachments ? { kind: 'workflow', id } : invalid;
    }
    if (cmd === '/model' || cmd === '/settings') return { kind: 'options', view: cmd.slice(1) };
    if (cmd === '/allow-api' || cmd === '/record') return { kind: 'action', cmd };
    if (cmd === '/import' || cmd === '/dangerously-skip-permissions' || (cmd === '/export' && payload)
        || (cmd === '/workflow' && /^--(?:export|import)(?:\s|$)/i.test(payload))) {
      return { kind: 'review', cmd };
    }
    if (cmd === '/schedule' && !/^--list$/i.test(payload)) {
      if (/^--\S/.test(payload)) return invalid;
      return { kind: 'schedule', payload: payload.replace(/^--\s+/, '') };
    }
    return { kind: 'command', cmd, payload };
  }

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

  function makeSendIcon() {
    return makeIconSvg(16, [
      ['line', { x1: '5', y1: '12', x2: '19', y2: '12' }],
      ['polyline', { points: '12 5 19 12 12 19' }],
    ], '2.4');
  }

  function makeSidePanelIcon() {
    return makeIconSvg(15, [
      ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '3' }],
      ['line', { x1: '15', y1: '3', x2: '15', y2: '21' }],
    ]);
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
    ui.themeBtn.dataset.label = `Theme: ${label}`;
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
  function appendWebLink(parent, label, href) {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    parent.appendChild(link);
  }

  function appendInlineNodes(parent, text) {
    // A link on a line of its own is common in summaries and draft posts.
    if (/^https?:\/\/[^\s<>"\x60]+$/i.test(text) && URL.canParse?.(text)) {
      appendWebLink(parent, text, text);
      return;
    }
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
        appendWebLink(parent, match[2], match[3]);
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
      const heading = /^\s*(#{1,4})\s+(.*)$/.exec(line);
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
      // Consume at least one line even if the block lookahead and parser disagree.
      const pLines = [lines[i++]];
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
        if (globalThis.browser) {
          api.runtime.sendMessage(payload).then(
            response => resolve(response || { ok: false, error: 'No response from WebBrain.' }),
            error => resolve({ ok: false, error: error?.message || String(error) }),
          );
          return;
        }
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
      /* Quirks-mode pages give forms a bottom margin inside the shadow root. */
      form { margin: 0; }
      [hidden] { display: none !important; }

      @property --wb-prism-angle {
        syntax: '<angle>';
        inherits: false;
        initial-value: 28deg;
      }
      @keyframes wb-prism-sweep {
        0% { --wb-prism-angle: -55deg; }
        100% { --wb-prism-angle: 28deg; }
      }
      @keyframes wb-prism-spin {
        0% { --wb-prism-angle: 0deg; }
        100% { --wb-prism-angle: 360deg; }
      }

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
        --wb-prism-gradient: conic-gradient(
          from var(--wb-prism-angle, 28deg) at 50% 50%,
          rgba(244, 114, 182, 0.88) 0deg,
          rgba(124, 116, 255, 0.92) 55deg,
          rgba(56, 189, 248, 0.78) 110deg,
          rgba(255, 255, 255, 0.56) 170deg,
          rgba(148, 163, 184, 0.18) 230deg,
          rgba(167, 139, 250, 0.72) 305deg,
          rgba(244, 114, 182, 0.88) 360deg
        );
        --wb-prism-glow:
          0 24px 60px -10px rgba(2, 6, 23, 0.68),
          0 0 34px -6px rgba(108, 99, 255, 0.36),
          0 0 20px -6px rgba(244, 114, 182, 0.26);
        --wb-prism-glow-focus:
          0 26px 66px -10px rgba(2, 6, 23, 0.74),
          0 0 42px -4px rgba(108, 99, 255, 0.46),
          0 0 26px -4px rgba(244, 114, 182, 0.32);
        --wb-bar-inset:
          inset 0 1px 0 rgba(255, 255, 255, 0.22),
          inset 0 -1px 0 rgba(108, 99, 255, 0.16);
        --wb-chip-shadow: 0 8px 22px -6px rgba(2, 6, 23, 0.48);
        --wb-shadow-bar:
          0 22px 60px -12px rgba(4, 6, 18, 0.68),
          0 8px 24px -6px rgba(4, 6, 18, 0.45),
          inset 0 1px 0 rgba(173, 168, 255, 0.28);
        --wb-shadow-overlay:
          0 34px 90px -16px rgba(3, 4, 14, 0.78),
          0 12px 32px -8px rgba(3, 4, 14, 0.52),
          inset 0 1px 0 rgba(255, 255, 255, 0.16);
        --wb-scrim: rgba(4, 6, 18, 0.56);
        color-scheme: dark;
      }

      .wb-root[data-wb-theme="light"] {
        --wb-surface: rgba(255, 253, 249, 0.94);
        --wb-overlay-surface: rgba(255, 253, 249, 0.96);
        --wb-surface-solid: #fffdf9;
        --wb-surface-elevated: rgba(247, 242, 234, 0.98);
        --wb-surface-subtle: rgba(31, 25, 22, 0.045);
        --wb-surface-hover: rgba(31, 25, 22, 0.085);
        --wb-ink: #2c1810;
        --wb-ink-dim: #665441;
        --wb-ink-muted: #92806b;
        --wb-border: rgba(31, 25, 22, 0.13);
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
        --wb-prism-gradient: conic-gradient(
          from var(--wb-prism-angle, 28deg) at 50% 50%,
          rgba(244, 114, 182, 0.85) 0deg,
          rgba(108, 99, 255, 0.88) 55deg,
          rgba(56, 189, 248, 0.74) 110deg,
          rgba(255, 255, 255, 0.96) 170deg,
          rgba(148, 163, 184, 0.26) 230deg,
          rgba(167, 139, 250, 0.65) 305deg,
          rgba(244, 114, 182, 0.85) 360deg
        );
        --wb-prism-glow:
          0 20px 52px -12px rgba(15, 23, 42, 0.22),
          0 0 28px -6px rgba(108, 99, 255, 0.26),
          0 0 18px -6px rgba(244, 114, 182, 0.22);
        --wb-prism-glow-focus:
          0 22px 58px -12px rgba(15, 23, 42, 0.24),
          0 0 36px -4px rgba(108, 99, 255, 0.34),
          0 0 22px -4px rgba(244, 114, 182, 0.28);
        --wb-bar-inset:
          inset 0 1px 0 rgba(255, 255, 255, 0.96),
          inset 0 -1px 0 rgba(108, 99, 255, 0.10);
        --wb-chip-shadow: 0 6px 18px -6px rgba(15, 23, 42, 0.18);
        --wb-shadow-bar:
          0 20px 54px -12px rgba(15, 23, 42, 0.18),
          0 6px 20px -4px rgba(15, 23, 42, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.95);
        --wb-shadow-overlay:
          0 32px 84px -16px rgba(15, 23, 42, 0.28),
          0 12px 30px -8px rgba(15, 23, 42, 0.14),
          inset 0 1px 0 rgba(255, 255, 255, 0.96);
        --wb-scrim: rgba(15, 23, 42, 0.24);
        color-scheme: light;
      }

      /* ── State 1: Floating Prismatic Liquid Glass Command Bar ── */
      /* Two feathered layers soften the page progressively without filtering the controls. */
      .wb-root[data-bar-blur="medium"] {
        --wb-blur-soft: 3px;
        --wb-blur-base: 14px;
        --wb-blur-shade: rgba(12, 16, 32, 0.30);
      }
      .wb-root[data-bar-blur="light"] {
        --wb-blur-soft: 1.5px;
        --wb-blur-base: 5px;
        --wb-blur-shade: rgba(12, 16, 32, 0.14);
      }
      .wb-root::before, .wb-root::after {
        content: "";
        position: absolute;
        inset: auto 0 0;
        height: min(236px, 75%);
        z-index: -1;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.22s ease;
      }
      .wb-root[data-bar-blur="off"]::before,
      .wb-root[data-bar-blur="off"]::after { content: none; }
      .wb-root[data-stage="bar"]::before,
      .wb-root[data-stage="bar"]::after { opacity: 1; }
      .wb-root::before {
        background: linear-gradient(to top, var(--wb-blur-shade), transparent);
        backdrop-filter: blur(var(--wb-blur-soft));
        mask-image: linear-gradient(transparent, black min(120px, 52%));
      }
      .wb-root::after {
        backdrop-filter: blur(var(--wb-blur-base));
        mask-image: linear-gradient(transparent 28%, black 84%);
      }
      @media (max-width: 740px) {
        .wb-root::before, .wb-root::after { height: min(320px, 85%); }
      }
      @media (max-width: 490px) {
        .wb-root::before, .wb-root::after { height: min(390px, 90%); }
      }
      .wb-command-dock {
        --wb-control-radius: 10px;
        --wb-utilities-width: 126px;
        position: absolute;
        left: 50%;
        bottom: 24px;
        transform: translate3d(-50%, 16px, 0) scale(0.985);
        width: min(980px, calc(100% - 28px));
        opacity: 0;
        pointer-events: none;
        backface-visibility: hidden;
        transition:
          transform 0.3s var(--wb-ease),
          opacity 0.22s ease;
      }
      .wb-root[data-stage="bar"] .wb-command-dock {
        opacity: 1;
        pointer-events: auto;
        transform: translate3d(-50%, 0, 0) scale(1);
      }
      .wb-root[data-stage="thinking"] .wb-command-dock {
        opacity: 0;
        pointer-events: none;
        transform: translate3d(-50%, 14px, 0) scale(0.985);
        transition:
          transform 0.2s var(--wb-ease-exit),
          opacity 0.16s var(--wb-ease-exit);
      }

      .wb-starter-row {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        flex-wrap: wrap;
        transform: translate3d(0, 8px, 0);
        opacity: 0;
        transition:
          transform 0.3s var(--wb-ease) 0.04s,
          opacity 0.22s ease 0.04s;
      }
      .wb-root[data-stage="bar"] .wb-starter-row {
        transform: translate3d(0, 0, 0);
        opacity: 1;
      }
      .wb-root[data-stage="thinking"] .wb-starter-row {
        transform: translate3d(0, 6px, 0);
        opacity: 0;
        transition: transform 0.16s var(--wb-ease-exit), opacity 0.14s var(--wb-ease-exit);
      }
      .wb-chip,
      .wb-chip-split {
        min-height: 30px;
        border-radius: var(--wb-control-radius);
        border: 1px solid var(--wb-border);
        background: var(--wb-surface);
        backdrop-filter: blur(22px) saturate(1.5);
        -webkit-backdrop-filter: blur(22px) saturate(1.5);
        box-shadow: var(--wb-chip-shadow), var(--wb-bar-inset);
        transition: border-color 0.15s ease, color 0.15s ease, transform 0.15s ease, background 0.15s ease;
      }
      .wb-chip:hover,
      .wb-chip-split:hover {
        color: var(--wb-ink);
        border-color: var(--wb-border-strong);
        background: var(--wb-surface-elevated);
        transform: translateY(-1px);
      }
      .wb-chip,
      .wb-chip-split-main,
      .wb-chip-split-caret {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--wb-ink-dim);
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 500;
        line-height: 16px;
        cursor: pointer;
      }
      .wb-chip {
        padding: 6px 11px;
      }
      .wb-chip-dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--wb-accent-bright);
      }
      .wb-chip.is-resume {
        margin-inline-start: auto;
        min-width: var(--wb-utilities-width);
        justify-content: center;
        gap: 9px;
        color: var(--wb-ink);
      }
      .wb-chip.is-resume svg { color: var(--wb-accent-bright); }
      .wb-chip-split { display: inline-flex; }
      .wb-chip-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .wb-chip-split-main,
      .wb-chip-split-caret {
        border: none;
        background: transparent;
        transition: color 0.15s ease, background 0.15s ease;
      }
      .wb-chip-split-main {
        padding: 6px 9px 6px 11px;
        border-radius: var(--wb-control-radius) 0 0 var(--wb-control-radius);
      }
      .wb-chip-split-caret {
        padding: 6px 9px 6px 7px;
        border-left: 1px solid var(--wb-border);
        border-radius: 0 var(--wb-control-radius) var(--wb-control-radius) 0;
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

      .wb-slash-menu {
        position: absolute;
        left: 10px;
        bottom: calc(100% + 8px);
        width: min(360px, calc(100% - 20px));
        max-height: 232px;
        overflow-y: auto;
        overscroll-behavior: contain;
        scroll-padding-block: 4px;
        padding: 5px;
        border-radius: 14px;
        border: 1px solid var(--wb-border-strong);
        background: var(--wb-overlay-surface);
        backdrop-filter: blur(24px) saturate(1.55);
        -webkit-backdrop-filter: blur(24px) saturate(1.55);
        box-shadow: var(--wb-shadow-bar);
        display: flex;
        flex-direction: column;
        gap: 2px;
        z-index: 9;
      }
      .wb-followup-row .wb-slash-menu {
        left: 0;
        width: min(360px, 100%);
        max-height: 204px;
      }
      .wb-slash-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        padding: 7px 10px;
        border: none;
        border-radius: 9px;
        background: transparent;
        color: var(--wb-ink);
        font: 500 12.5px/1.25 inherit;
        text-align: left;
        cursor: pointer;
        transition: background 0.12s ease;
      }
      .wb-slash-item:hover,
      .wb-slash-item.is-selected {
        background: var(--wb-accent-soft);
      }
      .wb-slash-item-cmd {
        font-family: var(--font-mono);
        font-size: 12px;
        font-weight: 650;
        color: var(--wb-ink);
        flex-shrink: 0;
      }
      .wb-slash-item.is-selected .wb-slash-item-cmd {
        color: var(--wb-accent-bright);
      }
      .wb-slash-item-meta {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        justify-content: flex-end;
      }
      .wb-slash-item-desc {
        font-size: 11.5px;
        color: var(--wb-ink-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .wb-slash-item-badge {
        font-size: 10px;
        font-weight: 600;
        color: var(--wb-ink-muted);
        opacity: 0.78;
        flex-shrink: 0;
      }

      .wb-bar-row {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .wb-bar-utilities {
        display: flex;
        align-items: center;
        flex: none;
        width: var(--wb-utilities-width);
        justify-content: center;
        gap: 4px;
        padding: 5px 8px;
        border: 1px solid var(--wb-border);
        border-radius: 17px;
        background: var(--wb-surface);
        backdrop-filter: blur(28px) saturate(1.75);
        -webkit-backdrop-filter: blur(28px) saturate(1.75);
        box-shadow: var(--wb-chip-shadow), var(--wb-bar-inset);
      }
      .wb-bar-prism {
        position: relative;
        flex: 1;
        min-width: 0;
        padding: 1.5px;
        border-radius: 19.5px;
        background: var(--wb-prism-gradient);
        box-shadow: var(--wb-prism-glow);
        transition: box-shadow 0.22s ease;
      }
      .wb-root[data-stage="bar"] .wb-bar-prism {
        animation: wb-prism-sweep 0.95s var(--wb-ease) 1;
      }
      .wb-bar-prism:focus-within {
        box-shadow: var(--wb-prism-glow-focus);
      }

      .wb-bar-shell {
        position: relative;
        display: flex;
        align-items: center;
        gap: 5px;
        min-height: 46px;
        padding: 6px 7px 6px 12px;
        border-radius: 18px;
        background: var(--wb-surface);
        backdrop-filter: blur(28px) saturate(1.75);
        -webkit-backdrop-filter: blur(28px) saturate(1.75);
        border: none;
        box-shadow: var(--wb-bar-inset);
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
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: var(--wb-ink);
        font-family: inherit;
        font-size: 14px;
        line-height: 1.4;
      }
      .wb-bar-input::placeholder { color: var(--wb-ink-muted); }

      .wb-mode-pill {
        display: inline-flex;
        padding: 2px;
        border-radius: var(--wb-control-radius);
        background: var(--wb-surface-subtle);
        border: 1px solid var(--wb-border);
        flex-shrink: 0;
      }
      .wb-mode-pill button {
        border: none;
        background: transparent;
        color: var(--wb-ink-dim);
        font-family: inherit;
        font-size: 12.5px;
        line-height: 1.15;
        padding: 5px 8px;
        border-radius: 8px;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .wb-mode-pill button:hover {
        color: var(--wb-ink);
        background: var(--wb-surface-hover);
      }
      .wb-mode-pill button.is-on {
        background: var(--wb-surface-elevated);
        color: var(--wb-ink);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.20);
      }

      .wb-bar-input-tools {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }
      .wb-bar-input-tools::before {
        content: '';
        height: 18px;
        width: 1px;
        margin-inline: 3px;
        background: var(--wb-border);
      }
      .wb-bar-input-tools .wb-icon-btn { width: 28px; height: 28px; border-radius: 8px; }
      .wb-bar-input-tools .wb-model-btn { height: 28px; padding: 0 6px; gap: 4px; font-size: 12.5px; }
      .wb-bar-input-tools .wb-model-btn span { max-width: 104px; }
      .wb-bar-shell .wb-send-btn { width: 34px; height: 34px; border-radius: 10px; }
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
      .wb-dictation-bar.is-error .wb-dictation-text {
        white-space: normal;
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

      .wb-mode-select {
        display: inline-flex;
        align-items: center;
        position: relative;
      }
      .wb-mode-select select {
        appearance: none;
        padding-inline: 10px 26px;
        height: 30px;
        background: var(--wb-surface-subtle);
        color: var(--wb-ink);
        border: 1px solid var(--wb-border);
        border-radius: var(--wb-control-radius);
        font-family: inherit;
        font-size: 12.5px;
        cursor: pointer;
      }
      .wb-mode-select svg {
        position: absolute;
        inset-inline-end: 7px;
        pointer-events: none;
        color: var(--wb-ink-dim);
      }
      @media ${COMPACT_BAR} {
        .wb-bar-shell {
          display: grid;
          grid-template-columns: 26px minmax(0, 1fr) auto 34px;
          gap: 5px;
          padding: 7px 8px 8px 11px;
        }
        .wb-bar-shell > :is(.wb-starter-row, .wb-attach-row, .wb-dictation-bar) {
          grid-column: 1 / -1;
          min-width: 0;
          margin: 0;
        }
        .wb-bar-shell > .wb-dictation-bar {
          box-shadow: none;
          background: var(--wb-surface-subtle);
        }
        /* Also follows programmatic drafts from voice input and slash commands. */
        .wb-bar-shell:has(.wb-bar-input:not(:placeholder-shown)) .wb-starter-row {
          display: none;
        }
        .wb-bar-shell .wb-starter-row {
          position: relative;
          gap: 0;
          padding-bottom: 6px;
          border-bottom: 1px solid var(--wb-border);
        }
        /* Anchor menus to the row so a rightmost trigger can't push them offscreen. */
        .wb-chip-wrap { position: static; max-width: 100%; }
        .wb-chip, .wb-chip-split {
          max-width: 100%;
          border: none;
          border-radius: 8px;
          background: transparent;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        .wb-chip, .wb-chip-split-main, .wb-chip-split-caret { padding: 5px 7px; }
        .wb-chip, .wb-chip-split-main { font-size: 12px; }
        .wb-chip-dot { display: none; }
        .wb-chip:hover, .wb-chip-split:hover, .wb-chip.is-open {
          background: var(--wb-surface-hover);
          transform: none;
        }
        .wb-chip.is-resume {
          min-width: 0;
          gap: 4px;
          color: var(--wb-accent-bright);
        }
        .wb-bar-input { text-overflow: ellipsis; }
        .wb-bar-utilities {
          grid-column: 3 / -1;
          justify-self: end;
          order: 1;
          position: relative;
          width: auto;
          padding: 0;
          border: none;
          background: none;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }
        .wb-bar-utilities .wb-chip-menu {
          bottom: calc(100% + 18px);
          left: auto;
          right: 0;
          min-width: 200px;
        }
        .wb-bar-utilities .wb-chip-menu-item {
          font-family: inherit;
          font-size: 13px;
          min-height: 34px;
          gap: 10px;
        }
        .wb-bar-utilities .wb-chip-menu-item::after { content: attr(data-label); }
        .wb-bar-utilities .is-open { background: var(--wb-surface-hover); }
        .wb-mode-pill, .wb-mode-select {
          grid-column: 1 / 3;
          justify-self: start;
          order: 2;
        }
        .wb-bar-input-tools { grid-column: 3; order: 2; }
        .wb-bar-input-tools::before { display: none; }
        .wb-bar-shell .wb-send-btn { grid-column: 4; order: 3; }
      }
      @media (max-width: 360px) {
        .wb-command-dock { width: calc(100% - 16px); }
        .wb-chip { font-size: 11.5px; padding-inline: 4px; }
      }

      /* ── State 2: Compact Ambient Thinking Capsule (open the conversation) ── */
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

      .wb-thinking-prism {
        padding: 1.5px;
        border-radius: 999px;
        background: var(--wb-prism-gradient);
        box-shadow: var(--wb-prism-glow);
        pointer-events: none;
      }
      .wb-root[data-stage="thinking"] .wb-thinking-prism {
        pointer-events: auto;
        animation: wb-prism-spin 6s linear infinite;
      }
      .wb-thinking-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 40px;
        padding: 4px 6px 4px 5px;
        border-radius: 999px;
        background: var(--wb-surface);
        backdrop-filter: blur(26px) saturate(1.7);
        -webkit-backdrop-filter: blur(26px) saturate(1.7);
        border: none;
        box-shadow: var(--wb-bar-inset);
        pointer-events: none;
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

      /* ── State 3: Conversation dialog ── */
      .wb-overlay-scrim {
        position: absolute;
        inset: 0;
        background: var(--wb-scrim);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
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
        --wb-overlay-surface: #fff;
        --wb-surface-solid: #fff;
        --wb-surface-subtle: #f7f7f9;
        --wb-surface-hover: #efeff3;
        --wb-ink: #18181b;
        --wb-ink-dim: #44444e;
        --wb-ink-muted: #666674;
        --wb-border: #dedee5;
        width: min(760px, 100%);
        max-height: min(700px, 100%);
        display: flex;
        flex-direction: column;
        border-radius: 12px;
        background: var(--wb-overlay-surface);
        box-shadow: var(--wb-shadow-overlay);
        color: var(--wb-ink);
        transform: translate3d(0, 16px, 0) scale(0.985);
        opacity: 0;
        backface-visibility: hidden;
        transition: transform 0.32s var(--wb-ease), opacity 0.24s var(--wb-ease);
      }
      .wb-root[data-wb-theme="dark"] .wb-overlay-card {
        --wb-overlay-surface: #121214;
        --wb-surface-solid: #19191c;
        --wb-surface-subtle: #202023;
        --wb-surface-hover: #2a2a30;
        --wb-ink: #f4f4f6;
        --wb-ink-dim: #d2d2db;
        --wb-ink-muted: #a1a1b1;
        --wb-border: #38383e;
      }
      .wb-root[data-stage="overlay"] .wb-overlay-card {
        transform: translate3d(0, 0, 0) scale(1);
        opacity: 1;
      }

      .wb-overlay-header {
        display: flex;
        flex: none;
        align-items: center;
        gap: 8px;
        padding: 11px 10px 11px 17px;
        border-bottom: 1px solid var(--wb-border);
      }
      .wb-prompt-title {
        flex: 1;
        min-width: 0;
        font-size: 16px;
        font-weight: 600;
        color: var(--wb-ink);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .wb-header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }
      .wb-header-actions button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 32px;
        min-width: 32px;
        padding: 0 9px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: var(--wb-ink);
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 500;
        cursor: pointer;
      }
      .wb-header-actions button:hover { background: var(--wb-surface-hover); }
      .wb-header-actions button.is-active {
        background: var(--wb-accent-soft);
        color: var(--wb-accent-bright);
      }
      .wb-header-actions .wb-close {
        padding: 0;
        margin-left: 5px;
        position: relative;
      }
      .wb-close::before {
        content: '';
        position: absolute;
        left: -6px;
        height: 19px;
        width: 1px;
        background: var(--wb-border);
      }
      .wb-command-dock button:focus-visible,
      .wb-mode-select select:focus-visible,
      .wb-overlay-card button:focus-visible {
        outline: 2px solid var(--wb-accent-bright);
        outline-offset: 1px;
      }
      .wb-action-pill {
        height: 28px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        color: var(--wb-ink-dim);
        font: 600 11.5px/1 inherit;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .wb-action-pill:hover {
        background: var(--wb-surface-hover);
        border-color: var(--wb-border-strong);
        color: var(--wb-ink);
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
      .wb-share-primary, .wb-recovery-retry {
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
        min-height: 0;
        overflow-y: auto;
        overflow-wrap: anywhere;
        overscroll-behavior: contain;
        padding: 20px 20px 22px;
        font-size: 14px;
        line-height: 1.55;
        color: var(--wb-ink);
      }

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
      .wb-error-banner {
        background: var(--wb-danger-soft);
        border: 1px solid rgba(251, 113, 133, 0.35);
        color: var(--wb-danger);
      }

      .wb-recovery {
        padding: 15px 16px;
        border: 1px solid var(--wb-border-strong);
        border-radius: 14px;
        background: var(--wb-surface-subtle);
        color: var(--wb-ink);
        font-size: 13px;
        line-height: 1.55;
        overflow-wrap: anywhere;
      }
      .wb-recovery strong { font-weight: 600; }
      .wb-recovery details, .wb-recovery-note {
        margin-top: 8px;
        color: var(--wb-ink-dim);
        font-size: 12px;
      }
      .wb-recovery summary { cursor: pointer; }
      .wb-recovery pre {
        white-space: pre-wrap;
        font: 12px/1.5 var(--font-mono);
        background: var(--wb-surface-solid);
        margin: 6px 0 0;
        padding: 10px;
        border-radius: 8px;
        max-height: 18vh;
        overflow: auto;
      }
      .wb-recovery-actions { display: flex; gap: 8px; margin-top: 13px; align-items: center; }
      .wb-recovery-actions button { height: 32px; padding-inline: 15px; border-radius: 10px; }
      .wb-recovery-actions button:disabled { cursor: wait; opacity: 0.6; }

      .wb-model-btn {
        display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0;
        border: 1px solid transparent; border-radius: 9px; height: 33px;
        padding: 0 8px; font: 500 13px system-ui, sans-serif;
        color: var(--wb-ink); background: transparent; cursor: pointer;
      }
      .wb-model-btn span, .wb-setting-value, .wb-model-name, .wb-model-provider {
        overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-width: 0;
      }
      .wb-model-btn span { max-width: 122px; }
      @media (min-width: 741px) {
        .wb-bar-input-tools { order: 1; }
        .wb-mode-pill, .wb-mode-select, .wb-bar-shell .wb-send-btn { order: 2; }
      }
      .wb-model-btn:hover { background: var(--wb-surface-hover); }
      .wb-model-btn[aria-expanded="true"], .wb-settings-btn[aria-expanded="true"] {
        color: var(--wb-accent-bright); background: var(--wb-accent-soft);
      }
      .wb-model-btn[aria-expanded="true"] svg { transform: rotate(180deg); }
      .wb-overlay-card.wb-show-settings { width: min(960px, 100%); }
      .wb-chat-middle { display: flex; min-height: 0; }
      .wb-chat-middle .wb-overlay-body { flex: 1; min-width: 0; }
      .wb-overlay-footer { position: relative; }
      .wb-options {
        padding: 12px 18px 10px; color: var(--wb-ink); font-size: 14px;
        line-height: 1.45; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
        scrollbar-width: thin; background: var(--wb-overlay-surface, var(--wb-surface-solid));
      }
      .wb-settings-drawer { flex: 0 0 320px; border-left: 1px solid var(--wb-border); }
      .wb-popover {
        position: absolute; z-index: 6; right: 0; bottom: calc(100% + 10px);
        width: min(348px, 100%); max-height: min(440px, 58vh);
        border: 1px solid var(--wb-border); border-radius: 16px; box-shadow: var(--wb-shadow-overlay);
      }
      .wb-overlay-footer .wb-popover {
        right: 12px; bottom: 100%; width: min(348px, calc(100% - 24px));
        max-height: min(440px, calc(50vh - 30px));
      }
      .wb-popover:has(.wb-model-results) { display: flex; flex-direction: column; }
      .wb-popover .wb-model-search { flex-shrink: 0; }
      .wb-options-title, .wb-setting, .wb-model-option {
        display: flex; gap: 8px; align-items: center; justify-content: space-between;
        color: inherit; text-align: start; background: transparent; width: 100%;
        padding: 0; min-height: 45px; font: inherit;
      }
      .wb-options-title { font-weight: 600; font-size: 16px; min-height: 39px; }
      .wb-setting { border: 0; border-top: 1px solid var(--wb-border); cursor: pointer; }
      .wb-options-title + .wb-setting { border-top: none; }
      .wb-setting-value { max-width: 62%; color: var(--wb-ink-dim); }
      .wb-setting select {
        background: var(--wb-surface-solid); border: none; border-radius: 7px;
        font: inherit; color: var(--wb-ink-dim); cursor: pointer; text-align: end;
        padding: 5px 2px;
      }
      .wb-setting:hover { color: var(--wb-accent-bright); }
      .wb-options :focus-visible, .wb-model-btn:focus-visible {
        outline: 2px solid var(--wb-accent-bright); outline-offset: 1px; border-radius: 6px;
      }
      .wb-options[aria-busy="true"] { cursor: wait; }
      .wb-switch {
        display: inline-flex; width: 34px; height: 20px; padding: 2px; border-radius: 14px;
        background: var(--wb-ink-muted); transition: background 140ms ease;
      }
      .wb-switch::after {
        content: ''; background: white; width: 16px; height: 16px; border-radius: 50%;
        box-shadow: 0 1px 3px #0002; transition: transform 140ms ease;
      }
      [aria-checked="true"] > .wb-switch { background: #6054ee; }
      [aria-checked="true"] > .wb-switch::after { transform: translateX(14px); }
      .wb-model-search {
        width: 100%; font: inherit; color: inherit; border: 1px solid var(--wb-border);
        border-radius: 9px; margin: 6px 0 12px; padding: 9px 11px; background: var(--wb-surface-subtle);
      }
      .wb-model-results { margin: 0 -6px 7px; overflow-y: auto; min-height: 45px; overscroll-behavior: contain; }
      .wb-model-option { justify-content: start; border: none; border-radius: 8px; min-height: 39px; padding: 0 9px; cursor: pointer; }
      .wb-model-option:hover { background: var(--wb-surface-hover); }
      .wb-model-option[aria-pressed="true"] { background: var(--wb-accent-soft); }
      .wb-model-provider { margin-left: auto; font-size: 12px; max-width: 42%; color: var(--wb-ink-muted); }
      .wb-model-check { color: var(--wb-accent-bright); width: 15px; flex-shrink: 0; }
      .wb-model-icon { width: 17px; height: 17px; flex-shrink: 0; border-radius: 4px; object-fit: contain; }
      .wb-model-btn .wb-model-icon { width: 15px; height: 15px; }
      .wb-setting .wb-model-icon { width: 16px; height: 16px; }
      .wb-model-results p, .wb-options-error { padding: 8px; font-size: 13px; color: var(--wb-ink-dim); }
      .wb-options-error { background: var(--wb-surface-subtle); border-left: 2px solid #d97706; }
      .wb-badges { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0; }
      .wb-overlay-card > .wb-badges { padding: 5px 16px; }
      .wb-status-badge {
        border-radius: 8px; border: 1px solid var(--wb-border); background: var(--wb-surface-solid);
        color: var(--wb-ink); font: 500 12px system-ui, sans-serif; cursor: pointer; padding: 5px 9px;
        box-shadow: inset 3px 0 0 #ef8841;
      }
      .wb-permission-note {
        display: block; margin: 3px 8px 0 auto; padding: 1px 2px; border: 0; background: transparent;
        color: var(--wb-ink-muted); font: 400 11px system-ui, sans-serif; cursor: pointer;
      }
      .wb-permission-note:hover, .wb-permission-note:focus-visible { text-decoration: underline; }
      .wb-permission-note[hidden] { display: none; }
      .wb-overlay-card .wb-header-actions button span { display: none; }
      .wb-overlay-card .wb-header-actions button { padding: 0; width: 32px; }
      .wb-approval { margin-top: 8px; }
      .wb-approval strong { display: flex; gap: 7px; align-items: center; font-size: 14px; }
      .wb-approval p { white-space: pre-wrap; margin: 6px 0; }
      @media (max-width: 850px) {
        .wb-model-btn span { max-width: 82px; }
        .wb-bar-shell { gap: 4px; }
        .wb-bar-input-tools { gap: 1px; }
      }
      @media (max-width: 680px) {
        .wb-show-settings .wb-overlay-body { display: none; }
        .wb-settings-drawer { flex-basis: 100%; border-left: none; }
      }
      @media (max-width: 480px) {
        .wb-bar-input-tools .wb-icon-btn { width: 26px; }
        .wb-followup-row .wb-icon-btn { width: 23px; }
        .wb-bar-input-tools .wb-model-btn, .wb-followup-row .wb-model-btn { padding-inline: 4px; }
        .wb-followup-row .wb-send-btn { margin-left: auto; }
        .wb-bar-input-tools .wb-model-btn span { max-width: 53px; }
        .wb-overlay-card .wb-header-actions button { width: 27px; }
      }
      @media (max-width: 410px) {
        .wb-followup-row .wb-model-btn span { max-width: 54px; }
      }
      @media (max-width: 350px) {
        .wb-followup-row .wb-model-btn span, .wb-bar-input-tools .wb-model-btn span { max-width: 38px; }
        .wb-followup-row .wb-model-btn svg, .wb-bar-input-tools .wb-model-btn svg { display: none; }
        .wb-followup-row .wb-icon-btn { width: 22px; }
        .wb-bar-shell { column-gap: 4px; }
      }
      .wb-command-output, .wb-prompt-context { white-space: pre-wrap; overflow-wrap: anywhere; }
      .wb-command-controls, .wb-prompt-card .wb-recovery-actions {
        display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;
      }
      .wb-command-controls button, .wb-prompt-card .wb-recovery-actions button {
        height: auto; min-height: 32px; padding: 6px 12px; line-height: 1.4;
        max-width: 100%; white-space: normal; text-align: start; overflow-wrap: anywhere;
      }
      .wb-command-controls .wb-command-row {
        width: 100%; padding: 6px 8px; border: 0; border-radius: 7px;
        background: none; color: var(--wb-ink-dim); cursor: pointer;
        display: grid; grid-template-columns: 34% 1fr; gap: 12px; font-size: 13px;
      }
      .wb-command-row code { font: 600 13px/1.4 var(--font-mono); color: var(--wb-ink); }
      .wb-command-row:hover, .wb-command-row:focus-visible { background: var(--wb-accent-soft); }
      .wb-schedule {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
        align-items: end; gap: 10px; width: 100%; color: var(--wb-ink-dim); font-size: 12px;
      }
      .wb-schedule-editor {
        max-width: 600px; padding: 14px; box-sizing: border-box; border: 1px solid var(--wb-border);
        border-radius: 12px; background: var(--wb-surface-subtle);
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .wb-schedule-editor > button { grid-column: 1 / -1; justify-self: end; min-width: 110px; }
      @media (max-width: 480px) {
        .wb-schedule-editor { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .wb-schedule textarea { grid-column: 1 / -1; }
      .wb-schedule label { display: grid; gap: 5px; }
      .wb-schedule :is(input, textarea, select), .wb-prompt-card textarea {
        width: 100%; min-width: 0; padding: 9px 10px; border-radius: 8px;
        font: inherit; font-size: 14px; line-height: 1.4; resize: vertical;
        background: var(--wb-surface-solid); color: var(--wb-ink); border: 1px solid var(--wb-border);
      }
      .wb-prompt-card + .wb-prompt-card, .wb-prompt-card p, .wb-plan-text, .wb-prompt-card > textarea { margin: 10px 0 0; }
      .wb-prompt-card > textarea { min-height: 24vh; }
      .wb-prompt-card p { color: var(--wb-ink-dim); }
      .wb-plan-text { max-height: 32vh; overflow: auto; }
      .wb-prompt-card :focus-visible, .wb-command-controls :focus-visible {
        outline: 2px solid var(--wb-accent-bright); outline-offset: 2px;
      }
      .wb-error-banner { overflow-wrap: anywhere; }
      .wb-error-banner button { flex-shrink: 0; }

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
      .wb-overlay-body a { color: var(--wb-accent-bright); text-decoration: none; }
      .wb-overlay-body a:hover, .wb-overlay-body a:focus-visible { text-decoration: underline; }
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
        position: relative;
        z-index: 3;
        flex: none;
        padding: 10px 16px 22px;
      }
      .wb-overlay-footer .wb-attach-row {
        margin-bottom: 7px;
        padding: 0;
      }
      .wb-overlay-footer .wb-dictation-bar {
        margin-bottom: 7px;
      }
      .wb-followup-row {
        position: relative;
        display: flex;
        align-items: center;
        gap: 3px;
        padding: 4px 4px 4px 12px;
        border-radius: 16px;
        background: var(--wb-surface-solid);
        border: 1px solid var(--wb-border);
        transition: border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .wb-followup-row:focus-within {
        border-color: var(--wb-border-strong);
        box-shadow: 0 0 0 1px var(--wb-accent-soft);
      }
      .wb-followup-row.is-dragover {
        border-color: var(--wb-accent-bright);
        box-shadow: 0 0 0 3px var(--wb-accent-soft);
      }
      .wb-followup-row input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: var(--wb-ink);
        font-family: inherit;
        font-size: 14px;
        line-height: 1.4;
      }
      .wb-followup-row input::placeholder { color: var(--wb-ink-muted); }
      .wb-mode-dropdown-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
      .wb-mode-dropdown-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        height: 32px;
        padding: 0 10px;
        border-radius: 9px;
        border: 1px solid var(--wb-border);
        background: var(--wb-surface-subtle);
        color: var(--wb-ink-dim);
        font-family: inherit;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .wb-mode-dropdown-btn:hover,
      .wb-mode-dropdown-btn.is-open {
        background: var(--wb-surface-hover);
        border-color: var(--wb-border-strong);
        color: var(--wb-ink);
      }
      .wb-mode-menu {
        position: absolute;
        right: 0;
        bottom: calc(100% + 7px);
        min-width: 146px;
        padding: 4px;
        border-radius: 12px;
        border: 1px solid var(--wb-border-strong);
        background: var(--wb-overlay-surface);
        backdrop-filter: blur(24px) saturate(1.5);
        -webkit-backdrop-filter: blur(24px) saturate(1.5);
        box-shadow: var(--wb-shadow-bar);
        display: flex;
        flex-direction: column;
        gap: 2px;
        z-index: 6;
      }
      .wb-mode-menu-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        padding: 7px 9px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--wb-ink);
        font: 550 12px/1.2 inherit;
        text-align: left;
        cursor: pointer;
        transition: background 0.12s ease;
      }
      .wb-mode-menu-item:hover { background: var(--wb-surface-hover); }
      .wb-mode-menu-item.is-selected {
        background: var(--wb-accent-soft);
        color: var(--wb-accent-bright);
      }
      .wb-mode-menu-sub {
        font-size: 10.5px;
        font-weight: 500;
        color: var(--wb-ink-muted);
      }
      .wb-followup-row .wb-icon-btn { width: 27px; height: 27px; border-radius: 8px; }
      .wb-followup-row .wb-model-btn { height: 27px; padding: 0 6px; gap: 4px; font-size: 12.5px; }
      .wb-followup-row .wb-model-btn span { max-width: 96px; }
      .wb-followup-row .wb-mode-dropdown-btn { height: 27px; gap: 4px; padding: 0 7px; font-size: 12.5px; }
      .wb-followup-send {
        height: 29px;
        width: 34px;
        padding: 0;
        border-radius: 9px;
        box-shadow: none;
      }
      .wb-followup-send.is-stop {
        background: var(--wb-danger-soft);
        color: var(--wb-danger);
        border: 1px solid rgba(251, 113, 133, 0.42);
      }
      .wb-turn-block + .wb-turn-block { margin-top: 20px; }
      .wb-turn-question, .wb-turn-answer {
        width: fit-content;
        max-width: 95%;
        padding: 8px 14px;
        border-radius: 12px;
      }
      .wb-turn-question {
        margin-left: auto;
        margin-bottom: 14px;
        background: var(--wb-accent);
        color: white;
        white-space: pre-wrap;
        border-bottom-right-radius: 6px;
      }
      .wb-turn-answer {
        background: var(--wb-surface-subtle);
        border: 1px solid var(--wb-border);
        border-bottom-left-radius: 6px;
        overflow-x: auto;
      }
      .wb-turn-answer:empty { display: none; }
      .wb-research-sources { margin: 8px 0 0; font-size: 13px; overflow-wrap: anywhere; }
      .wb-research-sources summary { cursor: pointer; font-weight: 600; }
      .wb-research-sources ol { margin: 6px 0 0; padding-inline-start: 22px; }
      .wb-research-sources a { color: inherit; text-decoration: underline; }
      .wb-turn-answer > :first-child { margin-top: 0; }
      .wb-turn-answer > :last-child { margin-bottom: 0; }
      .wb-answer-actions {
        display: flex;
        gap: 6px;
        margin-top: 7px;
      }
      .wb-answer-action {
        border: 1px solid var(--wb-border);
        border-radius: 7px;
        background: transparent;
        color: var(--wb-ink-muted);
        font: 500 11.5px/1 inherit;
        padding: 5px 11px;
        cursor: pointer;
      }
      .wb-answer-action:hover {
        color: var(--wb-ink);
        background: var(--wb-surface-hover);
        border-color: var(--wb-border-strong);
      }
      .wb-answer-action.is-copied { color: #2f9e44; border-color: #2f9e44; }
      .wb-answer-action[aria-pressed="true"] {
        color: var(--wb-accent-bright);
        background: var(--wb-accent-soft);
        border-color: transparent;
      }
      .wb-turn-answer + .wb-error-banner,
      .wb-turn-answer + .wb-recovery,
      .wb-turn-block + .wb-prompt-card { margin-top: 12px; }
      .wb-turn-inline-status {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 2px 0 8px;
        color: var(--wb-ink-dim);
        font-size: 13px;
        font-weight: 550;
      }
      .wb-turn-pulse-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--wb-accent-bright);
        animation: wb-inline-pulse 1.1s ease-in-out infinite;
      }
      @keyframes wb-inline-pulse {
        0%, 100% { opacity: 0.4; transform: scale(0.85); }
        50% { opacity: 1; transform: scale(1.1); }
      }
      @media (max-width: 600px) {
        .wb-overlay-scrim { padding: 10px; }
        .wb-overlay-header { padding: 9px; gap: 5px; }
        .wb-header-actions { gap: 2px; }
        .wb-header-actions button { padding: 0; }
        .wb-header-actions button span { display: none; }
        .wb-header-actions .wb-close { margin-left: 9px; }
        .wb-overlay-body { padding: 15px 12px; }
        .wb-overlay-footer { padding: 6px 10px 12px; }
        .wb-followup-row { gap: 2px; padding-left: 9px; }
        .wb-followup-row .wb-icon-btn { width: 25px; }
        .wb-followup-send { width: 30px; }
      }
      @media (max-width: 420px) {
        .wb-followup-row { flex-wrap: wrap; }
        .wb-followup-row input { flex-basis: 100%; padding: 5px 3px; }
        .wb-mode-dropdown-wrap { margin-left: auto; }
      }

      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          transition-duration: 0.01ms !important;
          animation-duration: 0.01ms !important;
        }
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

  // Provider marks come from the picker payload as a bare file name. The
  // overlay is a content script, so it resolves the extension URL itself and
  // only for a plain name under icons/providers/.
  function providerIconEl(file, className) {
    if (typeof file !== 'string' || !/^[a-z0-9][a-z0-9_.-]*\.(?:png|svg)$/i.test(file)) return null;
    if (typeof api?.runtime?.getURL !== 'function') return null;
    const img = document.createElement('img');
    img.className = className;
    img.src = api.runtime.getURL('icons/providers/' + file);
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.decoding = 'async';
    img.draggable = false;
    return img;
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

  // Completion effects share the host without taking over the conversation stage.
  function hostLayerNeeded() {
    return stage !== 'idle' || Boolean(rootEl?.querySelector('canvas.completion-confetti'));
  }

  function showHostLayer() {
    if (!host) return;
    // A popover paints above a native modal, but everything outside the
    // modal is still inert. Keep the same closed root and its drafts.
    const modal = document.activeElement?.closest('dialog:modal') || document.querySelector('dialog:modal');
    const parent = modal || document.documentElement;
    if (host.parentElement !== parent) {
      stopHostAttachObserver();
      parent.appendChild(host);
    }
    startHostAttachObserver();
    host.style.setProperty('visibility', hiddenForToolUse ? 'hidden' : 'visible', 'important');
    host.style.setProperty('display', 'block', 'important');
    if (typeof host.showPopover === 'function') {
      try {
        if (!host.matches(':popover-open')) host.showPopover();
      } catch { /* fallback to fixed z-index */ }
    }
  }

  function hideHostLayer() {
    if (!host || hostLayerNeeded()) return;
    stopHostAttachObserver();
    if (typeof host.hidePopover === 'function') {
      try {
        if (host.matches(':popover-open')) host.hidePopover();
      } catch { /* ignore */ }
    }
    host.style.setProperty('display', 'none', 'important');
    if (!ui) host.remove();
    else if (host.parentElement !== document.documentElement) document.documentElement.appendChild(host);
  }

  function syncPageDialog(event) {
    if (event.target instanceof HTMLDialogElement && hostLayerNeeded() && !contextExpired()) showHostLayer();
  }

  function startHostAttachObserver() {
    if (hostAttachObserver || !document.documentElement) return;
    hostAttachObserver = new MutationObserver(() => {
      if (contextExpired()) {
        stopHostAttachObserver();
        stopHostThemeObserver();
        brainAnim?.stop();
        return;
      }
      if (host && !host.isConnected && hostLayerNeeded()) showHostLayer();
    });
    // A page can remove a whole dialog without closing it first.
    for (let node = host.parentElement; node; node = node.parentElement) {
      hostAttachObserver.observe(node, { childList: true });
    }
    document.addEventListener('toggle', syncPageDialog, true);
    document.addEventListener('close', syncPageDialog, true);
  }

  function stopHostAttachObserver() {
    if (hostAttachObserver) {
      hostAttachObserver.disconnect();
      hostAttachObserver = null;
      document.removeEventListener('toggle', syncPageDialog, true);
      document.removeEventListener('close', syncPageDialog, true);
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

  function activeDraftInput() {
    if (!ui) return null;
    if (stage === 'overlay') return ui.followupInput;
    if (stage === 'bar') return ui.barInput;
    return null;
  }

  let sidebarGesturePort = null;

  function cancelSidebarGesture() {
    sidebarGesturePort?.disconnect();
    sidebarGesturePort = null;
  }

  function showSidebarGestureHint({ dictation = false } = {}) {
    if (stage === 'thinking') {
      ui.thinkingHandoff.textContent = 'Click WebBrain in the toolbar ↗';
      return;
    }
    if (!activeDraftInput()) return;
    showDictationBar({
      mode: 'error',
      text: 'Click WebBrain in the toolbar or press Alt+Shift+W to open the sidebar.'
        + (dictation ? ' Then click its microphone.' : ''),
      buttons: [{ label: 'Cancel', onClick: hideDictationBar }],
    });
    const port = api.runtime.connect({ name: 'wb-overlay-sidebar-gesture' });
    sidebarGesturePort = port;
    port.onMessage.addListener((message) => {
      if (port !== sidebarGesturePort || !message?.ready || !activeDraftInput()) return;
      hideDictationBar();
      handOffToSidePanel();
    });
  }

  // If the user keeps typing while the panel opens, the next review revises
  // the same draft. A completed transfer or a new prompt starts a new one.
  const voiceDrafts = new WeakMap();

  function handOffToSidePanel(options = {}) {
    closeSlashMenu();
    closeOpenChipMenu();
    const req = activeRequestId;
    const commandText = typeof options.commandText === 'string'
      ? options.commandText.trim()
      : '';
    const autoSubmit = commandText ? options.autoSubmit === true : false;
    const draftInput = activeDraftInput();
    const draftText = !commandText && typeof options.draftText === 'string'
      ? options.draftText
      : (!commandText && draftInput ? draftInput.value : '');

    let voiceDraft;
    if (options.startDictation === true && draftInput) {
      const previous = voiceDrafts.get(draftInput);
      voiceDraft = { id: previous?.id || newRequestId(), revision: (previous?.revision || 0) + 1 };
      voiceDrafts.set(draftInput, voiceDraft);
    }
    const payload = {
      type: 'WB_OVERLAY_OPEN_SIDEPANEL',
      handoff: !!req,
      ...(voiceDraft ? { startDictation: true, voiceDraft } : {}),
      ...(commandText ? { commandText, autoSubmit } : {}),
      ...(!commandText && draftText ? { draftText } : {}),
    };
    // Only disable View chat while opening. Stop must still work.
    const viewChat = stage === 'thinking' ? ui.thinkingMainBtn : null;
    if (viewChat) viewChat.disabled = true;
    sendBg(payload).then((res) => {
      if (viewChat) viewChat.disabled = false;
      if (res?.cancelled || (activeRequestId && activeRequestId !== req)) return;
      // The panel received only the original snapshot. Leave later edits in place.
      if (voiceDraft && (voiceDrafts.get(draftInput) !== voiceDraft
          || draftInput !== activeDraftInput() || draftInput.value !== draftText)) return;
      if (!res?.ok) {
        if (commandText && draftInput && !draftInput.value) draftInput.value = commandText;
        if (res?.manualRequired || stage === 'thinking') showSidebarGestureHint();
        else if (activeDraftInput()) {
          const text = contextExpired() || /extension context invalidated/i.test(res?.error || '')
            ? 'WebBrain restarted. Reopen Float from the toolbar and try again.'
            : res?.error || 'Could not open the side panel.';
          showDictationBar({ mode: 'error', text, autoHideMs: 5200 });
          focusNoScroll(activeDraftInput());
        }
        return;
      }
      voiceDrafts.delete(draftInput);
      if (!commandText && draftInput && draftText) {
        draftInput.value = '';
      }
      clearPrompts();
      activeRequestId = null;
      inlineOverlayRun = false;
      for (const t of overlayTurns) t.streaming = false;
      syncFollowupButtonState();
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
    { id: 'fallback-summarize', label: 'Summarize this page', shortLabel: 'Summarize', prompt: 'Summarize this page concisely with key takeaways.', mode: 'ask' },
    { id: 'fallback-facts', label: 'Key facts & numbers', shortLabel: 'Key facts', prompt: 'Extract the key facts, limits, and numbers from this page.', mode: 'ask' },
    { id: 'fallback-explain', label: 'Explain simply', shortLabel: 'Explain', prompt: 'Explain what this page is about in plain language.', mode: 'ask' },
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

  function renderAttachmentChipsInto(container) {
    if (!container) return;
    container.textContent = '';
    container.hidden = pendingAttachments.length === 0;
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
        submitAfterRead = null;
        pendingAttachments.splice(idx, 1);
        renderAttachmentChips();
      });
      chip.append(name, rm);
      container.appendChild(chip);
    });
  }

  function renderAttachmentChips() {
    renderAttachmentChipsInto(ui?.attachRow);
    renderAttachmentChipsInto(ui?.followupAttachRow);
  }

  function activeDictationInput() {
    if (!ui) return null;
    return stage === 'overlay' ? ui.followupInput : ui.barInput;
  }

  function mountDictationBarForStage() {
    if (!ui?.dictationBar) return;
    if (stage === 'overlay' && ui.footer && ui.followupAttachRow) {
      if (ui.dictationBar.parentNode !== ui.footer) {
        ui.footer.insertBefore(ui.dictationBar, ui.followupAttachRow);
      }
    } else if (ui.dictationBar.parentNode !== ui.attachRow.parentNode) {
      ui.attachRow.before(ui.dictationBar);
    }
  }

  function clearAttachmentDraft() {
    pendingAttachments = [];
    attachmentReads = null;
    submitAfterRead = null;
  }

  async function addOverlayFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    // Serialize overlapping drops and bind FileReader results to this draft.
    // A late completion must never attach a file to a later message.
    submitAfterRead = null;
    const draft = pendingAttachments;
    const batch = Promise.resolve(attachmentReads).then(() => readOverlayFiles(files, draft));
    attachmentReads = batch;
    await batch;
    if (attachmentReads !== batch) return;
    attachmentReads = null;
    renderAttachmentChips();
    const submit = submitAfterRead;
    submitAfterRead = null;
    submit?.();
  }

  async function readOverlayFiles(files, draft) {
    for (const file of files) {
      if (draft !== pendingAttachments || draft.length >= 6) break;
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
          draft.push({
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
          draft.push({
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
  }

  function hideDictationBar() {
    cancelSidebarGesture();
    clearTimeout(dictationNoticeTimer);
    if (!ui?.dictationBar) return;
    ui.dictationBar.hidden = true;
    ui.dictationBar.classList.remove('is-recording', 'is-processing', 'is-error');
    ui.dictationText.textContent = '';
    ui.dictationActions.textContent = '';
  }

  function showDictationBar({ mode: barMode = 'recording', text = '', buttons = [], autoHideMs = 0 } = {}) {
    if (!ui?.dictationBar) return;
    cancelSidebarGesture();
    mountDictationBarForStage();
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
    const label = titleText || (active
      ? `Stop voice input (${VOICE_SHORTCUT_HINT})`
      : `Voice input (${VOICE_SHORTCUT_HINT})`);
    for (const btn of [ui?.micBtn, ui?.followupMicBtn]) {
      if (!btn) continue;
      btn.classList.toggle('is-listening', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.title = label;
    }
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
    const targetInput = activeDictationInput();
    if (!SpeechRec || !targetInput) {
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
      focusNoScroll(targetInput);

      rec.onresult = (e) => {
        const inputEl = activeDictationInput();
        if (!isListening || speechRecognition !== rec || !inputEl) return;
        if (micInterimText && inputEl.value.endsWith(micInterimText)) {
          inputEl.value = inputEl.value.slice(0, inputEl.value.length - micInterimText.length);
        }
        let interim = '';
        let finalText = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece = e.results[i][0]?.transcript || '';
          if (e.results[i].isFinal) finalText += piece;
          else interim += piece;
        }
        if (finalText) {
          const sep = inputEl.value && !/\s$/.test(inputEl.value) ? ' ' : '';
          inputEl.value += sep + finalText;
        }
        if (interim) {
          const sep = inputEl.value && !/\s$/.test(inputEl.value) ? ' ' : '';
          micInterimText = sep + interim;
          inputEl.value += micInterimText;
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
    if (!ui || offscreenDictationState === 'idle') return;
    const ev = msg.event;
    if (ev === 'recording') {
      offscreenDictationState = 'recording';
      setMicActiveVisual(true, `Stop (${msg.label || 'TinyASR'})`);
      showDictationBar({
        mode: 'recording',
        text: `${msg.label || 'TinyASR'} · listening…`,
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
    if (ev === 'progress') {
      // Keep the cancel button (and keyboard focus) stable during downloads.
      if (offscreenDictationState === 'processing') ui.dictationText.textContent = msg.label;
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
      const inputEl = activeDictationInput();
      if (text && inputEl) {
        const sep = inputEl.value && !/\s$/.test(inputEl.value) ? ' ' : '';
        inputEl.value += sep + text;
        focusNoScroll(inputEl);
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
      if (activeDraftInput()?.value) handOffToSidePanel();
      else setStage('idle');
      return;
    }

    if (res?.manualRequired) {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      showSidebarGestureHint({ dictation: true });
      return;
    }

    if (res?.needsSidePanelConsent) {
      offscreenDictationState = 'idle';
      setMicActiveVisual(false);
      showDictationBar({
        mode: 'processing',
        text: 'Voice input needs your consent.',
        buttons: [
          {
            label: 'Review in side panel ↗',
            primary: true,
            onClick: () => {
              hideDictationBar();
              handOffToSidePanel({ startDictation: true });
            },
          },
          {
            label: 'Dismiss',
            onClick: () => {
              hideDictationBar();
              focusNoScroll(activeDraftInput());
            },
          },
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
      handleDictationEvent({ event: 'recording', label: res.label || 'TinyASR' });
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

  function toggleChipMenu(menu, trigger) {
    const willOpen = menu.hidden;
    closeOpenChipMenu();
    if (!willOpen) return;
    menu.hidden = false;
    trigger.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    openChipMenu = menu;
    openChipTrigger = trigger;
  }

  function runSuggestedAction(action) {
    closeOpenChipMenu();
    closeSlashMenu();
    if (!action) return;
    const trimmedPrompt = String(action.prompt || '').trim();
    if (/^\/record(?:\s|$)/i.test(trimmedPrompt)) {
      submitCommand(trimmedPrompt, parseOverlaySlashCommand(trimmedPrompt));
      return;
    }
    if (!trimmedPrompt) return;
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
      toggleChipMenu(menu, triggerBtn);
    };
    return { menu, toggle };
  }

  function renderSuggestedActionChips(actions) {
    if (!ui?.starterRow) return;
    if (openChipMenu && ui.starterRow.contains(openChipMenu)) closeOpenChipMenu();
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
      const shortLabel = ui.compactBar.matches && action.shortLabel;
      if (shortLabel) chip.title = action.label;
      chip.appendChild(document.createTextNode(shortLabel || action.label));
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

  function mountSlashMenuForStage() {
    if (!ui?.slashMenu) return;
    if (stage === 'overlay' && ui.followupForm) {
      if (ui.slashMenu.parentNode !== ui.followupForm) {
        ui.followupForm.appendChild(ui.slashMenu);
      }
    } else if (ui.barPrism) {
      if (ui.slashMenu.parentNode !== ui.barPrism) {
        ui.barPrism.appendChild(ui.slashMenu);
      }
    }
  }

  const liveCommands = new Set(['/model', '/settings', '/progress', '/help', '/memory', '/scratchpad', '/workflow', '/schedule --list', '/teach']);
  const draftPrefixes = new Set(['/ask', '/act', '/plan', '/dev', '/foreground', '/watch', '/schedule', '/btw', '/compact']);

  // Both composers share one settings view. Move it between the dock and
  // chat without re-rendering the conversation or its pending inputs.
  let quickSettings = null;
  let settingsView = '';
  let settingsVersion = 0;
  let changingSettings = false;
  let settingsOpener;
  let actionState = {};

  function control(label, className, activate) {
    const button = element('button', className);
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.addEventListener('click', event => {
      if (event.isTrusted && button.isConnected && (stage === 'bar' || stage === 'overlay')) activate(button);
    });
    return button;
  }

  function settingsTrigger(view) {
    const model = view === 'model';
    const button = control(model ? 'Choose model' : 'Quick settings',
      model ? 'wb-model-btn' : 'wb-icon-btn wb-settings-btn', anchor => {
        if (settingsView === view) closeOptions(true);
        else openOptions(view, anchor);
      });
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    if (model) {
      button.append(element('span', 'wb-model-label', 'Model'), makeIconSvg(13, [['path', { d: 'M6 9l6 6 6-6' }]]));
    } else {
      button.append(makeIconSvg(17, [
        ['path', { d: 'M10 2h4l.6 2.5 2 .9 2.2-1.2 2.9 4-1.7 1.9v3.8l1.7 1.9-2.9 4-2.2-1.2-2 .9L14 22h-4l-.6-2.5-2-.9-2.2 1.2-2.9-4L4 14v-4L2.3 8.2l2.9-4 2.2 1.2 2-.9z' }],
        ['circle', { cx: 12, cy: 12, r: 3.2 }],
      ], '1.8'));
    }
    return button;
  }

  function updateActionBadges(patch = {}) {
    Object.assign(actionState, patch);
    if (!ui) return;
    for (const note of ui.permissionNotes) note.hidden = quickSettings?.permissionGate !== false;
    for (const list of ui.badges) {
      list.replaceChildren();
      const add = (label, hint, onClick) => {
        const badge = control(hint, 'wb-status-badge', onClick);
        badge.textContent = label;
        list.append(badge);
      };
      if (actionState.recording && actionState.showBanner !== false) {
        add('● Stop recording', 'Stop recording', () => void stopRecording());
      }
      if (actionState.allowApi) {
        add('API writes on', 'Use /reset to end API access for this conversation', () => {
          showDictationBar({ mode: 'processing', text: 'API writes are allowed for this chat. Use /reset to clear it.', autoHideMs: 4500 });
        });
      }
      list.hidden = !list.childElementCount;
    }
  }

  async function stopRecording() {
    const result = await sendBg({ type: 'WB_OVERLAY_ACTION', text: '/record --stop', requestId: newRequestId() });
    if (result.ok) updateActionBadges({ recording: false });
    showDictationBar({ mode: result.ok ? 'processing' : 'error', text: result.content || result.error || 'Recording stopped.', autoHideMs: 4200 });
  }

  function currentModelLabel() {
    const selected = quickSettings?.models.find(entry => entry.id === quickSettings.model);
    return selected?.model || selected?.label || 'Model';
  }

  // The composer chip names the model and shows its provider mark, like the
  // panel's picker button. Unknown providers stay text-only.
  function paintModelTrigger(btn) {
    const selected = quickSettings?.models.find(entry => entry.id === quickSettings.model);
    const label = currentModelLabel();
    const icon = providerIconEl(selected?.icon, 'wb-model-icon');
    btn.querySelector('.wb-model-icon')?.remove();
    if (icon) btn.prepend(icon);
    btn.querySelector('.wb-model-label').textContent = label;
    btn.title = 'Choose model · ' + label;
  }

  async function loadQuickSettings(change) {
    if (changingSettings) return;
    const version = ++settingsVersion;
    changingSettings = !!change;
    const box = ui.options;
    if (change) box.setAttribute('aria-busy', 'true');
    const result = await sendBg({ type: 'WB_OVERLAY_SETTINGS', ...(change && { change }) });
    if (version !== settingsVersion) return;
    changingSettings = false;
    box.removeAttribute('aria-busy');
    if (!result?.ok || (!result.settings && change?.key !== 'open')) {
      const error = result?.error || 'Settings unavailable. Try again.';
      if (settingsView) {
        if (!quickSettings) box.replaceChildren();
        box.querySelector('.wb-options-error')?.remove();
        const message = element('div', 'wb-options-error', error);
        message.setAttribute('role', 'alert');
        box.prepend(message);
      } else if (change) showDictationBar({ mode: 'error', text: error, autoHideMs: 4000 });
      return;
    }
    if (change?.key === 'open') return closeOptions(true);
    quickSettings = result.settings;
    for (const btn of [ui.barModel, ui.chatModel]) paintModelTrigger(btn);
    themePreference = ['light', 'dark'].includes(quickSettings.theme) ? quickSettings.theme : 'auto';
    inPageOverlayBlur = quickSettings.blur || 'medium';
    rootEl.setAttribute('data-bar-blur', inPageOverlayBlur);
    applyTheme(true);
    updateActionBadges();
    if (change?.key === 'model' && settingsView === 'model') closeOptions(true);
    else if (settingsView) renderOptions(change?.key);
  }

  function closeOptions(restoreFocus = false) {
    if (!settingsView) return;
    settingsView = '';
    ui.options.remove();
    ui.options.replaceChildren();
    ui.card.classList.remove('wb-show-settings');
    for (const button of ui.triggers) button.setAttribute('aria-expanded', 'false');
    if (restoreFocus) focusNoScroll(settingsOpener?.isConnected ? settingsOpener : activeDraftInput());
    settingsOpener = null;
  }

  function openOptions(view, opener) {
    closeSlashMenu();
    closeOpenChipMenu();
    closeOptions();
    settingsView = view;
    settingsOpener = opener || activeDraftInput();
    const model = view === 'model';
    const drawer = !model && stage === 'overlay';
    ui.card.classList.toggle('wb-show-settings', drawer);
    const trigger = stage === 'bar'
      ? model ? ui.barModel : ui.barGear
      : model ? ui.chatModel : ui.chatGear;
    trigger.setAttribute('aria-expanded', 'true');
    const box = ui.options;
    box.className = drawer ? 'wb-options wb-settings-drawer' : 'wb-options wb-popover';
    box.setAttribute('aria-label', model ? 'Choose model' : 'Quick settings');
    (drawer ? ui.middle : stage === 'overlay' ? ui.footer : ui.barPrism).append(box);
    box.textContent = 'Loading…';
    if (quickSettings) renderOptions();
    else void loadQuickSettings();
  }

  function renderOptions(changedKey) {
    const box = ui.options;
    const oldSearch = box.querySelector('input')?.value || '';
    const focusInside = box.contains(shadow.activeElement);
    const opening = !box.childElementCount;
    const modelView = settingsView === 'model';
    const title = element('div', 'wb-options-title', modelView ? 'Choose model' : 'Quick settings');
    const close = control('Close ' + (modelView ? 'model picker' : 'quick settings'), 'wb-icon-btn', () => closeOptions(true));
    close.append(makeIconSvg(15, [['path', { d: 'M6 6l12 12M18 6 6 18' }]]));
    title.append(close);
    box.replaceChildren(title);
    const row = (label, key, onClick) => {
      const button = control(label, 'wb-setting', onClick);
      button.dataset.setting = key;
      button.append(element('span', '', label));
      box.append(button);
      return button;
    };
    const change = (key, value) => void loadQuickSettings({ key, value });
    const go = label => change('open', label);

    if (modelView) {
      const search = element('input', 'wb-model-search');
      search.type = 'search';
      search.placeholder = 'Search models';
      search.autocomplete = 'off';
      search.setAttribute('aria-label', search.placeholder);
      search.value = oldSearch;
      const results = element('div', 'wb-model-results');
      results.setAttribute('role', 'group');
      results.setAttribute('aria-label', 'Configured models');
      const renderMatches = () => {
        results.replaceChildren();
        const query = search.value.trim().toLowerCase();
        for (const { id, model, label, icon } of quickSettings.models) {
          if (!(model + ' ' + label).toLowerCase().includes(query)) continue;
          const selected = quickSettings.model === id;
          const option = control([model, label].filter(Boolean).join(' · '), 'wb-model-option', () => change('model', id));
          option.setAttribute('aria-pressed', String(selected));
          const mark = providerIconEl(icon, 'wb-model-icon');
          if (mark) option.append(mark);
          option.append(element('span', 'wb-model-check', selected ? '✓' : ''),
            element('span', 'wb-model-name', model || label), element('span', 'wb-model-provider', model ? label : ''));
          results.append(option);
        }
        if (!results.childElementCount) results.append(element('p', '', query ? 'No matching models.' : 'Connect a provider to choose a model.'));
      };
      search.addEventListener('input', renderMatches);
      box.append(search, results);
      renderMatches();
      row('Manage providers', 'providers', () => go('providers')).append(element('span', '', '›'));
      if (opening || focusInside) focusNoScroll(search);
      return;
    }

    const model = row('Model', 'model', () => openOptions('model'));
    const modelIcon = providerIconEl(quickSettings.models.find(entry => entry.id === quickSettings.model)?.icon, 'wb-model-icon');
    if (modelIcon) model.append(modelIcon);
    model.append(element('span', 'wb-setting-value', currentModelLabel() + '  ›'));
    for (const [key, label, choices] of [
      ['theme', 'Theme', ['system', 'light', 'dark']],
      ['blur', 'Background blur', ['off', 'light', 'medium']],
    ]) {
      const field = element('label', 'wb-setting', label);
      const select = element('select');
      select.dataset.setting = key;
      select.setAttribute('aria-label', label);
      for (const value of choices) select.add(new Option(value[0].toUpperCase() + value.slice(1), value));
      select.value = quickSettings[key];
      select.addEventListener('change', e => { if (e.isTrusted) change(key, select.value); });
      field.append(select);
      box.append(field);
    }
    for (const [key, label] of [['vision', 'Vision'], ['verbose', 'Verbose replies'], ['profile', 'Use profile']]) {
      const toggle = row(label, key, () => change(key, !quickSettings[key]));
      toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-checked', String(!!quickSettings[key]));
      toggle.append(element('span', 'wb-switch'));
    }
    row('All settings', 'all', () => go('settings')).append(element('span', '', '↗'));
    if (opening || focusInside) focusNoScroll(changedKey && box.querySelector('[data-setting="' + changedKey + '"]') || close);
  }

  function optionsKeydown(event) {
    if (!settingsView || !ui.options.contains(shadow.activeElement)) return false;
    if (settingsView !== 'model' || !event.isTrusted) return true;
    const search = ui.options.querySelector('input');
    const options = [...ui.options.querySelectorAll('.wb-model-option')];
    const index = options.indexOf(shadow.activeElement);
    if (index === -1 && shadow.activeElement !== search) return true;
    if (event.key === 'Enter' && index === -1 && options.length) {
      event.preventDefault();
      const first = quickSettings.models.find(item => (item.model + ' ' + item.label).toLowerCase().includes(search.value.trim().toLowerCase()));
      if (first) void loadQuickSettings({ key: 'model', value: first.id });
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
      (options[next] || search).focus();
    }
    return true;
  }

  function closeSlashMenu() {
    slashMenuInput?.setAttribute('aria-expanded', 'false');
    slashMenuInput?.removeAttribute('aria-activedescendant');
    slashMenuMatches = [];
    slashMenuIndex = 0;
    slashMenuInput = null;
    if (ui?.slashMenu) {
      ui.slashMenu.hidden = true;
      ui.slashMenu.textContent = '';
    }
  }

  function renderSlashMenu() {
    if (!ui?.slashMenu) return;
    if (!slashMenuMatches.length || !slashMenuInput) {
      closeSlashMenu();
      return;
    }
    mountSlashMenuForStage();
    ui.slashMenu.textContent = '';
    slashMenuMatches.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `wb-slash-item${idx === slashMenuIndex ? ' is-selected' : ''}`;
      btn.id = 'wb-command-' + idx;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', idx === slashMenuIndex ? 'true' : 'false');

      const cmdSpan = document.createElement('span');
      cmdSpan.className = 'wb-slash-item-cmd';
      cmdSpan.textContent = cmd.value;

      const meta = document.createElement('span');
      meta.className = 'wb-slash-item-meta';
      const desc = document.createElement('span');
      desc.className = 'wb-slash-item-desc';
      desc.textContent = cmd.desc;
      meta.appendChild(desc);
      btn.append(cmdSpan, meta);
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        applySlashMenuSelection(idx, { executeIfStandalone: true });
      });
      ui.slashMenu.appendChild(btn);
    });
    ui.slashMenu.hidden = false;
    slashMenuInput.setAttribute('aria-expanded', 'true');
    slashMenuInput.setAttribute('aria-activedescendant', 'wb-command-' + slashMenuIndex);
    const selectedEl = ui.slashMenu.children[slashMenuIndex];
    if (selectedEl && typeof selectedEl.scrollIntoView === 'function') {
      selectedEl.scrollIntoView({ block: 'nearest' });
    }
  }

  function moveSlashMenuSelection(delta) {
    if (!slashMenuMatches.length) return;
    slashMenuIndex = (slashMenuIndex + delta + slashMenuMatches.length) % slashMenuMatches.length;
    if (!ui?.slashMenu) return;
    slashMenuInput.setAttribute('aria-activedescendant', 'wb-command-' + slashMenuIndex);
    Array.from(ui.slashMenu.children).forEach((el, idx) => {
      const selected = idx === slashMenuIndex;
      el.classList.toggle('is-selected', selected);
      el.setAttribute('aria-selected', selected ? 'true' : 'false');
      if (selected && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function updateSlashMenu(inputEl) {
    if (!ui?.slashMenu || !inputEl) return;
    const raw = String(inputEl.value || '');
    const option = /^\s*(\/[a-z-]+)\s+(--[a-z-]*)$/i.exec(raw);
    const command = option && OVERLAY_SLASH_COMMANDS.find(c => c.value === option[1].toLowerCase());
    const matches = [];
    if (command) {
      const flags = [...(command.options?.map(o => o.value) || command.args.match(/--[a-z-]+/g) || []), '--help'];
      for (const value of flags.filter(flag => flag.startsWith(option[2].toLowerCase()))) {
        if (activeRequestId && value !== '--help' && !liveCommands.has(command.value + ' ' + value)) continue;
        const spec = command.options?.find(item => item.value === value);
        matches.push({
          value, completion: command.value + ' ' + value,
          desc: spec ? [spec.desc, spec.label].filter(Boolean).join(' ') :
            value === '--help' ? 'Show command help' : command.value + ' ' + command.args,
          acceptsPayload: spec ? !!spec.label : command.args.includes(value + ' <') || value === '--import' || command.value === '/watch',
        });
      }
    } else if (/^\s*\/[a-z0-9-]*$/i.test(raw)) {
      const query = raw.trim().toLowerCase();
      const contains = [];
      for (const cmd of OVERLAY_SLASH_COMMANDS) {
        if (activeRequestId && !liveCommands.has(cmd.value)) {
          if (cmd.value === '/schedule' && cmd.value.startsWith(query)) {
            matches.push({ value: '/schedule --list', desc: 'Show scheduled tasks', runOnClick: true });
          }
          continue;
        }
        if (cmd.value.startsWith(query)) matches.push(cmd);
        else if (cmd.value.includes(query.slice(1)) || cmd.desc.toLowerCase().includes(query.slice(1))) contains.push(cmd);
      }
      matches.push(...contains);
    }
    if (!matches.length) { closeSlashMenu(); return; }
    const prevSelected = slashMenuMatches[slashMenuIndex]?.value || '';
    slashMenuMatches = matches;
    const prevIdx = prevSelected ? matches.findIndex((c) => c.value === prevSelected) : -1;
    slashMenuIndex = prevIdx >= 0 ? prevIdx : 0;
    slashMenuInput = inputEl;
    closeOpenChipMenu();
    renderSlashMenu();
  }

  function applySlashMenuSelection(index, { executeIfStandalone = false } = {}) {
    const cmd = slashMenuMatches[index];
    const targetInput = slashMenuInput;
    if (!cmd || !targetInput) return false;
    const fromOverlay = targetInput === ui?.followupInput;
    closeSlashMenu();
    const draft = targetInput.value.trim();
    const keepDraft = draft && !draft.startsWith('/');
    if (!keepDraft && executeIfStandalone && cmd.runOnClick) {
      targetInput.value = cmd.value;
      submitOverlayPrompt(targetInput, { fromOverlay });
      return true;
    }
    const prefix = cmd.completion || cmd.value;
    if (keepDraft && !draftPrefixes.has(prefix)) return false;
    targetInput.value = prefix + (cmd.acceptsPayload ? ' ' : '') + (keepDraft ? draft : '');
    focusNoScroll(targetInput);
    const end = targetInput.value.length;
    try { targetInput.setSelectionRange(end, end); } catch { /* ignore */ }
    return true;
  }

  function handleSlashMenuKeydown(e) {
    if (!ui?.slashMenu || ui.slashMenu.hidden || !slashMenuMatches.length || !slashMenuInput) {
      return false;
    }
    if (shadow?.activeElement !== slashMenuInput) return false;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveSlashMenuSelection(1);
      return true;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveSlashMenuSelection(-1);
      return true;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      applySlashMenuSelection(slashMenuIndex, { executeIfStandalone: false });
      return true;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      const selected = slashMenuMatches[slashMenuIndex];
      const typed = String(slashMenuInput.value || '').trim().toLowerCase();
      const completion = selected?.completion || selected?.value;
      if (typed === completion || (!slashMenuIndex && !completion?.startsWith(typed))) {
        closeSlashMenu();
        return false;
      }
      e.preventDefault();
      applySlashMenuSelection(slashMenuIndex, { executeIfStandalone: false });
      return true;
    }
    return false;
  }

  function clearLocalConversation() {
    pendingCommand = null;
    activeRequestId = null;
    inlineOverlayRun = false;
    streamedBuffer = '';
    syncFollowupButtonState();
    closeSlashMenu();
    closeOpenChipMenu();
    overlayTurns = [];
    lastQuestion = '';
    lastAnswer = '';
    lastError = '';
    clearPrompts();
    shareViewOpen = false;
    shareCreated = null;
    voiceDrafts.delete(ui?.barInput);
    voiceDrafts.delete(ui?.followupInput);
    if (ui?.barInput) ui.barInput.value = '';
    if (ui?.followupInput) ui.followupInput.value = '';
    clearAttachmentDraft();
    if (ui) {
      ui.bodyEl.textContent = '';
      ui.promptTitle.textContent = '';
      ui.resumeChip.hidden = true;
      renderAttachmentChips();
    }
  }

  async function resetOverlayConversation() {
    if (recoveryBusy) return;
    submitAfterRead = null;
    const response = await sendBg({ type: 'WB_OVERLAY_CLEAR' });
    if (!response?.ok) {
      lastError = response?.error || 'Could not clear this conversation.';
      setStage('overlay');
      return;
    }
    clearLocalConversation();
    updateActionBadges({ allowApi: false });
    setStage('bar');
  }

  // Read-only commands can inspect a live task without disturbing its
  // controls, the answer being streamed, or a pending clarification.
  async function inspectActiveRun(input, text) {
    const parsed = parseOverlaySlashCommand(text);
    if (!parsed) {
      showDictationBar({ mode: 'error', text: 'Send your draft after this step finishes.', autoHideMs: 3000 });
      return;
    }
    const key = text.toLowerCase().replace(/\s+/g, ' ');
    const help = parsed.kind === 'help';
    const card = element('section', 'wb-recovery wb-live-result');
    const result = element('div', 'wb-command-output', 'Working…');
    result.setAttribute('role', 'status');
    const actions = element('div', 'wb-recovery-actions');
    actions.append(actionButton('Dismiss', () => card.remove()));
    card.append(result, actions);
    ui.bodyEl.querySelector('.wb-live-result')?.remove();
    ui.bodyEl.append(card);
    ui.bodyEl.scrollTop = ui.bodyEl.scrollHeight;
    if (!help && !liveCommands.has(key)) {
      result.textContent = parsed.error || 'Wait for the task to finish. Available now: ' + [...liveCommands].join(', ');
      return;
    }
    input.value = '';
    if (help) {
      const cmd = parsed.command;
      result.textContent = cmd ? [cmd.value, cmd.args, '·', cmd.desc].filter(Boolean).join(' ')
        : 'Available during a task\n' + [...liveCommands].join('   ');
      return;
    }
    const response = await sendBg({ type: 'WB_OVERLAY_COMMAND', requestId: newRequestId(), text: key });
    if (card.isConnected) result.textContent = response.ok ? response.content : response.error || 'Command unavailable.';
  }

  function submitOverlayPrompt(inputEl, { fromOverlay = false } = {}) {
    if (recoveryBusy || pendingCommand) return;
    closeSlashMenu();
    const raw = String(inputEl?.value || '');
    const trimmed = raw.trim();
    const parsed = parseOverlaySlashCommand(trimmed, pendingAttachments.length > 0);
    if (parsed?.kind === 'options') {
      inputEl.value = '';
      voiceDrafts.delete(inputEl);
      openOptions(parsed.view);
      return;
    }
    if (activeRequestId && /^\/record\s+--stop$/i.test(trimmed) && !api.runtime.getBrowserInfo) {
      inputEl.value = '';
      void stopRecording();
      return;
    }
    if (activeRequestId) {
      if (trimmed && fromOverlay) void inspectActiveRun(inputEl, trimmed);
      return;
    }
    if (attachmentReads && trimmed.toLowerCase() !== '/reset') {
      const requestedMode = mode;
      submitAfterRead = () => {
        if (activeDraftInput() === inputEl && inputEl.value === raw && mode === requestedMode) {
          submitOverlayPrompt(inputEl, { fromOverlay });
        }
      };
      return;
    }
    const attachments = pendingAttachments.slice();
    if (!trimmed && attachments.length === 0) return;

    voiceDrafts.delete(inputEl);
    if (parsed) {
      if (parsed.kind === 'draft') {
        inputEl.value = parsed.cmd + ' ';
        focusNoScroll(inputEl);
        return;
      }
      if (parsed.kind === 'reset') {
        if (inputEl) inputEl.value = '';
        void resetOverlayConversation();
        return;
      }
      if (parsed.kind === 'research') {
        inputEl.value = '';
        void startRun(trimmed, 'ask', { research: true, fromOverlay });
        return;
      }
      if (parsed.kind === 'local_mode') {
        if (inputEl) inputEl.value = '';
        if (!parsed.payload && attachments.length === 0) {
          setMode(parsed.mode);
          focusNoScroll(inputEl);
          return;
        }
        void startRun(parsed.runText, parsed.mode, {
          displayQuestion: parsed.displayQuestion || trimmed,
          foreground: parsed.cmd === '/foreground',
          attachments,
          fromOverlay,
        });
        return;
      }
      inputEl.value = '';
      if (parsed.error && /^\/import(?:\s|$)/i.test(trimmed)) return submitCommand('/import', parsed);
      submitCommand(parsed.kind === 'workflow' ? '/workflow --run ' + parsed.id : trimmed, parsed);
      return;
    }

    if (inputEl) inputEl.value = '';
    void startRun(trimmed, mode, {
      attachments,
      fromOverlay,
    });
  }

  function syncFollowupButtonState() {
    if (!ui?.followupSend) return;
    const isInlineStreaming = Boolean(inlineOverlayRun && activeRequestId);
    ui.followupInput.placeholder = isInlineStreaming ? 'Type / for commands while WebBrain works…' : 'Ask a follow-up or instruct WebBrain…';
    ui.followupSend.disabled = Boolean(pendingCommand || (activeRequestId && !isInlineStreaming));
    ui.followupSend.classList.toggle('is-stop', isInlineStreaming);
    const sendLabel = mode === 'act' ? 'Act' : (mode === 'ask' ? 'Ask' : 'Send follow-up');
    const label = isInlineStreaming ? 'Stop generating' : sendLabel;
    ui.followupSend.title = label + (isInlineStreaming ? ' (Esc)' : ' (Enter)');
    ui.followupSend.setAttribute('aria-label', label);
    ui.followupSend.replaceChildren(isInlineStreaming
      ? makeIconSvg(16, [['rect', { x: 5, y: 5, width: 14, height: 14, rx: 2, fill: 'currentColor' }]])
      : makeSendIcon());
  }

  function setMode(next) {
    mode = normalizeOverlayMode(next, 'auto');
    if (!ui) return;
    ui.modeSelect.value = mode;
    for (const button of ui.modeButtons) {
      const selected = button.value === mode;
      button.tabIndex = selected ? 0 : -1;
      button.classList.toggle('is-on', selected);
      button.setAttribute('aria-checked', String(selected));
      const item = ui.followupModeItems[button.value];
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-checked', String(selected));
      if (selected) ui.followupModeLabel.textContent = button.textContent;
    }
    ui.followupModeBtn.title = mode === 'auto'
      ? 'Auto mode — answers inline or acts on the page automatically'
      : (mode === 'ask' ? 'Ask mode — read-only questions inline' : 'Act mode — interact with the page');
    syncFollowupButtonState();
  }

  function handleBarKeydown(e) {
    if (stage !== 'bar') return;
    // Chromium can implicitly submit the form on Enter in a closed select.
    if (shadow.activeElement === ui.modeSelect && e.key === 'Enter') {
      e.preventDefault();
      if (e.isTrusted && !e.repeat) ui.modeSelect.showPicker?.();
      return;
    }
    if (openChipMenu === ui.barMenu) {
      if (e.key === 'Tab') {
        closeOpenChipMenu();
        focusNoScroll(ui.moreBtn);
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        const first = e.key === 'Home' || (e.key !== 'End' && shadow.activeElement === ui.sidepanelBtn);
        focusNoScroll(first ? ui.themeBtn : ui.sidepanelBtn);
      }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const buttons = ui.modeButtons;
    const isSelect = shadow.activeElement === ui.modeSelect;
    const index = isSelect ? ui.modeSelect.selectedIndex : buttons.indexOf(shadow.activeElement);
    if (index < 0 || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const rtl = getComputedStyle(shadow.activeElement).direction === 'rtl';
    const forward = e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const next = e.key === 'Home' ? 0
      : e.key === 'End' ? buttons.length - 1
        : (index + (forward ? 1 : -1) + buttons.length) % buttons.length;
    setMode(buttons[next].value);
    if (!isSelect) focusNoScroll(buttons[next]);
  }

  // An effect can be the only in-page UI, even when the command bar is disabled.
  // Keep its host free of focusable controls until a user opens the overlay.
  function ensureHost() {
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
    rootEl.setAttribute('data-bar-blur', inPageOverlayBlur);
    rootEl.setAttribute('data-thinking-edge', 'bottom');
    shadow.appendChild(rootEl);
    (document.documentElement || document.body)?.appendChild(host);
  }

  function ensureSurface() {
    ensureHost();
    if (ui) return;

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
    resumeChip.setAttribute('aria-haspopup', 'dialog');
    resumeChip.append('Last answer', makeIconSvg(15, [
      ['path', { d: 'M12 20V4M5 11l7-7 7 7' }],
    ], '2.25'));
    resumeChip.addEventListener('click', () => setStage('overlay'));

    const barForm = document.createElement('form');
    barForm.className = 'wb-bar-shell';

    const barMark = document.createElement('span');
    barMark.className = 'wb-mark-badge';
    barMark.appendChild(makeBrandLogoEl());

    const barInput = document.createElement('input');
    barInput.type = 'text';
    barInput.className = 'wb-bar-input';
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
    modePill.setAttribute('role', 'radiogroup');
    modePill.setAttribute('aria-label', 'Mode');
    const modeButtons = MODE_OPTIONS.map(([key, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('role', 'radio');
      button.value = key;
      button.textContent = label;
      button.addEventListener('click', () => setMode(key));
      return button;
    });
    modePill.append(...modeButtons);

    const modeSelectWrap = document.createElement('div');
    modeSelectWrap.className = 'wb-mode-select';
    const modeSelect = document.createElement('select');
    modeSelect.setAttribute('aria-label', 'Mode');
    for (const [key, label] of MODE_OPTIONS) modeSelect.add(new Option(label, key));
    modeSelect.addEventListener('change', () => setMode(modeSelect.value));
    modeSelectWrap.append(modeSelect, makeIconSvg(14, [['path', { d: 'M6 9l6 6 6-6' }]]));
    // Transfer focus before hiding the old control drops it back onto the page.
    const narrowBar = window.matchMedia(NARROW_BAR);
    const syncModeControl = () => {
      const focused = shadow.activeElement === modeSelect || modePill.contains(shadow.activeElement);
      modeSelectWrap.hidden = !narrowBar.matches;
      modePill.hidden = narrowBar.matches;
      if (focused) focusNoScroll(narrowBar.matches ? modeSelect : modeButtons[modeSelect.selectedIndex]);
    };
    syncModeControl();
    narrowBar.addEventListener('change', syncModeControl);

    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'wb-icon-btn';

    const sidepanelBtn = document.createElement('button');
    sidepanelBtn.type = 'button';
    sidepanelBtn.className = 'wb-icon-btn';
    sidepanelBtn.title = 'Open full Side Panel';
    sidepanelBtn.dataset.label = sidepanelBtn.title;
    sidepanelBtn.setAttribute('aria-label', 'Open full Side Panel');
    sidepanelBtn.appendChild(makeSidePanelIcon());

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'wb-send-btn';
    sendBtn.title = 'Send (Enter)';
    sendBtn.setAttribute('aria-label', 'Send');
    sendBtn.appendChild(makeSendIcon());

    const barCloseBtn = document.createElement('button');
    barCloseBtn.type = 'button';
    barCloseBtn.className = 'wb-icon-btn';
    barCloseBtn.title = 'Close WebBrain bar (Esc)';
    barCloseBtn.setAttribute('aria-label', 'Close WebBrain bar');
    barCloseBtn.appendChild(makeIconSvg(14, [
      ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
      ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
    ]));

    const barModel = settingsTrigger('model');
    const chatModel = settingsTrigger('model');
    const barGear = settingsTrigger('settings');
    const chatGear = settingsTrigger('settings');
    const barInputTools = element('div', 'wb-bar-input-tools');
    barInputTools.append(attachBtn, micBtn, barModel);
    barForm.append(barMark, barInput, modeSelectWrap, modePill, sendBtn, barInputTools, fileInput);

    const barUtilities = document.createElement('div');
    barUtilities.className = 'wb-bar-utilities';
    barUtilities.setAttribute('role', 'group');
    barUtilities.setAttribute('aria-label', 'WebBrain controls');
    const moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'wb-icon-btn';
    moreBtn.title = 'More options';
    moreBtn.setAttribute('aria-label', moreBtn.title);
    moreBtn.setAttribute('aria-haspopup', 'menu');
    moreBtn.setAttribute('aria-expanded', 'false');
    moreBtn.appendChild(makeIconSvg(18, [5, 12, 19].map(cx =>
      ['circle', { cx, cy: 12, r: 1.7, fill: 'currentColor', stroke: 'none' }])));
    const barMenu = document.createElement('div');
    barMenu.className = 'wb-chip-menu';
    barMenu.setAttribute('role', 'menu');
    barMenu.setAttribute('aria-label', 'More options');
    barMenu.hidden = true;

    const bindPrismPointer = (el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        if (!rect.width) return;
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const deg = Math.round(-25 + ratio * 120);
        el.style.setProperty('--wb-prism-angle', `${deg}deg`);
      });
    };

    const slashMenu = document.createElement('div');
    slashMenu.className = 'wb-slash-menu';
    slashMenu.id = 'wb-slash-menu';
    slashMenu.setAttribute('role', 'listbox');
    slashMenu.setAttribute('aria-label', 'Slash commands');
    slashMenu.hidden = true;

    const barPrism = document.createElement('div');
    barPrism.className = 'wb-bar-prism';
    barPrism.append(slashMenu, barForm);
    bindPrismPointer(barPrism);

    const barRow = document.createElement('div');
    barRow.className = 'wb-bar-row';
    barRow.appendChild(barPrism);
    const badges = [element('div', 'wb-badges'), element('div', 'wb-badges')];
    for (const group of badges) group.hidden = true;
    const permissionNotes = [0, 1].map(() => {
      const note = control('Restore permission prompts', 'wb-permission-note',
        () => void loadQuickSettings({ key: 'permissionGate', value: true }));
      note.textContent = 'Permissions off';
      note.hidden = true;
      return note;
    });
    dock.append(badges[0], barRow, permissionNotes[0]);

    // ── State 2: Thinking Capsule (open the conversation) ──
    const thinkingStack = document.createElement('div');
    thinkingStack.className = 'wb-thinking-stack';

    const thinkingPill = document.createElement('div');
    thinkingPill.className = 'wb-thinking-pill';
    thinkingPill.setAttribute('role', 'status');
    thinkingPill.setAttribute('aria-live', 'polite');

    const thinkingMainBtn = document.createElement('button');
    thinkingMainBtn.type = 'button';
    thinkingMainBtn.className = 'wb-thinking-main';
    thinkingMainBtn.title = 'View chat in the side panel';
    thinkingMainBtn.setAttribute('aria-label', thinkingMainBtn.title);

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
    thinkingHandoff.textContent = 'View chat';

    thinkingMainBtn.append(brainCanvas, thinkingLabel, thinkingStep, thinkingHandoff);

    const stopBtn = document.createElement('button');
    stopBtn.type = 'button';
    stopBtn.className = 'wb-stop-btn';
    stopBtn.textContent = 'Stop · Esc';

    thinkingPill.append(thinkingMainBtn, stopBtn);
    const thinkingPrism = document.createElement('div');
    thinkingPrism.className = 'wb-thinking-prism';
    thinkingPrism.appendChild(thinkingPill);
    thinkingStack.append(thinkingPrism);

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

    const headerButton = (label, icon, title = label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = title;
      button.setAttribute('aria-label', label);
      button.appendChild(icon);
      const caption = document.createElement('span');
      caption.textContent = label;
      button.appendChild(caption);
      return button;
    };
    const copyIcon = makeIconSvg(15, [
      ['rect', { x: 8, y: 8, width: 13, height: 13, rx: 2 }],
      ['path', { d: 'M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2' }],
    ]);
    const copyBtn = headerButton('Copy', copyIcon, 'Copy response');
    const shareBtn = headerButton('Share', makeIconSvg(15, [
      ['path', { d: 'M16 9h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h3M12 15V2m-5 5 5-5 5 5' }],
    ]), 'Create an unlisted share link for this response');
    const newChatBtn = headerButton('New chat', makeIconSvg(16, [
      ['path', { d: 'M4 12h16M12 4v16' }],
    ]), 'Clear conversation for this tab');
    const pinBtn = headerButton('Side panel', makeSidePanelIcon(), 'Open full Side Panel');
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wb-close';
    closeBtn.title = 'Close (Esc)';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.appendChild(makeIconSvg(17, [['path', { d: 'M6 6l12 12M6 18 18 6' }]]));

    headerActions.append(copyBtn, shareBtn, newChatBtn, chatGear, pinBtn, closeBtn);
    header.append(overlayMark, promptTitle, headerActions);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'wb-overlay-body';

    const footer = document.createElement('footer');
    footer.className = 'wb-overlay-footer';

    const followupAttachRow = document.createElement('div');
    followupAttachRow.className = 'wb-attach-row';
    followupAttachRow.hidden = true;

    const followupForm = document.createElement('form');
    followupForm.className = 'wb-followup-row';
    const followupInput = document.createElement('input');
    followupInput.type = 'text';
    followupInput.placeholder = 'Ask a follow-up or instruct WebBrain…';
    followupInput.setAttribute('aria-label', 'Ask a follow-up or instruct WebBrain');
    followupInput.autocomplete = 'off';

    const followupAttachBtn = document.createElement('button');
    followupAttachBtn.type = 'button';
    followupAttachBtn.className = 'wb-icon-btn';
    followupAttachBtn.title = 'Attach file or image';
    followupAttachBtn.setAttribute('aria-label', 'Attach file or image');
    followupAttachBtn.appendChild(makeIconSvg(14, [
      ['path', { d: 'M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48' }],
    ]));

    const followupMicBtn = document.createElement('button');
    followupMicBtn.type = 'button';
    followupMicBtn.className = 'wb-icon-btn';
    followupMicBtn.title = `Voice input (${VOICE_SHORTCUT_HINT})`;
    followupMicBtn.setAttribute('aria-label', `Voice input (${VOICE_SHORTCUT_HINT})`);
    followupMicBtn.setAttribute('aria-pressed', 'false');
    followupMicBtn.appendChild(makeIconSvg(14, [
      ['rect', { x: '9', y: '2', width: '6', height: '12', rx: '3' }],
      ['path', { d: 'M5 10a7 7 0 0 0 14 0' }],
      ['line', { x1: '12', y1: '17', x2: '12', y2: '22' }],
      ['line', { x1: '9', y1: '22', x2: '15', y2: '22' }],
    ]));

    const followupModeWrap = document.createElement('div');
    followupModeWrap.className = 'wb-mode-dropdown-wrap';
    const followupModeBtn = document.createElement('button');
    followupModeBtn.type = 'button';
    followupModeBtn.className = 'wb-mode-dropdown-btn';
    followupModeBtn.setAttribute('aria-haspopup', 'menu');
    followupModeBtn.setAttribute('aria-expanded', 'false');
    const followupModeLabel = document.createElement('span');
    followupModeLabel.textContent = 'Auto';
    const followupModeChev = document.createElement('span');
    followupModeChev.className = 'wb-chip-chevron';
    followupModeChev.textContent = '▾';
    followupModeBtn.append(followupModeLabel, followupModeChev);

    const followupModeMenu = document.createElement('div');
    followupModeMenu.className = 'wb-mode-menu';
    followupModeMenu.setAttribute('role', 'menu');
    followupModeMenu.hidden = true;
    const followupModeItems = {};
    for (const [mKey, mLabel, mSub] of MODE_OPTIONS) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `wb-mode-menu-item${mKey === 'auto' ? ' is-selected' : ''}`;
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', mKey === 'auto' ? 'true' : 'false');
      const left = document.createElement('span');
      left.textContent = mLabel;
      const right = document.createElement('span');
      right.className = 'wb-mode-menu-sub';
      right.textContent = mSub;
      item.append(left, right);
      followupModeItems[mKey] = item;
      followupModeMenu.appendChild(item);
    }
    followupModeWrap.append(followupModeMenu, followupModeBtn);

    const followupSend = document.createElement('button');
    followupSend.type = 'submit';
    followupSend.className = 'wb-send-btn wb-followup-send';
    followupForm.append(followupInput, followupAttachBtn, followupMicBtn, chatModel, followupModeWrap, followupSend);
    for (const input of [barInput, followupInput]) {
      input.setAttribute('role', 'combobox');
      input.setAttribute('aria-controls', slashMenu.id);
      input.setAttribute('aria-autocomplete', 'list');
      input.setAttribute('aria-expanded', 'false');
    }
    footer.append(followupAttachRow, followupForm, permissionNotes[1]);

    const middle = element('div', 'wb-chat-middle');
    const options = element('section', 'wb-options');
    options.setAttribute('role', 'dialog');
    middle.append(bodyEl);
    card.append(header, badges[1], middle, footer);
    scrim.appendChild(card);

    rootEl.prepend(dock, thinkingStack, scrim);

    const compactBar = window.matchMedia(COMPACT_BAR);
    ui = {
      barGear, chatGear, barModel, chatModel, options, middle, badges, permissionNotes,
      triggers: [barGear, chatGear, barModel, chatModel],
      dock, dictationBar, dictationText, dictationActions,
      compactBar, attachRow, starterRow, resumeChip, barPrism, slashMenu, barForm, barInput, fileInput, attachBtn, micBtn,
      modeButtons, modeSelect, themeBtn, sidepanelBtn, barCloseBtn, moreBtn, barMenu,
      thinkingStack, thinkingPill, thinkingMainBtn, thinkingLabel, thinkingStep, thinkingHandoff, stopBtn,
      scrim, card, promptTitle, copyBtn, shareBtn, newChatBtn, pinBtn, closeBtn,
      bodyEl, footer, followupAttachRow, followupForm, followupInput, followupAttachBtn, followupMicBtn,
      followupModeBtn, followupModeLabel, followupModeMenu, followupModeItems, followupSend,
    };
    // Keep the same input, draft, attachments and control handlers across resizes.
    const mountBarLayout = () => {
      const compact = compactBar.matches;
      barInput.placeholder = compact ? 'Ask WebBrain…' : 'Ask or instruct WebBrain on this page…';
      const hadUtilityFocus = barUtilities.contains(shadow.activeElement);
      if (openChipMenu && dock.contains(openChipMenu)) closeOpenChipMenu();
      for (const btn of [themeBtn, sidepanelBtn]) {
        btn.className = compact ? 'wb-chip-menu-item' : 'wb-icon-btn';
        if (compact) btn.setAttribute('role', 'menuitem');
        else btn.removeAttribute('role');
      }
      if (compact) {
        barMenu.append(themeBtn, sidepanelBtn);
        barUtilities.replaceChildren(barGear, moreBtn, barMenu, barCloseBtn);
        barForm.prepend(attachRow, starterRow);
        barForm.appendChild(barUtilities);
      } else {
        barUtilities.replaceChildren(barGear, sidepanelBtn, barCloseBtn);
        barRow.before(attachRow, starterRow);
        barRow.appendChild(barUtilities);
      }
      mountDictationBarForStage();
      if (!suggestedActions.length) renderSuggestedActionChips(DEFAULT_SUGGESTIONS);
      if (hadUtilityFocus) focusNoScroll(compact ? moreBtn : barGear);
    };
    mountBarLayout();
    compactBar.addEventListener('change', mountBarLayout);
    renderThemeButtonIcon();

    // ── Interactions ──
    followupModeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleChipMenu(followupModeMenu, followupModeBtn);
    });
    for (const [mKey, item] of Object.entries(followupModeItems)) {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        setMode(mKey);
        closeOpenChipMenu();
        focusNoScroll(followupInput);
      });
    }
    setMode(mode);

    attachBtn.addEventListener('click', () => fileInput.click());
    followupAttachBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      void addOverlayFiles(fileInput.files);
      fileInput.value = '';
    });
    const wireFileDropAndPaste = (inputEl, formEl) => {
      inputEl.addEventListener('paste', (e) => {
        const files = Array.from(e.clipboardData?.files || []);
        if (files.length) {
          e.preventDefault();
          void addOverlayFiles(files);
        }
      });
      formEl.addEventListener('dragover', (e) => {
        if (e.dataTransfer?.types?.includes('Files')) {
          e.preventDefault();
          formEl.classList.add('is-dragover');
        }
      });
      formEl.addEventListener('dragleave', () => formEl.classList.remove('is-dragover'));
      formEl.addEventListener('drop', (e) => {
        formEl.classList.remove('is-dragover');
        const files = Array.from(e.dataTransfer?.files || []);
        if (files.length) {
          e.preventDefault();
          void addOverlayFiles(files);
        }
      });
    };
    wireFileDropAndPaste(barInput, barForm);
    wireFileDropAndPaste(followupInput, followupForm);

    micBtn.addEventListener('click', toggleVoiceDictation);
    followupMicBtn.addEventListener('click', toggleVoiceDictation);

    moreBtn.addEventListener('click', () => {
      closeSlashMenu();
      toggleChipMenu(barMenu, moreBtn);
      if (!barMenu.hidden) focusNoScroll(themeBtn);
    });
    themeBtn.addEventListener('click', () => {
      themePreference = themePreference === 'auto' ? 'dark' : (themePreference === 'dark' ? 'light' : 'auto');
      applyTheme(true);
      if (quickSettings) void loadQuickSettings({ key: 'theme', value: themePreference === 'auto' ? 'system' : themePreference });
      if (openChipMenu === barMenu) {
        closeOpenChipMenu();
        focusNoScroll(moreBtn);
      }
    });

    const openSidePanel = () => handOffToSidePanel();
    sidepanelBtn.addEventListener('click', openSidePanel);
    pinBtn.addEventListener('click', openSidePanel);
    // A pointer click here must not blur a page field the agent is typing into.
    thinkingMainBtn.addEventListener('mousedown', e => e.preventDefault());
    thinkingMainBtn.addEventListener('click', openSidePanel);
    barCloseBtn.addEventListener('click', () => setStage('idle'));

    shadow.addEventListener('pointerdown', (e) => {
      const path = e.composedPath ? e.composedPath() : [];
      if (settingsView && !path.includes(options) && !ui.triggers.some(trigger => path.includes(trigger))
          && (settingsView === 'model' || stage === 'bar')) closeOptions();
      if (openChipMenu && !path.includes(openChipMenu) && !(openChipTrigger && path.includes(openChipTrigger))) {
        closeOpenChipMenu();
      }
      if (ui?.slashMenu && !ui.slashMenu.hidden && !path.includes(ui.slashMenu) && !(slashMenuInput && path.includes(slashMenuInput))) {
        closeSlashMenu();
      }
    }, true);
    barInput.addEventListener('input', () => updateSlashMenu(barInput));
    followupInput.addEventListener('input', () => updateSlashMenu(followupInput));

    barForm.addEventListener('submit', (e) => {
      e.preventDefault();
      submitOverlayPrompt(barInput, { fromOverlay: false });
    });

    followupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (inlineOverlayRun && activeRequestId && e.submitter === followupSend) {
        abortActiveRun();
        return;
      }
      submitOverlayPrompt(followupInput, { fromOverlay: true });
    });

    stopBtn.addEventListener('click', abortActiveRun);
    closeBtn.addEventListener('click', () => {
      if (inlineOverlayRun && activeRequestId) abortActiveRun();
      setStage('idle');
    });
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim) {
        if (inlineOverlayRun && activeRequestId) abortActiveRun();
        setStage('idle');
      }
    });

    let copyTimer;
    copyBtn.addEventListener('click', () => {
      const textToCopy = lastAnswer || bodyEl.textContent || '';
      if (!textToCopy) return;
      navigator.clipboard?.writeText(textToCopy).then(() => {
        clearTimeout(copyTimer);
        copyBtn.firstElementChild.replaceWith(makeIconSvg(15, [['path', { d: 'M4 12l5 5L20 6' }]]));
        copyBtn.lastElementChild.textContent = 'Copied';
        copyBtn.setAttribute('aria-label', 'Copied');
        copyTimer = setTimeout(() => {
          copyBtn.firstElementChild.replaceWith(copyIcon);
          copyBtn.lastElementChild.textContent = 'Copy';
          copyBtn.setAttribute('aria-label', 'Copy');
        }, 1400);
      }).catch(() => {});
    });

    shareBtn.addEventListener('click', () => {
      if (!lastAnswer) return;
      shareViewOpen = !shareViewOpen;
      renderOverlayContent();
    });

    newChatBtn.addEventListener('click', () => {
      void resetOverlayConversation();
    });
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

  function appendRecovery(parent, turn) {
    const offer = turn.recovery;
    if (!offer) return;
    const card = document.createElement('section');
    card.className = 'wb-recovery';
    card.setAttribute('role', 'alert');
    const message = document.createElement('strong');
    message.textContent = offer.message || 'The task stopped before it could finish.';
    card.appendChild(message);

    if (offer.diagnostics) {
      const details = document.createElement('details');
      // Companion's bounded cooldown explanation includes the reset time.
      details.open = offer.code === 'model_cooldown';
      const summary = document.createElement('summary');
      summary.textContent = 'Technical details';
      const body = document.createElement('pre');
      body.textContent = String(offer.diagnostics).slice(0, 6000);
      details.append(summary, body);
      card.appendChild(details);
    }

    if (offer.retryMode !== null && offer.recoveryId && !activeRequestId && turn === overlayTurns.at(-1)) {
      if (['action_monitoring_relaxed', 'publication_without_audit'].includes(offer.retryMode)) {
        const note = document.createElement('div');
        note.className = 'wb-recovery-note';
        note.textContent = offer.retryMode === 'action_monitoring_relaxed'
          ? 'Retry relaxes page-change monitoring once for this task.'
          : 'Retry skips the publication audit once for this unchanged draft.';
        card.appendChild(note);
      }
      const actions = document.createElement('div');
      actions.className = 'wb-recovery-actions';
      for (const [choice, label] of [['give_up', 'Give up'], ['retry', 'Retry']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = choice === 'retry' ? 'wb-recovery-retry' : 'wb-action-pill';
        button.dataset.recoveryChoice = choice;
        button.textContent = label;
        button.addEventListener('click', event => {
          if (!event.isTrusted || !button.isConnected || stage !== 'overlay' || activeRequestId) return;
          void resolveRecovery(turn, choice);
        });
        actions.appendChild(button);
      }
      card.appendChild(actions);
    }
    parent.appendChild(card);
  }

  async function resolveRecovery(turn, choice) {
    const offer = turn.recovery;
    if (!offer || turn !== overlayTurns.at(-1) || recoveryBusy) return;
    const requestId = newRequestId();
    const payload = {
      type: 'WB_OVERLAY_RECOVER', requestId, choice,
      recoveryId: offer.recoveryId, failedRequestId: turn.requestId,
    };
    if (choice === 'retry') {
      // Continue the agent's saved task. Never submit the prompt or its files again.
      activeRequestId = requestId;
      replacingStream = false;
      streamedBuffer = '';
      stepCount = 0;
      lastError = '';
      lastAnswer = '';
      clearPrompts();
      shareCreated = null;
      Object.assign(turn, { requestId, answer: '', error: '', streaming: true, recovery: null });
      ui.thinkingLabel.textContent = 'Retrying…';
      ui.thinkingStep.textContent = '';
      setStage('thinking');
      finishRun(requestId, await sendBg(payload));
      return;
    }

    recoveryBusy = true;
    for (const button of ui.bodyEl.querySelectorAll('[data-recovery-choice]')) button.disabled = true;
    const res = await sendBg(payload);
    recoveryBusy = false;
    if (turn !== overlayTurns.at(-1) || turn.recovery !== offer) return;
    turn.recovery = null;
    if (!res?.ok) turn.error = lastError = res?.error || 'This recovery is no longer available.';
    renderOverlayContent({ scrollToBottom: true });
    focusNoScroll(ui.followupInput);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function actionButton(label, onClick, primary = false) {
    const button = element('button', primary ? 'wb-recovery-retry' : 'wb-action-pill', label);
    button.type = 'button';
    button.addEventListener('click', e => {
      if (e.isTrusted && button.isConnected && stage === 'overlay') onClick();
    });
    return button;
  }

  function editDraft(text) {
    const field = ui.followupInput;
    if (field.value && field.value !== text) {
      showDictationBar({ mode: 'error', text: 'Finish or clear your draft first.', autoHideMs: 3500 });
    } else {
      field.value = text;
      field.setSelectionRange(text.length, text.length);
    }
    focusNoScroll(field);
  }

  function appendError(parent, message, turn) {
    const banner = element('div', 'wb-error-banner');
    banner.setAttribute('role', 'alert');
    banner.append(element('span', '', message));
    if (turn?.question && turn === overlayTurns.at(-1) && !activeRequestId) {
      const edit = actionButton('Edit', () => editDraft(turn.question));
      edit.dataset.editPrompt = '';
      banner.append(edit);
    }
    parent.append(banner);
  }

  function downloadConversation() {
    const text = overlayTurns.filter(turn => !turn.command)
      .map(turn => '## ' + turn.question + '\n\n' + (turn.answer || turn.error || '')).join('\n\n');
    if (!text) throw Error('There are no chat messages to export yet.');
    const link = element('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    link.download = 'webbrain-chat.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  function stageCapture(result, fullPage) {
    const mimeType = /^data:(image\/(?:jpeg|png));base64,/i.exec(result.dataUrl)?.[1];
    const size = Math.ceil(result.dataUrl.length * 0.75);
    if (!mimeType || result.redactionUnavailable) throw Error('Could not prepare a private screenshot.');
    if (size > 16 * 1024 * 1024 || pendingAttachments.length >= 6) {
      throw Error('Attachment limit reached. Use up to six files and screenshots under 16 MB.');
    }
    // Keep the same capture-time privacy data and source tag as the side panel.
    pendingAttachments.push({
      kind: 'image', source: 'slash_screenshot', name: 'screenshot.' + mimeType.split('/')[1],
      mimeType, size, dataUrl: result.dataUrl, capturedAt: Date.now(), fullPage,
      redactionSnapshotReady: result.redactionSnapshotReady === true,
      redactionSnapshot: result.redactionSnapshot, captureBounds: result.captureBounds,
      modelRedactionReady: result.modelRedactionReady === true, modelDataUrl: result.modelDataUrl,
    });
    renderAttachmentChips();
  }

  async function runCommand(turn, extra = {}, sourceText = turn.question) {
    if (pendingCommand || activeRequestId || turn !== overlayTurns.at(-1)) return;
    pendingCommand = turn;
    syncFollowupButtonState();
    turn.answer = turn.command.kind === 'review' ? 'Review the request in the WebBrain window.' : 'Working…';
    turn.error = '';
    turn.confirmationId = null;
    turn.schedule = null;
    const { cmd, payload } = turn.command;
    let secureWorkflow;
    const capture = cmd === '/screenshot' || cmd === '/print';
    if (capture) host.style.setProperty('visibility', 'hidden', 'important');
    else renderOverlayContent({ scrollToBottom: true });
    try {
      if (capture) await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (pendingCommand !== turn) return;
      if (cmd === '/print') {
        window.print();
        turn.answer = 'Print dialog opened.';
      } else if (cmd === '/export' && turn.command.kind === 'command') {
        downloadConversation();
        turn.answer = 'Chat exported as Markdown.';
      } else if (cmd === '/prompts') {
        const rows = (await api.storage.local.get('wbSavedPrompts')).wbSavedPrompts || [];
        const query = payload.toLowerCase();
        turn.library = rows.slice(0, 50).filter(row =>
          typeof row?.name === 'string' && typeof row.text === 'string' && row.text.length <= 8000
          && (row.name + ' ' + row.text).toLowerCase().includes(query));
        turn.answer = turn.library.length ? 'Choose a prompt to insert and review.' : 'No matching saved prompts.';
      } else {
        const type = turn.command.kind === 'action' ? 'WB_OVERLAY_ACTION' : 'WB_OVERLAY_COMMAND';
        const result = await sendBg({ type, requestId: turn.requestId, text: sourceText, ...extra });
        if (pendingCommand !== turn || turn !== overlayTurns.at(-1)) return;
        if (result?.confirm && result.confirmationId) {
          turn.confirmationId = result.confirmationId;
          turn.answer = result.confirm;
        } else if (!result?.ok) {
          throw Error(result?.error || 'The command could not be completed.');
        } else if (turn.command.kind === 'workflow' && result.workflowHandle) {
          if (result.workflowId !== turn.command.id || attachmentReads || pendingAttachments.length) {
            throw Error('Review the workflow again without attachments.');
          }
          secureWorkflow = { workflowId: result.workflowId, workflowUpdatedAt: result.workflowUpdatedAt, workflowHandle: result.workflowHandle };
          turn.answer = 'Workflow approved.';
        } else if (turn.command.kind === 'workflow' && !result.content) {
          const workflow = result.workflow;
          if (workflow?.id !== turn.command.id) throw Error('Workflow unavailable.');
          turn.workflow = workflow;
          turn.answer = 'Run saved workflow “' + workflow.name + '”';
        } else if (cmd === '/screenshot') {
          stageCapture(result, !!payload);
          turn.answer = 'Screenshot attached. Send a follow-up to use it.';
        } else {
          turn.answer = result.content || 'Done.';
          if ((cmd === '/compact' || cmd === '/dangerously-skip-permissions') && result.prompt) turn.followup = result.prompt;
          if (cmd === '/record') updateActionBadges({ recording: !!result.recording, showBanner: result.showBanner });
          if (cmd === '/allow-api' && result.allowApi) {
            updateActionBadges({ allowApi: true });
            if (result.followup) turn.followup = result.followup;
          }
          if (['/dangerously-skip-permissions', '/import', '/profile', '/verbose', '/vision'].includes(cmd)) void loadQuickSettings();
        }
      }
    } catch (error) {
      turn.answer = '';
      turn.error = error.message;
    } finally {
      if (capture && !hiddenForToolUse && hostLayerNeeded()) host.style.setProperty('visibility', 'visible', 'important');
      if (pendingCommand === turn) pendingCommand = null;
      syncFollowupButtonState();
    }
    if (turn !== overlayTurns.at(-1)) return;
    lastAnswer = turn.answer;
    lastError = turn.error;
    if (stage !== 'overlay') return;
    renderOverlayContent({ scrollToBottom: true });
    if (secureWorkflow) void startRun(turn.question, 'act', secureWorkflow);
    else if (turn.followup) void startRun(turn.followup, mode, { fromOverlay: true, attachments: pendingAttachments.slice() });
    else focusNoScroll(ui.followupInput);
  }

  function submitCommand(text, command) {
    if (pendingCommand || activeRequestId) return;
    // Commands are local transcript entries. Never add results such as
    // memories or scratch notes to agent history or the share sheet.
    const turn = { requestId: newRequestId(), question: text, command, answer: '', error: command.error || '' };
    if (command.kind === 'help') {
      const item = command.command;
      turn.answer = item?.research
        ? [item.desc + ' · ' + item.value + (item.requiresInput ? ' <topic>' : ''),
          ...item.options.map(o => [o.value, o.label, '—', o.desc].filter(Boolean).join(' '))].join('\n')
        : item ? item.desc + '\n' + [item.value, item.args].filter(Boolean).join(' ')
        : 'Slash commands\nChoose a command to put it in the composer. Add --help for details.';
    } else if (command.kind === 'review' && command.cmd === '/import') {
      // Never retain a configuration snapshot in the local transcript.
      turn.question = command.cmd;
    } else if (command.kind === 'schedule') {
      turn.schedule = command.payload;
      turn.answer = 'Schedule a task on this tab';
    }
    if (stage === 'bar' && ui.barInput.value && !ui.followupInput.value) {
      ui.followupInput.value = ui.barInput.value;
      ui.barInput.value = '';
    }
    overlayTurns.push(turn);
    overlayTurns = overlayTurns.slice(-20);
    lastQuestion = turn.question;
    lastAnswer = turn.answer;
    lastError = turn.error;
    shareViewOpen = false;
    shareCreated = null;
    setStage('overlay');
    if (['command', 'workflow', 'review', 'action'].includes(command.kind)) void runCommand(turn, {}, text);
  }

  function appendCommandControls(parent, turn) {
    if (turn !== overlayTurns.at(-1) || activeRequestId) return;
    const controls = element('div', 'wb-command-controls');
    if (turn.command?.kind === 'help' && !turn.command.command) {
      for (const cmd of OVERLAY_SLASH_COMMANDS) {
        const button = actionButton('', () => editDraft(cmd.value + (cmd.acceptsPayload ? ' ' : '')));
        button.className = 'wb-command-row';
        button.append(element('code', '', cmd.value), element('span', '', cmd.desc));
        controls.append(button);
      }
    }
    for (const row of turn.library || []) {
      controls.append(actionButton(row.name, () => editDraft(row.text)));
    }
    if (turn.confirmationId) {
      const grant = turn.command.cmd === '/allow-api';
      const record = turn.command.cmd === '/record';
      const cancel = actionButton('Cancel', () => {
        turn.confirmationId = null;
        turn.answer = lastAnswer = 'Cancelled.';
        renderOverlayContent({ scrollToBottom: true });
        focusNoScroll(ui.followupInput);
      });
      const confirm = actionButton(grant ? 'Allow for this chat' : record ? 'Start recording' : 'Confirm',
        () => runCommand(turn, { confirmationId: turn.confirmationId }), grant || record);
      if (grant || record) {
        const card = element('section', 'wb-recovery wb-approval');
        const buttons = element('div', 'wb-recovery-actions');
        buttons.append(cancel, confirm);
        const heading = element('strong', '', grant ? 'Allow API changes?' : 'Start recording?');
        if (grant) heading.prepend(makeIconSvg(17, [['path', { d: 'M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6zM8.5 12l2 2 5-5' }]]));
        card.append(heading, element('p', '', turn.answer));
        if (grant) card.append(element('div', 'wb-recovery-note', 'Clears on /reset'));
        card.append(buttons);
        controls.append(card);
      } else controls.append(cancel, confirm);
    }
    if (turn.workflow) {
      const workflow = turn.workflow;
      const form = element('form', 'wb-schedule wb-workflow');
      form.autocomplete = 'off';
      form.addEventListener('submit', e => e.preventDefault());
      const inputs = workflow.parameters.map(param => {
        const field = element('input');
        field.type = 'text';
        field.maxLength = 10000;
        field.required = param.required;
        field.autocomplete = 'off';
        const label = element('label', '', param.label || param.id);
        label.append(field);
        form.append(label);
        return [param.id, field];
      });
      form.append(actionButton('Run workflow', () => {
        if (attachmentReads || pendingAttachments.length) return showDictationBar({
          mode: 'error', text: 'Remove attachments before running a workflow.', autoHideMs: 3500,
        });
        if (!form.reportValidity()) return;
        const values = Object.fromEntries(inputs.map(([id, field]) => [id, field.value]));
        for (const [, field] of inputs) field.value = '';
        turn.workflow = null;
        void startRun(turn.question, 'act', {
          workflowId: workflow.id, workflowParameters: values, workflowUpdatedAt: workflow.updatedAt,
        });
      }, true));
      controls.append(form);
    }
    if (turn.schedule != null) {
      const form = element('form', 'wb-schedule wb-schedule-editor');
      const task = element('textarea');
      task.required = true;
      task.value = turn.schedule;
      task.setAttribute('aria-label', 'Task');
      task.placeholder = 'What should WebBrain do?';
      const delay = element('input');
      Object.assign(delay, { type: 'number', value: '5', min: '1', max: '10080', required: true });
      const repeat = element('input');
      Object.assign(repeat, { type: 'number', min: '1', max: '525600', placeholder: 'Once' });
      const runMode = element('select');
      for (const value of ['ask', 'act']) {
        const option = element('option', '', value === 'ask' ? 'Ask' : 'Act');
        option.value = value;
        runMode.append(option);
      }
      form.append(task);
      for (const [name, field] of [['Start in (min)', delay], ['Repeat every (min)', repeat], ['Mode', runMode]]) {
        const label = element('label', '', name);
        label.append(field);
        form.append(label);
      }
      const save = actionButton('Schedule', () => {
        if (!form.reportValidity() || !task.value.trim()) return;
        turn.question = lastQuestion = '/schedule ' + (task.value.trim().startsWith('--') ? '-- ' : '') + task.value.trim();
        void runCommand(turn, { schedule: {
          mode: runMode.value, after_seconds: delay.valueAsNumber * 60,
          ...(repeat.value ? { interval_minutes: repeat.valueAsNumber } : {}),
        } });
      }, true);
      form.addEventListener('submit', e => e.preventDefault());
      form.append(save);
      controls.append(form);
    }
    if (controls.childElementCount) parent.append(controls);
  }

  function clearPrompts() {
    prompts.clear();
    clearInterval(promptClock);
    promptClock = null;
  }

  function showActiveConversation() {
    if (!activeRequestId) return;
    inlineOverlayRun = true;
    shareViewOpen = false;
    setStage('overlay');
  }

  // A choice stays bound to its run and exact card, including while a reply
  // is in flight. The agent owns timeouts and consumes a choice only once.
  function handlePromptEvent(type, data) {
    const ids = { clarify: 'clarifyId', plan_review: 'planId', guard_supervision_notice: 'choiceId', upload_picker: 'pickerId' };
    if (Object.hasOwn(ids, type) && data[ids[type]]) {
      const existing = prompts.get(type);
      if (existing?.data[ids[type]] === data[ids[type]]) return true;
      prompts.set(type, { type, data, requestId: activeRequestId });
      showActiveConversation();
      return true;
    }
    const pending = prompts.get('clarify');
    if (type === 'clarify_timeout_extended' && pending && pending.data.clarifyId === data.clarifyId) {
      pending.data.deadlineTs = Math.max(pending.data.deadlineTs || 0, Number(data.deadlineTs) || 0);
      return true;
    }
    const resolved = { clarify_auto: 'clarify', plan_resolved: 'plan_review', guard_supervision_resolved: 'guard_supervision_notice' };
    if (Object.hasOwn(resolved, type)) {
      const key = resolved[type];
      const id = ids[key];
      if (data[id] && prompts.get(key)?.data[id] === data[id]) {
        prompts.delete(key);
        if (stage === 'overlay') renderOverlayContent({ scrollToBottom: true });
      }
      return true;
    }
    return false;
  }

  function restorePrompts(items) {
    clearPrompts();
    for (const item of items || []) handlePromptEvent(item.eventType, item.data || {});
  }

  async function respondToPrompt(prompt, fields) {
    const { type, requestId } = prompt;
    const current = () => activeRequestId === requestId && prompts.get(type) === prompt;
    if (prompt.sending || !current()) return;
    prompt.sending = true;
    for (const control of prompt.card.querySelectorAll('button, textarea')) control.disabled = true;
    const result = await sendBg({ type: 'WB_OVERLAY_RESPOND', requestId, ...fields });
    if (!current()) return;
    if (result?.ok || result?.accepted) {
      prompts.delete(type);
      const turn = overlayTurns.find(turn => turn.requestId === requestId);
      if (turn) turn.statusLabel = 'Continuing…';
    } else {
      prompt.sending = false;
      prompt.error = result?.error || 'The response could not be applied. Check whether this request is still active.';
    }
    if (stage === 'overlay') {
      renderOverlayContent({ scrollToBottom: true });
      focusNoScroll(ui.followupInput);
    }
  }

  function promptContext(data) {
    const submit = data.submitConfirmation;
    const mutation = data.mutationConfirmation;
    const recipient = data.recipientConfirmation;
    const step = data.unverifiedStepConfirmation;
    const research = data.researchEscalation;
    const changed = submit?.changedFields || [];
    const recipients = recipient?.recipients?.map(({ identity, role }) =>
      role === 'cc' || role === 'bcc' ? identity + ' (' + role.toUpperCase() + ')' : identity).filter(Boolean);
    return [
      data.reason, research?.request && (research.engine || 'ChatGPT') + ' ← ' + research.request,
      submit?.summary, changed.map(field => (field.label || 'Field') + ': ' + (field.value || '(blank)')).join('\n'),
      mutation?.item, mutation?.url, mutation?.dialog,
      recipient?.host, recipients?.length && 'Recipients: ' + recipients.join(', '),
      recipient?.reason === 'unrequested' && 'Check the recipients. Some were not requested.',
      recipient?.requested?.length && 'Requested recipients: ' + recipient.requested.join(', '),
      recipient?.message, step?.contentLabel !== 'hidden' && step?.content,
      data.downloadReadConfirmation?.url,
    ].filter(Boolean).join('\n');
  }

  function clarifyChoices(data) {
    const choices = [];
    for (const candidate of data.workflowHealing?.candidates || []) {
      if (!/^candidate_[0-4]$/.test(candidate.id)) continue;
      const t = candidate.target || {};
      choices.push([candidate.id, 'Use ' + [t.role, t.name || t.label || t.ariaLabel || t.placeholder, t.id || t.href].filter(Boolean).join(' · ')]);
    }
    const labels = data.modeConfirmation ? { ask: 'Stay in Ask', act: 'Switch to Act', dev: 'Switch to Dev' }
      : data.permission ? { once: 'Allow once', always: 'Always allow on ' + data.permission.host, deny: 'Don’t allow' }
      : data.recipientConfirmation ? { once: 'Send once', always: 'Allow all recipients for this task', deny: 'Don’t send' }
      : data.mutationConfirmation ? { once: 'Delete', deny: 'Don’t delete' }
      : data.submitConfirmation ? { once: 'Submit once', deny: 'Don’t submit' }
      : data.workflowHealing ? { deny: 'Keep original' }
      : data.downloadReadConfirmation ? { once: 'Read once', deny: 'Don’t read' }
      : data.videoLengthConfirmation ? { once: 'Generate video', deny: 'Cancel' }
      : data.promptKind !== 'clarify' ? { once: 'Continue once', deny: 'Decline' } : {};
    for (const value of data.options || []) {
      if (typeof value === 'string' && value.trim()) choices.push([value, Object.hasOwn(labels, value) ? labels[value] : value]);
    }
    return choices;
  }

  function appendPrompt(prompt) {
    const { data, type, requestId } = prompt;
    const card = prompt.card = element('section', 'wb-recovery wb-prompt-card');
    card.setAttribute('role', 'group');
    const actions = element('div', 'wb-recovery-actions');
    const title = element('strong');
    card.append(title);
    if (type === 'upload_picker') {
      title.textContent = 'Choose a file to upload';
      card.append(element('p', '', 'Select a file up to 25 MB for ' + (data.selector || 'this page') + '.'));
      const picker = element('input');
      picker.type = 'file';
      picker.hidden = true;
      const error = element('div', 'wb-error-banner');
      error.setAttribute('role', 'alert');
      error.hidden = true;
      const reply = { action: 'upload_picker_response', pickerId: data.pickerId };
      const choose = actionButton('Choose file…', () => picker.click(), true);
      picker.addEventListener('change', async e => {
        if (!e.isTrusted || !picker.isConnected || prompts.get(type) !== prompt || prompt.sending) return;
        const file = picker.files?.[0];
        if (!file) return;
        picker.value = '';
        choose.disabled = true;
        error.hidden = true;
        try {
          if (!file.size || file.size > 25 * 1024 * 1024) throw Error('Choose a nonempty file up to 25 MB.');
          const url = await readFileAsDataUrl(file);
          if (!picker.isConnected) return;
          await respondToPrompt(prompt, {
            ...reply, name: file.name, mimeType: file.type, size: file.size, base64: url.slice(url.indexOf(',') + 1),
          });
        } catch (err) {
          error.textContent = err?.message || 'Could not read the file. Choose another file.';
          error.hidden = false;
        } finally {
          choose.disabled = false;
        }
      });
      card.append(picker, error);
      actions.append(actionButton('Cancel', () => void respondToPrompt(prompt, { ...reply, cancelled: true })), choose);
    } else if (type === 'plan_review') {
      title.textContent = 'Review the plan';
      const plan = element('div', 'wb-plan-text');
      renderMarkdownSafe(plan, data.markdown || data.verboseMarkdown || '');
      card.append(plan);
      const editor = element('textarea');
      editor.setAttribute('aria-label', 'Edit plan');
      editor.value = prompt.draft ?? data.markdown ?? data.verboseMarkdown ?? '';
      editor.addEventListener('input', () => { prompt.draft = editor.value; });
      const edit = actionButton('Edit', () => {
        prompt.editing = true;
        plan.hidden = edit.hidden = true;
        editor.hidden = false;
        focusNoScroll(editor);
      });
      plan.hidden = edit.hidden = !!prompt.editing;
      editor.hidden = !prompt.editing;
      card.append(editor);
      actions.append(edit);
      for (const [decision, label] of [['reject', 'Cancel plan'], ['approve', 'Approve']]) {
        const button = actionButton(label, () => {
          if (decision === 'approve' && prompt.editing && !editor.value.trim()) return focusNoScroll(editor);
          void respondToPrompt(prompt, {
            action: 'plan_response', planId: data.planId, decision,
            editedText: decision === 'approve' && prompt.editing ? editor.value.trim() : '',
            markdownMode: data.markdown ? 'compact' : 'verbose',
          });
        }, decision === 'approve');
        button.dataset.planDecision = decision;
        actions.append(button);
      }
    } else if (type === 'guard_supervision_notice') {
      title.textContent = 'WebBrain paused an action for safety.';
      card.append(element('p', '', 'This choice applies only to the current run.'));
      for (const [decision, label] of [['keep', 'Keep guards on'], ['disable', 'Turn off guards for this run']]) {
        actions.append(actionButton(label, () => void respondToPrompt(prompt, {
          action: 'guard_supervision_response', choiceId: data.choiceId, decision,
        })));
      }
    } else {
      title.textContent = data.question || 'WebBrain needs your answer.';
      const context = promptContext(data);
      if (context) card.append(element('p', 'wb-prompt-context', context));
      const answer = (answer, source) => respondToPrompt(prompt, {
        action: 'clarify_response', clarifyId: data.clarifyId, answer, source,
      });
      for (const [value, label] of clarifyChoices(data)) {
        const option = actionButton(label, () => void answer(value, 'option'));
        option.dataset.clarifyOption = value;
        actions.append(option);
      }
      if ((!data.promptKind || data.promptKind === 'clarify') && !data.permission && !data.researchEscalation && !data.pendingReconciliation) {
        const field = element('textarea');
        field.rows = 2;
        field.placeholder = actions.childElementCount ? 'Or type a different answer…' : 'Type your answer…';
        field.setAttribute('aria-label', 'Your answer');
        field.value = prompt.draft || '';
        field.addEventListener('input', () => {
          prompt.draft = field.value;
          if (!data.deadlineTs || prompt.sending || Date.now() < prompt.nextActivity) return;
          prompt.nextActivity = Date.now() + Math.min(5000, Math.max(250, data.timeoutSec * 500));
          void sendBg({ type: 'WB_OVERLAY_RESPOND', requestId, action: 'clarify_input_activity', clarifyId: data.clarifyId });
        });
        prompt.field = field;
        prompt.submit = () => {
          if (field.value.trim()) void answer(field.value.trim(), 'text');
          else focusNoScroll(field);
        };
        const send = actionButton('Send answer', prompt.submit, true);
        send.dataset.clarifySend = '';
        actions.append(field, send);
      }
    }
    card.setAttribute('aria-label', title.textContent);
    if (data.deadlineTs) {
      prompt.timer = element('div', 'wb-recovery-note');
      card.append(prompt.timer);
    }
    if (prompt.error) card.append(element('div', 'wb-error-banner', prompt.error));
    card.append(actions);
    if (prompt.sending) for (const control of card.querySelectorAll('button, textarea')) control.disabled = true;
    ui.bodyEl.append(card);
  }

  function updatePromptTimers() {
    for (const { timer, type, data } of prompts.values()) {
      if (!timer) continue;
      const seconds = Math.max(0, Math.ceil((data.deadlineTs - Date.now()) / 1000));
      const action = type === 'plan_review' ? 'Plan starts automatically' : data.timeoutAnswer ? 'Automatic answer: ' + data.timeoutAnswer : 'Time remaining';
      timer.textContent = action + ' · ' + seconds + 's';
    }
  }

  function appendExcerptLinks(parent, url, excerpts) {
    const pages = new Map();
    for (const entry of excerpts.slice(0, 6)) {
      const { page, label } = entry || {};
      if (!Number.isSafeInteger(page) || page < 1
          || !['abstract', 'method', 'results table', 'results prose', 'discussion', 'conclusion'].includes(label)) continue;
      if (!pages.has(page)) pages.set(page, new Set());
      pages.get(page).add(label);
    }
    if (!pages.size) return;
    const line = element('div', 'wb-research-sources wb-paper-excerpts', 'PDF excerpts');
    for (const [page, labels] of pages) {
      line.append(' · ');
      appendWebLink(line, [...labels].join(', ') + ' p. ' + page, url.href + '#page=' + page);
    }
    parent.appendChild(line);
  }

  function appendResearchSources(parent, sources) {
    if (!Array.isArray(sources) || !sources.length) return;
    const list = document.createElement('ol');
    const openAlex = document.createElement('ol');
    const crossref = document.createElement('ol');
    const linked = new Set();
    for (const a of parent.querySelectorAll('.wb-turn-answer a')) {
      const href = a.href.toLowerCase();
      linked.add(href);
      // A model can abbreviate a DOI in the link label while keeping the
      // correct target. Only repair labels backed by a retrieved record.
      const label = a.textContent.trim();
      if (!/^10\.\d{4,9}\/\S+$/i.test(label) || !href.startsWith('https://doi.org/')
          || href === 'https://doi.org/' + label.toLowerCase()) continue;
      const work = sources.find(row => row?.access && typeof row.url === 'string' && row.url.toLowerCase() === href);
      if (work) a.textContent = work.url.slice('https://doi.org/'.length);
    }
    for (const row of sources) {
      if (typeof row?.url !== 'string' || !/^https?:\/\/[^\s\\]+$/i.test(row.url)) continue;
      let url;
      try { url = new URL(row.url); } catch { continue; }
      if (url.username || url.password || url.port) continue;
      const item = document.createElement('li');
      let destination = list;
      if (row.access) {
        if (!['abstract-only', 'metadata-only'].includes(row.access)
            || !/^https:\/\/(?:doi\.org\/10\.\d{4,9}\/[-._;()/:a-z0-9]{1,256}|openalex\.org\/W\d+)$/i.test(url.href)
            || linked.has(url.href.toLowerCase())) continue;
        if (row.index === 'Crossref' && (row.access !== 'metadata-only' || url.href !== row.url || url.hostname !== 'doi.org')) continue;
        destination = row.index === 'Crossref' ? crossref : openAlex;
        linked.add(url.href.toLowerCase());
        if (row.title) item.append(row.title + ' — ');
      }
      appendWebLink(item, url.href.replace(/^https?:\/\//i, ''), url.href);
      if (!row.access && !url.hash && Array.isArray(row.evidencePages)) {
        appendExcerptLinks(parent, url, row.evidencePages);
      }
      if (row.access) item.append(' (' + row.access + ')');
      destination.appendChild(item);
    }
    for (const [items, label] of [[openAlex, 'OpenAlex references'], [crossref, 'Crossref references'], [list, 'Public sources opened']]) {
      if (!items.childElementCount) continue;
      const details = element('details', 'wb-research-sources');
      details.append(element('summary', '', label + ' (' + items.childElementCount + ')'), items);
      parent.appendChild(details);
    }
  }

  const copyRestoreTimers = new WeakMap();

  // Copy and Share sit under the answer, as in the panel. The header icons act
  // on the whole conversation; these act on one turn.
  function appendAnswerActions(block, turn, isLastTurn) {
    const text = String(turn.answer || '').trim();
    if (!text || turn.command || turn.recovery) return;
    const row = element('div', 'wb-answer-actions');
    const copy = element('button', 'wb-answer-action', 'Copy');
    copy.type = 'button';
    copy.title = 'Copy this answer';
    copy.addEventListener('click', event => {
      if (!event.isTrusted || !copy.isConnected || stage !== 'overlay') return;
      void navigator.clipboard?.writeText(text).then(() => {
        clearTimeout(copyRestoreTimers.get(copy));
        copy.textContent = 'Copied';
        copy.classList.add('is-copied');
        copyRestoreTimers.set(copy, setTimeout(() => {
          copy.textContent = 'Copy';
          copy.classList.remove('is-copied');
        }, 1400));
      }).catch(() => {});
    });
    row.append(copy);
    if (isLastTurn && !activeRequestId && !pendingCommand) {
      const share = element('button', 'wb-answer-action', 'Share');
      share.type = 'button';
      share.title = 'Create an unlisted share link for this response';
      share.setAttribute('aria-pressed', String(shareViewOpen));
      share.addEventListener('click', event => {
        if (!event.isTrusted || !share.isConnected || stage !== 'overlay') return;
        shareViewOpen = !shareViewOpen;
        renderOverlayContent();
      });
      row.append(share);
    }
    block.append(row);
  }

  function renderOverlayContent({ scrollToBottom = false } = {}) {
    if (!ui) return;
    liveTurnAnswerEl = null;
    liveTurnStatusEl = null;

    ui.promptTitle.textContent = lastQuestion || 'WebBrain';
    ui.shareBtn.hidden = !lastAnswer || Boolean(activeRequestId || overlayTurns.at(-1)?.recovery || overlayTurns.at(-1)?.command);
    ui.newChatBtn.disabled = !!(activeRequestId || pendingCommand);
    clearInterval(promptClock);
    promptClock = null;
    ui.shareBtn.classList.toggle('is-active', shareViewOpen);
    ui.shareBtn.setAttribute('aria-pressed', String(shareViewOpen));
    ui.bodyEl.textContent = '';

    if (shareViewOpen && lastAnswer) {
      renderShareSheet();
      return;
    }

    const turnsToRender = overlayTurns.length > 0
      ? overlayTurns
      : (lastAnswer ? [{ requestId: 'single', question: lastQuestion, answer: lastAnswer, error: '', streaming: false, statusLabel: '' }] : []);

    if (turnsToRender.length === 0) {
      if (lastError) appendError(ui.bodyEl, lastError);
      else {
        const emptyEl = document.createElement('div');
        renderMarkdownSafe(emptyEl, 'No response returned.');
        ui.bodyEl.appendChild(emptyEl);
      }
      return;
    }

    let lastTurnHasInlineError = false;
    for (let i = 0; i < turnsToRender.length; i++) {
      const t = turnsToRender[i];
      const block = document.createElement('div');
      block.className = 'wb-turn-block';

      if (t.question) {
        const question = document.createElement('div');
        question.className = 'wb-turn-question';
        question.textContent = t.question;
        block.appendChild(question);
      }

      const ansEl = document.createElement('div');
      ansEl.className = 'wb-turn-answer';
      const answer = t.answer?.trim();
      if (t.command) {
        ansEl.classList.add('wb-command-output');
        if (!(t.confirmationId && t.command.kind === 'action' && t === overlayTurns.at(-1))) ansEl.textContent = answer || '';
      } else if (answer && answer !== t.recovery?.message?.trim()) renderMarkdownSafe(ansEl, answer);
      if (t.streaming) {
        const statusRow = document.createElement('div');
        statusRow.className = 'wb-turn-inline-status';
        const dot = document.createElement('span');
        dot.className = 'wb-turn-pulse-dot';
        const statusTxt = document.createElement('span');
        statusTxt.textContent = t.statusLabel || 'Thinking…';
        statusRow.append(dot, statusTxt);
        block.appendChild(statusRow);
        liveTurnStatusEl = statusTxt;

        block.appendChild(ansEl);
        liveTurnAnswerEl = ansEl;
        if (t.error) appendError(block, t.error, t);
      } else {
        if (!t.command && !answer && !t.recovery && !t.error && !lastError) {
          renderMarkdownSafe(ansEl, 'No response returned.');
        }
        if (ansEl.hasChildNodes()) block.appendChild(ansEl);
        appendResearchSources(block, t.sources);
        appendAnswerActions(block, t, i === turnsToRender.length - 1);
        appendRecovery(block, t);
        if (t.command) appendCommandControls(block, t);
        if (t.error) {
          appendError(block, t.error, t);
          if (i === turnsToRender.length - 1) lastTurnHasInlineError = true;
        }
      }
      ui.bodyEl.appendChild(block);
    }

    if (lastError && !lastTurnHasInlineError) appendError(ui.bodyEl, lastError);
    for (const prompt of prompts.values()) appendPrompt(prompt);
    if ([...prompts.values()].some(prompt => prompt.timer)) {
      updatePromptTimers();
      promptClock = setInterval(updatePromptTimers, 500);
    }

    // Keep the start of a long first answer visible. Follow-ups and retry
    // prompts should open at the latest turn.
    if (scrollToBottom && (turnsToRender.length > 1 || turnsToRender[0].recovery || turnsToRender[0].streaming || lastError)) {
      const target = ui.bodyEl.querySelector('.wb-prompt-card') ||
        (lastError && ui.bodyEl.lastElementChild?.querySelector('.wb-error-banner')) ||
        (turnsToRender.at(-1)?.command && ui.bodyEl.lastElementChild);
      if (target) ui.bodyEl.scrollTop += target.getBoundingClientRect().top - ui.bodyEl.getBoundingClientRect().top;
      else ui.bodyEl.scrollTop = ui.bodyEl.scrollHeight;
    }
  }

  function setStage(next, { focus = true } = {}) {
    submitAfterRead = null;
    ensureSurface();
    clearTimeout(hideHostTimer);
    if (stage !== next || prompts.size) closeOptions();
    stage = next;
    if (next === 'bar' || next === 'overlay') {
      if (!settingsView && !changingSettings) void loadQuickSettings();
      void sendBg({ type: 'WB_OVERLAY_ACTION_STATE' }).then(state => {
        if (state.ok) updateActionBadges({ allowApi: !!state.allowApi, recording: !!state.recording, showBanner: state.showBanner });
      });
    }
    // The inactive surfaces stay mounted for transitions and draft retention.
    ui.dock.inert = next !== 'bar';
    ui.thinkingStack.inert = next !== 'thinking';
    ui.scrim.inert = next !== 'overlay';
    window.__wbOverlayOwnsStopButton = (next === 'thinking');
    if (next === 'thinking') {
      // The capsule owns Stop now; retire the page-level pill an earlier show() created.
      const pageStop = document.getElementById('webbrain-agent-stop-container');
      if (pageStop) pageStop.style.display = 'none';
    }
    if (next !== 'thinking') {
      rootEl.setAttribute('data-thinking-edge', 'bottom');
    }

    closeOpenChipMenu();
    closeSlashMenu();
    if (next !== 'bar' && next !== 'overlay') {
      stopVoiceDictation();
    }
    if (next === 'idle') {
      rootEl.setAttribute('data-stage', 'idle');
      host.setAttribute('aria-hidden', 'true');
      brainAnim?.stop();
      stopHostThemeObserver();
      hideHostTimer = setTimeout(hideHostLayer, 260);
      return;
    }

    applyTheme(true);
    startHostThemeObserver();
    showHostLayer();
    host.setAttribute('aria-hidden', 'false');
    ui.resumeChip.hidden = !(lastAnswer || lastError || overlayTurns.length) || next !== 'bar';
    if (next !== 'overlay') {
      shareViewOpen = false;
    }

    // Force layout before setting stage so enter transitions animate smoothly.
    void rootEl.offsetHeight;
    rootEl.setAttribute('data-stage', next);

    if (next === 'bar') {
      brainAnim?.stop();
      mountDictationBarForStage();
      renderAttachmentChips();
      void refreshSuggestedActions();
      if (focus) {
        focusNoScroll(ui.barInput);
        requestAnimationFrame(() => {
          if (stage === 'bar') focusNoScroll(ui.barInput);
        });
      }
    } else if (next === 'thinking') {
      ui.thinkingHandoff.textContent = 'View chat';
      brainAnim?.start();
    } else if (next === 'overlay') {
      brainAnim?.stop();
      mountDictationBarForStage();
      renderAttachmentChips();
      syncFollowupButtonState();
      renderOverlayContent({ scrollToBottom: true });
      const field = prompts.get('clarify')?.field || ui.followupInput;
      focusNoScroll(field);
      requestAnimationFrame(() => {
        if (stage === 'overlay' && field.isConnected) focusNoScroll(field);
      });
    }
  }

  function retractInlineToThinking(labelText) {
    if (!inlineOverlayRun) return;
    inlineOverlayRun = false;
    syncFollowupButtonState();
    if (ui) {
      ui.thinkingLabel.textContent = labelText || 'Acting on page…';
      ui.thinkingStep.textContent = stepCount > 0 ? `#${stepCount}` : '';
    }
    rootEl?.setAttribute('data-thinking-edge', 'bottom');
    setStage('thinking');
  }

  function finishRun(requestId, res) {
    if (activeRequestId !== requestId) return;
    clearPrompts();
    const wasInline = inlineOverlayRun && stage === 'overlay';
    activeRequestId = null;
    inlineOverlayRun = false;
    const turnIdx = overlayTurns.findIndex((t) => t.requestId === requestId);
    const turn = turnIdx >= 0 ? overlayTurns[turnIdx] : null;
    if (turn) turn.streaming = false;
    if (turn && res?.sources?.length) turn.sources = res.sources;
    syncFollowupButtonState();

    if (res?.handedOff) {
      setStage('idle');
      return;
    }

    if (res?.aborted) {
      if (wasInline) {
        if (turn) {
          if (streamedBuffer.trim()) {
            turn.answer = streamedBuffer;
            lastAnswer = streamedBuffer;
          } else {
            overlayTurns.splice(turnIdx, 1);
          }
        }
        renderOverlayContent({ scrollToBottom: true });
        focusNoScroll(ui?.followupInput);
        return;
      }
      if (turn && !streamedBuffer.trim()) overlayTurns.splice(turnIdx, 1);
      setStage('bar');
      return;
    }

    // A terminal null explicitly revokes an earlier live offer. A transport
    // failure can still fall back to the last offer delivered to this turn.
    const recovery = Object.hasOwn(res || {}, 'recovery') ? res.recovery : turn?.recovery;
    if (turn) turn.recovery = recovery;
    hiddenForToolUse = false;
    if (!recovery && (res?.error || turn?.error)) {
      lastError = String(res?.error || turn.error);
      const partial = res?.content || streamedBuffer;
      lastAnswer = partial === lastError ? '' : partial;
      if (turn) {
        turn.answer = lastAnswer;
        turn.error = lastError;
      }
      if (wasInline) {
        renderOverlayContent({ scrollToBottom: true });
        focusNoScroll(ui?.followupInput);
      } else {
        setStage('overlay');
      }
      return;
    }

    const content = typeof res?.content === 'string' && res.content.trim()
      ? res.content
      : streamedBuffer;
    const finalContent = content || recovery?.message || 'Completed.';
    lastAnswer = finalContent;
    if (turn) {
      turn.error = '';
      turn.answer = finalContent;
    } else {
      overlayTurns.push({
        requestId,
        question: lastQuestion,
        answer: finalContent,
        error: '',
        streaming: false,
        statusLabel: '',
      });
    }
    if (wasInline) {
      renderOverlayContent({ scrollToBottom: true });
      focusNoScroll(ui?.followupInput);
    } else {
      setStage('overlay');
    }
  }

  function newRequestId() {
    return 'ov-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
  }

  async function startRun(text, runMode, options = {}) {
    if (activeRequestId || recoveryBusy || pendingCommand) return;
    if (overlayTurns.length) {
      overlayTurns.at(-1).recovery = null;
    }
    replacingStream = false;
    ensureSurface();
    stopVoiceDictation();
    closeOpenChipMenu();
    hiddenForToolUse = false;
    const attachments = Array.isArray(options.attachments) ? options.attachments : [];
    const requestId = newRequestId();
    const displayQuestion = typeof options.displayQuestion === 'string' && options.displayQuestion.trim()
      ? options.displayQuestion.trim()
      : (text || attachments.map((a) => a?.name).filter(Boolean).join(', ') || 'Attached file');
    // A mode prefix was consumed exactly once, before reaching this point.
    const effectiveMode = runMode === 'dev' ? 'dev' : normalizeOverlayMode(runMode, 'auto');
    const stayInline = options.fromOverlay === true
      && stage === 'overlay'
      && (effectiveMode === 'auto' || effectiveMode === 'ask');

    const prevQuestion = lastQuestion;
    if (overlayTurns.length === 0 && lastAnswer) {
      overlayTurns.push({
        requestId: 'prev',
        question: prevQuestion || 'WebBrain',
        answer: lastAnswer,
        error: '',
        streaming: false,
        statusLabel: '',
      });
    }

    const initialStatus = effectiveMode === 'act' || effectiveMode === 'dev'
      ? 'Inspecting page…'
      : (effectiveMode === 'auto' ? 'Thinking…' : 'Reading page…');

    activeRequestId = requestId;
    lastQuestion = displayQuestion;
    lastMode = effectiveMode;
    lastError = '';
    clearPrompts();
    shareViewOpen = false;
    shareCreated = null;
    streamedBuffer = '';
    stepCount = 0;

    overlayTurns.push({
      requestId,
      question: displayQuestion,
      answer: '',
      error: '',
      streaming: true,
      statusLabel: initialStatus,
    });
    if (overlayTurns.length > 20) overlayTurns = overlayTurns.slice(-20);

    clearAttachmentDraft();
    renderAttachmentChips();
    ui.barInput.value = '';
    ui.thinkingLabel.textContent = initialStatus;
    ui.thinkingStep.textContent = '';

    if (stayInline) {
      inlineOverlayRun = true;
      syncFollowupButtonState();
      renderOverlayContent({ scrollToBottom: true });
    } else {
      inlineOverlayRun = false;
      syncFollowupButtonState();
      rootEl.setAttribute('data-thinking-edge', 'bottom');
      setStage('thinking');
    }

    const res = await sendBg({
      type: 'WB_OVERLAY_RUN',
      requestId,
      text,
      displayQuestion,
      mode: effectiveMode,
      uiMode: mode,
      ...(options.research ? { research: true } : {}),
      ...(options.workflowId ? {
        workflowId: options.workflowId,
        workflowUpdatedAt: options.workflowUpdatedAt,
        ...(options.workflowHandle ? { workflowHandle: options.workflowHandle } : { workflowParameters: options.workflowParameters }),
      } : {}),
      ...(options.foreground ? { foreground: true } : {}),
      ...(attachments.length ? { attachments } : {}),
      ...(options.recommendedAction ? { recommendedAction: options.recommendedAction } : {}),
    });

    finishRun(requestId, res);
  }

  function abortActiveRun() {
    clearPrompts();
    const req = activeRequestId;
    const wasInline = inlineOverlayRun && stage === 'overlay';
    activeRequestId = null;
    inlineOverlayRun = false;
    const turnIdx = req ? overlayTurns.findIndex((t) => t.requestId === req) : -1;
    if (turnIdx >= 0) {
      overlayTurns[turnIdx].streaming = false;
      if (streamedBuffer.trim()) {
        overlayTurns[turnIdx].answer = streamedBuffer;
        lastAnswer = streamedBuffer;
      } else {
        overlayTurns.splice(turnIdx, 1);
      }
    }
    syncFollowupButtonState();
    void sendBg({ type: 'WB_OVERLAY_ABORT', requestId: req });
    if (wasInline) {
      renderOverlayContent({ scrollToBottom: true });
      focusNoScroll(ui?.followupInput);
    } else {
      setStage('bar');
    }
  }

  function handleAgentUpdate(msg) {
    if (!activeRequestId || msg?.requestId !== activeRequestId) return;
    const type = msg.eventType;
    const data = msg.data || {};
    const activeTurn = activeRequestId
      ? overlayTurns.find((t) => t.requestId === activeRequestId) || null
      : null;

    if (handlePromptEvent(type, data)) return;
    if (type === 'steering_applied') {
      clearPrompts();
      if (stage === 'overlay') renderOverlayContent();
    }
    if (type === 'run_mode') {
      const escalated = String(data.mode || '').toLowerCase();
      if (escalated === 'act' || escalated === 'dev') {
        lastMode = escalated;
        if (!prompts.size && inlineOverlayRun && stage === 'overlay') {
          retractInlineToThinking(escalated === 'dev' ? 'Opening DevTools…' : 'Acting on page…');
        }
      }
      return;
    }

    if (type === 'tool_call' && data.name) {
      stepCount += 1;
      const label = formatToolLabel(data.name);
      if (!prompts.size && inlineOverlayRun && stage === 'overlay' && ACT_RETRACT_TOOLS.has(data.name)) {
        retractInlineToThinking(label);
        return;
      }
      if (activeTurn) activeTurn.statusLabel = label;
      if (inlineOverlayRun && stage === 'overlay') {
        if (liveTurnStatusEl) liveTurnStatusEl.textContent = label;
      } else if (ui) {
        ui.thinkingLabel.textContent = label;
        ui.thinkingStep.textContent = `#${stepCount}`;
      }
    } else if (type === 'tool_progress' && (data.message || data.label)) {
      const label = String(data.message || data.label);
      if (activeTurn) activeTurn.statusLabel = label;
      if (inlineOverlayRun && stage === 'overlay') {
        if (liveTurnStatusEl) liveTurnStatusEl.textContent = label;
      } else if (ui) {
        ui.thinkingLabel.textContent = label;
      }
    } else if (type === 'failure_recovery') {
      if (activeTurn) activeTurn.recovery = data;
    } else if (type === 'error') {
      if (activeTurn && !activeTurn.recovery && data.message && data.message !== activeTurn.error) {
        activeTurn.error = data.message;
        showActiveConversation();
      }
    } else if (type === 'response_retry') {
      if (activeTurn?.error) {
        activeTurn.error = '';
        if (stage === 'overlay') renderOverlayContent();
      }
      replacingStream = true;
      if (!data.retainPartial) {
        streamedBuffer = '';
        if (activeTurn) activeTurn.answer = '';
        if (liveTurnAnswerEl) liveTurnAnswerEl.textContent = '';
      }
      if (liveTurnStatusEl) liveTurnStatusEl.textContent = 'Retrying…';
    } else if ((type === 'text' || type === 'text_delta') && typeof data.content === 'string') {
      streamedBuffer = data.replace || replacingStream ? data.content : (streamedBuffer + data.content);
      replacingStream = false;
      if (activeTurn) activeTurn.answer = streamedBuffer;
      if (inlineOverlayRun && stage === 'overlay') {
        if (liveTurnAnswerEl) {
          liveTurnAnswerEl.textContent = '';
          renderMarkdownSafe(liveTurnAnswerEl, streamedBuffer);
        }
        if (liveTurnStatusEl && streamedBuffer.trim().length > 0) {
          liveTurnStatusEl.textContent = 'Answering…';
        }
        if (ui?.bodyEl) ui.bodyEl.scrollTop = ui.bodyEl.scrollHeight;
      } else if (ui && stage === 'thinking' && streamedBuffer.trim().length > 20) {
        ui.thinkingLabel.textContent = 'Drafting answer…';
      }
    } else if (type === 'captcha_gate' || type === 'guard_supervision_notice' || type === 'guard_choice') {
      const label = String(data.message || (type === 'captcha_gate' ? 'Checking CAPTCHA…' : 'An action was paused for safety.'));
      if (activeTurn) activeTurn.statusLabel = label;
      if (liveTurnStatusEl) liveTurnStatusEl.textContent = label;
      if (stage === 'thinking') ui.thinkingLabel.textContent = label;
    } else if (type === 'warning' && data.message) {
      const label = String(data.message).slice(0, 64);
      if (inlineOverlayRun && stage === 'overlay') {
        if (liveTurnStatusEl) liveTurnStatusEl.textContent = label;
      } else if (stage === 'thinking' && ui) {
        ui.thinkingLabel.textContent = label;
      }
    }
  }

  function isVoiceShortcutChord(e) {
    return e.code === 'Space' && e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey;
  }

  function triggerOverlayVoiceInput() {
    if (!inPageOverlayEnabledPref || !voiceInputEnabledPref) return false;
    if (stage === 'thinking') return false;
    hiddenForToolUse = false;
    if (stage !== 'bar' && stage !== 'overlay') setStage('bar');
    void toggleVoiceDictation();
    return true;
  }

  // Page dialogs often return focus to the form on document capture.
  // Isolate only the overlay's editable controls, leaving page focus alone.
  for (const type of ['focus', 'focusin']) {
    window.addEventListener(type, event => {
      if (host && event.target === host && stage !== 'idle' && !contextExpired()
          && shadow.activeElement?.matches('input:not([readonly]), textarea')) event.stopImmediatePropagation();
    }, true);
  }

  // Unified Ctrl+Shift+Space voice shortcut (works on every normal webpage;
  // supports both tap-to-toggle and Companion-style hold >= 350ms push-to-talk)
  // AND Shadow DOM key containment so host-page shortcuts never hijack typing.
  for (const evtType of ['keydown', 'keyup', 'keypress']) {
    window.addEventListener(evtType, (e) => {
      if (contextExpired()) return;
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
        // Let page shortcuts run for synthetic events and for WebBrain's
        // trusted CDP / BiDi input. Never suppress the next user key by time.
        if (!e.isTrusted || (e.code === 'Escape' && e.location === KeyboardEvent.DOM_KEY_LOCATION_RIGHT)
            || window.__wbPageMonitor?.consumeBidiEscape?.(e)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        voiceShortcutHeld = false;
        if ((stage === 'bar' || stage === 'overlay') && (offscreenDictationState !== 'idle' || isListening)) {
          stopVoiceDictation({ cancelRemote: true });
        } else if ((stage === 'bar' || stage === 'overlay') && ui?.slashMenu && !ui.slashMenu.hidden) {
          closeSlashMenu();
        } else if (settingsView) {
          closeOptions(true);
        } else if ((stage === 'bar' || stage === 'overlay') && openChipMenu) {
          const trigger = openChipTrigger;
          closeOpenChipMenu();
          focusNoScroll(trigger);
        } else if (stage === 'overlay' && inlineOverlayRun && activeRequestId) {
          abortActiveRun();
        } else if (stage === 'overlay' && shareViewOpen) {
          shareViewOpen = false;
          renderOverlayContent();
        } else if (stage === 'thinking') {
          abortActiveRun();
        } else {
          setStage('idle');
        }
        return;
      }
      if (inSurface) {
        // Window capture keeps page shortcuts out, so keydowns never reach the buttons.
        if (evtType === 'keydown' && !e.isComposing && !optionsKeydown(e) && !handleSlashMenuKeydown(e)) {
          const enter = e.isTrusted && e.key === 'Enter' && !e.shiftKey;
          const clarification = prompts.get('clarify');
          if (enter && clarification?.field && shadow.activeElement === clarification.field) {
            e.preventDefault();
            if (!e.repeat) clarification.submit();
          } else if (enter && activeRequestId && shadow.activeElement === ui.followupInput) {
            // Implicit form submission would click Stop, even for /progress.
            e.preventDefault();
            if (!e.repeat) submitOverlayPrompt(ui.followupInput, { fromOverlay: true });
          } else handleBarKeydown(e);
        }
        e.stopImmediatePropagation();
      }
    }, true);
  }

  window.addEventListener('blur', () => { voiceShortcutHeld = false; });
  window.addEventListener('pagehide', () => {
    voiceShortcutHeld = false;
    stopVoiceDictation({ cancelRemote: true });
  });

  // Clicking outside the shadow host closes open suggestion dropdowns and slash menus (never the bar).
  document.addEventListener('pointerdown', (e) => {
    const path = e.composedPath ? e.composedPath() : [];
    if (host && path.includes(host)) return;
    if (openChipMenu) closeOpenChipMenu();
    if (ui?.slashMenu && !ui.slashMenu.hidden) closeSlashMenu();
  }, true);

  // Listen to background messages (toolbar toggle, live agent updates, screenshot hiding).
  api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'WB_OVERLAY_RECORDING') {
      if (msg.event !== 'transcribing' && msg.event !== 'transcribed') {
        updateActionBadges({ recording: !!msg.active, showBanner: msg.showBanner });
      }
      if (ui && (stage === 'overlay' || stage === 'bar') && msg.content && msg.event !== 'started') {
        showDictationBar({ mode: 'processing', text: msg.content, autoHideMs: 4000 });
      }
      return false;
    }
    if (msg.type === 'WB_COMPLETION_EFFECT') {
      const render = globalThis.__wbShowCompletionEffect;
      if (typeof render !== 'function') {
        sendResponse?.({ ok: false, shown: false });
        return false;
      }
      ensureHost();
      if (stage === 'idle') applyTheme(true);
      const shown = render(rootEl, msg.effect, hideHostLayer);
      if (shown) showHostLayer();
      else if (!ui) hideHostLayer();
      sendResponse?.({ ok: true, shown });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_CLEARED') {
      clearLocalConversation();
      if (stage !== 'idle') setStage('bar');
      sendResponse?.({ ok: true });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_DISMISS') {
      clearPrompts();
      activeRequestId = null;
      inlineOverlayRun = false;
      syncFollowupButtonState();
      setStage('idle');
      sendResponse?.({ ok: true });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_RESUME') {
      // The Side Panel that owned this run was closed while it kept working.
      if (!msg.requestId || stage === 'bar' || stage === 'overlay') {
        sendResponse?.({ ok: false });
        return false;
      }
      hiddenForToolUse = false;
      activeRequestId = msg.requestId;
      inlineOverlayRun = false;
      lastQuestion = msg.question || lastQuestion;
      lastMode = msg.mode || 'auto';
      streamedBuffer = '';
      ensureSurface();
      setMode(normalizeOverlayMode(msg.uiMode || msg.mode, mode));
      let turn = overlayTurns.find((t) => t.requestId === msg.requestId);
      if (!turn) {
        turn = { requestId: msg.requestId, question: lastQuestion, answer: '', error: '', streaming: true, statusLabel: '' };
        overlayTurns.push(turn);
      }
      turn.streaming = true;
      ui.thinkingLabel.textContent = msg.statusLabel || 'Still working…';
      ui.thinkingStep.textContent = '';
      setStage('thinking');
      restorePrompts(msg.prompts);
      sendResponse?.({ ok: true });
      return false;
    }

    if (msg.type === 'WB_OVERLAY_TOGGLE') {
      hiddenForToolUse = false;
      if (stage === 'idle' && activeRequestId) showActiveConversation();
      else if (stage === 'idle') setStage('bar');
      else if (msg.openOnly && (stage === 'bar' || stage === 'overlay')) focusNoScroll(activeDraftInput());
      else if (stage === 'overlay' && activeRequestId) retractInlineToThinking('Working…');
      else if (stage === 'bar' || stage === 'overlay') setStage('idle');
      else if (stage === 'thinking') showActiveConversation();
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
      // A run handed to the Side Panel whose panel was closed before it finished: show the result here.
      if (msg.requestId !== activeRequestId && stage === 'idle' && !msg.aborted && !msg.handedOff
          && overlayTurns.some((t) => t.requestId === msg.requestId)) {
        activeRequestId = msg.requestId;
      }
      const accepted = activeRequestId === msg.requestId || overlayTurns.at(-1)?.requestId === msg.requestId;
      finishRun(msg.requestId, msg);
      sendResponse?.({ ok: accepted });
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
      if (host && hostLayerNeeded()) host.style.setProperty('visibility', 'visible', 'important');
      return false;
    }
  });

  // A new isolated world can inherit the previous extension's DOM. Copy only
  // editable text, never commands or actions, and keep it inside closed roots.
  async function replaceStaleOverlay() {
    const previous = document.querySelector('div#webbrain-overlay-host[data-webbrain-overlay-host="true"]');
    if (!previous) return;
    // Wait for the saved preference before reopening anything.
    try {
      const prefs = await api.storage?.local?.get('inPageOverlayEnabled');
      if (prefs?.inPageOverlayEnabled === false) inPageOverlayEnabledPref = false;
    } catch { /* Use the preference loaded at startup. */ }
    let oldShadow;
    try {
      oldShadow = api.dom?.openOrClosedShadowRoot?.(previous) || previous.openOrClosedShadowRoot;
    } catch { /* Closed shadow access is unavailable on some browsers. */ }
    const oldStage = oldShadow?.querySelector('.wb-root')?.getAttribute('data-stage');
    const visible = oldStage ? oldStage === 'bar' || oldStage === 'overlay'
      : previous.getAttribute('aria-hidden') === 'false';
    const selector = oldStage === 'overlay' ? '.wb-followup-row input[type="text"]' : '.wb-bar-input';
    const draft = oldShadow?.querySelector(selector)?.value || '';
    const focused = document.activeElement === previous;

    // Older builds can reattach a removed host via their MutationObserver.
    previous.inert = true;
    previous.style.setProperty('opacity', '0', 'important');
    previous.removeAttribute('id');
    previous.removeAttribute('data-webbrain-overlay-host');
    previous.remove();
    if (!inPageOverlayEnabledPref || (!visible && !draft)) return;
    ensureSurface();
    if (!ui.barInput.value) ui.barInput.value = draft;
    if (visible && stage === 'idle') setStage('bar', { focus: focused });
  }

  void replaceStaleOverlay();

  // On page load (e.g. after navigation during an Act run), restore active overlay state if any.
  sendBg({ type: 'WB_OVERLAY_GET_STATE' }).then((state) => {
    if (state?.ok && Array.isArray(state.researchCommands)) {
      OVERLAY_SLASH_COMMANDS.push(...state.researchCommands);
      if (slashMenuInput) updateSlashMenu(slashMenuInput);
    }
    if (!state?.ok || activeRequestId || pendingCommand || overlayTurns.length || !inPageOverlayEnabledPref) return;
    if (Array.isArray(state.turns) && state.turns.length > 0) {
      overlayTurns = state.turns
        .filter((t) => t && (t.question || t.answer))
        .slice(-20)
        .map((t) => ({
          requestId: t.requestId || '',
          question: t.question || '',
          answer: t.answer || '',
          error: t.error || '',
          sources: t.sources,
          recovery: t.requestId === state.requestId ? state.recovery : null,
          streaming: Boolean(state.running && state.requestId && t.requestId === state.requestId),
          statusLabel: state.statusLabel || '',
        }));
    }
    const restoredUiMode = normalizeOverlayMode(state.uiMode || state.mode, 'auto');
    lastQuestion = state.question || '';
    lastAnswer = state.lastAnswer || '';
    lastError = overlayTurns.at(-1)?.error || '';
    if (state.running && state.requestId) {
      activeRequestId = state.requestId;
      inlineOverlayRun = false;
      lastQuestion = state.question || '';
      lastMode = state.mode || 'auto';
      ensureSurface();
      setMode(restoredUiMode);
      ui.thinkingLabel.textContent = state.statusLabel || 'Continuing on this page…';
      setStage('thinking');
      restorePrompts(state.prompts);
    } else if ((state.lastAnswer || lastError || state.recovery) && state.openOverlay) {
      lastQuestion = state.question || '';
      lastAnswer = state.lastAnswer;
      lastMode = state.mode || 'auto';
      ensureSurface();
      setMode(restoredUiMode);
      setStage('overlay');
    } else if (state.uiMode || state.mode) {
      setMode(restoredUiMode);
    }
  }).catch(() => {});

  // Expose read-only inspection hooks for automated tests.
  window.__webbrainOverlayUi = {
    detectHostPageTheme,
    formatToolLabel,
    getStage: () => stage,
    getMode: () => mode,
    setMode: (next) => {
      ensureSurface();
      setMode(next);
    },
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
    hasFollowupAttachAndMic: () => Boolean(ui?.followupAttachBtn && ui?.followupMicBtn && ui?.followupModeBtn),
    clickMic: () => ui?.micBtn?.click(),
    clickFollowupMic: () => ui?.followupMicBtn?.click(),
    openFollowupModeMenu: () => ui?.followupModeBtn?.click(),
    getFollowupModeLabel: () => ui?.followupModeLabel?.textContent || '',
    getFollowupSendLabel: () => ui?.followupSend?.getAttribute('aria-label') || '',
    getDictationText: () => ui?.dictationText?.textContent || '',
    getBarInputValue: () => ui?.barInput?.value || '',
    getFollowupInputValue: () => ui?.followupInput?.value || '',
    getOverlayTurnCount: () => ui?.bodyEl?.querySelectorAll('.wb-turn-block').length || 0,
    getOverlayBodyText: () => ui?.bodyEl?.textContent || '',
    isInlineFollowupRunning: () => Boolean(inlineOverlayRun && activeRequestId),
    getActiveBarModeButton: () => ui?.modeButtons.find(button => button.classList.contains('is-on'))?.value || '',
    isSlashMenuOpen: () => Boolean(ui?.slashMenu && !ui.slashMenu.hidden),
    getSlashMenuItems: () => (ui?.slashMenu && !ui.slashMenu.hidden
      ? Array.from(ui.slashMenu.querySelectorAll('.wb-slash-item-cmd')).map((el) => el.textContent)
      : []),
    getSelectedSlashMenuItem: () => (ui?.slashMenu && !ui.slashMenu.hidden
      ? (ui.slashMenu.querySelector('.wb-slash-item.is-selected .wb-slash-item-cmd')?.textContent || '')
      : ''),
    clickSidePanelButton: () => (stage === 'overlay' ? ui?.pinBtn : ui?.sidepanelBtn)?.click(),
    getThemeButtonHasText: () => Boolean(ui?.themeBtn?.textContent?.trim()),
    clickThinkingStatus: () => ui?.thinkingMainBtn?.click(),
    clickShare: () => ui?.shareBtn?.click(),
    isShareViewOpen: () => shareViewOpen,
  };
})();
