import { createOverlayRuns } from './overlay-runs.js';
import { createOverlayCommands } from './overlay-commands.js';
import { createOverlayReview } from './overlay-review.js';
import { dictationEngineFor } from './ui/dictation-audio.js';
import { installVoiceCommands } from './voice-commands.js';
import { createOverlayActions } from './overlay-actions.js';
import { registerSelectionSaving } from './ui/saved-selections.js';
import { getChatHistoryRecord } from './ui/chat-history-store.js';
import { buildRecommendedActions, recommendedActionLimit } from './ui/recommended-actions.js';
import { overlayResearchCommands } from './ui/research-catalog.js';
import { resolveDecisionConfig, listDecisionModels, DECISION_SETTINGS_KEYS, BROWSER_DECISION_PREFERENCE_KEYS, browserDecisionRunOptions } from './agent/decision-config.js';
import { resolveCurrentDecisionConfig } from './agent/decision-availability.js';
import { d1Request } from './providers/d1.js';
import { applyVisualPreferences } from './agent/visual-training-delivery.js';
import { purgeCloudRuntimeOutbox } from './trace/cloud-runtime-outbox.js';
import { evaluateD1LocalFixture } from './providers/d1-diagnostic.js';
import { D1_CONSENT_KEY, D1_CONSENT_VERSION, D1_KEEP_LOADED_KEY } from './providers/d1-config.js';
import { CHAT_AFTER_D1_ALARM, createChatModelAfterD1 } from './providers/install-download-queue.js';

// D1's Worker and GPU memory are released when decisions are switched Off,
// another decision provider is saved, consent changes or Strict Secret Mode
// starts. Leaving On for Auto keeps D1, loaded or still downloading, while the
// user's Download or Load request stands: Auto uses it once it is downloaded
// (decision-availability.js), and Unload on the Providers page releases it.
function releaseD1OnDecisionChange(changes, area) {
  if (area !== 'local') return;
  const reset = () => { void d1Request('reset').catch(() => {}); };
  if ((changes.decisionMode && changes.decisionMode.newValue === 'off')
      || (changes.decisionProvider && changes.decisionProvider.newValue !== 'webgpu_d1')
      || (changes[D1_CONSENT_KEY] && changes[D1_CONSENT_KEY].newValue !== D1_CONSENT_VERSION)
      || changes.strictSecretMode?.newValue === true) {
    reset();
    return;
  }
  if (changes.systemOneEnabled?.newValue === false || (changes.decisionMode && changes.decisionMode.newValue !== 'on')) {
    void chrome.storage.local.get(D1_KEEP_LOADED_KEY).then(stored => { if (stored?.[D1_KEEP_LOADED_KEY] !== true) reset(); }, reset);
  }
}
chrome.storage.onChanged.addListener(releaseD1OnDecisionChange);
installVoiceCommands(chrome);
import { probeDecisionVision } from './agent/decision-vision-probe.js';
import { installSafeSocialBackground } from './safesocial/background.js';
import { createFeedbackHandoff } from './feedback-handoff.js';
const feedbackHandoff = createFeedbackHandoff(chrome);
import { createSidePanelPresence } from './sidepanel-presence.js';
// Which side panels are on screen; see openSidePanelForContextMenu().
const sidePanelPresence = createSidePanelPresence(chrome, {
  // The side panel closed: hand a still-running overlay run back to the page.
  onHidden: (windowId) => { void restoreOverlayAfterPanelClosed(windowId); },
});
chrome.runtime.onConnect.addListener((port) => { sidePanelPresence.attach(port); });
import { ProviderManager } from './providers/manager.js';
import {
  WEBGPU_DEFAULT_MODEL_ID,
  WEBGPU_VISION_DOWNLOAD_STATE_KEY,
  WEBGPU_VISION_DOWNLOAD_STATE_MESSAGE,
  WEBGPU_VISION_MODEL_ID,
  isSelectableWebgpuPreset,
  isShippedWebgpuPreset,
  webgpuModelDisplayName,
} from './providers/webgpu.js';
import { browserCapabilities } from './agent/browser-capabilities.js';
import { Agent } from './agent/agent.js';
import { cdpClient } from './cdp/cdp-client.js';
import { normalizeLeanModeSetting } from './agent/lean-mode.js';
import { normalizeVisionModeSetting } from './agent/vision-mode.js';
import { normalizeVisionQuality } from './agent/vision-budget.js';
import {
  CUSTOM_SKILLS_STORAGE_KEY,
  DEFAULT_SKILL_SOURCES,
  DEFAULT_SKILLS_REMOVED_STORAGE_KEY,
  DEFAULT_SKILLS_SEEDED_STORAGE_KEY,
  MAX_CUSTOM_SKILLS,
  PACKAGED_SKILL_SOURCES,
  normalizeCustomSkills,
  normalizeDefaultSkillRemovalIds,
  removeRetiredPackagedSkills,
  refreshBuiltInSkillRecord,
} from './agent/skills.js';
import { ScheduledJobManager } from './agent/scheduler.js';
import { APOCALYPSE_DOWNLOAD_ALARM, APOCALYPSE_UPDATE_ALARM, createApocalypseController, sweepOpfsSwapFiles } from './agent/apocalypse-mode.js';
import {
  compileWorkflowFromDemonstration,
  compileLatestSuccessfulWorkflow,
  createSavedWorkflowStore,
  exportPortableWorkflowDefinition,
  finalizeSavedWorkflowDraft,
  importPortableWorkflowDefinition,
} from './agent/workflows.js';
import { createTeacherRunInterlock, createTeacherSessionStore } from './agent/teacher-mode.js';
import * as workflowTrace from './trace/recorder.js';
import {
  startClaudeOAuth,
  refreshClaudeAccessToken,
  signOutClaude,
  getClaudeOAuthStatus,
} from './providers/oauth-claude.js';
import { getBalance as capsolverGetBalance } from './agent/captcha-solver.js';
import { isCapsolverEnabled } from './agent/capsolver-config.js';
import { testImageGenProvider } from './agent/fal-media.js';
import { IMAGE_GEN_MODEL_KEY } from './agent/media-config.js';
import { CAPTCHA_SETTINGS_KEYS, getCaptchaProviders } from './agent/captcha-provider-config.js';
import { createCaptchaBridgeRegistration } from './agent/captcha-bridge-registration.js';
import { createBrowserProxy } from './network/browser-proxy.js';
import { createCookieBannerHost } from './agent/cookie-banner-host.js';
import { getAdditionalCaptchaBalance } from './agent/captcha-additional-providers.js';
import { getTwoCaptchaBalance } from './agent/two-captcha.js';
import { createSystemOneJudge } from './agent/systemone-judge.js';
import { cloudSafeScheduledJob, createCloudRunController } from './cloud-runs.js';
import { ensureOffscreen } from './offscreen/ensure.js';
import { EMERGENCY_DOWNLOAD_ACTION } from './ui/emergency-download-client.js';
import { createOffscreenOfflineRetrievalService } from './agent/offline-retrieval-offscreen.js';
import {
  SELECTION_CONTEXT_SOURCE_GROUNDING,
  SELECTION_ONLY_SOURCE_GROUNDING,
  SELECTION_TRANSLATION_LANGUAGES,
  buildClaimVerificationPrompt,
  buildContextMenuPrompt,
  buildContinuationSelectionPrompt,
  INLINE_CONTINUE_PARTIAL_MAX_CHARS,
  capInlineAnswer,
  buildFollowUpSelectionText,
  buildFullContextSelectionPrompt,
  buildInlineSelectionMessages,
  inlineAnswerWasCut,
  inlineErrorWasCut,
  inlineSelectionMaxTokens,
  buildSelectionPrompt,
  normalizeSelectionAction,
  normalizeSelectionSourceGrounding,
  createContextMenuStorage,
} from './context-menu-storage.js';
import {
  getSelectionShortcutLocalization,
  normalizeSelectionShortcutLocale,
  selectionTranslationLanguageLabel,
} from './selection-shortcut-i18n.js';
import { createTabChatHandoffCoordinator } from './ui/tab-chat-persistence.js';
import { clearStagedScreenshots } from './ui/staged-screenshot-store.js';
import {
  loadUiScale,
  nextUiScale,
  saveUiScale,
  uiScaleCommandAction,
} from './ui/ui-scale.js';
import {
  prepareRecordingHost,
  startTabRecording,
  startDisplayRecording,
  stopTabRecording,
  getRecordingStateFresh,
  setProviderManager as setRecorderProviderManager,
} from './recorder/host.js';
import { RUN_CAPTURE_START_ERROR_PREFIX, createRunCaptureController } from './run-capture.js';
import { normalizeOllamaLaunchHandoff } from './ollama-handoff.js';
import { RunUiJournal, RunUiPersistenceScheduler, compactRunUiSnapshotForPersist, runUiSnapshotForRequest, runUiUpdatesForCurrentTask } from './run-ui-journal.js';
import {
  USER_MEMORY_AUTO_CAPTURE_KEY,
  USER_MEMORY_ENABLED_KEY,
  USER_MEMORY_EXTRACTION_QUEUE_KEY,
  USER_MEMORY_FORM_CAPTURE_KEY,
  USER_MEMORY_MAX_PROMPT_CHARS_KEY,
  USER_MEMORY_STORAGE_KEY,
  applyUserMemoryExtractionOperations,
  buildUserMemoryExtractionMessages,
  createUserMemoryStore,
  looksLikeSensitiveMemoryText,
  normalizeUserMemoryExtractionSourceContext,
  normalizeUserMemoryMaxPromptChars,
  normalizeUserMemoryStore,
  normalizeUserMemoryText,
  parseUserMemoryExtractionResult,
} from './agent/user-memory.js';
import { PROFILE_SYNC_DATA_KEYS, PROFILE_SYNC_KEYS, ProfileSyncManager } from './profile-sync.js';
import { createMemcodeRecall } from './agent/memcode-recall.js';
import { shouldAutoGroupTabs } from './tab-group-preference.js';
import {
  CONFIG_STORAGE_KEYS,
  createConfigExport,
  mergeConfigPatchSettings,
  parseConfigImport,
  parseConfigPatchImport,
} from './config-transfer.js';
import {
  getChromeWebStoreOAuthStatus,
  signOutChromeWebStoreOAuth,
  startChromeWebStoreOAuth,
} from './chrome-web-store-release.js';

/**
 * WebBrain Service Worker (Background Script)
 * Routes messages between side panel, content scripts, and the agent.
 */

// SafeSocial never creates an inference worker until an opted-in request arrives.
let safeSocialHostOpening;
installSafeSocialBackground(chrome, async (command, payload = {}) => {
  if (command === 'stop') {
    if (safeSocialHostOpening) await safeSocialHostOpening;
    if (!await chrome.offscreen.hasDocument()) return { status: 'idle' };
  } else {
    safeSocialHostOpening ||= ensureOffscreen().finally(() => { safeSocialHostOpening = null; });
    await safeSocialHostOpening;
  }
  const result = await chrome.runtime.sendMessage({ target: 'safesocial-host', command, ...payload });
  if (!result?.ok) throw new Error(result?.error || 'Classifier host unavailable.');
  return result;
});

const providerManager = new ProviderManager();
// The install guide's chat model, queued behind D1's download; the alarm moves
// it along while the guide is closed (providers/install-download-queue.js).
const chatModelAfterD1 = createChatModelAfterD1({
  api: chrome,
  d1Status: () => d1Request('status'),
  chatStatus: async (model) => {
    if (providerManager.providers.size === 0) await providerManager.load();
    return providerManager.getWebgpuDownloadStatus({ model });
  },
  startChat: async (model) => {
    if (providerManager.providers.size === 0) await providerManager.load();
    return providerManager.startWebgpuDownload({ model });
  },
  onStartError: (error) => {
    console.warn('[WebBrain] The queued local chat-model download could not start yet:', error);
  },
});
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm?.name !== CHAT_AFTER_D1_ALARM) return;
  chatModelAfterD1.advance().catch((error) => {
    console.warn('[WebBrain] The queued local chat-model download could not be checked:', error);
  });
});
const apocalypseController = createApocalypseController(chrome);
const VISION_OFFSCREEN_URL = chrome.runtime.getURL('src/offscreen/offscreen.html');
// The stale-run repair scan waits a beat after wake so a run resuming from
// eviction registers its in-memory state first; the Traces page can also
// request an immediate scan via WB_TRACE_REPAIR_STALE_RUNS.
const TRACE_REPAIR_STARTUP_DELAY_MS = 15_000;
setTimeout(() => { void workflowTrace.repairStaleRuns().catch(() => {}); }, TRACE_REPAIR_STARTUP_DELAY_MS);

function normalizeVisionDownloadState(state) {
  return {
    modelId: String(state?.modelId || ''),
    status: String(state?.status || 'idle'),
    progress: Math.max(0, Math.min(100, Number(state?.progress) || 0)),
    loaded: Math.max(0, Number(state?.loaded) || 0),
    total: Math.max(0, Number(state?.total) || 0),
    error: String(state?.error || '').slice(0, 500),
    updatedAt: Date.now(),
  };
}

async function persistVisionDownloadState(state) {
  const normalized = normalizeVisionDownloadState(state);
  await chrome.storage.local.set({ [WEBGPU_VISION_DOWNLOAD_STATE_KEY]: normalized });
  return normalized;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== WEBGPU_VISION_DOWNLOAD_STATE_MESSAGE) return false;
  if (String(sender?.url || '') !== VISION_OFFSCREEN_URL) return false;
  persistVisionDownloadState(message.state)
    .then(state => sendResponse({ ok: true, state }))
    .catch(error => sendResponse({ ok: false, error: error?.message || String(error) }));
  return true;
});

async function startExplicitVisionModelDownload() {
  const result = await providerManager.enableAndPreloadWebgpuVision();
  if (result?.ok) return result;
  await persistVisionDownloadState({
    modelId: WEBGPU_VISION_MODEL_ID,
    status: 'error',
    progress: 0,
    loaded: 0,
    total: 0,
    error: String(result?.error || 'The local vision model download could not be started.').slice(0, 500),
    updatedAt: Date.now(),
  }).catch(() => {});
  return result;
}

async function resumeInterruptedVisionPreload() {
  // load() migrates legacy visionModel consent before readiness decides
  // whether an interrupted preload is eligible to resume.
  await providerManager.load();
  // An untouched WebGPU setting moves to the current default model; this
  // reads Cache Storage, so it runs here rather than in the synchronous load().
  await providerManager.migrateUntouchedWebgpuDefault().catch(() => false);
  return await providerManager.resumeWebgpuVisionDownload();
}
Promise.all([
  apocalypseController.syncUpdateSchedule(),
  apocalypseController.syncDownloadSchedule(),
  resumeInterruptedVisionPreload(),
  // Reclaim `.crswap` files left behind by writable streams that never closed
  // (service worker torn down mid-write, cancelled download, crashed tab).
  // OPFS does not garbage collect these, and with keepExistingData: true each
  // one is a full copy of the archive it was writing.
  sweepOpfsSwapFiles().then(({ removed, bytes }) => {
    if (removed > 0) {
      console.info(`[WebBrain] Reclaimed ${removed} orphaned OPFS swap file(s), ${(bytes / 1024 ** 3).toFixed(2)} GB.`);
    }
  }),
]).catch((error) => {
  console.warn('[WebBrain] Apocalypse Mode startup work could not be restored:', error);
});
const agent = new Agent(providerManager);
agent.browserProxy = createBrowserProxy(chrome);
agent.strictSecretMode = false;
agent.setStandaloneOfflineRagService(createOffscreenOfflineRetrievalService());
// Every CDP pointer command first moves the tab's on-page Stop button out of
// the way of its point (agent._clearAgentStopButton, on a tab that shows the
// run), so trusted agent input reaches the page there instead of stopping it.
cdpClient.beforePointerInput = (tabId, point) => agent._clearAgentStopButton(tabId, [point]);
const ALWAYS_ALLOW_API_MUTATIONS_KEY = 'alwaysAllowApiMutations';
// apiMutationSitePrompt: true keeps each host's network permission prompt for
// write requests the default-on setting above allows (written at install, see
// below). Without it an install keeps the earlier waiver.
const alwaysAllowApiMutationsReady = chrome.storage.local
  .get({ [ALWAYS_ALLOW_API_MUTATIONS_KEY]: true, apiMutationSitePrompt: false })
  .then((stored) => {
    agent.setAlwaysAllowApiMutations(stored[ALWAYS_ALLOW_API_MUTATIONS_KEY] === true);
    agent.setApiMutationSitePrompt(stored.apiMutationSitePrompt !== false);
  })
  .catch(() => {
    // An unreadable setting must not bypass a stored opt-out.
    agent.setAlwaysAllowApiMutations(false);
    agent.setApiMutationSitePrompt(true);
  });
agent.setConversationScopeChangeListener((tabId, state) => {
  chrome.runtime.sendMessage({
    target: 'sidepanel',
    action: 'agent_update',
    tabId,
    type: 'conversation_scope',
    data: state,
  }).catch(() => {});
});
const userMemoryStore = createUserMemoryStore(chrome.storage.local);
const memcodeRecall = createMemcodeRecall({ storage: chrome.storage.local, identity: chrome.identity });
agent.memcodeRecall = memcodeRecall;
const savedWorkflowStore = createSavedWorkflowStore(chrome.storage.local);
const teacherSessionStore = createTeacherSessionStore(chrome.storage.session);
const teacherRunInterlock = createTeacherRunInterlock(teacherSessionStore, {
  automationOwnsTab: (tabId) => agent.isRunning(tabId)
    || detachedRunStarts.has(tabId)
    || scheduler.isRunning(tabId)
    || cloudRunController.isRunning(tabId),
});
agent.setRunStartGuard(async (tabId, context) => {
  if (recoveringHistoryTabs.has(tabId)) {
    // The scheduler checks this guard after reserving the tab and again when
    // the agent starts; report contention so its pending job is requeued.
    throw new Error('An agent run is already in progress for this tab: conversation recovery is in progress.');
  }
  await cloudRunController.guardRunStart(tabId, context);
  return teacherRunInterlock.guardRunStart(tabId);
});
const profileSync = new ProfileSyncManager(chrome.storage.local);

async function playWatchAlert({ style = 'default', isCurrent = () => true, planReview = null } = {}) {
  const stored = await chrome.storage.local.get('notifySound');
  if (stored?.notifySound === false) return { ok: true, muted: true };
  if (!isCurrent()) return { ok: true, stale: true };
  await ensureOffscreen();
  if (!isCurrent()) return { ok: true, stale: true };
  const result = await chrome.runtime.sendMessage({
    target: 'offscreen-watch-audio',
    action: 'play_watch_alert',
    style,
    ...(planReview ? { planReview } : {}),
  });
  if (result?.ok === false) throw new Error(result.error || 'Watch alert playback failed.');
  return result || { ok: true };
}

const scheduler = new ScheduledJobManager({
  api: chrome,
  agent,
  systemOneJudge: createSystemOneJudge(),
  loadProviders: async () => {
    await customSkillsReady;
    await clarifyTimeoutReady;
    await alwaysAllowApiMutationsReady;
    await strictSecretModeReady;
    await visionModeReady;
    await imageGenConfigReady;
    await browserBatchEnabledReady;
    await webMcpEnabledReady;
    if (providerManager.providers.size === 0) await providerManager.load();
  },
  sendUpdate: (tabId, type, data, owner) => {
    if (owner?.executionId) {
      sendScheduledAgentUpdate(tabId, type, data, owner);
      return;
    }
    chrome.runtime.sendMessage({
      target: 'sidepanel',
      action: 'agent_update',
      tabId,
      type,
      data,
    }).catch(() => {});
    maybeFlashScheduledTerminalEvent(tabId, type, data);
  },
  showIndicator: (tabId) => sendIndicatorMessage(tabId, 'WB_SHOW_AGENT_INDICATORS'),
  hideIndicator: (tabId) => sendIndicatorMessage(tabId, 'WB_HIDE_AGENT_INDICATORS'),
  playWatchAlert,
});
agent.setScheduler(scheduler);
scheduler.start();

// Wire the recorder to our provider manager so its transcription path
// can look up the user's configured Whisper-compatible provider. Must
// happen AFTER providerManager is constructed.
setRecorderProviderManager(providerManager);

const runCaptureController = createRunCaptureController({
  api: chrome,
  startRecording: startTabRecording,
  stopRecording: stopTabRecording,
});

const cloudRunController = createCloudRunController({
  chromeApi: chrome,
  agent,
  ensureOffscreen,
  sendIndicator: (tabId, type) => sendIndicatorMessage(tabId, type),
  startRecording: startTabRecording,
  stopRecording: stopTabRecording,
  workflowTrace,
});
alwaysAllowApiMutationsReady
  .then(() => cloudRunController.syncBridge())
  .catch(() => {});

const MAX_AGENT_STEPS_DEFAULT = 130;
const MAX_AGENT_STEPS_UNLIMITED_SENTINEL = 200;
const CONTEXT_MENU_ASK_SELECTION_ID = 'webbrain-ask-selection';
const CONTEXT_MENU_OPEN_CHAT_ID = 'webbrain-selection-open-chat';
const CONTEXT_MENU_OPEN_PDF_VIEWER_ID = 'webbrain-open-pdf-viewer';
const CONTEXT_MENU_ACTION_OPEN_SIDEPANEL_ID = 'webbrain-action-open-sidepanel';
const CONTEXT_MENU_MURSHID_ID = 'webbrain-murshid';
const CONTEXT_MENU_ACTION_PREFIX = 'webbrain-selection-action-';
const CONTEXT_MENU_TRANSLATE_ID = 'webbrain-selection-translate';
const CONTEXT_MENU_TRANSLATE_PREFIX = 'webbrain-selection-translate-';
const CONTEXT_MENU_GENERIC_ASK_ID = 'webbrain-selection-generic-ask';
const PDF_VIEWER_ENABLED_KEY = 'pdfViewerEnabled';
const PDF_MIME_TYPE = 'application/pdf';
const PDF_MIME_HANDLER_INSTALL_SYNC_DELAY_MS = 500;
const pdfResponseTabs = new Set();
const pdfOcrRequests = new Map();

function safeOnlinePdfUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function isPdfUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return ['http:', 'https:'].includes(url.protocol) && /\.pdf$/i.test(url.pathname);
  } catch {
    return false;
  }
}

function trackPdfResponse(details) {
  if (!Number.isInteger(details?.tabId) || details.tabId < 0) return;
  agent.noteDocumentMime(details);
  const contentType = (details.responseHeaders || [])
    .find(header => String(header?.name || '').toLowerCase() === 'content-type')?.value;
  if (/^application\/pdf(?:\s*;|$)/i.test(String(contentType))) pdfResponseTabs.add(details.tabId);
  else pdfResponseTabs.delete(details.tabId);
}

async function setNativePdfMimeHandlerEnabled(enabled) {
  if (typeof chrome.mimeHandler?.setMimeHandlerOptions !== 'function') return false;
  await chrome.mimeHandler.setMimeHandlerOptions(PDF_MIME_TYPE, {
    enabled: enabled === true,
  });
  return true;
}

async function syncNativePdfMimeHandlerFromStorage() {
  const stored = await chrome.storage.local.get({ [PDF_VIEWER_ENABLED_KEY]: true });
  return setNativePdfMimeHandlerEnabled(stored?.[PDF_VIEWER_ENABLED_KEY] === true);
}

function reportPdfMimeHandlerSyncFailure(error) {
  console.warn('[WebBrain] Could not synchronize the native PDF MIME handler option:', error);
}

function scheduleNativePdfMimeHandlerSync(delayMs = 0) {
  setTimeout(() => {
    syncNativePdfMimeHandlerFromStorage().catch(reportPdfMimeHandlerSyncFailure);
  }, delayMs);
}

function setPdfContextMenuVisibility(visible) {
  chrome.contextMenus?.update?.(CONTEXT_MENU_OPEN_PDF_VIEWER_ID, { visible: Boolean(visible) }, () => {
    void chrome.runtime.lastError;
  });
}

async function syncPdfContextMenuForActiveTab() {
  if (!chrome.contextMenus?.update || !chrome.tabs?.query) return;
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const tabId = Number(tab?.id);
  const visible = Number.isInteger(tabId) && tabId >= 0
    && (pdfResponseTabs.has(tabId) || isPdfUrl(tab?.url));
  setPdfContextMenuVisibility(visible);
}

function getPdfHandlerBaseUrl() {
  try {
    return chrome.runtime.getURL('src/ui/pdf-handler.html');
  } catch {
    return '';
  }
}

// The PDF viewer is an extension page, so sender.tab is empty. Scope the
// request to the handler that sent it: the sender must be our viewer and,
// when the sender URL carries an explicit tabId, it must match msg.tabId.
function isPdfHandlerSender(sender, tabId) {
  if (!sender || sender.id !== chrome.runtime.id) return false;
  const senderUrl = String(sender?.url || '');
  const base = getPdfHandlerBaseUrl();
  if (!base || !senderUrl.startsWith(base)) return false;
  try {
    const senderTabId = new URL(senderUrl).searchParams.get('tabId');
    if (senderTabId != null && Number(senderTabId) !== tabId) return false;
  } catch {
    return false;
  }
  return true;
}

function resolveStoredSelectionShortcutLocale(value) {
  return normalizeSelectionShortcutLocale(
    value || (typeof navigator !== 'undefined' ? navigator.language : 'en'),
  );
}

let selectionShortcutLocale = resolveStoredSelectionShortcutLocale('');
const selectionShortcutLocaleReady = chrome.storage.local.get({ wbLocale: '' })
  .then((stored) => {
    selectionShortcutLocale = resolveStoredSelectionShortcutLocale(stored?.wbLocale);
  })
  .catch(() => {});

function getContextMenuPromptStore() {
  return chrome.storage?.session || chrome.storage?.local || null;
}

const contextMenuStorage = createContextMenuStorage(getContextMenuPromptStore);

// A user Stop holds the pending browser-menu prompt of the stopped tab (and of
// its research source tab) so it cannot start on its own; the side panel lists
// it as paused until the user runs or deletes it. Storage errors never fail Stop.
function holdContextMenuPromptsAfterStop(...tabIds) {
  const uniqueTabIds = [...new Set(tabIds.filter(tabId => tabId != null).map(Number))];
  return Promise.all(uniqueTabIds.map(tabId => contextMenuStorage.hold(tabId).catch(() => null)));
}

const tabChatHandoff = createTabChatHandoffCoordinator(chrome.storage.session, {
  requestHandoff: async (tabId, { ownerId, generation }) => {
    try {
      return await chrome.runtime.sendMessage({
        target: 'sidepanel',
        action: 'tab_chat_handoff_request',
        tabId,
        ownerId,
        generation,
      });
    } catch {
      return null;
    }
  },
});

async function createContextMenus() {
  await selectionShortcutLocaleReady;
  if (!chrome.contextMenus?.create) return;
  const localization = getSelectionShortcutLocalization(selectionShortcutLocale);
  const strings = localization.strings;

  const create = (item) => {
    chrome.contextMenus.create(item, () => {
      const err = chrome.runtime.lastError;
      if (err && !/duplicate/i.test(String(err.message || err))) {
        console.warn('[WebBrain] Failed to create context menu:', err.message || err);
      }
      if (item.id === CONTEXT_MENU_OPEN_PDF_VIEWER_ID) {
        syncPdfContextMenuForActiveTab().catch(() => {});
      }
    });
  };

  chrome.contextMenus.removeAll(() => {
    void chrome.runtime.lastError;
    create({
      id: CONTEXT_MENU_ASK_SELECTION_ID,
      title: strings.askSelection,
      contexts: ['selection'],
    });
    create({ id: CONTEXT_MENU_OPEN_CHAT_ID, parentId: CONTEXT_MENU_ASK_SELECTION_ID, title: strings.openChat, contexts: ['selection'] });
    create({ id: 'webbrain-selection-separator-1', parentId: CONTEXT_MENU_ASK_SELECTION_ID, type: 'separator', contexts: ['selection'] });
    for (const [action, key] of [
      ['summarize', 'summarize'],
      ['explain', 'explain'],
      ['quiz', 'quiz'],
      ['proofread', 'proofread'],
      ['humanize', 'humanize'],
    ]) {
      create({ id: `${CONTEXT_MENU_ACTION_PREFIX}${action}`, parentId: CONTEXT_MENU_ASK_SELECTION_ID, title: strings[key], contexts: ['selection'] });
    }
    create({ id: CONTEXT_MENU_TRANSLATE_ID, parentId: CONTEXT_MENU_ASK_SELECTION_ID, title: strings.translateTo, contexts: ['selection'] });
    for (const [code, title] of Object.entries(SELECTION_TRANSLATION_LANGUAGES)) {
      create({
        id: `${CONTEXT_MENU_TRANSLATE_PREFIX}${code}`,
        parentId: CONTEXT_MENU_TRANSLATE_ID,
        title: selectionTranslationLanguageLabel(code, localization.locale) || title,
        contexts: ['selection'],
      });
    }
    create({ id: 'webbrain-selection-separator-2', parentId: CONTEXT_MENU_ASK_SELECTION_ID, type: 'separator', contexts: ['selection'] });
    create({ id: CONTEXT_MENU_GENERIC_ASK_ID, parentId: CONTEXT_MENU_ASK_SELECTION_ID, title: strings.askAbout, contexts: ['selection'] });
    create({
      id: CONTEXT_MENU_OPEN_PDF_VIEWER_ID,
      title: 'Open PDF with WebBrain',
      contexts: ['page'],
      visible: false,
    });
    create({
      id: CONTEXT_MENU_ACTION_OPEN_SIDEPANEL_ID,
      title: localization.locale === 'tr' ? 'Yan Paneli Aç' : 'Open Side Panel',
      contexts: ['action'],
    });
    create({ id: CONTEXT_MENU_MURSHID_ID, title: 'Murshid', contexts: ['action'] });
  });
}

function normalizeMaxAgentSteps(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return MAX_AGENT_STEPS_DEFAULT;
  if (n === 0 || n >= MAX_AGENT_STEPS_UNLIMITED_SENTINEL) return Infinity;
  return n >= 5 ? Math.floor(n) : MAX_AGENT_STEPS_DEFAULT;
}

// Load maxSteps setting
async function loadMaxSteps() {
  const stored = await chrome.storage.local.get('maxAgentSteps');
  agent.maxSteps = normalizeMaxAgentSteps(stored.maxAgentSteps);
  if (Number(stored.maxAgentSteps) >= MAX_AGENT_STEPS_UNLIMITED_SENTINEL) {
    await chrome.storage.local.set({ maxAgentSteps: 0 });
  }
}
loadMaxSteps();

// Stored slider: 0 = Instant, 1–1200 = wait N s, >1200 (1205) = Off.
// Runtime agent value: 0 = Instant, 1–1200 = wait, -1 = Off.
const CLARIFY_TIMEOUT_OFF_SLIDER = 1205;

function normalizeClarifyTimeoutSec(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 60;
  const sec = Math.floor(n);
  if (sec > 1200) return -1;
  return Math.min(1200, sec);
}

async function loadClarifyTimeout() {
  let stored;
  try {
    stored = await chrome.storage.local.get(['clarifyTimeoutSec', 'clarifyTimeoutSemanticsV2', 'clarifyTimeoutPolicy']);
  } catch (error) {
    // The user's choice could not be read: until a later load succeeds, a
    // timeout takes the safe answer rather than the finish default.
    agent.clarifyTimeoutPolicy = 'safe';
    throw error;
  }
  // One-shot: old 0 meant Off; new 0 means Instant and Off is >1200.
  if (!stored.clarifyTimeoutSemanticsV2) {
    const updates = { clarifyTimeoutSemanticsV2: true };
    if (Number(stored.clarifyTimeoutSec) === 0) {
      updates.clarifyTimeoutSec = CLARIFY_TIMEOUT_OFF_SLIDER;
      stored.clarifyTimeoutSec = CLARIFY_TIMEOUT_OFF_SLIDER;
    }
    await chrome.storage.local.set(updates).catch(() => {});
  }
  agent.clarifyTimeoutSec = normalizeClarifyTimeoutSec(
    stored.clarifyTimeoutSec != null ? stored.clarifyTimeoutSec : 60,
  );
  agent.clarifyTimeoutPolicy = stored.clarifyTimeoutPolicy === 'safe' ? 'safe' : 'finish';
}
// A question's timeout answer is decided when it is asked, so a run must
// not start before the user's timeout setting is loaded (or found unreadable,
// which leaves the safe answer).
const clarifyTimeoutReady = loadClarifyTimeout().catch(() => {});

async function loadAutoScreenshot() {
  const stored = await chrome.storage.local.get('autoScreenshot');
  if (stored.autoScreenshot != null) agent.autoScreenshot = stored.autoScreenshot;
}
loadAutoScreenshot();

// Settings has one Record traces switch for both trace tiers: full request
// details are recorded whenever traces are. A profile from before the merge
// can have the two set apart, so the update lines them up once and the switch
// shows what is recorded. A new install has nothing to line up and only notes
// that, so harnesses that set the tiers apart on a fresh profile keep their
// choice, as does anyone who sets them apart after the merge.
const TRACE_TIERS_MERGED_KEY = 'traceTiersMergedV1';
async function mergeTraceTiers(reason) {
  if (reason === 'install') {
    await chrome.storage.local.set({ [TRACE_TIERS_MERGED_KEY]: true });
    return;
  }
  if (reason !== 'update') return;
  const stored = await chrome.storage.local.get(['tracingEnabled', 'losslessTrace', TRACE_TIERS_MERGED_KEY]);
  if (stored[TRACE_TIERS_MERGED_KEY] === true) return;
  const updates = { [TRACE_TIERS_MERGED_KEY]: true };
  if ((stored.tracingEnabled === true) !== (stored.losslessTrace === true)) {
    updates.losslessTrace = stored.tracingEnabled === true;
  }
  await chrome.storage.local.set(updates);
}
chrome.runtime.onInstalled.addListener(({ reason }) => {
  mergeTraceTiers(reason).catch(() => {});
});

// Always allow API mutations is on by default, so leaving it on is not a
// decision to skip a site's permission prompt: a new install keeps that prompt
// for model-initiated write requests (see Agent.isApiMutationPromptWaived).
// Installs from before this marker are not migrated and keep the waiver.
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason !== 'install') return;
  chrome.storage.local.set({ apiMutationSitePrompt: true }).catch(() => {});
});

async function loadSiteAdapters() {
  const stored = await chrome.storage.local.get('useSiteAdapters');
  if (stored.useSiteAdapters != null) agent.useSiteAdapters = stored.useSiteAdapters;
}
loadSiteAdapters();

async function loadResearchEscalation() {
  const stored = await chrome.storage.local.get(['researchEscalationEnabled', 'researchEscalationEngine']);
  agent.researchEscalationEnabled = stored.researchEscalationEnabled === true;
  agent.researchEscalationEngine = String(stored.researchEscalationEngine || 'chatgpt');
}
const researchEscalationReady = loadResearchEscalation().catch(() => {});

// Local screenshot redaction (issue #312): when on, screenshots are pixelated
// over DOM-detected PII (form fields + email/phone text) BEFORE leaving the
// extension for a Vision endpoint. OFF by default.
async function loadScreenshotRedaction() {
  const stored = await chrome.storage.local.get(['screenshotRedaction', 'webbrainCloudManaged', 'helpImproveWebBrain']);
  applyVisualPreferences(agent, {
    webbrainCloudManaged: stored.webbrainCloudManaged,
    helpImproveWebBrain: stored.helpImproveWebBrain,
  });
  if (stored.helpImproveWebBrain !== true) void purgeCloudRuntimeOutbox().catch(() => {});
  if (stored.screenshotRedaction != null) agent.screenshotRedaction = !!stored.screenshotRedaction;
}
const screenshotRedactionReady = loadScreenshotRedaction().catch(() => {});

// Image budget (issue #311): screenshot quality + how many screenshots the
// agent may capture per turn, and the max image dimension. Defaults preserve
// the previous behavior (auto detail, unlimited screenshots, 1568px cap).
async function loadImageBudget() {
  const stored = await chrome.storage.local.get(['imageDetail', 'maxScreenshotsPerTurn', 'maxImageDimension']);
  agent.applyImageBudgetFromStorage(stored);
}
// Retained so handleMessage can await hydration on a cold SW start — the first
// chat must not race ahead of the persisted image-budget settings (issue #311).
const imageBudgetReady = loadImageBudget().catch(() => {});

let actionGuardsSettingsRevision = 0;
async function loadStrictSecretMode() {
  const revision = ++actionGuardsSettingsRevision;
  const stored = await chrome.storage.local.get(['strictSecretMode', 'enforceActionGuards', 'strictGuards', 'leanMode']).catch(() => null);
  agent.strictSecretMode = stored?.strictSecretMode === true;
  // A settings change can arrive while the worker is loading storage.
  if (stored && revision === actionGuardsSettingsRevision) agent.enforceActionGuards = stored.enforceActionGuards !== false;
  agent.strictGuards = stored?.strictGuards === true;
  agent.leanMode = normalizeLeanModeSetting(stored?.leanMode);
}
const strictSecretModeReady = loadStrictSecretMode().catch(() => {});

// Vision mode is on unless the user turned it off (vision-mode.js); the
// screenshot size defaults to balanced. A running task keeps its decision.
async function loadVisionMode() {
  const stored = await chrome.storage.local.get(['visionMode', 'visionQuality']).catch(() => ({}));
  agent.visionMode = normalizeVisionModeSetting(stored?.visionMode);
  agent.visionQuality = normalizeVisionQuality(stored?.visionQuality);
}
const visionModeReady = loadVisionMode().catch(() => {});

async function loadImageGenConfig() {
  const stored = await chrome.storage.local.get(IMAGE_GEN_MODEL_KEY).catch(() => ({}));
  agent.setImageGenConfig(stored?.[IMAGE_GEN_MODEL_KEY]);
}
const imageGenConfigReady = loadImageGenConfig();

let browserBatchSettingsRevision = 0;
async function loadBrowserBatchEnabled() {
  const revision = ++browserBatchSettingsRevision;
  try {
    const stored = await chrome.storage.local.get('browserBatchEnabled');
    if (revision === browserBatchSettingsRevision) agent.setBrowserBatchEnabled(stored.browserBatchEnabled !== false);
  } catch {
    // A delayed read must never override a newer explicit kill-switch change.
    if (revision === browserBatchSettingsRevision) agent.setBrowserBatchEnabled(false);
  }
}
const browserBatchEnabledReady = loadBrowserBatchEnabled();

async function loadWebMCPEnabled() {
  const stored = await chrome.storage.local.get('webMcpEnabled');
  agent.setWebMCPEnabled(stored.webMcpEnabled !== false);
}
const webMcpEnabledReady = loadWebMCPEnabled().catch(() => {
  agent.setWebMCPEnabled(false);
});

// Profile auto-fill: user-provided text (name, email, etc.) that gets
// appended to the system prompt when enabled. Plaintext in storage —
// security warning lives in the settings UI.
async function loadProfile() {
  const stored = await chrome.storage.local.get(['profileEnabled', 'profileText']);
  if (stored.profileEnabled != null) agent.profileEnabled = !!stored.profileEnabled;
  if (typeof stored.profileText === 'string') agent.profileText = stored.profileText;
  // No need to refresh live conversations on initial load — they don't
  // exist yet. Refresh only fires on user-initiated setting changes below.
}
loadProfile();

async function syncAgentUserMemoryFromStorage() {
  const [store, settings] = await Promise.all([
    userMemoryStore.load(),
    chrome.storage.local.get([
      USER_MEMORY_ENABLED_KEY,
      USER_MEMORY_MAX_PROMPT_CHARS_KEY,
    ]),
  ]);
  agent.setUserMemory({
    enabled: settings[USER_MEMORY_ENABLED_KEY] !== false,
    records: store.records,
    maxPromptChars: normalizeUserMemoryMaxPromptChars(settings[USER_MEMORY_MAX_PROMPT_CHARS_KEY]),
  });
  return store;
}
const userMemoryReady = syncAgentUserMemoryFromStorage().catch(() => {});

const USER_MEMORY_EXTRACTION_MAX_QUEUE = 10;
const USER_MEMORY_EXTRACTION_DELAY_MS = 1200;
// Long enough for a transient network/provider blip to clear, short enough
// that the timer fires before Chrome's ~30s idle service-worker teardown.
const USER_MEMORY_EXTRACTION_RETRY_DELAY_MS = 3000;
const USER_MEMORY_CLARIFICATION_BUFFER_LIMIT = 6;
let userMemoryExtractionDrainPromise = null;
let userMemoryExtractionTimer = null;
let userMemoryExtractionQueueLock = Promise.resolve();
let userMemoryStoreLock = Promise.resolve();
let savedWorkflowStoreLock = Promise.resolve();
const userMemoryTurnContextByTab = new Map();

function userMemoryTurnContextKey(tabId) {
  return String(tabId || '');
}

function getUserMemoryTurnContext(tabId) {
  const key = userMemoryTurnContextKey(tabId);
  if (!key) return { clarifications: [], formCompletion: false };
  const existing = userMemoryTurnContextByTab.get(key);
  if (existing) return existing;
  const created = { clarifications: [], formCompletion: false };
  userMemoryTurnContextByTab.set(key, created);
  return created;
}

function recordClarificationMemoryCandidate(tabId, question, answer) {
  const normalizedAnswer = normalizeUserMemoryText(answer, 500);
  if (!normalizedAnswer) return;
  const normalizedQuestion = normalizeUserMemoryText(question, 500);
  if (looksLikeSensitiveMemoryText(normalizedAnswer)
      || (normalizedQuestion && looksLikeSensitiveMemoryText(normalizedQuestion))) {
    return;
  }
  const context = getUserMemoryTurnContext(tabId);
  context.clarifications.push({
    question: normalizedQuestion,
    answer: normalizedAnswer,
  });
  if (context.clarifications.length > USER_MEMORY_CLARIFICATION_BUFFER_LIMIT) {
    context.clarifications = context.clarifications.slice(-USER_MEMORY_CLARIFICATION_BUFFER_LIMIT);
  }
}

function recordFormCompletionMemoryCandidate(tabId, answer) {
  const normalizedAnswer = String(answer || '').trim().toLowerCase();
  if (!['once', 'always', 'yes', 'submit'].includes(normalizedAnswer)) return;
  getUserMemoryTurnContext(tabId).formCompletion = true;
}

function formatClarificationMemoryText(clarifications = []) {
  return clarifications
    .map((item) => {
      const answer = normalizeUserMemoryText(item?.answer, 500);
      if (!answer) return '';
      const question = normalizeUserMemoryText(item?.question, 500);
      return question
        ? `Clarification answer: ${question} -> ${answer}`
        : `Clarification answer: ${answer}`;
    })
    .filter(Boolean)
    .join('\n');
}

function takeUserMemoryTurnExtractionPayload(tabId, payload = {}) {
  const key = userMemoryTurnContextKey(tabId);
  const context = key ? userMemoryTurnContextByTab.get(key) : null;
  if (key) userMemoryTurnContextByTab.delete(key);
  const clarificationText = formatClarificationMemoryText(context?.clarifications);
  return {
    ...payload,
    clarificationText,
    formCompletion: context?.formCompletion === true,
    sourceContext: context?.formCompletion === true
      ? 'form_completion'
      : clarificationText
        ? 'clarification_response'
        : payload.sourceContext,
  };
}

function clearUserMemoryTurnContext(tabId) {
  const key = userMemoryTurnContextKey(tabId);
  if (key) userMemoryTurnContextByTab.delete(key);
}

async function loadUserMemoryExtractionQueue() {
  const stored = await chrome.storage.local.get(USER_MEMORY_EXTRACTION_QUEUE_KEY);
  const queue = Array.isArray(stored[USER_MEMORY_EXTRACTION_QUEUE_KEY])
    ? stored[USER_MEMORY_EXTRACTION_QUEUE_KEY]
    : [];
  return queue.slice(-USER_MEMORY_EXTRACTION_MAX_QUEUE);
}

async function saveUserMemoryExtractionQueue(queue) {
  await chrome.storage.local.set({
    [USER_MEMORY_EXTRACTION_QUEUE_KEY]: Array.isArray(queue)
      ? queue.slice(-USER_MEMORY_EXTRACTION_MAX_QUEUE)
      : [],
  });
}

async function isUserMemoryExtractionEnabled() {
  const stored = await chrome.storage.local.get({
    [USER_MEMORY_ENABLED_KEY]: true,
    [USER_MEMORY_AUTO_CAPTURE_KEY]: true,
  });
  return stored[USER_MEMORY_ENABLED_KEY] !== false
    && stored[USER_MEMORY_AUTO_CAPTURE_KEY] === true;
}

async function isUserMemoryFormCaptureEnabled() {
  const stored = await chrome.storage.local.get({ [USER_MEMORY_FORM_CAPTURE_KEY]: true });
  return stored[USER_MEMORY_FORM_CAPTURE_KEY] === true;
}

async function withUserMemoryExtractionQueueLock(task) {
  const run = userMemoryExtractionQueueLock.then(task, task);
  userMemoryExtractionQueueLock = run.catch(() => {});
  return run;
}

async function updateUserMemoryExtractionQueue(updater) {
  return withUserMemoryExtractionQueueLock(async () => {
    const queue = await loadUserMemoryExtractionQueue();
    const nextQueue = await updater(queue);
    await saveUserMemoryExtractionQueue(Array.isArray(nextQueue) ? nextQueue : queue);
    return nextQueue;
  });
}

async function clearUserMemoryExtractionQueue() {
  await updateUserMemoryExtractionQueue(() => []);
}

function shouldClearUserMemoryExtractionQueueForChanges(changes) {
  return changes[USER_MEMORY_ENABLED_KEY]?.newValue === false
    || (changes[USER_MEMORY_AUTO_CAPTURE_KEY] && changes[USER_MEMORY_AUTO_CAPTURE_KEY].newValue !== true);
}

async function claimUserMemoryExtractionJob(jobId) {
  if (!jobId) return false;
  let claimed = false;
  await updateUserMemoryExtractionQueue((queue) => {
    const index = queue.findIndex((job) => job?.id === jobId);
    if (index >= 0) {
      queue.splice(index, 1);
      claimed = true;
    }
    return queue;
  });
  return claimed;
}

async function peekUserMemoryExtractionJob() {
  let job = null;
  await withUserMemoryExtractionQueueLock(async () => {
    const queue = await loadUserMemoryExtractionQueue();
    job = queue[0] || null;
  });
  return job;
}

async function removeUserMemoryExtractionJob(jobId) {
  if (!jobId) return;
  await updateUserMemoryExtractionQueue((queue) => {
    return queue.filter((job) => job?.id !== jobId);
  });
}

async function markUserMemoryExtractionJobFailed(jobId) {
  if (!jobId) return;
  await updateUserMemoryExtractionQueue((queue) => {
    return queue.map((job) => {
      if (job?.id !== jobId) return job;
      const attempts = Number(job.attempts || 0);
      if (attempts >= 1) return null;
      return { ...job, attempts: attempts + 1 };
    }).filter(Boolean);
  });
}

async function withUserMemoryStoreLock(task) {
  const run = userMemoryStoreLock.then(task, task);
  userMemoryStoreLock = run.catch(() => {});
  return run;
}

async function withSavedWorkflowStoreLock(task) {
  const run = savedWorkflowStoreLock.then(task, task);
  savedWorkflowStoreLock = run.catch(() => {});
  return run;
}

async function withTeacherSessionStoreLock(task) {
  return teacherRunInterlock.withLock(task);
}

function publicTeacherSession(session) {
  return session ? {
    active: true,
    name: session.name,
    actionCount: session.actions?.length || 0,
    startedAt: session.startedAt,
  } : { active: false };
}

async function notifyTeacherState(tabId, session) {
  if (tabId == null) return false;
  try {
    const response = await chrome.tabs.sendMessage(tabId, {
      target: 'content',
      action: 'teacher_state',
      state: publicTeacherSession(session),
    });
    return response?.teacherCaptureReady === true;
  } catch {
    return false;
  }
}

async function applyUserMemoryExtractionOperationsToCurrentStore(jobId, operations) {
  return withUserMemoryStoreLock(async () => {
    if (!await isUserMemoryExtractionEnabled()) {
      await clearUserMemoryExtractionQueue();
      return { changed: false, claimed: false, disabled: true };
    }
    if (!await claimUserMemoryExtractionJob(jobId)) return { changed: false, claimed: false };
    const latestStore = await userMemoryStore.load();
    const applied = applyUserMemoryExtractionOperations(latestStore, operations);
    if (applied.changed) applied.store = await userMemoryStore.save(applied.store);
    return { ...applied, claimed: true };
  });
}

function notifyUserMemoryCreated() {
  chrome.runtime.sendMessage({
    target: 'sidepanel',
    action: 'user_memory_created',
  }).catch(() => {});
}

function scheduleUserMemoryExtractionDrain(delayMs = USER_MEMORY_EXTRACTION_DELAY_MS) {
  if (userMemoryExtractionTimer) clearTimeout(userMemoryExtractionTimer);
  userMemoryExtractionTimer = setTimeout(() => {
    userMemoryExtractionTimer = null;
    drainUserMemoryExtractionQueue().catch((error) => {
      console.warn('[WebBrain] user-memory extraction failed:', error);
    });
  }, delayMs);
}

async function enqueueUserMemoryExtraction(payload = {}) {
  if (!await isUserMemoryExtractionEnabled()) return { queued: false, reason: 'disabled' };
  const clarificationText = normalizeUserMemoryText(payload.clarificationText, 1000);
  const sourceContext = normalizeUserMemoryExtractionSourceContext(payload.sourceContext);
  const formCompletionTurn = sourceContext === 'form_completion';
  // Deliberate privacy stance: form-completion turns never forward raw turn
  // text — the typed message and assistant reply may embed form values — so a
  // form turn without sanitized clarification answers is skipped entirely,
  // even if the user also typed a durable preference. /memory --add still works.
  if (formCompletionTurn) {
    if (!await isUserMemoryFormCaptureEnabled()) {
      return { queued: false, reason: 'form_capture_disabled' };
    } else if (!clarificationText) {
      return { queued: false, reason: 'form_capture_empty' };
    }
  }
  const userText = normalizeUserMemoryText([
    formCompletionTurn ? '' : payload.userText,
    clarificationText,
  ].filter(Boolean).join('\n'), 2000);
  const assistantText = normalizeUserMemoryText(
    formCompletionTurn ? 'Completed form task; explicit clarification answers recorded.' : payload.assistantText,
    2000,
  );
  if (!userText || !assistantText) return { queued: false, reason: 'empty' };
  await updateUserMemoryExtractionQueue((queue) => {
    queue.push({
      id: `memjob_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userText,
      assistantText,
      mode: ['ask', 'act', 'dev'].includes(payload.mode) ? payload.mode : 'ask',
      succeeded: payload.succeeded !== false,
      sourceContext,
      conversationId: normalizeUserMemoryText(payload.conversationId, 200),
      attempts: 0,
      createdAt: Date.now(),
    });
    return queue;
  });
  scheduleUserMemoryExtractionDrain();
  return { queued: true };
}

function enqueueUserMemoryExtractionAfterTurn(payload) {
  queueMicrotask(() => {
    enqueueUserMemoryExtraction(payload).catch((error) => {
      console.warn('[WebBrain] failed to enqueue user-memory extraction:', error);
    });
  });
}

async function drainUserMemoryExtractionQueue() {
  if (userMemoryExtractionDrainPromise) return userMemoryExtractionDrainPromise;
  userMemoryExtractionDrainPromise = (async () => {
    while (true) {
      if (!await isUserMemoryExtractionEnabled()) return;
      const job = await peekUserMemoryExtractionJob();
      if (!job) return;
      if (job.sourceContext === 'form_completion' && !await isUserMemoryFormCaptureEnabled()) {
        await removeUserMemoryExtractionJob(job.id);
        continue;
      }

      try {
        await customSkillsReady;
        if (providerManager.providers.size === 0) await providerManager.load();
        const store = await userMemoryStore.load();
        const provider = providerManager.getActive();
        const costState = agent._newCostRunState();
        const result = await agent._chatWithCostAllowance(provider, buildUserMemoryExtractionMessages({
          userText: job.userText,
          assistantText: job.assistantText,
          memories: store.records,
          mode: job.mode,
          succeeded: job.succeeded,
          sourceContext: job.sourceContext,
        }), { maxTokens: 600, temperature: 0 }, costState, {
          conversationId: job.conversationId || null,
          generationName: 'memory',
        });
        const operations = parseUserMemoryExtractionResult(result?.content || '');
        const applied = await applyUserMemoryExtractionOperationsToCurrentStore(job.id, operations);
        if (applied.changed) {
          await syncAgentUserMemoryFromStorage();
          if (applied.created) notifyUserMemoryCreated();
        }
      } catch (error) {
        if (agent._isCostAllowanceError?.(error)) {
          await removeUserMemoryExtractionJob(job.id);
          return;
        }
        await markUserMemoryExtractionJobFailed(job.id);
        scheduleUserMemoryExtractionDrain(USER_MEMORY_EXTRACTION_RETRY_DELAY_MS);
        return;
      }
    }
  })().finally(() => {
    userMemoryExtractionDrainPromise = null;
  });
  return userMemoryExtractionDrainPromise;
}

async function loadPackagedSkillRecords(sources = PACKAGED_SKILL_SOURCES) {
  const records = [];
  for (const source of sources) {
    const response = await fetch(chrome.runtime.getURL(source.path));
    if (!response.ok) {
      throw new Error(`Packaged skill ${source.id} failed to load: HTTP ${response.status}`);
    }
    records.push({
      id: source.id,
      name: source.name,
      sourceType: 'built-in',
      sourceUrl: source.path,
      content: await response.text(),
      createdAt: 0,
    });
  }
  return records;
}

async function loadDefaultSkillRecords() {
  return loadPackagedSkillRecords(DEFAULT_SKILL_SOURCES);
}

async function refreshPackagedSkillRecords(skills) {
  const existingBuiltIns = skills.filter((skill) => skill.sourceType === 'built-in');
  if (existingBuiltIns.length === 0) return { skills, changed: false };

  const packaged = new Map((await loadPackagedSkillRecords()).map((skill) => [skill.id, skill]));
  let changed = false;
  const refreshed = skills.map((skill) => {
    const current = packaged.get(skill.id);
    if (!current || skill.sourceType !== 'built-in') return skill;
    const result = refreshBuiltInSkillRecord(skill, current);
    if (result.changed) changed = true;
    return result.skill;
  });
  return { skills: changed ? normalizeCustomSkills(refreshed) : skills, changed };
}

async function loadCustomSkills() {
  const stored = await chrome.storage.local.get([
    CUSTOM_SKILLS_STORAGE_KEY,
    DEFAULT_SKILLS_REMOVED_STORAGE_KEY,
    DEFAULT_SKILLS_SEEDED_STORAGE_KEY,
    'enableAllPackagedSkills',
  ]);
  const storedSkills = Array.isArray(stored[CUSTOM_SKILLS_STORAGE_KEY])
    ? stored[CUSTOM_SKILLS_STORAGE_KEY]
    : [];
  const retainedSkills = removeRetiredPackagedSkills(storedSkills);
  let skills = normalizeCustomSkills(retainedSkills);
  if (retainedSkills.length !== storedSkills.length) {
    try {
      await chrome.storage.local.set({ [CUSTOM_SKILLS_STORAGE_KEY]: skills });
    } catch (error) {
      console.warn('[WebBrain] Retired packaged skills could not be removed', error);
    }
  }
  const removedDefaultIds = new Set(normalizeDefaultSkillRemovalIds(stored[DEFAULT_SKILLS_REMOVED_STORAGE_KEY]));
  try {
    const existingIds = new Set(skills.map((skill) => skill.id));
    const room = Math.max(0, MAX_CUSTOM_SKILLS - skills.length);
    const packagedSources = stored.enableAllPackagedSkills
      ? PACKAGED_SKILL_SOURCES
      : DEFAULT_SKILL_SOURCES;
    const defaultSkills = (await loadPackagedSkillRecords(packagedSources))
      .filter((skill) => !existingIds.has(skill.id) && !removedDefaultIds.has(skill.id))
      .slice(0, room);
    if (defaultSkills.length || !stored[DEFAULT_SKILLS_SEEDED_STORAGE_KEY]) {
      skills = normalizeCustomSkills([...defaultSkills, ...skills]);
      const update = {
        [CUSTOM_SKILLS_STORAGE_KEY]: skills,
        [DEFAULT_SKILLS_SEEDED_STORAGE_KEY]: true,
      };
      const normalizedRemoved = normalizeDefaultSkillRemovalIds(stored[DEFAULT_SKILLS_REMOVED_STORAGE_KEY]);
      if (JSON.stringify(normalizedRemoved) !== JSON.stringify(stored[DEFAULT_SKILLS_REMOVED_STORAGE_KEY] || [])) {
        update[DEFAULT_SKILLS_REMOVED_STORAGE_KEY] = normalizedRemoved;
      }
      await chrome.storage.local.set(update);
    }
  } catch (e) {
    console.warn('[WebBrain] Default skills could not be loaded', e);
  }
  try {
    const refreshed = await refreshPackagedSkillRecords(skills);
    if (refreshed.changed) {
      skills = refreshed.skills;
      await chrome.storage.local.set({ [CUSTOM_SKILLS_STORAGE_KEY]: skills });
    }
  } catch (e) {
    console.warn('[WebBrain] Packaged skills could not be refreshed', e);
  }
  agent.setCustomSkills(skills);
}
const customSkillsReady = loadCustomSkills();

// Local browsers require a valid key and explicit consent. Managed Cloud
// browsers use the broker flag and never use a CapSolver key from storage.
const captchaBridgeRegistration = createCaptchaBridgeRegistration(chrome);
async function loadCaptchaSolver() {
  const stored = await chrome.storage.local.get(CAPTCHA_SETTINGS_KEYS);
  const providers = getCaptchaProviders(stored);
  agent.captchaProviderIds = providers.map(provider => provider.id);
  agent.captchaSolverEnabled = providers.length > 0;
  await captchaBridgeRegistration.sync(agent.captchaSolverEnabled);
}
loadCaptchaSolver().catch(error => console.warn('[WebBrain] CAPTCHA settings could not be loaded', error));

// Cookie banners (docs/cookie-banners.md): autoconsent runs only in tabs the
// setting covers, and only through this host, which also reads and watches
// that setting. Its listeners are registered here, at worker start, so a
// navigation can wake the worker.
const cookieBannerHost = createCookieBannerHost(chrome, {
  isRunActive: tabId => agent.isRunning(tabId) && !agent.abortFlags.get(tabId),
  runMode: tabId => agent._effectiveRunMode(tabId),
});
cookieBannerHost.start();
agent.setCookieBannerHost(cookieBannerHost);

function normalizePlanBeforeActMode(stored = {}) {
  if (stored.planBeforeActMode === 'try' || stored.planBeforeActMode === 'strict' || stored.planBeforeActMode === 'off') {
    return stored.planBeforeActMode;
  }
  if (stored.planBeforeAct === true) return 'strict';
  if (stored.planBeforeAct === false) return 'off';
  return 'try';
}

function applyPlanBeforeActMode(mode) {
  if (typeof agent.setPlanBeforeActMode === 'function') {
    agent.setPlanBeforeActMode(mode);
    return;
  }
  agent.planBeforeActMode = mode;
  agent.planBeforeAct = mode !== 'off';
}

async function loadPlanBeforeAct() {
  const stored = await chrome.storage.local.get(['planBeforeActMode', 'planBeforeAct']);
  applyPlanBeforeActMode(normalizePlanBeforeActMode(stored));
}

function normalizePlanReviewMode(stored = {}) {
  return stored.planReviewMode === 'always' || stored.planReviewMode === 'never' || stored.planReviewMode === 'confidence'
    ? stored.planReviewMode
    : 'confidence';
}

function normalizePlanReviewConfidenceThreshold(stored = {}) {
  let threshold = Number(stored.planReviewConfidenceThreshold);
  // Unset reads as the product default the Settings slider shows (75%).
  if (!Number.isFinite(threshold)) threshold = 0.75;
  if (threshold > 1 && threshold <= 100) threshold /= 100;
  // Match the settings slider's [50%, 99%] range so an out-of-band stored
  // value can't disable the review gate while the UI shows an in-range value.
  return Math.max(0.5, Math.min(0.99, threshold));
}

function applyPlanReviewSettings(stored = {}) {
  const settings = {
    mode: normalizePlanReviewMode(stored),
    confidenceThreshold: normalizePlanReviewConfidenceThreshold(stored),
  };
  if (typeof agent.setPlanReviewSettings === 'function') {
    agent.setPlanReviewSettings(settings);
    return;
  }
  agent.planReviewMode = settings.mode;
  agent.planReviewConfidenceThreshold = settings.confidenceThreshold;
}

async function loadPlanReviewSettings() {
  const stored = await chrome.storage.local.get(['planReviewMode', 'planReviewConfidenceThreshold']);
  applyPlanReviewSettings(stored);
}
// Hydrate once at SW boot. handleMessage awaits this promise so the first chat
// can't race ahead of hydration, but it does NOT re-read storage per message —
// the storage.onChanged listener below keeps the planner mode in sync. (#5)
const planBeforeActReady = loadPlanBeforeAct();
const planReviewReady = loadPlanReviewSettings();

async function showFirstInstallGuide(details) {
  if (details?.reason !== 'install') return;
  await chrome.storage.local.set({ pinCoachmarkPending: true }).catch((error) => {
    console.warn('[WebBrain] Could not prepare the first-open pin coachmark:', error);
  });
  try {
    await chrome.tabs.create({
      url: chrome.runtime.getURL('src/ui/install.html'),
      active: true,
    });
  } catch (error) {
    console.warn('[WebBrain] Could not open the first-install pinning guide:', error);
  }
}

// Initialize on install
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'update') {
    void refreshOpenTabOverlays().catch(() => {});
  }
  await showFirstInstallGuide(details);
  await createContextMenus();
  await providerManager.load();
  await loadMaxSteps();
  await loadClarifyTimeout();
  await syncAgentUserMemoryFromStorage().catch(() => {});
  await cloudRunController.syncBridge().catch(() => {});
  // Chrome registers the manifest handler with enabled=true after install.
  // Reconcile now and once more after registration settles so the native
  // default cannot overwrite the extension's opt-in default. The in-handler
  // storage guard covers the short installation window between these calls.
  await syncNativePdfMimeHandlerFromStorage().catch(reportPdfMimeHandlerSyncFailure);
  scheduleNativePdfMimeHandlerSync(PDF_MIME_HANDLER_INSTALL_SYNC_DELAY_MS);
  scheduleUserMemoryExtractionDrain(5000);
  console.log('[WebBrain] Extension installed, providers loaded.');
});

// Also load on startup
chrome.runtime.onStartup?.addListener(async () => {
  await syncNativePdfMimeHandlerFromStorage().catch(reportPdfMimeHandlerSyncFailure);
  await createContextMenus();
  await providerManager.load();
  await loadMaxSteps();
  await loadClarifyTimeout();
  await syncAgentUserMemoryFromStorage().catch(() => {});
  await cloudRunController.syncBridge().catch(() => {});
  scheduleUserMemoryExtractionDrain(5000);
});

// Listen for setting changes
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes[PDF_VIEWER_ENABLED_KEY]) {
    const value = changes[PDF_VIEWER_ENABLED_KEY].newValue;
    setNativePdfMimeHandlerEnabled(value === undefined || value === true)
      .catch(reportPdfMimeHandlerSyncFailure);
  }
  if (changes.wbLocale) {
    selectionShortcutLocale = normalizeSelectionShortcutLocale(changes.wbLocale.newValue);
    createContextMenus().catch(() => {});
  }
  if (PROFILE_SYNC_DATA_KEYS.some((key) => changes[key])) profileSync.noteChanges(changes).catch(() => {});
  if (changes.providers || changes.activeProvider || changes.helpImproveWebBrain) providerManager.load().catch(() => {});
  if (changes.webbrainCloudBridgeEnabled || changes.webbrainCloudBridgeUrl
    || changes.webbrainCloudBridgeToken || changes.webbrainCloudBridgeBrowserId
    || changes.webbrainCloudBridgeLegacyBearerAuth
    || changes.webbrainCloudBridgePairingKey) {
    cloudRunController.syncBridge().catch(() => {});
  }
  if (changes.maxAgentSteps) {
    agent.maxSteps = normalizeMaxAgentSteps(changes.maxAgentSteps.newValue);
  }
  if (changes.clarifyTimeoutSec) {
    agent.clarifyTimeoutSec = normalizeClarifyTimeoutSec(changes.clarifyTimeoutSec.newValue);
  }
  if (changes.clarifyTimeoutPolicy) {
    agent.clarifyTimeoutPolicy = changes.clarifyTimeoutPolicy.newValue === 'safe' ? 'safe' : 'finish';
  }
  if (changes.autoScreenshot) {
    agent.autoScreenshot = changes.autoScreenshot.newValue;
  }
  // Any change that affects the composed system prompt needs to refresh
  // already-open conversations so the next turn sees the update — without
  // wiping the chat history.
  let refreshPrompts = false;
  if (areaName === 'local' && changes[IMAGE_GEN_MODEL_KEY]) {
    agent.setImageGenConfig(changes[IMAGE_GEN_MODEL_KEY].newValue);
  }
  if (changes[ALWAYS_ALLOW_API_MUTATIONS_KEY]) {
    const value = changes[ALWAYS_ALLOW_API_MUTATIONS_KEY].newValue;
    agent.setAlwaysAllowApiMutations(value === undefined || value === true);
    refreshPrompts = true;
  }
  if (changes.apiMutationSitePrompt) {
    const value = changes.apiMutationSitePrompt.newValue;
    agent.setApiMutationSitePrompt(value !== undefined && value !== false);
  }
  if (changes.useSiteAdapters) {
    agent.useSiteAdapters = changes.useSiteAdapters.newValue;
    refreshPrompts = true;
  }
  if (changes.researchEscalationEnabled || changes.researchEscalationEngine) {
    if (changes.researchEscalationEnabled) {
      agent.researchEscalationEnabled = changes.researchEscalationEnabled.newValue === true;
    }
    if (changes.researchEscalationEngine) {
      agent.researchEscalationEngine = String(changes.researchEscalationEngine.newValue || 'chatgpt');
    }
    refreshPrompts = true;
  }
  if (areaName === 'local' && (changes.webbrainCloudManaged || changes.helpImproveWebBrain)) {
    if (changes.helpImproveWebBrain && changes.helpImproveWebBrain.newValue !== true) {
      void purgeCloudRuntimeOutbox().catch(() => {});
    }
    applyVisualPreferences(agent, {
      ...(changes.webbrainCloudManaged ? { webbrainCloudManaged: changes.webbrainCloudManaged.newValue } : {}),
      ...(changes.helpImproveWebBrain ? { helpImproveWebBrain: changes.helpImproveWebBrain.newValue } : {}),
    });
  }
  if (changes.screenshotRedaction) {
    agent.screenshotRedaction = !!changes.screenshotRedaction.newValue;
  }
  if (changes.imageDetail || changes.maxScreenshotsPerTurn || changes.maxImageDimension) {
    agent.applyImageBudgetFromStorage({
      imageDetail: changes.imageDetail ? changes.imageDetail.newValue : undefined,
      maxScreenshotsPerTurn: changes.maxScreenshotsPerTurn ? changes.maxScreenshotsPerTurn.newValue : undefined,
      maxImageDimension: changes.maxImageDimension ? changes.maxImageDimension.newValue : undefined,
    });
  }
  if (changes[API_MUTATION_OBSERVER_KEY]) {
    const value = changes[API_MUTATION_OBSERVER_KEY].newValue;
    setApiMutationObserverEnabled(value === undefined || value === true);
  }
  if (areaName === 'local' && changes.browserBatchEnabled) {
    browserBatchSettingsRevision++;
    agent.setBrowserBatchEnabled(changes.browserBatchEnabled.newValue !== false);
  }
  if (areaName === 'local' && changes.enforceActionGuards) {
    actionGuardsSettingsRevision++;
    agent.enforceActionGuards = changes.enforceActionGuards.newValue !== false;
  }
  if (changes.strictGuards) {
    agent.strictGuards = changes.strictGuards.newValue === true;
  }
  // A running task keeps the mode it started with; the next run uses this.
  if (changes.leanMode) {
    agent.leanMode = normalizeLeanModeSetting(changes.leanMode.newValue);
  }
  // Like lean mode, a running task keeps the vision decision it started with.
  if (changes.visionMode) {
    agent.visionMode = normalizeVisionModeSetting(changes.visionMode.newValue);
    agent._refreshSystemPrompts?.();
  }
  if (changes.visionQuality) {
    agent.visionQuality = normalizeVisionQuality(changes.visionQuality.newValue);
  }
  if (changes.strictSecretMode) {
    agent.strictSecretMode = changes.strictSecretMode.newValue === true;
    // Strict mode also appends a global system note after enabled skills, so
    // refresh live conversations immediately as well as rebuilding at turn start.
    refreshPrompts = true;
  }
  if (changes.webMcpEnabled) {
    agent.setWebMCPEnabled(changes.webMcpEnabled.newValue !== false);
  }
  if (changes.profileEnabled) {
    agent.profileEnabled = !!changes.profileEnabled.newValue;
    refreshPrompts = true;
  }
  if (changes.profileText) {
    agent.profileText = changes.profileText.newValue || '';
    refreshPrompts = true;
  }
  if (changes[USER_MEMORY_ENABLED_KEY] || changes[USER_MEMORY_MAX_PROMPT_CHARS_KEY] || changes[USER_MEMORY_STORAGE_KEY]) {
    const memoryUpdate = {};
    if (changes[USER_MEMORY_ENABLED_KEY]) {
      memoryUpdate.enabled = changes[USER_MEMORY_ENABLED_KEY].newValue !== false;
    }
    if (changes[USER_MEMORY_MAX_PROMPT_CHARS_KEY]) {
      memoryUpdate.maxPromptChars = normalizeUserMemoryMaxPromptChars(changes[USER_MEMORY_MAX_PROMPT_CHARS_KEY].newValue);
    }
    if (changes[USER_MEMORY_STORAGE_KEY]) {
      memoryUpdate.records = normalizeUserMemoryStore(changes[USER_MEMORY_STORAGE_KEY].newValue).records;
    }
    agent.setUserMemory(memoryUpdate);
  }
  if (shouldClearUserMemoryExtractionQueueForChanges(changes)) {
    clearUserMemoryExtractionQueue().catch((error) => {
      console.warn('[WebBrain] failed to clear user-memory extraction queue:', error);
    });
  }
  if (changes[CUSTOM_SKILLS_STORAGE_KEY]) {
    const storedSkills = Array.isArray(changes[CUSTOM_SKILLS_STORAGE_KEY].newValue)
      ? changes[CUSTOM_SKILLS_STORAGE_KEY].newValue
      : [];
    const retainedSkills = removeRetiredPackagedSkills(storedSkills);
    agent.customSkills = normalizeCustomSkills(retainedSkills);
    if (retainedSkills.length !== storedSkills.length) {
      chrome.storage.local.set({ [CUSTOM_SKILLS_STORAGE_KEY]: agent.customSkills }).catch((error) => {
        console.warn('[WebBrain] Retired packaged skills could not be removed', error);
      });
    }
    refreshPrompts = true;
  }
  if (CAPTCHA_SETTINGS_KEYS.some(key => changes[key])) {
    loadCaptchaSolver()
      .then(() => agent._refreshSystemPrompts())
      .catch((error) => console.warn('[WebBrain] CAPTCHA settings could not be refreshed', error));
  }
  if (changes.planBeforeActMode || changes.planBeforeAct) {
    applyPlanBeforeActMode(normalizePlanBeforeActMode({
      planBeforeActMode: changes.planBeforeActMode?.newValue,
      planBeforeAct: changes.planBeforeAct?.newValue,
    }));
  }
  if (changes.planReviewMode || changes.planReviewConfidenceThreshold) {
    applyPlanReviewSettings({
      planReviewMode: changes.planReviewMode?.newValue ?? agent.planReviewMode,
      planReviewConfidenceThreshold: changes.planReviewConfidenceThreshold?.newValue ?? agent.planReviewConfidenceThreshold,
    });
  }
  if (refreshPrompts) agent._refreshSystemPrompts();
});

const APOCALYPSE_DOWNLOAD_TARGET = 'offscreen-apocalypse-download';

/**
 * Run one archive download pass in the offscreen document.
 *
 * `Worker` is undefined in an MV3 service worker, so openSyncWriter() can never
 * succeed here: every wake fell back to createWritable({ keepExistingData:
 * true }), and Chrome copies the entire archive into a fresh `.crswap` file
 * each time that runs. The offscreen document can create the dedicated writer
 * worker, so the durable FileSystemSyncAccessHandle path is taken instead.
 *
 * chrome.alarms is not available to offscreen documents, so the next wake is
 * scheduled here once the pass resolves.
 */
async function sendApocalypseOffscreenCommand(command, payload = {}) {
  await ensureOffscreen();
  const response = await chrome.runtime.sendMessage({
    target: APOCALYPSE_DOWNLOAD_TARGET,
    command,
    payload,
  });
  if (!response) throw new Error('the offscreen archive host did not respond');
  if (response.ok !== true) throw new Error(response.error || 'offscreen archive command failed');
  return response.result;
}

async function runApocalypseDownloadPass() {
  let passError = null;
  try {
    return await sendApocalypseOffscreenCommand('processNext');
  } catch (error) {
    passError = error;
    throw error;
  } finally {
    try {
      await apocalypseController.syncDownloadSchedule();
    } catch (scheduleError) {
      if (!passError) throw scheduleError;
      console.warn('[WebBrain] Failed to re-arm the Apocalypse archive download:', scheduleError);
    }
  }
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm?.name === APOCALYPSE_DOWNLOAD_ALARM) {
    const releaseKeepalive = acquireRunKeepalive();
    runApocalypseDownloadPass().catch((error) => {
      console.warn('[WebBrain] Apocalypse Mode archive download failed:', error);
    }).finally(releaseKeepalive);
  } else if (alarm?.name === APOCALYPSE_UPDATE_ALARM) {
    apocalypseController.checkForUpdates().catch((error) => {
      console.warn('[WebBrain] Apocalypse Mode update check failed:', error);
    });
  }
});

// ────────────────────────────────────────────────────────────────────────
// Side-panel visibility model — Claude-for-Chrome style
//
// We use a per-window "WebBrain" tab group to keep an active sidebar session
// visually organized. When automatic grouping is enabled and the user clicks
// the action, the source tab joins (or seeds) that group. Side-panel access is
// still enabled per tab, so opting out of grouping never disables the panel.
//
// Why this and not a per-tab Set?
//
// Chrome's `sidePanel.setOptions({enabled: false})` doesn't actively close
// an already-open panel — it only prevents future opens. With a per-tab Set
// the panel was visible on every tab the user had ever clicked the action
// on, which mounted up across a session. Group membership is observable to
// the user (they see the colored group label) and matches the agent's grouping
// of internal helper tabs and target=_blank redirects.
//
// `panelTabs` survives as a fallback for old Chromes without `tabGroups`
// (pre-89, very rare). On modern Chrome the group map is the source of truth.
// ────────────────────────────────────────────────────────────────────────

// Legacy per-tab fallback (used only if chrome.tabGroups is unavailable).
const panelTabs = new Set();
const PANEL_TABS_KEY = 'panelTabs';

async function loadPanelTabs() {
  try {
    const stored = await chrome.storage.session.get(PANEL_TABS_KEY);
    if (Array.isArray(stored[PANEL_TABS_KEY])) {
      stored[PANEL_TABS_KEY].forEach(id => panelTabs.add(id));
    }
  } catch (e) { /* session storage not available */ }
}
function savePanelTabs() {
  chrome.storage.session?.set({ [PANEL_TABS_KEY]: Array.from(panelTabs) }).catch(() => {});
}
loadPanelTabs();

// (Tab recorder state + Whisper-transcription helpers moved to
// src/recorder/host.js so the agent's prompt-driven tools can share
// the exact same orchestration with the sidepanel button. background.js
// just exposes routes that call into the module.)

// Per-window WebBrain group ID. windowId -> tabGroups groupId.
const webBrainGroupByWindow = new Map();
const WB_GROUPS_KEY = 'webBrainGroupByWindow';

async function loadWebBrainGroups() {
  if (!chrome.tabGroups) return;
  try {
    const stored = await chrome.storage.session.get(WB_GROUPS_KEY);
    const arr = stored[WB_GROUPS_KEY];
    if (Array.isArray(arr)) {
      // Validate each group still exists before re-adopting — Chrome may
      // have closed some between sessions / service-worker restarts.
      for (const [windowId, groupId] of arr) {
        try {
          await chrome.tabGroups.get(groupId);
          webBrainGroupByWindow.set(windowId, groupId);
        } catch { /* group gone, skip */ }
      }
    }
  } catch { /* session storage unavailable */ }
}
function saveWebBrainGroups() {
  chrome.storage.session?.set({
    [WB_GROUPS_KEY]: Array.from(webBrainGroupByWindow.entries()),
  }).catch(() => {});
}
loadWebBrainGroups();

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(() => {});

// Panel visibility model — opt-in per tab (Cmd+T no longer leaks the panel).
//
// We deliberately do NOT keep `side_panel.default_path` in the manifest and
// we do NOT proactively call setOptions on tab activation. Both of those
// would re-enable the panel on every tab and recreate the "Cmd+T opens a
// new tab and the running agent's progress paints into it" bug.
//
// Enablement happens only on explicit user intent:
//
//   * `chrome.action.onClicked`  — user clicked the toolbar icon on tab X.
//     The handler fires a fire-and-forget `setOptions({tabId:X, enabled:true})`
//     and `sidePanel.open({tabId:X})` back-to-back to keep the user gesture
//     alive for `open()`.
// We do NOT have a "tab left the WebBrain group → disable panel" path,
// even though the WB group is still maintained for visual cohesion. That
// path is exactly what raced with `action.onClicked` in the original
// version: a fresh enable+open pair couldn't beat a recent disable, so
// the first click would silently no-op. Skipping the disable entirely
// avoids the race — the trade-off is that a tab the user manually drags
// out of the WB group keeps its panel until they close it.
//
// Claude's official browser extension uses the same pattern (no
// `default_path`, never disable, only enable on demand). Verified at
// https://docs.google.com/...claude_chrome.sidepanel — short version:
// the race only happens if you actively flip a tab from enabled → disabled
// → enabled. Stay in the no-default + only-enable lane and there is no
// race to fight.

/**
 * When automatic grouping is enabled, make sure `tab.windowId` has a
 * WebBrain group AND that `tab` is in it. Returns the group ID, or -1 when
 * disabled, unsupported, or failed.
 */
async function ensureWebBrainGroup(tab) {
  if (!chrome.tabGroups || !tab?.id || tab.windowId == null) return -1;
  if (!await shouldAutoGroupTabs(chrome.storage.local)) return -1;
  try {
    let groupId = webBrainGroupByWindow.get(tab.windowId);

    // Validate the cached group still exists in Chrome (user may have
    // ungrouped it manually, or the service worker restarted with a
    // stale stored ID).
    if (groupId != null) {
      try {
        await chrome.tabGroups.get(groupId);
      } catch {
        groupId = null;
        webBrainGroupByWindow.delete(tab.windowId);
        saveWebBrainGroups();
      }
    }

    if (groupId == null) {
      // Always create a FRESH WebBrain group for this window, even if the
      // source tab is currently in some other (user-owned) group. The
      // earlier behaviour adopted the source's existing group and renamed
      // it to "WebBrain" — surprising for users who had a "Dev" or
      // "Research" group of their own. Calling chrome.tabs.group with no
      // groupId moves the source tab out of any old group into the new
      // one; the user's old group keeps its other tabs untouched.
      groupId = await chrome.tabs.group({ tabIds: [tab.id] });
      try {
        await chrome.tabGroups.update(groupId, {
          title: 'WebBrain', color: 'blue', collapsed: false,
        });
      } catch { /* ignore styling failure */ }
      webBrainGroupByWindow.set(tab.windowId, groupId);
      saveWebBrainGroups();
    } else if (tab.groupId !== groupId) {
      // Group exists for this window but source tab isn't in it. Add it.
      try {
        await chrome.tabs.group({ groupId, tabIds: [tab.id] });
      } catch { /* tab might already be moving; ignore */ }
    }
    return groupId;
  } catch {
    return -1;
  }
}

// The install page must call sidePanel.open() inside its own click handler to
// retain Chrome's user gesture. Once that succeeds, mirror the bookkeeping
// performed by chrome.action.onClicked so the first-open tab participates in
// the same panel visibility and WebBrain group model.
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== 'WB_INSTALL_PANEL_OPENED') return;

  const installGuideUrl = chrome.runtime.getURL('src/ui/install.html');
  const senderUrl = String(sender?.url || sender?.tab?.url || '');
  const tabId = Number(msg.tabId);
  if (
    sender?.id !== chrome.runtime.id
    || senderUrl !== installGuideUrl
    || !Number.isInteger(tabId)
    || tabId < 0
    || (sender?.tab?.id != null && sender.tab.id !== tabId)
  ) {
    return;
  }

  chrome.tabs.get(tabId).then((tab) => {
    if (tab?.url !== installGuideUrl) return;
    panelTabs.add(tab.id);
    savePanelTabs();
    ensureWebBrainGroup(tab).catch(() => {});
  }).catch(() => {});
});

// Hand-off records from the new tab are removed by the panel that claims them.
// Handed-off tasks (and handed-back ones) from a previous browser session belong to tabs that
// no longer exist. Cleared once, at browser start, before any new tab can have submitted one;
// a sweep at other times could delete a task stored a moment after it looked, and storage has
// no compare-and-delete. Within a session the panel removes what it claims, stale records are
// ignored by their age, and closing a tab removes its records.
chrome.runtime.onStartup?.addListener?.(async () => {
  try {
    // Only records written before this moment: a task submitted since the browser started is
    // never a candidate (the one case left, a stale key rewritten between the read and the
    // removal below, needs a submission in that few-millisecond gap).
    const startedAt = Date.now();
    const all = await chrome.storage.local.get(null);
    const olderThanStart = (record) => Number(record?.createdAt) < startedAt - 10_000;
    const keys = Object.keys(all).filter((key) => {
      if (!key.startsWith('wbNewtabHandoff:')) return false;
      const entries = Array.isArray(all[key]) ? all[key] : [all[key]];
      return entries.every(olderThanStart);
    });
    if (keys.length) await chrome.storage.local.remove(keys);
  } catch {
    // best effort
  }
});

// A tab that closes before its panel claimed the task takes the task with it.
chrome.tabs.onRemoved.addListener((closedTabId) => {
  chrome.storage.local
    .remove([`wbNewtabHandoff:${closedTabId}`, `wbNewtabHandoff:retry:${closedTabId}`])
    .catch(() => {});
});

// The new tab page opens the panel from its own submit handler (it must, to
// keep the user gesture) and reports it here, mirroring the install page above.
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== 'WB_NEWTAB_PANEL_OPENED') return;

  const newtabUrl = chrome.runtime.getURL('newtab/index.html');
  const senderUrl = String(sender?.url || sender?.tab?.url || '').split(/[?#]/)[0];
  const tabId = Number(msg.tabId);
  if (
    sender?.id !== chrome.runtime.id
    || senderUrl !== newtabUrl
    || !Number.isInteger(tabId)
    || tabId < 0
    || (sender?.tab?.id != null && sender.tab.id !== tabId)
  ) {
    return;
  }

  chrome.tabs.get(tabId).then((tab) => {
    if (String(tab?.url || '').split(/[?#]/)[0] !== newtabUrl) return;
    panelTabs.add(tab.id);
    savePanelTabs();
    ensureWebBrainGroup(tab).catch(() => {});
  }).catch(() => {});
});

// Tracks the pending 250 ms retry timer per tab so it can be cancelled if the
// tab navigates before the timer fires.
const pendingContextMenuNotifications = new Map();

function notifySidePanelOfContextMenuPrompt(payload) {
  const tabId = payload.tabId;
  const msg = {
    target: 'sidepanel',
    action: 'context_menu_prompt',
    tabId,
    prompt: payload,
  };
  clearTimeout(pendingContextMenuNotifications.get(tabId));
  chrome.runtime.sendMessage(msg).catch(() => {});
  const timerId = setTimeout(() => {
    pendingContextMenuNotifications.delete(tabId);
    chrome.runtime.sendMessage(msg).catch(() => {});
  }, 250);
  pendingContextMenuNotifications.set(tabId, timerId);
}

function openSidePanelForContextMenu(tab, { open = true } = {}) {
  if (!tab?.id) return;
  panelTabs.add(tab.id);
  savePanelTabs();
  // A panel that is already showing in this window needs nothing here: callers hand it
  // the prompt by message. Running setOptions + open again on an open panel makes
  // Chrome tear it down, which is how a follow-up used to close the sidebar. This check
  // must stay synchronous: open() loses the user's gesture across an await. A caller
  // that has just opened the panel itself passes open: false, since a panel that is
  // still starting up has not reported in yet and would be opened a second time.
  if (open && !sidePanelPresence.isVisibleInWindow(tab.windowId)) {
    chrome.sidePanel.setOptions({
      tabId: tab.id,
      path: 'src/ui/sidepanel.html',
      enabled: true,
    });
    chrome.sidePanel.open({ tabId: tab.id });
  }
  ensureWebBrainGroup(tab).catch(() => {});
}

async function handleContextMenuAsk(info, tab) {
  if (!tab?.id) return;
  const menuItemId = String(info?.menuItemId || '');
  if (menuItemId === CONTEXT_MENU_MURSHID_ID) {
    if (!tab.incognito) await chrome.tabs.create({ windowId: tab.windowId, url: chrome.runtime.getURL('src/ui/murshid.html') });
    return;
  }
  if (menuItemId === CONTEXT_MENU_OPEN_PDF_VIEWER_ID) {
    const pdfUrl = safeOnlinePdfUrl(tab.url);
    if (!pdfUrl || (!pdfResponseTabs.has(tab.id) && !isPdfUrl(pdfUrl))) return;
    const viewerUrl = chrome.runtime.getURL(
      `src/ui/pdf-handler.html?url=${encodeURIComponent(pdfUrl)}&tabId=${encodeURIComponent(tab.id)}`,
    );
    await chrome.tabs.update(tab.id, { url: viewerUrl });
    return;
  }
  if (menuItemId === CONTEXT_MENU_ACTION_OPEN_SIDEPANEL_ID) {
    let st = overlayStateByTab.get(tab.id);
    if (!st) {
      st = { turns: [] };
      overlayStateByTab.set(tab.id, st);
    }
    st.handedOffToSidePanel = true;
    st.openOverlay = false;
    st.focusComposerOnSidePanel = true;
    activeOverlayTabs.delete(tab.id);
    openSidePanelForContextMenu(tab);
    chrome.runtime.sendMessage({ target: 'sidepanel', action: 'focus_composer', tabId: tab.id }).catch(() => {});
    chrome.tabs.sendMessage(tab.id, { type: 'WB_OVERLAY_DISMISS' }).catch(() => {});
    return;
  }
  if (menuItemId === CONTEXT_MENU_OPEN_CHAT_ID) {
    openSidePanelForContextMenu(tab);
    return;
  }

  let text = '';
  let selectionAction = '';
  if (menuItemId === CONTEXT_MENU_GENERIC_ASK_ID) {
    text = buildContextMenuPrompt(info.selectionText, selectionShortcutLocale);
  } else if (menuItemId.startsWith(CONTEXT_MENU_ACTION_PREFIX)) {
    selectionAction = normalizeSelectionAction(menuItemId.slice(CONTEXT_MENU_ACTION_PREFIX.length));
    text = buildSelectionPrompt(info.selectionText, selectionAction, '', selectionShortcutLocale);
  } else if (menuItemId.startsWith(CONTEXT_MENU_TRANSLATE_PREFIX)) {
    selectionAction = 'translate';
    text = buildSelectionPrompt(info.selectionText, 'translate', '', menuItemId.slice(CONTEXT_MENU_TRANSLATE_PREFIX.length));
  }
  if (!text) return;

  const payload = {
    id: `ctx-${tab.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    tabId: tab.id,
    text,
    sourceGrounding: SELECTION_ONLY_SOURCE_GROUNDING,
    ...(selectionAction ? { selectionAction } : {}),
    createdAt: Date.now(),
  };

  // sidePanel.open() must run before the first await in this user gesture.
  // Otherwise Chrome may accept the saved prompt but silently refuse to open
  // the panel, leaving the run visible only after the user opens it manually.
  openSidePanelForContextMenu(tab);
  try {
    await contextMenuStorage.save(tab.id, payload);
  } catch {}
  notifySidePanelOfContextMenuPrompt(payload);
}

chrome.contextMenus?.onClicked?.addListener?.((info, tab) => {
  handleContextMenuAsk(info, tab).catch(() => {});
});

// Only this instance knows which runs are live in memory, so it owns the
// stale-run repair whenever it is reachable.
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'WB_TRACE_REPAIR_STALE_RUNS') return;
  workflowTrace.repairStaleRuns()
    .then(repaired => sendResponse({ ok: true, repaired }))
    .catch(error => sendResponse({ ok: false, error: error?.message || String(error) }));
  return true;
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'WB_SELECTION_SHORTCUT_LOCALIZATION') return;
  sendResponse({ ok: true, ...getSelectionShortcutLocalization(msg.locale) });
});

// Translate, Explain and Proofread in the page card answer in place, so they
// take one tool-less model call here instead of a side-panel run. Only the
// selection content script and the PDF viewer page can send this message; the
// prompt builder keeps the selection inside the untrusted boundary and caps its
// length, and the call goes through the normal cost allowance.
const INLINE_SELECTION_TIMEOUT_MS = 90_000;
// Calls still in flight, keyed by the card's job id, so a card that is closed,
// retried or retargeted can cancel the paid request it no longer needs.
const inlineSelectionJobs = new Map();
const INLINE_JOB_ID_PATTERN = /^[a-z0-9]{8,64}$/;

// The allowance notice a call carries when it was the one to reach the limit.
function inlineCostNotice(source) {
  return typeof source?.costAllowanceMessage === 'string' ? source.costAllowanceMessage.slice(0, 300) : '';
}

async function answerInlineSelection(msg) {
  const messages = msg.variant === undefined || msg.variant === ''
    ? buildInlineSelectionMessages(msg.selectionText, msg.action, msg.language)
    : buildInlineSelectionMessages(msg.selectionText, msg.action, msg.language, msg.variant, msg.locale);
  if (!messages) return { ok: false, error: 'Invalid selection request.' };
  const controller = new AbortController();
  const jobId = typeof msg.jobId === 'string' && INLINE_JOB_ID_PATTERN.test(msg.jobId) ? msg.jobId : '';
  if (jobId) inlineSelectionJobs.set(jobId, controller);
  const timer = setTimeout(
    () => controller.abort(new Error('The model took too long to answer.')),
    INLINE_SELECTION_TIMEOUT_MS,
  );
  try {
    if (providerManager.providers.size === 0) await providerManager.load();
    const provider = providerManager.getActive();
    // Sized to the selection and never above what the provider accepts, prompt
    // included; an answer that still hits the ceiling is flagged so the card can offer the side panel
    // instead of presenting a cut-off translation as complete.
    const maxTokens = inlineSelectionMaxTokens(msg.selectionText, msg.action, provider?.maxOutputTokens, {
      contextWindow: provider?.contextWindow,
      messages,
    });
    // The prompt alone fills the model's context window: no call could answer. This is a plain
    // error, not a cut-off: the side panel sizes its reply to the same window and would refuse
    // the same selection, so the card must not offer it as a way to finish the answer.
    if (maxTokens === 0) {
      return { ok: false, error: 'This selection is too long for the model\'s context window.' };
    }
    const result = await agent._chatWithCostAllowance(
      provider,
      messages,
      { maxTokens, temperature: 0, signal: controller.signal },
      agent._newCostRunState(),
    );
    const content = String(result?.content || '');
    const { text, cut } = capInlineAnswer(content);
    if (!content.trim()) {
      const notice = inlineCostNotice(result);
      return { ok: false, error: 'The model returned an empty answer.', ...(notice ? { notice } : {}) };
    }
    // The call that reaches the cost allowance still returns its answer; the card is told
    // so it can say the next one will not run.
    const notice = inlineCostNotice(result);
    const answer = { ok: true, text, ...(notice ? { notice } : {}) };
    return cut || inlineAnswerWasCut(result, maxTokens) ? { ...answer, truncated: true } : answer;
  } catch (error) {
    if (inlineErrorWasCut(error)) {
      // The provider reported the output limit as an error. Show what it wrote, if
      // anything, and let the card hand the rest to the side panel.
      const partialContent = String(error.partialContent || '');
      const partial = capInlineAnswer(partialContent).text;
      const notice = inlineCostNotice(error);
      return partialContent.trim()
        ? { ok: true, text: partial, truncated: true, ...(notice ? { notice } : {}) }
        : {
          ok: false,
          truncated: true,
          error: 'The answer was cut off before any text was produced.',
          ...(notice ? { notice } : {}),
        };
    }
    const notice = inlineCostNotice(error);
    return { ok: false, error: String(error?.message || error).slice(0, 300), ...(notice ? { notice } : {}) };
  } finally {
    clearTimeout(timer);
    if (jobId && inlineSelectionJobs.get(jobId) === controller) inlineSelectionJobs.delete(jobId);
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'WB_SELECTION_SHORTCUT_INLINE') return;
  answerInlineSelection(msg).then(sendResponse);
  return true;
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'WB_SELECTION_SHORTCUT_INLINE_CANCEL') return;
  const jobId = typeof msg.jobId === 'string' ? msg.jobId : '';
  inlineSelectionJobs.get(jobId)?.abort(new Error('The card was closed.'));
  sendResponse({ ok: true });
});

// Selection-shortcut clicks originate in a content script. Keep this listener
// synchronous until sidePanel.open() so Chrome preserves the originating user
// gesture; prompt recovery storage can finish afterward.
async function queueSelectionShortcutPromptAfterProviders(msg, tab, sendResponse, { panelOpened = false } = {}) {
  const selectionAction = normalizeSelectionAction(msg.action);
  const verifyClaim = msg.action === 'verify' && msg.includePageContext === true;
  const includePageContext = verifyClaim || (selectionAction === 'custom' && msg.includePageContext === true);
  const sourceGrounding = includePageContext
    ? ''
    : selectionAction === 'custom'
      ? SELECTION_CONTEXT_SOURCE_GROUNDING
      : SELECTION_ONLY_SOURCE_GROUNDING;
  // A follow-up typed in a page card carries that card's answer as context.
  // The provider metadata was loaded before this prompt was built, so its context
  // window can trim the handoff before the side-panel run starts.
  const contextWindow = providerManager.providers.size > 0 ? providerManager.getActive()?.contextWindow : undefined;
  const selectionText = selectionAction === 'custom'
    ? buildFollowUpSelectionText(
      msg.selectionText,
      msg.priorAction,
      msg.priorAnswer,
      { contextWindow, question: msg.question, language: msg.language },
    )
    : msg.selectionText;
  // A cut-off card answer resumes where it stopped instead of running the action again,
  // which would meet the same output limit.
  const resumesCutOffAnswer = selectionAction !== 'custom'
    && typeof msg.continueFrom === 'string' && msg.continueFrom.trim() !== '';
  const text = verifyClaim
    ? buildClaimVerificationPrompt(msg.selectionText, msg.language)
    : resumesCutOffAnswer
    ? buildContinuationSelectionPrompt(
      msg.selectionText,
      selectionAction,
      msg.continueFrom.slice(-INLINE_CONTINUE_PARTIAL_MAX_CHARS),
      msg.language,
      { contextWindow },
    )
    : includePageContext
    ? buildFullContextSelectionPrompt(selectionText, msg.question, { trim: !msg.priorAnswer })
    : buildSelectionPrompt(
      selectionText,
      msg.action,
      msg.question,
      msg.language,
      sourceGrounding,
      { trim: !msg.priorAnswer },
    );
  if (!tab?.id || !text) {
    sendResponse({ ok: false, queued: false, requiresManualOpen: false, error: 'Invalid selection shortcut request.' });
    return false;
  }
  const payload = {
    id: `selection-${tab.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    tabId: tab.id,
    text,
    ...(sourceGrounding ? {
      sourceGrounding,
      ...(selectionAction ? { selectionAction } : {}),
    } : {}),
    ...(includePageContext ? { restoreSelectionScope: true } : {}),
    createdAt: Date.now(),
  };

  openSidePanelForContextMenu(tab, { open: !panelOpened });
  (async () => {
    try {
      await contextMenuStorage.save(tab.id, payload);
    } catch {}
    notifySidePanelOfContextMenuPrompt(payload);
    return { ok: true, queued: true, requiresManualOpen: false };
  })().then(sendResponse).catch((error) => {
    sendResponse({ ok: false, queued: false, requiresManualOpen: false, error: error?.message || String(error) });
  });
  return true;
}

function queueSelectionShortcutPrompt(msg, tab, sendResponse, { panelOpened = false } = {}) {
  if (!tab?.id) {
    sendResponse({ ok: false, queued: false, requiresManualOpen: false, error: 'Invalid selection shortcut request.' });
    return false;
  }
  // This must stay in the message handler's synchronous turn, but prompt construction
  // waits below for provider context-window metadata so handoffs are trimmed correctly.
  openSidePanelForContextMenu(tab, { open: !panelOpened });
  (async () => {
    if (providerManager.providers.size === 0) await providerManager.load();
    return queueSelectionShortcutPromptAfterProviders(msg, tab, sendResponse, { panelOpened: true });
  })().catch((error) => {
    sendResponse({ ok: false, queued: false, requiresManualOpen: false, error: error?.message || String(error) });
  });
  return true;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type !== 'WB_SELECTION_SHORTCUT_SUBMIT') return;
  return queueSelectionShortcutPrompt(msg, sender?.tab, sendResponse);
});

// PDF handler pages are extension pages, so Chrome does not populate
// sender.tab. The handler carries the tab id returned by getStreamInfo();
// resolve the live tab before building the prompt so its scope cannot be
// forged or reused after the tab has gone away.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type !== 'WB_PDF_SELECTION_SHORTCUT_SUBMIT') return;
  const tabId = Number(msg.tabId);
  if (!Number.isInteger(tabId) || tabId < 0) {
    sendResponse({ ok: false, queued: false, requiresManualOpen: false, error: 'Invalid PDF selection tab.' });
    return;
  }
  if (!isPdfHandlerSender(sender, tabId)) {
    sendResponse({ ok: false, queued: false, requiresManualOpen: false, error: 'Invalid PDF selection sender.' });
    return;
  }
  // sidePanel.open() must run synchronously in this handler to preserve the
  // click gesture; chrome.tabs.get() would lose it. Open for the claimed tab
  // now (stub is enough for setOptions/open), then verify the live tab. The stub
  // carries the window too, known without an await, so a side panel that is already
  // showing there is left alone instead of being closed by a second open(): Chrome's
  // own sender.tab when it is this tab, otherwise the window the viewer reports.
  const windowId = sender?.tab?.id === tabId && Number.isInteger(sender.tab.windowId)
    ? sender.tab.windowId
    : (Number.isInteger(msg.windowId) ? msg.windowId : undefined);
  try {
    openSidePanelForContextMenu(windowId === undefined ? { id: tabId } : { id: tabId, windowId });
  } catch {}
  chrome.tabs.get(tabId)
    .then(tab => queueSelectionShortcutPrompt(msg, tab, sendResponse, { panelOpened: true }))
    .catch(error => sendResponse({
      ok: false,
      queued: false,
      requiresManualOpen: false,
      error: error?.message || 'The PDF tab is no longer available.',
    }));
  return true;
});

// (See the panel visibility comment above for why we no longer
// pre-disable or re-assert-enable on tab events.)

// ────────────────────────────────────────────────────────────────────────
// Agent visual indicator (content-script bridge)
//
// While an agent run is in flight, we ask the page's content script to
// render a pulsing purple inset glow around the viewport plus a
// "Stop WebBrain" floating button. The chat / chat_stream / continue
// handlers wrap their await with sendIndicatorMessage(tabId, 'SHOW' / 'HIDE').
// agent.js fires HIDE_FOR_TOOL_USE / SHOW_AFTER_TOOL_USE around screenshot
// capture so the agent doesn't see its own border in the pixels it sends
// to the vision model.
// ────────────────────────────────────────────────────────────────────────

/**
 * Tell a tab's content script to show/hide the agent indicator. Best-
 * effort: silently no-ops on chrome:// / chrome-extension:// tabs (no
 * content script there) and on tabs that haven't loaded yet. We don't
 * await — these are decorative and shouldn't block the run.
 */
const activeIndicatorTabs = new Set();
// Retain the last choice until the tab closes so consecutive runs differ.
const indicatorRandomStyles = new Map();
const INDICATOR_EFFECT_STYLES = ['circuit', 'aurora', 'scan', 'gears', 'classic'];
// The agent leads a click with its cursor only on a tab that shows the run.
agent.isAgentIndicatorShown = tabId => activeIndicatorTabs.has(tabId);
const indicatorHeartbeatTimers = new Map();
const INDICATOR_HEARTBEAT_INTERVAL_MS = 20_000;

function stopIndicatorHeartbeat(tabId) {
  const timer = indicatorHeartbeatTimers.get(tabId);
  if (timer != null) clearInterval(timer);
  indicatorHeartbeatTimers.delete(tabId);
}

function startIndicatorHeartbeat(tabId) {
  if (indicatorHeartbeatTimers.has(tabId)) return;
  const timer = setInterval(() => {
    if (!activeIndicatorTabs.has(tabId)) {
      stopIndicatorHeartbeat(tabId);
      return;
    }
    try {
      chrome.tabs.sendMessage(tabId, { type: 'WB_AGENT_INDICATOR_HEARTBEAT' })
        .then((response) => {
          // The page lease may have expired while the tab/browser was frozen.
          // Restore the indicator only if this run is still active; a late
          // heartbeat response after HIDE must never resurrect stale UI.
          if (response?.active === false && activeIndicatorTabs.has(tabId)) {
            sendIndicatorMessage(tabId, 'WB_SHOW_AGENT_INDICATORS');
          }
        })
        .catch(() => {});
    } catch {}
  }, INDICATOR_HEARTBEAT_INTERVAL_MS);
  indicatorHeartbeatTimers.set(tabId, timer);
}

function sendIndicatorMessage(tabId, type) {
  if (tabId == null || !type) return;
  if (type === 'WB_SHOW_AGENT_INDICATORS') {
    if (!activeIndicatorTabs.has(tabId)) {
      const choices = INDICATOR_EFFECT_STYLES.filter(style => style !== indicatorRandomStyles.get(tabId));
      indicatorRandomStyles.set(tabId, choices[Math.floor(Math.random() * choices.length)]);
    }
    activeIndicatorTabs.add(tabId);
    startIndicatorHeartbeat(tabId);
  } else if (type === 'WB_HIDE_AGENT_INDICATORS') {
    activeIndicatorTabs.delete(tabId);
    stopIndicatorHeartbeat(tabId);
  }
  try {
    const message = type === 'WB_SHOW_AGENT_INDICATORS'
      ? { type, randomStyle: indicatorRandomStyles.get(tabId) } : { type };
    chrome.tabs.sendMessage(tabId, message).catch(() => { /* expected */ });
  } catch { /* ignore */ }
}

function reassertIndicatorIfActive(tabId) {
  if (!activeIndicatorTabs.has(tabId)) return;
  sendIndicatorMessage(tabId, 'WB_SHOW_AGENT_INDICATORS');
  setTimeout(() => {
    if (activeIndicatorTabs.has(tabId)) {
      sendIndicatorMessage(tabId, 'WB_SHOW_AGENT_INDICATORS');
    }
  }, 500);
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  // Do not clear pdfResponseTabs here: onHeadersReceived records the PDF
  // content type while the response is still in flight and the tab's URL only
  // changes once that navigation commits, so deleting on changeInfo.url would
  // discard the entry it just recorded. trackPdfResponse() already replaces
  // the entry on the next main-frame response, and onRemoved clears it.
  if (changeInfo?.url || changeInfo?.status) {
    syncPdfContextMenuForActiveTab().catch(() => {});
  }
  if (changeInfo?.status === 'complete') {
    reassertIndicatorIfActive(tabId);
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  activeIndicatorTabs.delete(tabId);
  indicatorRandomStyles.delete(tabId);
  stopIndicatorHeartbeat(tabId);
  withTeacherSessionStoreLock(() => teacherSessionStore.clear(tabId)).catch(() => {});
});

const RUN_UI_PREFIX = 'runUi:';
const runUiPersistenceQueues = new Map();
const runUiPersistenceFailures = new Map();

function cloneRunUiSnapshot(snapshot) {
  try {
    return structuredClone(snapshot);
  } catch {
    return JSON.parse(JSON.stringify(snapshot));
  }
}

function persistRunUiSnapshot(tabId, snapshot) {
  const requestId = String(snapshot?.requestId || '');
  if (runUiPersistenceFailures.get(tabId) === requestId) return Promise.resolve(false);
  const stableSnapshot = compactRunUiSnapshotForPersist(cloneRunUiSnapshot(snapshot));
  const previous = runUiPersistenceQueues.get(tabId) || Promise.resolve(true);
  const write = previous.catch(() => false).then(async () => {
    if (runUiPersistenceFailures.get(tabId) === requestId) return false;
    try {
      await chrome.storage.session.set({ [RUN_UI_PREFIX + tabId]: stableSnapshot });
      return true;
    } catch {
      try {
        await chrome.storage.session.set({
          [RUN_UI_PREFIX + tabId]: compactRunUiSnapshotForPersist(stableSnapshot, { tight: true }),
        });
        return true;
      } catch {
        runUiPersistenceFailures.set(tabId, requestId);
        return false;
      }
    }
  });
  runUiPersistenceQueues.set(tabId, write);
  write.finally(() => {
    if (runUiPersistenceQueues.get(tabId) === write) runUiPersistenceQueues.delete(tabId);
  }).catch(() => {});
  return write;
}

const runUiSnapshotPersistence = new RunUiPersistenceScheduler({
  persist: persistRunUiSnapshot,
});

function flushRunUiSnapshot(tabId, requestId) {
  const pending = runUiSnapshotPersistence.flush(tabId) || runUiPersistenceQueues.get(tabId);
  if (pending) return pending;
  return Promise.resolve(runUiPersistenceFailures.get(tabId) !== String(requestId || ''));
}

const runUiJournal = new RunUiJournal({
  onChange(tabId, snapshot, change) {
    if (change?.eventType === 'text_delta') {
      runUiSnapshotPersistence.defer(tabId, snapshot);
      return;
    }
    void runUiSnapshotPersistence.persistNow(tabId, snapshot);
  },
});
const runUiSnapshotReads = new Map();

function beginRunUiSnapshot(tabId, requestId, metadata = {}) {
  clearPlanReviewAttention(tabId);
  runUiSnapshotReads.delete(tabId);
  runUiPersistenceFailures.delete(tabId);
  return runUiJournal.begin(tabId, requestId, metadata);
}

async function beginContinuationRunUiSnapshot(tabId, requestId, metadata = {}) {
  const existing = await getRunUiSnapshot(tabId);
  const sameNonTerminalRun = existing
    && String(existing.requestId || '') === String(requestId || '')
    && !['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required'].includes(existing.status);
  if (sameNonTerminalRun) return runUiJournal.resume(tabId, requestId, metadata);
  return beginRunUiSnapshot(tabId, requestId, metadata);
}

function recordRunUiEvent(tabId, requestId, type, data) {
  return runUiJournal.record(tabId, requestId, type, data, agent.currentRunId.get(tabId));
}

function isClarificationRequiredRunUpdate(update) {
  return update?.type === 'run_status'
    && update?.data?.status === 'clarification_required';
}

function isPlannerRequestFailureUpdate(update) {
  return update?.type === 'warning'
    && update?.data?.code === 'planner_request_failed';
}

function isPersistenceDegradedRunUpdate(update) {
  return update?.type === 'run_status'
    && update?.data?.status === 'persistence_degraded';
}

function isPublicationAuditFailureUpdate(update) {
  return (update?.type === 'run_status' && update?.data?.status === 'publication_audit_failed')
    || (update?.type === 'failure_recovery' && update?.data?.stage === 'publication_audit');
}

function isActionPreparationFailureUpdate(update) {
  if (update?.type !== 'failure_recovery') return false;
  if (update.data?.stage === 'plan_alignment') {
    return ['task_alignment_unverified', 'task_alignment_rejected'].includes(update.data.code);
  }
  return update.data?.stage === 'action_preparation'
    && ['action_context_unverified', 'page_unstable'].includes(update?.data?.code);
}

function incompleteAskStatus(updates) {
  return updates.findLast(update => update?.type === 'run_status' && ['ask_done', 'ask_unread_content'].includes(update.data?.reason)
    && ['partial', 'failed'].includes(update.data.status))?.data.status;
}

function runUpdatesSucceeded(updates = []) {
  if (incompleteAskStatus(runUiUpdatesForCurrentTask(updates))) return false;
  return !updates.some(update => (
    update?.type === 'error' || update?.type === 'quota'
    || isClarificationRequiredRunUpdate(update)
    || isPersistenceDegradedRunUpdate(update)
    || isPublicationAuditFailureUpdate(update)
    || isActionPreparationFailureUpdate(update)
    || isPlannerRequestFailureUpdate(update)
  ));
}

function terminalRunUiStatus(content, updates = [], error = null) {
  if (error) return 'failed';
  updates = runUiUpdatesForCurrentTask(updates);
  // Recognize the runtime's whole stop notice. A page or an answer can quote it.
  const text = String(content || '').trim();
  const notice = text.startsWith('[') && text.endsWith(']') ? text.slice(1, -1) : text;
  if (/^(?:stopped|aborted) by user(?: before (?:the run started|executing requested tool calls))?\.?$/i.test(notice)) return 'stopped';
  if (/^(?:stopped|cancell?ed) before executing requested tool calls\.?$/i.test(notice)) return 'cancelled';
  if (updates.some(update => update?.type === 'error'
    || isPlannerRequestFailureUpdate(update) || isPersistenceDegradedRunUpdate(update)
    || isPublicationAuditFailureUpdate(update)
    || isActionPreparationFailureUpdate(update)
    || update?.type === 'quota')) return 'failed';
  if (updates.some(isClarificationRequiredRunUpdate)) return 'clarification_required';
  return incompleteAskStatus(updates) || 'completed';
}

function finishRunUiSnapshot(tabId, requestId, status, finalContent = '', askSucceeded = false, allowSuccess = true) {
  // Keep classification in the journal's atomic terminal persistence update.
  return runUiJournal.finish(tabId, requestId, status, finalContent, agent.currentRunId.get(tabId), { askSucceeded, allowSuccess });
}

// Mirror the sidepanel's successful-Ask classification for badge styling
// only: non-empty content with no error/attachment/max-steps update and no
// billing terminal (subscribe / cost-allowance messages are actionable
// failures, not successes).
const BADGE_SUBSCRIBE_ERROR_RE = /(Subscribe for more usage|Upgrade to WebBrain Plus):\s*(https?:\/\/\S+)/i;
const BADGE_COST_ALLOWANCE_ERROR_RE = /Cloud cost allowance reached:\s*(this session|total cloud\/router usage)\s+is\s+\$[\d.]+\s+against\s+the\s+\$([\d.]+)\s+limit\./i;
function askCompletionSucceededForBadge(result, updates = [], error = null) {
  if (error) return false;
  updates = runUiUpdatesForCurrentTask(updates);
  if (incompleteAskStatus(updates)) return false;
  if (updates.some(update => (
    update?.type === 'error' || update?.type === 'quota'
    || isPersistenceDegradedRunUpdate(update)
    || isPublicationAuditFailureUpdate(update)
    || isActionPreparationFailureUpdate(update)
    || update?.type === 'attachment_rejected'
    || update?.type === 'max_steps_reached'
    || update?.error
    || update?.data?.error
  ))) return false;
  const content = String(result ?? '').trim();
  if (!content) return false;
  if (BADGE_SUBSCRIBE_ERROR_RE.test(content)) return false;
  if (BADGE_COST_ALLOWANCE_ERROR_RE.test(content)) return false;
  return true;
}

async function getRunUiSnapshot(tabId) {
  const live = runUiJournal.get(tabId);
  if (live) return live;
  const pendingRead = runUiSnapshotReads.get(tabId);
  if (pendingRead) return pendingRead.promise;
  const read = {};
  // Cold readers share ownership; only begin/clear may invalidate this read.
  read.promise = Promise.resolve().then(async () => {
    try {
      const pending = runUiPersistenceQueues.get(tabId);
      if (pending) await pending;
      const current = runUiJournal.get(tabId);
      if (current) return current;
      if (runUiSnapshotReads.get(tabId) !== read) return null;
      const key = RUN_UI_PREFIX + tabId;
      const stored = await chrome.storage.session?.get(key);
      const latest = runUiJournal.get(tabId);
      if (latest) return latest;
      if (runUiSnapshotReads.get(tabId) !== read) return null;
      const snapshot = stored?.[key];
      if (snapshot && typeof snapshot === 'object') {
        return runUiJournal.restore(tabId, snapshot);
      }
    } catch {}
    finally { if (runUiSnapshotReads.get(tabId) === read) runUiSnapshotReads.delete(tabId); }
    return null;
  });
  runUiSnapshotReads.set(tabId, read);
  return read.promise;
}

function clearRunUiSnapshot(tabId) {
  clearPlanReviewAttention(tabId);
  runUiSnapshotReads.delete(tabId);
  runUiSnapshotPersistence.cancel(tabId);
  runUiJournal.clear(tabId);
  runUiPersistenceFailures.delete(tabId);
  const previous = runUiPersistenceQueues.get(tabId) || Promise.resolve();
  const removal = previous.catch(() => {}).then(() => chrome.storage.session?.remove(RUN_UI_PREFIX + tabId));
  runUiPersistenceQueues.set(tabId, removal);
  removal.finally(() => {
    if (runUiPersistenceQueues.get(tabId) === removal) runUiPersistenceQueues.delete(tabId);
  }).catch(() => {});
}

function sendAgentUpdate(tabId, requestId, type, data) {
  const event = recordRunUiEvent(tabId, requestId, type, data);
  if (!event) return;
  if (type === 'plan_review') notifyPlanReview(tabId, requestId, event.data ?? data);
  if (type === 'plan_resolved') clearPlanReviewAttention(tabId, requestId, data?.planId);
  if (type === 'clarify') {
    agent._capturePendingClarificationForUi?.(tabId, requestId, event.data ?? data, event);
    notifyPlanReview(tabId, requestId, event.data ?? data, 'clarify');
  } else {
    const attention = planReviewAttentionByTab.get(tabId);
    if (attention?.clarifyId) {
      const pending = agent._pendingClarifications?.get(tabId)?.get(attention.clarifyId);
      if ((type === 'clarify_auto' && data?.clarifyId === attention.clarifyId)
          || !pending || pending.settled) {
        clearPlanReviewAttention(tabId, attention.requestId, attention.clarifyId);
      }
    }
  }
  chrome.runtime.sendMessage({
    target: 'sidepanel',
    action: 'agent_update',
    tabId,
    requestId,
    runId: event?.runId || agent.currentRunId.get(tabId) || null,
    seq: event?.seq || null,
    type,
    data: event?.data ?? data,
  }).catch(() => {});
  if (typeof overlayRuns !== 'undefined') overlayRuns.update(tabId, requestId, type, event?.data ?? data);
}

// Alert only for newly emitted plans. Journal replay never passes through
// this dispatcher, and each live plan can be delivered more than once.
const planReviewAlertIds = new WeakMap();
const planReviewAttentionByTab = new Map();
const attentionBadgeOwners = new Map();

async function clearAttentionBadge(tabId, owner) {
  const current = attentionBadgeOwners.get(tabId);
  if (current && current !== owner) return;
  attentionBadgeOwners.delete(tabId);
  flashedBadgeTabs.delete(tabId);
  await chrome.action.setBadgeText({ tabId, text: '' });
}

function clearPlanReviewAttention(tabId, requestId = null, planId = null) {
  const attention = planReviewAttentionByTab.get(tabId);
  if (!attention || (requestId && attention.requestId !== requestId)
      || (planId && String(attention.clarifyId || attention.planId) !== String(planId))) return;
  planReviewAttentionByTab.delete(tabId);
  void chrome.tabs.sendMessage(tabId, {
    target: 'content', action: 'attention_flash_stop', params: { attentionId: attention.id },
  }).catch(() => {});
  const badgeOwner = attentionBadgeOwners.get(tabId);
  if (attention.badge && badgeOwner?.attentionId === attention.id) {
    void clearAttentionBadge(tabId, badgeOwner).catch(() => {});
  }
  if (attention.notificationId) {
    completionNotificationFocusHandlers.delete(attention.notificationId);
    chrome.notifications.clear(attention.notificationId, () => {});
  }
}

function notifyPlanReview(tabId, requestId, data, reason = 'plan_review') {
  const snapshot = runUiJournal.get(tabId);
  const clarification = reason === 'clarify';
  const promptId = String(data?.[clarification ? 'clarifyId' : 'planId'] || '');
  // Notification ownership follows the live prompt, independently of tracing
  // and the stricter descriptor used to restore conversation authority.
  const pendingEntry = clarification ? agent._pendingClarifications?.get(tabId)?.get(promptId) : null;
  const isCurrent = () => {
    if (!promptId || runUiJournal.get(tabId) !== snapshot || snapshot?.requestId !== requestId) return false;
    if (!clarification) return snapshot.status === 'awaiting_plan' && snapshot.pendingPlanId === promptId;
    return !['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required'].includes(snapshot.status)
      && !!pendingEntry && !pendingEntry.settled
      && agent._pendingClarifications?.get(tabId)?.get(promptId) === pendingEntry;
  };
  if (!isCurrent()) return;
  let alerted = planReviewAlertIds.get(snapshot);
  if (!alerted) planReviewAlertIds.set(snapshot, alerted = new Set());
  const alertKey = `${reason}:${promptId}`;
  if (alerted.has(alertKey)) return;
  alerted.add(alertKey);
  clearPlanReviewAttention(tabId);
  const owner = { tabId, requestId, ...(clarification ? { reason, clarifyId: promptId } : { planId: promptId }) };
  const attentionId = JSON.stringify([tabId, requestId, reason, promptId]);
  planReviewAttentionByTab.set(tabId, { id: attentionId, requestId, reason,
    ...(clarification ? { clarifyId: promptId } : { planId: promptId }) });
  void playWatchAlert({ style: reason, isCurrent, planReview: owner }).catch(() => {});
  void flashTabAttention({ tabId, success: false, reason, isCurrent, attentionId }).catch(() => {});
}

function sendScheduledAgentUpdate(tabId, type, data, owner) {
  if (tabId == null || !owner?.jobId || !owner?.executionId) return;
  const requestId = `scheduled:${owner.jobId}:${owner.executionId}`;
  const terminal = new Set(['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required']);
  let snapshot = runUiJournal.get(tabId);
  if (type === 'scheduled_job' && data?.event === 'running') {
    if (snapshot?.requestId === requestId && terminal.has(snapshot.status)) return;
    // A foreground request owns its tab even before provider preparation ends.
    // A restored scheduled journal can instead be replaced by a new execution.
    if (snapshot && snapshot.requestId !== requestId && !terminal.has(snapshot.status)
        && !snapshot.scheduledJobId) return;
    if (snapshot?.requestId !== requestId) snapshot = beginRunUiSnapshot(tabId, requestId, {
      mode: owner.mode || 'act', kind: owner.kind === 'resume' ? 'continue' : 'chat',
      scheduledJobId: owner.jobId, scheduledExecutionId: owner.executionId,
    });
  }
  if (!snapshot || snapshot.requestId !== requestId || terminal.has(snapshot.status)
      || snapshot.scheduledJobId !== owner.jobId || snapshot.scheduledExecutionId !== owner.executionId) return;
  sendAgentUpdate(tabId, requestId, type, data);
  if (type !== 'scheduled_job') return;
  const event = data?.event, job = data?.job;
  if (!['completed', 'failed', 'cancelled', 'paused', 'clarification_required', 'polled', 'triggered', 'queued'].includes(event)) return;
  const finalContent = String(job?.lastResult || job?.lastError || '');
  const status = ['cancelled', 'paused'].includes(event) ? 'stopped'
    : event === 'failed' ? 'failed' : event === 'clarification_required' ? 'clarification_required'
      : terminalRunUiStatus(finalContent, snapshot.events || []);
  const finished = finishRunUiSnapshot(tabId, requestId, status, finalContent,
    owner.mode === 'ask' && job?.lastOutcome === 'success', job?.lastOutcome === 'success');
  if (finished?.status === 'completed' && event === 'completed'
      && job?.source !== 'watch' && job?.lastOutcome === 'success') {
    void showCompletionEffect(tabId, () => runUiJournal.get(tabId) === finished);
  }
  if (finished) void sendAgentRunComplete(tabId, finished).catch(() => {});
}

const recoveringHistoryTabs = new Set();

function assertNoActiveTabRun(tabId) {
  if (recoveringHistoryTabs.has(tabId)) throw new Error('Conversation recovery is in progress.');
  if (agent.activeRunState(tabId)?.running || detachedRunStarts.has(tabId)
      || scheduler.isRunning(tabId) || cloudRunController.isRunning(tabId)) {
    throw new Error('A run is already active for this tab.');
  }
}

async function activateForegroundCompatibilityTab(tabId) {
  const tab = await chrome.tabs.get(tabId);
  await chrome.tabs.update(tabId, { active: true });
  if (tab?.windowId != null) {
    await chrome.windows.update(tab.windowId, { focused: true });
  }
}

const detachedRunStarts = new Map();
const detachedRunFailures = new Map();
const RUN_KEEPALIVE_INTERVAL_MS = 20_000;
const DETACHED_RUN_FAILURE_TTL_MS = 60_000;
const CONVERSATION_CLEAR_STOP_TIMEOUT_MS = 10_000;

function clearDetachedRunFailure(tabId) {
  const failure = detachedRunFailures.get(tabId);
  if (failure?.expiryTimer) clearTimeout(failure.expiryTimer);
  detachedRunFailures.delete(tabId);
}

function rememberDetachedRunFailure(tabId, requestId, error) {
  clearDetachedRunFailure(tabId);
  const failure = {
    requestId,
    message: String(error?.message || error || 'Detached run failed.'),
    expiryTimer: null,
  };
  failure.expiryTimer = setTimeout(() => {
    if (detachedRunFailures.get(tabId) === failure) detachedRunFailures.delete(tabId);
  }, DETACHED_RUN_FAILURE_TTL_MS);
  detachedRunFailures.set(tabId, failure);
}

function assertRunCanStart(tabId, msg) {
  if (recoveringHistoryTabs.has(tabId)) throw new Error('Conversation recovery is in progress.');
  assertDetachedRunStartNotCancelled(tabId, msg);
  const reserved = detachedRunStarts.get(tabId);
  const internalRequestId = String(msg?.__detachedRunRequestId || '');
  if (reserved) {
    if (!internalRequestId || internalRequestId !== reserved.requestId) {
      throw new Error('A run is already active for this tab.');
    }
  }
  if (agent.activeRunState(tabId)?.running) {
    throw new Error('A run is already active for this tab.');
  }
}

function isDetachedRunStartCancelled(tabId, msg) {
  const internalRequestId = String(msg?.__detachedRunRequestId || '');
  const reserved = detachedRunStarts.get(tabId);
  return !!internalRequestId
    && reserved?.requestId === internalRequestId
    && reserved.cancelled === true;
}

function assertDetachedRunStartNotCancelled(tabId, msg) {
  if (isDetachedRunStartCancelled(tabId, msg)) {
    throw new Error('Run stopped by user before it started.');
  }
}

function cancelDetachedRunStart(tabId) {
  const reserved = detachedRunStarts.get(tabId);
  if (!reserved) return false;
  reserved.cancelled = true;
  return true;
}

async function stopActiveRunBeforeConversationClear(tabId) {
  const activeStart = detachedRunStarts.get(tabId) || null;
  const running = agent.activeRunState(tabId)?.running === true;
  if (!activeStart && !running) return false;

  cancelDetachedRunStart(tabId);
  try { agent.abort(tabId); } catch { /* best effort */ }

  let timedOut = false;
  let timeoutId = null;
  const unwind = (async () => {
    // Keep the old conversation alive until its run has unwound. Clearing it
    // first leaves the per-tab run guard active while the UI already looks like
    // a fresh chat, so the next send fails with "run already in progress".
    if (activeStart?.promise) {
      await activeStart.promise.catch(() => {});
    }
    // Direct chat/chat_stream callers do not have a detached-start promise.
    // Do not clear their conversation until processMessage's finally block has
    // released the agent's per-tab run guard.
    while (!timedOut && agent.activeRunState(tabId)?.running) {
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  })();
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      timedOut = true;
      reject(new Error('The active run did not stop within 10 seconds. The conversation was left intact to avoid mixing it with a still-running task. Reload the extension to recover a permanently stuck run.'));
    }, CONVERSATION_CLEAR_STOP_TIMEOUT_MS);
  });
  try {
    await Promise.race([unwind, timeout]);
  } finally {
    if (timeoutId != null) clearTimeout(timeoutId);
  }
  return true;
}

function acquireRunKeepalive() {
  let released = false;
  const touch = () => {
    try {
      chrome.runtime.getPlatformInfo().catch(() => {});
    } catch {}
  };
  touch();
  const timer = setInterval(touch, RUN_KEEPALIVE_INTERVAL_MS);
  return () => {
    if (released) return;
    released = true;
    clearInterval(timer);
  };
}

function isGuardChoicePanel(sender) {
  return !!sender?.id && sender.id === chrome.runtime.id
    && sender.url === chrome.runtime.getURL('src/ui/sidepanel.html');
}

function validGuardChoiceId(value) {
  return typeof value === 'string' && /^[a-zA-Z0-9_.:-]{1,256}$/.test(value);
}

function handleGuardSupervisionResponse(msg, sender) {
  const { tabId, requestId, choiceId, decision } = msg;
  const owner = detachedRunStarts.get(tabId);
  if (!isGuardChoicePanel(sender) || !Number.isSafeInteger(tabId) || tabId <= 0
      || !validGuardChoiceId(requestId) || !validGuardChoiceId(choiceId) || !['disable', 'keep'].includes(decision)
      || !owner?.guardChoiceMessage || owner.cancelled || owner.requestId !== requestId) {
    return { accepted: false };
  }
  // The agent consumes the pending choice synchronously. A stale response
  // must never start a continuation or affect any subsequent request.
  return agent.respondToGuardNotice(tabId, { requestId, choiceId, decision });
}

function launchDetachedRun(action, msg, sender, overlay = false) {
  const tabId = msg.tabId || sender.tab?.id;
  if (!tabId) throw new Error('No tab ID');
  assertNoActiveTabRun(tabId);
  clearDetachedRunFailure(tabId);
  const requestId = String(msg.requestId || `req_${tabId}_${Date.now()}`);
  const entry = { requestId, promise: null, cancelled: false };
  if (overlay) entry.overlay = true;
  detachedRunStarts.set(tabId, entry);
  const task = Promise.resolve().then(async () => {
    const detachedMessage = {
      ...msg,
      action,
      requestId,
      __detachedRunRequestId: requestId,
    };
    // Only this in-memory message can carry a manual run's capability through
    // internal dispatch. Reconnect also uses continue_start, without the
    // manual marker. No previous decision follows a new request.
    const manualStart = (action === 'chat' && msg.action === 'chat_start')
      || (action === 'continue' && msg.action === 'continue_start' && msg.manualContinue === true && !msg.recoveryId);
    if (((manualStart && isGuardChoicePanel(sender)) || (overlay && action === 'chat'))
        && Number.isSafeInteger(tabId) && tabId > 0 && validGuardChoiceId(msg.requestId)
        && !msg.standaloneChat && !msg.workflowId && !msg.contextMenuClaim && !msg.contextMenuClear
        && !msg.sourceGrounding && !msg.selectionAction) {
      entry.guardChoiceMessage = detachedMessage;
    }
    if (overlay && msg.overlayResearch) {
      // Check persisted selection scope after a worker restart, while this
      // request owns the run reservation and Stop can still cancel it.
      if ((await agent.getConversationState(tabId)).sourceGrounding) {
        throw new Error('Start a new chat to use research commands outside a text selection.');
      }
      if (msg.overlayResearch === 'paper' && (await chrome.tabs.get(tabId)).url !== sender.tab.url) {
        throw new Error('The paper changed. Check the current tab and try again.');
      }
    }
    assertDetachedRunStartNotCancelled(tabId, detachedMessage);
    return handleMessage(detachedMessage, sender);
  });
  entry.promise = task;
  task.catch((error) => {
    agent._restoreFailureRecoveryStart?.(tabId, requestId);
    rememberDetachedRunFailure(tabId, requestId, error);
    console.warn(`[WebBrain] detached ${action} run failed:`, error);
  }).finally(() => {
    if (detachedRunStarts.get(tabId) === entry) detachedRunStarts.delete(tabId);
  });
  return { ok: true, accepted: true, requestId };
}

async function standaloneRunProviderId(msg) {
  const providerId = String(msg.providerId || '').trim();
  if (!providerId) return null;
  if (providerId !== 'webgpu' || msg.standaloneChat !== true) {
    throw new Error('WebGPU is available only through the standalone chat control.');
  }
  // Compass Tiny v2.1 works independently of Apocalypse Mode: Apocalypse can
  // still host the download, but its enabled toggle is no longer required.
  const config = providerManager.getAll().webgpu;
  const download = await providerManager.getWebgpuDownloadStatus().catch(() => null);
  if (!isShippedWebgpuPreset(config?.model) || download?.ready !== true) {
    throw new Error(`Download ${webgpuModelDisplayName(config?.model || WEBGPU_DEFAULT_MODEL_ID)} in Providers > WebGPU or Apocalypse Mode > WebGPU before using WebGPU in standalone chat.`);
  }
  return providerId;
}

function standaloneRagFilterOptions(msg) {
  if (msg?.standaloneChat !== true || msg?.providerId !== 'webgpu') return {};
  const allowedSources = new Set(['wikipedia', 'emergency-box']);
  const offlineRagSources = [...new Set((Array.isArray(msg.offlineRagSources) ? msg.offlineRagSources : [])
    .map(value => String(value || '').trim().toLowerCase())
    .filter(value => allowedSources.has(value)))];
  const offlineRagLanguages = [...new Set((Array.isArray(msg.offlineRagLanguages) ? msg.offlineRagLanguages : [])
    .slice(0, 64)
    .map(value => String(value || '').trim().toLowerCase())
    .filter(value => /^[a-z]{3}$/.test(value)))];
  return {
    offlineRagSources: offlineRagSources.length ? offlineRagSources : [...allowedSources],
    offlineRagLanguages,
  };
}

async function sendAgentRunComplete(tabId, snapshot = null) {
  if (tabId == null || !snapshot || runUiJournal.get(tabId) !== snapshot) return;
  const { requestId, status, endedAt, seq } = snapshot;
  const isCurrent = () => runUiJournal.get(tabId) === snapshot
    && snapshot.requestId === requestId && snapshot.status === status
    && snapshot.endedAt === endedAt && snapshot.seq === seq;
  if (endedAt == null || !['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required'].includes(status)) return;
  clearPlanReviewAttention(tabId, snapshot.requestId);
  await flushRunUiSnapshot(tabId, snapshot.requestId);
  if (!isCurrent()) return;
  // Live runs continue in the background even if their side panel is closed
  // or reloaded mid-run (and continuations settle here too), so terminal
  // attention flashes are owned here rather than by the panel. User stops
  // and cancellations never flash; the setting is honored inside
  // flashTabAttention.
  const liveStatus = String(snapshot.status || '');
  const submittedTurnDurable = snapshot.kind === 'continue'
    || await agent.hasDurableSubmittedTurn(
      tabId,
      snapshot.requestId,
    ).catch(() => false);
  if (!isCurrent()) return;
  if (liveStatus !== 'stopped' && liveStatus !== 'cancelled') {
    // The classified snapshot still owns the tab after durable-turn lookup.
    flashTabAttention({
      tabId,
      success: liveStatus === 'completed' && snapshot.runSucceeded === true,
    }).catch(() => {});
  }
  const attachmentCount = Math.max(0, Number(snapshot.attachmentCount || 0));
  const attachmentDeliveryState = attachmentCount
    ? (snapshot.attachmentDeliveryState === 'not-sent'
      ? 'not-sent'
      : submittedTurnDurable ? 'included' : 'unknown')
    : '';
  if (attachmentDeliveryState) {
    snapshot = runUiJournal.setAttachmentDeliveryState(
      tabId,
      snapshot.requestId,
      attachmentDeliveryState,
    ) || snapshot;
    await flushRunUiSnapshot(tabId, snapshot.requestId);
    if (!isCurrent()) return;
  }
  // Ordinary Ask replies can earn a success badge. Only a successful done
  // celebrates a live task. The scheduler supplies its own explicit verdict.
  if (liveStatus === 'completed' && !snapshot.scheduledJobId && snapshot.runSucceeded === true
      && snapshot.successfulDone === true && !snapshot.quota && attachmentDeliveryState !== 'not-sent') {
    void showCompletionEffect(tabId, isCurrent);
  }
  chrome.runtime.sendMessage({
    target: 'sidepanel',
    action: 'agent_update',
    tabId,
    requestId: snapshot.requestId,
    runId: snapshot.runId || null,
    seq: snapshot.seq,
    type: 'run_complete',
    data: {
      status: snapshot.status || 'completed',
      ...(snapshot.askOutcome ? { askOutcome: snapshot.askOutcome } : {}),
      finalContent: snapshot.finalContent || '',
      quota: snapshot.quota || null,
      endedAt: snapshot.endedAt || Date.now(),
      submittedTurnDurable,
      attachmentDeliveryState,
    },
  }).catch(() => {});
}

// Decide once at completion so opening or closing a panel during a run
// cannot start an animation in both the page and the panel.
async function showCompletionEffect(tabId, isCurrent = () => true) {
  try {
    const [tab, settings] = await Promise.all([
      chrome.tabs.get(tabId),
      chrome.storage.local.get(['completionConfetti', 'completionEffect']),
    ]);
    if (!tab?.active || !Number.isInteger(tab.windowId) || settings.completionConfetti === false || !isCurrent()) return;
    const effect = settings.completionEffect || 'random';
    if (sidePanelPresence.isVisibleInWindow(tab.windowId)) {
      await chrome.runtime.sendMessage({ target: 'sidepanel', action: 'completion_effect', tabId, effect });
    } else {
      await chrome.tabs.sendMessage(tabId, { type: 'WB_COMPLETION_EFFECT', effect }, { frameId: 0 });
    }
  } catch { /* The tab closed, navigated, or cannot host content scripts. */ }
}

// Stop button on the page → abort the agent run for that tab. Mirrors
// the sidepanel's Stop button.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type !== 'WB_STOP_AGENT') return; // not ours
  const tabId = sender?.tab?.id;
  if (tabId != null) {
    holdContextMenuPromptsAfterStop(tabId, agent.researchEscalationSourceTab(tabId));
    cancelDetachedRunStart(tabId);
    try { agent.abort(tabId); } catch { /* ignore */ }
    // Always clear the sender tab's page-owned indicator, even when the run
    // already ended or this service worker lost its in-memory run state.
    sendIndicatorMessage(tabId, 'WB_HIDE_AGENT_INDICATORS');
  }
  sendResponse({ ok: true });
  // Synchronous response — return undefined.
});

const IN_PAGE_OVERLAY_SETTING_KEY = 'inPageOverlayEnabled';
let inPageOverlayEnabled = true;
const overlayReview = createOverlayReview({ api: chrome, agent, handleMessage, isOverlaySender });
const activeOverlayTabs = new Set();
const overlayStateByTab = new Map();
function isOverlaySender(sender) {
  return inPageOverlayEnabled && sender?.id === chrome.runtime.id && sender.frameId === 0
    && canUseInPageOverlayUrl(sender.url);
}
const overlayCommands = createOverlayCommands({
  review: (msg, sender) => overlayReview.open(msg, sender), session: chrome.storage.session,
  handleMessage, agent, tabs: chrome.tabs, windows: chrome.windows, runtime: chrome.runtime,
  storage: chrome.storage.local, states: overlayStateByTab, active: activeOverlayTabs,
});
const overlayRuns = createOverlayRuns({
  tabs: chrome.tabs, states: overlayStateByTab, active: activeOverlayTabs, agent,
  isOverlaySender,
  getOwner(tabId) {
    const owner = detachedRunStarts.get(tabId);
    const snapshot = runUiJournal.get(tabId);
    return snapshot?.requestId === owner?.requestId && ['running', 'awaiting_plan'].includes(snapshot?.status)
      ? owner : null;
  },
  planResolved(tabId, requestId, data) {
    sendAgentUpdate(tabId, requestId, 'plan_resolved', data);
  },
  clarificationAnswered(tabId, data, answer) {
    clearPlanReviewAttention(tabId, null, data.clarifyId);
    if (data.submitConfirmation) recordFormCompletionMemoryCandidate(tabId, answer);
    else if (data.promptKind === 'clarify' && !data.pendingReconciliation) {
      recordClarificationMemoryCandidate(tabId, String(data.question || '').slice(0, 600), answer);
    }
  },
  assertIdle: assertNoActiveTabRun,
  panelVisible: windowId => !inPageOverlayEnabled || sidePanelPresence.isVisibleInWindow(windowId),
  launch(action, msg, sender) {
    launchDetachedRun(action, msg, sender, true);
    return detachedRunStarts.get(msg.tabId).promise;
  },
});

// After a handoff the Side Panel owns the run. When that panel is closed while the
// run is still going, give the page its Thinking Capsule back (and keep the overlay
// able to show the final answer) instead of leaving only the page-level Stop pill.
async function restoreOverlayAfterPanelClosed(windowId) {
  if (!inPageOverlayEnabled) return;
  for (const [tabId, st] of [...overlayStateByTab.entries()]) {
    if (!st?.handedOffToSidePanel) continue;
    const tab = await chrome.tabs.get(tabId).catch(() => null);
    if (!tab || tab.windowId !== windowId) continue;
    if (overlayStateByTab.get(tabId) !== st || !st.handedOffToSidePanel) continue;
    st.handedOffToSidePanel = false;
    st.focusComposerOnSidePanel = false;
    st.startDictationOnSidePanel = false;
    st.pendingSidepanelHandoff = null;
    if (st.runSettled === false && st.requestId && !st.aborted && agent.isRunning(tabId)) {
      activeOverlayTabs.add(tabId);
      chrome.tabs.sendMessage(tabId, {
        type: 'WB_OVERLAY_RESUME',
        requestId: st.requestId,
        prompts: overlayRuns.currentPrompts(tabId),
        question: st.question || '',
        mode: st.mode || 'auto',
        uiMode: st.uiMode || st.mode || 'auto',
        statusLabel: st.statusLabel || '',
      }, { frameId: 0 }).catch(() => {});
    }
  }
}
const overlayActions = createOverlayActions({
  agent, tabs: chrome.tabs, states: overlayStateByTab, isOverlaySender, assertIdle: assertNoActiveTabRun,
  recorder: {
    state: () => getRecordingStateFresh({ beforeFinalizeRecording: loadProvidersForRecordingFinalize }),
    startTab: startTabRecording, startDisplay: startDisplayRecording, stop: stopTabRecording,
  },
});
let activeOverlayDictationTab = null;
let pendingOverlayDictationTab = null;
let overlayDictationSeq = 0;

// A recording can outlive the MV3 worker. When the owner is unknown,
// the offscreen host checks the sender or closed tab against its session.
// A tab closing must never create a new offscreen document.
async function cancelOverlayDictationForTab(tabId) {
  const ownsActive = activeOverlayDictationTab === tabId;
  const ownsPending = pendingOverlayDictationTab === tabId;
  const idle = { ok: true, state: 'idle' };
  if (!ownsActive && !ownsPending && activeOverlayDictationTab != null) {
    return { ...idle, ignored: true };
  }
  if (ownsActive) activeOverlayDictationTab = null;
  if (ownsPending) {
    pendingOverlayDictationTab = null;
    overlayDictationSeq += 1;
  }
  try {
    if (await chrome.offscreen.hasDocument()) {
      const res = await chrome.runtime.sendMessage({
        target: 'offscreen-dictation', action: 'cancel', tabId, notify: false,
      });
      if (res?.ignored && !ownsPending) return { ...idle, ignored: true };
    }
  } catch { /* The offscreen document was already closed. */ }
  return idle;
}

// Offscreen documents cannot subscribe to storage changes themselves. Stop
// pending permission flows and live capture before a changed route can send.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (!changes.dictationEngine && !changes.transcriptionModel && !changes.voiceInputEnabled
      && !(changes.dictationPermission && !changes.dictationPermission.newValue)) return;
  overlayDictationSeq += 1;
  pendingOverlayDictationTab = activeOverlayDictationTab = null;
  chrome.runtime.sendMessage({ target: 'offscreen-dictation', action: 'cancel' }).catch(() => {});
});

function openMicPermissionPopupFromBackground() {
  return new Promise((resolve) => {
    let popupId = null;
    let settled = false;
    const settle = (granted) => {
      if (settled) return;
      settled = true;
      chrome.runtime.onMessage.removeListener(onMsg);
      chrome.windows.onRemoved.removeListener(onRemoved);
      resolve(granted);
    };
    const onMsg = (m) => {
      if (m?.type === 'mic-permission-granted') settle(true);
      else if (m?.type === 'mic-permission-denied') settle(false);
    };
    const onRemoved = (id) => { if (id === popupId) settle(false); };
    chrome.runtime.onMessage.addListener(onMsg);
    chrome.windows.onRemoved.addListener(onRemoved);
    chrome.windows.create({
      url: chrome.runtime.getURL('src/ui/mic-permission.html'),
      type: 'popup',
      width: 380,
      height: 240,
    }, (win) => { popupId = win?.id ?? null; });
  });
}

chrome.storage.local.get(IN_PAGE_OVERLAY_SETTING_KEY).then((stored) => {
  inPageOverlayEnabled = stored?.[IN_PAGE_OVERLAY_SETTING_KEY] !== false;
}).catch(() => {});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local' || !Object.prototype.hasOwnProperty.call(changes, IN_PAGE_OVERLAY_SETTING_KEY)) return;
  inPageOverlayEnabled = changes[IN_PAGE_OVERLAY_SETTING_KEY]?.newValue !== false;
  if (!inPageOverlayEnabled) {
    chrome.tabs.query({}).then((tabs) => {
      for (const tab of tabs) {
        if (!tab?.id) continue;
        const st = overlayStateByTab.get(tab.id);
        if (st) {
          st.handedOffToSidePanel = true;
          st.openOverlay = false;
        }
        activeOverlayTabs.delete(tab.id);
        chrome.tabs.sendMessage(tab.id, { type: 'WB_OVERLAY_DISMISS' }).catch(() => {});
      }
    }).catch(() => {});
  }
});

function canUseInPageOverlayUrl(url) {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return false;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'chromewebstore.google.com'
      || host === 'addons.mozilla.org'
      || host === 'microsoftedge.microsoft.com'
      || (host === 'chrome.google.com' && parsed.pathname.startsWith('/webstore'))
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function openSidePanelSynchronously(tab) {
  if (!tab?.id) return;
  panelTabs.add(tab.id);
  savePanelTabs();
  chrome.sidePanel.setOptions({
    tabId: tab.id,
    path: 'src/ui/sidepanel.html',
    enabled: true,
  });
  const opening = chrome.sidePanel.open({ tabId: tab.id });
  ensureWebBrainGroup(tab).catch(() => {});
  return opening;
}

function injectInPageOverlay(tabId) {
  return chrome.scripting.executeScript({
    target: { tabId },
    files: ['src/content/completion-effects.js', 'src/content/overlay-ui.js'],
  });
}

// An update invalidates the old content scripts without navigating their tabs.
// Limit concurrent injections and let discarded tabs load the manifest normally.
async function refreshOpenTabOverlays() {
  const tabs = (await chrome.tabs.query({})).filter(tab =>
    tab.id != null && !tab.discarded && canUseInPageOverlayUrl(tab.url));
  async function refreshNext() {
    while (tabs.length) {
      const tab = tabs.pop();
      try {
        await injectInPageOverlay(tab.id);
      } catch { /* The tab closed, navigated, or lacks site access. */ }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, tabs.length) }, refreshNext));
}

async function toggleInPageOverlay(tab) {
  if (!tab?.id) return;
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: 'WB_OVERLAY_TOGGLE' });
    if (res?.ok) return;
  } catch {
    // Content script not yet injected (e.g. tab was already open before extension reload).
  }
  try {
    await injectInPageOverlay(tab.id);
    await chrome.tabs.sendMessage(tab.id, { type: 'WB_OVERLAY_TOGGLE', openOnly: true });
  } catch (err) {
    console.warn('[WebBrain] Could not toggle in-page overlay on tab:', err?.message || err);
  }
}

async function triggerInPageOverlayVoice(tab) {
  if (!tab?.id) return;
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: 'WB_OVERLAY_VOICE_TRIGGER' });
    if (res?.ok) return;
  } catch {
    // Content script not yet injected on an already-open tab.
  }
  try {
    await injectInPageOverlay(tab.id);
    await chrome.tabs.sendMessage(tab.id, { type: 'WB_OVERLAY_VOICE_TRIGGER' });
  } catch (err) {
    console.warn('[WebBrain] Could not start overlay voice input on tab:', err?.message || err);
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || typeof msg !== 'object') return;
  if (msg.target === 'background' && msg.action === 'overlay_dictation_event') {
    if (sender?.url !== chrome.runtime.getURL('src/offscreen/offscreen.html')) return false;
    const tabId = Number(msg.tabId);
    if (msg.event === 'recording' && pendingOverlayDictationTab === tabId) {
      activeOverlayDictationTab = tabId;
    }
    if (['final', 'error', 'cancelled'].includes(msg.event) && activeOverlayDictationTab === tabId) {
      activeOverlayDictationTab = null;
    }
    if (Number.isInteger(tabId)) {
      chrome.tabs.sendMessage(tabId, {
        type: 'WB_OVERLAY_DICTATION_EVENT',
        event: msg.event,
        label: msg.label || '',
        text: msg.text || '',
        error: msg.error || '',
      }).catch(() => {});
    }
    sendResponse({ ok: true });
    return false;
  }
  if (msg.type === 'WB_OVERLAY_DICTATION') {
    const tabId = sender?.tab?.id;
    if (!tabId || sender?.frameId !== 0) {
      sendResponse({ ok: false, error: 'Dictation unavailable here.' });
      return false;
    }
    const op = String(msg.op || 'toggle');
    if (op === 'cancel') {
      cancelOverlayDictationForTab(tabId).then(sendResponse);
      return true;
    }
    if (op === 'stop' || (op === 'toggle' && activeOverlayDictationTab === tabId)) {
      if (activeOverlayDictationTab != null && activeOverlayDictationTab !== tabId) {
        sendResponse({ ok: true, state: 'idle', ignored: true });
        return false;
      }
      chrome.runtime.sendMessage({ target: 'offscreen-dictation', action: 'stop', tabId })
        .then((res) => sendResponse(res || { ok: true, state: 'processing' }))
        .catch(() => {
          if (activeOverlayDictationTab === tabId) activeOverlayDictationTab = null;
          sendResponse({ ok: true, state: 'idle' });
        });
      return true;
    }
    const startSeq = ++overlayDictationSeq;
    pendingOverlayDictationTab = tabId;
    (async () => {
      const stored = await chrome.storage.local.get([
        'voiceInputEnabled', 'dictationEngine', 'transcriptionModel',
        'dictationPermission', 'providers', 'companionDictationLanguage', 'tinyasrDictationLanguage', 'wbLocale',
      ]);
      if (startSeq !== overlayDictationSeq) {
        sendResponse({ ok: false, cancelled: true });
        return;
      }
      if (stored.voiceInputEnabled === false) {
        if (pendingOverlayDictationTab === tabId) pendingOverlayDictationTab = null;
        sendResponse({ ok: false, error: 'Voice input is disabled in Settings.' });
        return;
      }
      const engine = dictationEngineFor(stored);
      if (engine === 'browser') {
        if (pendingOverlayDictationTab === tabId) pendingOverlayDictationTab = null;
        sendResponse({ ok: true, mode: 'browser_speech' });
        return;
      }
      const remote = engine === 'auto';
      const cloudUrl = 'https://api.webbrain.one/v1/audio/transcriptions';
      const customBase = typeof stored.transcriptionModel?.baseUrl === 'string'
        ? stored.transcriptionModel.baseUrl.replace(/\/+$/, '') : '';
      const expectedTargetUrl = customBase ? `${customBase}/audio/transcriptions` : cloudUrl;
      // Cloud/remote transcription requires prior one-time audio consent in Side Panel.
      if (remote && stored.dictationPermission !== expectedTargetUrl) {
        if (pendingOverlayDictationTab === tabId) pendingOverlayDictationTab = null;
        // Dismissing the overlay must not leave a mic request for the next panel open.
        sendResponse({ ok: true, needsSidePanelConsent: true });
        return;
      }
      let deviceId = '';
      if (remote && !stored.transcriptionModel) {
        try {
          await providerManager.init?.();
          deviceId = String(providerManager.getAll?.()?.webbrain_cloud?.deviceGuid || '');
        } catch { /* ignore */ }
      }
      await ensureOffscreen();
      if (startSeq !== overlayDictationSeq) {
        sendResponse({ ok: false, cancelled: true });
        return;
      }
      const startPayload = {
        target: 'offscreen-dictation',
        action: 'start',
        tabId,
        engine: remote ? 'cloud' : engine,
        ...(remote ? { transcriptionModel: stored.transcriptionModel || null, deviceId }
          : engine === 'companion' ? {
              locale: stored.wbLocale,
              companionBaseUrl: stored.providers?.webbrain_companion?.baseUrl,
              companionLanguage: stored.companionDictationLanguage || 'auto',
            } : { tinyasrLanguage: stored.tinyasrDictationLanguage, locale: stored.wbLocale }),
      };
      let res = await chrome.runtime.sendMessage(startPayload);
      if (res?.code === 'mic_permission_required' && startSeq === overlayDictationSeq) {
        const granted = await openMicPermissionPopupFromBackground();
        if (!granted) {
          if (pendingOverlayDictationTab === tabId) pendingOverlayDictationTab = null;
          sendResponse({ ok: false, error: 'Microphone permission was denied.' });
          return;
        }
        if (startSeq !== overlayDictationSeq) {
          sendResponse({ ok: false, cancelled: true });
          return;
        }
        res = await chrome.runtime.sendMessage(startPayload);
      }
      if (pendingOverlayDictationTab === tabId) pendingOverlayDictationTab = null;
      if (startSeq !== overlayDictationSeq) {
        if (res?.ok) {
          chrome.runtime.sendMessage({ target: 'offscreen-dictation', action: 'cancel', tabId, notify: false }).catch(() => {});
        }
        sendResponse({ ok: false, cancelled: true });
        return;
      }
      if (res?.ok) activeOverlayDictationTab = tabId;
      sendResponse(res || { ok: false, error: 'Could not start dictation.' });
    })().catch((err) => {
      if (pendingOverlayDictationTab === tabId) pendingOverlayDictationTab = null;
      sendResponse({ ok: false, error: err?.message || 'Could not start dictation.' });
    });
    return true;
  }
  if (msg.type === 'WB_OVERLAY_OPEN_SIDEPANEL') {
    const tabId = sender?.tab?.id;
    const reviewDictation = msg.startDictation === true;
    if (!tabId || (reviewDictation && sender.frameId !== 0)) {
      sendResponse({ ok: false });
      return false;
    }
    if (reviewDictation && typeof msg.draftText === 'string' && msg.draftText.length > 12000) {
      sendResponse({ ok: false, error: 'Shorten the draft to 12,000 characters or fewer to review it in the side panel.' });
      return false;
    }
    const requestAtClick = overlayStateByTab.get(tabId)?.requestId;
    const deliver = () => {
      let st = overlayStateByTab.get(tabId);
      // Stop or a new run can win the race with sidePanel.open().
      if (st?.requestId !== requestAtClick || (msg.handoff && st?.aborted)) {
        sendResponse({ ok: false, cancelled: true });
        return;
      }
      if (!st) {
        st = { turns: [] };
        overlayStateByTab.set(tabId, st);
      }
      const commandText = !reviewDictation && typeof msg.commandText === 'string'
        ? msg.commandText.trim().slice(0, 12000)
        : '';
      const draftText = !commandText && typeof msg.draftText === 'string'
        ? msg.draftText.slice(0, 12000)
        : '';
      // An edited retry can reach an already visible panel before the original
      // open() resolves. Keep the latest draft for both live delivery and restore.
      const voiceDraft = reviewDictation && msg.voiceDraft;
      const revision = typeof voiceDraft?.id === 'string' && voiceDraft.id
        && Number.isSafeInteger(voiceDraft.revision) && voiceDraft.revision > 0 ? voiceDraft.revision : 0;
      const id = revision
        ? `voice-${tabId}-${voiceDraft.id}`
        : `ovh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      if (revision) {
        if (st.voiceDraft?.id === id && st.voiceDraft.revision >= revision) {
          sendResponse({ ok: true });
          return;
        }
        st.voiceDraft = { id, revision };
      }
      const handoff = (commandText || draftText || reviewDictation)
        ? {
          ...(reviewDictation ? { reviewDictationAt: Date.now(), draftRevision: revision } : {}),
          id,
          commandText,
          draftText,
          autoSubmit: commandText ? msg.autoSubmit === true : false,
        }
        : null;
      st.handedOffToSidePanel = true;
      st.openOverlay = false;
      st.focusComposerOnSidePanel = true;
      if (reviewDictation) st.startDictationOnSidePanel = false;
      if (handoff) st.pendingSidepanelHandoff = handoff;
      activeOverlayTabs.delete(tabId);
      const overlayTurns = Array.isArray(st.turns)
        ? st.turns.map(t => ({
          requestId: t.requestId,
          question: t.question,
          answer: t.answer,
          createdAt: t.createdAt,
        }))
        : [];
      chrome.runtime.sendMessage({
        target: 'sidepanel',
        action: handoff ? 'overlay_handoff' : 'focus_composer',
        tabId,
        ...(handoff ? { handoff } : {}),
        overlayTurns,
      }).catch(() => {});
      sendResponse({ ok: true });
    };
    // Start opening within the click gesture. Keep the in-page Stop control
    // until Chrome accepts, and never reopen an already visible panel.
    if (!sidePanelPresence.isVisibleInWindow(sender.tab.windowId)) {
      openSidePanelSynchronously(sender.tab).then(deliver, () => sendResponse({ ok: false }));
      return true;
    }
    deliver();
    return false;
  }
  if (msg.type === 'WB_OVERLAY_CREATE_SHARE') {
    const tabId = sender?.tab?.id;
    if (!tabId || sender?.frameId !== 0) {
      sendResponse({ ok: false, error: 'Share unavailable from this frame.' });
      return false;
    }
    const responseText = typeof msg.responseText === 'string'
      ? msg.responseText.replace(/\r\n?/g, '\n').trim().slice(0, 100000)
      : '';
    if (!responseText) {
      sendResponse({ ok: false, error: 'Nothing to share.' });
      return false;
    }
    (async () => {
      const sanitizeShareUrl = (raw) => {
        if (typeof raw !== 'string' || !raw.trim()) return null;
        try {
          const parsed = new URL(raw.trim());
          if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
          parsed.username = '';
          parsed.password = '';
          return parsed.toString();
        } catch {
          return null;
        }
      };
      const payload = {
        scope: 'full',
        response_text: responseText,
      };
      if (msg.includePrompt === true && typeof msg.prompt === 'string' && msg.prompt.trim()) {
        payload.prompt = msg.prompt.replace(/\r\n?/g, '\n').trim().slice(0, 8000);
      }
      if (msg.includePage === true) {
        const cleanUrl = sanitizeShareUrl(sender.tab?.url || msg.sourceUrl || '');
        const cleanTitle = String(sender.tab?.title || msg.sourceTitle || '').trim().slice(0, 300);
        if (cleanUrl) payload.source_url = cleanUrl;
        if (cleanTitle) {
          payload.source_title = cleanTitle;
          payload.title = cleanTitle.slice(0, 200);
        }
      }
      if (['ask', 'act', 'dev'].includes(String(msg.mode || '').toLowerCase())) {
        payload.mode = String(msg.mode).toLowerCase();
      }
      if (msg.includeScreenshot === true) {
        try {
          await chrome.tabs.sendMessage(tabId, { type: 'WB_HIDE_FOR_TOOL_USE' }).catch(() => {});
          await new Promise((r) => setTimeout(r, 90));
          const shot = await handleMessage({ target: 'background', action: 'capture_viewport_screenshot', tabId }, sender);
          const dataUrl = shot?.ok ? (shot.modelDataUrl || shot.dataUrl || null) : null;
          if (typeof dataUrl === 'string' && /^data:image\/(?:png|jpeg|webp);base64,/i.test(dataUrl)) {
            payload.screenshot = dataUrl;
          }
        } catch {
          // Continue sharing without screenshot if capture fails.
        } finally {
          await chrome.tabs.sendMessage(tabId, { type: 'WB_SHOW_AFTER_TOOL_USE' }).catch(() => {});
        }
      }
      let deviceId = '';
      try {
        await providerManager.init?.();
        deviceId = String(providerManager.getAll?.()?.webbrain_cloud?.deviceGuid || '');
      } catch { /* ignore */ }
      const headers = {
        'Content-Type': 'application/json',
        'X-WebBrain-Client': 'extension',
        ...(deviceId ? { 'X-WebBrain-Device-Id': deviceId } : {}),
      };
      const resp = await fetch('https://api.webbrain.one/v1/shares', {
        method: 'POST',
        credentials: 'omit',
        cache: 'no-store',
        headers,
        body: JSON.stringify(payload),
        signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(20000) : undefined,
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.url) {
        throw new Error(data?.error?.message || 'Could not create share link.');
      }
      sendResponse({
        ok: true,
        id: String(data.id || ''),
        url: String(data.url),
        delete_token: String(data.delete_token || ''),
      });
    })().catch((err) => {
      sendResponse({ ok: false, error: err?.message || 'Could not create share link.' });
    });
    return true;
  }
  if (msg.type === 'WB_OVERLAY_DELETE_SHARE') {
    const id = String(msg.id || '').trim();
    const deleteToken = String(msg.deleteToken || '').trim();
    if (!id || !deleteToken || sender?.frameId !== 0) {
      sendResponse({ ok: false });
      return false;
    }
    fetch(`https://api.webbrain.one/v1/shares/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'omit',
      cache: 'no-store',
      headers: { 'X-WebBrain-Share-Delete-Token': deleteToken },
      signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(15000) : undefined,
    }).then((resp) => sendResponse({ ok: resp.ok }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'WB_OVERLAY_REVIEW') {
    Promise.resolve(overlayReview.respond(msg, sender)).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  if (msg.type === 'WB_OVERLAY_COMMAND' || msg.type === 'WB_OVERLAY_SETTINGS' || msg.type === 'WB_OVERLAY_RESPOND') {
    const result = isOverlaySender(sender)
      ? msg.type === 'WB_OVERLAY_RESPOND' ? overlayRuns.respond(msg, sender) : overlayCommands(msg, sender)
      : { ok: false };
    Promise.resolve(result).then(sendResponse, error => sendResponse({ ok: false, error: error.message }));
    return true;
  }
  if (msg.type === 'WB_OVERLAY_ACTION' || msg.type === 'WB_OVERLAY_ACTION_STATE') {
    overlayActions(msg, sender).then(sendResponse, () => sendResponse({ ok: false, error: 'This action is unavailable.' }));
    return true;
  }
  if (msg.type === 'WB_OVERLAY_GET_STATE') {
    const tabId = sender?.tab?.id;
    const state = overlayRuns.stateForSender(sender);
    const shouldOpenOverlay = state?.openOverlay === true && !state?.handedOffToSidePanel;
    if (state && shouldOpenOverlay) state.openOverlay = false;
    sendResponse({
      ok: true,
      running: !!(state && activeOverlayTabs.has(tabId)),
      researchCommands: overlayResearchCommands(),
      prompts: state ? overlayRuns.currentPrompts(tabId) : [],
      requestId: state?.requestId || null,
      question: state?.question || '',
      mode: state?.mode || 'auto',
      uiMode: state?.uiMode || state?.mode || 'auto',
      statusLabel: state?.statusLabel || '',
      lastAnswer: state?.lastAnswer || '',
      recovery: state?.runSettled && !state.handedOffToSidePanel ? overlayRuns.currentRecovery(tabId, state) : null,
      turns: Array.isArray(state?.turns)
        ? state.turns.map((t) => ({
          requestId: t.requestId || '',
          question: t.question || '',
          answer: t.answer || '',
          error: t.error || '',
          ...(t.sources?.length ? { sources: t.sources } : {}),
        }))
        : [],
      openOverlay: shouldOpenOverlay,
    });
    return false;
  }
  if (msg.type === 'WB_OVERLAY_ABORT') {
    const tabId = sender?.tab?.id;
    const st = overlayStateByTab.get(tabId);
    if (tabId && sender.frameId === 0 && activeOverlayTabs.has(tabId) && st?.requestId === msg.requestId) {
      st.aborted = true;
      st.openOverlay = false;
      st.turns.pop();
      activeOverlayTabs.delete(tabId);
      handleMessage({ target: 'background', action: 'abort', tabId }, sender).catch(() => {});
    }
    sendResponse({ ok: true });
    return false;
  }
  if (msg.type === 'WB_OVERLAY_CLEAR') {
    const tabId = sender?.tab?.id;
    if (!tabId) {
      sendResponse({ ok: false });
      return false;
    }
    handleMessage({ target: 'background', action: 'clear_conversation', tabId }, sender)
      .then(() => sendResponse({ ok: true }))
      .catch(e => sendResponse({ ok: false, error: e?.message || String(e) }));
    return true;
  }
  if (msg.type === 'WB_OVERLAY_GET_SUGGESTIONS') {
    const tabId = sender?.tab?.id;
    if (!tabId) {
      sendResponse({ ok: true, actions: [] });
      return false;
    }
    (async () => {
      let pageInfo = null;
      try {
        pageInfo = await handleMessage({ target: 'background', action: 'get_page_info', tabId }, sender);
      } catch {
        pageInfo = null;
      }
      const info = (pageInfo && typeof pageInfo === 'object' && pageInfo.url)
        ? pageInfo
        : { url: sender.tab?.url || '', title: sender.tab?.title || '' };
      const maxActions = recommendedActionLimit(info.url || '');
      const raw = buildRecommendedActions(info, { max: maxActions });
      const videoOptionsAvailable = raw.some((a) => Array.isArray(a?.videoOptions) && a.videoOptions.length > 0)
        && await handleMessage({ target: 'background', action: 'video_download_options_available', tabId }, sender)
          .catch(() => false);
      const mapOption = (opt) => ({
        id: String(opt?.id || ''),
        label: String(opt?.label || ''),
        optionLabel: String(opt?.optionLabel || opt?.label || ''),
        prompt: String(opt?.prompt || ''),
        mode: opt?.mode === 'act' ? 'act' : 'ask',
        runOptions: opt?.runOptions || null,
      });
      const actions = raw
        .filter((a) => a && a.label && (
          (typeof a.prompt === 'string' && a.prompt.trim())
          || (Array.isArray(a.shareOptions) && a.shareOptions.length > 0)
        ))
        .map((a) => ({
          id: String(a.id || ''),
          label: String(a.label),
          prompt: typeof a.prompt === 'string' ? a.prompt : '',
          mode: a.mode === 'act' ? 'act' : 'ask',
          group: typeof a.group === 'string' ? a.group : '',
          runOptions: a.runOptions || null,
          ...(Array.isArray(a.shareOptions) && a.shareOptions.length
            ? { shareOptions: a.shareOptions.map(mapOption) }
            : {}),
          ...(videoOptionsAvailable === true && Array.isArray(a.videoOptions) && a.videoOptions.length
            ? { videoOptions: a.videoOptions.map(mapOption) }
            : {}),
        }));
      sendResponse({ ok: true, actions });
    })().catch(() => sendResponse({ ok: true, actions: [] }));
    return true;
  }
  if (msg.type === 'WB_OVERLAY_RUN' || msg.type === 'WB_OVERLAY_RECOVER') {
    overlayRuns.run(msg, sender).then(sendResponse, error => sendResponse({ ok: false, error: error.message }));
    return true;
  }
});

// IMPORTANT: must be a sync handler with no awaits before sidePanel.open(),
// otherwise the user-gesture token expires across the await and Chrome
// silently refuses to open the panel on restricted tabs.
chrome.action.onClicked.addListener((tab) => {
  if (!tab?.id) return;
  if (activeOverlayTabs.has(tab.id)) {
    let st = overlayStateByTab.get(tab.id);
    if (!st) {
      st = { turns: [] };
      overlayStateByTab.set(tab.id, st);
    }
    st.handedOffToSidePanel = true;
    st.openOverlay = false;
    st.focusComposerOnSidePanel = true;
    activeOverlayTabs.delete(tab.id);
    openSidePanelSynchronously(tab);
    chrome.runtime.sendMessage({ target: 'sidepanel', action: 'focus_composer', tabId: tab.id }).catch(() => {});
    chrome.tabs.sendMessage(tab.id, { type: 'WB_OVERLAY_DISMISS' }).catch(() => {});
    return;
  }
  if (!inPageOverlayEnabled || !canUseInPageOverlayUrl(tab.url) || pdfResponseTabs.has(tab.id)) {
    openSidePanelSynchronously(tab);
    return;
  }
  void toggleInPageOverlay(tab);
});

// (Was: chrome.tabs.onActivated + chrome.tabs.onUpdated listeners that
// re-asserted enabled:true on every tab switch / group change. Removed
// because that was the bug — it made the panel auto-enable on Cmd+T'd
// tabs, leaking a running agent's progress into unrelated tabs. Chrome
// already preserves per-tab panel state across tab switches; we don't
// need to re-assert it.)

// User ungrouped (or Chrome auto-collapsed) the WebBrain group entirely.
// Forget the mapping for that window so the next action click can seed
// a fresh group rather than try to reuse a dead ID.
chrome.tabGroups?.onRemoved?.addListener?.((group) => {
  for (const [windowId, gid] of webBrainGroupByWindow) {
    if (gid === group.id) {
      webBrainGroupByWindow.delete(windowId);
      saveWebBrainGroups();
      break;
    }
  }
});

// Window closed — drop the per-window mapping.
chrome.windows?.onRemoved?.addListener?.((windowId) => {
  if (webBrainGroupByWindow.has(windowId)) {
    webBrainGroupByWindow.delete(windowId);
    saveWebBrainGroups();
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  panelTabs.delete(tabId);
  activeOverlayTabs.delete(tabId);
  overlayStateByTab.delete(tabId);
  void cancelOverlayDictationForTab(tabId);
  clearRunUiSnapshot(tabId);
  clearDetachedRunFailure(tabId);
  clearTimeout(pendingContextMenuNotifications.get(tabId));
  pendingContextMenuNotifications.delete(tabId);
  contextMenuStorage.cleanup(tabId);
  tabChatHandoff.clear(tabId).catch(() => {});
  clearStagedScreenshots(chrome.storage.local, tabId).catch(() => {});
  savePanelTabs();
  scheduler.cancelForTab(tabId).catch(() => {});
  agent.clearDevCssPatchesForTab(tabId).catch(() => {});
  try { agent._cleanupTab(tabId); } catch { /* ignore */ }
});

// Invalidate pending context-menu prompts on any navigation (full page load or
// SPA history/fragment change) so a prompt recorded on page A is never
// submitted in the context of page B.
function invalidateContextMenuForTab(tabId) {
  clearTimeout(pendingContextMenuNotifications.get(tabId));
  pendingContextMenuNotifications.delete(tabId);
  contextMenuStorage.cleanup(tabId);
  chrome.runtime.sendMessage({
    target: 'sidepanel',
    action: 'context_menu_tab_navigated',
    tabId,
  }).catch(() => {});
}

// SPA navigation tracking. Many sites change route via History API without
// a full page load — content scripts and any cached element snapshots become
// stale. We record per-tab timestamps for both full and history-only
// navigations and expose them on globalThis so cdpClient.resolveSelector can
// extend its retry budget when a click/type fires soon after a nav (the new
// route may still be hydrating).
const lastNavByTab = new Map(); // tabId -> { ts, type, url }
globalThis.__webbrainLastNav = lastNavByTab;

function recordNav(tabId, type, url, { resetTypeIdentity = true } = {}) {
  if (tabId == null) return;
  lastNavByTab.set(tabId, { ts: Date.now(), type, url: url || '' });
  if (resetTypeIdentity) agent.clearLastTypeFieldIdent(tabId);
}

function recordTeacherNavigation(tabId, url, options) {
  teacherRunInterlock.navigation(tabId, url, options).catch(() => {});
}

const TEACHER_EXPLICIT_NAVIGATION_TYPES = new Set([
  'typed', 'auto_bookmark', 'generated', 'keyword', 'keyword_generated',
]);

chrome.webNavigation?.onHistoryStateUpdated?.addListener((details) => {
  agent.observePageNavigation(details, 'history');
  if (details.frameId !== 0) return;
  agent.observeCloudflareManagedChallengeNavigation(details).catch(() => {});
  recordNav(details.tabId, 'history', details.url);
  recordTeacherNavigation(details.tabId, details.url);
  invalidateContextMenuForTab(details.tabId);
});
chrome.webNavigation?.onReferenceFragmentUpdated?.addListener((details) => {
  agent.observePageNavigation(details, 'fragment');
  if (details.frameId !== 0) return;
  agent.observeCloudflareManagedChallengeNavigation(details).catch(() => {});
  recordNav(details.tabId, 'fragment', details.url);
  invalidateContextMenuForTab(details.tabId);
});
chrome.webNavigation?.onCommitted?.addListener((details) => {
  agent.observePageNavigation(details, 'committed');
  if (details.frameId !== 0) return;
  agent.observeCloudflareManagedChallengeNavigation(details).catch(() => {});
  recordNav(details.tabId, 'committed', details.url);
  recordTeacherNavigation(details.tabId, details.url, {
    force: TEACHER_EXPLICIT_NAVIGATION_TYPES.has(details.transitionType),
  });
  invalidateContextMenuForTab(details.tabId);
  agent.clearDevCssPatchesForTab(details.tabId).catch(() => {});
});
chrome.webNavigation?.onCompleted?.addListener((details) => {
  if (details.frameId === 0) {
    recordNav(details.tabId, 'completed', details.url, { resetTypeIdentity: false });
  }
});

// Cloudflare Challenge Pages replace the requested top-level document and
// expose a response-only signal. Observe only main-frame response headers;
// challenge-platform requests alone are not sufficient because ordinary bot
// detection and embedded widgets may use the same managed endpoint.
const observeCloudflareManagedChallengeResponse = details => {
  trackPdfResponse(details);
  syncPdfContextMenuForActiveTab().catch(() => {});
  agent.observeCloudflareManagedChallengeResponse(details).catch(() => {});
};
const observeCloudflareChallengePlatformRequest = details => {
  agent.observeCloudflareChallengePlatformRequest(details).catch(() => {});
};
chrome.webRequest?.onHeadersReceived?.addListener?.(
  observeCloudflareManagedChallengeResponse,
  { urls: ['<all_urls>'], types: ['main_frame'] },
  ['responseHeaders'],
);
chrome.webRequest?.onBeforeRequest?.addListener?.(
  observeCloudflareChallengePlatformRequest,
  { urls: ['*://*/cdn-cgi/challenge-platform/*'] },
);

chrome.tabs.onRemoved.addListener((tabId) => lastNavByTab.delete(tabId));
chrome.tabs.onRemoved.addListener((tabId) => pdfResponseTabs.delete(tabId));

// Background API call observer (issue #189). Watches XHR/fetch requests the
// page itself fires — e.g. clicking "Next Page" — so the agent can later spot
// a repeated UI action and shortcut to calling the underlying API directly.
// Strict matching only: same tab, exact method/url captured as-is — no
// param-pattern fuzzing yet. Replay material is kept behind opaque ids so CSRF
// tokens and form bodies do not get printed into model context.
const API_REQUESTS_PER_TAB_LIMIT = 40;
const API_MUTATION_OBSERVER_KEY = 'apiMutationObserverEnabled';
const API_MUTATION_OBSERVER_DEFAULT = true;
const API_REPLAY_BODY_LIMIT = 16000;
const apiRequestsByTab = new Map(); // tabId -> [{ url, method, ts, replayRequestId, ... }]
const apiRequestReplayById = new Map(); // replayRequestId -> captured same-origin replay options
globalThis.__webbrainApiRequests = apiRequestsByTab;
globalThis.__webbrainApiRequestReplay = apiRequestReplayById;
let apiMutationObserverRegistered = false;

function apiReplayId(tabId, requestId) {
  return `api_${tabId}_${String(requestId || Date.now()).replace(/[^\w.-]/g, '_')}`;
}

function extractApiReplayBody(requestBody) {
  if (!requestBody) return null;
  try {
    if (Array.isArray(requestBody.raw) && requestBody.raw.length) {
      const chunks = [];
      for (const part of requestBody.raw) {
        if (part?.bytes) chunks.push(new Uint8Array(part.bytes));
      }
      const total = chunks.reduce((n, chunk) => n + chunk.byteLength, 0);
      if (!total || total > API_REPLAY_BODY_LIMIT) return null;
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return new TextDecoder().decode(merged);
    }
    if (requestBody.formData && typeof requestBody.formData === 'object') {
      const params = new URLSearchParams();
      for (const [key, values] of Object.entries(requestBody.formData)) {
        const list = Array.isArray(values) ? values : [values];
        for (const value of list) params.append(key, String(value));
      }
      const text = params.toString();
      return text.length <= API_REPLAY_BODY_LIMIT ? text : null;
    }
  } catch (_) {}
  return null;
}

function filterApiReplayHeaders(requestHeaders = []) {
  const allowed = new Set([
    'accept',
    'content-type',
    'x-requested-with',
    'x-csrf-token',
    'x-xsrf-token',
    'x-github-requested-with',
    'x-turbo-request-id',
  ]);
  const headers = {};
  for (const header of requestHeaders || []) {
    const name = String(header?.name || '').toLowerCase();
    if (!allowed.has(name)) continue;
    const value = header?.value;
    if (value != null) headers[name] = String(value);
  }
  return headers;
}

function pruneApiReplayStore() {
  const liveIds = new Set();
  for (const list of apiRequestsByTab.values()) {
    for (const item of list) {
      if (item?.replayRequestId) liveIds.add(item.replayRequestId);
    }
  }
  for (const id of apiRequestReplayById.keys()) {
    if (!liveIds.has(id)) apiRequestReplayById.delete(id);
  }
}

function recordApiRequest(details) {
  const { tabId, url, method, requestId } = details;
  if (tabId == null || tabId < 0) return;
  const replayRequestId = apiReplayId(tabId, requestId);
  const body = extractApiReplayBody(details.requestBody);
  const entry = {
    requestId,
    replayRequestId,
    url,
    method,
    ts: Date.now(),
    hasBody: body != null,
    headerNames: [],
  };
  const list = apiRequestsByTab.get(tabId) || [];
  list.push(entry);
  if (list.length > API_REQUESTS_PER_TAB_LIMIT) list.shift();
  apiRequestsByTab.set(tabId, list);
  apiRequestReplayById.set(replayRequestId, {
    tabId,
    requestId,
    url,
    method,
    body,
    headers: {},
  });
  pruneApiReplayStore();
}

function recordApiRequestHeaders(details) {
  const { tabId, requestId } = details;
  if (tabId == null || tabId < 0 || !requestId) return;
  const list = apiRequestsByTab.get(tabId) || [];
  const entry = [...list].reverse().find(item => item?.requestId === requestId);
  if (!entry) return;
  const headers = filterApiReplayHeaders(details.requestHeaders);
  entry.headerNames = Object.keys(headers);
  const replay = apiRequestReplayById.get(entry.replayRequestId);
  if (replay) replay.headers = headers;
}

function setApiMutationObserverEnabled(enabled) {
  const shouldEnable = enabled === true;
  const onBeforeRequest = chrome.webRequest?.onBeforeRequest;
  const onBeforeSendHeaders = chrome.webRequest?.onBeforeSendHeaders;
  if (!onBeforeRequest) return;
  if (shouldEnable && !apiMutationObserverRegistered) {
    onBeforeRequest.addListener(recordApiRequest, { urls: ['<all_urls>'], types: ['xmlhttprequest'] }, ['requestBody']);
    onBeforeSendHeaders?.addListener(
      recordApiRequestHeaders,
      { urls: ['<all_urls>'], types: ['xmlhttprequest'] },
      ['requestHeaders', 'extraHeaders']
    );
    apiMutationObserverRegistered = true;
  } else if (!shouldEnable && apiMutationObserverRegistered) {
    onBeforeRequest.removeListener(recordApiRequest);
    onBeforeSendHeaders?.removeListener(recordApiRequestHeaders);
    apiMutationObserverRegistered = false;
    apiRequestsByTab.clear();
    apiRequestReplayById.clear();
  } else if (!shouldEnable) {
    apiRequestsByTab.clear();
    apiRequestReplayById.clear();
  }
}

async function loadApiMutationObserverSetting() {
  try {
    const stored = await chrome.storage.local.get({ [API_MUTATION_OBSERVER_KEY]: API_MUTATION_OBSERVER_DEFAULT });
    setApiMutationObserverEnabled(stored[API_MUTATION_OBSERVER_KEY] === true);
  } catch (e) {
    // Do not capture requests when a stored opt-out cannot be read.
    setApiMutationObserverEnabled(false);
  }
}

loadApiMutationObserverSetting();

chrome.tabs.onRemoved.addListener((tabId) => {
  clearUserMemoryTurnContext(tabId);
  apiRequestsByTab.delete(tabId);
  for (const [id, replay] of apiRequestReplayById.entries()) {
    if (replay?.tabId === tabId) apiRequestReplayById.delete(id);
  }
  flashedBadgeTabs.delete(tabId);
  attentionBadgeOwners.delete(tabId);
});

// ─── Completion and plan attention flash ─────────────────────────────────────
// When a run settles or presents a plan on a background tab, make
// that tab noticeable. The preferred path blinks the page title/favicon
// via the content script; when no receiver answers (chrome:// pages, the
// Chrome Web Store, discarded tabs, …) we fall back to a per-tab toolbar
// badge that clears as soon as the user activates the tab.
const flashedBadgeTabs = new Set();

// Per-tab toolbar badges are only visible while their tab is selected, so
// restricted/discarded targets additionally get a system notification (the
// only fallback visible while another tab is selected). Clicking it focuses
// the finished tab. The chime has already played, so notifications stay
// silent and auto-clear.
const COMPLETION_NOTIFICATION_VISIBLE_MS = 12000;
const completionNotificationFocusHandlers = new Map();

chrome.notifications.onClicked.addListener((notificationId) => {
  const focus = completionNotificationFocusHandlers.get(notificationId);
  if (!focus) return;
  completionNotificationFocusHandlers.delete(notificationId);
  void focus();
});
chrome.notifications.onClosed.addListener((notificationId) => {
  completionNotificationFocusHandlers.delete(notificationId);
});

async function showCompletionNotification(tabId, success, reason = 'completion', isCurrent = () => true) {
  let tab = null;
  try {
    tab = await chrome.tabs.get(tabId);
  } catch { return; }
  if (!isCurrent()) return;
  const planReview = reason === 'plan_review';
  const clarification = reason === 'clarify';
  const pendingInput = planReview || clarification;
  const attention = pendingInput ? planReviewAttentionByTab.get(tabId) : null;
  const message = tab?.title || tab?.url || (planReview ? 'A plan is waiting for your review.' : clarification ? 'A question is waiting for your response.' : 'A background task finished.');
  await new Promise((resolve) => {
    try {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: chrome.runtime.getURL(pendingInput ? 'icons/plan-review.png' : 'icons/icon48.png'),
        title: planReview ? 'WebBrain — ⚠️ Plan ready for review' : clarification ? 'WebBrain — ⚠️ Your input is needed' : `WebBrain — ${success ? 'Task finished' : 'Task needs attention'}`,
        message,
        silent: true,
      }, (notificationId) => {
        if (!notificationId) return resolve();
        if (!isCurrent()) {
          chrome.notifications.clear(notificationId, () => {});
          return resolve();
        }
        if (attention) attention.notificationId = notificationId;
        setTimeout(() => {
          completionNotificationFocusHandlers.delete(notificationId);
          chrome.notifications.clear(notificationId, () => {});
        }, COMPLETION_NOTIFICATION_VISIBLE_MS);
        if (Number.isInteger(tabId)) {
          completionNotificationFocusHandlers.set(notificationId, async () => {
            try {
              const target = await chrome.tabs.get(tabId);
              if (target?.windowId != null) await chrome.windows.update(target.windowId, { focused: true });
              await chrome.tabs.update(tabId, { active: true });
            } catch { /* tab may be gone */ }
          });
        }
        resolve();
      });
    } catch { resolve(); }
  });
}

chrome.tabs.onActivated.addListener(({ tabId } = {}) => {
  flashedBadgeTabs.delete(tabId);
  attentionBadgeOwners.delete(tabId);
  syncPdfContextMenuForActiveTab().catch(() => {});
  // Clear unconditionally: the Set only lives in service-worker memory, but
  // a tab-scoped badge survives MV3 worker suspension/restarts. Resetting
  // the per-tab override is idempotent and restores any global badge.
  chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
});

// Focusing a window does not fire tabs.onActivated for its already-active
// tab, so badges set on restricted tabs in unfocused windows would linger
// after the user returns to that window. Clear the focused window's active
// tab badge as well — unconditionally, like the activation handler above,
// since the tracking Set cannot survive MV3 worker restarts.
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId == null || windowId === chrome.windows.WINDOW_ID_NONE) return;
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, windowId });
    const activeTabId = Number(activeTab?.id);
    if (!Number.isInteger(activeTabId)) return;
    setPdfContextMenuVisibility(pdfResponseTabs.has(activeTabId) || isPdfUrl(activeTab?.url));
    flashedBadgeTabs.delete(activeTabId);
    attentionBadgeOwners.delete(activeTabId);
    await chrome.action.setBadgeText({ tabId: activeTabId, text: '' });
  } catch { /* best-effort cleanup */ }
});

// Scheduled jobs keep running even when no side panel is mounted, so the
// background owns their attention flash: terminal events trigger it here
// and the panel never duplicates it. flashTabAttention itself honors the
// stored setting and suppresses the signal while the finished tab is being
// actively watched.
async function maybeFlashScheduledTerminalEvent(_tabId, type, data) {
  if (type !== 'scheduled_job') return;
  const event = data?.event;
  const job = data?.job;
  // clarification_required is terminal for unattended runs and waits on the
  // user — they must be told, or the task stalls unnoticed forever.
  if ((event !== 'completed' && event !== 'failed' && event !== 'clarification_required')
    || job?.source === 'watch') return;
  try {
    const jobTabId = Number(job.tabId ?? job.target?.tabId ?? _tabId);
    // lastOutcome is an explicit verdict: the scheduler classifies Ask runs
    // at the source, so no null-outcome guessing happens here.
    const success = event === 'completed' && job?.lastOutcome === 'success';
    if (success) void showCompletionEffect(jobTabId);
    await flashTabAttention({ tabId: jobTabId, success });
  } catch { /* best-effort */ }
}

async function flashTabAttention(msg) {
  const isCurrent = typeof msg?.isCurrent === 'function' ? msg.isCurrent : () => true;
  try {
    const stored = await chrome.storage.local.get('completionFlashTab');
    if (stored?.completionFlashTab === false) return { ok: true, mode: 'disabled' };
  } catch { /* setting defaults to on */ }
  if (!isCurrent()) return { ok: true, mode: 'stale' };
  const tabId = Number(msg?.tabId);
  const success = msg?.success !== false;
  const reason = ['plan_review', 'clarify'].includes(msg?.reason) ? msg.reason : 'completion';
  const pendingInput = reason !== 'completion';
  const attentionId = String(msg?.attentionId || '');
  if (!Number.isInteger(tabId) || tabId < 0) {
    return { ok: false, error: 'flash_tab_attention requires a valid tabId.' };
  }
  try {
    await chrome.tabs.get(tabId);
  } catch {
    return { ok: false, error: `Tab ${tabId} no longer exists.` };
  }
  if (!isCurrent()) return { ok: true, mode: 'stale' };
  // Discarded/unloaded tabs and pages whose content script declines to
  // blink (document already visible) both fall through to the badge
  // fallback — which works without touching the page and survives until
  // the user actually looks at the tab.
  let flashAccepted = false;
  const startFlash = () => chrome.tabs.sendMessage(tabId, {
    target: 'content', action: 'attention_flash_start', params: { success, reason, attentionId },
  }, { frameId: 0 });
  let response = null;
  let missingReceiver = false;
  try {
    response = await startFlash();
    missingReceiver = response == null;
  } catch (error) {
    missingReceiver = /receiving end does not exist|could not establish connection|message (?:port|channel) closed|extension context invalidated/i
      .test(String(error?.message || error));
  }
  // Plans can pause before the first page tool repairs a receiver left behind
  // by an extension reload. Recover it here instead of silently losing the title.
  if (missingReceiver && isCurrent()) {
    try {
      await agent._injectCoreContentScripts(tabId);
      if (isCurrent()) response = await startFlash();
    } catch { /* restricted pages retain the badge/notification fallback */ }
  }
  flashAccepted = response?.started === true;
  if (!isCurrent()) {
    if (flashAccepted && attentionId) {
      void chrome.tabs.sendMessage(tabId, {
        target: 'content', action: 'attention_flash_stop', params: { attentionId },
      }).catch(() => {});
    }
    return { ok: true, mode: 'stale' };
  }
  if (flashAccepted) {
    if (pendingInput) await showCompletionNotification(tabId, false, reason, isCurrent);
    return { ok: true, mode: pendingInput ? 'title-flash+notification' : 'title-flash' };
  }
  // No content-script receiver (or it declined) — fall back to a per-tab
  // toolbar badge. But re-check first whether the user is actually looking
  // at the tab: "active" only means selected within its own window, so an
  // active tab in an unfocused window (user works elsewhere) still deserves
  // the badge. The activation/focus listeners have already cleared any
  // stale badge, and no further event would fire for an already-active tab.
  let tabIsWatched = false;
  try {
    const fresh = await chrome.tabs.get(tabId);
    if (fresh?.active) {
      const tabWindow = fresh.windowId != null
        ? await chrome.windows.get(fresh.windowId)
        : null;
      tabIsWatched = tabWindow?.focused === true;
    }
  } catch {
    return { ok: false, error: `Tab ${tabId} no longer exists.` };
  }
  if (!isCurrent()) return { ok: true, mode: 'stale' };
  if (tabIsWatched) return { ok: true, mode: 'skipped-tab-watched' };
  const badgeOwner = { attentionId };
  attentionBadgeOwners.set(tabId, badgeOwner);
  const attention = planReviewAttentionByTab.get(tabId);
  if (attention?.id === attentionId) attention.badge = true;
  try {
    await chrome.action.setBadgeText({ tabId, text: pendingInput ? '⚠' : success ? '✓' : '!' });
    if (!isCurrent()) {
      await clearAttentionBadge(tabId, badgeOwner);
      return { ok: true, mode: 'stale' };
    }
    await chrome.action.setBadgeBackgroundColor({
      tabId,
      color: pendingInput ? '#f59e0b' : success ? '#22c55e' : '#ef4444',
    });
    if (!isCurrent()) {
      await clearAttentionBadge(tabId, badgeOwner);
      return { ok: true, mode: 'stale' };
    }
    flashedBadgeTabs.add(tabId);
    // The badge itself is invisible while another tab is selected — pair it
    // with a system notification so the completion is discoverable anyway.
    await showCompletionNotification(tabId, success, reason, isCurrent);
    return { ok: true, mode: 'badge+notification' };
  } catch (error) {
    return { ok: false, error: String(error?.message || error) };
  }
}

/**
 * Central message handler.
 */
function isCurrentPlanReviewAudio(message, sender) {
  if (sender?.id !== chrome.runtime.id
      || sender?.url !== chrome.runtime.getURL('src/offscreen/offscreen.html')) return false;
  const snapshot = runUiJournal.get(message?.tabId);
  if (message?.reason === 'clarify') {
    const pending = agent._pendingClarifications?.get(message.tabId)?.get(message.clarifyId);
    const attention = planReviewAttentionByTab.get(message.tabId);
    return !!message.clarifyId && snapshot?.requestId === message.requestId
      && !['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required'].includes(snapshot.status)
      && !!pending && !pending.settled && attention?.requestId === message.requestId
      && attention.clarifyId === message.clarifyId;
  }
  return !!message?.planId && snapshot?.requestId === message.requestId
    && snapshot.status === 'awaiting_plan' && snapshot.pendingPlanId === message.planId;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.target !== 'background-plan-audio' || message?.action !== 'is_current') return;
  sendResponse({ current: isCurrentPlanReviewAudio(message, sender) });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.target !== 'background' || /^WB_OVERLAY_/.test(msg.type)) return;

  handleMessage(msg, sender)
    .then(sendResponse)
    .catch(e => sendResponse({ error: e.message, status: e.status || 500, quota: e.quota }));

  return true; // async response
});

function assertChatRequestInput(msg) {
  const validTextType = msg.text == null || typeof msg.text === 'string';
  const hasText = typeof msg.text === 'string' && msg.text.trim().length > 0;
  const structuredInputAllowed = msg.action !== 'chat_stream';
  const hasWorkflow = structuredInputAllowed && typeof msg.workflowId === 'string' && msg.workflowId.trim().length > 0;
  const hasAttachment = structuredInputAllowed && Array.isArray(msg.attachments) && msg.attachments.some(attachment =>
    attachment && typeof attachment === 'object'
    && ['image', 'document', 'text', 'video'].includes(attachment.kind)
    && ((typeof attachment.dataUrl === 'string' && attachment.dataUrl.startsWith('data:') && attachment.dataUrl.includes(','))
      || (attachment.kind === 'text' && typeof attachment.textContent === 'string')));
  if (validTextType && (hasText || hasWorkflow || hasAttachment)) return;
  const error = new Error('A new chat request requires non-empty text, a supported attachment, or a saved workflow. Use continue_start for an explicit continuation.');
  error.code = 'invalid_chat_input';
  error.status = 400;
  throw error;
}

async function handleFailureRecoveryResponse(msg, sender) {
  if (sender?.url?.split(/[?#]/)[0] !== chrome.runtime.getURL('src/ui/sidepanel.html')) {
    return { ok: false, error: 'Recovery choices are available from the chat panel only.' };
  }
  const tabId = Number(msg.tabId);
  const recoveryId = typeof msg.recoveryId === 'string' ? msg.recoveryId : '';
  const choice = msg.choice;
  if (!Number.isSafeInteger(tabId) || tabId <= 0 || !recoveryId || !['retry', 'give_up'].includes(choice)) {
    return { ok: false, error: 'Invalid recovery choice.' };
  }
  if (choice === 'retry' && typeof msg.requestId === 'string' && msg.requestId) {
    // An acknowledgement may be lost while its run already started. Repeated
    // delivery follows that same request rather than consuming a second offer.
    if (detachedRunStarts.get(tabId)?.requestId === msg.requestId) {
      return { ok: true, accepted: true, requestId: msg.requestId };
    }
    const snapshot = await getRunUiSnapshot(tabId);
    if (snapshot?.requestId === msg.requestId && snapshot.kind === 'continue') {
      return { ok: true, accepted: true, requestId: msg.requestId };
    }
  }
  assertNoActiveTabRun(tabId);
  const result = agent.requestFailureRecovery(tabId, recoveryId, choice, msg.requestId);
  if (!result?.ok || choice === 'give_up' || result.continue !== true) return result;
  try {
    return launchDetachedRun('continue', msg, sender);
  } catch (error) {
    agent._restoreFailureRecoveryStart?.(tabId, msg.requestId);
    throw error;
  }
}

// Whether D1 answers this profile's decisions now, for the install guide: an
// explicit On selection, or Auto once D1 is downloaded, whatever the chat
// provider (decision-availability.js).
async function d1UsedForDecisions(api) {
  try {
    if (agent.strictSecretMode) return false;
    if (providerManager.providers.size === 0) await providerManager.load();
    let compass = null;
    let provider = null;
    try {
      provider = providerManager.getActive();
      if (provider?.config?.providerName === 'webbrain-cloud') compass = provider.config;
    } catch { /* no active provider yet */ }
    const config = await resolveCurrentDecisionConfig(await api.storage.local.get(DECISION_SETTINGS_KEYS), compass,
      { inBrowserModels: () => agent._inBrowserModels(provider) });
    return config.provider === 'webgpu_d1' && config.enabled === true;
  } catch { return false; }
}

// The in-browser models the active provider's tasks keep loaded (agent.js
// _inBrowserModels), so what Settings tests and shows for Auto is what the
// agent uses (decision-availability.js chatDecisionModelFree).
async function activeInBrowserModels() {
  if (providerManager.providers.size === 0) await providerManager.load();
  let provider = null;
  try { provider = providerManager.getActive(); } catch { /* no active provider yet */ }
  return agent._inBrowserModels(provider);
}

async function handleMessage(msg, sender) {
  if (msg.action === 'browser_proxy') return agent.browserProxy.handle(msg, sender);
  if (msg.action === 'guard_supervision_response') return handleGuardSupervisionResponse(msg, sender);
  if (msg.action === 'failure_recovery_response') return handleFailureRecoveryResponse(msg, sender);
  if (['chat_start', 'chat', 'chat_stream'].includes(msg.action)) assertChatRequestInput(msg);
  if (msg.action === 'get_page_monitor_state') return agent.pageMonitorState(sender, msg.documentToken, msg.frameName);
  if (msg.action === 'page_feedback') return agent.observePageFeedback(sender, msg.feedback);
  if (String(msg.action || '').startsWith('feedback_')) return feedbackHandoff.handle(msg, sender);
  if (msg.action === 'chat_steer') {
    // Content scripts must never turn page text into a trusted human correction.
    if (sender?.url?.split(/[?#]/)[0] !== chrome.runtime.getURL('src/ui/sidepanel.html')) {
      throw new Error('Steering is available from the chat panel only.');
    }
    const result = agent.steerMessage(Number(msg.tabId), msg.text, {
      requestId: msg.requestId, messageId: msg.messageId,
    });
    // Acknowledge only once the correction would survive a background restart.
    if (result?.accepted) await agent.flushSteeringJournal?.(Number(msg.tabId));
    return result;
  }
  if (msg.action === 'chat_steer_reclaim') {
    // Corrections an interrupted, not resumed run accepted but never applied
    // return to the same chat panel that alone could send them.
    if (sender?.url?.split(/[?#]/)[0] !== chrome.runtime.getURL('src/ui/sidepanel.html')) {
      throw new Error('Steering is available from the chat panel only.');
    }
    const tabId = Number(msg.tabId);
    return agent.reclaimUnappliedSteering(tabId, { isBusy: () => detachedRunStarts.has(tabId) });
  }

  // Only Settings may start OAuth or change the user's remote-memory choice.
  // Content scripts share this message bus and must not control the connection.
  if (String(msg.action || '').startsWith('memcode_recall_')
    && sender?.url?.split(/[?#]/)[0] !== chrome.runtime.getURL('src/ui/settings.html')) {
    return { ok: false, error: 'MemCode connection controls are available in Settings only.' };
  }
  // Pausing or resuming a browser-menu prompt is a chat-panel decision.
  if (['hold_context_menu_prompt', 'resume_context_menu_prompt'].includes(msg.action)
    && sender?.url?.split(/[?#]/)[0] !== chrome.runtime.getURL('src/ui/sidepanel.html')) {
    return { ok: false, error: 'Paused prompts can be changed from the chat panel only.' };
  }
  const lightweightAction = [
    'get_recording_state',
    'persist_tab_chat',
    'load_tab_chat',
    'clear_tab_chat',
    'release_context_menu_prompt_claim',
    'capture_screenshot_redaction_snapshot',
    'cancel_pdf_ocr',
    'ensure_offscreen_offline_rag_host',
    EMERGENCY_DOWNLOAD_ACTION,
    'flash_tab_attention',
  ].includes(msg.action);
  if (!lightweightAction) {
    // Ensure providers are loaded
    if (providerManager.providers.size === 0) {
      await providerManager.load();
    }
    // Agent toggles and prompt add-ons hydrate once at SW boot — await those
    // promises so the first chat can't race ahead of hydration, without a
    // storage round-trip on every message.
    await Promise.all([planBeforeActReady, planReviewReady, customSkillsReady, userMemoryReady, imageGenConfigReady, browserBatchEnabledReady, clarifyTimeoutReady]);
    await alwaysAllowApiMutationsReady;
    await strictSecretModeReady;
    await visionModeReady;
    await webMcpEnabledReady;
    await screenshotRedactionReady;
    await imageBudgetReady;
    await researchEscalationReady;
  }

  switch (msg.action) {
    case 'ensure_offscreen_offline_rag_host':
      await ensureOffscreen();
      return { ready: true };
    case EMERGENCY_DOWNLOAD_ACTION: {
      await ensureOffscreen();
      return await new Promise((resolve, reject) => {
        try {
          chrome.runtime.sendMessage({
            target: 'offscreen-emergency-download',
            command: msg.command,
            resource: msg.resource,
            id: msg.id,
          }, (response) => {
            const lastError = chrome.runtime.lastError;
            if (lastError) reject(new Error(lastError.message));
            else resolve(response);
          });
        } catch (error) {
          reject(error);
        }
      });
    }
    case 'apocalypse_mode': {
      if (msg.command === 'process') return await runApocalypseDownloadPass();
      const offscreenCommand = msg.command === 'pause' || msg.command === 'delete'
        ? msg.command
        : msg.command === 'enable' && msg.enabled !== true ? 'disable' : '';
      const snapshot = offscreenCommand
        ? await sendApocalypseOffscreenCommand(offscreenCommand, msg)
        : await apocalypseController.handle(msg.command, msg);
      if (offscreenCommand) await apocalypseController.syncDownloadSchedule();
      if (msg.command === 'enable') {
        if (msg.enabled !== true) await apocalypseController.syncUpdateSchedule();
        chrome.runtime.sendMessage({
          type: 'apocalypse-mode-state',
          enabled: snapshot.enabled === true,
        }).catch(() => {});
        if (msg.enabled === true) {
          const textModel = await providerManager.enableAndStartWebgpuTextDownload();
          return { ...snapshot, textModel };
        }
      }
      return snapshot;
    }
    case 'cloud_run':
      return await cloudRunController.startRun(msg);
    case 'cloud_workflow_compile':
      return await cloudRunController.compileWorkflow(msg);
    case 'cloud_workflow_run':
      return await cloudRunController.startWorkflowRun(msg);
    case 'cloud_capabilities':
      return await browserCapabilities(agent, { api: chrome, tabRecording: true });
    case 'cloud_status':
      return await cloudRunController.status(msg);
    case 'cloud_scheduled_jobs': {
      const jobIds = [...new Set((msg.jobIds || msg.job_ids || [])
        .map(value => String(value || '').trim())
        .filter(Boolean))].slice(0, 100);
      if (!jobIds.length) {
        return { error: 'cloud_scheduled_jobs requires expected job IDs.', status: 400 };
      }
      const expected = new Set(jobIds);
      const jobs = await scheduler.listJobs({ tabId: null });
      return {
        ok: true,
        jobs: jobs
          .filter(job => expected.has(String(job?.id || '')))
          .map(job => cloudSafeScheduledJob(job, { strictSecretMode: agent.strictSecretMode === true })),
      };
    }
    case 'cloud_respond':
      return await cloudRunController.respond(msg);
    case 'cloud_pause':
      return await cloudRunController.pause(msg);
    case 'cloud_resume':
      return await cloudRunController.resume(msg);
    case 'cloud_abort':
      return await cloudRunController.abort(msg);
    case 'cloud_bridge_start':
      return await cloudRunController.startBridge(msg.url);
    case 'cloud_bridge_stop':
      return await cloudRunController.stopBridge();
    case 'cloud_bridge_status':
      return await cloudRunController.bridgeStatus();
    case 'prepare_recording_host':
      return await prepareRecordingHost();
    case 'start_tab_recording': {
      const tabId = msg.tabId || sender.tab?.id;
      return await startTabRecording(tabId, msg.options || {});
    }
    case 'start_display_recording': {
      return await startDisplayRecording({
        ...(msg.options || {}),
        tabId: msg.tabId || sender.tab?.id || null,
      });
    }
    case 'stop_tab_recording':
      return await stopTabRecording({ expectedRecordingId: msg.expectedRecordingId || null });
    case 'recording_capture_ended':
      return await stopTabRecording({ reason: 'capture_ended' });
    case 'flash_tab_attention':
      return await flashTabAttention(msg);
    case 'get_recording_state':
      return {
        ok: true,
        state: await getRecordingStateFresh({
          beforeFinalizeRecording: loadProvidersForRecordingFinalize,
        }),
      };

    // --- User Memory ---
    case 'profile_sync_state':
      return { ok: true, ...(await profileSync.state()) };
    case 'profile_sync_auth_start':
      return { ok: true, ...(await profileSync.authStart(String(msg.email || '').trim())) };
    case 'profile_sync_auth_status':
      return { ok: true, ...(await profileSync.authStatus(msg.challengeId, msg.verifier)) };
    case 'profile_sync_unlock': {
      const previous = await chrome.storage.local.get(PROFILE_SYNC_KEYS.enabled);
      await chrome.storage.local.set({ [PROFILE_SYNC_KEYS.enabled]: true });
      let state;
      try { state = await profileSync.unlock(String(msg.password || ''), !!msg.create); await chrome.storage.local.set({ [PROFILE_SYNC_KEYS.everEnabled]: true }); }
      catch (error) { await chrome.storage.local.set({ [PROFILE_SYNC_KEYS.enabled]: previous[PROFILE_SYNC_KEYS.enabled] === true }); throw error; }
      await providerManager.load();
      return { ok: true, ...state };
    }
    case 'profile_sync_now': {
      const state = await profileSync.sync();
      await providerManager.load();
      return { ok: true, ...state };
    }
    case 'profile_sync_lock':
      profileSync.lock(); return { ok: true, ...(await profileSync.state()) };
    case 'profile_sync_change_password':
      return { ok: true, ...(await profileSync.changePassword(String(msg.oldPassword || ''), String(msg.newPassword || ''))) };
    case 'profile_sync_disable':
      await profileSync.disable(); return { ok: true };
    case 'profile_sync_reset':
      return { ok: true, ...(await profileSync.reset(String(msg.password || ''))) };

    case 'get_user_memory': {
      const store = await userMemoryStore.load();
      const settings = await chrome.storage.local.get({
        [USER_MEMORY_ENABLED_KEY]: true,
        [USER_MEMORY_AUTO_CAPTURE_KEY]: true,
        [USER_MEMORY_FORM_CAPTURE_KEY]: true,
        [USER_MEMORY_MAX_PROMPT_CHARS_KEY]: normalizeUserMemoryMaxPromptChars(),
      });
      return {
        ok: true,
        store,
        records: store.records,
        enabled: settings[USER_MEMORY_ENABLED_KEY] !== false,
        autoCaptureEnabled: settings[USER_MEMORY_AUTO_CAPTURE_KEY] === true,
        formCaptureEnabled: settings[USER_MEMORY_FORM_CAPTURE_KEY] === true,
        maxPromptChars: normalizeUserMemoryMaxPromptChars(settings[USER_MEMORY_MAX_PROMPT_CHARS_KEY]),
      };
    }

    case 'memcode_recall_status':
      return { ok: true, ...(await memcodeRecall.status()) };
    case 'memcode_recall_connect':
      return { ok: true, ...(await memcodeRecall.connect()) };
    case 'memcode_recall_disconnect':
      return { ok: true, ...(await memcodeRecall.disconnect()) };
    case 'memcode_recall_enable': {
      return { ok: true, ...(await memcodeRecall.setRecallEnabled(msg.enabled === true)) };
    }

    case 'add_user_memory': {
      const result = await withUserMemoryStoreLock(() => userMemoryStore.add(msg.text, {
        kind: msg.kind,
        scope: msg.scope,
        source: 'manual',
        confidence: 1,
      }));
      if (result.changed) await syncAgentUserMemoryFromStorage();
      return { ok: !!result.record, ...result };
    }

    case 'update_user_memory': {
      // Settings sends the user's edit: new text in it is theirs (a note
      // they wrote counts as given for a sign-in, user-memory.js
      // userAuthoredMemoryRecords).
      const result = await withUserMemoryStoreLock(() => userMemoryStore.update(String(msg.id || ''), {
        text: msg.text,
        kind: msg.kind,
        scope: msg.scope,
        confidence: msg.confidence,
        source: 'manual',
      }));
      if (result.changed) await syncAgentUserMemoryFromStorage();
      return { ok: result.changed, ...result };
    }

    case 'delete_user_memory': {
      const result = await withUserMemoryStoreLock(() => userMemoryStore.delete(String(msg.id || '')));
      if (result.changed) await syncAgentUserMemoryFromStorage();
      return { ok: result.changed, ...result };
    }

    case 'clear_user_memory': {
      const store = await withUserMemoryStoreLock(async () => {
        await clearUserMemoryExtractionQueue();
        return userMemoryStore.clear();
      });
      await syncAgentUserMemoryFromStorage();
      return { ok: true, store };
    }

    case 'export_user_memory': {
      const store = await userMemoryStore.load();
      return { ok: true, store, json: JSON.stringify(store, null, 2) };
    }

    case 'import_user_memory': {
      let payload = msg.store || msg.json || {};
      if (typeof payload === 'string') payload = JSON.parse(payload);
      const store = await withUserMemoryStoreLock(() => userMemoryStore.replace(payload));
      await syncAgentUserMemoryFromStorage();
      return { ok: true, store };
    }

    case 'enqueue_user_memory_extraction': {
      const result = await enqueueUserMemoryExtraction({
        userText: msg.userText,
        assistantText: msg.assistantText,
        mode: msg.mode,
        succeeded: msg.succeeded,
        sourceContext: msg.sourceContext,
        clarificationText: msg.clarificationText,
        conversationId: msg.conversationId,
      });
      return { ok: true, ...result };
    }

    // --- Teacher Mode ---
    case 'get_teacher_mode': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, reason: 'tab_required', session: { active: false } };
      const session = await teacherSessionStore.get(tabId);
      return { ok: true, session: publicTeacherSession(session) };
    }

    case 'start_teacher_mode': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, reason: 'tab_required' };
      if (agent.isRunning(tabId) || detachedRunStarts.has(tabId)) {
        return { ok: false, reason: 'agent_running' };
      }
      const tab = await chrome.tabs.get(tabId).catch(() => null);
      const result = await teacherRunInterlock.start(tabId, {
        name: msg.name,
        url: tab?.url,
        webbrainVersion: chrome.runtime.getManifest().version,
      });
      if (result.changed && !await notifyTeacherState(tabId, result.session)) {
        await withTeacherSessionStoreLock(() => teacherSessionStore.clear(tabId));
        return { ok: false, reason: 'capture_unavailable', session: { active: false } };
      }
      return { ok: result.changed, reason: result.reason, session: publicTeacherSession(result.session) };
    }

    case 'record_teacher_action': {
      const tabId = sender.tab?.id;
      if (!tabId || (sender.frameId != null && sender.frameId !== 0)) {
        return { ok: false, reason: 'tab_required' };
      }
      const result = await teacherRunInterlock.record(tabId, msg.teacherAction);
      return {
        ok: result.changed || ['duplicate', 'unsafe_target'].includes(result.reason),
        reason: result.reason,
        session: publicTeacherSession(result.session),
      };
    }

    case 'end_teacher_mode': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, reason: 'tab_required' };
      const response = await withTeacherSessionStoreLock(async () => {
        let session = await teacherSessionStore.get(tabId);
        if (!session) return { ok: false, reason: 'no_active_session', stopped: false };
        const flushed = await chrome.tabs.sendMessage(tabId, {
          target: 'content',
          action: 'flush_teacher_capture',
        }).catch(() => null);
        if (flushed?.teacherAction) {
          await teacherSessionStore.record(tabId, flushed.teacherAction);
          session = await teacherSessionStore.get(tabId);
        }
        let result;
        try {
          const compiled = compileWorkflowFromDemonstration(session);
          if (!compiled.workflow) {
            result = { ok: false, ...compiled };
          } else {
            const saved = await withSavedWorkflowStoreLock(() => savedWorkflowStore.put(compiled.workflow));
            result = {
              ok: saved.changed,
              workflow: saved.workflow,
              warnings: compiled.warnings,
              reason: saved.reason || '',
            };
          }
        } catch (error) {
          result = { ok: false, reason: 'save_failed', error: error?.message || String(error) };
        } finally {
          await teacherSessionStore.clear(tabId);
        }
        return { ...result, stopped: true };
      });
      if (response.stopped) await notifyTeacherState(tabId, null);
      return response;
    }

    // --- Saved Workflows ---
    case 'list_saved_workflows':
      return { ok: true, workflows: await savedWorkflowStore.list() };

    case 'get_saved_workflow': {
      const workflow = await savedWorkflowStore.get(String(msg.id || ''));
      return workflow ? { ok: true, workflow } : { ok: false, reason: 'not_found' };
    }

    case 'export_saved_workflow': {
      const workflow = await savedWorkflowStore.get(String(msg.id || ''));
      if (!workflow) return { ok: false, reason: 'not_found' };
      const portable = exportPortableWorkflowDefinition(workflow);
      return portable.workflow
        ? { ok: true, workflow: portable.workflow }
        : { ok: false, reason: portable.reason };
    }

    case 'import_saved_workflow': {
      const portable = importPortableWorkflowDefinition(msg.definition);
      if (!portable.workflow) return { ok: false, reason: portable.reason };
      const saved = await withSavedWorkflowStoreLock(() => savedWorkflowStore.put(portable.workflow));
      return { ok: saved.changed, workflow: saved.workflow, reason: saved.reason || '' };
    }

    case 'save_latest_workflow': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, reason: 'tab_required' };
      const conversationId = await agent.getConversationId(tabId);
      const draft = await agent.getLatestWorkflowDraft(tabId);
      const compiled = draft?.conversationId === conversationId
        ? finalizeSavedWorkflowDraft(draft, { name: msg.name })
        : await compileLatestSuccessfulWorkflow(workflowTrace, {
            conversationId,
            name: msg.name,
          });
      if (!compiled.workflow) return { ok: false, ...compiled };
      const saved = await withSavedWorkflowStoreLock(() => savedWorkflowStore.put(compiled.workflow));
      return { ok: saved.changed, workflow: saved.workflow, warnings: compiled.warnings, reason: saved.reason || '' };
    }

    case 'rename_saved_workflow': {
      const result = await withSavedWorkflowStoreLock(() => savedWorkflowStore.rename(
        String(msg.id || ''),
        msg.name,
      ));
      return { ok: result.changed, ...result };
    }

    case 'delete_saved_workflow': {
      const result = await withSavedWorkflowStoreLock(() => savedWorkflowStore.delete(String(msg.id || '')));
      return { ok: result.changed, ...result };
    }

    // --- Chat / Agent ---
    case 'ensure_conversation_id': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) throw new Error('No tab ID');
      return {
        ok: true,
        ...(await agent.getConversationState(tabId, msg.mode || 'ask')),
      };
    }

    case 'fork_standalone_conversation': {
      const sourceTabId = Number(msg.sourceTabId);
      const forkTabId = Number(msg.forkTabId || sender.tab?.id);
      if (!Number.isFinite(sourceTabId) || !Number.isFinite(forkTabId)) {
        throw new Error('No source or fork tab ID');
      }
      const fork = await agent.forkConversation(sourceTabId, forkTabId);
      if (!fork?.resumed) {
        const sourceChat = await tabChatHandoff.load(sourceTabId, { waitForHandoff: true });
        if (sourceChat?.found) await tabChatHandoff.save(forkTabId, sourceChat.html);
      }
      return { ok: true, ...fork };
    }

    case 'chat_start': {
      await standaloneRunProviderId(msg);
      const claim = msg.contextMenuClaim;
      if (!claim?.promptId || !claim?.claimantId) {
        return launchDetachedRun('chat', msg, sender);
      }
      const tabId = msg.tabId || sender.tab?.id;
      try {
        const reservation = await contextMenuStorage.reserve(
          tabId,
          claim.promptId,
          claim.claimantId,
          () => launchDetachedRun('chat', msg, sender),
        );
        if (reservation?.reserved) return reservation;
        return {
          ok: false,
          accepted: false,
          code: 'context-menu-reservation-rejected',
          reason: reservation?.reason || 'claim-lost',
          leaseExpiresAt: reservation?.leaseExpiresAt,
          retryAfterMs: reservation?.reason === 'run-active' ? 1_000 : undefined,
        };
      } catch (error) {
        if (/run is already active/i.test(String(error?.message || ''))) {
          return {
            ok: false,
            accepted: false,
            code: 'context-menu-reservation-rejected',
            reason: 'run-active',
            retryAfterMs: 1_000,
          };
        }
        throw error;
      }
    }

    case 'continue_start':
      await standaloneRunProviderId(msg);
      return launchDetachedRun('continue', msg, sender);

    case 'chat': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) throw new Error('No tab ID');
      if (msg.standaloneChat === true && msg.workflowId) {
        throw new Error('Saved workflows are unavailable in standalone Ask mode.');
      }
      const runProviderId = await standaloneRunProviderId(msg);
      assertRunCanStart(tabId, msg);
      const isWorkflowRun = !!msg.workflowId;
      const mode = isWorkflowRun ? 'act' : (msg.mode || 'ask');
      // "auto" turns report the mode they were routed to.
      let effectiveMode = mode;
      const runUi = await beginContinuationRunUiSnapshot(tabId, msg.requestId, {
        mode,
        kind: 'chat',
        foreground: msg.foreground === true,
        attachmentCount: isWorkflowRun
          ? 0
          : Array.isArray(msg.attachments) ? msg.attachments.length : 0,
      });
      const releaseRunKeepalive = acquireRunKeepalive();

      // /allow-api flag is per-conversation. The sidebar tracks it locally
      // but sends it on every chat call so the agent stays in sync after a
      // service worker restart.
      if (msg.apiMutationsAllowed) agent.setApiMutationsAllowed(tabId, true);

      // Show the on-page glow + Stop button while the run is in flight.
      // Best-effort: silently no-ops on tabs where the content script
      // isn't present (chrome://, chrome-extension://, etc.).
      sendIndicatorMessage(tabId, 'WB_SHOW_AGENT_INDICATORS');

      const updates = [];
      let userMemoryTurnContextTaken = false;
      let runCaptureState = null;
      let result = '';
      let runError = null;
      try {
        if (msg.foreground) await activateForegroundCompatibilityTab(tabId);

        // Capture belongs to the background run lifecycle so it survives the
        // side panel closing or reloading while the agent is still working.
        runCaptureState = await runCaptureController.start(msg.runCapture, tabId);
        if (runCaptureState?.micError) {
          sendAgentUpdate(tabId, runUi.requestId, 'run_capture_warning', {
            kind: runCaptureState.kind,
            message: runCaptureState.micError,
          });
        }

        // Clear any linked context-menu prompt only after capture preflight
        // succeeds, but before the agent run starts.
        if (msg.contextMenuClear?.tabId != null) {
          await contextMenuStorage.clear(msg.contextMenuClear.tabId, msg.contextMenuClear.promptId);
        }
        if (msg.restoreSelectionScope === true && !normalizeSelectionSourceGrounding(msg.sourceGrounding)) {
          await agent.restoreSelectionGroundingScope(tabId);
        }

        const askStreamingSettings = await chrome.storage.local.get('openaiAskStreamingEnabled').catch(() => ({}));
        const backboneSettings = await chrome.storage.local.get(BROWSER_DECISION_PREFERENCE_KEYS).catch(() => null);
        const runOptions = {
          ...browserDecisionRunOptions(backboneSettings),
          ...(isWorkflowRun ? { independentRun: true } : {}),
          ...(msg.recommendedAction ? { recommendedAction: msg.recommendedAction } : {}),
          ...(msg.foreground ? { foreground: true } : {}),
          ...(msg.standaloneChat === true ? { standaloneChat: true } : {}),
          ...(msg.standaloneChat === true && msg.standaloneWebTools === true ? { standaloneWebTools: true } : {}),
          ...(runProviderId ? { providerId: runProviderId } : {}),
          ...standaloneRagFilterOptions(msg),
          ...(normalizeSelectionSourceGrounding(msg.sourceGrounding)
            ? {
              sourceGrounding: normalizeSelectionSourceGrounding(msg.sourceGrounding),
              ...(normalizeSelectionAction(msg.selectionAction)
                ? { selectionAction: normalizeSelectionAction(msg.selectionAction) }
                : {}),
            }
            : {}),
          locale: msg.locale,
          intentFailureMessage: msg.intentFailureMessage,
          interactiveChat: true,
          askStreamingEnabled: askStreamingSettings.openaiAskStreamingEnabled !== false,
          detachedRequestId: runUi.requestId,
          ...(detachedRunStarts.get(tabId)?.guardChoiceMessage === msg ? { allowGuardChoice: true } : {}),
          isDetachedStartCancelled: () => isDetachedRunStartCancelled(tabId, msg),
          parallelReadCheckpoints: true,
          beforeConsequentialTool: () => flushRunUiSnapshot(tabId, runUi.requestId),
          afterConsequentialTool: async ({ name } = {}) => {
            runUiJournal.settleToolCall(tabId, runUi.requestId, name);
            return flushRunUiSnapshot(tabId, runUi.requestId);
          },
        };
        const publishUpdate = (type, data) => {
          if (type === 'run_mode' && ['ask', 'act', 'dev'].includes(data?.mode)) effectiveMode = data.mode;
          updates.push({ type, data });
          sendAgentUpdate(tabId, runUi.requestId, type, data);
        };
        if (isWorkflowRun) {
          const workflow = await savedWorkflowStore.get(String(msg.workflowId || ''));
          if (!workflow) throw new Error('Saved workflow not found.');
          let values = msg.workflowParameters;
          if (detachedRunStarts.get(tabId)?.overlay) {
            // Preflight is an earlier read. Check it again before any step
            // runs, even if a required input is used only in a later step.
            if (msg.workflowHandle) values = overlayReview.redeem(msg, sender, workflow);
            if (msg.workflowUpdatedAt !== workflow.updatedAt || !values
                || Object.keys(values).length !== workflow.parameters.length
                || workflow.parameters.some(({ id, required, sensitive }) => (sensitive && !msg.workflowHandle) || !Object.hasOwn(values, id)
                  || typeof values[id] !== 'string' || values[id].length > 10000
                  || (required && !values[id]))) {
              throw new Error('Check the saved workflow and its inputs, then run it again.');
            }
          }
          const replay = await agent.replaySavedWorkflow(
            tabId,
            workflow,
            values && typeof values === 'object' ? values : {},
            publishUpdate,
            runOptions,
          );
          result = replay.summary || '';
          if (Array.isArray(replay.healings) && replay.healings.length) {
            const healed = await withSavedWorkflowStoreLock(() => savedWorkflowStore.healTargets(
              workflow.id,
              { expectedUpdatedAt: workflow.updatedAt, healings: replay.healings },
            ));
            publishUpdate(healed.changed ? 'workflow_healed' : 'workflow_healing_not_saved', {
              workflowId: workflow.id,
              workflowName: workflow.name,
              count: healed.healedStepCount || 0,
              reason: healed.reason || '',
            });
          }
          if (replay.status === 'fallback') {
            publishUpdate('workflow_fallback', {
              workflowId: workflow.id,
              stepIndex: replay.stepIndex,
              reason: replay.reason,
            });
            result = await agent.processMessage(tabId, replay.prompt, publishUpdate, 'act', [], {
              ...runOptions,
              preserveRichTextToolbarAudit: true,
              savedWorkflowId: workflow.id,
            });
          }
        } else {
          result = await agent.processMessage(tabId, msg.text, publishUpdate, mode, msg.attachments, runOptions);
          // An automatically routed Ask turn may hand itself to Act or Dev; it
          // restarts here under the same request, so Stop still cancels it. A
          // correction that arrived after the hand-off was checked routes the
          // restart again. A third such restart runs read-only instead: it
          // applies the corrections and answers, never in a mode chosen
          // before the latest correction.
          let escalation = mode === 'auto' ? agent.takeModeEscalation(tabId) : null;
          for (let restarts = 0; escalation; restarts += 1) {
            const reroute = escalation.reroute === true;
            const readOnly = reroute && restarts >= 2;
            result = await agent.processMessage(tabId, msg.text, publishUpdate, reroute ? 'auto' : escalation.mode, msg.attachments, {
              ...runOptions,
              modeEscalation: { mode: escalation.mode, ...(escalation.plan ? { plan: escalation.plan } : {}), ...(reroute ? { reroute: true } : {}), ...(readOnly ? { readOnly: true } : {}) },
            });
            escalation = reroute && !readOnly ? agent.takeModeEscalation(tabId) : null;
          }
        }

        if (isWorkflowRun) {
          clearUserMemoryTurnContext(tabId);
          userMemoryTurnContextTaken = true;
        } else {
          const userMemoryPayload = takeUserMemoryTurnExtractionPayload(tabId, {
            userText: msg.text,
            assistantText: result,
            mode: effectiveMode,
            succeeded: runUpdatesSucceeded(updates),
          });
          userMemoryPayload.conversationId = await agent.getConversationId(tabId);
          userMemoryTurnContextTaken = true;
          enqueueUserMemoryExtractionAfterTurn(userMemoryPayload);
        }
        return {
          content: result,
          updates,
          requestId: runUi.requestId,
          ...(await agent.getConversationState(tabId)),
        };
      } catch (error) {
        runError = error;
        throw error;
      } finally {
        if (runCaptureState) {
          try {
            const captureResult = await runCaptureController.finish(runCaptureState, tabId);
            sendAgentUpdate(tabId, runUi.requestId, 'run_capture_complete', captureResult);
          } catch (error) {
            console.warn('[WebBrain] trailing run capture failed to finish:', error);
            sendAgentUpdate(tabId, runUi.requestId, 'run_capture_error', {
              kind: runCaptureState.kind,
              message: error?.message || String(error),
            });
          }
        }
        if (!userMemoryTurnContextTaken) clearUserMemoryTurnContext(tabId);
        if (runError && String(runError.message || '').startsWith(RUN_CAPTURE_START_ERROR_PREFIX)) {
          clearRunUiSnapshot(tabId);
        } else {
          const snapshot = finishRunUiSnapshot(
            tabId,
            runUi.requestId,
            terminalRunUiStatus(result, updates, runError),
            result || (runError ? `Error: ${runError.message}` : ''),
            effectiveMode === 'ask' ? askCompletionSucceededForBadge(result, updates, runError) : false,
          );
          await sendAgentRunComplete(tabId, snapshot);
        }
        sendIndicatorMessage(tabId, 'WB_HIDE_AGENT_INDICATORS');
        releaseRunKeepalive();
      }
    }

    case 'chat_stream': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) throw new Error('No tab ID');
      const runProviderId = await standaloneRunProviderId(msg);
      assertNoActiveTabRun(tabId);
      // The streaming entry point is not routed; "auto" starts read-only.
      const mode = msg.mode && msg.mode !== 'auto' ? msg.mode : 'ask';
      const runUi = beginRunUiSnapshot(tabId, msg.requestId, {
        mode,
        kind: 'chat',
        foreground: msg.foreground === true,
      });
      const releaseRunKeepalive = acquireRunKeepalive();

      if (msg.apiMutationsAllowed) agent.setApiMutationsAllowed(tabId, true);

      sendIndicatorMessage(tabId, 'WB_SHOW_AGENT_INDICATORS');
      let userMemoryTurnContextTaken = false;
      const updates = [];
      let result = '';
      let runError = null;
      try {
        if (msg.foreground) await activateForegroundCompatibilityTab(tabId);

        const backboneSettings = await chrome.storage.local.get(BROWSER_DECISION_PREFERENCE_KEYS).catch(() => null);
        const runOptions = {
          ...browserDecisionRunOptions(backboneSettings),
          ...(msg.recommendedAction ? { recommendedAction: msg.recommendedAction } : {}),
          ...(msg.foreground ? { foreground: true } : {}),
          ...(msg.standaloneChat === true ? { standaloneChat: true } : {}),
          ...(msg.standaloneChat === true && msg.standaloneWebTools === true ? { standaloneWebTools: true } : {}),
          ...(runProviderId ? { providerId: runProviderId } : {}),
          ...standaloneRagFilterOptions(msg),
          ...(normalizeSelectionSourceGrounding(msg.sourceGrounding)
            ? {
              sourceGrounding: normalizeSelectionSourceGrounding(msg.sourceGrounding),
              ...(normalizeSelectionAction(msg.selectionAction)
                ? { selectionAction: normalizeSelectionAction(msg.selectionAction) }
                : {}),
            }
            : {}),
          locale: msg.locale,
          intentFailureMessage: msg.intentFailureMessage,
        };
        result = await agent.processMessageStream(tabId, msg.text, (type, data) => {
          updates.push({ type, data });
          sendAgentUpdate(tabId, runUi.requestId, type, data);
        }, mode, runOptions);

        const userMemoryPayload = takeUserMemoryTurnExtractionPayload(tabId, {
          userText: msg.text,
          assistantText: result,
          mode,
          succeeded: runUpdatesSucceeded(updates),
        });
        userMemoryPayload.conversationId = await agent.getConversationId(tabId);
        userMemoryTurnContextTaken = true;
        enqueueUserMemoryExtractionAfterTurn(userMemoryPayload);
        return {
          content: result,
          requestId: runUi.requestId,
          ...(await agent.getConversationState(tabId)),
        };
      } catch (error) {
        runError = error;
        throw error;
      } finally {
        if (!userMemoryTurnContextTaken) clearUserMemoryTurnContext(tabId);
        const snapshot = finishRunUiSnapshot(
          tabId,
          runUi.requestId,
          terminalRunUiStatus(result, updates, runError),
          result || (runError ? `Error: ${runError.message}` : ''),
          mode === 'ask' ? askCompletionSucceededForBadge(result, updates, runError) : false,
        );
        await sendAgentRunComplete(tabId, snapshot);
        sendIndicatorMessage(tabId, 'WB_HIDE_AGENT_INDICATORS');
        releaseRunKeepalive();
      }
    }

    case 'continue': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) throw new Error('No tab ID');
      const runProviderId = await standaloneRunProviderId(msg);
      assertRunCanStart(tabId, msg);
      const mode = msg.mode || 'ask';
      // An automatic continuation reports the mode it was routed to.
      let effectiveMode = mode;
      const runUi = await beginContinuationRunUiSnapshot(tabId, msg.requestId, {
        mode,
        kind: 'continue',
        foreground: msg.foreground === true,
      });
      const releaseRunKeepalive = acquireRunKeepalive();

      sendIndicatorMessage(tabId, 'WB_SHOW_AGENT_INDICATORS');
      let userMemoryTurnContextTaken = false;
      const updates = [];
      let result = '';
      let runError = null;
      try {
        if (msg.foreground) await activateForegroundCompatibilityTab(tabId);

        const publishUpdate = (type, data) => {
          if (type === 'run_mode' && ['ask', 'act', 'dev'].includes(data?.mode)) effectiveMode = data.mode;
          updates.push({ type, data });
          sendAgentUpdate(tabId, runUi.requestId, type, data);
        };
        const backboneSettings = await chrome.storage.local.get(BROWSER_DECISION_PREFERENCE_KEYS).catch(() => null);
        const runOptions = {
          ...browserDecisionRunOptions(backboneSettings),
          ...(msg.foreground ? { foreground: true } : {}),
          ...(runProviderId ? { providerId: runProviderId } : {}),
          ...standaloneRagFilterOptions(msg),
          // Continue keeps the standalone boundary (and the new tab full-page chat's web tools);
          // without these a continued standalone run would become a page-aware side panel run.
          ...(msg.standaloneChat === true ? { standaloneChat: true } : {}),
          ...(msg.standaloneChat === true && msg.standaloneWebTools === true ? { standaloneWebTools: true } : {}),
          detachedRequestId: runUi.requestId,
          ...(detachedRunStarts.get(tabId)?.guardChoiceMessage === msg ? { allowGuardChoice: true } : {}),
          isDetachedStartCancelled: () => isDetachedRunStartCancelled(tabId, msg),
          parallelReadCheckpoints: true,
          beforeConsequentialTool: () => flushRunUiSnapshot(tabId, runUi.requestId),
          afterConsequentialTool: async ({ name } = {}) => {
            runUiJournal.settleToolCall(tabId, runUi.requestId, name);
            return flushRunUiSnapshot(tabId, runUi.requestId);
          },
        };
        result = await agent.continueProcessing(tabId, publishUpdate, mode, runOptions);
        // A continuation WebBrain routed to Ask may hand itself to Act or
        // Dev; like a new automatic turn ('chat'), it restarts here under
        // the same request, so Stop still cancels it.
        let escalation = mode === 'auto' ? agent.takeModeEscalation(tabId) : null;
        for (let restarts = 0; escalation; restarts += 1) {
          const reroute = escalation.reroute === true;
          const readOnly = reroute && restarts >= 2;
          result = await agent.continueProcessing(tabId, publishUpdate, reroute ? 'auto' : escalation.mode, {
            ...runOptions,
            modeEscalation: { mode: escalation.mode, ...(escalation.plan ? { plan: escalation.plan } : {}), ...(reroute ? { reroute: true } : {}), ...(readOnly ? { readOnly: true } : {}) },
          });
          escalation = reroute && !readOnly ? agent.takeModeEscalation(tabId) : null;
        }

        const userMemoryPayload = takeUserMemoryTurnExtractionPayload(tabId, {
          userText: 'Please continue from where you left off.',
          assistantText: result,
          mode: effectiveMode,
          succeeded: runUpdatesSucceeded(updates),
        });
        userMemoryPayload.conversationId = await agent.getConversationId(tabId);
        userMemoryTurnContextTaken = true;
        enqueueUserMemoryExtractionAfterTurn(userMemoryPayload);
        return {
          content: result,
          requestId: runUi.requestId,
          ...(await agent.getConversationState(tabId)),
        };
      } catch (error) {
        runError = error;
        throw error;
      } finally {
        if (!userMemoryTurnContextTaken) clearUserMemoryTurnContext(tabId);
        const snapshot = finishRunUiSnapshot(
          tabId,
          runUi.requestId,
          terminalRunUiStatus(result, updates, runError),
          result || (runError ? `Error: ${runError.message}` : ''),
          effectiveMode === 'ask' ? askCompletionSucceededForBadge(result, updates, runError) : false,
        );
        await sendAgentRunComplete(tabId, snapshot);
        sendIndicatorMessage(tabId, 'WB_HIDE_AGENT_INDICATORS');
        releaseRunKeepalive();
      }
    }

    case 'clear_conversation': {
      const tabId = msg.tabId || sender.tab?.id;
      if (recoveringHistoryTabs.has(tabId)) throw new Error('Conversation recovery is in progress.');
      let clearedContextMenuPromptId = null;
      if (tabId) {
        const conversationId = await agent.getConversationId(tabId);
        await stopActiveRunBeforeConversationClear(tabId);
        const commitSchedulerClear = async () => {
          await scheduler.cancelForConversation(tabId, conversationId);
        };
        const tabChatClearResult = msg.clearContextMenuPrompt === true
          ? await contextMenuStorage.clearAlongside(
            tabId,
            additionalKeys => tabChatHandoff.clear(tabId, {
              additionalKeys,
              commitAfterRemove: commitSchedulerClear,
            }),
          )
          : await tabChatHandoff.clear(tabId, { commitAfterRemove: commitSchedulerClear });
        if (!tabChatClearResult?.ok || tabChatClearResult.skipped) {
          throw new Error('Could not durably clear the tab transcript.');
        }
        clearedContextMenuPromptId = tabChatClearResult.clearedContextMenuPromptId || null;
        await agent.clearConversation(tabId);
        if (typeof overlayStateByTab !== 'undefined') {
          activeOverlayTabs.delete(tabId);
          overlayStateByTab.delete(tabId);
          chrome.tabs.sendMessage(tabId, { type: 'WB_OVERLAY_CLEARED' }, { frameId: 0 }).catch(() => {});
        }
        clearRunUiSnapshot(tabId);
        chrome.runtime.sendMessage({
          target: 'sidepanel',
          action: 'tab_chat_cleared',
          tabId,
          handoffOwnerId: tabChatClearResult.handoffOwnerId,
          handoffGeneration: tabChatClearResult.handoffGeneration,
          clearedContextMenuPromptId,
        }).catch(() => {});
      }
      return { ok: true, clearedContextMenuPromptId };
    }

    case 'recover_chat_history': {
      const tabId = Number(msg.tabId || sender.tab?.id);
      if (!Number.isSafeInteger(tabId) || tabId <= 0) throw new Error('No tab ID');
      assertNoActiveTabRun(tabId);
      recoveringHistoryTabs.add(tabId);
      try {
        const record = await getChatHistoryRecord(msg.recordId);
        const tab = await chrome.tabs.get(tabId);
        if (!record || !record.url || record.url !== tab.url) throw new Error('This history belongs to a different URL.');
        if (record.updatedAt !== msg.recordUpdatedAt) throw new Error('This history changed before recovery. Try again.');
        const conversationId = await agent.getConversationId(tabId);
        const state = await tabChatHandoff.replace(tabId, msg.html, {
          ownerId: msg.handoffOwnerId,
          handoffGeneration: msg.handoffGeneration,
          commit: storageEntries => agent.recoverChatHistory(tabId, record, { storageEntries }),
        });
        // A failed recovery must retain the old conversation's scheduled work.
        // Recovery is already committed here, so scheduler cleanup cannot turn
        // it into a failure response with a mismatched transcript.
        await scheduler.cancelForConversation(tabId, conversationId).catch(error => {
          console.warn('[WebBrain] Could not cancel recovered conversation schedules:', error);
        });
        if (typeof overlayStateByTab !== 'undefined') {
          activeOverlayTabs.delete(tabId);
          overlayStateByTab.delete(tabId);
          chrome.tabs.sendMessage(tabId, { type: 'WB_OVERLAY_CLEARED' }, { frameId: 0 }).catch(() => {});
        }
        clearRunUiSnapshot(tabId);
        return { ok: true, ...state, record };
      } finally {
        recoveringHistoryTabs.delete(tabId);
      }
    }

    case 'restore_selection_scope': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      if (detachedRunStarts.has(tabId) || agent.activeRunState(tabId)?.running) {
        return { ok: false, error: 'Wait for the current response to finish before restoring the full conversation.' };
      }
      const restored = await agent.restoreSelectionGroundingScope(tabId);
      return { ok: true, restored, ...(await agent.getConversationState(tabId)) };
    }

    case 'disable_dev_diagnostics': {
      if (msg.all === true) {
        return { ok: true, disabled: await agent.disableAllDevDiagnostics() };
      }
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      return { ok: true, disabled: await agent.disableDevDiagnostics(tabId) };
    }

    case 'compact_conversation': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      return { ok: true, ...(await agent.compactConversation(tabId)) };
    }

    case 'abort': {
      const tabId = msg.tabId || sender.tab?.id;
      if (tabId) {
        const sourceTabId = agent.researchEscalationSourceTab(tabId);
        // Queue the hold before the run can unwind, so no claim slips past it.
        // A conversation clear also stops the run but has its own prompt rules.
        const promptHold = msg.conversationClear === true
          ? null
          : holdContextMenuPromptsAfterStop(tabId, sourceTabId);
        cancelDetachedRunStart(tabId);
        if (sourceTabId) cancelDetachedRunStart(sourceTabId);
        agent.abort(sourceTabId || tabId);
        await promptHold;
      }
      return { ok: true };
    }

    case 'agent_run_state': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      const starting = detachedRunStarts.get(tabId) || null;
      const requestedRequestId = String(msg.requestId || '');
      const failure = detachedRunFailures.get(tabId) || null;
      const detachedError = requestedRequestId && failure?.requestId === requestedRequestId
        ? { requestId: failure.requestId, message: failure.message }
        : null;
      const runUiSnapshot = await getRunUiSnapshot(tabId);
      const requestedRunUi = runUiSnapshotForRequest(runUiSnapshot, requestedRequestId);
      const durabilityRequestId = requestedRequestId || String(requestedRunUi?.requestId || '');
      const submittedTurnDurable = requestedRunUi?.kind === 'continue'
        || (durabilityRequestId
          ? await agent.hasDurableSubmittedTurn(tabId, durabilityRequestId)
          : false);
      const conversationState = await agent.getConversationState(tabId);
      const activeState = agent.activeRunState(tabId);
      const pendingFailureRecovery = agent._pendingFailureRecoveryForUi?.(tabId) || null;
      const pendingClarification = activeState.pendingCurrentClarification;
      const currentRunUi = runUiJournal.get(tabId);
      if (activeState.guardChoiceId && (!isGuardChoicePanel(sender) || !activeState.running
          || !starting?.guardChoiceMessage || starting.cancelled || detachedRunStarts.get(tabId) !== starting
          || currentRunUi !== runUiSnapshot || requestedRunUi?.requestId !== starting.requestId
          || requestedRunUi.status !== 'running')) {
        activeState.guardChoiceId = '';
      }
      if (pendingClarification && (!activeState.running || currentRunUi !== runUiSnapshot
          || !requestedRunUi || pendingClarification.requestId !== requestedRunUi.requestId
          || pendingClarification.runId !== activeState.runId
          || (requestedRunUi.runId && pendingClarification.runId !== requestedRunUi.runId)
          || ['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required'].includes(requestedRunUi.status))) {
        activeState.pendingCurrentClarification = null;
      }
      const runUiDurable = !runUiSnapshot
        || runUiPersistenceFailures.get(tabId) !== String(runUiSnapshot.requestId || '');
      // Accepted corrections no live run owns (a restart interrupted their run).
      const unappliedSteeringCount = activeState.running || starting
        ? 0 : Number(await agent.unappliedSteeringCount?.(tabId)) || 0;
      const overlayState = typeof overlayStateByTab !== 'undefined' ? overlayStateByTab.get(tabId) : null;
      // Startup and tab-switch probes also read agent_run_state. Only the
      // panel restoring this tab is about to apply a one-shot handoff.
      const takeHandoff = msg.restoreOverlayHandoff === true
        && sender?.url?.split(/[?#]/)[0] === chrome.runtime.getURL('src/ui/sidepanel.html');
      const focusComposer = takeHandoff && overlayState?.focusComposerOnSidePanel === true;
      if (focusComposer) overlayState.focusComposerOnSidePanel = false;
      const startDictation = takeHandoff && overlayState?.startDictationOnSidePanel === true;
      if (startDictation) overlayState.startDictationOnSidePanel = false;
      const overlayHandoff = takeHandoff && overlayState?.pendingSidepanelHandoff || null;
      if (overlayHandoff) overlayState.pendingSidepanelHandoff = null;
      return {
        ok: true,
        ...conversationState,
        ...activeState,
        pendingFailureRecovery,
        starting: !!starting,
        startingRequestId: starting?.requestId || null,
        submittedTurnDurable,
        runUiDurable: runUiDurable,
        persistenceDegraded: activeState.persistenceDegraded === true || !runUiDurable,
        persistenceDegradedReason: activeState.persistenceDegradedReason || (!runUiDurable ? 'run_ui' : null),
        detachedError,
        runUi: requestedRunUi,
        focusComposer,
        startDictation,
        overlayHandoff,
        overlayTurns: Array.isArray(overlayState?.turns)
          ? overlayState.turns.map(t => ({
            requestId: t.requestId,
            question: t.question,
            answer: t.answer,
            createdAt: t.createdAt,
          }))
          : [],
        unappliedSteeringCount,
      };
    }

    case 'agent_run_ack': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      return { ok: !!runUiJournal.acknowledge(tabId, String(msg.requestId || ''), msg.seq) };
    }

    case 'get_scratchpad': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      return { ok: true, ...(await agent.getScratchpad(tabId)) };
    }

    case 'export_traces': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      return { ok: true, ...(await agent.exportTraces(tabId, { full: msg.full === true })) };
    }

    case 'export_config': {
      const stored = await chrome.storage.local.get(CONFIG_STORAGE_KEYS);
      const config = createConfigExport(stored, {
        locale: msg.locale,
        webbrainVersion: chrome.runtime.getManifest().version,
      });
      return {
        ok: true,
        json: JSON.stringify(config, null, 2),
        settingCount: CONFIG_STORAGE_KEYS.length,
      };
    }

    // The cloud launcher calls import_config_patch directly from a privileged
    // extension page. It must not be exposed through the offscreen WebSocket
    // bridge, whose allowlist is limited to managed run operations.
    //
    // import_config is the user's /import. Like the launcher's patch it merges:
    // only the settings in the file change and providers merge by id, so a file
    // that carries one model cannot wipe the rest. msg.replace (/import
    // --replace) restores a full snapshot instead: settings missing from the
    // file return to their defaults and providers missing from it are dropped.
    case 'import_config':
    case 'import_config_patch': {
      const provisioning = msg.action === 'import_config_patch';
      const merge = provisioning || msg.replace !== true;
      const imported = merge
        ? parseConfigPatchImport(msg.json)
        : parseConfigImport(msg.json);
      const settings = merge
        ? mergeConfigPatchSettings(
          await chrome.storage.local.get(['providers']),
          imported.settings,
        )
        : imported.settings;
      // Managed credentials belong to the browser, never to an imported
      // provider. A replacement must keep the official account transport.
      if (!merge && agent.visualTrainingManaged === true && settings.providers) {
        const stored = await chrome.storage.local.get(['webbrainCloudManaged', 'providers']);
        if (stored.webbrainCloudManaged === true) {
          const cloud = stored.providers?.webbrain_cloud;
          if (cloud?.baseUrl === 'https://webbrain.cloud/v1' && cloud.apiKey) {
            settings.providers = { ...settings.providers, webbrain_cloud: cloud };
          }
        }
      }
      // Exports carry Record traces only. A restored export brings full request
      // details along with it, as the Settings switch does. A provisioning
      // patch can turn both off, but never turns full request details on.
      const traceTiers = Object.hasOwn(settings, 'tracingEnabled')
        && (!provisioning || settings.tracingEnabled !== true)
        ? { losslessTrace: settings.tracingEnabled === true }
        : {};
      await chrome.storage.local.set({ ...settings, ...traceTiers });
      await providerManager.load();
      await Promise.all([
        loadMaxSteps(),
        loadClarifyTimeout(),
        loadAutoScreenshot(),
        loadSiteAdapters(),
        loadResearchEscalation(),
        loadScreenshotRedaction(),
        loadStrictSecretMode(),
        loadImageGenConfig(),
        loadBrowserBatchEnabled(),
        loadWebMCPEnabled(),
        loadProfile(),
        syncAgentUserMemoryFromStorage(),
        loadCustomSkills(),
        loadCaptchaSolver(),
        loadPlanBeforeAct(),
        loadPlanReviewSettings(),
        loadApiMutationObserverSetting(),
        agent._ensureGateSetting({ force: true }),
      ]);
      agent._refreshSystemPrompts();
      return {
        ok: true,
        mode: merge ? 'merge' : 'replace',
        settingCount: Object.keys(settings).length,
        ignoredKeys: imported.ignoredKeys,
      };
    }

    case 'get_progress': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      return { ok: true, ...(await agent.getProgress(tabId, msg.args || {})) };
    }

    case 'write_scratchpad': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      const result = await agent.writeScratchpad(tabId, msg.text, { replace: !!msg.replace });
      return { ok: !!result?.success, ...result };
    }

    case 'clear_scratchpad': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      await agent.getScratchpad(tabId);
      const result = agent.clearScratchpad(tabId);
      return { ok: !!result?.success, ...result };
    }

    case 'consume_context_menu_prompt': {
      const tabId = msg.tabId || sender.tab?.id;
      return await contextMenuStorage.consume(tabId);
    }

    case 'claim_context_menu_prompt': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, claimed: false, error: 'No tab ID' };
      return await contextMenuStorage.claim(
        tabId,
        msg.promptId,
        msg.claimantId,
        () => agent.activeRunState(tabId)?.running || detachedRunStarts.has(tabId),
      );
    }

    case 'release_context_menu_prompt_claim': {
      const tabId = msg.tabId || sender.tab?.id;
      const result = await contextMenuStorage.release(
        tabId,
        msg.promptId,
        msg.claimantId,
      );
      if (result?.released && result.prompt?.text) {
        notifySidePanelOfContextMenuPrompt(result.prompt);
      }
      return result;
    }

    case 'clear_context_menu_prompt': {
      const tabId = msg.tabId || sender.tab?.id;
      return await contextMenuStorage.clear(tabId, msg.promptId);
    }

    // The panel holds a prompt it queued during a stopped run, or releases a
    // held prompt the user chose to run. Both name the exact prompt.
    case 'hold_context_menu_prompt':
    case 'resume_context_menu_prompt': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId || !msg.promptId) return { ok: false, error: 'Tab and prompt IDs are required.' };
      return msg.action === 'hold_context_menu_prompt'
        ? await contextMenuStorage.hold(tabId, msg.promptId)
        : await contextMenuStorage.resume(tabId, msg.promptId);
    }

    case 'persist_tab_chat':
      return await tabChatHandoff.save(msg.tabId || sender.tab?.id, msg.html, {
        ownerId: msg.handoffOwnerId,
        handoffGeneration: msg.handoffGeneration,
      });

    case 'load_tab_chat':
      return await tabChatHandoff.load(msg.tabId || sender.tab?.id, {
        waitForHandoff: msg.waitForHandoff === true,
        claimantId: msg.handoffOwnerId,
      });

    case 'clear_tab_chat': {
      const tabId = msg.tabId || sender.tab?.id;
      const result = await tabChatHandoff.clear(tabId, {
        ownerId: msg.handoffOwnerId,
        handoffGeneration: msg.handoffGeneration,
      });
      if (result?.ok && !result.skipped) {
        chrome.runtime.sendMessage({
          target: 'sidepanel',
          action: 'tab_chat_cleared',
          tabId,
          handoffOwnerId: result.handoffOwnerId,
          handoffGeneration: result.handoffGeneration,
        }).catch(() => {});
      }
      return result;
    }

    case 'list_scheduled_jobs': {
      const tabId = msg.tabId || sender.tab?.id || null;
      return { ok: true, jobs: await scheduler.listJobs({ tabId: msg.all ? null : tabId }) };
    }

    case 'create_scheduled_job': {
      const tabId = msg.tabId || sender.tab?.id || null;
      let tab = null;
      if (tabId != null) {
        try { tab = await chrome.tabs.get(tabId); } catch {}
      }
      return await scheduler.createTaskJob({
        tabId,
        conversationId: tabId != null ? await agent.getConversationId(tabId) : null,
        args: msg.job || msg.args || {},
        source: 'user',
        currentUrl: tab?.url || '',
        currentTitle: tab?.title || '',
      });
    }

    case 'create_watch_job': {
      const tabId = msg.tabId || sender.tab?.id || null;
      let tab = null;
      if (tabId != null) {
        try { tab = await chrome.tabs.get(tabId); } catch {}
      }
      return await scheduler.createWatchJob({
        args: msg.watch || msg.args || {},
        currentUrl: tab?.url || '',
        currentTitle: tab?.title || '',
      });
    }

    case 'cancel_scheduled_job':
      return await scheduler.cancelJob(msg.jobId, 'cancelled by user');

    case 'pause_scheduled_job':
      return await scheduler.pauseJob(msg.jobId);

    case 'resume_scheduled_job':
      return await scheduler.resumeJob(msg.jobId);

    case 'delete_scheduled_job':
      return await scheduler.deleteJob(msg.jobId);

    case 'run_scheduled_job_now':
      return await scheduler.runNow(msg.jobId);

    case 'clarify_input_activity': {
      // Keep a waited clarify open while the user is composing the custom
      // "Something else" answer. The agent owns the authoritative timer.
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      const clarifyId = String(msg.clarifyId || '');
      if (!clarifyId) return { ok: false, error: 'clarifyId required' };
      const update = agent.noteClarifyInputActivity(tabId, clarifyId);
      return { ok: !!update, matched: !!update, ...update };
    }

    case 'clarify_response': {
      // Side panel posts the user's answer to a pending clarify() tool
      // call. The agent's executeTool() handler is awaiting this exact
      // (tabId, clarifyId) pair and resumes the run when we resolve it.
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      const clarifyId = String(msg.clarifyId || '');
      const answer = String(msg.answer || '').trim();
      if (!clarifyId) return { ok: false, error: 'clarifyId required' };
      if (!answer) return { ok: false, error: 'answer required' };
      const source = String(msg.source || 'user');
      const matched = agent.submitClarifyResponse(tabId, clarifyId, answer, source);
      if (matched) clearPlanReviewAttention(tabId, null, clarifyId);
      // Waited-timeout and Instant auto-selects are not user-authored preferences.
      const isAutoClarify = source === 'timeout' || source === 'auto';
      if (matched && !isAutoClarify && msg.memorySource === 'clarification_response') {
        recordClarificationMemoryCandidate(tabId, msg.question, answer);
      } else if (matched && !isAutoClarify && msg.memorySource === 'form_confirmation') {
        recordFormCompletionMemoryCandidate(tabId, answer);
      }
      return { ok: matched, matched };
    }

    case 'plan_response': {
      const tabId = msg.tabId || sender.tab?.id;
      if (!tabId) return { ok: false, error: 'No tab ID' };
      const planId = String(msg.planId || '');
      const decision = String(msg.decision || 'reject');
      const editedText = String(msg.editedText || '');
      const markdownMode = msg.markdownMode === 'verbose' ? 'verbose' : 'compact';
      if (!planId) return { ok: false, error: 'planId required' };
      const requestId = String(msg.requestId || '');
      const snapshot = await getRunUiSnapshot(tabId);
      if (requestId && (snapshot?.requestId !== requestId || runUiJournal.get(tabId) !== snapshot)) {
        return { ok: false, matched: false };
      }
      const matched = agent.submitPlanResponse(tabId, planId, decision, editedText, markdownMode);
      if (!matched && decision === 'reject' && requestId
          && snapshot?.status === 'running'
          && snapshot.lastPlanResolution?.planId === planId
          && snapshot.lastPlanResolution.decision === 'approve') {
        const activeState = agent.activeRunState(tabId);
        if (activeState.running && (!snapshot.runId || snapshot.runId === activeState.runId)) {
          // Cancel can cross the timeout while its response is in transit.
          // Stop only the request that owned this approved plan.
          const sourceTabId = agent.researchEscalationSourceTab(tabId);
          const promptHold = holdContextMenuPromptsAfterStop(tabId, sourceTabId);
          cancelDetachedRunStart(tabId);
          if (sourceTabId) cancelDetachedRunStart(sourceTabId);
          agent.abort(sourceTabId || tabId);
          // Persist the accepted rejection before yielding so a lost reply
          // can be recovered without confusing it with timeout approval.
          sendAgentUpdate(tabId, requestId, 'plan_resolved', { planId, decision });
          await promptHold;
          return { ok: true, matched: true };
        }
      }
      if (matched && snapshot?.requestId) {
        sendAgentUpdate(tabId, snapshot.requestId, 'plan_resolved', { planId, decision });
      }
      return { ok: matched, matched };
    }

    case 'get_debug_log': {
      return { log: agent.getDebugLog() };
    }

    case 'clear_debug_log': {
      agent.clearDebugLog();
      return { ok: true };
    }

    // --- Provider Management ---
    case 'set_help_improve_preference': {
      if (typeof msg.enabled !== 'boolean') throw new Error('enabled must be a boolean');
      const stored = await chrome.storage.local.get('helpImproveWebBrain');
      const previousEnabled = stored.helpImproveWebBrain === true;
      await chrome.storage.local.set({ helpImproveWebBrain: msg.enabled });
      try {
        await providerManager.load();
      } catch (error) {
        if (previousEnabled !== msg.enabled) {
          await chrome.storage.local.set({ helpImproveWebBrain: previousEnabled }).catch(() => {});
        }
        throw error;
      }
      return { ok: true, enabled: msg.enabled };
    }

    case 'get_providers': {
      const providers = providerManager.getAll({ includeSidepanelOnly: msg.includeSidepanelOnly === true });
      return { providers, active: providerManager.activeProviderId };
    }

    case 'get_standalone_webgpu_status': {
      const config = providerManager.getAll().webgpu;
      const download = await providerManager.getWebgpuDownloadStatus().catch(() => null);
      return {
        ok: true,
        // Compass Tiny v2.1 is usable without Apocalypse Mode; the control
        // stays enabled and only tracks download readiness.
        enabled: true,
        ready: isShippedWebgpuPreset(config?.model) && download?.ready === true,
        status: download?.status || 'not-downloaded',
      };
    }

    case 'get_active_prompt_tier': {
      const provider = providerManager.getActive();
      return {
        ok: true,
        providerId: providerManager.activeProviderId,
        tier: provider?.promptTier || 'full',
        name: provider?.name || provider?.config?.model || providerManager.activeProviderId,
      };
    }

    case 'set_active_provider': {
      await providerManager.setActive(msg.providerId);
      return { ok: true };
    }

    case 'update_provider': {
      await providerManager.updateProvider(msg.providerId, msg.config, {
        markConfigured: msg.markConfigured !== false,
      });
      return { ok: true, activeProviderId: providerManager.activeProviderId };
    }

    case 'duplicate_provider':
      return await providerManager.duplicateProvider(msg.providerId);

    case 'remove_duplicate_provider':
      return await providerManager.removeDuplicateProvider(msg.providerId);

    case 'ollama_launch_handoff': {
      const handoff = normalizeOllamaLaunchHandoff(msg.handoff || {});
      await providerManager.updateProvider(handoff.providerId, handoff.config);
      await providerManager.setActive(handoff.providerId);
      return {
        ok: true,
        providerId: handoff.providerId,
        model: handoff.model,
        baseUrl: handoff.baseUrl,
        contextWindow: handoff.contextWindow,
      };
    }

    case 'test_provider': {
      return await providerManager.testProvider(msg.providerId);
    }

    case 'get_webgpu_download_status':
      return await providerManager.getWebgpuDownloadStatus(msg);
    case 'start_webgpu_download':
      return await providerManager.startWebgpuDownload(msg);
    case 'pause_webgpu_download':
      return await providerManager.pauseWebgpuDownload();
    case 'stop_webgpu_download':
      return await providerManager.stopWebgpuDownload(msg);

    case 'test_vision_provider': {
      return await providerManager.testVisionProvider();
    }
    case 'enable_webgpu_vision': {
      // Consent is recorded from the Vision section of Settings and from the
      // onboarding wizard's Download click (the click is the consent, as in
      // Settings).
      const senderPage = String(sender?.url || '').split(/[?#]/)[0];
      const allowedPages = ['src/ui/settings.html', 'src/ui/sidepanel.html'].map(page => chrome.runtime.getURL(page));
      if (!allowedPages.includes(senderPage)) {
        return { ok: false, code: 'vision_consent_required', error: 'Local vision can only be enabled from Settings → Vision or the onboarding wizard.' };
      }
      return await startExplicitVisionModelDownload();
    }
    case 'get_webgpu_vision_choice': {
      return {
        ok: true,
        ...await providerManager.getWebgpuVisionChoice(),
        readiness: await providerManager.getWebgpuVisionReadiness(),
      };
    }
    case 'get_in_browser_models': {
      // Settings' Auto decision status follows the agent's rule
      // (decision-availability.js chatDecisionModelFree).
      return { ok: true, models: await activeInBrowserModels() };
    }
    case 'set_webgpu_vision_choice': {
      // Choosing WebBrain VL 2 450M can re-enable it under consent already
      // given, so only the two pages that show the choice may change it.
      const senderPage = String(sender?.url || '').split(/[?#]/)[0];
      const allowedPages = ['src/ui/settings.html', 'src/ui/apocalypse-mode.html'].map(page => chrome.runtime.getURL(page));
      if (!allowedPages.includes(senderPage)) {
        return { ok: false, code: 'vision_choice_page', error: 'The in-browser vision model can only be chosen in Settings → Vision or Apocalypse Mode.' };
      }
      return await providerManager.setWebgpuVisionChoice(msg.choice);
    }
    case 'start_webgpu_vision_download': {
      return await providerManager.startWebgpuVisionDownload();
    }
    case 'pause_webgpu_vision_download': {
      const result = await providerManager.pauseWebgpuVisionDownload();
      if (result?.ok) await persistVisionDownloadState({
        ...result,
        modelId: WEBGPU_VISION_MODEL_ID,
        status: 'paused',
      });
      return result;
    }
    case 'stop_webgpu_vision_download': {
      const result = await providerManager.stopWebgpuVisionDownload();
      await persistVisionDownloadState({
        ...result,
        modelId: WEBGPU_VISION_MODEL_ID,
        status: result?.ok ? 'not-downloaded' : 'error',
        progress: 0,
        loaded: 0,
        total: 0,
        error: result?.ok ? '' : result?.error,
      });
      return result;
    }
    case 'dispose_webgpu_vision':
      return await providerManager.disposeWebgpuVisionRuntime();

    case 'test_transcription_provider': {
      return await providerManager.testTranscriptionProvider();
    }

    case 'test_image_gen_provider': {
      return await testImageGenProvider();
    }

    // Diagnostic decision readout on the in-browser chat model, for the
    // hardware eval (scripts/check-webgpu-decisions.mjs). Settings page only,
    // where the decision models are configured.
    case 'webgpu_decide_fixture': {
      const api = globalThis.browser || globalThis.chrome;
      const settingsUrl = api.runtime.getURL('src/ui/settings.html');
      if (sender.id !== api.runtime.id || String(sender.url || '').split(/[?#]/)[0] !== settingsUrl) return { success: false, error: 'Decision fixtures are available only from the extension Settings page.' };
      try {
        await strictSecretModeReady;
        await visionModeReady;
        if (agent.strictSecretMode) throw new Error('Decision requests are disabled in Strict Secret Mode.');
        const fixture = msg.fixture;
        if (!fixture || typeof fixture !== 'object' || Array.isArray(fixture)) throw new Error('Invalid decision fixture.');
        const provider = providerManager.getProvider('webgpu');
        if (typeof provider?.decide !== 'function') throw new Error('The WebGPU provider is unavailable.');
        return { success: true, result: await provider.decide({ state: fixture.state, images: fixture.images || [], questions: fixture.questions, temperature: fixture.temperature, promptVariant: fixture.promptVariant, returnHidden: fixture.returnHidden === true }) };
      } catch (error) { return { success: false, error: error.message }; }
    }

    case 'd1_control': {
      // The D1 controls are in the Decision section of Settings.
      const api = globalThis.browser || globalThis.chrome;
      const page = sender.id === api.runtime.id ? String(sender.url || '').split(/[?#]/)[0] : '';
      // The install guide downloads D1 before its local chat model: it reads
      // D1's status, checks the GPU, and starts or stops that download. The
      // onboarding wizard offers the same download from the sidepanel, with
      // its click as the consent. Every other control stays in Settings.
      const fromInstall = page === api.runtime.getURL('src/ui/install.html')
        && ['status', 'probe', 'download', 'stop'].includes(msg.command);
      const fromSidepanel = page === api.runtime.getURL('src/ui/sidepanel.html')
        && ['status', 'probe', 'download', 'stop'].includes(msg.command);
      if (page !== api.runtime.getURL('src/ui/settings.html') && !fromInstall && !fromSidepanel) return { success: false, error: 'D1 model controls are available only from the extension Settings page or the onboarding wizard.' };
      try {
        // The guide's download names the chat model to download after D1.
        const chatModel = fromInstall && msg.command === 'download' && msg.chatModel != null ? String(msg.chatModel) : '';
        if (chatModel && !isSelectableWebgpuPreset(chatModel)) throw new Error('Unknown local chat model.');
        await strictSecretModeReady;
        await visionModeReady;
        if (agent.strictSecretMode && !['dispose', 'reset', 'stop', 'clear', 'status'].includes(msg.command)) throw new Error('D1 is disabled in Strict Secret Mode.');
        if (!['status', 'probe', 'download', 'load', 'stop', 'dispose', 'clear', 'reset', 'consent'].includes(msg.command)) throw new Error('Invalid D1 model command.');
        if (['download', 'load', 'consent'].includes(msg.command)) {
          if (msg.consent !== true || msg.consentVersion !== D1_CONSENT_VERSION) throw new Error('Explicit D1 experimental-model consent is required.');
          // Download and Load also ask D1 to stay loaded: after a browser
          // restart or a discarded session the next decision reloads the cache.
          await api.storage.local.set({ [D1_CONSENT_KEY]: D1_CONSENT_VERSION, ...(msg.command === 'consent' ? {} : { [D1_KEEP_LOADED_KEY]: true }) });
        } else if (['reset', 'dispose', 'clear'].includes(msg.command)) {
          // Unload, Remove and switching D1 off in Settings end that request.
          await api.storage.local.set({ [D1_KEEP_LOADED_KEY]: false });
        }
        // The guide's Pause holds its queued chat model; it is recorded
        // before D1 stops, so no check sees the stop without it.
        if (fromInstall && msg.command === 'stop') await chatModelAfterD1.pause();
        const result = msg.command === 'consent' ? { consented: true } : await d1Request(msg.command, { consentVersion: D1_CONSENT_VERSION });
        if (!fromInstall && !fromSidepanel) return { success: true, result };
        // The chat model waits for D1's download; the guide's reads of D1's
        // status start it once D1's download is over. The wizard's reads only
        // look at the queue: a page that never queued a chat model must not
        // advance one the install guide left behind.
        if (chatModel) await chatModelAfterD1.queue(chatModel);
        const chatModelQueued = fromInstall && msg.command === 'status'
          ? await chatModelAfterD1.advance().catch((error) => {
            console.warn('[WebBrain] The queued local chat-model download could not be checked:', error);
            return false;
          })
          : await chatModelAfterD1.queued();
        // The guide says whether D1 answers this profile's decisions.
        return { success: true, result: { ...result, usedForDecisions: await d1UsedForDecisions(api), chatModelQueued } };
      } catch (error) { return { success: false, error: error.message }; }
    }
    case 'list_decision_models': {
      await strictSecretModeReady;
      await visionModeReady;
      try {
        if (agent.strictSecretMode) throw new Error('Decision requests are disabled in Strict Secret Mode.');
        // Discovery lists the configured provider's models whatever the mode.
        const models = await listDecisionModels(resolveDecisionConfig({ ...(msg.settings || {}), decisionMode: 'on' }));
        return { success: true, models };
      } catch (error) { return { success: false, error: error.message }; }
    }
    case 'test_system_one': {
      await strictSecretModeReady;
      await visionModeReady;
      try {
        if (agent.strictSecretMode) throw new Error('Decision requests are disabled in Strict Secret Mode.');
        if (Object.hasOwn(msg, 'localFixture')) {
          const result = await evaluateD1LocalFixture({ fixture: msg.localFixture, sender, api: chrome, strictSecretMode: agent.strictSecretMode, agent, client: createSystemOneJudge({ maxRetries: 0 }) });
          return { success: true, result };
        }
        // On tests the configured provider, enabled or not; Auto tests what it
        // would use now, and there is nothing to test when it uses nothing.
        const testsConfigured = !msg.settings || ['on', undefined].includes(msg.settings.decisionMode);
        // Auto's D1 needs the experimental-model consent the draft does not carry.
        let config = msg.settings ? (testsConfigured ? resolveDecisionConfig({ ...msg.settings, decisionMode: 'on' }) : await resolveCurrentDecisionConfig({ ...await chrome.storage.local.get(D1_CONSENT_KEY), ...msg.settings }, null, { inBrowserModels: activeInBrowserModels })) : undefined;
        if (config && !testsConfigured && !config.enabled) throw new Error('No decision model is in use.');
        if (config?.provider === 'openrouter' && (!msg.settings.decisionVisionMode || msg.settings.decisionVisionMode === 'auto')) {
          try { const card = (await listDecisionModels(config)).find(m => m.id === config.model); if (card) config = { ...config, supportsVision: card.supportsVision }; } catch {}
        }
        const client = createSystemOneJudge({ maxRetries: 0 });
        const evaluate = args => agent.evaluateSystemOne(null, client, { ...args, config, apiKey: msg.apiKey });
        const result = await evaluate({ state: { color: 'blue' }, questions: { test: { type: 'noul', instructions: 'Is the color blue?' } } });
        if (result.answers.test.noul < .9) throw new Error('Decision connection test was inconclusive.');
        let visionVerified = false;
        if (config?.supportsVision) try {
          if (config.provider === 'openrouter') await new Promise(resolve => setTimeout(resolve, 1100));
          visionVerified = await probeDecisionVision(config, args => agent.evaluateSystemOne(null, client, args));
        } catch {}
        return { success: true, model: result.model, visionTested: config?.supportsVision === true, visionVerified };
      } catch (error) { return { success: false, error: error.message }; }
    }

    case 'test_captcha_provider_balance': {
      try {
        return { ok: true, ...await getAdditionalCaptchaBalance(msg.provider, String(msg.apiKey || '').trim()) };
      } catch (error) { return { ok: false, error: error.message }; }
    }

    case 'test_two_captcha_balance': {
      try {
        const key = String(msg.apiKey || '').trim();
        if (!key) return { ok: false, error: 'No API key provided' };
        return { ok: true, ...await getTwoCaptchaBalance(key) };
      } catch (e) {
        return { ok: false, error: e.message };
      }
    }

    case 'test_capsolver_balance': {
      // Settings UI "Check balance" button. Uses the key from the request
      // rather than re-reading storage so the user gets feedback before
      // they've clicked Save.
      try {
        const key = String(msg.apiKey || '').trim();
        if (!key) return { ok: false, error: 'No API key provided' };
        const res = await capsolverGetBalance(key);
        return { ok: true, balance: res.balance, packages: res.packages };
      } catch (e) {
        return { ok: false, error: e.message };
      }
    }

    case 'chrome_web_store_oauth_start': {
      try {
        await startChromeWebStoreOAuth(msg.config || {});
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e.message };
      }
    }
    case 'chrome_web_store_oauth_status': {
      return { ok: true, ...(await getChromeWebStoreOAuthStatus()) };
    }
    case 'chrome_web_store_oauth_signout': {
      await signOutChromeWebStoreOAuth();
      return { ok: true };
    }

    case 'list_provider_models': {
      return await providerManager.listProviderModels(msg.providerId, {
        detectServerIdentity: msg.detectServerIdentity === true,
      });
    }

    case 'list_ollama_models': {
      return await providerManager.listProviderModels(msg.providerId);
    }

    case 'detect_provider_context_window': {
      return await providerManager.detectProviderContextWindow(msg.providerId, msg.model);
    }

    // ── Claude Pro/Max OAuth ─────────────────────────────────────────
    // The actual flow runs in the background script (not the settings
    // page) so the chrome.tabs.onUpdated listener doesn't disappear if
    // the user switches away from settings mid-flow. The settings page
    // just dispatches start/signout/status and re-renders on the result.
    //
    // No proactive refresh-alarm: AnthropicOAuthProvider does lazy
    // refresh on every chat call (token expiry check + a 401-retry
    // safety net). Skipping the alarm avoids adding the `alarms`
    // permission and the re-permission prompt that would trigger.
    case 'claude_oauth_start': {
      try {
        await startClaudeOAuth();
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e.message };
      }
    }
    case 'claude_oauth_signout': {
      await signOutClaude();
      return { ok: true };
    }
    case 'claude_oauth_status': {
      return await getClaudeOAuthStatus();
    }
    case 'claude_oauth_test': {
      // "Test connection" button. Round-trip a 1-token chat through
      // the active provider config (not through providerManager.testProvider
      // because the OAuth provider may not be the active provider yet).
      try {
        await refreshClaudeAccessToken();
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e.message };
      }
    }
    case 'capture_full_page_screenshot': {
      const tabId = msg.tabId || sender.tab?.id;
      return await agent.captureFullPageScreenshotForUser(tabId);
    }
    case 'capture_viewport_screenshot': {
      const tabId = msg.tabId || sender.tab?.id;
      return await agent.captureViewportScreenshotForUser(tabId);
    }
    case 'ocr_pdf_page': {
      const tabId = Number(msg.tabId);
      if (!Number.isInteger(tabId) || tabId < 0) {
        return { success: false, error: 'Invalid PDF OCR tab.' };
      }
      if (!isPdfHandlerSender(sender, tabId)) {
        return { success: false, error: 'Invalid PDF OCR sender.' };
      }
      const tab = await chrome.tabs.get(tabId).catch(() => null);
      if (!tab) return { success: false, error: 'The PDF tab is no longer available.' };
      const requestId = String(msg.requestId || '').trim();
      const controller = new AbortController();
      if (requestId) pdfOcrRequests.set(requestId, controller);
      try {
        return await agent.ocrPdfPageWithVision(tabId, msg.imageDataUrl, msg.pageNumber, controller.signal);
      } finally {
        if (requestId && pdfOcrRequests.get(requestId) === controller) pdfOcrRequests.delete(requestId);
      }
    }
    case 'cancel_pdf_ocr': {
      const requestId = String(msg.requestId || '').trim();
      const controller = pdfOcrRequests.get(requestId);
      if (!controller) return { ok: false, error: 'The PDF OCR request is no longer active.' };
      const reason = new Error('PDF OCR cancelled by the user.');
      reason.code = 'pdf_ocr_cancelled';
      controller.abort(reason);
      return { ok: true };
    }
    case 'capture_screenshot_redaction_snapshot': {
      const tabId = msg.tabId || sender.tab?.id;
      return await agent.captureScreenshotRedactionSnapshotForUser(tabId, {
        coordinateSpace: msg.coordinateSpace,
      });
    }

    // --- Page Info (quick, no agent loop) ---
    case 'video_download_options_available':
      await customSkillsReady;
      return agent.canOfferVideoDownloadOptions(msg.tabId || sender.tab?.id);

    case 'get_page_info': {
      const tabId = msg.tabId || sender.tab?.id;
      try {
        const response = await chrome.tabs.sendMessage(tabId, {
          target: 'content',
          action: 'get_page_info',
        });
        return response;
      } catch {
        // Try injecting content script. accessibility-tree.js must load
        // first so content.js's a11y-tree handlers can reach the builder.
        await agent._injectCoreContentScripts(tabId);
        return await chrome.tabs.sendMessage(tabId, {
          target: 'content',
          action: 'get_page_info',
        });
      }
    }

    default:
      throw new Error(`Unknown action: ${msg.action}`);
  }
}

async function loadProvidersForRecordingFinalize() {
  if (providerManager.providers.size === 0) {
    await providerManager.load();
  }
}

let uiScaleCommandQueue = Promise.resolve();
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command === 'overlay-voice') {
    let targetTab = tab;
    if (targetTab?.id && (!inPageOverlayEnabled || !canUseInPageOverlayUrl(targetTab.url) || pdfResponseTabs.has(targetTab.id))) {
      let st = overlayStateByTab.get(targetTab.id);
      if (!st) {
        st = { turns: [] };
        overlayStateByTab.set(targetTab.id, st);
      }
      st.handedOffToSidePanel = true;
      st.openOverlay = false;
      st.focusComposerOnSidePanel = true;
      st.startDictationOnSidePanel = true;
      activeOverlayTabs.delete(targetTab.id);
      openSidePanelSynchronously(targetTab);
      chrome.runtime.sendMessage({ target: 'sidepanel', action: 'start_dictation', tabId: targetTab.id }).catch(() => {});
      return;
    }
    if (!targetTab?.id) {
      const [active] = await chrome.tabs.query({ active: true, lastFocusedWindow: true }).catch(() => []);
      targetTab = active;
    }
    if (!targetTab?.id) return;
    if (inPageOverlayEnabled && canUseInPageOverlayUrl(targetTab.url) && !pdfResponseTabs.has(targetTab.id)) {
      await triggerInPageOverlayVoice(targetTab);
    }
    return;
  }
  const action = uiScaleCommandAction(command);
  if (!action) return;
  uiScaleCommandQueue = uiScaleCommandQueue.then(async () => {
    const current = await loadUiScale(chrome.storage.local);
    await saveUiScale(chrome.storage.local, nextUiScale(current, action));
  }).catch((error) => {
    console.error('[WebBrain] failed to update UI scale:', command, error);
  });
  await uiScaleCommandQueue;
});

registerSelectionSaving();
