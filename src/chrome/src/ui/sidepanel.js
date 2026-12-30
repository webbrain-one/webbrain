import { installVoiceReview } from './voice-review.js';
import { installDictation } from './dictation.js';
import { appendRecommendations, installPageActions } from './page-actions.js';
import { installResponseShare } from './response-share.js';
import { DECISION_SETTINGS_KEYS, browserDecisionBackboneRequested, decisionFeatureEnabled, resolveDecisionConfig } from '../agent/decision-config.js';
import { openPromptLibrary } from './prompt-library.js';
import { historyRecoveryMetadata } from '../chat-history-recovery.js';
import { filenameInConfiguredDownloadDirectory } from '../download-directory.js';
import { renderPageFeedbackNote } from './page-feedback-ui.js';
import { appendGeneratedMedia, restoreGeneratedMedia } from './generated-media-view.js';
/**
 * WebBrain Side Panel — Chat UI logic.
 * Default: compact history in chat plus the live label; click for status-only mode.
 * Verbose mode: always-open tool calls with arguments and results.
 */

import { createQuotaController } from './compass-quota.js';
import { createTimeoutRing, updateTimeoutRing } from './timeout-ring.js';
import { mountActivityBrain } from './activity-brain.js';
import { createComposerModePins } from './composer-mode-pin.js';
import { reportSidePanelPresence } from '../sidepanel-presence.js';
import { t, getLocale, setLocale, LANGUAGES, applyDOMTranslations, translationsForKey } from './i18n.js';
import { bindScreenshotMarkup } from './screenshot-markup.js';
import { CAPABILITY_LABEL, PERMISSION_GATE_SESSION_OFF_KEY, converterUploadNotice, uploadApprovalCard } from '../agent/permission-gate.js';
import { sanitizeMarkdownLinks, linkifyPlainUrls } from './markdown-link.js';
import { installChatLinkIcons } from './chat-link-icons.js';
import { codeFenceLanguage, createMarkdownPlaceholders, highlightCode, renderMarkdownBlockquotes, renderMarkdownHeadings, renderMarkdownListsAndRules, renderMarkdownTables, replaceInlineDollarMath, replaceMarkdownCodeFences } from './markdown-render.js';
import { applyMode, loadMode, watch } from './theme.js';
import {
  UI_SCALE_LEVELS,
  UI_SCALE_STORAGE_KEY,
  applyUiScale,
  loadUiScale,
  nextUiScale,
  normalizeUiScale,
  saveUiScale,
  uiScaleShortcutAction,
} from './ui-scale.js';
import { buildRecommendedActions, isDocumentTabUrl, recommendedActionLimit, shouldShowRecommendedActions } from './recommended-actions.js';
import { createResearchAction } from './research-commands.js';
import { RESEARCH_COMMANDS } from './research-catalog.js';
import { isResearchAction, startResearchSources, trackResearchRead, installResearchSourceCopy } from './research-sources.js';
import { createContextMenuPromptHandler } from './context-menu-prompts.js';
import { createNewtabHandoff, NEWTAB_HANDOFF_TARGET_PANEL, NEWTAB_HANDOFF_TARGET_TAB_CHAT } from './newtab-handoff.js';
import { isEdgeBrowser } from './install.js';
import { createWizardModelDownloads, d1WizardView, visionWizardView } from './onboarding-downloads.js';
import {
  formatSelectionPromptForDisplay,
  isClaimVerificationPrompt,
  normalizeSelectionAction,
  normalizeSelectionSourceGrounding,
  SELECTION_CONTEXT_SOURCE_GROUNDING,
  SELECTION_ONLY_SOURCE_GROUNDING,
} from '../context-menu-storage.js';
import {
  listChatHistoryRecords,
  getChatHistoryRecord,
  deleteChatHistoryRecord,
  repairChatHistoryRecordMessages,
  saveChatHistoryRecord,
} from './chat-history-store.js';
import { enhanceFlashcards } from './flashcards.js';
import { historyTextFromElement } from './history-text.js';
import { claimRunError } from './run-error-dedupe.js';
import { createFailureRecoveryCard, syncFailureRecoveryMessages } from './failure-recovery.js';
import { RUN_CAPTURE_START_ERROR_PREFIX } from '../run-capture.js';
import { runUiUnavailableBeforeSeq, runUiUpdatesForCurrentTask } from '../run-ui-journal.js';
import { formatErrorMessage } from '../error-format.js';
import { buildMessageInfoPills } from '../message-info.js';
import { escapeHtml } from './utils.js';
import { createOfflineRagReadinessController, offlineRagRunPayload } from './offline-rag-readiness.js';
import {
  buildSelectionTextAttachment,
  selectionIsQuoteable,
  selectionRangeIsVisible,
  selectionRangeRect,
  selectionTextFromRange,
} from './selection-quote.js';
import { getSelectionShortcutLocalization } from '../selection-shortcut-i18n.js';
import {
  isBackgroundConnectionError,
  runDetachedWithReconnect,
  sendPlanResponseWithReconnect,
} from '../run-reconnect.js';
import {
  STORAGE_KEY as STORE_REVIEW_STORAGE_KEY,
  recordSuccessfulTask,
  shouldShowPrompt as shouldShowStoreReviewPrompt,
  markPromptShown,
  markDismissed,
  markRated,
  markReviewOpened,
  markFeedbackSubmitted,
  positiveRating,
  getStoreUrl,
  buildFeedbackUrl,
  normalizeState as normalizeStoreReviewState,
} from './store-review-prompt.js';
import { providerIconUrl } from './provider-icons.js';
import { getFeedbackCopy } from './feedback-copy.js';
import { requestFeedbackConsent, submitFeedbackWithTrace } from './feedback-consent.js';
import { parseWatchSlashCommand, WATCH_COMMAND_USAGE } from './watch-command.js';
import { createSidePanelWindowScope } from './sidepanel-window-scope.js';
import { visionProviderKind } from '../providers/vision-capabilities.js';
import { baseModelNameSniffedVision, isOpenRouterLingVisionModel } from '../providers/provider-compatibility.js';
import {
  clearStagedScreenshots,
  loadStagedScreenshots,
  markStagedScreenshots,
  removeStagedScreenshot,
  removeStagedScreenshots,
  saveStagedScreenshot,
} from './staged-screenshot-store.js';
import { installClipboardImagePasteHandler, installFileDropHandlers } from './attachment-drop.js';
import { isTextAttachment, isVideoAttachment, videoMimeType } from './attachment-file.js';

const isStandaloneWindow = new URLSearchParams(window.location.search).get('standalone') === 'true';
const _btwParams = new URLSearchParams(window.location.search);
const isBtwWindow = _btwParams.get('btw') === '1';
const btwSourceTabId = isBtwWindow ? (Number(_btwParams.get('forkFromTabId')) || null) : null;
const btwInitialPrompt = isBtwWindow ? (_btwParams.get('prompt') || '') : '';
// The full-page chat that Ask in the WebBrain new tab opens in that same tab (`tab=1`). Like the
// standalone window it stays in Ask, but it lives in an ordinary tab among others, so it is bound
// to that one tab: it never follows tab switches and never stands in for the window's side panel.
const isTabChat = isStandaloneWindow && _btwParams.get('tab') === '1';
let _btwReadyResolve = null;
let _btwReadySettled = false;
const btwReady = new Promise((resolve) => { _btwReadyResolve = resolve; });
if (!isBtwWindow && _btwReadyResolve) { _btwReadySettled = true; _btwReadyResolve(); }
function markBtwReady() {
  if (_btwReadySettled) return;
  _btwReadySettled = true;
  _btwReadyResolve?.();
}

// Hydrate the theme from chrome.storage.local (the inline <head> bootstrap
// only sees localStorage; if the user changes the theme on another device
// or page, sync it in here) and subscribe to live changes so the panel
// re-paints when the Settings page flips it.
let currentThemeMode = 'system';
loadMode().then((mode) => {
  currentThemeMode = mode;
  applyMode(mode, { syncStorage: false });
});
watch(() => currentThemeMode);
// Keep currentThemeMode in sync when storage changes from elsewhere.
if (globalThis.chrome?.storage?.onChanged) {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.themeMode) {
      currentThemeMode = changes.themeMode.newValue || 'system';
    }
  });
}

// ─── First-open pin coachmark ──────────────────────────────────────
// Chrome exposes the real pin in browser chrome above this document. Point to
// that control before the regular product onboarding instead of teaching from
// a non-interactive toolbar illustration on the install page.
// Failures here must never block product onboarding (see await below).
const pinCoachmarkDismissed = (async function initPinCoachmark() {
  let cleanupCoachmark = () => {};
  try {
    // It points at the side panel's own header, which a standalone window or the full-page chat
    // does not have; leave it pending for the first real side panel.
    if (isStandaloneWindow) return;
    const stored = await chrome.storage.local.get('pinCoachmarkPending');
    if (!stored.pinCoachmarkPending) return;

    document.documentElement.dataset.panelSide = 'right';
    try {
      const layout = await chrome.sidePanel?.getLayout?.();
      if (layout?.side === 'left' || layout?.side === 'right') {
        document.documentElement.dataset.panelSide = layout.side;
      }
    } catch {
      // Older Chromium forks use the normal right-side fallback.
    }

    const overlay = document.getElementById('pin-coachmark');
    const doneButton = document.getElementById('pin-coachmark-done');
    const skipButton = document.getElementById('pin-coachmark-skip');
    if (!overlay || !doneButton || !skipButton) return;

    applyDOMTranslations(overlay);
    const backgroundLayers = [
      document.getElementById('onboarding'),
      document.getElementById('app'),
    ].filter(Boolean);
    const backgroundInertState = backgroundLayers.map((layer) => [layer, layer.inert]);
    const previouslyFocusedElement = document.activeElement;
    let cleanedUp = false;

    cleanupCoachmark = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      overlay.classList.add('hidden');
      for (const [layer, wasInert] of backgroundInertState) {
        layer.inert = wasInert;
      }
      if (previouslyFocusedElement?.isConnected && typeof previouslyFocusedElement.focus === 'function') {
        previouslyFocusedElement.focus({ preventScroll: true });
      }
    };

    for (const layer of backgroundLayers) {
      layer.inert = true;
    }
    overlay.classList.remove('hidden');
    doneButton.focus({ preventScroll: true });

    await new Promise((resolve) => {
      let dismissing = false;

      const focusableElements = () => Array.from(overlay.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ));

      const finishDismissal = () => {
        document.removeEventListener('keydown', onKeydown, true);
        doneButton.removeEventListener('click', dismiss);
        skipButton.removeEventListener('click', dismiss);
        cleanupCoachmark();
        resolve();
      };

      const dismiss = async () => {
        if (dismissing) return;
        dismissing = true;
        try {
          await chrome.storage.local.remove('pinCoachmarkPending');
        } catch {
          // The panel should still become usable if persistence is unavailable.
        } finally {
          finishDismissal();
        }
      };

      const onKeydown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopImmediatePropagation();
          dismiss();
          return;
        }
        if (event.key !== 'Tab') return;

        const focusable = focusableElements();
        if (focusable.length === 0) {
          event.preventDefault();
          overlay.focus({ preventScroll: true });
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const activeElement = document.activeElement;
        if (event.shiftKey && (activeElement === first || !overlay.contains(activeElement))) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!event.shiftKey && (activeElement === last || !overlay.contains(activeElement))) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      };

      doneButton.addEventListener('click', dismiss);
      skipButton.addEventListener('click', dismiss);
      document.addEventListener('keydown', onKeydown, true);
    });
  } catch {
    // Optional coachmark; storage/API failures should not strand first-run setup.
  } finally {
    cleanupCoachmark();
  }
})();

// ─── Onboarding (first-launch wizard) ───────────────────────────────
(async function initOnboarding() {
  // Coachmark setup errors resolve as no-op so the model/safety wizard still runs.
  await pinCoachmarkDismissed.catch(() => {});
  const stored = await chrome.storage.local.get(['onboardingComplete', 'helpImproveWebBrain', 'strictSecretMode']);
  if (stored.onboardingComplete) return;

  const overlay = document.getElementById('onboarding');
  if (!overlay) return;

  // The models step downloads D1, which Strict Secret Mode disables. Remove
  // the step and its progress dot before the wizard counts its steps, so the
  // rest of the flow and the step indicator stay in step.
  if (stored.strictSecretMode === true) {
    document.getElementById('ob-models')?.remove();
    document.querySelector('.ob-step-dot:last-child')?.remove();
  }

  applyDOMTranslations(overlay);
  overlay.classList.remove('hidden');

  const card = overlay.querySelector('.ob-card');
  const steps = overlay.querySelectorAll('.ob-step');
  const dots = overlay.querySelectorAll('.ob-step-dot');
  const nextBtn = document.getElementById('ob-next');
  const backBtn = document.getElementById('ob-back');
  const settingsBtn = document.getElementById('ob-open-settings');
  const skipBtn = document.getElementById('ob-skip');
  const providerBody = document.getElementById('ob-provider-body');
  const providerStatus = document.getElementById('ob-provider-status');
  const providerList = document.getElementById('ob-provider-list');
  const helpImproveChoice = document.getElementById('ob-help-improve');
  const helpImproveCheckbox = document.getElementById('ob-help-improve-checkbox');
  const newTabCheckbox = document.getElementById('ob-newtab-checkbox');
  const selectionCheckbox = document.getElementById('ob-selection-checkbox');
  const localModels = document.getElementById('ob-local-models');
  const localModelList = document.getElementById('ob-local-model-list');
  const companionHint = document.getElementById('ob-companion-hint');
  const totalSteps = steps.length;
  // The provider scan runs when the wizard reaches the model-setup step.
  // The optional model downloads live on the last step after it.
  const PROVIDER_STEP = 2;
  const LOCAL_PROVIDER_ORDER = ['webbrain_companion', 'unsloth', 'local_openai_proxy', 'jan', 'osaurus', 'rapidmlx', 'dory2metal', 'lmstudio', 'ollama', 'ods', 'llamacpp', 'vllm', 'sglang', 'localai', 'gpt4all'];
  let current = 0;
  let scanGeneration = 0;
  let dismissed = false;
  let completing = false;
  let readyProviderId = null;
  let localModelChoices = [];
  let selectedLocalModelIndex = 0;
  let cloudReady = false;
  let persistedHelpImprove = stored.helpImproveWebBrain === true;
  let helpImproveSavePromise = Promise.resolve(true);

  if (helpImproveCheckbox) {
    helpImproveCheckbox.checked = persistedHelpImprove;
    helpImproveCheckbox.addEventListener('change', () => {
      helpImproveSavePromise = persistHelpImprovePreference();
    });
  }

  // ── Optional on-device model downloads (issue #3169) ─────────────────
  // The decision model (D1) and — Chromium only — the visual model. The
  // background/offscreen hosts own the transfers, so dismissing the wizard
  // never cancels them; the cards only start, pause and render progress.
  // The download click is the consent, like on the install guide.
  const modelDownloads = createWizardModelDownloads({
    runtime: chrome.runtime,
    onChange: () => renderModelCards(),
  });
  // The offscreen host pushes vision progress through storage; a poll while
  // busy is the fallback.
  const onVisionDownloadState = (changes, area) => {
    if (area !== 'local' || !changes.webgpuVisionDownloadState) return;
    modelDownloads.vision?.refresh();
  };
  chrome.storage.onChanged.addListener(onVisionDownloadState);

  function renderModelCards() {
    renderModelCard('d1', modelDownloads.d1?.getState(), d1WizardView);
    renderModelCard('vision', modelDownloads.vision?.getState(), visionWizardView);
  }

  function renderModelCard(kind, state, view) {
    if (!state) return;
    const v = view(state);
    const label = document.getElementById(`ob-model-${kind}-label`);
    if (label) label.textContent = t(v.labelKey);
    const button = document.getElementById(`ob-model-${kind}-button`);
    if (button) {
      button.disabled = !v.action;
      const working = ['checking', 'queued', 'loading'].includes(state.status);
      if (working) button.setAttribute('aria-busy', 'true');
      else button.removeAttribute('aria-busy');
    }
    const bar = document.getElementById(`ob-model-${kind}-progress`);
    if (bar) {
      bar.hidden = v.progress == null;
      bar.setAttribute('aria-valuenow', String(v.progress ?? 0));
      bar.style?.setProperty?.('--ob-model-progress', `${v.progress ?? 0}%`);
    }
    const status = document.getElementById(`ob-model-${kind}-status`);
    if (status) {
      status.textContent = v.statusKey
        ? t(v.statusKey, { progress: v.progress ?? 0, error: state.error || '', ...(v.params || {}) })
        : '';
      status.classList?.toggle?.('is-error', v.isError === true);
    }
  }

  document.getElementById('ob-model-d1-button')?.addEventListener('click', () => {
    const action = d1WizardView(modelDownloads.d1?.getState() || {}).action;
    if (action === 'pause') void modelDownloads.d1.pause();
    else void modelDownloads.d1.start();
  });
  document.getElementById('ob-model-vision-button')?.addEventListener('click', () => {
    if (!modelDownloads.vision) return;
    const action = visionWizardView(modelDownloads.vision.getState()).action;
    if (action === 'pause') void modelDownloads.vision.pause();
    else void modelDownloads.vision.start();
  });

  // On Edge the new tab cannot be handed back to the browser, so the gate always
  // shows the WebBrain page and the opt-out is inert. Hide it so onboarding does
  // not promise a switch that does nothing there.
  if (newTabCheckbox && isEdgeBrowser()) document.getElementById('ob-newtab')?.toggleAttribute('hidden', true);

  async function dismissOnboarding() {
    if (dismissed) return;
    dismissed = true;
    scanGeneration += 1;
    chrome.storage.onChanged.removeListener(onProviderChange);
    // The transfers themselves are background-owned and keep going; only the
    // wizard's listener ends here.
    chrome.storage.onChanged.removeListener(onVisionDownloadState);
    // The new tab is opt-in: it is on only if the box was left ticked on the way out.
    // The selection shortcut is on by default; unticking here turns it off from the start.
    await chrome.storage.local.set({
      onboardingComplete: true,
      ...(newTabCheckbox ? { newTabEnabled: newTabCheckbox.checked } : {}),
      ...(selectionCheckbox ? { selectionShortcutEnabled: selectionCheckbox.checked } : {}),
    }).catch(() => {});
    overlay.classList.add('hidden');
  }

  function setProviderStatus(key, params) {
    if (dismissed) return;
    if (providerStatus) providerStatus.textContent = t(key, params);
  }

  // The optional Companion line shows only when no model was found.
  function setCompanionHintVisible(visible) {
    companionHint?.classList.toggle('hidden', !visible);
  }

  function setHelpImproveVisible(visible) {
    helpImproveChoice?.classList.toggle('hidden', !visible);
  }

  async function persistHelpImprovePreference() {
    if (!helpImproveCheckbox) return true;
    const requestedValue = helpImproveCheckbox.checked;
    helpImproveCheckbox.disabled = true;
    try {
      await sendToBackground('set_help_improve_preference', { enabled: requestedValue });
      persistedHelpImprove = requestedValue;
      if (cloudReady && !dismissed) showCloudReady();
      return true;
    } catch (error) {
      helpImproveCheckbox.checked = persistedHelpImprove;
      setProviderStatus('sp.status.error', { msg: error?.message || String(error || 'storage unavailable') });
      return false;
    } finally {
      helpImproveCheckbox.disabled = false;
    }
  }

  function openProviderSettings() {
    try {
      chrome.tabs.create({ url: chrome.runtime.getURL('src/ui/settings.html#llm') });
    } catch {
      chrome.runtime.openOptionsPage();
    }
  }

  function providerSortIndex(id) {
    const idx = LOCAL_PROVIDER_ORDER.indexOf(id);
    return idx === -1 ? LOCAL_PROVIDER_ORDER.length : idx;
  }

  function withTimeout(promise, timeoutMs) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Timed out')), timeoutMs);
      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        }
      );
    });
  }

  function showProviderFallback(statusKey = 'ob.tokens.none_status') {
    cloudReady = false;
    readyProviderId = null;
    localModelChoices = [];
    const providerUnknown = statusKey === 'ob.tokens.detect_failed';
    setHelpImproveVisible(providerUnknown);
    setCompanionHintVisible(true);
    if (providerBody) providerBody.textContent = t('ob.tokens.body');
    providerList?.classList.remove('hidden');
    localModels?.classList.add('hidden');
    setProviderStatus(statusKey);
    settingsBtn.textContent = t('ob.btn.settings');
    settingsBtn.disabled = false;
    skipBtn.disabled = false;
  }

  function showLocalChoices(choices) {
    cloudReady = false;
    readyProviderId = null;
    localModelChoices = choices;
    setHelpImproveVisible(false);
    setCompanionHintVisible(false);
    selectedLocalModelIndex = 0;
    if (providerBody) providerBody.textContent = t('ob.tokens.local_body');
    if (localModelList) {
      localModelList.replaceChildren();
      choices.forEach((choice, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ob-local-model-option';
        btn.setAttribute('role', 'option');
        btn.dataset.index = String(index);
        btn.setAttribute('aria-selected', index === 0 ? 'true' : 'false');

        const iconSrc = providerIconUrl(choice.providerId);
        if (iconSrc) {
          const img = document.createElement('img');
          img.className = 'provider-icon';
          img.src = iconSrc;
          img.alt = '';
          img.width = 18;
          img.height = 18;
          img.decoding = 'async';
          img.draggable = false;
          btn.appendChild(img);
        }

        const text = document.createElement('div');
        text.className = 'ob-local-model-text';
        const providerEl = document.createElement('div');
        providerEl.className = 'ob-local-model-provider';
        providerEl.textContent = choice.providerLabel || choice.providerId;
        const modelEl = document.createElement('div');
        modelEl.className = 'ob-local-model-name';
        modelEl.textContent = choice.model;
        modelEl.title = choice.model;
        text.append(providerEl, modelEl);
        btn.appendChild(text);

        btn.addEventListener('click', () => {
          selectedLocalModelIndex = index;
          localModelList.querySelectorAll('.ob-local-model-option').forEach((el) => {
            el.setAttribute('aria-selected', el.dataset.index === String(index) ? 'true' : 'false');
          });
        });

        localModelList.appendChild(btn);
      });
    }
    providerList?.classList.add('hidden');
    localModels?.classList.remove('hidden');
    setProviderStatus('ob.tokens.local_status', { count: choices.length });
    settingsBtn.textContent = t('ob.btn.use_local');
    settingsBtn.disabled = false;
    skipBtn.disabled = false;
  }

  function showCloudReady() {
    cloudReady = true;
    readyProviderId = 'webbrain_cloud';
    localModelChoices = [];
    setHelpImproveVisible(true);
    setCompanionHintVisible(false);
    if (providerBody) {
      providerBody.textContent = t('ob.cloud.using').trim();
    }
    showReadyProviderStatus('');
    providerList?.classList.add('hidden');
    localModels?.classList.add('hidden');
    settingsBtn.textContent = t('ob.btn.start');
    settingsBtn.disabled = false;
    skipBtn.disabled = false;
  }

  function configuredActiveProvider({ providers = {}, active } = {}) {
    const config = providers[active];
    if (!config || config.enabled === false) return null;
    if (!['webbrain_cloud', 'webbrain_cloud_max'].includes(active) && config.configured !== true) return null;
    return { id: active, label: config.label || active, model: config.model || '' };
  }

  function showReadyProviderStatus(prefix) {
    if (!providerStatus) return;
    providerStatus.textContent = '';
    const changeLink = document.createElement('a');
    changeLink.href = chrome.runtime.getURL('src/ui/settings.html#llm');
    changeLink.target = '_blank';
    changeLink.rel = 'noopener noreferrer';
    changeLink.textContent = t('ob.cloud.change');
    changeLink.addEventListener('click', async (event) => {
      event.preventDefault();
      if (!await helpImproveSavePromise.catch(() => false) || dismissed) return;
      openProviderSettings();
      await dismissOnboarding();
    });
    providerStatus.append(
      document.createTextNode(`${prefix}${t('st.tab.providers')}: `),
      changeLink,
      document.createTextNode('.')
    );
  }

  function showConfiguredProviderReady(provider) {
    if (['webbrain_cloud', 'webbrain_cloud_max'].includes(provider.id)) {
      showCloudReady();
      // Keep the managed Max runtime selected: it shares the Cloud-ready UI
      // but must retain its own id for the Start revalidation.
      readyProviderId = provider.id;
      return;
    }
    cloudReady = false;
    readyProviderId = provider.id;
    localModelChoices = [];
    setHelpImproveVisible(false);
    setCompanionHintVisible(false);
    if (providerBody) providerBody.textContent = t('ob.tokens.local_note');
    const model = provider.model ? ` · ${provider.model}` : '';
    showReadyProviderStatus(`${t('st.providers.selected')}: ${provider.label}${model}. `);
    providerList?.classList.add('hidden');
    localModels?.classList.add('hidden');
    settingsBtn.textContent = t('ob.btn.start');
    settingsBtn.disabled = false;
    skipBtn.disabled = false;
  }

  function onProviderChange(changes, area) {
    if (dismissed || area !== 'local' || (!changes.providers && !changes.activeProvider)) return;
    if (current === PROVIDER_STEP) void scanLocalModels();
    else scanGeneration += 1;
  }
  chrome.storage.onChanged.addListener(onProviderChange);

  async function scanLocalModels() {
    const generation = ++scanGeneration;
    const isCurrent = () => !dismissed && current === PROVIDER_STEP && generation === scanGeneration;
    cloudReady = false;
    readyProviderId = null;
    localModelChoices = [];
    settingsBtn.disabled = true;
    skipBtn.disabled = true;
    settingsBtn.textContent = t('ob.btn.detecting');
    providerList?.classList.add('hidden');
    localModels?.classList.add('hidden');
    setCompanionHintVisible(false);
    if (providerBody) providerBody.textContent = t('ob.tokens.body');
    setProviderStatus('ob.tokens.scanning');

    try {
      const { providers = {}, active } = await sendToBackground('get_providers', { includeSidepanelOnly: true });
      if (!isCurrent()) return;
      const ready = configuredActiveProvider({ providers, active });
      if (ready) {
        showConfiguredProviderReady(ready);
        return;
      }
      const localProviderIds = Object.keys(providers)
        .filter((id) => providers[id]?.category === 'local' || LOCAL_PROVIDER_ORDER.includes(id))
        .sort((a, b) => providerSortIndex(a) - providerSortIndex(b) || a.localeCompare(b));

      const detected = await Promise.all(localProviderIds.map(async (providerId) => {
        try {
          // Upper bound only — this does NOT freeze the UI. Probes run in
          // parallel: a reachable server answers in well under a second, and a
          // closed port fails fast (connection refused). 5s just caps the rare
          // case of a cold offscreen-proxy round-trip or a server that accepts
          // the connection but stalls. (The original "no models" bug was a
          // service-worker dynamic import in providers/manager.js, since fixed;
          // the old 2.5s was also too tight for a cold proxy.)
          const res = await withTimeout(
            sendToBackground('list_provider_models', { providerId, detectServerIdentity: true }),
            5000
          );
          if (res?.ok && Array.isArray(res.models)) {
            const choices = res.models
              .map((model) => (typeof model === 'string' ? model.trim() : ''))
              .filter(Boolean)
              .map((model) => ({
                providerId,
                providerLabel: providers[providerId]?.label || providerId,
                model,
              }));
            return { choices, error: null };
          }
          return { choices: [], error: res?.error || 'unknown error' };
        } catch (e) {
          return { choices: [], error: e?.message || String(e || 'timeout') };
        }
      }));

      if (!isCurrent()) return;
      const choices = detected.flatMap((d) => d.choices);
      const errors = detected.map((d) => d.error).filter(Boolean);
      if (choices.length > 0) {
        showLocalChoices(choices);
      } else if (errors.length > 0) {
        // A local server was probed but unreadable. By far the most common
        // cause is CORS being disabled on the local server (Jan / LM Studio /
        // Ollama / llama.cpp / vLLM / SGLang): curl works but the browser blocks the
        // cross-origin request. The browser reports "blocked" and "not
        // running" as the same generic network error, so we can't tell them
        // apart — the hint is phrased conditionally. Log the real underlying
        // errors so they're visible in the console for debugging.
        console.warn('[WebBrain] onboarding local-model scan failed:', errors);
        showProviderFallback('ob.tokens.none_blocked');
      } else {
        showProviderFallback();
      }
    } catch {
      if (isCurrent()) showProviderFallback('ob.tokens.detect_failed');
    }
  }

  function goTo(idx) {
    steps[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].classList.add('done');

    current = idx;

    steps[current].classList.add('active');
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.classList.toggle('done', i < current);
    });

    const isLast = current === totalSteps - 1;
    backBtn.classList.toggle('hidden', current === 0);
    nextBtn.classList.toggle('hidden', isLast);
    settingsBtn.classList.toggle('hidden', !isLast);
    skipBtn.classList.toggle('hidden', !isLast);
    if (!isLast) nextBtn.textContent = t('ob.btn.next');
    // Next disappears on the last step. Keep paging keys in the visible content.
    card.setAttribute('aria-labelledby', steps[current].querySelector('h2').id);
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
    // The scan belongs to the provider step, which is no longer the last one.
    if (current === PROVIDER_STEP) void scanLocalModels();
    else scanGeneration += 1;
  }

  nextBtn.addEventListener('click', () => {
    if (current < totalSteps - 1) goTo(current + 1);
  });

  backBtn.addEventListener('click', () => {
    if (current > 0) goTo(current - 1);
  });

  settingsBtn.addEventListener('click', async () => {
    if (readyProviderId) {
      if (completing || dismissed) return;
      completing = true;
      const selected = readyProviderId;
      const generation = scanGeneration;
      settingsBtn.disabled = true;
      try {
        if (!await helpImproveSavePromise.catch(() => false)) {
          if (!dismissed && generation === scanGeneration) settingsBtn.disabled = false;
          return;
        }
        const ready = configuredActiveProvider(await sendToBackground('get_providers', { includeSidepanelOnly: true }));
        if (dismissed || current !== PROVIDER_STEP || generation !== scanGeneration) return;
        if (ready?.id !== selected) {
          void scanLocalModels();
          return;
        }
        await dismissOnboarding();
        inputEl?.focus();
      } catch {
        if (!dismissed && generation === scanGeneration) showProviderFallback('ob.tokens.detect_failed');
      } finally {
        completing = false;
      }
      return;
    }

    if (localModelChoices.length > 0) {
      const choice = localModelChoices[selectedLocalModelIndex] || localModelChoices[0];
      settingsBtn.disabled = true;
      settingsBtn.textContent = t('ob.btn.enabling');
      setProviderStatus('ob.tokens.enabling');
      try {
        await sendToBackground('update_provider', {
          providerId: choice.providerId,
          config: { enabled: true, model: choice.model },
        });
        await sendToBackground('set_active_provider', { providerId: choice.providerId });
        await loadProviders();
        if (providerSelect) {
          providerSelect.value = choice.providerId;
          syncProviderPickerButton();
        }
        await testConnection({ providerId: choice.providerId });
        await dismissOnboarding();
        inputEl?.focus();
      } catch (e) {
        settingsBtn.disabled = false;
        settingsBtn.textContent = t('ob.btn.use_local');
        setProviderStatus('ob.tokens.enable_failed', { error: e?.message || String(e || 'unknown error') });
      }
      return;
    }

    openProviderSettings();
    await dismissOnboarding();
  });

  skipBtn.addEventListener('click', async () => {
    if (!await helpImproveSavePromise.catch(() => false)) return;
    await dismissOnboarding();
  });
})();

const messagesEl = document.getElementById('messages');
installResearchSourceCopy(messagesEl, t);
const disposeChatLinkIcons = installChatLinkIcons(messagesEl, {
  fetchImpl: async (url, options) => {
    const { strictSecretMode } = await chrome.storage.local.get('strictSecretMode');
    if (strictSecretMode === true) throw new Error('Remote chat icons are disabled in Strict Secret Mode.');
    return fetch(url, options);
  },
});
window.addEventListener('pagehide', disposeChatLinkIcons, { once: true });
const chatContainerEl = document.getElementById('chat-container');
const chatNavigationEl = document.getElementById('chat-navigation');
const chatNavigationActionEl = document.getElementById('chat-navigation-action');
const chatNavigationDismissEl = document.getElementById('chat-navigation-dismiss');
const chatNavigationLabelEl = document.getElementById('chat-navigation-label');
const inputEl = document.getElementById('user-input');
const inputHighlightEl = document.getElementById('input-highlight');
const sendBtn = document.getElementById('btn-send');
const micBtn = document.getElementById('btn-mic');
const clearBtn = document.getElementById('btn-clear');
const appEl = document.getElementById('app');
const newConversationConfirmEl = document.getElementById('new-conversation-confirm');
const newConversationConfirmCancelBtn = document.getElementById('new-conversation-confirm-cancel');
const newConversationConfirmAcceptBtn = document.getElementById('new-conversation-confirm-accept');
const selectionScopeBannerEl = document.getElementById('selection-scope-banner');
const selectionScopeTitleEl = document.getElementById('selection-scope-title');
const selectionScopeDescriptionEl = document.getElementById('selection-scope-description');
const selectionScopeRestoreBtn = document.getElementById('selection-scope-restore');
const selectionScopeNewConversationBtn = document.getElementById('selection-scope-new-conversation');
let selectionAskActionEl = document.getElementById('selection-ask-action');
const historyBtn = document.getElementById('btn-history');
const expandBtn = document.getElementById('btn-expand');
const settingsBtn = document.getElementById('btn-settings');
const uiScaleMenu = document.getElementById('ui-scale-menu');
const uiScaleBtn = document.getElementById('btn-ui-scale');
const uiScalePopover = document.getElementById('ui-scale-popover');
const uiScaleValue = document.getElementById('ui-scale-value');
const verboseBtn = document.getElementById('btn-verbose');
const providerSelect = document.getElementById('provider-select');
const providerPicker = document.getElementById('provider-picker');
const providerPickerBtn = document.getElementById('provider-picker-btn');
const providerPickerMenu = document.getElementById('provider-picker-menu');
const providerPickerLabel = document.getElementById('provider-picker-label');
const standaloneWebgpuBtn = document.getElementById('btn-webgpu-standalone');
const languageSelect = document.getElementById('language-select');
const languagePickerBtn = document.getElementById('language-picker-btn');
const languagePickerMenu = document.getElementById('language-picker-menu');
const MORE_PROVIDERS_OPTION_VALUE = '__more_providers__';
const statusDot = document.getElementById('status-dot');
// The dot's title is also the model button's accessible description. It is
// kept as a function of the language (setStatusDot), so a language change
// says the live status again (syncProviderPickerButton) instead of a fixed
// first value.
let statusDotTitle = () => t('sp.status.disconnected');
// The provider whose state the dot shows (the selected one when it was set).
let statusDotProviderId = null;
if (statusDot) statusDot.title = statusDotTitle();
// Short labels for the closed picker button (menu rows keep the longer status text).
const providerPickerLabelById = new Map();
// The configured model of each provider, for the picker's tooltip and name.
const providerPickerModelById = new Map();
// Duplicated provider instances keep the original provider's brand.
const providerPickerSourceById = new Map();
let languagePickerTypeahead = '';
let languagePickerTypeaheadTimer = null;

let currentUiScale = normalizeUiScale(document.documentElement.dataset.uiScale);

// `getBoundingClientRect()` reports zoomed viewport pixels, while `scrollTop`,
// `clientHeight` and `offsetTop` stay in the body's own unzoomed CSS pixels.
// A rect measurement has to be divided by this factor before it can be mixed
// with either of those, or compared against a constant written in CSS pixels.
function uiScaleZoom() {
  return currentUiScale / 100 || 1;
}

function renderSidepanelUiScale(value) {
  currentUiScale = applyUiScale(document.documentElement, value);
  if (uiScaleValue) uiScaleValue.textContent = `${currentUiScale}%`;
  const min = UI_SCALE_LEVELS[0];
  const max = UI_SCALE_LEVELS[UI_SCALE_LEVELS.length - 1];
  uiScalePopover?.querySelector('[data-ui-scale-action="decrease"]')?.toggleAttribute('disabled', currentUiScale === min);
  uiScalePopover?.querySelector('[data-ui-scale-action="increase"]')?.toggleAttribute('disabled', currentUiScale === max);
}

// Steps are serialized because each one reads the scale rendered by the step
// before it. Key auto-repeat can fire dozens of times before a storage write
// resolves, and without the queue every repeat would read the same stale
// scale — a held Ctrl+= would advance exactly one level.
let uiScaleWriteQueue = Promise.resolve();

function setSidepanelUiScale(action) {
  const write = uiScaleWriteQueue.then(async () => {
    const next = nextUiScale(currentUiScale, action);
    await saveUiScale(chrome.storage.local, next);
    renderSidepanelUiScale(next);
  });
  // Keep the chain alive after a rejected write while still handing the
  // failure to this caller.
  uiScaleWriteQueue = write.catch(() => {});
  return write;
}

function closeUiScalePopover() {
  if (!uiScalePopover || uiScalePopover.classList.contains('hidden')) return false;
  uiScalePopover.classList.add('hidden');
  uiScaleBtn?.setAttribute('aria-expanded', 'false');
  return true;
}

// Seeded into the write queue so an early Ctrl+= cannot step off the
// pre-paint value. That value comes from the localStorage mirror, which an
// MV3 service worker cannot refresh when a global shortcut changes the
// scale — stepping off a stale mirror would silently overwrite the real
// scale in storage.
uiScaleWriteQueue = loadUiScale(chrome.storage.local)
  .then(renderSidepanelUiScale)
  .catch(() => {});
uiScaleBtn?.addEventListener('click', () => {
  const willOpen = uiScalePopover?.classList.contains('hidden');
  if (willOpen) closePermissionGatePopover();
  uiScalePopover?.classList.toggle('hidden', !willOpen);
  uiScaleBtn.setAttribute('aria-expanded', String(willOpen));
});
uiScalePopover?.addEventListener('click', (event) => {
  const action = event.target.closest('[data-ui-scale-action]')?.dataset.uiScaleAction;
  if (action) setSidepanelUiScale(action).catch(() => {});
});
uiScalePopover?.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  closeUiScalePopover();
  uiScaleBtn?.focus();
});
document.addEventListener('click', (event) => {
  if (uiScaleMenu?.contains(event.target)) return;
  closeUiScalePopover();
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes[UI_SCALE_STORAGE_KEY]) {
    renderSidepanelUiScale(changes[UI_SCALE_STORAGE_KEY].newValue);
  }
});
const agentActivity = document.getElementById('agent-activity');
const activityProgressToggle = document.getElementById('activity-progress-toggle');
const activityText = document.getElementById('activity-text');
const activityLiveStatus = document.getElementById('activity-live-status');
mountActivityBrain(agentActivity);
const modeAskBtn = document.getElementById('btn-mode-ask');
const modeActBtn = document.getElementById('btn-mode-act');
const modeDevBtn = document.getElementById('btn-mode-dev');
const modeToggleEl = document.getElementById('mode-toggle');
const modeToggleHighlight = (() => {
  const el = document.createElement('div');
  el.className = 'mode-toggle-highlight instant';
  el.setAttribute('aria-hidden', 'true');
  modeToggleEl?.prepend(el);
  return el;
})();
const actWarning = document.getElementById('act-warning');
const actWarningDismiss = document.getElementById('act-warning-dismiss');
const inputArea = document.getElementById('input-area');
const slashCommandMenuEl = document.getElementById('slash-command-menu');
const queuedMessagesEl = document.getElementById('queued-messages');
const recommendedActionsEl = document.getElementById('recommended-actions');
const recommendedActionsToggleEl = document.getElementById('recommended-actions-toggle');
const recommendedActionsListEl = document.getElementById('recommended-actions-list');
const storeReviewEl = document.getElementById('store-review-prompt');
const storeReviewFeedbackEl = document.getElementById('store-review-feedback');
const scheduledJobsEl = document.getElementById('scheduled-jobs');
const stopBtn = document.getElementById('btn-stop');
const RECOMMENDED_ACTIONS_COLLAPSED_KEY = 'recommendedActionsCollapsed';
const PLACEHOLDER_ROTATION_INTERVAL_MS = 10_000;
const ASK_PLACEHOLDER_KEYS = [
  'sp.input.ask_placeholder',
  'sp.input.placeholder_tip.help',
  'sp.input.placeholder_tip.record',
];
// Automatic mode answers questions and takes actions, so it rotates both.
const AUTO_PLACEHOLDER_KEYS = [ASK_PLACEHOLDER_KEYS[0], 'sp.input.act_placeholder', ...ASK_PLACEHOLDER_KEYS.slice(1)];
const PERMISSION_REMINDER_PLACEHOLDER_KEY = 'sp.input.placeholder_tip.skip_permissions';
let pendingAnswerSelection = null;
let responseShareController = null;
let selectionAskActionRefreshFrame = null;
let selectionAskActionRefreshTimer = null;
let selectionAskActionLocale = '';
let selectionAskActionLabel = '';
const SLASH_COMMANDS = [
  { value: '/help', usage: '/help', descriptionKey: 'sp.slash.help', action: 'show', outOfBand: true },
  { value: '/settings', usage: '/settings', descriptionKey: 'sp.btn.settings', action: 'show', outOfBand: true },
  { value: '/model', usage: '/model', descriptionKey: 'sp.provider_picker.none', action: 'show' },
  { value: '/prompts', usage: '/prompts [search]', descriptionKey: 'sp.slash.prompts', action: 'show', acceptsPayload: true },
  ...RESEARCH_COMMANDS,
  {
    value: '/schedule',
    usage: '/schedule [prompt] | /schedule --list',
    descriptionKey: 'sp.slash.schedule',
    action: 'create',
    acceptsPayload: true,
    options: [
      { value: '--list', descriptionKey: 'sp.slash.list_schedules', action: 'list', outOfBand: true, disallowPayload: true },
    ],
  },
  {
    value: '/watch',
    usage: '/watch [--keep] [--secs <30-120>] [--long | --short] <condition and action> [/beep]',
    descriptionKey: 'sp.slash.watch',
    action: 'create',
    acceptsPayload: true,
    outOfBand: true,
    options: [
      { value: '--keep', descriptionKey: 'sp.slash.watch_keep' },
      { value: '--secs', valueLabel: '<30-120>', descriptionKey: 'sp.slash.watch_secs' },
      { value: '--long', descriptionKey: 'sp.slash.watch_long', exclusiveGroup: 'watch-beep-style' },
      { value: '--short', descriptionKey: 'sp.slash.watch_short', exclusiveGroup: 'watch-beep-style' },
    ],
  },
  { value: '/progress', usage: '/progress', descriptionKey: 'sp.slash.check_progress', action: 'show', outOfBand: true },
  { value: '/btw', usage: '/btw [prompt]', descriptionKey: 'sp.slash.btw', action: 'open_btw', acceptsPayload: true, outOfBand: true },
  {
    value: '/scratchpad',
    usage: '/scratchpad [--append <text> | --clear]',
    descriptionKey: 'sp.slash.show_scratchpad',
    action: 'show',
    outOfBand: true,
    options: [
      { value: '--append', valueLabel: '<text>', descriptionKey: 'sp.slash.edit_scratchpad', action: 'append', takesRemainder: true, outOfBand: false, exclusiveGroup: 'scratchpad-action' },
      { value: '--clear', descriptionKey: 'sp.slash.clear_scratchpad', action: 'clear', disallowPayload: true, outOfBand: false, exclusiveGroup: 'scratchpad-action' },
    ],
  },
  {
    value: '/memory',
    usage: '/memory [--add <text> | --forget <id>]',
    descriptionKey: 'sp.slash.show_memory',
    action: 'show',
    outOfBand: true,
    options: [
      { value: '--add', valueLabel: '<text>', descriptionKey: 'sp.slash.remember', action: 'add', takesRemainder: true, outOfBand: false, exclusiveGroup: 'memory-action' },
      { value: '--forget', valueLabel: '<id>', descriptionKey: 'sp.slash.forget_memory', action: 'forget', takesRemainder: true, outOfBand: false, exclusiveGroup: 'memory-action' },
    ],
  },
  {
    value: '/workflow',
    usage: '/workflow [--save <name> | --run <id> | --delete <id> | --export <id> | --import --file]',
    descriptionKey: 'sp.slash.workflows',
    action: 'list',
    outOfBand: true,
    options: [
      { value: '--save', valueLabel: '<name>', descriptionKey: 'sp.slash.save_workflow', action: 'save', takesRemainder: true, outOfBand: true, exclusiveGroup: 'workflow-action' },
      { value: '--run', valueLabel: '<id>', descriptionKey: 'sp.slash.run_workflow', action: 'run', takesRemainder: true, outOfBand: true, exclusiveGroup: 'workflow-action' },
      { value: '--delete', valueLabel: '<id>', descriptionKey: 'sp.slash.delete_workflow', action: 'delete', takesRemainder: true, outOfBand: true, exclusiveGroup: 'workflow-action' },
      { value: '--export', valueLabel: '<id>', descriptionKey: 'sp.slash.workflows', action: 'export', takesRemainder: true, outOfBand: true, exclusiveGroup: 'workflow-action' },
      { value: '--import', descriptionKey: 'sp.slash.workflows', action: 'import', outOfBand: true, exclusiveGroup: 'workflow-action', requires: '--file' },
      { value: '--file', descriptionKey: 'sp.slash.import_config_file', disallowPayload: true, requires: '--import' },
    ],
  },
  {
    value: '/teach',
    usage: '/teach [--start <name> | --end]',
    descriptionKey: 'sp.slash.teach',
    action: 'status',
    outOfBand: true,
    options: [
      { value: '--start', valueLabel: '<name>', descriptionKey: 'sp.slash.teach', action: 'start', takesRemainder: true, outOfBand: true, exclusiveGroup: 'teach-action' },
      { value: '--end', descriptionKey: 'sp.slash.teach', action: 'end', disallowPayload: true, outOfBand: true, exclusiveGroup: 'teach-action' },
    ],
  },
  { value: '/allow-api', usage: '/allow-api [prompt]', descriptionKey: 'sp.slash.allow_api', action: 'enable', acceptsPayload: true },
  { value: '/foreground', usage: '/foreground [prompt]', descriptionKey: 'sp.slash.foreground', action: 'enable', acceptsPayload: true },
  { value: '/dangerously-skip-permissions', usage: '/dangerously-skip-permissions [prompt]', descriptionKey: 'sp.slash.dangerously_skip_permissions', action: 'disable', acceptsPayload: true, outOfBand: true },
  { value: '/compact', usage: '/compact [prompt]', descriptionKey: 'sp.slash.compact', action: 'compact', acceptsPayload: true },
  { value: '/verbose', usage: '/verbose', descriptionKey: 'sp.slash.verbose', action: 'toggle', outOfBand: true },
  { value: '/reset', usage: '/reset', descriptionKey: 'sp.slash.reset', action: 'reset' },
  { value: '/print', usage: '/print', descriptionKey: 'sp.slash.print', action: 'print' },
  {
    value: '/screenshot',
    usage: '/screenshot [--full-page]',
    descriptionKey: 'sp.slash.screenshot',
    action: 'viewport',
    outOfBand: true,
    optionAliases: { '--full-screen': '--full-page' },
    options: [
      { value: '--full-page', descriptionKey: 'sp.slash.full_page_screenshot', action: 'full-page', outOfBand: false, disallowPayload: true },
    ],
  },
  {
    value: '/record',
    usage: '/record [--stop | --full-screen] [--hide-recording-indicator] [--transcribe]',
    descriptionKey: 'sp.slash.record',
    action: 'tab',
    options: [
      { value: '--stop', descriptionKey: 'sp.record.stop', action: 'stop', outOfBand: true, disallowPayload: true, conflicts: ['--full-screen', '--hide-recording-indicator', '--transcribe'] },
      { value: '--full-screen', descriptionKey: 'sp.slash.record_full_screen', action: 'full-screen', outOfBand: false, conflicts: ['--stop'] },
      { value: '--hide-recording-indicator', descriptionKey: 'sp.slash.record_hide_indicator', requires: '--full-screen', conflicts: ['--stop'] },
      { value: '--transcribe', descriptionKey: 'sp.slash.record_transcribe', conflicts: ['--stop'] },
    ],
  },
  {
    value: '/export',
    usage: '/export [--traces [--full] | --config]',
    descriptionKey: 'sp.slash.export',
    action: 'conversation',
    outOfBand: true,
    options: [
      { value: '--traces', descriptionKey: 'sp.slash.export_traces', action: 'traces', outOfBand: true, disallowPayload: true, exclusiveGroup: 'export-format' },
      { value: '--full', descriptionKey: 'sp.slash.export_traces_full', requires: '--traces', conflicts: ['--config'], disallowPayload: true },
      { value: '--config', descriptionKey: 'sp.slash.export_config', action: 'config', outOfBand: true, disallowPayload: true, exclusiveGroup: 'export-format' },
    ],
  },
  {
    value: '/import',
    usage: '/import [--replace] <json> | /import --file [--replace]',
    descriptionKey: 'sp.slash.import_config',
    action: 'json',
    acceptsPayload: true,
    options: [
      { value: '--file', descriptionKey: 'sp.slash.import_config_file', action: 'file', disallowPayload: true },
      { value: '--replace', descriptionKey: 'sp.slash.import_config_replace' },
    ],
  },
  { value: '/profile', usage: '/profile', descriptionKey: 'sp.slash.profile', action: 'toggle' },
  { value: '/vision', usage: '/vision', descriptionKey: 'sp.slash.vision', action: 'toggle' },
  { value: '/ask', usage: '/ask [prompt]', descriptionKey: 'sp.slash.ask', action: 'ask', acceptsPayload: true },
  { value: '/act', usage: '/act [prompt]', descriptionKey: 'sp.slash.act', action: 'act', acceptsPayload: true },
  { value: '/dev', usage: '/dev [prompt]', descriptionKey: 'sp.slash.dev', action: 'dev', acceptsPayload: true },
  { value: '/plan', usage: '/plan [prompt]', descriptionKey: 'sp.slash.plan', action: 'plan', acceptsPayload: true },
];
const SLASH_HELP_OPTION = {
  value: '--help',
  descriptionKey: 'sp.slash.help',
  action: 'help',
  outOfBand: true,
  disallowPayload: true,
};

function slashCommandOptions(command) {
  return [...(command?.options || []), SLASH_HELP_OPTION];
}

function slashCommandIsDiscoverable(command) {
  return command?.unsupported !== true;
}

function slashOptionIsDiscoverable(option) {
  return option?.unsupported !== true;
}

function slashOptionDescriptionHtml(command, option) {
  const description = escapeHtml(t(option.descriptionKey));
  if (command.value !== '/workflow' || !['--save', '--export', '--import'].includes(option.value)) {
    return description;
  }
  return `${description} <a href="https://webbrain.one/workflow-editor/" target="_blank" rel="noopener noreferrer">${escapeHtml(t('sp.slash.workflow_editor'))}</a>`;
}

function slashOptionIsAvailable(option, selectedValues, selectedGroups) {
  return slashOptionIsDiscoverable(option)
    && !selectedValues.has(option.value)
    && !selectedValues.has(SLASH_HELP_OPTION.value)
    && (option.value !== SLASH_HELP_OPTION.value || selectedValues.size === 0)
    && !(option.conflicts || []).some((value) => selectedValues.has(value))
    && (!option.exclusiveGroup || !selectedGroups.has(option.exclusiveGroup));
}

function findSlashCommand(value) {
  const needle = String(value || '').toLowerCase();
  return SLASH_COMMANDS.find((command) => command.value === needle) || null;
}

function parseSlashInvocation(value) {
  const text = String(value || '').trimStart();
  if (!text.startsWith('/')) return null;

  const commandToken = text.match(/^\S+/)?.[0] || '';
  const command = findSlashCommand(commandToken);
  if (!command) return { error: 'unknown-command', commandToken };

  const selectedOptions = [];
  const selectedValues = new Set();
  const selectedGroups = new Set();
  let payload = '';
  let valueOption = null;
  let rest = text.slice(commandToken.length).trimStart();

  while (rest) {
    if (!rest.startsWith('--')) {
      payload = rest;
      break;
    }

    const optionToken = rest.match(/^\S+/)?.[0] || '';
    if (optionToken === '--') {
      if (!command.acceptsPayload) {
        return { error: 'invalid-usage', command, commandToken };
      }
      payload = rest.slice(optionToken.length).trimStart();
      rest = '';
      break;
    }

    const flag = optionToken.toLowerCase();
    const optionValue = command.optionAliases?.[flag] || flag;
    const option = slashCommandOptions(command).find((candidate) => candidate.value === optionValue);
    if (!option || selectedValues.has(optionValue)) {
      return { error: 'invalid-usage', command, commandToken };
    }
    if (optionValue === SLASH_HELP_OPTION.value ? selectedOptions.length > 0 : selectedValues.has(SLASH_HELP_OPTION.value)) {
      return { error: 'invalid-usage', command, commandToken };
    }
    if (option.exclusiveGroup && selectedGroups.has(option.exclusiveGroup)) {
      return { error: 'invalid-usage', command, commandToken };
    }

    selectedOptions.push(option);
    selectedValues.add(optionValue);
    if (option.exclusiveGroup) selectedGroups.add(option.exclusiveGroup);
    rest = rest.slice(optionToken.length).trimStart();

    if (option.takesRemainder) {
      valueOption = option;
      if (rest.startsWith('--')) {
        const nextToken = rest.match(/^\S+/)?.[0] || '';
        if (nextToken !== '--') {
          return { error: 'invalid-usage', command, commandToken };
        }
        rest = rest.slice(nextToken.length).trimStart();
      }
      payload = rest;
      rest = '';
      break;
    }
  }

  if (valueOption && !valueOption.optionalValue && !payload) {
    return { error: 'invalid-usage', command, commandToken };
  }
  if (payload && !valueOption && !command.acceptsPayload) {
    return { error: 'invalid-usage', command, commandToken };
  }
  if (payload && selectedOptions.some((option) => option.disallowPayload)) {
    return { error: 'invalid-usage', command, commandToken };
  }
  if (selectedOptions.some((option) => option.requires && !selectedValues.has(option.requires))) {
    return { error: 'invalid-usage', command, commandToken };
  }
  if (selectedOptions.some((option) => (option.conflicts || []).some((value) => selectedValues.has(value)))) {
    return { error: 'invalid-usage', command, commandToken };
  }

  const actionOption = selectedOptions.find((option) => option.action);
  const unsupportedOption = selectedOptions.find((option) => option.unsupported);
  return {
    command,
    action: actionOption?.action || command.action,
    options: selectedOptions,
    optionValues: selectedValues,
    payload,
    unsupported: command.unsupported === true || !!unsupportedOption,
    unsupportedUsage: unsupportedOption?.unsupportedUsage || command.usage,
  };
}

function slashInvocationIsOutOfBand(invocation) {
  if (!invocation) return false;
  if (invocation.error || invocation.unsupported) return true;
  const actionOption = invocation.options.find((option) => option.action);
  return (actionOption?.outOfBand ?? invocation.command.outOfBand) === true;
}

function buildSlashCommandHelpHtml() {
  const lines = [`<strong>${escapeHtml(t('sp.slash.commands_label'))}</strong>`];
  for (const command of SLASH_COMMANDS.filter(slashCommandIsDiscoverable)) {
    lines.push(`<code>${escapeHtml(command.usage)}</code> — ${escapeHtml(t(command.descriptionKey))}`);
    for (const option of (command.options || []).filter(slashOptionIsDiscoverable)) {
      const value = `${option.value}${option.valueLabel ? ` ${option.valueLabel}` : ''}`;
      lines.push(`&nbsp;&nbsp;<code>${escapeHtml(value)}</code> — ${slashOptionDescriptionHtml(command, option)}`);
    }
  }
  const shortcuts = t('sp.help.shortcuts_html');
  if (shortcuts && shortcuts !== 'sp.help.shortcuts_html') {
    lines.push('', shortcuts);
  }
  return lines.join('<br>');
}

function buildSlashCommandDetailHtml(command) {
  if (!command) return buildSlashCommandHelpHtml();
  const lines = [
    `<strong><code>${escapeHtml(command.value)}</code></strong>`,
    `<code>${escapeHtml(command.usage)}</code> — ${escapeHtml(t(command.descriptionKey))}`,
  ];
  for (const option of (command.options || []).filter(slashOptionIsDiscoverable)) {
    const value = `${option.value}${option.valueLabel ? ` ${option.valueLabel}` : ''}`;
    lines.push(`&nbsp;&nbsp;<code>${escapeHtml(value)}</code> — ${slashOptionDescriptionHtml(command, option)}`);
  }
  return lines.join('<br>');
}

// Hidden run-capture suffixes. These deliberately stay out of SLASH_COMMANDS,
// autocomplete, and /help: they modify a normal prompt instead of acting as
// standalone commands. Examples:
//   Update the checkout form /record
//   Test the menu /screenshot --save-as menu-test.png
function parseTrailingRunCaptureDirective(value) {
  const text = String(value || '').trim();
  const match = /(?:^|[ \t\r\n])(\/record|\/screenshot)(?:[ \t]+(--save-as)(?:[ \t]+([^\r\n]+))?)?[ \t]*$/i.exec(text);
  if (!match) return null;

  const prompt = text.slice(0, match.index).trimEnd();
  // Preserve the existing standalone /record and /screenshot behavior.
  if (!prompt) return null;

  const kind = match[1].slice(1).toLowerCase();
  if (!match[2]) return { kind, prompt, saveAs: null };

  const rawSaveAs = String(match[3] || '').trim();
  if (!rawSaveAs) return { kind, prompt, saveAs: null, error: 'missing-save-as' };

  const quote = rawSaveAs[0];
  let saveAs = rawSaveAs;
  if (quote === '"' || quote === "'") {
    if (rawSaveAs.length < 2 || rawSaveAs.at(-1) !== quote) {
      return { kind, prompt, saveAs: null, error: 'invalid-save-as' };
    }
    saveAs = rawSaveAs.slice(1, -1).trim();
  }
  if (!saveAs) return { kind, prompt, saveAs: null, error: 'missing-save-as' };
  return { kind, prompt, saveAs };
}

function trailingRunCaptureUsage(kind) {
  return `/${kind === 'record' ? 'record' : 'screenshot'} [--save-as <filename>]`;
}

function sanitizeRunCaptureSaveAs(value) {
  const filename = String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .split(/[\\/]/)
    .pop()
    .trim()
    .replace(/[<>:"|?*]/g, '-')
    .replace(/[. ]+$/g, '');
  if (!filename || filename === '.' || filename === '..') return '';
  return filename.slice(0, 180);
}

function runCaptureTimestamp(date = new Date()) {
  return date.toISOString().replace(/[:.]/g, '-').replace(/T/, '_').slice(0, 19);
}

function buildRunScreenshotFilenames(saveAs, date = new Date()) {
  const requested = sanitizeRunCaptureSaveAs(saveAs);
  const stem = (requested.replace(/\.png$/i, '') || `webbrain-run-${runCaptureTimestamp(date)}`).slice(0, 170);
  return {
    before: `${stem}-before.png`,
    after: `${stem}-after.png`,
  };
}

function buildRunRecordingFilename(saveAs) {
  const requested = sanitizeRunCaptureSaveAs(saveAs);
  if (!requested) return null;
  const stem = requested.replace(/\.webm$/i, '').replace(/[. ]+$/g, '') || 'webbrain-recording';
  return `${stem.slice(0, 175)}.webm`;
}

function showSlashInvocationError(invocation) {
  if (invocation?.error === 'unknown-command') {
    showComposerToast(t('sp.slash.unknown_command', { command: invocation.commandToken }), { duration: 5000 });
    return;
  }
  if (invocation?.unsupported) {
    showComposerToast(t('sp.slash.unsupported', { usage: invocation.unsupportedUsage }), { duration: 5000 });
    return;
  }
  showComposerToast(t('sp.slash.invalid_usage', { usage: invocation?.command?.usage || '/help' }), { duration: 5000 });
}

const SLASH_COMMAND_OPTION_ID_PREFIX = 'slash-command-option-';
const BUSY_SLASH_NOTICE_COOLDOWN_MS = 3000;
let placeholderRotationIndex = 0;
let placeholderRotationTimer = null;
// Tab Recorder (v7.4) — recording is user-driven via slash commands. Both
// capture paths show this live red banner unless full-screen recording opts out
// with `--hide-recording-indicator`.
const recordingBanner = document.getElementById('recording-banner');
const recordingTimerEl = document.getElementById('recording-timer');
const recordingStopBtn = document.getElementById('btn-recording-stop');

let currentTabId = null;
let renderedTabId = null;
const historyRecoveryTabs = new Set();
let tabSwitchTransitionId = null;
let tabSwitchGeneration = 0;
let queuedTabSwitchMessages = [];
const pendingAttachmentsByTab = new Map(); // tabId -> [{ kind: 'image'|'document'|'text', name, dataUrl?, textContent? }]
const attachmentReadCountsByTab = new Map();
const attachmentGenerationByTab = new Map();
let isProcessing = false;
let currentAssistantEl = null;
let verboseMode = false;
let compactProgressVisible = true;
let agentMode = 'ask'; // 'ask' | 'act' | 'dev'
// Mode selection is Automatic by default: the composer sends "auto" and the
// agent routes each turn (src/*/src/agent/auto-mode.js); slash commands and
// the mode shortcuts choose a mode for one message. Ask, Act or Dev chosen in
// the "!" menu is kept for the tab's chat (composer-mode-pin.js) and turns
// Automatic off until a new chat. The standalone window always stays in Ask.
let autoModeSelection = !isStandaloneWindow;
const composerModePins = createComposerModePins(() => chrome.storage?.session);
// Set once the "!" menu's controls exist; run-state changes may render it earlier.
let composerModePickerReady = false;
// The latest pick wins over an older one still waiting on its checks.
let composerModePickGeneration = 0;
// A provider change during a run is checked against the kept mode when it ends.
let composerModePinCheckPending = false;
let abortRequested = false;
const awaitingPlanReviewTabs = new Set();
const processingTabs = new Set();
const abortRequestedTabs = new Set();
const clearingConversationTabs = new Set();
const selectionGroundingByTab = new Map();
let newConversationConfirmationState = null;
const localRunRequestIds = new Map();
const submittedClarificationIds = new Set();
const localRunFollowers = new Map();
const cancelledRunRecoveryRequestIds = new Set();
const conversationClearFollowerCancellationRequestIds = new Set();
const adoptedRunRecoveryRequestIds = new Set();
const clearedConversationRunRequestIds = new Set();
const failedConversationClearRecoveryTabs = new Set();
let recommendationsRequestId = 0;
let providerSelectionRequestId = 0;
let providerTestRequestId = 0;
let selectedProviderId = 'webbrain_cloud';
let standaloneWebgpuEnabled = false;
let standaloneWebgpuReady = false;
let standaloneWebgpuActive = false;
const standaloneRagReadinessRoot = document.getElementById('standalone-rag-readiness');
const standaloneRagReadiness = isStandaloneWindow && standaloneRagReadinessRoot
  ? createOfflineRagReadinessController({
    root: standaloneRagReadinessRoot,
    manageHref: 'emergency-box.html',
    getGenerationStatus: () => standaloneWebgpuEnabled
      ? (standaloneWebgpuReady ? 'ready' : 'model-missing')
      : 'unavailable',
  })
  : null;
standaloneRagReadinessRoot?.classList.add('hidden');
let recommendedActionsCollapsed = false;
let slashCommandMatches = [];
let slashCommandSelectedIndex = 0;
let busySlashNoticeLastShownAt = 0;
let composerToastTimer = null;
let retryPayloadSeq = 0;
const RETRY_PAYLOAD_RETENTION_MS = 30_000;
const activeChatPayloadsByTab = new Map();
const retryAttachmentPayloads = new Map();
const retryAttachmentIdsByTab = new Map();
const retryPayloadByAssistant = new WeakMap();
const retryPayloadExpiryTimers = new WeakMap();

function rememberRetryPayloadForAssistant(assistantEl, retryPayload) {
  if (!assistantEl || !retryPayload) return;
  const previousTimer = retryPayloadExpiryTimers.get(assistantEl);
  if (previousTimer != null) clearTimeout(previousTimer);
  retryPayloadByAssistant.set(assistantEl, {
    ...retryPayload,
    attachments: Array.isArray(retryPayload.attachments)
      ? retryPayload.attachments.slice()
      : [],
  });
  const expiryTimer = setTimeout(() => {
    retryPayloadByAssistant.delete(assistantEl);
    retryPayloadExpiryTimers.delete(assistantEl);
  }, RETRY_PAYLOAD_RETENTION_MS);
  retryPayloadExpiryTimers.set(assistantEl, expiryTimer);
}

function setTabProcessing(tabId, processing) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  const effectiveProcessing = !!processing || failedConversationClearRecoveryTabs.has(numericTabId);
  if (effectiveProcessing) processingTabs.add(numericTabId);
  else processingTabs.delete(numericTabId);
  if (sameTabId(currentTabId, numericTabId)) {
    isProcessing = effectiveProcessing;
    renderComposerModePicker();
    if (!effectiveProcessing && composerModePinCheckPending) void revalidateComposerModePin();
    syncSelectionScopeRestoreAvailability();
    if (typeof syncFailureRecoveryButtons === 'function') syncFailureRecoveryButtons();
    if (!effectiveProcessing && typeof expireGuardSupervisionChoices === 'function') {
      expireGuardSupervisionChoices(numericTabId);
    }
    if (typeof updateActWarning === 'function') updateActWarning();
  }
}

function isTabProcessing(tabId) {
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId) && processingTabs.has(numericTabId);
}

function setConversationClearInProgress(tabId, clearing) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  if (clearing) clearingConversationTabs.add(numericTabId);
  else clearingConversationTabs.delete(numericTabId);
  if (sameTabId(currentTabId, numericTabId)) syncSendButtonState();
}

function isConversationClearInProgress(tabId = currentTabId) {
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId) && clearingConversationTabs.has(numericTabId);
}

function isSelectionGroundedForTab(tabId = currentTabId) {
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId) && selectionGroundingByTab.has(numericTabId);
}

function selectionGroundingForTab(tabId = currentTabId) {
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId)
    ? normalizeSelectionSourceGrounding(selectionGroundingByTab.get(numericTabId))
    : '';
}

function rejectSelectionScopedMode(mode, tabId = currentTabId, sourceGrounding = null) {
  if (mode !== 'act' && mode !== 'dev') return false;
  if (!normalizeSelectionSourceGrounding(sourceGrounding)
      && !isSelectionGroundedForTab(tabId)) return false;
  showComposerToast(t('sp.selection_scope.description'), { duration: 5000 });
  return true;
}

function syncSelectionScopeRestoreAvailability() {
  if (!selectionScopeRestoreBtn) return;
  selectionScopeRestoreBtn.disabled = !isSelectionGroundedForTab(currentTabId)
    || isTabProcessing(currentTabId);
}

function syncSelectionScopeUi() {
  const scoped = isSelectionGroundedForTab(currentTabId);
  const sourceGrounding = selectionGroundingForTab(currentTabId);
  selectionScopeBannerEl?.classList.toggle('hidden', !scoped);
  syncSelectionScopeRestoreAvailability();
  if (selectionScopeTitleEl) {
    selectionScopeTitleEl.textContent = t(sourceGrounding === SELECTION_CONTEXT_SOURCE_GROUNDING
      ? 'sp.selection_scope.context_title'
      : 'sp.selection_scope.title');
  }
  if (selectionScopeDescriptionEl) {
    selectionScopeDescriptionEl.textContent = t(sourceGrounding === SELECTION_CONTEXT_SOURCE_GROUNDING
      ? 'sp.selection_scope.context_description'
      : 'sp.selection_scope.description');
  }
  for (const button of [modeActBtn, modeDevBtn]) {
    if (!button) continue;
    button.classList.toggle('selection-scope-unavailable', scoped);
    button.setAttribute('aria-disabled', scoped ? 'true' : 'false');
    button.title = scoped
      ? t('sp.selection_scope.description')
      : t(button === modeActBtn ? 'sp.mode.act.title' : 'sp.mode.dev.title');
  }
  if (scoped && agentMode !== 'ask') {
    // Act and Dev are unavailable in a selection scope; a kept mode drops to Ask.
    if (composerModePinForCurrentTab()) setComposerModePinForTab(currentTabId, 'ask');
    else setMode('ask');
  } else resetInputPlaceholderRotation();
  syncSelectionScopeDividers();
}

function syncSelectionScopeDividers() {
  messagesEl?.querySelectorAll('.selection-scope-divider').forEach((divider) => {
    const sourceGrounding = normalizeSelectionSourceGrounding(divider.dataset.sourceGrounding);
    const key = sourceGrounding === SELECTION_CONTEXT_SOURCE_GROUNDING
      ? 'sp.selection_scope.context_title'
      : 'sp.selection_scope.title';
    divider.querySelector('.selection-scope-divider-label').textContent = t(key);
    divider.setAttribute('aria-label', t(key));
  });
}

function addSelectionScopeDivider(messageEl, sourceGrounding) {
  const normalized = normalizeSelectionSourceGrounding(sourceGrounding);
  if (!messageEl || !normalized || !messagesEl) return;
  const divider = document.createElement('div');
  divider.className = 'selection-scope-divider';
  divider.dataset.sourceGrounding = normalized;
  divider.setAttribute('role', 'separator');
  const label = document.createElement('span');
  label.className = 'selection-scope-divider-label';
  divider.appendChild(label);
  messageEl.before(divider);
  syncSelectionScopeDividers();
}

function setSelectionGroundedForTab(
  tabId,
  grounded,
  sourceGrounding = SELECTION_ONLY_SOURCE_GROUNDING,
) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  const normalizedSourceGrounding = grounded
    ? normalizeSelectionSourceGrounding(sourceGrounding) || SELECTION_ONLY_SOURCE_GROUNDING
    : '';
  const changed = selectionGroundingForTab(numericTabId) !== normalizedSourceGrounding;
  if (normalizedSourceGrounding) selectionGroundingByTab.set(numericTabId, normalizedSourceGrounding);
  else selectionGroundingByTab.delete(numericTabId);
  if (changed && sameTabId(currentTabId, numericTabId)) syncSelectionScopeUi();
}

function applyConversationScopeState(tabId, state) {
  if (!state || !Object.prototype.hasOwnProperty.call(state, 'sourceGrounding')) return;
  const sourceGrounding = normalizeSelectionSourceGrounding(state.sourceGrounding);
  setSelectionGroundedForTab(
    tabId,
    !!sourceGrounding,
    sourceGrounding,
  );
}

function reconcileFailedSelectionGroundedStart(tabId, {
  sourceGrounding,
  selectionGroundedBeforeSend,
  accepted,
}) {
  if (accepted || (!sourceGrounding && !selectionGroundedBeforeSend)) return;
  void restoreActiveRunState(tabId);
}

function settleNewConversationConfirmation(confirmed, { restoreFocus = true } = {}) {
  const state = newConversationConfirmationState;
  if (!state) return;
  newConversationConfirmationState = null;
  newConversationConfirmEl?.classList.add('hidden');
  if (appEl) appEl.inert = state.appWasInert;
  if (restoreFocus && state.previouslyFocusedElement?.isConnected
      && typeof state.previouslyFocusedElement.focus === 'function') {
    state.previouslyFocusedElement.focus({ preventScroll: true });
  }
  state.resolve(!!confirmed);
}

function requestNewConversationConfirmation(tabId) {
  if (newConversationConfirmationState || !appEl || !newConversationConfirmEl
      || !newConversationConfirmCancelBtn || !newConversationConfirmAcceptBtn) {
    return Promise.resolve(false);
  }

  let resolveConfirmation;
  const promise = new Promise((resolve) => {
    resolveConfirmation = resolve;
  });
  newConversationConfirmationState = {
    tabId: Number(tabId),
    promise,
    resolve: resolveConfirmation,
    appWasInert: appEl.inert,
    previouslyFocusedElement: document.activeElement,
  };

  applyDOMTranslations(newConversationConfirmEl);
  appEl.inert = true;
  newConversationConfirmEl.classList.remove('hidden');
  newConversationConfirmCancelBtn.focus({ preventScroll: true });
  return promise;
}

function handleNewConversationConfirmKeydown(event) {
  if (!newConversationConfirmationState) return false;

  if (event.key === 'Escape') {
    event.preventDefault();
    settleNewConversationConfirmation(false);
  } else if (event.key === 'Tab') {
    const focusable = Array.from(newConversationConfirmEl.querySelectorAll(
      '[data-new-conversation-confirm-action]:not([disabled])',
    ));
    if (!focusable.length) {
      event.preventDefault();
      newConversationConfirmEl.focus({ preventScroll: true });
    } else {
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;
      if (event.shiftKey && (activeElement === first || !newConversationConfirmEl.contains(activeElement))) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && (activeElement === last || !newConversationConfirmEl.contains(activeElement))) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  }

  event.stopImmediatePropagation();
  return true;
}

document.addEventListener('keydown', handleNewConversationConfirmKeydown, true);
newConversationConfirmCancelBtn?.addEventListener('click', () => {
  settleNewConversationConfirmation(false);
});
newConversationConfirmAcceptBtn?.addEventListener('click', () => {
  settleNewConversationConfirmation(true);
});
newConversationConfirmEl?.addEventListener('click', (event) => {
  if (event.target === newConversationConfirmEl) settleNewConversationConfirmation(false);
});

function setTabAbortRequested(tabId, requested) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  if (requested) abortRequestedTabs.add(numericTabId);
  else abortRequestedTabs.delete(numericTabId);
  if (sameTabId(currentTabId, numericTabId)) abortRequested = !!requested;
}

function isTabAbortRequested(tabId) {
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId) && abortRequestedTabs.has(numericTabId);
}

function syncCurrentTabRunFlags() {
  const numericTabId = Number(currentTabId);
  isProcessing = Number.isFinite(numericTabId) && processingTabs.has(numericTabId);
  abortRequested = Number.isFinite(numericTabId) && abortRequestedTabs.has(numericTabId);
  renderComposerModePicker();
}

function createRunRequestId(tabId) {
  return `req_${tabId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
const {
  acceptContextMenuPrompt,
  drainQueuedContextMenuPrompts,
  hasQueuedForTab: hasQueuedContextMenuPromptForTab,
  consumePendingContextMenuPrompt,
  clearQueuedForTab,
  holdQueuedForTab: holdQueuedContextMenuPromptsForTab,
  getHeldForTab: getHeldContextMenuPromptsForTab,
  runHeldPrompt: runHeldContextMenuPrompt,
  deleteHeldPrompt: deleteHeldContextMenuPrompt,
} = createContextMenuPromptHandler({
  getCurrentTabId: () => currentTabId,
  getIsProcessing: () => isProcessing || isConversationClearInProgress(),
  // "auto" makes context-menu and selection prompts send as Ask, as in Manual.
  // A mode kept in the "!" menu does not apply to them either.
  getAgentMode: () => (isStandaloneWindow ? agentMode : 'auto'),
  setMode,
  getInputEl: () => inputEl,
  autoResizeInput,
  sendMessage,
  sendToBackground,
  getIsDocumentVisible: () => document.visibilityState !== 'hidden',
  onHeldPromptsChange: (tabId) => {
    if (tabId == null || sameTabId(currentTabId, tabId)) renderQueuedComposerMessages();
  },
});
// A task typed into the WebBrain new tab arrives through extension storage:
// Ask and Act both run immediately (Act still goes through Plan before Act when it is on).
const newtabHandoff = createNewtabHandoff({
  storage: chrome.storage.local,
  onChanged: chrome.storage.onChanged,
  getCurrentTabId: () => currentTabId,
  // Ask from the new tab is for the full-page chat; a panel open beside that tab must leave it.
  receiver: isTabChat ? NEWTAB_HANDOFF_TARGET_TAB_CHAT : NEWTAB_HANDOFF_TARGET_PANEL,
  getIsProcessing: () => isProcessing,
  getIsBlocked: () => isConversationClearInProgress(),
  getIsDocumentVisible: () => document.visibilityState !== 'hidden',
  setMode,
  ensureActMode,
  getInputEl: () => inputEl,
  autoResizeInput,
  sendMessage,
});
newtabHandoff.watch();
// Completion sound is enabled by default.
let notifySoundEnabled = true;
let notifyAudio = null;
chrome.storage.local.get('notifySound').then((stored) => {
  if (stored && stored.notifySound === false) notifySoundEnabled = false;
}).catch(() => {});
chrome.storage.onChanged.addListener((changes) => {
  if (changes.notifySound) {
    notifySoundEnabled = changes.notifySound.newValue !== false;
  }
});

// Act-mode risk banner is only meaningful when the permission gate is OFF.
// With "Ask before consequential actions" ON (the default) the user is
// prompted per consequential action, so the standing banner is redundant —
// only surface it in Act mode when the gate is disabled.
const PERMISSION_GATE_KEY = 'askBeforeConsequentialActions';
const ACT_WARNING_DISMISSED_KEY = 'actWarningDismissed';
const PERMISSION_EDUCATION_KEY = 'permissionPromptEducation';
const PERMISSION_EDUCATION_THRESHOLD = 2;
let askBeforeConsequential = true; // gate ON by default
// Prompts are off when either switch is: the stored setting, or the
// browser-session one the permission card's skip dialog can set.
let permissionGateStoredOff = false;
let permissionGateSessionOff = false;
let actWarningDismissed = false;
let actWarningPreferenceLoaded = false;
let permissionEducationState = { promptCount: 0, hintShown: false };

function normalizePermissionEducationState(value) {
  return {
    promptCount: Math.max(0, Math.floor(Number(value?.promptCount) || 0)),
    hintShown: value?.hintShown === true,
  };
}

const permissionEducationReady = chrome.storage.local.get(PERMISSION_EDUCATION_KEY).then((stored) => {
  permissionEducationState = normalizePermissionEducationState(stored?.[PERMISSION_EDUCATION_KEY]);
  updateInputPlaceholder();
}).catch(() => {});

function persistPermissionEducationState() {
  return chrome.storage.local.set({
    [PERMISSION_EDUCATION_KEY]: permissionEducationState,
  }).catch(() => {});
}

function normalizePermissionSkipTabId(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function permissionSkipCommandContextFromCard(card) {
  const composerTabId = normalizePermissionSkipTabId(currentTabId);
  const targetTabId = normalizePermissionSkipTabId(
    card?.dataset?.scheduledTabId ?? card?.dataset?.tabId,
  );
  const clarifyId = String(card?.dataset?.clarifyId || '');
  if (composerTabId == null || targetTabId == null || !clarifyId) return null;
  return { composerTabId, targetTabId, clarifyId };
}

function isPermissionSkipCommandDraft(text) {
  return /^\/dangerously-skip-permissions(?:\s|$)/i.test(String(text || '').trimStart());
}

function permissionSkipCommandContextForDraft(tabId, text) {
  const numericTabId = normalizePermissionSkipTabId(tabId);
  if (numericTabId == null || !isPermissionSkipCommandDraft(text)) return null;
  return permissionSkipCommandContextsByTab.get(numericTabId) || null;
}

function insertPermissionSkipCommand(card) {
  if (!inputEl) return;
  if (inputEl.value.trim()) {
    showComposerToast(t('sp.perm.skip_hint_draft'), { duration: 5000 });
    inputEl.focus();
    return;
  }
  const command = '/dangerously-skip-permissions';
  const context = permissionSkipCommandContextFromCard(card);
  if (context) permissionSkipCommandContextsByTab.set(context.composerTabId, context);
  resetComposerHistoryNavigation(currentTabId);
  inputEl.value = command;
  inputEl.setSelectionRange(command.length, command.length);
  autoResizeInput();
  updateSlashCommandAutocomplete();
  syncSendButtonState();
  inputEl.focus();
}

function bindPermissionEducationAction(btn) {
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = 'true';
  btn.addEventListener('click', () => insertPermissionSkipCommand(btn.closest('.clarify-card')));
}

async function maybeShowPermissionEducationHint(card) {
  await permissionEducationReady;
  if (!askBeforeConsequential || !card) return;

  permissionEducationState = {
    ...permissionEducationState,
    promptCount: Math.min(
      PERMISSION_EDUCATION_THRESHOLD,
      permissionEducationState.promptCount + 1,
    ),
  };
  updateInputPlaceholder();

  const shouldShow = !permissionEducationState.hintShown
    && permissionEducationState.promptCount >= PERMISSION_EDUCATION_THRESHOLD
    && card.isConnected
    && !card.classList.contains('clarify-answered');
  if (shouldShow) permissionEducationState = { ...permissionEducationState, hintShown: true };
  void persistPermissionEducationState();
  if (!shouldShow) return;

  const hint = document.createElement('div');
  hint.className = 'permission-education-hint';

  const copy = document.createElement('div');
  copy.className = 'permission-education-copy';
  copy.textContent = t('sp.perm.skip_hint');

  const action = document.createElement('button');
  action.type = 'button';
  action.className = 'permission-education-action';
  action.textContent = t('sp.perm.insert_skip_command');
  bindPermissionEducationAction(action);

  hint.append(copy, action);
  card.appendChild(hint);
  scrollToBottom();
}

function syncAskBeforeConsequential() {
  askBeforeConsequential = !(permissionGateStoredOff || permissionGateSessionOff);
  updateActWarning();
  updateInputPlaceholder();
  renderPermissionGateControl();
}

// storage.session ends with the browser, so a "this session only" skip
// cannot outlive it. A missing storage.session rejects instead of throwing.
function writePermissionGateSessionOff(off) {
  return Promise.resolve().then(() => (off
    ? chrome.storage.session.set({ [PERMISSION_GATE_SESSION_OFF_KEY]: true })
    : chrome.storage.session.remove(PERMISSION_GATE_SESSION_OFF_KEY)));
}

// --- "Dangerously skip permissions" dialog (opened from a permission card) ---
// Turns the permission gate off for this browser session or for good (the
// stored setting /dangerously-skip-permissions also writes), then allows the
// card that opened it and the tab's other waiting permission cards. Closing
// the dialog leaves the card waiting for an answer.
const permissionSkipDialogEl = document.getElementById('permission-skip-dialog');
const permissionSkipDialogCloseBtn = document.getElementById('permission-skip-dialog-close');
let permissionSkipDialogState = null;

function bindPermissionSkipButton(btn, card, tabId, clarifyId) {
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = 'true';
  btn.addEventListener('click', () => openPermissionSkipDialog(card, tabId, clarifyId));
}

function openPermissionSkipDialog(card, tabId, clarifyId) {
  if (permissionSkipDialogState || newConversationConfirmationState || !appEl || !permissionSkipDialogEl) return;
  if (!card?.isConnected || card.classList.contains('clarify-answered')) return;
  permissionSkipDialogState = {
    card,
    tabId,
    clarifyId,
    appWasInert: appEl.inert,
    previouslyFocusedElement: document.activeElement,
  };
  applyDOMTranslations(permissionSkipDialogEl);
  appEl.inert = true;
  permissionSkipDialogEl.classList.remove('hidden');
  permissionSkipDialogCloseBtn?.focus({ preventScroll: true });
}

function closePermissionSkipDialog({ restoreFocus = true } = {}) {
  const state = permissionSkipDialogState;
  if (!state) return null;
  permissionSkipDialogState = null;
  permissionSkipDialogEl?.classList.add('hidden');
  if (appEl) appEl.inert = state.appWasInert;
  if (restoreFocus) {
    const opener = state.previouslyFocusedElement;
    if (opener?.isConnected && opener !== document.body && typeof opener.focus === 'function') {
      opener.focus({ preventScroll: true });
    } else {
      inputEl?.focus({ preventScroll: true });
    }
  }
  return state;
}

async function skipPermissionsFromDialog(scope) {
  const state = permissionSkipDialogState;
  if (!state || state.busy) return;
  // The dialog stays up, its choices disabled, until the switch is saved: a
  // second click must not reach the card underneath it.
  state.busy = true;
  const choices = [...(permissionSkipDialogEl?.querySelectorAll('[data-permission-skip-scope]') || [])];
  choices.forEach((btn) => { btn.disabled = true; });
  let failure = null;
  try {
    if (scope === 'session') {
      await writePermissionGateSessionOff(true);
      permissionGateSessionOff = true;
    } else {
      await chrome.storage.local.set({ [PERMISSION_GATE_KEY]: false });
      permissionGateStoredOff = true;
    }
  } catch (error) {
    failure = error;
  }
  choices.forEach((btn) => { btn.disabled = false; });
  if (permissionSkipDialogState === state) closePermissionSkipDialog({ restoreFocus: !!failure });
  if (failure) {
    // Nothing was switched off, so the card stays for the user to answer.
    showComposerToast(t('sp.error_prefix', { msg: failure?.message || String(failure) }), { duration: 5000 });
    return;
  }
  syncAskBeforeConsequential();
  // The card the user clicked is answered as their own choice; the agent
  // re-reads the gate after it, so the rest of the run is not asked again.
  // A chat that was rendered again since shows a copy of the card: answer that.
  const card = state.card.isConnected ? state.card
    : document.querySelector(`.clarify-card[data-permission="1"][data-clarify-id="${CSS.escape(String(state.clarifyId))}"]`) || state.card;
  submitClarify(card, state.tabId, state.clarifyId, 'once', 'option');
  resolvePendingPermissionPromptsForTab(state.tabId);
  // The notice goes to the chat that showed the card (a scheduled task's card
  // belongs to another tab) and says how long prompts stay off: a stored
  // "off" outlives the browser session.
  addPersistentSlashMessage(systemHtml(t(permissionGateStoredOff
    ? 'sp.permissions.disabled_html'
    : 'sp.permissions.disabled_session_html')));
  inputEl?.focus({ preventScroll: true });
}

function handlePermissionSkipDialogKeydown(event) {
  if (!permissionSkipDialogState) return false;
  if (event.key === 'Escape') {
    event.preventDefault();
    closePermissionSkipDialog();
  } else if (event.key === 'Tab') {
    const focusable = Array.from(permissionSkipDialogEl.querySelectorAll('[data-permission-skip-action]:not([disabled])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const activeElement = document.activeElement;
    if (!first) {
      event.preventDefault();
      permissionSkipDialogEl.focus({ preventScroll: true });
    } else if (event.shiftKey && (activeElement === first || activeElement === permissionSkipDialogEl
        || !permissionSkipDialogEl.contains(activeElement))) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && (activeElement === last || !permissionSkipDialogEl.contains(activeElement))) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }
  event.stopImmediatePropagation();
  return true;
}

document.addEventListener('keydown', handlePermissionSkipDialogKeydown, true);
permissionSkipDialogCloseBtn?.addEventListener('click', () => closePermissionSkipDialog());
permissionSkipDialogEl?.querySelectorAll('[data-permission-skip-scope]').forEach((btn) => {
  btn.addEventListener('click', () => { void skipPermissionsFromDialog(btn.dataset.permissionSkipScope); });
});
permissionSkipDialogEl?.addEventListener('click', (event) => {
  if (event.target === permissionSkipDialogEl) closePermissionSkipDialog();
});

Promise.all([
  chrome.storage.local.get([PERMISSION_GATE_KEY, ACT_WARNING_DISMISSED_KEY]),
  Promise.resolve().then(() => chrome.storage.session.get(PERMISSION_GATE_SESSION_OFF_KEY)).catch(() => ({})),
]).then(([stored, session]) => {
  permissionGateStoredOff = stored?.[PERMISSION_GATE_KEY] === false;
  permissionGateSessionOff = session?.[PERMISSION_GATE_SESSION_OFF_KEY] === true;
  actWarningDismissed = stored?.[ACT_WARNING_DISMISSED_KEY] === true;
  actWarningPreferenceLoaded = true;
  syncAskBeforeConsequential();
}).catch(() => {});
chrome.storage.onChanged.addListener((changes) => {
  if (changes[PERMISSION_EDUCATION_KEY]) {
    permissionEducationState = normalizePermissionEducationState(
      changes[PERMISSION_EDUCATION_KEY].newValue,
    );
    updateInputPlaceholder();
  }
  if (changes[PERMISSION_GATE_KEY]) {
    permissionGateStoredOff = changes[PERMISSION_GATE_KEY].newValue === false;
    syncAskBeforeConsequential();
  }
  if (changes[PERMISSION_GATE_SESSION_OFF_KEY]) {
    permissionGateSessionOff = changes[PERMISSION_GATE_SESSION_OFF_KEY].newValue === true;
    syncAskBeforeConsequential();
  }
  if (changes[ACT_WARNING_DISMISSED_KEY]) {
    actWarningDismissed = changes[ACT_WARNING_DISMISSED_KEY].newValue === true;
    actWarningPreferenceLoaded = true;
    updateActWarning();
  }
});


// Composer switch for the same storage-backed gate as the permissions page and
// /dangerously-skip-permissions. Turning prompts off posts the command's
// persistent notice. A permission card already waiting is left for the user to
// answer: a display switch must never approve a pending action on its own.
const permissionGateMenu = document.getElementById('permission-gate-menu');
const permissionGateBtn = document.getElementById('btn-permission-gate');
const permissionGatePopover = document.getElementById('permission-gate-popover');
const permissionGateToggle = document.getElementById('toggle-permission-gate-panel');
const permissionGateOffNote = document.getElementById('permission-gate-off-note');
const permissionGateSettingsBtn = document.getElementById('btn-permission-gate-settings');
let permissionGateWriteQueue = Promise.resolve();

function renderPermissionGateControl() {
  const off = askBeforeConsequential === false;
  if (permissionGateToggle) permissionGateToggle.checked = !off;
  permissionGateOffNote?.classList.toggle('hidden', !off);
  if (!permissionGateBtn) return;
  permissionGateBtn.classList.toggle('is-gate-off', off);
  // The generic i18n pass re-reads these keys after a locale change.
  const key = off ? 'sp.permissions.button_off' : 'sp.permissions.button';
  const pin = composerModePinForCurrentTab();
  if (pin) {
    // The kept mode joins the label; the locale handlers render it again.
    delete permissionGateBtn.dataset.i18nTitle;
    delete permissionGateBtn.dataset.i18nAriaLabel;
    const label = t('sp.mode_picker.button_pinned', { mode: t(`sp.mode.${pin}`), permissions: t(key) });
    permissionGateBtn.title = label;
    permissionGateBtn.setAttribute('aria-label', label);
    return;
  }
  permissionGateBtn.dataset.i18nTitle = key;
  permissionGateBtn.dataset.i18nAriaLabel = key;
  permissionGateBtn.title = t(key);
  permissionGateBtn.setAttribute('aria-label', t(key));
}

// --- Mode picker in the "!" menu ---
// Automatic unless the user keeps Ask, Act or Dev for the tab's chat. The
// kept mode is the manual mode the composer sends (agentMode); Automatic's
// one-message slash commands and shortcuts still work on top of it.
const composerModeOptions = [...document.querySelectorAll('.composer-mode-option')];
const composerModeBadge = document.getElementById('composer-mode-badge');
const composerModeDesc = document.getElementById('composer-mode-desc');

// Mode checks still going (a pick waiting on its Act/Dev check, a restored
// or changed provider's check). A send waits for them before choosing its mode.
const composerModeTasks = new Set();
function trackComposerModeTask(task) {
  const tracked = Promise.resolve(task).catch(() => {}).finally(() => composerModeTasks.delete(tracked));
  composerModeTasks.add(tracked);
  return task;
}
async function settleComposerModeTasks() {
  for (let round = 0; round < 4 && composerModeTasks.size; round += 1) await Promise.allSettled([...composerModeTasks]);
}

function composerModePinForCurrentTab() {
  return isStandaloneWindow ? null : composerModePins.get(currentTabId);
}

function renderComposerModePicker() {
  if (!composerModePickerReady) return;
  const pin = composerModePinForCurrentTab();
  const current = pin || 'auto';
  // Like the mode shortcuts, the picker waits for the visible tab's run to
  // end: leaving Dev mid-run would drain diagnostics the run still reads.
  const busy = isProcessing;
  for (const option of composerModeOptions) {
    const on = option.dataset.composerMode === current;
    option.classList.toggle('active', on);
    option.setAttribute('aria-checked', String(on));
    option.tabIndex = on ? 0 : -1;
    option.disabled = busy;
  }
  if (composerModeDesc) {
    composerModeDesc.dataset.i18n = busy ? 'sp.mode_picker.busy' : 'sp.mode_picker.desc';
    composerModeDesc.textContent = t(composerModeDesc.dataset.i18n);
  }
  if (composerModeBadge) {
    composerModeBadge.hidden = !pin;
    if (pin) composerModeBadge.dataset.i18n = `sp.mode.${pin}`;
    else delete composerModeBadge.dataset.i18n;
    composerModeBadge.textContent = pin ? t(`sp.mode.${pin}`) : '';
  }
  if (permissionGateBtn) {
    permissionGateBtn.classList.toggle('has-mode-pin', !!pin);
    if (pin) permissionGateBtn.dataset.composerMode = pin;
    else delete permissionGateBtn.dataset.composerMode;
  }
  renderPermissionGateControl();
}

// Applies the visible tab's kept mode, or Automatic.
function syncComposerModeForCurrentTab() {
  if (isStandaloneWindow) return;
  const pin = composerModePinForCurrentTab();
  autoModeSelection = !pin;
  setMode(pin || 'ask', { pinned: true });
  renderComposerModePicker();
}

// On startup and tab switches: a reopened panel finds the tab's kept mode.
function restoreComposerModeForCurrentTab() {
  // A tab switch supersedes a pick still waiting on its checks, even when the
  // user comes back to the same tab before they finish.
  composerModePickGeneration += 1;
  syncComposerModeForCurrentTab();
  const tabId = currentTabId;
  if (isStandaloneWindow || tabId == null) return;
  trackComposerModeTask(composerModePins.load(tabId).then(() => {
    if (!sameTabId(currentTabId, tabId)) return null;
    syncComposerModeForCurrentTab();
    return revalidateComposerModePin();
  }));
}

async function restoreComposerModeBeforeSend(tabId) {
  if (isStandaloneWindow || tabId == null) return;
  const before = composerModePins.get(tabId);
  await composerModePins.load(tabId);
  if (sameTabId(currentTabId, tabId) && composerModePins.get(tabId) !== before) syncComposerModeForCurrentTab();
  // A pick or a provider check still going decides the mode first.
  await settleComposerModeTasks();
}

function setComposerModePinForTab(tabId, mode) {
  if (isStandaloneWindow || tabId == null) return;
  // Any change (a pick, a new chat, a recovered record, a selection scope, a
  // provider check) supersedes a pick still waiting on its checks.
  composerModePickGeneration += 1;
  const previous = composerModePins.get(tabId);
  void composerModePins.set(tabId, mode);
  // Leaving a kept Dev drains that tab's diagnostics, never another tab's.
  if (previous === 'dev' && mode !== 'dev') {
    sendToBackground('disable_dev_diagnostics', { tabId: Number(tabId) }).catch(() => {});
  }
  if (sameTabId(currentTabId, tabId)) syncComposerModeForCurrentTab();
}

function pickComposerMode(choice) {
  return trackComposerModeTask(pickComposerModeNow(choice));
}

async function pickComposerModeNow(choice) {
  if (isStandaloneWindow || isProcessing) return;
  const tabId = currentTabId;
  if (tabId == null) return;
  const pin = ['ask', 'act', 'dev'].includes(choice) ? choice : null;
  const generation = ++composerModePickGeneration;
  if (pin === composerModePinForCurrentTab()) return;
  // The same checks as the mode shortcuts: a selection scope, an in-browser
  // model or a Compact provider (Dev) keep the choice where it was.
  const allowed = pin === 'act' ? await ensureActMode({ switchMode: false })
    : pin === 'dev' ? await ensureDevMode({ switchMode: false })
      : true;
  // A later pick, a tab switch or a run that started meanwhile wins.
  if (generation !== composerModePickGeneration || !sameTabId(currentTabId, tabId) || isProcessing) return;
  if (!allowed) {
    renderComposerModePicker();
    return;
  }
  setComposerModePinForTab(tabId, pin);
}

// A kept Act or Dev that the active provider cannot run (an in-browser model,
// or a Compact provider for Dev) goes back to Auto, with the shortcut's notice.
// During a run the check waits for the run to end.
function revalidateComposerModePin() {
  return trackComposerModeTask(checkComposerModePin());
}

async function checkComposerModePin() {
  const tabId = currentTabId;
  const pin = composerModePinForCurrentTab();
  if (pin !== 'act' && pin !== 'dev') {
    composerModePinCheckPending = false;
    return;
  }
  if (isProcessing) {
    composerModePinCheckPending = true;
    return;
  }
  composerModePinCheckPending = false;
  const generation = composerModePickGeneration;
  const allowed = pin === 'act' ? await ensureActMode({ switchMode: false }) : await ensureDevMode({ switchMode: false });
  if (allowed || generation !== composerModePickGeneration || !sameTabId(currentTabId, tabId)
      || composerModePinForCurrentTab() !== pin) return;
  if (isProcessing) {
    composerModePinCheckPending = true;
    return;
  }
  composerModePickGeneration += 1;
  setComposerModePinForTab(tabId, null);
}

for (const option of composerModeOptions) {
  option.addEventListener('click', () => { void pickComposerMode(option.dataset.composerMode); });
}
// A radio group: the arrow keys move the choice, Home and End jump to the ends.
composerModeOptions[0]?.parentElement?.addEventListener('keydown', (event) => {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  if (isProcessing) return;
  const count = composerModeOptions.length;
  const index = Math.max(0, composerModeOptions.indexOf(document.activeElement));
  const rtl = document.documentElement.dir === 'rtl';
  const forward = event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
  const next = event.key === 'Home' ? 0
    : event.key === 'End' ? count - 1
      : (index + (forward ? 1 : -1) + count) % count;
  composerModeOptions[next].focus();
  void pickComposerMode(composerModeOptions[next].dataset.composerMode);
});

function setPermissionGateFromPanel(askBefore) {
  const write = permissionGateWriteQueue.then(async () => {
    const changed = askBeforeConsequential !== askBefore;
    await chrome.storage.local.set({ [PERMISSION_GATE_KEY]: askBefore });
    permissionGateStoredOff = !askBefore;
    // Turning prompts back on also ends a "this session only" skip.
    if (askBefore) {
      await writePermissionGateSessionOff(false).catch(() => {});
      permissionGateSessionOff = false;
    }
    syncAskBeforeConsequential();
    if (!changed) return;
    if (askBefore) showComposerToast(t('sp.permissions.enabled'));
    else addPersistentSlashMessage(systemHtml(t('sp.permissions.disabled_html')));
  });
  // A failed write leaves the switch showing the stored state.
  permissionGateWriteQueue = write.catch(() => renderPermissionGateControl());
  return write;
}

function closePermissionGatePopover() {
  if (!permissionGatePopover || permissionGatePopover.classList.contains('hidden')) return false;
  permissionGatePopover.classList.add('hidden');
  permissionGateBtn?.setAttribute('aria-expanded', 'false');
  return true;
}

async function openPermissionsSettingsPage() {
  const url = chrome.runtime.getURL('src/ui/settings.html#permissions');
  try {
    await chrome.tabs.create({ url });
  } catch {
    chrome.runtime.openOptionsPage();
  }
}

permissionGateBtn?.addEventListener('click', () => {
  const willOpen = permissionGatePopover?.classList.contains('hidden');
  if (willOpen) closeUiScalePopover();
  permissionGatePopover?.classList.toggle('hidden', !willOpen);
  permissionGateBtn.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) permissionGateToggle?.focus({ preventScroll: true });
});
permissionGateToggle?.addEventListener('change', () => {
  setPermissionGateFromPanel(permissionGateToggle.checked).catch(() => {});
});
permissionGateSettingsBtn?.addEventListener('click', () => {
  closePermissionGatePopover();
  void openPermissionsSettingsPage();
});
permissionGatePopover?.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  event.preventDefault();
  closePermissionGatePopover();
  permissionGateBtn?.focus();
});
document.addEventListener('click', (event) => {
  if (permissionGateMenu?.contains(event.target)) return;
  closePermissionGatePopover();
});
composerModePickerReady = true;
renderPermissionGateControl();
renderComposerModePicker();

// The lightning switch follows the browser-decision feature selected in Settings.
const V50_DECISION_BACKBONE_KEY = 'v50DecisionBackbone';
const WEBBRAIN_DEVICE_GUID_KEY = 'webbrainDeviceGuid';
const WEBBRAIN_SUBSCRIBE_URL = 'https://webbrain.one/subscribe';
const decisionBackboneKeys = [...DECISION_SETTINGS_KEYS, V50_DECISION_BACKBONE_KEY, 'strictSecretMode', WEBBRAIN_DEVICE_GUID_KEY];
const decisionBackboneBtn = document.getElementById('btn-decision-backbone');
const decisionBackboneSubscribe = document.getElementById('decision-backbone-subscribe');
let decisionBackboneRevision = 0;

async function renderDecisionBackboneControl() {
  if (!decisionBackboneBtn) return;
  const revision = ++decisionBackboneRevision;
  decisionBackboneBtn.disabled = true;
  const source = providerPickerSourceById.get(selectedProviderId) || selectedProviderId;
  const managed = ['webbrain_cloud', 'webbrain_cloud_max'].includes(source);
  const online = navigator.onLine !== false;
  let available = false;
  let active = false;
  let secretMode = false;
  let deviceGuid = '';
  try {
    const stored = await chrome.storage.local.get(decisionBackboneKeys);
    // Auto's on-device checks do not include browser actions. Explicit On and
    // managed Auto use the same browser capability resolver as the agent.
    const config = resolveDecisionConfig(stored, managed ? {} : null, { feature: 'browser' });
    secretMode = !!stored.strictSecretMode;
    available = managed && !secretMode && decisionFeatureEnabled(config, 'browser')
      && (config.local || online);
    active = available && browserDecisionBackboneRequested(stored);
    deviceGuid = String(stored[WEBBRAIN_DEVICE_GUID_KEY] || '');
  } catch { /* Missing storage or an invalid endpoint leaves the switch disabled. */ }
  if (revision !== decisionBackboneRevision) return;
  decisionBackboneBtn.classList.toggle('is-active', active);
  decisionBackboneBtn.setAttribute('aria-pressed', String(active));
  decisionBackboneBtn.disabled = !available;
  const base = t(active ? 'sp.decision_backbone.button_on' : 'sp.decision_backbone.button');
  const label = available ? base : `${base} — ${t('sp.decision_backbone.unavailable')}`;
  decisionBackboneBtn.title = label;
  decisionBackboneBtn.setAttribute('aria-label', label);
  // The bolt only ever lights up for a managed Compass provider, so with another
  // provider selected the popover carries the one click that changes it: the
  // device-bound subscribe page, the same link the quota card and Settings hand
  // out. Strict Secret mode and an offline browser refuse browser decisions
  // whatever the provider is, so no subscription is offered for those either.
  if (decisionBackboneSubscribe) {
    decisionBackboneSubscribe.hidden = managed || secretMode || !online;
    const subscribe = new URL(WEBBRAIN_SUBSCRIBE_URL);
    if (deviceGuid) subscribe.searchParams.set('client_reference_id', deviceGuid);
    decisionBackboneSubscribe.href = subscribe.toString();
  }
}

decisionBackboneBtn?.addEventListener('click', async () => {
  if (decisionBackboneBtn.disabled) return;
  const active = decisionBackboneBtn.getAttribute('aria-pressed') !== 'true';
  decisionBackboneBtn.disabled = true;
  try { await chrome.storage.local.set({ [V50_DECISION_BACKBONE_KEY]: active }); }
  catch { /* Render the persisted choice if the write failed. */ }
  await renderDecisionBackboneControl();
});

// The popover is hover-driven, but its subscribe link sits far to the side of
// the bolt: a pointer heading for the text leaves the switch's 28px box before
// it reaches the popover, and a pure-CSS hover closes the box on the way. The
// menu therefore pins the popover open while the pointer is over either of them
// and for a short grace period after it leaves, which is also what keeps the
// link clickable at all.
const decisionBackboneMenu = document.getElementById('decision-backbone-menu');
let decisionBackbonePinTimer = 0;
const pinDecisionBackbonePopover = () => {
  clearTimeout(decisionBackbonePinTimer);
  decisionBackboneMenu?.classList.add('is-pinned');
};
const releaseDecisionBackbonePopover = () => {
  clearTimeout(decisionBackbonePinTimer);
  decisionBackbonePinTimer = setTimeout(() => decisionBackboneMenu?.classList.remove('is-pinned'), 500);
};
decisionBackboneMenu?.addEventListener('pointerenter', pinDecisionBackbonePopover);
decisionBackboneMenu?.addEventListener('pointerleave', releaseDecisionBackbonePopover);
decisionBackboneSubscribe?.addEventListener('click', () => {
  clearTimeout(decisionBackbonePinTimer);
  decisionBackboneMenu?.classList.remove('is-pinned');
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && decisionBackboneKeys.some(key => key in changes)) void renderDecisionBackboneControl();
});
window.addEventListener('online', renderDecisionBackboneControl);
window.addEventListener('offline', renderDecisionBackboneControl);
renderDecisionBackboneControl();

// An automatically routed run that is acting in the visible tab.
// The mode of the run on screen, while it is going. It can differ from the
// mode the next message uses (Auto, or the one kept in the "!" menu): an
// automatic route, a one-message slash command, Retry or Continue.
function visibleRunMode() {
  const mode = isProcessing ? currentAssistantEl?.dataset?.runMode : '';
  return ['ask', 'act', 'dev'].includes(mode) ? mode : '';
}

function updateActWarning() {
  if (!actWarning) return;
  const show = actWarningPreferenceLoaded
    && !actWarningDismissed
    && (visibleRunMode() ? visibleRunMode() !== 'ask' : agentMode !== 'ask')
    && !askBeforeConsequential;
  actWarning.classList.toggle('hidden', !show);
}

actWarningDismiss?.addEventListener('click', () => {
  actWarningDismissed = true;
  updateActWarning();
  void chrome.storage.local.set({ [ACT_WARNING_DISMISSED_KEY]: true }).catch(() => {});
});

/**
 * Play a short chime when the agent finishes a task. Lazy-creates the Audio
 * element the first time and reuses it after that — sidepanel.html is an
 * extension page so loading /assets/notification.mp3 works without any
 * web_accessible_resources entry. Best-effort: if autoplay is blocked (very
 * occasional first-load case in Chrome) we just swallow the error.
 */
function playCompletionSound() {
  if (!notifySoundEnabled) return;
  try {
    if (!notifyAudio) {
      notifyAudio = new Audio(chrome.runtime.getURL('assets/notification.mp3'));
      notifyAudio.volume = 0.6;
    }
    notifyAudio.currentTime = 0;
    const p = notifyAudio.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch { /* ignore */ }
}

function handleCompletionEffect(msg) {
  if (msg?.target !== 'sidepanel' || msg.action !== 'completion_effect') return;
  if (isBtwWindow || isTabChat || document.hidden || msg.tabId !== currentTabId) return;
  globalThis.__wbShowCompletionEffect(document.body, msg.effect);
}
chrome.runtime.onMessage.addListener(handleCompletionEffect);

function notifyCompletion({ storeReviewSuccess = false } = {}) {
  playCompletionSound();
  if (storeReviewSuccess) void maybePromptStoreReviewAfterSuccess();
  // The tab attention flash itself is owned by the background: live runs,
  // continuations, and scheduled jobs all settle there — even when this
  // panel is closed or reloaded mid-run — so it can cover every path
  // without duplicating signals while a panel is mounted.
}

function getExtensionStoreKey() {
  return (typeof browser !== 'undefined' && typeof browser.runtime?.getBrowserInfo === 'function')
    ? 'firefox'
    : 'chrome';
}

let storeReviewState = normalizeStoreReviewState(null);
let storeReviewSelectedRating = null;
let storeReviewTraceSource = Promise.resolve(null);
let storeReviewSending = false;

async function loadStoreReviewState() {
  const stored = await chrome.storage.local.get(STORE_REVIEW_STORAGE_KEY);
  storeReviewState = normalizeStoreReviewState(stored[STORE_REVIEW_STORAGE_KEY]);
  return storeReviewState;
}

async function saveStoreReviewState(next) {
  storeReviewState = normalizeStoreReviewState(next);
  await chrome.storage.local.set({ [STORE_REVIEW_STORAGE_KEY]: storeReviewState }).catch(() => {});
}

function hideStoreReviewPrompt() {
  storeReviewEl?.classList.add('hidden');
}

function showStoreReviewStep(step) {
  for (const id of ['rating', 'positive', 'negative', 'thanks']) {
    document.getElementById(`store-review-step-${id}`)?.classList.toggle('hidden', id !== step);
  }
  storeReviewEl?.classList.remove('hidden');
  scrollToBottom({ force: true });
}

function setStoreReviewStarPreview(rating) {
  const stars = Number.isFinite(Number(rating)) ? Number(rating) : 0;
  document.querySelectorAll('.store-review-star').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.rating) <= stars);
  });
}

async function openStoreReviewPrompt() {
  if (!storeReviewEl || isProcessing) return;
  // Capture the conversation and recording cutoff before asynchronous lookup.
  const sourceTabId = currentTabId;
  const snapshotAt = Date.now();
  storeReviewTraceSource = sourceTabId == null ? Promise.resolve(null)
    : sendToBackground('export_traces', { tabId: sourceTabId, full: true })
      .then(source => source?.sessionId ? { ...source, snapshotAt } : null).catch(() => null);
  storeReviewSelectedRating = null;
  if (storeReviewFeedbackEl) storeReviewFeedbackEl.value = '';
  setStoreReviewStarPreview(null);
  showStoreReviewStep('rating');
  applyDOMTranslations(storeReviewEl);
  const next = markPromptShown(storeReviewState);
  await saveStoreReviewState(next);
}

async function maybePromptStoreReviewAfterSuccess() {
  if (isProcessing || !storeReviewEl) return;
  await loadStoreReviewState();
  const onboardingStored = await chrome.storage.local.get('onboardingComplete');
  const updated = recordSuccessfulTask(storeReviewState);
  await saveStoreReviewState(updated);
  if (shouldShowStoreReviewPrompt(updated, { onboardingComplete: !!onboardingStored.onboardingComplete })) {
    await openStoreReviewPrompt();
  }
}

async function handleStoreReviewRating(rating) {
  storeReviewSelectedRating = rating;
  setStoreReviewStarPreview(rating);
  const next = markRated(storeReviewState, rating);
  await saveStoreReviewState(next);
  showStoreReviewStep(positiveRating(rating) ? 'positive' : 'negative');
}

async function dismissStoreReview({ neverAsk = false } = {}) {
  const next = markDismissed(storeReviewState, { neverAsk });
  await saveStoreReviewState(next);
  hideStoreReviewPrompt();
}

async function handleStoreReviewOpenStore() {
  try {
    chrome.tabs.create({ url: getStoreUrl(getExtensionStoreKey()) });
  } catch { /* ignore */ }
  const next = markReviewOpened(storeReviewState);
  await saveStoreReviewState(next);
  showStoreReviewStep('thanks');
  setTimeout(() => hideStoreReviewPrompt(), 2500);
}

async function handleStoreReviewSendFeedback() {
  if (storeReviewSending) return;
  storeReviewSending = true;
  const rating = storeReviewSelectedRating || storeReviewState.rating || 3;
  const comment = storeReviewFeedbackEl?.value || '';
  const copy = getFeedbackCopy(getLocale());
  const button = document.getElementById('store-review-send-feedback');
  const previousLabel = button?.textContent;
  if (button) { button.disabled = true; button.textContent = copy.preparing; }
  try {
    const { stageFeedbackTrace, deleteFeedbackDraft } = await import('../feedback-store.js');
    const source = await storeReviewTraceSource;
    const completed = await submitFeedbackWithTrace({
      rating, comment, copy,
      prepare: async () => {
        if (!source?.sessionId) return null;
        const flushed = await sendToBackground('feedback_flush');
        if (!flushed?.ok) throw new Error(flushed?.error || 'Trace flush failed.');
        const [store, { prepareFeedbackTrace }] = await Promise.all([
          import('../trace/recorder.js'), import('../trace/feedback-export.js'),
        ]);
        return prepareFeedbackTrace(store, source.sessionId, chrome.runtime.getManifest().version || '', { snapshotAt: source.snapshotAt });
      },
      stage: prepared => stageFeedbackTrace({ ...prepared, copy }),
      discard: deleteFeedbackDraft,
      consent: (prepared, staged) => requestFeedbackConsent(prepared, copy, () => chrome.tabs.create({
        url: chrome.runtime.getURL(`src/ui/feedback-trace-preview.html?id=${encodeURIComponent(staged.id)}`),
      })),
      open: async params => {
        if (!params.includeTrace) {
          await chrome.tabs.create({ url: buildFeedbackUrl(params) });
          return;
        }
        const result = await sendToBackground('feedback_open', params);
        if (!result?.ok) throw new Error(result?.error || 'Could not open feedback.');
      },
    });
    if (!completed) return;
    await saveStoreReviewState(markFeedbackSubmitted(storeReviewState));
    showStoreReviewStep('thanks');
    const thanks = document.querySelector('#store-review-step-thanks .store-review-body');
    if (thanks) thanks.textContent = copy.draftReady;
    setTimeout(() => hideStoreReviewPrompt(), 2500);
  } catch (error) {
    showComposerToast(error?.message || String(error));
  } finally {
    storeReviewSending = false;
    if (button) { button.disabled = false; button.textContent = previousLabel; }
  }
}

function initStoreReviewPrompt() {
  if (!storeReviewEl) return;
  applyDOMTranslations(storeReviewEl);
  storeReviewEl.querySelectorAll('.store-review-star').forEach((btn) => {
    const previewRating = () => {
      const rating = Number(btn.dataset.rating);
      if (Number.isFinite(rating)) setStoreReviewStarPreview(rating);
    };
    btn.addEventListener('mouseenter', previewRating);
    btn.addEventListener('focus', previewRating);
    btn.addEventListener('mouseleave', () => setStoreReviewStarPreview(storeReviewSelectedRating));
    btn.addEventListener('blur', () => setStoreReviewStarPreview(storeReviewSelectedRating));
    btn.addEventListener('click', () => {
      const rating = Number(btn.dataset.rating);
      if (Number.isFinite(rating)) void handleStoreReviewRating(rating);
    });
  });
  document.getElementById('store-review-open-store')?.addEventListener('click', () => {
    void handleStoreReviewOpenStore();
  });
  document.getElementById('store-review-send-feedback')?.addEventListener('click', () => {
    void handleStoreReviewSendFeedback();
  });
  document.getElementById('store-review-not-now')?.addEventListener('click', () => {
    void dismissStoreReview({ neverAsk: false });
  });
  document.getElementById('store-review-never')?.addEventListener('click', () => {
    void dismissStoreReview({ neverAsk: true });
  });
  document.getElementById('store-review-close')?.addEventListener('click', () => {
    void dismissStoreReview({ neverAsk: false });
  });
}

initStoreReviewPrompt();
void loadStoreReviewState();

function isSuccessfulDoneUpdate(update) {
  const result = update?.data?.result;
  return update?.type === 'tool_result' &&
    update?.data?.name === 'done' &&
    result?.done === true &&
    result?.outcome === 'success' &&
    result?.success !== false &&
    !result?.error &&
    !result?.blockedDone;
}

function updatesContainSuccessfulDone(updates) {
  const current = runUiUpdatesForCurrentTask(updates);
  if (updatesContainActFailure(current)) return false;
  for (let index = current.length - 1; index >= 0; index--) {
    const update = current[index], result = update?.data?.result;
    if (update?.type === 'tool_result' && update?.data?.name === 'done'
        && result?.done === true && !result.blockedDone) return isSuccessfulDoneUpdate(update);
  }
  return false;
}

function updatesContainStoreReviewFailure(updates) {
  return runUiUpdatesForCurrentTask(updates).some((u) => (
    u?.type === 'error' || u?.type === 'quota' ||
    (u?.type === 'run_status' && ['persistence_degraded', 'cancelled', 'stopped'].includes(u?.data?.status)) ||
    (u?.type === 'run_status' && ['ask_done', 'ask_unread_content'].includes(u?.data?.reason) && ['partial', 'failed'].includes(u.data.status)) ||
    u?.type === 'attachment_rejected' ||
    u?.type === 'max_steps_reached' ||
    u?.error ||
    u?.data?.error
  ));
}

function updatesContainActFailure(updates) {
  return updatesContainStoreReviewFailure(runUiUpdatesForCurrentTask(updates)
    .filter(update => update?.type !== 'max_steps_reached'));
}

function isSuccessfulActCompletion(response) {
  if (!response || response.quota || response.success === false || response.ok === false) return false;
  // Delivery recovery may emit a step-limit trace after its accepted done.
  // Act still requires a current server verdict or a fresh successful done.
  if (updatesContainActFailure(response.updates)) return false;
  if (typeof response.runSucceeded === 'boolean') return response.runSucceeded;
  if (typeof response.successfulDone === 'boolean') return response.successfulDone;
  return updatesContainSuccessfulDone(response.updates);
}

function isSuccessfulAskCompletion(mode, response) {
  // An automatic run counts as Ask when it was routed to Ask.
  if (mode === 'auto') mode = (response?.updates || []).findLast(update => update?.type === 'run_mode')?.data?.mode;
  if (mode !== 'ask') return false;
  if (!response || response.quota || response.success === false || response.ok === false) return false;
  if (updatesContainStoreReviewFailure(response.updates)) return false;
  if (typeof response.runSucceeded === 'boolean') return response.runSucceeded;
  const content = typeof response.content === 'string' ? response.content.trim() : '';
  return !!content && !parseSubscribeError(content) && !parseCostAllowanceError(content);
}

// Per-tab chat history (stores innerHTML of messages container).
// Also mirrored to chrome.storage.session keyed `tabChat:<tabId>` so the
// conversation survives the side panel being closed and reopened.
const tabChats = new Map();
const TAB_CHAT_LOAD_FAILED = Symbol('tab-chat-load-failed');
const tabChatOperations = new Map();
const tabChatHandoffGenerations = new Map();
const tabChatHandoffOwnerId = `sidepanel-chat-${
  globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
}`;
const tabInputDrafts = new Map();
const permissionSkipCommandContextsByTab = new Map();
const queuedComposerMessagesByTab = new Map();
const steeringRequestsByTab = new Map();
const queuedSteeringMessageIds = new Set();
const composerHistoryNavigationByTab = new Map();
let queuedComposerMessageSeq = 0;

let composerDeliveryMode = 'queue';
const composerDeliveryModeReady = chrome.storage.local.get('composerDeliveryMode').then((stored) => {
  composerDeliveryMode = stored.composerDeliveryMode === 'steer' ? 'steer' : 'queue';
  syncSendButtonState();
}).catch(() => {});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.composerDeliveryMode) return;
  composerDeliveryMode = changes.composerDeliveryMode.newValue === 'steer' ? 'steer' : 'queue';
  syncSendButtonState();
});

function enqueueTabChatOperation(tabId, fn) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return Promise.resolve({ ok: true });
  const previous = tabChatOperations.get(numericTabId) || Promise.resolve();
  const operation = previous.catch(() => {}).then(() => fn(numericTabId));
  tabChatOperations.set(numericTabId, operation);
  operation.finally(() => {
    if (tabChatOperations.get(numericTabId) === operation) tabChatOperations.delete(numericTabId);
  }).catch(() => {});
  return operation;
}

async function loadTabChat(tabId, { waitForHandoff = false } = {}) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return null;
  if (!waitForHandoff && !tabChatOperations.has(numericTabId) && tabChats.has(numericTabId)) {
    return tabChats.get(numericTabId);
  }
  try {
    return await enqueueTabChatOperation(numericTabId, async (queuedTabId) => {
      if (!waitForHandoff && tabChats.has(queuedTabId)) return tabChats.get(queuedTabId);
      const stored = await sendToBackground('load_tab_chat', {
        tabId: queuedTabId,
        waitForHandoff,
        handoffOwnerId: tabChatHandoffOwnerId,
      });
      if (stored?.handoffOwnerId === tabChatHandoffOwnerId
          && Number.isFinite(Number(stored?.handoffGeneration))) {
        tabChatHandoffGenerations.set(queuedTabId, Number(stored.handoffGeneration));
      }
      const html = stored?.found ? stored.html : null;
      if (typeof html === 'string') {
        tabChats.set(queuedTabId, html);
        return html;
      }
      tabChats.delete(queuedTabId);
      return null;
    });
  } catch (e) {
    if (waitForHandoff) return TAB_CHAT_LOAD_FAILED;
  }
  return null;
}

function persistTabChat(tabId, html, { allowHidden = false } = {}) {
  if (tabId == null || (document.visibilityState === 'hidden' && !allowHidden)) {
    return Promise.resolve({ ok: false, skipped: true });
  }
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return Promise.resolve({ ok: false, error: 'No tab ID' });
  const handoffGeneration = tabChatHandoffGenerations.get(numericTabId);
  const payload = {
    tabId: numericTabId,
    html,
    handoffOwnerId: tabChatHandoffOwnerId,
  };
  if (Number.isFinite(handoffGeneration)) payload.handoffGeneration = handoffGeneration;
  if (document.visibilityState === 'hidden' && allowHidden) {
    // Do not wait behind this document's local queue. The shared background
    // coordinator orders this authoritative handoff behind any earlier write
    // and ahead of the newly visible document's restore.
    tabChats.set(numericTabId, html);
    return sendToBackground('persist_tab_chat', payload);
  }
  return enqueueTabChatOperation(tabId, async (numericTabId) => {
    // Keep the live transcript lossless. The background may compact only the
    // storage.session copy when the shared quota requires it.
    tabChats.set(numericTabId, html);
    return sendToBackground('persist_tab_chat', payload);
  });
}

async function flushRenderedTabChat({ allowHidden = false } = {}) {
  const tabId = renderedTabId;
  if (tabId == null) return;
  if (persistTimer && persistTimerTabId === tabId) {
    clearTimeout(persistTimer);
    persistTimer = null;
    persistTimerTabId = null;
  }
  flushPendingStreamedAssistantMarkdownRenders();
  const html = messagesEl.innerHTML;
  if (document.visibilityState !== 'hidden' || allowHidden) {
    lastVisibleTabChatSnapshot = { tabId: Number(tabId), html };
  }
  return persistTabChat(tabId, html, { allowHidden });
}

function clearCachedTabChat(tabId) {
  if (tabId == null) return;
  if (persistTimer && persistTimerTabId === tabId) {
    clearTimeout(persistTimer);
    persistTimer = null;
    persistTimerTabId = null;
  }
  if (lastVisibleTabChatSnapshot
      && sameTabId(lastVisibleTabChatSnapshot.tabId, tabId)) {
    lastVisibleTabChatSnapshot = null;
  }
  tabChats.delete(tabId);
  return enqueueTabChatOperation(tabId, async (numericTabId) => {
    tabChats.delete(numericTabId);
    let handoffGeneration = tabChatHandoffGenerations.get(numericTabId);
    let clearResult = null;
    while (true) {
      if (!Number.isFinite(handoffGeneration) || clearResult?.reason === 'stale-handoff') {
        const ownership = await sendToBackground('load_tab_chat', {
          tabId: numericTabId,
          waitForHandoff: true,
          handoffOwnerId: tabChatHandoffOwnerId,
        });
        if (ownership?.handoffOwnerId === tabChatHandoffOwnerId
            && Number.isFinite(Number(ownership?.handoffGeneration))) {
          handoffGeneration = Number(ownership.handoffGeneration);
          tabChatHandoffGenerations.set(numericTabId, handoffGeneration);
        }
      }
      clearResult = await sendToBackground('clear_tab_chat', {
        tabId: numericTabId,
        handoffOwnerId: tabChatHandoffOwnerId,
        handoffGeneration,
      });
      if (!clearResult?.skipped || clearResult.reason !== 'stale-handoff') {
        if (clearResult?.handoffOwnerId === tabChatHandoffOwnerId
            && Number.isFinite(Number(clearResult?.handoffGeneration))) {
          tabChatHandoffGenerations.set(numericTabId, Number(clearResult.handoffGeneration));
        }
        return clearResult;
      }
    }
  });
}

function saveInputDraftForTab(tabId, text) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  const draft = String(text || '');
  if (!isPermissionSkipCommandDraft(draft)) {
    permissionSkipCommandContextsByTab.delete(numericTabId);
  }
  if (draft.trim()) {
    tabInputDrafts.set(numericTabId, draft);
  } else {
    tabInputDrafts.delete(numericTabId);
  }
}

function captureInputDraftForTab(tabId) {
  if (!inputEl) return;
  saveInputDraftForTab(tabId, inputEl.value || '');
}

function restoreInputDraftForTab(tabId) {
  if (!inputEl) return;
  const numericTabId = Number(tabId);
  const draft = Number.isFinite(numericTabId) ? tabInputDrafts.get(numericTabId) || '' : '';
  inputEl.value = draft;
  autoResizeInput();
  updateSlashCommandAutocomplete();
  syncSendButtonState();
}

function sameTabId(a, b) {
  return a != null && b != null && String(a) === String(b);
}

function researchEscalationSourceTabIdFromState(state) {
  const raw = state?.researchEscalationSourceTabId;
  if (raw == null || raw === '') return null;
  const sourceTabId = Number(raw);
  return Number.isFinite(sourceTabId) ? sourceTabId : null;
}

function normalizePlanReviewTabId(tabId = currentTabId) {
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId) ? numericTabId : null;
}

function isAwaitingPlanReviewForTab(tabId = currentTabId) {
  const numericTabId = normalizePlanReviewTabId(tabId);
  return numericTabId != null && awaitingPlanReviewTabs.has(numericTabId);
}

function setPlanReviewAwaiting(tabId, awaiting, assistantEl = null) {
  const numericTabId = normalizePlanReviewTabId(tabId);
  if (numericTabId == null) return;
  if (awaiting) awaitingPlanReviewTabs.add(numericTabId);
  else awaitingPlanReviewTabs.delete(numericTabId);
  if (sameTabId(currentTabId, numericTabId)) {
    if (awaiting) {
      if (assistantEl) currentAssistantEl = assistantEl;
      setTabProcessing(numericTabId, true);
      setTabAbortRequested(numericTabId, false);
      hideRecommendedActions();
    }
    syncSendButtonState();
  }
}

function normalizeRetryAttachmentTabId(tabId = renderedTabId ?? currentTabId) {
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId) ? numericTabId : null;
}

function trackRetryAttachmentId(tabId, retryId) {
  if (!retryId) return;
  const numericTabId = normalizeRetryAttachmentTabId(tabId);
  if (numericTabId == null) return;
  let ids = retryAttachmentIdsByTab.get(numericTabId);
  if (!ids) {
    ids = new Set();
    retryAttachmentIdsByTab.set(numericTabId, ids);
  }
  ids.add(retryId);
}

function releaseRetryAttachmentPayload(retryId) {
  if (!retryId) return;
  retryAttachmentPayloads.delete(retryId);
  for (const [tabId, ids] of retryAttachmentIdsByTab) {
    ids.delete(retryId);
    if (!ids.size) retryAttachmentIdsByTab.delete(tabId);
  }
}

function releaseRetryAttachmentsInTree(root) {
  if (!root) return;
  if (root.matches?.('.error-retry-btn[data-retry-id], .cost-allowance-retry-btn[data-retry-id], .planner-request-failure-retry-btn[data-retry-id], .plan-review-retry[data-retry-id], .ask-act-handoff-btn[data-retry-id]')) {
    releaseRetryAttachmentPayload(root.dataset.retryId);
  }
  root.querySelectorAll?.('.error-retry-btn[data-retry-id], .cost-allowance-retry-btn[data-retry-id], .planner-request-failure-retry-btn[data-retry-id], .plan-review-retry[data-retry-id], .ask-act-handoff-btn[data-retry-id]').forEach((btn) => {
    releaseRetryAttachmentPayload(btn.dataset.retryId);
  });
}

function clearRetryAttachmentsForTab(tabId) {
  const numericTabId = normalizeRetryAttachmentTabId(tabId);
  if (numericTabId == null) return;
  const ids = retryAttachmentIdsByTab.get(numericTabId);
  if (!ids) return;
  ids.forEach((retryId) => retryAttachmentPayloads.delete(retryId));
  retryAttachmentIdsByTab.delete(numericTabId);
}

function getQueuedComposerMessages(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return [];
  return queuedComposerMessagesByTab.get(numericTabId) || [];
}

function setQueuedComposerMessages(tabId, messages) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  if (messages.length) {
    queuedComposerMessagesByTab.set(numericTabId, messages);
    resetComposerHistoryNavigation(numericTabId);
  } else {
    queuedComposerMessagesByTab.delete(numericTabId);
  }
  if (sameTabId(currentTabId, numericTabId)) renderQueuedComposerMessages(numericTabId);
}

function queueUnconsumedSteeringMessages(tabId, messages, { held = false } = {}) {
  const queue = getQueuedComposerMessages(tabId).slice();
  const incoming = [];
  for (const item of messages || []) {
    if (!item?.id || !item.text || queuedSteeringMessageIds.has(item.id)) continue;
    queuedSteeringMessageIds.add(item.id);
    while (queuedSteeringMessageIds.size > 1000) {
      queuedSteeringMessageIds.delete(queuedSteeringMessageIds.values().next().value);
    }
    incoming.push({ id: item.id, text: item.text, ...(held ? { held: true } : {}) });
  }
  if (incoming.length) setQueuedComposerMessages(tabId, [...incoming, ...queue]);
}

// A background restart can interrupt a run after it accepted a correction and
// before applying it. A resumed run applies it itself; once no run can, the
// background returns it here and it is held exactly like after Stop.
async function reclaimUnappliedSteering(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId) || isConversationClearInProgress(numericTabId)) return;
  let response = null;
  try {
    response = await sendToBackground('chat_steer_reclaim', { tabId: numericTabId });
  } catch { return; }
  if (isConversationClearInProgress(numericTabId)) return;
  const messages = (Array.isArray(response?.messages) ? response.messages : [])
    .filter(item => !clearedConversationRunRequestIds.has(String(item?.requestId || '')));
  queueUnconsumedSteeringMessages(numericTabId, messages, { held: true });
}

// After Stop nothing may start on its own. Held items stay visible in the
// queue until the user edits (then sends), steers or deletes them; messages
// queued during a later run still drain normally. Browser-menu prompts queued
// for the tab are held too, unless a conversation clear (with its own rules
// for them) stopped the run.
function holdQueuedComposerMessages(tabId) {
  const queue = getQueuedComposerMessages(tabId);
  if (queue.some(item => !item.held)) setQueuedComposerMessages(tabId, queue.map(item => ({ ...item, held: true })));
  if (!isConversationClearInProgress(tabId)) holdQueuedContextMenuPromptsForTab(tabId);
}

function nextAutomaticQueuedComposerMessage(tabId) {
  return getQueuedComposerMessages(tabId).find(item => !item.held) || null;
}

async function steerComposerMessage(tabId, text, { queueId = null, fromComposer = false } = {}) {
  const numericTabId = Number(tabId);
  if (!sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId)
      || !isTabProcessing(tabId) || isTabAbortRequested(tabId)
      || isConversationClearInProgress(tabId) || isAwaitingPlanReviewForTab(tabId)
      || tabSwitchTransitionId != null || visibleStateRefreshPending || visibleStateRefreshInProgress
      || steeringRequestsByTab.has(numericTabId)) return false;
  const draft = String(text || '').trim();
  if (!draft || draft.startsWith('/')) return false;
  const requestId = localRunRequestIdForTab(tabId);
  const messageId = `steer-${createRunRequestId(tabId)}`;
  steeringRequestsByTab.set(numericTabId, messageId);
  syncSendButtonState();
  renderQueuedComposerMessages(tabId);
  try {
    const response = await sendToBackground('chat_steer', {
      tabId: numericTabId, text: draft, messageId,
      requestId,
    });
    if (isConversationClearInProgress(tabId) || clearedConversationRunRequestIds.has(requestId)) return false;
    if (!response.accepted) {
      queueUnconsumedSteeringMessages(tabId, [{ id: messageId, text: draft }], { held: isTabAbortRequested(tabId) });
    }
    if (queueId) removeQueuedComposerMessage(tabId, queueId);
    if (fromComposer) {
      if (sameTabId(currentTabId, tabId) && inputEl.value.trim() === draft) {
        resetComposerHistoryNavigation(tabId);
        saveInputDraftForTab(tabId, '');
        hideSlashCommandAutocomplete();
        inputEl.value = '';
        autoResizeInput();
      } else if (!sameTabId(currentTabId, tabId)
          && String(tabInputDrafts.get(numericTabId) || '').trim() === draft) {
        saveInputDraftForTab(tabId, '');
      }
    }
    if (sameTabId(currentTabId, tabId)) {
      showComposerToast(t(response.accepted ? 'sp.steer.sent' : 'sp.steer.queued'));
    }
    return true;
  } catch (error) {
    // An ambiguous transport failure must keep the draft instead of resending
    // a correction the running agent may already have accepted.
    if (sameTabId(currentTabId, tabId)) showComposerToast(error?.message || String(error));
    return false;
  } finally {
    steeringRequestsByTab.delete(numericTabId);
    if (sameTabId(currentTabId, tabId)) {
      syncSendButtonState();
      renderQueuedComposerMessages(tabId);
      void drainQueuedPromptsAfterRunSettles(tabId);
    }
  }
}

function syncComposerDeliveryState() {
  if (!sendBtn) return;
  const sending = steeringRequestsByTab.has(Number(currentTabId));
  const blocked = sending || !sameTabId(currentTabId, renderedTabId) || isTabAbortRequested(currentTabId)
    || isAwaitingPlanReviewForTab() || isConversationClearInProgress()
    || tabSwitchTransitionId != null || visibleStateRefreshPending || visibleStateRefreshInProgress;
  queuedMessagesEl?.querySelectorAll('.queued-message-steer').forEach(button => {
    button.classList.toggle('hidden', !isProcessing);
    button.closest('.queued-message')?.classList.toggle('has-steer', isProcessing);
    button.disabled = !isProcessing || blocked;
  });
  // A held browser-menu prompt is sent only by an explicit click while idle.
  queuedMessagesEl?.querySelectorAll('.queued-message-run').forEach(button => {
    button.disabled = isProcessing || blocked;
  });
  const sendLabel = isProcessing
    ? (composerDeliveryMode === 'steer' ? 'sp.steer.title' : 'sp.queue.send')
    : 'sp.btn.send';
  // In steer mode the send button steers, so also advertise the opposite
  // action. Composed from existing keys so every locale already has both halves.
  const sendTitle = sendLabel === 'sp.steer.title'
    ? `${t('sp.steer.title')} · ${t('sp.queue.send')} (Alt+Shift+Enter)`
    : t(sendLabel);
  sendBtn.title = sendTitle;
  sendBtn.setAttribute('aria-label', sendTitle);
  sendBtn.dataset.i18nTitle = sendLabel;
}

function queuedComposerButton(className, action, queueId, labelKey, svgPath) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `queued-message-action ${className}`;
  btn.dataset.queueAction = action;
  btn.dataset.queueId = queueId;
  btn.title = t(labelKey);
  btn.setAttribute('aria-label', t(labelKey));
  btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${svgPath}</svg>`;
  return btn;
}

// A browser-menu or selection prompt held by Stop. It shows what the chat
// bubble would show (never the model-only wrapper) and waits for Send or Delete.
function heldContextMenuPromptRow(prompt, tabId) {
  const row = document.createElement('div');
  row.className = 'queued-message';
  row.dataset.queueId = prompt.id;
  row.dataset.held = 'true';
  row.setAttribute('role', 'listitem');

  const label = document.createElement('span');
  label.className = 'queued-message-label';
  label.textContent = t('sp.queue.held');

  const text = document.createElement('span');
  text.className = 'queued-message-text';
  text.textContent = formatSelectionPromptForDisplay(prompt.text);
  text.title = text.textContent;

  const send = queuedComposerButton(
    'queued-message-run',
    'run-context-menu-prompt',
    prompt.id,
    'sp.btn.send',
    '<path d="M22 2 11 13"></path><path d="M22 2 15 22 11 13 2 9z"></path>',
  );
  const remove = queuedComposerButton(
    'queued-message-delete',
    'delete-context-menu-prompt',
    prompt.id,
    'sp.queue.delete',
    '<path d="M18 6L6 18"></path><path d="M6 6l12 12"></path>',
  );
  send.disabled = isTabProcessing(tabId) || isTabAbortRequested(tabId);
  row.append(label, text, send, remove);
  return row;
}

function renderQueuedComposerMessages(tabId = currentTabId) {
  if (!queuedMessagesEl) return;
  const messages = getQueuedComposerMessages(tabId);
  // Browser-menu prompts held by Stop share the queue area.
  const heldMenuPrompts = getHeldContextMenuPromptsForTab(tabId);
  queuedMessagesEl.replaceChildren();
  queuedMessagesEl.classList.toggle('hidden', messages.length === 0 && heldMenuPrompts.length === 0);
  if (!messages.length && !heldMenuPrompts.length) return;

  messages.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'queued-message';
    row.dataset.queueId = item.id;
    if (item.held) row.dataset.held = 'true';
    row.setAttribute('role', 'listitem');

    const label = document.createElement('span');
    label.className = 'queued-message-label';
    // A held item (after Stop) never sends on its own; say so.
    label.textContent = item.held ? t('sp.queue.held')
      : messages.length > 1
        ? t('sp.queue.label_numbered', { index: index + 1 })
        : t('sp.queue.label');

    const text = document.createElement('span');
    text.className = 'queued-message-text';
    text.textContent = item.text;
    text.title = item.text;

    const edit = queuedComposerButton(
      'queued-message-edit',
      'edit',
      item.id,
      'sp.queue.edit',
      '<path d="M17 3a2.828 2.828 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path><path d="m15 5 4 4"></path>',
    );
    const remove = queuedComposerButton(
      'queued-message-delete',
      'delete',
      item.id,
      'sp.queue.delete',
      '<path d="M18 6L6 18"></path><path d="M6 6l12 12"></path>',
    );

    edit.disabled = remove.disabled = steeringRequestsByTab.has(Number(tabId));
    row.append(label, text);
    if (isTabProcessing(tabId) && !isTabAbortRequested(tabId)) {
      const steer = queuedComposerButton(
        'queued-message-steer', 'steer', item.id, 'sp.steer.title',
        '<path d="M12 19V5"></path><path d="M5 12l7-7 7 7"></path>',
      );
      steer.disabled = steeringRequestsByTab.has(Number(tabId)) || isAwaitingPlanReviewForTab(tabId);
      row.classList.add('has-steer');
      row.appendChild(steer);
    }
    row.append(edit, remove);
    queuedMessagesEl.appendChild(row);
  });
  heldMenuPrompts.forEach(prompt => queuedMessagesEl.appendChild(heldContextMenuPromptRow(prompt, tabId)));
  syncComposerDeliveryState();
}

function shiftQueuedComposerMessage(tabId) {
  const queue = getQueuedComposerMessages(tabId);
  if (!queue.length) return null;
  const [item, ...remaining] = queue;
  setQueuedComposerMessages(tabId, remaining);
  return item;
}

function removeQueuedComposerMessage(tabId, queueId) {
  const queue = getQueuedComposerMessages(tabId);
  const index = queue.findIndex((item) => item.id === queueId);
  if (index === -1) return null;
  const nextQueue = queue.slice();
  const [item] = nextQueue.splice(index, 1);
  setQueuedComposerMessages(tabId, nextQueue);
  return item;
}

function enqueueQueuedComposerMessage(tabId, text, mode = null) {
  const numericTabId = Number(tabId);
  const queuedText = String(text || '').trim();
  if (!Number.isFinite(numericTabId) || !queuedText) return false;
  const queue = getQueuedComposerMessages(numericTabId).slice();
  queue.push({
    id: `queued-${Date.now()}-${++queuedComposerMessageSeq}`,
    text: queuedText,
    // A mode the sender pinned (the new tab's Ask / Act) has to survive the wait: automatic
    // mode selection would otherwise classify the message again when the queue drains.
    ...(['ask', 'act', 'dev'].includes(mode) ? { mode } : {}),
  });
  setQueuedComposerMessages(numericTabId, queue);
  if (sameTabId(currentTabId, numericTabId)) {
    saveInputDraftForTab(numericTabId, '');
    hideSlashCommandAutocomplete();
    inputEl.value = '';
    autoResizeInput();
    syncSendButtonState();
  }
  return true;
}

function editQueuedComposerMessage(tabId, queueId) {
  if (!sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId)) return;
  const item = getQueuedComposerMessages(tabId).find(queued => queued.id === queueId);
  if (!item) return;
  // A queued turn can already be in the composer while its send is pending.
  if (inputEl.value && inputEl.value !== item.text) {
    showComposerToast(t('sp.perm.skip_hint_draft'), { duration: 5000 });
    inputEl.focus();
    return;
  }
  removeQueuedComposerMessage(tabId, queueId);
  resetComposerHistoryNavigation(tabId);
  inputEl.value = item.text;
  saveInputDraftForTab(tabId, item.text);
  autoResizeInput();
  updateSlashCommandAutocomplete();
  syncSendButtonState();
  inputEl.focus();
  inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
}

function editLastQueuedComposerMessageForCurrentTab() {
  if (!inputEl || currentTabId == null) return false;
  const atStart = inputEl.selectionStart === 0 && inputEl.selectionEnd === 0;
  if (inputEl.value !== '' || !atStart) return false;
  const queue = getQueuedComposerMessages(currentTabId);
  const item = queue[queue.length - 1];
  if (!item) return false;
  editQueuedComposerMessage(currentTabId, item.id);
  return true;
}

function resetComposerHistoryNavigation(tabId = currentTabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  composerHistoryNavigationByTab.delete(numericTabId);
}

function getComposerHistoryTextFromMessage(messageEl) {
  const protectedText = messageEl.dataset.composerHistoryText;
  if (typeof protectedText === 'string') return protectedText;

  const displayText = String(messageEl.querySelector('.message-text')?.textContent || '');
  // Older saved selection bubbles predate the protected recall payload. Their
  // display text no longer contains the untrusted-content boundary, so omit
  // those ambiguous entries rather than resend page text as a trusted prompt.
  const isLegacySelectionDisplay = messageEl.dataset.composerHistoryVerbatim !== 'true'
    && /(?:^|\n\n)Selected text:\n/.test(displayText);
  return isLegacySelectionDisplay ? '' : displayText;
}

function getComposerHistoryEntriesForCurrentTab() {
  if (!messagesEl || !sameTabId(currentTabId, renderedTabId)) return [];
  return Array.from(messagesEl.querySelectorAll(':scope > .message.user'))
    .map(getComposerHistoryTextFromMessage)
    .filter((text) => text.trim());
}

const COMPOSER_MIRROR_STYLE_PROPERTIES = [
  'direction',
  'fontFamily',
  'fontSize',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'letterSpacing',
  'lineHeight',
  'overflowWrap',
  'paddingBottom',
  'paddingLeft',
  'paddingRight',
  'paddingTop',
  'tabSize',
  'textAlign',
  'textIndent',
  'textTransform',
  'whiteSpace',
  'wordBreak',
  'wordSpacing',
];

function measureComposerCaretTop(position, computedStyle) {
  const mirror = document.createElement('div');
  for (const property of COMPOSER_MIRROR_STYLE_PROPERTIES) {
    mirror.style[property] = computedStyle[property];
  }
  mirror.style.position = 'fixed';
  mirror.style.left = '-100000px';
  mirror.style.top = '0';
  mirror.style.boxSizing = 'border-box';
  mirror.style.width = `${inputEl.clientWidth}px`;
  mirror.style.height = 'auto';
  mirror.style.minHeight = '0';
  mirror.style.maxHeight = 'none';
  mirror.style.margin = '0';
  mirror.style.border = '0';
  mirror.style.overflow = 'hidden';
  mirror.style.visibility = 'hidden';
  mirror.style.pointerEvents = 'none';
  mirror.textContent = inputEl.value.slice(0, position);

  const marker = document.createElement('span');
  marker.textContent = inputEl.value.slice(position) || '\u200b';
  mirror.appendChild(marker);
  document.body.appendChild(mirror);
  const top = marker.offsetTop;
  mirror.remove();
  return top;
}

function getComposerCaretRowBoundary() {
  if (!inputEl || inputEl.selectionStart !== inputEl.selectionEnd || inputEl.clientWidth <= 0) {
    return null;
  }
  const computedStyle = getComputedStyle(inputEl);
  const caretTop = measureComposerCaretTop(inputEl.selectionStart, computedStyle);
  const firstTop = measureComposerCaretTop(0, computedStyle);
  const lastTop = measureComposerCaretTop(inputEl.value.length, computedStyle);
  const parsedLineHeight = Number.parseFloat(computedStyle.lineHeight);
  const parsedFontSize = Number.parseFloat(computedStyle.fontSize);
  const lineHeight = Number.isFinite(parsedLineHeight)
    ? parsedLineHeight
    : (Number.isFinite(parsedFontSize) ? parsedFontSize * 1.4 : 16);
  const tolerance = Math.max(1, lineHeight / 3);
  return {
    atFirstRow: Math.abs(caretTop - firstTop) < tolerance,
    atLastRow: Math.abs(caretTop - lastTop) < tolerance,
  };
}

function applyComposerHistoryText(tabId, text) {
  inputEl.value = text;
  saveInputDraftForTab(tabId, text);
  autoResizeInput();
  updateSlashCommandAutocomplete();
  syncSendButtonState();
  inputEl.focus();
  inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
}

function navigateComposerHistory(direction) {
  if (!inputEl || currentTabId == null || !sameTabId(currentTabId, renderedTabId)) return false;
  const numericTabId = Number(currentTabId);
  if (!Number.isFinite(numericTabId)) return false;
  if (getQueuedComposerMessages(numericTabId).length) {
    resetComposerHistoryNavigation(numericTabId);
    return false;
  }

  let state = composerHistoryNavigationByTab.get(numericTabId);
  if (!state) {
    if (direction !== -1 || inputEl.value !== '') return false;
    const entries = getComposerHistoryEntriesForCurrentTab();
    if (!entries.length) return false;
    state = { entries, index: entries.length };
    composerHistoryNavigationByTab.set(numericTabId, state);
  } else {
    const expectedText = state.entries[state.index] ?? '';
    if (inputEl.value !== expectedText) {
      resetComposerHistoryNavigation(numericTabId);
      return false;
    }
  }

  const boundary = getComposerCaretRowBoundary();
  if (!boundary) return false;
  if (direction === -1) {
    if (!boundary.atFirstRow) return false;
    if (state.index === 0) return true;
    state.index -= 1;
    applyComposerHistoryText(numericTabId, state.entries[state.index]);
    return true;
  }
  if (direction === 1) {
    if (!boundary.atLastRow || state.index >= state.entries.length) return false;
    if (state.index === state.entries.length - 1) {
      resetComposerHistoryNavigation(numericTabId);
      applyComposerHistoryText(numericTabId, '');
      return true;
    }
    state.index += 1;
    applyComposerHistoryText(numericTabId, state.entries[state.index]);
    return true;
  }
  return false;
}

function deleteQueuedComposerMessage(tabId, queueId) {
  removeQueuedComposerMessage(tabId, queueId);
}

// Send or delete a browser-menu prompt held by Stop. If the request fails,
// the prompt stays listed and paused.
async function handleHeldContextMenuPromptAction(action, promptId) {
  try {
    if (action === 'run-context-menu-prompt') await runHeldContextMenuPrompt(promptId);
    else await deleteHeldContextMenuPrompt(promptId);
  } catch (error) {
    showComposerToast(error?.message || String(error));
  }
}

function clearQueuedComposerMessagesForTab(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  queuedComposerMessagesByTab.delete(numericTabId);
  if (sameTabId(currentTabId, numericTabId)) renderQueuedComposerMessages(numericTabId);
}

function composerSubmissionIsCurrent(item, { text = item?.text, allowProcessing = false } = {}) {
  return !!item && (allowProcessing || !isProcessing)
    && sameTabId(currentTabId, item.tabId) && sameTabId(renderedTabId, item.tabId)
    && inputEl.value.trim() === text;
}

function queuedComposerSubmissionIsCurrent(item) {
  if (!composerSubmissionIsCurrent(item)) return false;
  return getQueuedComposerMessages(item.tabId).some(queued => queued.id === item.id && queued.text === item.text);
}

function drainQueuedComposerMessageForCurrentTab() {
  if (isProcessing || currentTabId == null || renderedTabId !== currentTabId) return false;
  // A hidden panel cannot start the run (sendMessage needs the tab on screen),
  // and moving the message into its composer would strand it there: the
  // composer is no longer empty when the panel is shown again. Becoming
  // visible drains it instead (requestVisibleSidePanelStateRefresh).
  if (document.visibilityState === 'hidden') return false;
  if (inputEl.value !== '') return false;
  if (steeringRequestsByTab.has(Number(currentTabId))) return false;
  const tabId = currentTabId;
  const item = nextAutomaticQueuedComposerMessage(tabId);
  if (!item) return false;
  resetComposerHistoryNavigation(currentTabId);
  inputEl.value = item.text;
  autoResizeInput();
  updateSlashCommandAutocomplete();
  syncSendButtonState();
  const submission = { tabId, id: item.id, text: item.text };
  inputEl.queuedComposerSubmission = submission;
  Promise.resolve().then(() => sendMessage({
    __queuedComposerMessage: submission,
    ...(item.mode ? { __mode: item.mode } : {}),
  })).catch((e) => {
    addMessage('error', t('sp.error_prefix', { msg: e?.message || String(e) }));
  });
  return true;
}

async function renderClearedConversationForTab(tabId, { allowCacheClearFailure = false } = {}) {
  dismissSelectionAskAction();
  setSelectionGroundedForTab(tabId, false);
  // The background conversation is already cleared before this helper runs.
  // Release the old run even if clearing the local transcript fails, because
  // its follower no longer owns the tab and cannot settle these flags itself.
  setTabProcessing(tabId, false);
  setTabAbortRequested(tabId, false);
  let clearResult = null;
  let cacheClearError = null;
  try {
    clearResult = await clearCachedTabChat(tabId);
  } catch (error) {
    cacheClearError = error;
  }
  if ((!clearResult?.ok || clearResult?.skipped) && !allowCacheClearFailure) {
    throw cacheClearError || new Error(clearResult?.error || 'Unable to clear tab chat.');
  }
  resetComposerHistoryNavigation(tabId);
  saveInputDraftForTab(tabId, '');
  clearPendingAttachmentsForTab(tabId);
  clearQueuedComposerMessagesForTab(tabId);
  if (sameTabId(currentTabId, tabId)) releaseRetryAttachmentsInTree(messagesEl);
  clearRetryAttachmentsForTab(tabId);
  setApiMutationsAllowedForTab(tabId, false);
  setComposerModePinForTab(tabId, null);
  await resetChatHistoryStateForTab(tabId);
  if (currentTabId !== tabId) return;
  resetChatNavigation();
  renderedTabId = tabId;
  messagesEl.innerHTML = '';
  syncProgressDisplayMode();
  currentAssistantEl = null;
  hideActivity();
  inputEl.value = '';
  autoResizeInput();
  syncSendButtonState();
  const clearedHtml = messagesEl.innerHTML;
  lastVisibleTabChatSnapshot = { tabId: Number(tabId), html: clearedHtml };
  tabChats.set(Number(tabId), clearedHtml);
  await persistTabChat(tabId, clearedHtml, { allowHidden: true }).catch(() => {});
  refreshScheduledJobs({ tabId });
  refreshRecommendedActions();
}

// Save current tab's chat to storage on a debounced cadence — we don't want
// to thrash storage on every keystroke / streamed token.
let persistTimer = null;
let persistTimerTabId = null;
let visibleStateRefreshPending = false;
let visibleStateRefreshPromise = Promise.resolve();
let visibleStateRefreshInProgress = false;
let visibleStateRefreshGeneration = 0;
let lastVisibleTabChatSnapshot = null;
const TAB_CHAT_HANDOFF_RETRY_MS = 250;

function waitForTabChatHandoffRetry() {
  return new Promise(resolve => setTimeout(resolve, TAB_CHAT_HANDOFF_RETRY_MS));
}

async function waitForVisibleSidePanelStateRefresh() {
  let pendingRefresh;
  do {
    pendingRefresh = visibleStateRefreshPromise;
    await pendingRefresh.catch(() => {});
    if (tabSwitchTransitionId != null || visibleStateRefreshInProgress) {
      await waitForTabChatHandoffRetry();
    }
  } while (pendingRefresh !== visibleStateRefreshPromise
      || tabSwitchTransitionId != null
      || visibleStateRefreshInProgress);
}

function schedulePersist() {
  if (document.visibilityState === 'hidden') return;
  if (persistTimer) clearTimeout(persistTimer);
  const tabId = renderedTabId;
  const html = messagesEl.innerHTML;
  if (tabId != null) {
    lastVisibleTabChatSnapshot = { tabId: Number(tabId), html };
    tabChats.set(Number(tabId), html);
  }
  persistTimerTabId = tabId;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    persistTimerTabId = null;
    if (tabId != null) persistTabChat(tabId, html);
  }, 400);
  if (tabId != null) scheduleHistoryPersist(tabId);
}

const ASSISTANT_RENDERABLE_ELEMENT_SELECTOR =
  'img, svg, canvas, video, audio, iframe, input, textarea, select, button, hr, progress';
const PROGRESS_CONTENT_SELECTOR = '.steps-container, .tool-call';

function progressContentNodeIsVisible(node) {
  if (!node.matches?.(PROGRESS_CONTENT_SELECTOR)) return true;
  if (node.matches('.tool-call')) return verboseMode;
  return verboseMode || compactProgressVisible;
}

function nodeHasAssistantRenderableContent(node) {
  if (!node) return false;
  if (node.nodeType === 3) return !!node.textContent?.trim();
  if (node.nodeType !== 1) return false;
  // Copy controls accompany output; their invisible labels must not reveal
  // an empty reply after its text is cleared or its progress log is hidden.
  if (node.matches?.('.msg-copy-btn, .msg-share-btn, .code-copy-btn, .pa-evidence')) return false;
  if (!progressContentNodeIsVisible(node)) return false;
  if (node.matches?.(ASSISTANT_RENDERABLE_ELEMENT_SELECTOR)) return true;
  for (const child of node.childNodes || []) {
    if (nodeHasAssistantRenderableContent(child)) return true;
  }
  return false;
}

function assistantMessageHasRenderableContent(msgEl) {
  const contentEl = msgEl?.querySelector?.('.message-content');
  if (!contentEl) return false;
  for (const child of contentEl.childNodes || []) {
    if (nodeHasAssistantRenderableContent(child)) return true;
  }
  return false;
}

function syncAssistantMessageElementVisibility(msgEl) {
  msgEl?.classList?.toggle(
    'assistant-awaiting-content',
    !assistantMessageHasRenderableContent(msgEl),
  );
  // Terminal and direct responses also write text outside the stream renderer.
  if (msgEl?.querySelector?.('.failure-recovery-card')) syncFailureRecoveryMessages(msgEl);
}

function syncAssistantMessageVisibility() {
  for (const msgEl of messagesEl.querySelectorAll('.message.assistant')) {
    syncAssistantMessageElementVisibility(msgEl);
  }
}

function assistantMessageForMutationNode(node) {
  const element = node?.nodeType === 1 ? node : node?.parentElement;
  return element?.closest?.('.message.assistant') || null;
}

function syncAssistantMessageVisibilityForMutations(mutations) {
  const affectedMessages = new Set();
  for (const mutation of mutations || []) {
    const targetMessage = assistantMessageForMutationNode(mutation.target);
    if (targetMessage) affectedMessages.add(targetMessage);
    for (const addedNode of mutation.addedNodes || []) {
      const addedMessage = assistantMessageForMutationNode(addedNode);
      if (addedMessage) affectedMessages.add(addedMessage);
    }
  }
  affectedMessages.forEach(syncAssistantMessageElementVisibility);
}

// Observe the messages container so any DOM mutation (new message, streamed
// delta, tool step update) both reveals populated assistant output and
// eventually gets persisted. Attribute changes are not observed, so toggling
// the visibility class here cannot recurse.
const persistObserver = new MutationObserver((mutations) => {
  syncAssistantMessageVisibilityForMutations(mutations);
  schedulePersist();
});

// Durable offline chat history. The live per-tab restore above stays in
// storage.session; this writes a compact, queryable record to IndexedDB so
// finished conversations remain available after browser restarts.
const chatHistoryRecordIdsByTab = new Map();
const chatHistoryConversationIdsByTab = new Map();
const chatHistoryCreatedAtByTab = new Map();
const chatHistoryTabInfoByTab = new Map();
const chatHistorySaveSeqByTab = new Map();
let chatHistoryFallbackSeq = 0;
let chatHistorySaveSeq = 0;
let historyPersistTimer = null;
let historyPersistTimerTabId = null;

function normalizeHistoryText(value) {
  return String(value || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const LEGACY_EMPTY_STATE_MESSAGES = new Set(
  translationsForKey('sp.help_message').map(normalizeHistoryText),
);

function migrateLegacyEmptyStateFromRestoredChat(tabId, root = messagesEl) {
  const firstMessage = root?.firstElementChild;
  if (!firstMessage?.classList?.contains('message')
      || !firstMessage.classList.contains('system')) return false;

  const staticGreeting = firstMessage.querySelector('[data-i18n-html="sp.greeting.html"]');
  const textEl = firstMessage.querySelector(':scope > .message-content > .message-text');
  const dynamicHelpMessage = textEl
    && firstMessage.querySelectorAll(':scope > .message-content > *').length === 1
    && LEGACY_EMPTY_STATE_MESSAGES.has(normalizeHistoryText(textEl.textContent));
  if (!staticGreeting && !dynamicHelpMessage) return false;

  firstMessage.remove();
  const migratedHtml = root.innerHTML;
  const numericTabId = Number(tabId);
  if (Number.isFinite(numericTabId)) {
    tabChats.set(numericTabId, migratedHtml);
    void persistTabChat(numericTabId, migratedHtml, { allowHidden: true }).catch((error) => {
      console.warn('[WebBrain] failed to persist restored empty-state migration:', error);
    });
  }
  return true;
}

function roleFromMessageElement(el) {
  if (el.classList.contains('user')) return 'user';
  if (el.classList.contains('assistant')) return 'assistant';
  if (el.classList.contains('error')) return 'error';
  if (el.classList.contains('system') || el.classList.contains('slash-command-output')) return 'system';
  return 'unknown';
}

function extractChatHistoryMessages(root = messagesEl) {
  if (!root) return [];
  return Array.from(root.querySelectorAll(':scope > .message')).flatMap(msgEl => [
    ...msgEl.querySelectorAll('.slash-command-output'), msgEl,
  ]).filter((msgEl) => (
    msgEl.querySelector('.message-text')?.dataset.responseIncomplete !== 'true'
  )).map((msgEl, index) => {
    const clone = msgEl.cloneNode(true);
    clone.querySelectorAll('button, input, textarea, select, .msg-copy-btn, .msg-share-btn, .code-copy-btn, .error-retry-btn')
      .forEach((el) => el.remove());
    const textEl = clone.querySelector('.message-text') || clone.querySelector('.slash-command-text')
      || clone.querySelector('.message-content') || clone;
    const role = roleFromMessageElement(msgEl);
    const format = role === 'assistant' || role === 'error' ? 'markdown' : 'text';
    const attachments = role === 'user' ? messageAttachmentMetadata(msgEl) : [];
    return {
      role,
      text: normalizeHistoryText(historyTextFromElement(textEl, { markdown: format === 'markdown' })),
      format,
      index,
      createdAt: messageCreatedAt(msgEl),
      ...(attachments.length ? { attachments } : {}),
      ...(role === 'user' ? historyRecoveryMetadata({
        userTextSource: typeof msgEl.dataset.composerHistoryText === 'string' ? 'protected'
          : msgEl.dataset.composerHistoryVerbatim === 'true' ? 'verbatim' : null,
        modelText: msgEl.dataset.composerHistoryText,
      }) : {}),
    };
  }).filter((message) => message.text || message.attachments?.length);
}

function chatHistoryHtmlHasUserMessage(html) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = String(html || '');
  return Array.from(wrapper.children).some((el) => (
    el.classList?.contains('message') && el.classList.contains('user')
  ));
}

async function hydrateRestoredChatHistory(tabId, html) {
  if (!html || !chatHistoryHtmlHasUserMessage(html)) return;
  await hydrateChatHistoryIdentity(tabId, agentMode);
}

function fallbackHistoryRecordId(tabId) {
  const numericTabId = Number(tabId);
  if (!chatHistoryRecordIdsByTab.has(numericTabId)) {
    chatHistoryRecordIdsByTab.set(
      numericTabId,
      `local_${numericTabId || 'tab'}_${Date.now()}_${++chatHistoryFallbackSeq}`,
    );
  }
  return chatHistoryRecordIdsByTab.get(numericTabId);
}

function nextChatHistorySaveSeqForTab(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return 0;
  chatHistorySaveSeq += 1;
  chatHistorySaveSeqByTab.set(numericTabId, chatHistorySaveSeq);
  return chatHistorySaveSeq;
}

async function getTabInfoForHistory(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return { url: '', tabTitle: '' };
  try {
    const tab = await chrome.tabs.get(numericTabId);
    return { url: tab?.url || '', tabTitle: tab?.title || '' };
  } catch {
    return chatHistoryTabInfoByTab.get(numericTabId) || { url: '', tabTitle: '' };
  }
}

async function hydrateChatHistoryIdentity(tabId, mode = agentMode, { allowFallback = false, refreshTabInfo = false } = {}) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return null;
  if (!chatHistoryCreatedAtByTab.has(numericTabId)) {
    chatHistoryCreatedAtByTab.set(numericTabId, Date.now());
  }
  const existingConversationId = chatHistoryConversationIdsByTab.get(numericTabId);
  if (existingConversationId && !chatHistoryRecordIdsByTab.has(numericTabId)) {
    chatHistoryRecordIdsByTab.set(numericTabId, existingConversationId);
  }
  const needsIdentity = !chatHistoryConversationIdsByTab.has(numericTabId);
  const needsTabInfo = refreshTabInfo || !chatHistoryTabInfoByTab.has(numericTabId);
  const [identity, tabInfo] = await Promise.all([
    needsIdentity
      ? sendToBackground('ensure_conversation_id', { tabId: numericTabId, mode }).catch(() => null)
      : Promise.resolve(null),
    needsTabInfo ? getTabInfoForHistory(numericTabId) : Promise.resolve(null),
  ]);
  if (identity?.conversationId) {
    chatHistoryConversationIdsByTab.set(numericTabId, identity.conversationId);
    chatHistoryRecordIdsByTab.set(numericTabId, identity.conversationId);
  } else if (allowFallback && !chatHistoryRecordIdsByTab.has(numericTabId)) {
    fallbackHistoryRecordId(numericTabId);
  }
  applyConversationScopeState(numericTabId, identity);
  if (tabInfo) chatHistoryTabInfoByTab.set(numericTabId, tabInfo);
  return chatHistoryConversationIdsByTab.get(numericTabId) || null;
}

async function prepareChatHistoryForTurn(tabId, mode) {
  await hydrateChatHistoryIdentity(tabId, mode, { allowFallback: true, refreshTabInfo: true });
}

async function persistChatHistorySnapshot(tabId, { refreshTabInfo = false, allowHidden = false } = {}) {
  const numericTabId = Number(tabId);
  if ((document.visibilityState === 'hidden' && !allowHidden)
      || !Number.isFinite(numericTabId)
      || renderedTabId !== numericTabId) return { ok: false, reason: 'not-rendered' };
  const messages = extractChatHistoryMessages(messagesEl);
  if (!messages.some((message) => message.role === 'user')) return { ok: true, empty: true };
  const saveSeq = nextChatHistorySaveSeqForTab(numericTabId);
  if (!chatHistoryCreatedAtByTab.has(numericTabId)) {
    chatHistoryCreatedAtByTab.set(numericTabId, Date.now());
  }
  await hydrateChatHistoryIdentity(numericTabId, agentMode, { refreshTabInfo });
  if (chatHistorySaveSeqByTab.get(numericTabId) !== saveSeq) return { ok: false, reason: 'superseded' };
  const tabInfo = chatHistoryTabInfoByTab.get(numericTabId) || {};
  const recordId = chatHistoryRecordIdsByTab.get(numericTabId) || fallbackHistoryRecordId(numericTabId);
  const conversationId = chatHistoryConversationIdsByTab.get(numericTabId) || null;
  const record = await saveChatHistoryRecord({
    id: recordId,
    conversationId,
    tabId: numericTabId,
    url: tabInfo.url || '',
    tabTitle: tabInfo.tabTitle || '',
    mode: agentMode,
    providerId: providerSelect?.value || '',
    providerLabel: providerSelect?.selectedOptions?.[0]?.textContent || '',
    createdAt: chatHistoryCreatedAtByTab.get(numericTabId),
    updatedAt: Date.now(),
    messages,
  }).catch((error) => {
    console.warn('[WebBrain] failed to save chat history:', error);
    return null;
  });
  return record ? { ok: true, record } : { ok: false, reason: 'archive-failed' };
}

async function repairRestoredChatHistorySnapshot(tabId) {
  const numericTabId = Number(tabId);
  if (document.visibilityState === 'hidden'
      || !Number.isFinite(numericTabId)
      || renderedTabId !== numericTabId) return;
  const recordId = chatHistoryRecordIdsByTab.get(numericTabId);
  if (!recordId) return;
  const messages = extractChatHistoryMessages(messagesEl);
  if (!messages.some((message) => message.role === 'user')) return;
  await repairChatHistoryRecordMessages(recordId, messages).catch((error) => {
    console.warn('[WebBrain] failed to repair restored chat history:', error);
  });
}

function scheduleHistoryPersist(tabId) {
  if (historyPersistTimer) clearTimeout(historyPersistTimer);
  historyPersistTimerTabId = tabId;
  historyPersistTimer = setTimeout(() => {
    const targetTabId = historyPersistTimerTabId;
    historyPersistTimer = null;
    historyPersistTimerTabId = null;
    void persistChatHistorySnapshot(targetTabId);
  }, 1200);
}

async function flushChatHistorySnapshot(tabId, options = {}) {
  if (historyPersistTimer && sameTabId(historyPersistTimerTabId, tabId)) {
    clearTimeout(historyPersistTimer);
    historyPersistTimer = null;
    historyPersistTimerTabId = null;
  }
  return persistChatHistorySnapshot(tabId, options);
}

async function resetChatHistoryStateForTab(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  if (historyPersistTimer && sameTabId(historyPersistTimerTabId, numericTabId)) {
    clearTimeout(historyPersistTimer);
    historyPersistTimer = null;
    historyPersistTimerTabId = null;
  }
  nextChatHistorySaveSeqForTab(numericTabId);
  if (
    !chatHistoryRecordIdsByTab.has(numericTabId) &&
    !chatHistoryConversationIdsByTab.has(numericTabId) &&
    sameTabId(renderedTabId, numericTabId) &&
    extractChatHistoryMessages(messagesEl).some((message) => message.role === 'user')
  ) {
    await hydrateChatHistoryIdentity(numericTabId, agentMode);
  }
  const recordIdsToDelete = new Set([
    chatHistoryRecordIdsByTab.get(numericTabId),
    chatHistoryConversationIdsByTab.get(numericTabId),
  ].filter(Boolean));
  await Promise.all(Array.from(recordIdsToDelete).map((recordId) => (
    deleteChatHistoryRecord(recordId).catch((error) => {
      console.warn('[WebBrain] failed to delete chat history:', error);
    })
  )));
  chatHistoryRecordIdsByTab.delete(numericTabId);
  chatHistoryConversationIdsByTab.delete(numericTabId);
  chatHistoryCreatedAtByTab.delete(numericTabId);
  chatHistoryTabInfoByTab.delete(numericTabId);
  chatHistorySaveSeqByTab.delete(numericTabId);
}

// Tool names → i18n key for the human-friendly label. Resolved at render
// time so language changes take effect without a reload.
const TOOL_KEYS = {
  get_accessibility_tree: 'tool.get_accessibility_tree',
  read_page: 'tool.read_page',
  get_interactive_elements: 'tool.get_interactive_elements',
  click: 'tool.click',
  click_ax: 'tool.click',
  type_text: 'tool.type_text',
  type_ax: 'tool.type_text',
  set_field: 'tool.type_text',
  set_checked: 'tool.set_checked',
  scroll: 'tool.scroll',
  navigate: 'tool.navigate',
  go_back: 'tool.go_back',
  go_forward: 'tool.go_forward',
  extract_data: 'tool.extract_data',
  inspect_element_styles: 'tool.inspect_element_styles',
  read_page_source: 'tool.read_page_source',
  inject_css: 'tool.inject_css',
  remove_injected_css: 'tool.remove_injected_css',
  patch_element: 'tool.patch_element',
  revert_patch: 'tool.revert_patch',
  execute_js: 'tool.execute_js',
  read_console: 'tool.read_console',
  inspect_network_requests: 'tool.inspect_network_requests',
  inspect_event_listeners: 'tool.inspect_event_listeners',
  highlight_element: 'tool.highlight_element',
  wait_for_element: 'tool.wait_for_element',
  wait_for_stable: 'tool.wait_for_stable',
  get_selection: 'tool.get_selection',
  find_text: 'tool.find_text',
  hover: 'tool.hover',
  drag_drop: 'tool.drag_drop',
  press_keys: 'tool.press_keys',
  fetch_url: 'tool.fetch_url',
  research_url: 'tool.research_url',
  read_pdf: 'tool.read_pdf',
  read_youtube_transcript: 'tool.read_youtube_transcript',
  screenshot: 'tool.screenshot',
  full_page_screenshot: 'tool.screenshot',
  auto_screenshot: 'tool.staged_screenshot',
  staged_screenshot: 'tool.staged_screenshot',
  upload_file: 'tool.upload_file',
  download_resource_from_page: 'tool.download_resource',
  download_files: 'tool.download_files',
  download_social_media: 'tool.download_media',
  download_public_media: 'tool.download_media',
  list_downloads: 'tool.check_downloads',
  read_downloaded_file: 'tool.read_downloaded_file',
  scratchpad_write: 'tool.scratchpad_write',
  progress_update: 'tool.progress_update',
  progress_read: 'tool.progress_read',
  verify_form: 'tool.verify_form',
  solve_captcha: 'tool.solve_captcha',
  clarify: 'tool.clarify',
  get_window_info: 'tool.get_window_info',
  resize_window: 'tool.resize_window',
  inspect_viewport: 'tool.inspect_viewport',
  get_shadow_dom: 'tool.get_shadow_dom',
  shadow_dom_query: 'tool.shadow_dom_query',
  get_frames: 'tool.get_frames',
  iframe_read: 'tool.read_frame',
  iframe_click: 'tool.click',
  iframe_type: 'tool.type_text',
  chat_observe: 'tool.chat_observe',
  chat_send: 'tool.chat_send',
  delegate_research: 'tool.delegate_research',
  promote_iframe: 'tool.navigate',
  schedule_resume: 'tool.schedule_resume',
  schedule_task: 'tool.schedule_task',
  done: 'tool.done',
  done_json: 'tool.done',
  load_skill: 'tool.load_skill',
  execute_webmcp_tool: 'tool.execute_webmcp_tool',
  list_webmcp_tools: 'tool.list_webmcp_tools',
  beep: 'tool.beep',
  gmail_count_results: 'tool.gmail_count_results',
  carousel_navigate: 'tool.navigate',
};

function isTerminalDoneTool(name) {
  return name === 'done' || name === 'done_json';
}

function friendlyToolLabel(name, args) {
  // Add context from args where it makes sense
  if ((name === 'click' || name === 'click_ax' || name === 'iframe_click') && args?.selector) {
    return t('tool.click.selector', { selector: truncate(args.selector, 30) });
  }
  if ((name === 'click' || name === 'click_ax' || name === 'iframe_click') && args?.index != null) {
    return t('tool.click.index', { index: args.index });
  }
  // NOTE: only type_text previews its text. type_ax / set_field / iframe_type
  // are the preferred form-filling tools and routinely carry passwords, OTP
  // codes, and API keys — never render their values in the always-visible label.
  if (name === 'type_text' && args?.text) {
    return t('tool.type_text.text', { text: truncate(args.text, 25) });
  }
  if (name === 'press_keys' && (args?.key || args?.keys)) return t('tool.press_keys.keys', { keys: truncate(args.key || args.keys, 25) });
  if (name === 'scroll') return t('tool.scroll.direction', { direction: args?.direction || 'down' });
  if (name === 'extract_data') return t('tool.extract_data.type', { type: args?.type || 'data' });
  if (name === 'wait_for_element' && args?.selector) return t('tool.wait_for_element.selector', { selector: truncate(args.selector, 30) });
  const key = TOOL_KEYS[name] || `tool.${name}`;
  const translated = t(key);
  if (translated && translated !== key) return translated;
  if (typeof name === 'string' && name.trim()) {
    const cleaned = name.replace(/_ax$/, '').replace(/[_-]+/g, ' ').trim();
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return name || '';
}

const LABEL_ARG_KEYS = ['selector', 'index', 'key', 'keys', 'direction', 'type'];

// Persisted step labels are plain textContent, so a later locale change would
// otherwise leave old steps in the previous language (applyDOMTranslations only
// touches data-i18n elements). Steps store their tool + label-relevant args in
// dataset so the locale-change handler can recompute them via refreshRenderedStepLabels().
// Large tool payloads (e.g. 100k CSS in inject_css) are omitted to preserve the
// tab-chat persistence budget.
function safeLabelArgs(args) {
  if (!args || typeof args !== 'object') return '';
  const filtered = {};
  for (const k of LABEL_ARG_KEYS) {
    if (args[k] != null) {
      filtered[k] = typeof args[k] === 'string' ? args[k].slice(0, 80) : args[k];
    }
  }
  try {
    const json = JSON.stringify(filtered);
    return json === '{}' ? '' : json;
  } catch {
    return '';
  }
}

function refreshRenderedStepLabels(root) {
  const scope = root || document;
  scope.querySelectorAll('.step-item[data-tool] .step-label').forEach((labelEl) => {
    const step = labelEl.closest('.step-item');
    if (!step || !step.dataset.labelSource) return;
    if (step.dataset.labelSource === 'done-terminal' && step.dataset.doneLabelKey) {
      labelEl.textContent = String(t(step.dataset.doneLabelKey)).trim();
      return;
    }
    if (step.dataset.labelSource !== 'friendly') return;
    let args = null;
    try {
      args = step.dataset.args ? JSON.parse(step.dataset.args) : null;
    } catch {
      args = null;
    }
    labelEl.textContent = friendlyToolLabel(step.dataset.tool || '', args);
  });
  scope.querySelectorAll('.step-details > .detail-label').forEach((el) => {
    el.textContent = t('sp.step.input_label');
  });
  scope.querySelectorAll('.detail-result > .detail-label').forEach((el) => {
    el.textContent = t('sp.step.result_label');
  });
  scope.querySelectorAll('.step-details-toggle').forEach((el) => {
    el.textContent = t('sp.step.details');
  });
}

function formatScheduledTime(value) {
  const ms = Date.parse(value || '');
  if (!Number.isFinite(ms)) return t('sp.scheduled.time_unknown');
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

function scheduledStatusLabel(status) {
  return t(`sp.scheduled.status.${status || 'pending'}`);
}

function scheduledJobTitle(job) {
  return String(job?.title || (job?.kind === 'resume' ? t('sp.scheduled.resume_title') : t('sp.scheduled.task_title')));
}

function scheduledJobMeta(job) {
  const parts = [scheduledStatusLabel(job.status)];
  if (job.nextRunAt && ['pending', 'queued', 'paused'].includes(job.status)) {
    parts.push(t('sp.scheduled.next', { time: formatScheduledTime(job.nextRunAt) }));
  }
  if (job?.source === 'watch') {
    const seconds = Number(job.watch?.intervalSeconds);
    if (Number.isFinite(seconds)) parts.push(`${seconds}s`);
    parts.push(job.watch?.keep ? t('sp.scheduled.watch_keep') : t('sp.scheduled.watch_once'));
    if (job.watch?.beep) parts.push(`🔔 ${job.watch?.beepStyle || 'default'}`);
    if (job.watch?.lastObservation && job.status !== 'completed') {
      parts.push(truncate(String(job.watch.lastObservation), 80));
    }
    if (job.watch?.lastAlertWarning) {
      parts.push(truncate(String(job.watch.lastAlertWarning), 80));
    }
  } else if (job.schedule?.type === 'recurring' && job.schedule?.interval_minutes) {
    parts.push(t('sp.scheduled.recurring', { minutes: job.schedule.interval_minutes }));
  }
  if (job.status === 'needs_user_input' && job.pendingClarify?.question) {
    parts.push(truncate(String(job.pendingClarify.question), 80));
  }
  if (job.status === 'completed' && job.lastResult) {
    parts.push(truncate(String(job.lastResult), 80));
  }
  if (job.systemOneVerdict?.decision === 'downgrade') parts.push(t('st.system_one.uncertain'));
  if (job.lastError) {
    parts.push(truncate(String(job.lastError), 80));
  }
  return parts.filter(Boolean).join(' · ');
}

function scheduledJobActions(job) {
  const actions = [];
  if (job.status === 'paused') {
    actions.push(['resume', t('sp.scheduled.resume')], ['delete', t('sp.scheduled.delete')]);
  } else if (['pending', 'queued', 'needs_user_input'].includes(job.status)) {
    actions.push(['run', t('sp.scheduled.run_now')], ['pause', t('sp.scheduled.pause')], ['cancel', t('sp.scheduled.cancel')]);
  } else if (job.status === 'running') {
    actions.push(['cancel', t('sp.scheduled.cancel')]);
  } else if (['failed', 'completed', 'cancelled'].includes(job.status)) {
    actions.push(['delete', t('sp.scheduled.delete')]);
  }
  return actions;
}

const SCHEDULED_VISIBLE_STATUSES = new Set(['pending', 'queued', 'paused', 'running', 'needs_user_input', 'failed', 'completed']);
const COMPLETED_SCHEDULED_JOB_AUTO_HIDE_MS = 15 * 1000;
const pinnedCompletedScheduledJobIds = new Set();
const pendingScheduledPlannerFallbackMessages = new Map();
const pendingScheduledPageFeedback = new Map();
const scheduledAssistantPreparationJobIds = new Set();
let scheduledJobAutoHideTimer = null;

function visibleScheduledJobs(jobs = []) {
  const now = Date.now();
  return jobs.filter((job) => {
    if (!SCHEDULED_VISIBLE_STATUSES.has(job.status)) return false;
    if (job.status !== 'completed') return true;
    if (pinnedCompletedScheduledJobIds.has(String(job.id || ''))) return true;
    const completedAt = Date.parse(job?.completedAt || job?.updatedAt || job?.lastRunAt || '');
    if (!Number.isFinite(completedAt)) return true;
    return now - completedAt < COMPLETED_SCHEDULED_JOB_AUTO_HIDE_MS;
  });
}

function scheduleCompletedJobAutoHide(jobs = []) {
  if (scheduledJobAutoHideTimer) {
    clearTimeout(scheduledJobAutoHideTimer);
    scheduledJobAutoHideTimer = null;
  }
  const now = Date.now();
  let nextDelay = Infinity;
  for (const job of jobs) {
    if (job?.status !== 'completed') continue;
    if (pinnedCompletedScheduledJobIds.has(String(job.id || ''))) continue;
    const completedAt = Date.parse(job?.completedAt || job?.updatedAt || job?.lastRunAt || '');
    if (!Number.isFinite(completedAt)) continue;
    const remaining = COMPLETED_SCHEDULED_JOB_AUTO_HIDE_MS - (now - completedAt);
    if (remaining > 0) nextDelay = Math.min(nextDelay, remaining);
  }
  if (Number.isFinite(nextDelay)) {
    scheduledJobAutoHideTimer = setTimeout(() => {
      scheduledJobAutoHideTimer = null;
      refreshScheduledJobs();
    }, Math.max(0, Math.ceil(nextDelay)));
  }
}

function scheduledJobTabId(job) {
  const tabId = job?.tabId ?? job?.target?.tabId ?? null;
  if (tabId == null) return null;
  const numeric = Number(tabId);
  return Number.isFinite(numeric) ? numeric : tabId;
}

function isUrlTargetScheduledJob(job) {
  return job?.kind === 'task' && job?.target?.type === 'url';
}

function findScheduledClarifyCard(jobId, clarifyId) {
  for (const card of messagesEl?.querySelectorAll?.('.clarify-card[data-scheduled-job-id]') || []) {
    if (card.dataset.scheduledJobId === String(jobId) && card.dataset.clarifyId === String(clarifyId)) {
      return card;
    }
  }
  return null;
}

function findScheduledClarifyCardForJob(jobId) {
  for (const card of messagesEl?.querySelectorAll?.('.clarify-card[data-scheduled-job-id]') || []) {
    if (card.dataset.scheduledJobId === String(jobId)) return card;
  }
  return null;
}

function findScheduledAssistantMessageForJob(jobId) {
  const id = String(jobId || '');
  if (!id) return null;
  const messages = Array.from(
    messagesEl?.querySelectorAll?.('.message.assistant[data-scheduled-job-id]') || [],
  );
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i].dataset.scheduledJobId === id) return messages[i];
  }
  const card = findScheduledClarifyCardForJob(id);
  const msgEl = card?.closest?.('.message.assistant');
  if (msgEl) return msgEl;
  if (currentAssistantEl?.dataset?.scheduledJobId === id) return currentAssistantEl;
  return null;
}

function queueScheduledPlannerFallbackMessage(jobId, message) {
  const id = String(jobId || '');
  if (!id || !message) return;
  pendingScheduledPlannerFallbackMessages.delete(id);
  pendingScheduledPlannerFallbackMessages.set(id, message);
  while (pendingScheduledPlannerFallbackMessages.size > 50) {
    pendingScheduledPlannerFallbackMessages.delete(
      pendingScheduledPlannerFallbackMessages.keys().next().value,
    );
  }
}

function flushScheduledPlannerFallbackMessage(jobId, assistantEl = null) {
  const id = String(jobId || '');
  if (!id || !pendingScheduledPlannerFallbackMessages.has(id)) return false;
  if (!assistantEl) assistantEl = findScheduledAssistantMessageForJob(id);
  if (!assistantEl) return false;
  const message = pendingScheduledPlannerFallbackMessages.get(id);
  pendingScheduledPlannerFallbackMessages.delete(id);
  addPlannerFallbackNote(message, assistantEl);
  return true;
}

function flushScheduledPageFeedback(jobId, assistantEl) {
  const id = String(jobId || '');
  if (!assistantEl || !pendingScheduledPageFeedback.has(id)) return;
  const events = pendingScheduledPageFeedback.get(id);
  pendingScheduledPageFeedback.delete(id);
  for (const data of events.values()) renderPageFeedbackNote(assistantEl, data, t);
  schedulePersist();
}

function ensureScheduledTerminalMessage(job) {
  const jobId = job?.id ? String(job.id) : '';
  if (!jobId || !isUrlTargetScheduledJob(job)) return null;
  const existing = findScheduledAssistantMessageForJob(jobId);
  if (existing && scheduledAssistantPreparationJobIds.has(jobId)) return existing;
  if (existing) {
    flushScheduledPlannerFallbackMessage(jobId, existing);
    flushScheduledPageFeedback(jobId, existing);
    return existing;
  }
  resetChatNavigation();
  const msgEl = addMessage('assistant', '');
  msgEl.dataset.scheduledJobId = jobId;
  flushScheduledPlannerFallbackMessage(jobId, msgEl);
  flushScheduledPageFeedback(jobId, msgEl);
  return msgEl;
}

function ensureScheduledClarifyCards(jobs = []) {
  if (!messagesEl) return;
  for (const job of jobs) {
    const pending = job?.pendingClarify;
    if (job?.status !== 'needs_user_input' || !pending?.clarifyId) continue;
    const jobTabId = scheduledJobTabId(job);
    if (!isUrlTargetScheduledJob(job) && jobTabId != null && currentTabId != null && String(jobTabId) !== String(currentTabId)) continue;
    if (findScheduledClarifyCard(job.id, pending.clarifyId)) continue;
    renderClarifyCard({
      ...pending,
      scheduledJobId: job.id,
      scheduledTabId: jobTabId,
      forceNewScheduledCard: true,
    });
  }
}

function renderScheduledJobs(jobs = []) {
  if (!scheduledJobsEl) return;
  const visible = visibleScheduledJobs(jobs);
  scheduleCompletedJobAutoHide(jobs);
  scheduledJobsEl.replaceChildren();
  scheduledJobsEl.classList.toggle('hidden', visible.length === 0);
  for (const job of visible) {
    const card = document.createElement('div');
    card.className = 'scheduled-job-card';
    card.dataset.jobId = job.id;
    card.dataset.status = job.status;
    card.dataset.source = job.source || '';

    const title = document.createElement('div');
    title.className = 'scheduled-job-title';
    title.textContent = scheduledJobTitle(job);
    card.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'scheduled-job-actions';
    for (const [action, label] of scheduledJobActions(job)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.action = action;
      btn.dataset.jobId = job.id;
      btn.textContent = label;
      actions.appendChild(btn);
    }
    card.appendChild(actions);

    const meta = document.createElement('div');
    meta.className = 'scheduled-job-meta';
    meta.textContent = scheduledJobMeta(job);
    card.appendChild(meta);

    scheduledJobsEl.appendChild(card);
  }
  ensureScheduledClarifyCards(visible);
}

async function refreshScheduledJobs({ tabId = null } = {}) {
  if (!scheduledJobsEl) return;
  try {
    const response = await sendToBackground('list_scheduled_jobs', { all: true });
    const jobs = response?.jobs || [];
    if (tabId != null && currentTabId !== tabId) return jobs;
    renderScheduledJobs(jobs);
    return jobs;
  } catch (e) {
    console.warn('[WebBrain] failed to refresh scheduled jobs:', e);
    return [];
  }
}

async function scheduledJobAction(action, jobId) {
  const actionMap = {
    run: 'run_scheduled_job_now',
    pause: 'pause_scheduled_job',
    resume: 'resume_scheduled_job',
    cancel: 'cancel_scheduled_job',
    delete: 'delete_scheduled_job',
  };
  const bgAction = actionMap[action];
  if (!bgAction || !jobId) return;
  const tabId = currentTabId;
  try {
    const response = await sendToBackground(bgAction, { jobId });
    if (response && (response.ok === false || response.success === false)) {
      if (currentTabId === tabId) {
        addMessage('error', t('sp.error_prefix', { msg: response.error || 'Scheduled job action failed.' }));
      }
    }
    await refreshScheduledJobs({ tabId });
  } catch (e) {
    if (currentTabId === tabId) {
      addMessage('error', t('sp.error_prefix', { msg: e.message }), { quota: e.quota });
    }
  }
}

const QUEUED_PROMPT_DRAIN_RETRY_MS = 1_000;
const queuedPromptDrainRetryTimers = new Map();

function cancelQueuedPromptDrainRetry(tabId) {
  const numericTabId = Number(tabId);
  const timerId = queuedPromptDrainRetryTimers.get(numericTabId);
  if (timerId != null) clearTimeout(timerId);
  queuedPromptDrainRetryTimers.delete(numericTabId);
}

function scheduleQueuedPromptDrainRetry(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId) || queuedPromptDrainRetryTimers.has(numericTabId)) return;
  const timerId = setTimeout(() => {
    queuedPromptDrainRetryTimers.delete(numericTabId);
    void drainQueuedPromptsAfterRunSettles(numericTabId);
  }, QUEUED_PROMPT_DRAIN_RETRY_MS);
  queuedPromptDrainRetryTimers.set(numericTabId, timerId);
}

function hasQueuedPromptForTab(tabId) {
  return !!nextAutomaticQueuedComposerMessage(tabId)
    || hasQueuedContextMenuPromptForTab(tabId);
}

async function drainQueuedPromptsAfterRunSettles(tabId = currentTabId) {
  const numericTabId = Number(tabId);
  if (!sameTabId(currentTabId, numericTabId) || !sameTabId(renderedTabId, numericTabId)) {
    cancelQueuedPromptDrainRetry(numericTabId);
    return;
  }
  if (isConversationClearInProgress(tabId)) return;
  if (!hasQueuedPromptForTab(numericTabId)) {
    cancelQueuedPromptDrainRetry(numericTabId);
    return;
  }
  let runState = null;
  try {
    runState = await sendToBackground('agent_run_state', { tabId: numericTabId });
  } catch { /* retry while a queued prompt still needs the background reservation */ }
  if (!sameTabId(currentTabId, numericTabId) || !sameTabId(renderedTabId, numericTabId)) {
    cancelQueuedPromptDrainRetry(numericTabId);
    return;
  }
  if (isConversationClearInProgress(numericTabId)) return;
  if (!runState?.ok || runState.running || runState.starting) {
    scheduleQueuedPromptDrainRetry(numericTabId);
    return;
  }
  cancelQueuedPromptDrainRetry(numericTabId);
  if (drainQueuedComposerMessageForCurrentTab()) return;
  drainQueuedContextMenuPrompts();
}

function queueAgentUpdateDuringTabSwitch(msg) {
  const tabId = msg?.tabId;
  if (tabSwitchTransitionId == null || tabId == null) return false;
  // Never render into a DOM whose tab is changing. Target-tab events are
  // queued so updates newer than the fetched journal snapshot are not lost;
  // sequence de-duplication drops events the snapshot already replayed.
  if (tabId === tabSwitchTransitionId) queuedTabSwitchMessages.push(msg);
  return true;
}

function drainQueuedAgentUpdatesForTab(tabId) {
  if (!queuedTabSwitchMessages.length) return;
  const replay = [];
  const remaining = [];
  for (const msg of queuedTabSwitchMessages) {
    if (msg?.tabId === tabId) replay.push(msg);
    else remaining.push(msg);
  }
  queuedTabSwitchMessages = remaining;
  replay.forEach((msg) => handleAgentUpdateMessage(msg));
}

async function settleScheduledRun(event, job, tabId = currentTabId) {
  const runTabId = normalizePlanReviewTabId(tabId);
  const assistantEl = job?.id ? findScheduledAssistantMessageForJob(job.id) : currentAssistantEl;
  if (assistantEl) {
    finalizeSteps(assistantEl);
    const textEl = assistantEl.querySelector('.message-text');
    const watchPollEvent = ['polled', 'triggered'].includes(event);
    if (textEl && (watchPollEvent || !textEl.textContent.trim()) && (
      ['completed', 'clarification_required'].includes(event)
      || watchPollEvent
    ) && job?.lastResult) {
      textEl.innerHTML = formatMarkdown(job.lastResult, { recoverNestedMarkdown: true });
      addMessageCopyButton(assistantEl);
    }
  }
  const ownsActiveRun = !currentAssistantEl || currentAssistantEl === assistantEl;
  if (runTabId != null) {
    setTabProcessing(runTabId, false);
    setTabAbortRequested(runTabId, false);
  }
  if (ownsActiveRun && sameTabId(currentTabId, runTabId)) {
    syncSendButtonState();
    hideActivity();
    if (currentAssistantEl === assistantEl) currentAssistantEl = null;
    if (renderedTabId != null) await flushRenderedTabChat();
    await drainQueuedPromptsAfterRunSettles(runTabId);
  }
  // Terminal scheduled runs chime like live runs do. The attention flash
  // itself is owned by the background scheduler path — scheduled jobs keep
  // running even when this panel is closed, and the background already
  // suppresses the signal while the finished tab is being watched.
  if ((event === 'completed' || event === 'failed') && job?.source !== 'watch') {
    notifyCompletion({
      storeReviewSuccess: event === 'completed' && job?.lastOutcome === 'success',
    });
  }
}

function renderScheduledJobCreatedMessage(job, preferredMessage = null, root = messagesEl) {
  const jobId = job?.id ? String(job.id) : '';
  if (jobId) {
    const alreadyRendered = Array.from(
      root?.querySelectorAll?.('.message.system[data-scheduled-created-job-id]') || [],
    ).find((message) => message.dataset.scheduledCreatedJobId === jobId);
    if (alreadyRendered) {
      if (preferredMessage && preferredMessage !== alreadyRendered) preferredMessage.remove();
      return alreadyRendered;
    }
  }

  const title = scheduledJobTitle(job);
  const createdParams = {
    title,
    time: formatScheduledTime(job.nextRunAt || job.scheduledAt),
  };
  const createdHtml = preferredMessage
    ? tSystemHtml('sp.schedule_form.created', createdParams)
    : tSystemHtml('sp.scheduled.created', createdParams);
  const message = preferredMessage || addMessage('system', systemHtml(createdHtml));
  const textEl = preferredMessage?.querySelector('.message-text');
  if (textEl) textEl.innerHTML = createdHtml;
  // Runtime delivery and restored chat can converge on the same presentation
  // event. Persist the job identity in the DOM so remounts remain idempotent.
  if (jobId) message.dataset.scheduledCreatedJobId = jobId;
  return message;
}

async function handleScheduledJobEvent(data, tabId) {
  refreshScheduledJobs({ tabId: currentTabId });
  const event = data?.event;
  const job = data?.job;
  if (!event || !job) return;

  const sameTab = tabId == null || tabId === currentTabId;
  const runTabId = normalizePlanReviewTabId(tabId ?? currentTabId);
  const jobId = job?.id ? String(job.id) : '';
  const terminalScheduledEvent = ['completed', 'failed', 'clarification_required'].includes(event);
  const watchPollEvent = ['polled', 'triggered'].includes(event);
  const crossPanelScheduledEvent = isUrlTargetScheduledJob(job) && (
    event === 'needs_user_input' ||
    terminalScheduledEvent ||
    watchPollEvent
  );
  if (!sameTab && !crossPanelScheduledEvent) return;
  const scopeChangingScheduledEvent = event === 'running'
    || terminalScheduledEvent
    || watchPollEvent
    || event === 'needs_user_input';
  const preparingScheduledAssistant = event === 'running' && !!jobId;
  if (preparingScheduledAssistant) scheduledAssistantPreparationJobIds.add(jobId);
  if (scopeChangingScheduledEvent && runTabId != null) {
    try {
      await refreshConversationScopeState(runTabId);
    } catch (error) {
      if (preparingScheduledAssistant) scheduledAssistantPreparationJobIds.delete(jobId);
      throw error;
    }
  }

  const title = scheduledJobTitle(job);
  if (event === 'created') {
    renderScheduledJobCreatedMessage(job);
  } else if (event === 'running') {
    try {
      clearActiveChatPayloadForTab(runTabId);
      setTabProcessing(runTabId, true);
      setTabAbortRequested(runTabId, false);
      syncSendButtonState();
      if (job?.source === 'watch') {
        hideRecommendedActions();
        resetChatNavigation();
        currentAssistantEl = ensureScheduledTerminalMessage(job);
      } else {
        hideRecommendedActions();
        resetChatNavigation();
        currentAssistantEl = addMessage('assistant', '');
      }
      if (jobId) currentAssistantEl.dataset.scheduledJobId = jobId;
      flushScheduledPlannerFallbackMessage(jobId, currentAssistantEl);
      flushScheduledPageFeedback(jobId, currentAssistantEl);
      showActivity(t('sp.scheduled.running', { title }));
    } finally {
      if (preparingScheduledAssistant) scheduledAssistantPreparationJobIds.delete(jobId);
    }
  } else if (event === 'completed') {
    ensureScheduledTerminalMessage(job);
    await settleScheduledRun(event, job, runTabId);
  } else if (event === 'polled' || event === 'triggered') {
    ensureScheduledTerminalMessage(job);
    await settleScheduledRun(event, job, runTabId);
  } else if (event === 'failed') {
    addMessage('error', t('sp.scheduled.failed', { title, msg: job.lastError || t('sp.scheduled.unknown_error') }));
    await settleScheduledRun(event, job, runTabId);
  } else if (event === 'clarification_required') {
    ensureScheduledTerminalMessage(job);
    await settleScheduledRun(event, job, runTabId);
  } else if (event === 'needs_user_input') {
    ensureScheduledClarifyCards([job]);
    hideActivity();
    setTabAbortRequested(runTabId, false);
    if (currentAssistantEl) {
      clearActiveChatPayloadForTab(runTabId);
      setTabProcessing(runTabId, true);
      syncSendButtonState();
      hideRecommendedActions();
    } else {
      setTabProcessing(runTabId, false);
      syncSendButtonState();
      addMessage('system', systemHtml(tSystemHtml('sp.scheduled.needs_user_input', { title })));
      drainQueuedPromptsAfterRunSettles(runTabId);
    }
  }
}

if (scheduledJobsEl) {
  scheduledJobsEl.addEventListener('click', (e) => {
    const card = e.target.closest('.scheduled-job-card[data-job-id]');
    if (card?.dataset.status === 'completed') {
      pinnedCompletedScheduledJobIds.add(String(card.dataset.jobId || ''));
    }
    const btn = e.target.closest('button[data-action][data-job-id]');
    if (!btn) return;
    scheduledJobAction(btn.dataset.action, btn.dataset.jobId);
  });
}

function datetimeLocalValue(ms) {
  const d = new Date(ms);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function isHttpScheduleUrl(value) {
  try {
    const url = new URL(String(value || ''));
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// Drops the sentence punctuation and unmatched closing brackets a URL picked
// up from the prose around it, but keeps a bracket that closes one inside the
// address (https://en.wikipedia.org/wiki/Function_(mathematics)).
function trimScheduleUrlProse(raw) {
  let url = raw;
  for (;;) {
    const last = url.slice(-1);
    const opener = last === ')' ? '(' : last === ']' ? '[' : '';
    if (/[.,;:!?…]/.test(last) || (opener && url.split(last).length > url.split(opener).length)) {
      url = url.slice(0, -1);
    } else {
      return url;
    }
  }
}

// The one http(s) address a task's prompt names, so "check https://example.com/
// every day" targets that page rather than whatever tab is open. As in chat
// links, curly quotes, guillemets and CJK punctuation end the address.
function scheduleUrlFromPrompt(prompt) {
  const urls = new Set();
  for (const match of String(prompt || '').matchAll(/https?:\/\/[^\s<>"'`“”‘’„‚«»‹›「」『』【】〔〕〈〉《》（）［］｛｝、。，；：！？]+/gi)) {
    const url = trimScheduleUrlProse(match[0]);
    if (isHttpScheduleUrl(url)) urls.add(url);
  }
  return urls.size === 1 ? [...urls][0] : '';
}

async function getCurrentScheduleUrl(tabId = currentTabId) {
  if (tabId == null) return '';
  try {
    const tab = await chrome.tabs.get(tabId);
    return tab?.url || '';
  } catch {
    return '';
  }
}

function addScheduleField(form, labelText, control) {
  const label = document.createElement('label');
  label.className = 'schedule-field';
  const span = document.createElement('span');
  span.textContent = labelText;
  label.appendChild(span);
  label.appendChild(control);
  form.appendChild(label);
  return label;
}

function getScheduleComposerControls(form) {
  return {
    titleInput: form?.querySelector('.schedule-title'),
    promptInput: form?.querySelector('.schedule-prompt'),
    scheduleType: form?.querySelector('.schedule-type'),
    timeMode: form?.querySelector('.schedule-time-mode'),
    afterInput: form?.querySelector('.schedule-after'),
    runAtInput: form?.querySelector('.schedule-run-at'),
    intervalInput: form?.querySelector('.schedule-interval'),
    targetType: form?.querySelector('.schedule-target-type'),
    urlInput: form?.querySelector('.schedule-url'),
    modeInput: form?.querySelector('.schedule-mode'),
    errorEl: form?.querySelector('.schedule-error'),
    submit: form?.querySelector('.schedule-submit'),
    cancel: form?.querySelector('.schedule-cancel'),
  };
}

function getScheduleComposerTabId(form) {
  const rawTabId = form?.dataset?.tabId;
  const parsed = rawTabId != null && rawTabId !== '' ? Number(rawTabId) : currentTabId;
  return Number.isFinite(parsed) ? parsed : currentTabId;
}

function updateScheduleComposerVisibility(form) {
  const { scheduleType, timeMode, afterInput, runAtInput, intervalInput, targetType, urlInput } = getScheduleComposerControls(form);
  afterInput?.closest('.schedule-field')?.classList.toggle('hidden', timeMode?.value !== 'after');
  runAtInput?.closest('.schedule-field')?.classList.toggle('hidden', timeMode?.value !== 'at');
  intervalInput?.closest('.schedule-field')?.classList.toggle('hidden', scheduleType?.value !== 'recurring');
  urlInput?.closest('.schedule-field')?.classList.toggle('hidden', targetType?.value !== 'url');
}

async function submitScheduleComposer(e, form) {
  e.preventDefault();
  const {
    titleInput,
    promptInput,
    scheduleType,
    timeMode,
    afterInput,
    runAtInput,
    intervalInput,
    targetType,
    urlInput,
    modeInput,
    errorEl,
    submit,
  } = getScheduleComposerControls(form);
  const tabId = getScheduleComposerTabId(form);
  if (tabId == null || !promptInput || !scheduleType || !timeMode || !afterInput || !runAtInput || !intervalInput || !targetType || !urlInput || !modeInput || !errorEl || !submit) {
    return;
  }

  errorEl.textContent = '';
  const prompt = promptInput.value.trim();
  if (!prompt) {
    errorEl.textContent = t('sp.schedule_form.error_prompt');
    return;
  }

  const schedule = { type: scheduleType.value };
  if (timeMode.value === 'after') {
    const minutes = Number(afterInput.value);
    if (!Number.isFinite(minutes) || minutes < 0) {
      errorEl.textContent = t('sp.schedule_form.error_time');
      return;
    }
    schedule.after_seconds = Math.round(minutes * 60);
  } else {
    const runAtMs = Date.parse(runAtInput.value);
    if (!Number.isFinite(runAtMs)) {
      errorEl.textContent = t('sp.schedule_form.error_time');
      return;
    }
    schedule.run_at = new Date(runAtMs).toISOString();
  }
  if (schedule.type === 'recurring') {
    const interval = Number(intervalInput.value);
    if (!Number.isFinite(interval) || interval < 1) {
      errorEl.textContent = t('sp.schedule_form.error_interval');
      return;
    }
    schedule.interval_minutes = Math.floor(interval);
  }

  const target = { type: targetType.value };
  if (target.type === 'url') {
    const url = urlInput.value.trim();
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('bad protocol');
      target.url = parsed.href;
    } catch {
      errorEl.textContent = t('sp.schedule_form.error_url');
      return;
    }
  }

  submit.disabled = true;
  try {
    const title = titleInput?.value?.trim() || prompt.slice(0, 80) || t('sp.scheduled.task_title');
    const res = await sendToBackground('create_scheduled_job', {
      tabId,
      job: { title, prompt, schedule, target, mode: modeInput.value },
    });
    if (res?.success === false || res?.ok === false || !res?.scheduledAt) {
      throw new Error(res?.error || 'Could not create scheduled job.');
    }
    if (currentTabId !== tabId) {
      replaceCachedScheduleComposer(tabId, form.dataset.composerId, {
        id: res.jobId,
        title,
        scheduledAt: res.scheduledAt,
      });
      return;
    }
    const msgEl = form.closest('.message');
    form.remove();
    renderScheduledJobCreatedMessage({
      id: res.jobId,
      title,
      scheduledAt: res.scheduledAt,
    }, msgEl);
    await refreshScheduledJobs({ tabId });
  } catch (err) {
    if (currentTabId !== tabId) {
      updateCachedScheduleComposerError(tabId, form.dataset.composerId, err.message);
      return;
    }
    submit.disabled = false;
    errorEl.textContent = err.message;
  }
}

// Live control values are not part of the markup a cached chat is rebuilt
// from, so the target the form shows is also written to attributes.
function syncScheduleTargetAttributes(form) {
  const { targetType, urlInput } = getScheduleComposerControls(form);
  if (!targetType || !urlInput) return;
  urlInput.setAttribute('value', urlInput.value);
  for (const option of targetType.options || []) {
    if (option.value === targetType.value) option.setAttribute('selected', '');
    else option.removeAttribute('selected');
  }
}

// The target follows the URL the prompt names until the person picks a target
// themselves; both live on the form so a restored composer keeps them.
function applyScheduleTarget(form, prompt) {
  const { targetType, urlInput } = getScheduleComposerControls(form);
  if (!targetType || !urlInput) return;
  const targetUrl = scheduleUrlFromPrompt(prompt) || form.dataset.initialUrl || '';
  if (isHttpScheduleUrl(targetUrl)) {
    urlInput.value = targetUrl;
    targetType.value = 'url';
  } else {
    urlInput.value = '';
    targetType.value = 'current_tab';
  }
  updateScheduleComposerVisibility(form);
  syncScheduleTargetAttributes(form);
}

function bindScheduleComposer(form) {
  if (!form || form.dataset.bound) return;
  const { scheduleType, timeMode, targetType, urlInput, promptInput, cancel } = getScheduleComposerControls(form);
  form.dataset.bound = 'true';
  scheduleType?.addEventListener('change', () => updateScheduleComposerVisibility(form));
  timeMode?.addEventListener('change', () => updateScheduleComposerVisibility(form));
  targetType?.addEventListener('change', () => {
    form.dataset.targetChosen = 'true';
    updateScheduleComposerVisibility(form);
    syncScheduleTargetAttributes(form);
  });
  urlInput?.addEventListener('input', () => {
    form.dataset.targetChosen = 'true';
    syncScheduleTargetAttributes(form);
  });
  promptInput?.addEventListener('input', () => {
    if (form.dataset.targetChosen !== 'true') applyScheduleTarget(form, promptInput.value);
  });
  updateScheduleComposerVisibility(form);
  cancel?.addEventListener('click', () => form.closest('.message')?.remove());
  form.addEventListener('submit', (e) => submitScheduleComposer(e, form));
}

function replaceCachedScheduleComposer(tabId, composerId, job) {
  const cached = tabChats.get(tabId);
  if (typeof cached !== 'string' || !composerId) return;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = cached;
  const form = wrapper.querySelector(`form.schedule-composer[data-composer-id="${composerId}"]`);
  const msgEl = form?.closest('.message');
  const textEl = msgEl?.querySelector('.message-text');
  if (!form || !msgEl || !textEl) return;
  form.remove();
  renderScheduledJobCreatedMessage(job, msgEl, wrapper);
  persistTabChat(tabId, wrapper.innerHTML);
}

function updateCachedScheduleComposerError(tabId, composerId, message) {
  const cached = tabChats.get(tabId);
  if (typeof cached !== 'string' || !composerId) return;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = cached;
  const form = wrapper.querySelector(`form.schedule-composer[data-composer-id="${composerId}"]`);
  const submit = form?.querySelector('.schedule-submit');
  const errorEl = form?.querySelector('.schedule-error');
  if (!form || !submit || !errorEl) return;
  submit.disabled = false;
  errorEl.textContent = message || '';
  persistTabChat(tabId, wrapper.innerHTML);
}

async function renderScheduleComposer(prefillPrompt = '', tabId = currentTabId) {
  if (tabId == null) return;
  const initialScheduleUrl = await getCurrentScheduleUrl(tabId);
  if (currentTabId !== tabId) return;

  const msgEl = addMessage('system', systemHtml(t('sp.schedule_form.opened')));
  const content = msgEl.querySelector('.message-content');
  const form = document.createElement('form');
  form.className = 'schedule-composer';
  form.dataset.tabId = String(tabId);
  form.dataset.composerId = `schedule-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.className = 'schedule-title';
  titleInput.maxLength = 200;
  titleInput.placeholder = t('sp.schedule_form.title_placeholder');
  addScheduleField(form, t('sp.schedule_form.title'), titleInput);

  const promptInput = document.createElement('textarea');
  promptInput.className = 'schedule-prompt';
  promptInput.rows = 4;
  promptInput.required = true;
  promptInput.maxLength = 8000;
  promptInput.placeholder = t('sp.schedule_form.prompt_placeholder');
  promptInput.value = prefillPrompt;
  addScheduleField(form, t('sp.schedule_form.prompt'), promptInput);

  const row = document.createElement('div');
  row.className = 'schedule-row';

  const scheduleType = document.createElement('select');
  scheduleType.className = 'schedule-type';
  scheduleType.innerHTML = `<option value="once">${escapeHtml(t('sp.schedule_form.once'))}</option><option value="recurring">${escapeHtml(t('sp.schedule_form.recurring'))}</option>`;
  addScheduleField(row, t('sp.schedule_form.type'), scheduleType);

  const timeMode = document.createElement('select');
  timeMode.className = 'schedule-time-mode';
  timeMode.innerHTML = `<option value="after">${escapeHtml(t('sp.schedule_form.in_minutes'))}</option><option value="at">${escapeHtml(t('sp.schedule_form.at_time'))}</option>`;
  addScheduleField(row, t('sp.schedule_form.when'), timeMode);
  form.appendChild(row);

  const afterInput = document.createElement('input');
  afterInput.type = 'number';
  afterInput.min = '0';
  afterInput.max = '10080';
  afterInput.step = '1';
  afterInput.value = '10';
  afterInput.className = 'schedule-after';
  addScheduleField(form, t('sp.schedule_form.after_minutes'), afterInput);

  const runAtInput = document.createElement('input');
  runAtInput.type = 'datetime-local';
  runAtInput.value = datetimeLocalValue(Date.now() + 10 * 60 * 1000);
  runAtInput.className = 'schedule-run-at';
  addScheduleField(form, t('sp.schedule_form.run_at'), runAtInput);

  const intervalInput = document.createElement('input');
  intervalInput.type = 'number';
  intervalInput.min = '1';
  intervalInput.step = '1';
  intervalInput.value = '60';
  intervalInput.className = 'schedule-interval';
  addScheduleField(form, t('sp.schedule_form.interval_minutes'), intervalInput);

  const targetType = document.createElement('select');
  targetType.className = 'schedule-target-type';
  targetType.innerHTML = `<option value="current_tab">${escapeHtml(t('sp.schedule_form.current_tab'))}</option><option value="url">${escapeHtml(t('sp.schedule_form.url'))}</option>`;
  addScheduleField(form, t('sp.schedule_form.target'), targetType);

  const urlInput = document.createElement('input');
  urlInput.type = 'url';
  urlInput.className = 'schedule-url';
  urlInput.placeholder = 'https://example.com/';
  addScheduleField(form, t('sp.schedule_form.target_url'), urlInput);
  form.dataset.initialUrl = isHttpScheduleUrl(initialScheduleUrl) ? initialScheduleUrl : '';
  applyScheduleTarget(form, prefillPrompt);

  const modeInput = document.createElement('select');
  modeInput.className = 'schedule-mode';
  modeInput.innerHTML = `<option value="act">${escapeHtml(t('sp.mode.act'))}</option><option value="ask">${escapeHtml(t('sp.mode.ask'))}</option><option value="dev">${escapeHtml(t('sp.mode.dev'))}</option>`;
  modeInput.value = autoModeSelection ? 'act' : (agentMode === 'dev' ? 'dev' : (agentMode === 'ask' ? 'ask' : 'act'));
  addScheduleField(form, t('sp.schedule_form.mode'), modeInput);

  const errorEl = document.createElement('div');
  errorEl.className = 'schedule-error';
  form.appendChild(errorEl);

  const actions = document.createElement('div');
  actions.className = 'schedule-form-actions';
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'schedule-submit';
  submit.textContent = t('sp.schedule_form.create');
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'schedule-cancel';
  cancel.textContent = t('sp.schedule_form.cancel');
  actions.appendChild(submit);
  actions.appendChild(cancel);
  form.appendChild(actions);

  bindScheduleComposer(form);
  content.appendChild(form);
  promptInput.focus();
  scrollToBottom({ force: true });
}

async function showScratchpad(tabId = currentTabId) {
  try {
    const res = await sendToBackground('get_scratchpad', { tabId });
    if (currentTabId !== tabId) return;
    const body = String(res?.body || '').trim();
    if (!res?.exists || !body || body === '(empty)') {
      addPersistentSlashMessage(t('sp.scratchpad.empty'));
      return;
    }
    const msgEl = addPersistentSlashMessage(systemHtml(`${t('sp.scratchpad.title_html')}<pre class="scratchpad-dump">${escapeHtml(body)}</pre>`));
    addScratchpadCopyButton(msgEl);
  } catch (e) {
    if (currentTabId !== tabId) return;
    addPersistentSlashMessage(systemHtml(tSystemHtml('sp.scratchpad.error', { msg: e.message })));
  }
}

const USER_MEMORY_FAILURE_REASON_KEYS = {
  invalid_or_sensitive: 'sp.memory.reason.invalid_or_sensitive',
  not_found: 'sp.memory.reason.not_found',
};

function userMemoryFailureMessage(res) {
  const reasonKey = USER_MEMORY_FAILURE_REASON_KEYS[res?.reason];
  if (reasonKey) return t(reasonKey);
  return t('sp.memory.error', { msg: res?.reason || res?.error || 'unknown error' });
}

async function showUserMemory(tabId = currentTabId) {
  try {
    const res = await sendToBackground('get_user_memory');
    if (currentTabId !== tabId) return;
    if (!res?.ok) {
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.memory.error', { msg: res?.error || 'unknown error' })));
      return;
    }
    const records = (Array.isArray(res.records) ? res.records : [])
      .filter((record) => record && !record.archivedAt && record.text);
    if (!records.length) {
      addPersistentSlashMessage(t('sp.memory.empty'));
      return;
    }
    const body = records.map((record) => {
      const kind = record.kind || 'preference';
      return `${record.id} [${kind}] ${record.text}`;
    }).join('\n');
    const msgEl = addPersistentSlashMessage(systemHtml(`${t('sp.memory.title_html')}<pre class="scratchpad-dump">${escapeHtml(body)}</pre>`));
    addScratchpadCopyButton(msgEl);
  } catch (e) {
    if (currentTabId !== tabId) return;
    addPersistentSlashMessage(systemHtml(tSystemHtml('sp.memory.error', { msg: e.message })));
  }
}

async function rememberUserMemory(note, tabId = currentTabId) {
  const text = String(note || '').trim();
  if (!text) {
    if (currentTabId !== tabId) return;
    showComposerToast(t('sp.memory.remember_empty'), { duration: 5000 });
    return;
  }
  try {
    const res = await sendToBackground('add_user_memory', { text });
    if (currentTabId !== tabId) return;
    if (!res?.ok) {
      showComposerToast(userMemoryFailureMessage(res), { duration: 5000 });
      return;
    }
    showComposerToast(t('sp.memory.remembered'));
  } catch (e) {
    if (currentTabId !== tabId) return;
    showComposerToast(t('sp.memory.error', { msg: e.message }), { duration: 5000 });
  }
}

async function forgetUserMemory(id, tabId = currentTabId) {
  const memoryId = String(id || '').trim();
  if (!memoryId) {
    if (currentTabId !== tabId) return;
    showComposerToast(t('sp.memory.forget_empty'), { duration: 5000 });
    return;
  }
  try {
    const res = await sendToBackground('delete_user_memory', { id: memoryId });
    if (currentTabId !== tabId) return;
    if (!res?.ok) {
      showComposerToast(userMemoryFailureMessage(res), { duration: 5000 });
      return;
    }
    showComposerToast(t('sp.memory.forgotten'));
  } catch (e) {
    if (currentTabId !== tabId) return;
    showComposerToast(t('sp.memory.error', { msg: e.message }), { duration: 5000 });
  }
}

const SAVED_WORKFLOW_FAILURE_REASON_KEYS = {
  conversation_required: 'sp.workflows.reason.no_trace',
  no_successful_trace: 'sp.workflows.reason.no_trace',
  successful_run_required: 'sp.workflows.reason.no_trace',
  no_replayable_steps: 'sp.workflows.reason.no_steps',
  not_found: 'sp.workflows.reason.not_found',
  name_required: 'sp.workflows.reason.name_required',
  http_start_url_required: 'sp.workflows.reason.http_start_url',
  normalization_failed: 'sp.workflows.reason.normalization_failed',
  invalid_workflow: 'sp.workflows.reason.normalization_failed',
};

const MAX_PORTABLE_WORKFLOW_FILE_BYTES = 1024 * 1024;

function savedWorkflowFailureMessage(res) {
  if (res?.reason === 'workflow_too_large') {
    return t('sp.workflows.error', { msg: 'portable workflow files must not exceed 1 MiB' });
  }
  if (res?.reason === 'workflow_limit') {
    return t('sp.workflows.error', { msg: 'the saved workflow limit of 100 has been reached' });
  }
  const reasonKey = SAVED_WORKFLOW_FAILURE_REASON_KEYS[res?.reason];
  return reasonKey
    ? t(reasonKey)
    : t('sp.workflows.error', { msg: res?.reason || res?.error || 'unknown error' });
}

const boundSavedWorkflowManagers = new WeakSet();

function setSavedWorkflowButtonLabel(button, label, workflowName = '') {
  button.textContent = label;
  button.title = label;
  if (workflowName) button.setAttribute('aria-label', `${label}: ${workflowName}`);
}

function savedWorkflowManagerActionButton(action, label, workflowName = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('data-workflow-action', action);
  setSavedWorkflowButtonLabel(button, label, workflowName);
  return button;
}

function renderSavedWorkflowManager(manager, workflows, tabId) {
  manager.replaceChildren();
  manager.className = 'workflow-manager';
  manager.dataset.tabId = String(tabId);

  for (const workflow of workflows) {
    const card = document.createElement('section');
    card.className = 'workflow-card';
    card.dataset.workflowId = workflow.id;

    const title = document.createElement('div');
    title.className = 'workflow-card-title';
    title.textContent = workflow.name;

    const meta = document.createElement('div');
    meta.className = 'workflow-card-meta';
    meta.textContent = t('sp.workflows.meta', {
      id: workflow.id,
      steps: workflow.steps?.length || 0,
      parameters: workflow.parameters?.length || 0,
    });

    const actions = document.createElement('div');
    actions.className = 'workflow-card-actions';
    if (!isStandaloneWindow) {
      actions.append(savedWorkflowManagerActionButton('run', t('sp.scheduled.run_now'), workflow.name));
    }
    actions.append(
      savedWorkflowManagerActionButton('rename', t('sp.workflows.rename'), workflow.name),
      savedWorkflowManagerActionButton('export', t('st.memory.export'), workflow.name),
      savedWorkflowManagerActionButton('delete', t('sp.scheduled.delete'), workflow.name),
    );

    const renameForm = document.createElement('form');
    renameForm.className = 'workflow-rename-form hidden';
    const renameInput = document.createElement('input');
    renameInput.type = 'text';
    renameInput.required = true;
    renameInput.maxLength = 80;
    renameInput.value = workflow.name;
    renameInput.setAttribute('aria-label', t('sp.workflows.rename'));
    const renameSubmit = document.createElement('button');
    renameSubmit.type = 'submit';
    renameSubmit.textContent = t('st.providers.save');
    const renameCancel = savedWorkflowManagerActionButton('cancel-rename', t('sp.schedule_form.cancel'), workflow.name);
    renameForm.append(renameInput, renameSubmit, renameCancel);

    card.append(title, meta, actions, renameForm);
    manager.appendChild(card);
  }
  bindSavedWorkflowManager(manager);
}

async function refreshSavedWorkflowManager(manager, tabId) {
  const res = await sendToBackground('list_saved_workflows');
  if (currentTabId !== tabId || !manager.isConnected) return;
  if (!res?.ok) throw new Error(res?.error || 'unknown error');
  const workflows = Array.isArray(res.workflows) ? res.workflows : [];
  if (!workflows.length) {
    manager.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'workflow-manager-empty';
    empty.textContent = t('sp.workflows.empty');
    manager.appendChild(empty);
    return;
  }
  renderSavedWorkflowManager(manager, workflows, tabId);
}

function bindSavedWorkflowManager(manager) {
  if (!manager || boundSavedWorkflowManagers.has(manager)) return;
  boundSavedWorkflowManagers.add(manager);
  manager.addEventListener('click', async (event) => {
    const button = event.target?.closest?.('button[data-workflow-action]');
    if (!button || !manager.contains(button)) return;
    const card = button.closest('.workflow-card');
    const workflowId = String(card?.dataset?.workflowId || '');
    const tabId = Number(manager.dataset.tabId);
    if (!card || !workflowId || !Number.isFinite(tabId)) return;
    const action = button.dataset.workflowAction;
    const form = card.querySelector('.workflow-rename-form');
    const workflowName = card.querySelector('.workflow-card-title')?.textContent || workflowId;
    if (action === 'rename' || action === 'cancel-rename') {
      form?.classList.toggle('hidden', action !== 'rename');
      if (action === 'rename') {
        const input = form?.querySelector('input');
        input?.focus();
        input?.select();
      }
      return;
    }
    if (action === 'delete' && button.dataset.deleteArmed !== 'true') {
      button.dataset.deleteArmed = 'true';
      button.classList.add('confirm-delete');
      setSavedWorkflowButtonLabel(button, t('sp.workflows.delete_confirm'), workflowName);
      setTimeout(() => {
        if (!button.isConnected || button.disabled) return;
        button.dataset.deleteArmed = 'false';
        button.classList.remove('confirm-delete');
        setSavedWorkflowButtonLabel(button, t('sp.scheduled.delete'), workflowName);
      }, 4000);
      return;
    }
    button.disabled = true;
    try {
      if (action === 'run') await prepareSavedWorkflowRun(workflowId, tabId);
      else if (action === 'export') await exportSavedWorkflow(workflowId, tabId);
      else if (action === 'delete' && await deleteSavedWorkflow(workflowId, tabId)) {
        await refreshSavedWorkflowManager(manager, tabId);
      }
    } catch (error) {
      if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
    } finally {
      if (button.isConnected) {
        button.disabled = false;
        if (action === 'delete') {
          button.dataset.deleteArmed = 'false';
          button.classList.remove('confirm-delete');
          setSavedWorkflowButtonLabel(button, t('sp.scheduled.delete'), workflowName);
        }
      }
    }
  });
  manager.addEventListener('submit', async (event) => {
    const form = event.target?.closest?.('form.workflow-rename-form');
    if (!form || !manager.contains(form)) return;
    event.preventDefault();
    const card = form.closest('.workflow-card');
    const workflowId = String(card?.dataset?.workflowId || '');
    const tabId = Number(manager.dataset.tabId);
    const input = form.querySelector('input');
    const submit = form.querySelector('button[type="submit"]');
    if (!workflowId || !Number.isFinite(tabId) || !input || !submit) return;
    input.value = input.value.trim();
    if (!input.value) {
      input.reportValidity();
      return;
    }
    submit.disabled = true;
    try {
      if (await renameSavedWorkflow(workflowId, input.value, tabId)) {
        await refreshSavedWorkflowManager(manager, tabId);
      }
    } catch (error) {
      if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
    } finally {
      if (submit.isConnected) submit.disabled = false;
    }
  });
}

function teacherModeFailureMessage(res) {
  if (res?.reason === 'already_active') return t('sp.teach.already_active');
  if (res?.reason === 'no_active_session') return t('sp.teach.inactive');
  if (res?.reason === 'agent_running') return t('sp.teach.agent_running');
  if (res?.reason === 'capture_unavailable') return t('sp.teach.capture_unavailable');
  return savedWorkflowFailureMessage(res);
}

async function showTeacherModeStatus(tabId = currentTabId) {
  try {
    const res = await sendToBackground('get_teacher_mode', { tabId });
    if (currentTabId !== tabId) return;
    if (!res?.ok) throw new Error(res?.error || res?.reason || 'unknown error');
    addPersistentSlashMessage(res.session?.active
      ? t('sp.teach.status', { name: res.session.name, count: res.session.actionCount || 0 })
      : t('sp.teach.inactive'));
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
  }
}

async function startTeacherMode(name, tabId = currentTabId) {
  try {
    const res = await sendToBackground('start_teacher_mode', { tabId, name });
    if (currentTabId !== tabId) return;
    if (!res?.ok) {
      showComposerToast(teacherModeFailureMessage(res), { duration: 7000 });
      return;
    }
    addPersistentSlashMessage(t('sp.teach.started', { name: res.session?.name || name }));
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
  }
}

async function endTeacherMode(tabId = currentTabId) {
  try {
    const res = await sendToBackground('end_teacher_mode', { tabId });
    if (currentTabId !== tabId) return;
    if (!res?.ok) {
      showComposerToast(teacherModeFailureMessage(res), { duration: 7000 });
      return;
    }
    const message = t('sp.teach.saved', {
      name: res.workflow?.name || '',
      count: res.workflow?.steps?.length || 0,
    });
    const warnings = Array.isArray(res.warnings) ? res.warnings.filter(Boolean) : [];
    addPersistentSlashMessage(warnings.length ? `${message} ${warnings.join(' ')}` : message);
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
  }
}

async function showSavedWorkflows(tabId = currentTabId) {
  try {
    const res = await sendToBackground('list_saved_workflows');
    if (currentTabId !== tabId) return;
    if (!res?.ok) throw new Error(res?.error || 'unknown error');
    const workflows = Array.isArray(res.workflows) ? res.workflows : [];
    if (!workflows.length) {
      addPersistentSlashMessage(t('sp.workflows.empty'));
      return;
    }
    const msgEl = addPersistentSlashMessage(systemHtml(t('sp.workflows.title_html')));
    const manager = document.createElement('div');
    manager.className = 'workflow-manager';
    msgEl.querySelector('.message-text, .slash-command-text')?.appendChild(manager);
    renderSavedWorkflowManager(manager, workflows, tabId);
  } catch (error) {
    if (currentTabId === tabId) addPersistentSlashMessage(t('sp.workflows.error', { msg: error.message }));
  }
}

async function saveLatestWorkflow(name, tabId = currentTabId) {
  try {
    const res = await sendToBackground('save_latest_workflow', { tabId, name });
    if (currentTabId !== tabId) return;
    if (!res?.ok) {
      showComposerToast(savedWorkflowFailureMessage(res), { duration: 7000 });
      return;
    }
    const savedMessage = t('sp.workflows.saved', { name: res.workflow?.name || name });
    const warnings = Array.isArray(res.warnings) ? res.warnings.filter(Boolean) : [];
    showComposerToast(warnings.length ? `${savedMessage} ${warnings.join(' ')}` : savedMessage, {
      duration: warnings.length ? 10000 : 3500,
    });
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
  }
}

async function deleteSavedWorkflow(id, tabId = currentTabId) {
  try {
    const res = await sendToBackground('delete_saved_workflow', { id: String(id || '').trim() });
    if (currentTabId !== tabId) return false;
    if (!res?.ok) {
      showComposerToast(savedWorkflowFailureMessage(res), { duration: 5000 });
      return false;
    }
    showComposerToast(t('sp.workflows.deleted', { name: res.workflow?.name || id }));
    return true;
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 5000 });
    return false;
  }
}

async function renameSavedWorkflow(id, name, tabId = currentTabId) {
  try {
    const res = await sendToBackground('rename_saved_workflow', {
      id: String(id || '').trim(),
      name: String(name || '').trim(),
    });
    if (currentTabId !== tabId) return false;
    if (!res?.ok) {
      showComposerToast(savedWorkflowFailureMessage(res), { duration: 5000 });
      return false;
    }
    showComposerToast(t('sp.workflows.saved', { name: res.workflow?.name || name }));
    return true;
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 5000 });
    return false;
  }
}

function savedWorkflowDownloadFilename(name) {
  const stem = String(name || 'workflow')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '')
    .slice(0, 120) || 'workflow';
  return `${stem}.webbrain-workflow.json`;
}

async function exportSavedWorkflow(id, tabId = currentTabId) {
  try {
    const res = await sendToBackground('export_saved_workflow', { id: String(id || '').trim() });
    if (currentTabId !== tabId) return;
    if (!res?.ok || !res.workflow) {
      showComposerToast(savedWorkflowFailureMessage(res), { duration: 7000 });
      return;
    }
    const json = JSON.stringify(res.workflow);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = savedWorkflowDownloadFilename(res.workflow.name);
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 7000);
    }
    showComposerToast(savedWorkflowDownloadFilename(res.workflow.name));
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
  }
}

async function importSavedWorkflowDefinition(definition, tabId = currentTabId) {
  try {
    const res = await sendToBackground('import_saved_workflow', { definition });
    if (currentTabId !== tabId) return;
    if (!res?.ok || !res.workflow) {
      showComposerToast(savedWorkflowFailureMessage(res), { duration: 7000 });
      return;
    }
    showComposerToast(t('sp.workflows.saved', { name: res.workflow.name }), { duration: 5000 });
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
  }
}

function requestSavedWorkflowFile(tabId) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,.webbrain-workflow.json,application/json';
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > MAX_PORTABLE_WORKFLOW_FILE_BYTES) {
      showComposerToast(savedWorkflowFailureMessage({ reason: 'workflow_too_large' }), { duration: 7000 });
      return;
    }
    file.text()
      .then((json) => {
        if (new TextEncoder().encode(json).byteLength > MAX_PORTABLE_WORKFLOW_FILE_BYTES) {
          throw Object.assign(new Error('workflow_too_large'), { workflowReason: 'workflow_too_large' });
        }
        return JSON.parse(json);
      })
      .then((definition) => importSavedWorkflowDefinition(definition, tabId))
      .catch((error) => {
        if (currentTabId !== tabId) return;
        const reason = error?.workflowReason || 'invalid_workflow';
        showComposerToast(savedWorkflowFailureMessage({ reason }), { duration: 7000 });
      });
  }, { once: true });
  input.click();
}

const boundWorkflowParameterForms = new WeakSet();

function rejectStandaloneWorkflowRun() {
  if (!isStandaloneWindow) return false;
  showComposerToast(t('sp.workflows.standalone_unavailable'), { duration: 6000 });
  return true;
}

async function startSavedWorkflowRun(workflow, parameters, tabId = currentTabId) {
  if (!workflow?.id || currentTabId !== tabId) return false;
  if (rejectStandaloneWorkflowRun()) return false;
  if (!(await ensureActMode())) return false;
  inputEl.value = t('sp.workflows.run_prompt', { name: workflow.name });
  autoResizeInput();
  return sendMessage({
    __mode: 'act',
    workflowId: workflow.id,
    workflowParameters: parameters,
  });
}

async function submitSavedWorkflowParameters(event, form) {
  event.preventDefault();
  const tabId = Number(form?.dataset?.tabId);
  const workflowId = String(form?.dataset?.workflowId || '');
  const errorEl = form?.querySelector('.schedule-error');
  const submit = form?.querySelector('.schedule-submit');
  if (!Number.isFinite(tabId) || !workflowId || !errorEl || !submit) return;
  errorEl.textContent = '';
  submit.disabled = true;
  try {
    const res = await sendToBackground('get_saved_workflow', { id: workflowId });
    if (!res?.ok || !res.workflow) throw new Error(savedWorkflowFailureMessage(res));
    const inputs = new Map(Array.from(form.querySelectorAll('[data-workflow-parameter-id]'))
      .map((input) => [input.dataset.workflowParameterId, input]));
    const parameters = {};
    for (const descriptor of res.workflow.parameters || []) {
      const input = inputs.get(descriptor.id);
      if (!input) throw new Error(t('sp.workflows.error', { msg: 'parameter form is incomplete' }));
      if (descriptor.required !== false && input.value === '') {
        throw new Error(t('sp.workflows.parameter_required', { name: descriptor.label || descriptor.id }));
      }
      parameters[descriptor.id] = input.value;
    }
    inputs.forEach((input) => { input.value = ''; });
    form.closest('.message')?.remove();
    setTimeout(() => {
      startSavedWorkflowRun(res.workflow, parameters, tabId)
        .catch((error) => showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 }));
    }, 0);
  } catch (error) {
    submit.disabled = false;
    errorEl.textContent = error.message;
  }
}

function bindSavedWorkflowParameterForm(form) {
  if (!form || boundWorkflowParameterForms.has(form)) return;
  boundWorkflowParameterForms.add(form);
  form.querySelector('.schedule-cancel')?.addEventListener('click', () => form.closest('.message')?.remove());
  form.addEventListener('submit', (event) => submitSavedWorkflowParameters(event, form));
}

function renderSavedWorkflowParameterForm(workflow, tabId = currentTabId) {
  if (!workflow?.id || currentTabId !== tabId) return;
  const parameterMessage = t('sp.workflows.parameters_for', { name: workflow.name });
  const msgEl = addMessage('system', parameterMessage);
  const content = msgEl.querySelector('.message-content');
  const form = document.createElement('form');
  form.className = 'schedule-composer workflow-parameter-form';
  form.dataset.tabId = String(tabId);
  form.dataset.workflowId = workflow.id;
  for (const parameter of workflow.parameters || []) {
    const input = document.createElement('input');
    input.type = parameter.sensitive ? 'password' : 'text';
    input.autocomplete = 'off';
    input.maxLength = 10000;
    input.required = parameter.required !== false;
    input.dataset.workflowParameterId = parameter.id;
    addScheduleField(form, parameter.label || parameter.id, input);
  }
  const errorEl = document.createElement('div');
  errorEl.className = 'schedule-error';
  form.appendChild(errorEl);
  const actions = document.createElement('div');
  actions.className = 'schedule-form-actions';
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'schedule-submit';
  submit.textContent = t('sp.scheduled.run_now');
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'schedule-cancel';
  cancel.textContent = t('sp.schedule_form.cancel');
  actions.append(submit, cancel);
  form.appendChild(actions);
  bindSavedWorkflowParameterForm(form);
  content.appendChild(form);
  form.querySelector('input')?.focus();
  scrollToBottom({ force: true });
}

async function prepareSavedWorkflowRun(id, tabId = currentTabId) {
  if (rejectStandaloneWorkflowRun()) return false;
  try {
    const res = await sendToBackground('get_saved_workflow', { id: String(id || '').trim() });
    if (currentTabId !== tabId) return;
    if (!res?.ok || !res.workflow) {
      showComposerToast(savedWorkflowFailureMessage(res), { duration: 5000 });
      return;
    }
    if (res.workflow.parameters?.length) {
      renderSavedWorkflowParameterForm(res.workflow, tabId);
      return;
    }
    setTimeout(() => {
      startSavedWorkflowRun(res.workflow, {}, tabId)
        .catch((error) => showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 }));
    }, 0);
  } catch (error) {
    if (currentTabId === tabId) showComposerToast(t('sp.workflows.error', { msg: error.message }), { duration: 7000 });
  }
}

async function showProgress(tabId = currentTabId) {
  try {
    const res = await sendToBackground('get_progress', { tabId });
    if (currentTabId !== tabId) return;
    if (!res?.ok && !res?.success) {
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.progress.error', { msg: res?.error || 'unknown error' })));
      return;
    }
    const rows = Array.isArray(res.rows) ? res.rows : [];
    const counts = res.counts || {};
    if (!rows.length) {
      addPersistentSlashMessage(t('sp.progress.empty'));
      return;
    }
    const summary = [
      `sessionId: ${res.sessionId || '(active session)'}`,
      `total: ${counts.total ?? rows.length}`,
      `pending: ${counts.pending ?? 0}`,
      `acted: ${counts.acted ?? 0}`,
      `processed: ${counts.processed ?? 0}`,
      `skipped: ${counts.skipped ?? 0}`,
      `failed: ${counts.failed ?? 0}`,
      `unresolved: ${counts.unresolved ?? 0}`,
    ].join('\n');
    const body = JSON.stringify(rows, null, 2);
    addPersistentSlashMessage(systemHtml(`${t('sp.progress.title_html')}<pre class="scratchpad-dump">${escapeHtml(summary)}\n\n${escapeHtml(body)}</pre>`));
  } catch (e) {
    if (currentTabId !== tabId) return;
    addPersistentSlashMessage(systemHtml(tSystemHtml('sp.progress.error', { msg: e.message })));
  }
}

async function editScratchpad(note, tabId = currentTabId) {
  const text = String(note || '').trim();
  if (!text) {
    if (currentTabId !== tabId) return;
    showComposerToast(t('sp.scratchpad.edit_empty'), { duration: 5000 });
    return;
  }
  try {
    const res = await sendToBackground('write_scratchpad', { tabId, text });
    if (currentTabId !== tabId) return;
    if (!res?.ok && !res?.success) {
      showComposerToast(t('sp.scratchpad.error', { msg: res?.error || 'unknown error' }), { duration: 5000 });
      return;
    }
    showComposerToast(t('sp.scratchpad.updated'));
  } catch (e) {
    if (currentTabId !== tabId) return;
    showComposerToast(t('sp.scratchpad.error', { msg: e.message }), { duration: 5000 });
  }
}

function clearScratchpad(tabId = currentTabId) {
  sendToBackground('clear_scratchpad', { tabId })
    .then((res) => {
      if (currentTabId !== tabId) return;
      if (!res?.ok && !res?.success) {
        showComposerToast(t('sp.scratchpad.error', { msg: res?.error || 'unknown error' }), { duration: 5000 });
        return;
      }
      showComposerToast(t('sp.scratchpad.cleared'));
    })
    .catch((e) => {
      if (currentTabId !== tabId) return;
      showComposerToast(t('sp.scratchpad.error', { msg: e.message }), { duration: 5000 });
    });
}


// --- Initialization ---

async function init() {
  const initialWindow = await chrome.windows.getCurrent().catch(() => null);
  const initialWindowId = initialWindow?.id ?? null;
  // Lets the background reuse this panel instead of re-opening it (which closes it). It
  // is reported as soon as the window is known, ahead of the awaits below, so an action
  // that arrives while the panel is still starting up does not open it a second time.
  const presenceReportedEarly = !isBtwWindow && !isTabChat && initialWindowId != null;
  let presenceReporter = null;
  if (presenceReportedEarly) {
    presenceReporter = reportSidePanelPresence({ runtime: chrome.runtime, doc: document, windowId: initialWindowId });
  }
  // A tab chat is its own tab; the active tab of the window is only the same while it is in front.
  const ownTab = isTabChat ? await chrome.tabs.getCurrent().catch(() => null) : null;
  const [tab] = ownTab ? [ownTab] : await chrome.tabs.query(initialWindowId != null
    ? { active: true, windowId: initialWindowId }
    : { active: true, currentWindow: true });
  let initialTabId = tab?.id;

  if (isBtwWindow && btwSourceTabId != null && initialTabId != null) {
    try {
      await sendToBackground('fork_standalone_conversation', {
        sourceTabId: btwSourceTabId,
        forkTabId: initialTabId,
      });
    } catch {
      // Degrade to an empty standalone window rather than aborting init.
    }
  } else if (!isTabChat) {
    try {
      const state = await sendToBackground('agent_run_state', { tabId: initialTabId });
      const sourceTabId = researchEscalationSourceTabIdFromState(state);
      if (sourceTabId != null) initialTabId = sourceTabId;
    } catch {}
  }
  currentTabId = initialTabId;
  renderedTabId = currentTabId;

  // Tab-activation and window-focus events are extension-wide — every
  // browser window fires them, and each window has its own side panel
  // instance. Without scoping, activity in window B would silently
  // retarget window A's panel to B's tab. A tab chat follows no tab but its own.
  const windowScope = isBtwWindow || isTabChat ? null : createSidePanelWindowScope({
    browserApi: chrome,
    initialWindowId: initialWindowId ?? tab?.windowId ?? null,
    getCurrentTabId: () => currentTabId,
    getRenderedTabId: () => renderedTabId,
    switchToTab,
    // The browser may carry this panel to another window; the background must follow.
    onWindowChanged: (windowId) => presenceReporter?.setWindowId(windowId),
  });

  // The window could not be read up front; fall back to the active tab's.
  if (!isBtwWindow && !isTabChat && !presenceReportedEarly) {
    presenceReporter = reportSidePanelPresence({ runtime: chrome.runtime, doc: document, windowId: tab?.windowId ?? null });
  }

  if (windowScope) {
    chrome.tabs.onActivated.addListener(async (info) => {
      await windowScope.handleActivated(info);
    });

    chrome.tabs.onDetached.addListener((tabId, detachInfo) => {
      windowScope.handleDetached(tabId, detachInfo);
    });

    chrome.tabs.onAttached.addListener(async (tabId, attachInfo) => {
      await windowScope.handleAttached(tabId, attachInfo);
    });

    // Also handle window focus changes
    chrome.windows.onFocusChanged.addListener(async (windowId) => {
      await windowScope.handleFocusChanged(windowId, chrome.windows.WINDOW_ID_NONE);
    });

    chrome.tabs.onUpdated?.addListener?.((tabId, changeInfo) => {
      if (tabId !== currentTabId || isProcessing) return;
      if (changeInfo.status === 'complete' || changeInfo.url || changeInfo.title) {
        refreshRecommendedActions();
      }
    });
  }

  // Load settings that affect the composer state.
  const stored = await chrome.storage.local.get(['verboseMode', 'alwaysAllowApiMutations']);
  verboseMode = stored.verboseMode || false;
  syncProgressDisplayMode();
  alwaysAllowApiMutations = stored.alwaysAllowApiMutations === undefined || stored.alwaysAllowApiMutations === true;
  syncApiMutationsAllowedForCurrentTab();
  restoreComposerModeForCurrentTab();

  // Restore prior conversation for this tab (if any) — survives close/reopen.
  const restoreTabId = currentTabId;
  if (restoreTabId != null) {
    visibleStateRefreshInProgress = true;
    syncSendButtonState();
    try {
      let html = TAB_CHAT_LOAD_FAILED;
      while (html === TAB_CHAT_LOAD_FAILED && currentTabId === restoreTabId) {
        html = await loadTabChat(restoreTabId, { waitForHandoff: true });
        if (html === TAB_CHAT_LOAD_FAILED && currentTabId === restoreTabId) {
          await waitForTabChatHandoffRetry();
        }
      }
      if (currentTabId === restoreTabId && html && html !== TAB_CHAT_LOAD_FAILED) {
        await hydrateRestoredChatHistory(restoreTabId, html);
        if (currentTabId === restoreTabId) {
          messagesEl.innerHTML = html;
          migrateLegacyEmptyStateFromRestoredChat(restoreTabId);
          messagesEl.querySelectorAll('[data-bound]').forEach(el => delete el.dataset.bound);
          rebindRestoredMessageControls();
          refreshRenderedStepLabels();
        }
      }
    } finally {
      visibleStateRefreshInProgress = false;
      syncSendButtonState();
    }
  }

  // Normalize restored markup before the first paint, then observe later
  // streamed text, tool steps, and interactive cards.
  syncAssistantMessageVisibility();
  persistObserver.observe(messagesEl, { childList: true, subtree: true, characterData: true });
  await restoreActiveRunState(restoreTabId);
  if (restoreTabId != null && currentTabId === restoreTabId) {
    // Repair only stored message formatting; opening the panel must not make a
    // conversation look newer or replace its original mode/page metadata.
    await repairRestoredChatHistorySnapshot(restoreTabId);
  }
  restoreLatestChatTurnPosition();

  await loadProviders();
  await refreshStandaloneWebgpuStatus();
  await testConnection({ skipWebBrainCloud: true });
  if (windowScope) await windowScope.syncActiveTab();
  refreshScheduledJobs({ tabId: currentTabId });
  refreshRecommendedActions();
  await consumePendingContextMenuPrompt();
  drainQueuedContextMenuPrompts();
  await newtabHandoff.start();

  // Reflect initial verbose state in the button.
  if (verboseBtn) verboseBtn.classList.toggle('active', verboseMode);

  // Listen for setting changes (from options page)
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.verboseMode) {
      verboseMode = changes.verboseMode.newValue;
      if (verboseBtn) verboseBtn.classList.toggle('active', verboseMode);
      refreshOpenMessageInfoRows();
      syncProgressDisplayMode();
    }
    if (changes.alwaysAllowApiMutations) {
      const value = changes.alwaysAllowApiMutations.newValue;
      alwaysAllowApiMutations = value === undefined || value === true;
      syncApiMutationsAllowedForCurrentTab();
    }
    if (changes.providers || changes.activeProvider) {
      void loadProviders();
      void refreshStandaloneWebgpuStatus();
      void revalidateComposerModePin();
    }
  });

  if (isBtwWindow) {
    markBtwReady();
    // Auto-send the initial prompt if provided.
    if (btwInitialPrompt) {
      await sendBtwPrompt(btwInitialPrompt);
    }
    await consumePendingBtwPrompt();
  }
}

// Verbose toggle button: persists the choice via the same storage key the
// settings page uses, so the two stay in sync.
if (verboseBtn) {
  verboseBtn.addEventListener('click', async (e) => {
    // Shift+click → dump deep debug log to DevTools console (hidden feature)
    if (e.shiftKey) {
      try {
        const response = await sendToBackground('get_debug_log');
        if (response?.log?.length) {
          console.group('%c[WebBrain Deep Verbose] %d entries', 'color:#7c3aed;font-weight:bold', response.log.length);
          for (const entry of response.log) {
            const label = entry.type || 'unknown';
            const ts = entry.timestamp || '';
            if (label.includes('request')) {
              console.groupCollapsed(`%c→ ${label} %c[step ${entry.step}] ${ts}`, 'color:#2563eb;font-weight:bold', 'color:#6b7280');
              console.log('Provider:', entry.provider);
              console.log('Messages:', entry.messages);
              console.log('Options:', entry.options);
              console.groupEnd();
            } else if (label.includes('response')) {
              console.groupCollapsed(`%c← ${label} %c[step ${entry.step}] ${ts}`, 'color:#059669;font-weight:bold', 'color:#6b7280');
              console.log('Content:', entry.content);
              console.log('Tool calls:', entry.toolCalls);
              console.groupEnd();
            } else if (label.includes('error')) {
              console.log(`%c✗ ${label} [step ${entry.step}] ${ts}: %c${entry.error}`, 'color:#dc2626;font-weight:bold', 'color:#dc2626');
            } else {
              console.log(`${label} [step ${entry.step}] ${ts}`, entry);
            }
          }
          console.groupEnd();
        } else {
          console.log('%c[WebBrain Deep Verbose] No entries yet — run a query first.', 'color:#7c3aed');
        }
      } catch (err) {
        console.error('[WebBrain Deep Verbose] Failed to fetch debug log:', err);
      }
      return; // don't toggle verbose mode
    }

    // Normal click → toggle verbose mode
    verboseMode = !verboseMode;
    verboseBtn.classList.toggle('active', verboseMode);
    refreshOpenMessageInfoRows();
    syncProgressDisplayMode();
    await chrome.storage.local.set({ verboseMode }).catch(() => {});
  });
}

activityProgressToggle?.addEventListener('click', toggleCompactProgressVisibility);

async function waitForHistoryRecovery(tabId) {
  while (historyRecoveryTabs.has(Number(tabId))) {
    await new Promise(resolve => setTimeout(resolve, 25));
  }
}

async function switchToTab(newTabId) {
  if (newTabId !== currentTabId) dictation?.cancel();
  // Reserve the user's latest tab intent before any lookup can yield. Returning
  // to the already-rendered tab must also invalidate an older pending switch.
  const switchGeneration = ++tabSwitchGeneration;
  const interruptedTransition = tabSwitchTransitionId != null;
  let stayedOnRenderedTab = false;
  tabSwitchTransitionId = newTabId;
  queuedTabSwitchMessages = queuedTabSwitchMessages.filter(msg => msg?.tabId === newTabId);
  syncSendButtonState();
  try {
    await waitForHistoryRecovery(renderedTabId);
    if (switchGeneration !== tabSwitchGeneration) return;
    historyPopover?.hidePopover();
    if (newTabId === currentTabId && renderedTabId === newTabId) {
      if (interruptedTransition) await restoreActiveRunState(newTabId);
      stayedOnRenderedTab = true;
      return;
    }
    let state = null;
    try {
      state = await sendToBackground('agent_run_state', { tabId: newTabId });
    } catch {}
    if (switchGeneration !== tabSwitchGeneration) return;
    const sourceTabId = researchEscalationSourceTabIdFromState(state);
    if (sourceTabId != null
        && (sameTabId(currentTabId, sourceTabId)
          || sameTabId(renderedTabId, sourceTabId)
          || isTabProcessing(sourceTabId)
          || isTabProcessing(currentTabId))) {
      // The research helper keeps the visible source conversation. Queue its
      // new events while restoring the snapshot, including events that arrive
      // after that snapshot was captured but before reconciliation finishes.
      const retainedTabId = renderedTabId ?? currentTabId;
      currentTabId = retainedTabId;
      tabSwitchTransitionId = retainedTabId;
      queuedTabSwitchMessages = queuedTabSwitchMessages.filter(msg => msg?.tabId === retainedTabId);
      syncCurrentTabRunFlags();
      syncApiMutationsAllowedForCurrentTab();
      restoreComposerModeForCurrentTab();
      syncSelectionScopeUi();
      await restoreActiveRunState(retainedTabId);
      return;
    }
    dismissSelectionAskAction();
    if (newConversationConfirmationState
        && !sameTabId(newConversationConfirmationState.tabId, newTabId)) {
      settleNewConversationConfirmation(false, { restoreFocus: false });
    }
    // The skip dialog decides for a card in the chat being left.
    closePermissionSkipDialog({ restoreFocus: false });
    // The activity strip is a single panel-wide DOM node, unlike the tab-scoped
    // chat and run journals. Clear the outgoing tab's transient status before
    // any async restore work can yield; restoreActiveRunState (or a queued target
    // update) will show it again if the destination tab is actually running.
    hideActivity();

    // Save the tab currently represented by the DOM. During an async restore,
    // currentTabId may already point at the target while the DOM is still older.
    if (renderedTabId != null) {
      const outgoingTabId = renderedTabId;
      await flushRenderedTabChat();
      if (switchGeneration !== tabSwitchGeneration) return;
      await flushChatHistorySnapshot(outgoingTabId);
      if (switchGeneration !== tabSwitchGeneration) return;
      captureInputDraftForTab(outgoingTabId);
    }

    document.querySelector('dialog.prompt-library[open]')?.close();
    currentTabId = newTabId;
    currentAssistantEl = null;
    resetChatNavigation();
    syncCurrentTabRunFlags();
    syncApiMutationsAllowedForCurrentTab();
    restoreComposerModeForCurrentTab();
    syncSelectionScopeUi();

    // Chrome gives each tab-specific side panel its own document. The
    // visibility refresh below coordinates ownership when the destination
    // document becomes active, so this in-document switch only restores cache.
    const html = await loadTabChat(newTabId);
    if (switchGeneration !== tabSwitchGeneration || currentTabId !== newTabId) return;
    if (html) {
      await hydrateRestoredChatHistory(newTabId, html);
      if (switchGeneration !== tabSwitchGeneration || currentTabId !== newTabId) return;
    }
    renderedTabId = newTabId;
    if (html) {
      messagesEl.innerHTML = html;
      migrateLegacyEmptyStateFromRestoredChat(newTabId);
      messagesEl.querySelectorAll('[data-bound]').forEach(el => delete el.dataset.bound);
      rebindRestoredMessageControls();
      refreshRenderedStepLabels();
    } else {
      messagesEl.innerHTML = '';
      syncProgressDisplayMode();
    }
    restoreInputDraftForTab(newTabId);
    renderAttachmentPreviews();
    renderQueuedComposerMessages(newTabId);
    await restoreActiveRunState(newTabId);
    if (switchGeneration !== tabSwitchGeneration || currentTabId !== newTabId) return;
    restoreLatestChatTurnPosition();
    refreshScheduledJobs({ tabId: newTabId });
    refreshRecommendedActions();
  } finally {
    if (switchGeneration === tabSwitchGeneration) {
      tabSwitchTransitionId = null;
      if (currentTabId === renderedTabId) drainQueuedAgentUpdatesForTab(currentTabId);
      if (visibleStateRefreshPending) requestVisibleSidePanelStateRefresh();
      // Only a full switch reaches the drain after this block. A run of this
      // tab may have ended while the panel showed another tab, when its own
      // drain had to give up; an activation for the tab already rendered (a
      // second event while switching back, the window regaining focus) is
      // then the landing that starts the tab's queued messages. A run this
      // panel still follows drains them itself when it ends.
      if (stayedOnRenderedTab && !isTabProcessing(newTabId)) void drainQueuedPromptsAfterRunSettles(newTabId);
    }
    syncSendButtonState();
  }
  drainQueuedAgentUpdatesForTab(newTabId);
  consumePendingContextMenuPrompt()
    .then(() => drainQueuedPromptsAfterRunSettles(newTabId))
    .catch(() => {});
  newtabHandoff.consume().catch(() => {});
  if (visibleStateRefreshPending) requestVisibleSidePanelStateRefresh();
}

async function refreshVisibleSidePanelState() {
  await waitForHistoryRecovery(currentTabId);
  if (document.visibilityState === 'hidden' || tabSwitchTransitionId != null) return;
  const tabId = Number(currentTabId);
  if (!Number.isFinite(tabId)) return;

  // Every tab-specific Chrome side panel is a separate extension document.
  // When an older document becomes visible again, its in-memory chat cache can
  // predate writes made by the panel that was visible in the meantime. Reload
  // from the shared session copy before that document is allowed to persist.
  tabChats.delete(tabId);
  const html = await loadTabChat(tabId, { waitForHandoff: true });
  if (html === TAB_CHAT_LOAD_FAILED) return false;
  if (document.visibilityState === 'hidden' || !sameTabId(currentTabId, tabId)) return;
  renderedTabId = tabId;
  if (html && html !== messagesEl.innerHTML) {
    await hydrateRestoredChatHistory(tabId, html);
    if (document.visibilityState === 'hidden' || !sameTabId(currentTabId, tabId)) return;
    messagesEl.innerHTML = html;
    messagesEl.querySelectorAll('[data-bound]').forEach(el => delete el.dataset.bound);
    rebindRestoredMessageControls();
    refreshRenderedStepLabels();
  } else if (!html) {
    messagesEl.innerHTML = '';
    syncProgressDisplayMode();
  }
  if (html) migrateLegacyEmptyStateFromRestoredChat(tabId);
  await restoreActiveRunState(tabId);
  return document.visibilityState !== 'hidden' && sameTabId(currentTabId, tabId);
}

function requestVisibleSidePanelStateRefresh() {
  if (document.visibilityState === 'hidden') return;
  visibleStateRefreshPending = true;
  visibleStateRefreshInProgress = true;
  const refreshGeneration = ++visibleStateRefreshGeneration;
  syncSendButtonState();
  visibleStateRefreshPromise = visibleStateRefreshPromise.catch(() => {}).then(async () => {
    if (document.visibilityState === 'hidden' || tabSwitchTransitionId != null) return false;
    visibleStateRefreshPending = false;
    let refreshed = await refreshVisibleSidePanelState();
    while (refreshed === false
        && document.visibilityState !== 'hidden'
        && tabSwitchTransitionId == null) {
      visibleStateRefreshPending = true;
      syncSendButtonState();
      await waitForTabChatHandoffRetry();
      if (document.visibilityState === 'hidden' || tabSwitchTransitionId != null) return false;
      visibleStateRefreshPending = false;
      refreshed = await refreshVisibleSidePanelState();
    }
    return refreshed;
  });
  const refreshPromise = visibleStateRefreshPromise;
  refreshPromise.finally(() => {
    if (refreshGeneration !== visibleStateRefreshGeneration) return;
    visibleStateRefreshInProgress = false;
    syncSendButtonState();
  }).catch(() => {});
  refreshPromise.then((refreshed) => {
    if (!refreshed || refreshPromise !== visibleStateRefreshPromise) return;
    const refreshedTabId = currentTabId;
    consumePendingContextMenuPrompt().then(() => {
      // Queued composer messages come first, as after a run. One whose run
      // ended while this panel was hidden or showed another tab is still
      // waiting for its tab to be on screen.
      if (nextAutomaticQueuedComposerMessage(refreshedTabId) && !isTabProcessing(refreshedTabId)) {
        return drainQueuedPromptsAfterRunSettles(refreshedTabId);
      }
      drainQueuedContextMenuPrompts();
    }).catch(() => {});
    newtabHandoff.consume().catch(() => {});
  }).catch(() => {});
  return refreshPromise;
}

async function refreshConversationScopeState(tabId = currentTabId, { apply = true, restoreOverlayHandoff = false } = {}) {
  const numericTabId = normalizePlanReviewTabId(tabId);
  if (numericTabId == null) return null;
  let state = null;
  try {
    state = await sendToBackground('agent_run_state', { tabId: numericTabId, restoreOverlayHandoff });
  } catch {
    return null;
  }
  if (apply) applyConversationScopeState(numericTabId, state);
  return state;
}

const FAILED_CONVERSATION_CLEAR_RECOVERY_RETRY_MS = 1_000;
const failedConversationClearRecoveryRetryTimers = new Map();
const failedConversationClearRecoveryTokens = new Map();

function cancelFailedConversationClearRecoveryRetry(tabId) {
  const numericTabId = Number(tabId);
  const timerId = failedConversationClearRecoveryRetryTimers.get(numericTabId);
  if (timerId != null) clearTimeout(timerId);
  failedConversationClearRecoveryRetryTimers.delete(numericTabId);
}

function scheduleFailedConversationClearRecoveryRetry(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)
      || failedConversationClearRecoveryRetryTimers.has(numericTabId)) return;
  const timerId = setTimeout(() => {
    failedConversationClearRecoveryRetryTimers.delete(numericTabId);
    void recoverActiveRunAfterFailedConversationClear(numericTabId);
  }, FAILED_CONVERSATION_CLEAR_RECOVERY_RETRY_MS);
  failedConversationClearRecoveryRetryTimers.set(numericTabId, timerId);
}

function holdFailedConversationClearRecovery(tabId) {
  const numericTabId = normalizePlanReviewTabId(tabId);
  if (numericTabId == null) return null;
  const recoveryToken = Symbol('failed-conversation-clear-recovery');
  failedConversationClearRecoveryTokens.set(numericTabId, recoveryToken);
  // A timed-out local abort can finish after clear_conversation has failed.
  // Keep its finalizer from making the composer look idle until the background
  // reservation has either been re-adopted or authoritatively ended.
  failedConversationClearRecoveryTabs.add(numericTabId);
  setTabProcessing(numericTabId, true);
  setTabAbortRequested(numericTabId, false);
  if (sameTabId(currentTabId, numericTabId)) {
    showActivity('Reconnecting\u2026');
    syncSendButtonState();
  }
  return recoveryToken;
}

function isFailedConversationClearRecoveryCurrent(tabId, recoveryToken) {
  const numericTabId = Number(tabId);
  return failedConversationClearRecoveryTabs.has(numericTabId)
    && failedConversationClearRecoveryTokens.get(numericTabId) === recoveryToken
    && !isConversationClearInProgress(numericTabId);
}

function finishFailedConversationClearRecovery(tabId, { processing }) {
  const numericTabId = normalizePlanReviewTabId(tabId);
  if (numericTabId == null) return;
  failedConversationClearRecoveryTabs.delete(numericTabId);
  failedConversationClearRecoveryTokens.delete(numericTabId);
  cancelFailedConversationClearRecoveryRetry(numericTabId);
  setTabProcessing(numericTabId, processing);
  setTabAbortRequested(numericTabId, false);
  if (sameTabId(currentTabId, numericTabId)) {
    if (!processing) hideActivity();
    syncSendButtonState();
  }
}

async function recoverActiveRunAfterFailedConversationClear(tabId) {
  const numericTabId = normalizePlanReviewTabId(tabId);
  if (numericTabId == null) return false;
  const recoveryToken = holdFailedConversationClearRecovery(numericTabId);
  if (!sameTabId(currentTabId, numericTabId) || !sameTabId(renderedTabId, numericTabId)) {
    cancelFailedConversationClearRecoveryRetry(numericTabId);
    return false;
  }

  const state = await refreshConversationScopeState(numericTabId, { apply: false });
  if (!isFailedConversationClearRecoveryCurrent(numericTabId, recoveryToken)) return false;
  if (!sameTabId(currentTabId, numericTabId) || !sameTabId(renderedTabId, numericTabId)) {
    cancelFailedConversationClearRecoveryRetry(numericTabId);
    return false;
  }
  if (!state?.ok) {
    scheduleFailedConversationClearRecoveryRetry(numericTabId);
    return false;
  }
  applyConversationScopeState(numericTabId, state);

  const recoveryStillCurrent = () => (
    isFailedConversationClearRecoveryCurrent(numericTabId, recoveryToken)
  );
  const snapshotStillActive = await applyActiveRunState(numericTabId, state, {
    shouldContinue: recoveryStillCurrent,
  });
  if (!recoveryStillCurrent()) return false;
  if (!snapshotStillActive) {
    scheduleFailedConversationClearRecoveryRetry(numericTabId);
    return false;
  }
  if (!state.running && !state.starting) {
    finishFailedConversationClearRecovery(numericTabId, { processing: false });
    await drainQueuedPromptsAfterRunSettles(numericTabId);
    return true;
  }

  const runUi = state.runUi && typeof state.runUi === 'object' ? state.runUi : null;
  const requestId = String(runUi?.requestId || '');
  const oldFollowerStillSettling = !requestId
    || conversationClearFollowerCancellationRequestIds.has(requestId)
    || localRunFollowers.has(numericTabId)
    || localRunRequestIds.has(numericTabId);
  if (oldFollowerStillSettling) {
    scheduleFailedConversationClearRecoveryRetry(numericTabId);
    return false;
  }
  if (runUi?.status === 'awaiting_plan') {
    finishFailedConversationClearRecovery(numericTabId, { processing: true });
    return true;
  }

  void adoptRestoredRunState(numericTabId, state);
  if (!recoveryStillCurrent()) return false;
  const runWasAdopted = localRunRequestIds.get(numericTabId) === requestId
    && localRunFollowers.get(numericTabId)?.requestId === requestId;
  if (!runWasAdopted) {
    scheduleFailedConversationClearRecoveryRetry(numericTabId);
    return false;
  }
  finishFailedConversationClearRecovery(numericTabId, { processing: true });
  return true;
}

async function restoreActiveRunState(tabId = currentTabId) {
  const numericTabId = normalizePlanReviewTabId(tabId);
  if (numericTabId == null) return;
  if (failedConversationClearRecoveryTabs.has(numericTabId)) {
    await recoverActiveRunAfterFailedConversationClear(numericTabId);
    return;
  }
  const state = await refreshConversationScopeState(numericTabId, { restoreOverlayHandoff: true });
  if (!state) return;
  const snapshotStillActive = await applyActiveRunState(numericTabId, state);
  if (!snapshotStillActive) return;
  if (Number(state.unappliedSteeringCount) > 0 && !state.running && !state.starting) {
    // An interrupted run that is about to resume applies its own corrections.
    const runUi = state.runUi && typeof state.runUi === 'object' ? state.runUi : null;
    const resumable = !!runUi?.requestId && !isTerminalRunUiStatus(runUi.status)
      && runUi.status !== 'awaiting_plan' && !cancelledRunRecoveryRequestIds.has(String(runUi.requestId));
    if (!resumable) await reclaimUnappliedSteering(numericTabId);
  }
  void adoptRestoredRunState(numericTabId, state);
}

function isTerminalRunUiStatus(status) {
  return ['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required'].includes(String(status || ''));
}

/**
 * Finished-run copy ("the final result is below") must only apply when the
 * run actually ended. clarification_required is terminal for adoption but
 * paused awaiting input, so it keeps the live-progress copy.
 */
function isFinishedRunUiStatus(status) {
  return isTerminalRunUiStatus(status) && String(status || '') !== 'clarification_required';
}

async function adoptRestoredRunState(tabId, state) {
  const runUi = state?.runUi && typeof state.runUi === 'object' ? state.runUi : null;
  const requestId = String(runUi?.requestId || '');
  if (!requestId
      || isTerminalRunUiStatus(runUi.status)
      || runUi.status === 'awaiting_plan'
      || isConversationClearInProgress(tabId)
      || clearedConversationRunRequestIds.has(requestId)
      || cancelledRunRecoveryRequestIds.has(requestId)
      || isTabAbortRequested(tabId)
      || !sameTabId(currentTabId, tabId)
      || !sameTabId(renderedTabId, tabId)
      || localRunRequestIds.has(Number(tabId))
      || adoptedRunRecoveryRequestIds.has(requestId)) return;

  adoptedRunRecoveryRequestIds.add(requestId);
  localRunRequestIds.set(Number(tabId), requestId);
  setTabProcessing(tabId, true);
  setTabAbortRequested(tabId, false);
  syncSendButtonState();
  if (sameTabId(currentTabId, tabId)) showActivity('Reconnecting…');
  const assistantEl = messagesEl.querySelector(`.message.assistant[data-run-request-id="${CSS.escape(requestId)}"]`)
    || currentAssistantEl;
  const mode = ['ask', 'act', 'dev'].includes(runUi.mode)
    ? runUi.mode
    : (['ask', 'act', 'dev'].includes(assistantEl?.dataset?.runMode) ? assistantEl.dataset.runMode : agentMode);
  let runEndedByStop = false;

  try {
    const res = await sendRunWithReconnect('continue_start', {
      tabId,
      requestId,
      mode,
      foreground: runUi.foreground === true,
      ...(isStandaloneWindow ? { standaloneChat: true } : {}),
      ...(isTabChat ? { standaloneWebTools: true } : {}),
      ...(!isStandaloneWindow && mode === 'ask' && assistantEl?.dataset?.literatureSearch === 'true'
        ? { standaloneChat: true, standaloneWebTools: true } : {}),
      ...standaloneWebgpuRunPayload(),
    }, {
      probeFirst: true,
      requireDurableSubmittedTurn: runUi.kind !== 'continue',
    });
    runEndedByStop = ['stopped', 'cancelled'].includes(res?.runStatus);
    // Updates returned here can be drained from the journal as easily as they
    // can be fresh, so none of them may claim the allowance is spent now.
    if (sameTabId(currentTabId, tabId)) renderReturnedQuota(assistantEl, res, { restored: true });
    const returnedPlannerFailure = plannerRequestFailureUpdate(res?.updates);
    if (returnedPlannerFailure
        && sameTabId(currentTabId, tabId)
        && !isTabAbortRequested(tabId)
        && !clearedConversationRunRequestIds.has(requestId)
        && !conversationClearFollowerCancellationRequestIds.has(requestId)) {
      renderPlannerRequestFailure(
        assistantEl,
        returnedPlannerFailure.data,
        retryPayloadForRunAssistant(assistantEl),
      );
    }
    const returnedErrorUpdate = Array.isArray(res?.updates)
      ? res.updates.find(update => update?.type === 'error')
      : null;
    if (returnedErrorUpdate
        && sameTabId(currentTabId, tabId)
        && !isTabAbortRequested(tabId)
        && !clearedConversationRunRequestIds.has(requestId)
        && !conversationClearFollowerCancellationRequestIds.has(requestId)) {
      renderAgentErrorUpdate(returnedErrorUpdate.data, tabId, requestId, {
        submittedTurnDurable: res.submittedTurnDurable, restored: true,
      });
    }
  } catch (error) {
    if (sameTabId(currentTabId, tabId)
        && !isTabAbortRequested(tabId)
        && !clearedConversationRunRequestIds.has(requestId)
        && !conversationClearFollowerCancellationRequestIds.has(requestId)) {
      renderAgentErrorUpdate({ message: error.message, quota: error.quota }, tabId, requestId, { restored: true });
    }
  } finally {
    adoptedRunRecoveryRequestIds.delete(requestId);
    conversationClearFollowerCancellationRequestIds.delete(requestId);
    const ownsRunState = localRunRequestIds.get(Number(tabId)) === requestId;
    if (ownsRunState && (runEndedByStop || isTabAbortRequested(tabId))) holdQueuedComposerMessages(tabId);
    if (ownsRunState) {
      localRunRequestIds.delete(Number(tabId));
      setTabProcessing(tabId, false);
      setTabAbortRequested(tabId, false);
    }
    if (ownsRunState && sameTabId(currentTabId, tabId)) {
      if (assistantEl) finalizeSteps(assistantEl);
      syncSendButtonState();
      hideActivity();
      if (currentAssistantEl === assistantEl) currentAssistantEl = null;
      if (sameTabId(renderedTabId, tabId)) {
        await flushRenderedTabChat();
        await flushChatHistorySnapshot(tabId, { refreshTabInfo: true });
      }
    }
    if (ownsRunState) await drainQueuedPromptsAfterRunSettles(tabId);
  }
}


function clarificationSubmissionKey(tabId, requestId, clarifyId) {
  return JSON.stringify([Number(tabId), String(requestId || ''), String(clarifyId || '')]);
}

function invalidateUnresolvedClarifyCards(assistantEl, currentClarifyId = '', { keepScheduled = false } = {}) {
  for (const card of assistantEl?.querySelectorAll('.clarify-card') || []) {
    if (card.classList.contains('clarify-answered') || String(card.dataset.clarifyId || '') === currentClarifyId
        || (keepScheduled && card.dataset.scheduledJobId)) continue;
    clearClarifyCountdown(card);
    if (card.dataset.permission === '1') card.remove();
    else {
      card.classList.add('clarify-obsolete');
      for (const control of card.querySelectorAll('button, input')) control.disabled = true;
    }
  }
}

async function restorePendingCurrentClarification(tabId, state, assistantEl, shouldContinue) {
  const runUi = state?.runUi;
  const requestId = String(runUi?.requestId || '');
  const runId = String(runUi?.runId || state?.runId || '');
  const stillCurrent = () => shouldContinue()
    && assistantEl?.isConnected && assistantEl.dataset.runRequestId === requestId
    && (!runId || String(assistantEl.dataset.runId || '') === runId)
    && !isTabAbortRequested(tabId) && !cancelledRunRecoveryRequestIds.has(requestId)
    && (!localRunRequestIds.has(Number(tabId)) || localRunRequestIds.get(Number(tabId)) === requestId);
  if (!stillCurrent()) return false;
  if (!Object.prototype.hasOwnProperty.call(state || {}, 'pendingCurrentClarification')) return false;
  // Replay/attachment/ACK waits can outlive the actual question. Read the live
  // entry again before recovering a card; this read never answers or renews it.
  let fresh;
  try { fresh = await sendToBackground('agent_run_state', { tabId, requestId }); }
  catch { return false; }
  if (!stillCurrent()) return false;
  const current = fresh?.pendingCurrentClarification;
  if (fresh?.runUi?.requestId !== requestId || String(fresh?.runId || '') !== runId) return false;
  if (Number(fresh.runUi.seq || 0) < Number(assistantEl.dataset.lastRenderedSeq || 0)) return false;
  if (!fresh?.running || isTerminalRunUiStatus(fresh?.runUi?.status) || !current) {
    invalidateUnresolvedClarifyCards(assistantEl);
    return false;
  }
  if (current.tabId !== Number(tabId) || current.requestId !== requestId
      || current.runId !== runId || !current.clarifyId || current.data?.clarifyId !== current.clarifyId) return false;
  const pending = current;
  invalidateUnresolvedClarifyCards(assistantEl, pending.clarifyId);
  const key = clarificationSubmissionKey(tabId, requestId, pending.clarifyId);
  if (submittedClarificationIds.has(key)) return false;
  const existing = assistantEl.querySelector(`.clarify-card[data-clarify-id="${CSS.escape(pending.clarifyId)}"]`);
  if (existing?.dataset.clarifySubmissionFailed === '1') {
    // A failed transport did not settle this exact live entry. Restore controls
    // for another explicit user choice; never resend the prior answer.
    existing.classList.remove('clarify-answered');
    delete existing.dataset.clarifySubmissionFailed;
    existing.querySelector('.clarify-your-answer')?.remove();
    for (const control of existing.querySelectorAll('button, input')) control.disabled = false;
  }
  currentAssistantEl = assistantEl;
  renderClarifyCard({ ...pending.data, tabId, requestId, runId, forceNewScheduledCard: false });
  return !!assistantEl.querySelector(`.clarify-card[data-clarify-id="${CSS.escape(pending.clarifyId)}"]`);
}

function hydrateOverlayTurnsIntoPanel(overlayTurns, { skipAssistantForRequestId = '' } = {}) {
  if (!Array.isArray(overlayTurns) || !overlayTurns.length || !messagesEl) return false;
  let hydrated = false;
  for (const turn of overlayTurns) {
    const turnId = String(turn?.requestId || '');
    const question = String(turn?.question || '').trim();
    if (!turnId || !question || clearedConversationRunRequestIds.has(turnId)) continue;
    const existingUser = messagesEl.querySelector(`.message.user[data-overlay-turn-id="${CSS.escape(turnId)}"]`);
    const existingAssistant = messagesEl.querySelector(`.message.assistant[data-run-request-id="${CSS.escape(turnId)}"]`);
    if (!existingUser) {
      const userEl = addMessage('user', question, { createdAt: turn.createdAt });
      userEl.dataset.overlayTurnId = turnId;
      if (existingAssistant?.parentNode === messagesEl) {
        messagesEl.insertBefore(userEl, existingAssistant);
      }
      hydrated = true;
    }
    if (turnId !== skipAssistantForRequestId && !existingAssistant && typeof turn.answer === 'string' && turn.answer.trim()) {
      const ansEl = addMessage('assistant', turn.answer, { createdAt: turn.createdAt });
      ansEl.dataset.runRequestId = turnId;
      hydrated = true;
    }
  }
  if (hydrated) {
    hideRecommendedActions();
    schedulePersist();
  }
  return hydrated;
}

async function applyActiveRunState(numericTabId, state, { shouldContinue = () => true } = {}) {
  const runUi = state?.runUi && typeof state.runUi === 'object' ? state.runUi : null;
  const requestId = String(runUi?.requestId || '');
  const shouldApplyState = () => shouldContinue()
    && !isConversationClearInProgress(numericTabId)
    && (!requestId || !clearedConversationRunRequestIds.has(requestId))
    && (!localRunRequestIds.has(Number(numericTabId)) || !requestId
      || localRunRequestIds.get(Number(numericTabId)) === requestId)
    && sameTabId(currentTabId, numericTabId)
    && sameTabId(renderedTabId, numericTabId);
  if (!shouldApplyState()) return false;
  if (state?.overlayTurns?.length) hydrateOverlayTurnsIntoPanel(state.overlayTurns, { skipAssistantForRequestId: requestId });
  if (state?.overlayHandoff) {
    applyOverlaySidePanelHandoff(state.overlayHandoff, numericTabId);
  } else if (state?.focusComposer === true) {
    focusComposerFromHandoff();
  }
  if (state?.startDictation === true && canStartPanelDictation(numericTabId)) {
    setTimeout(() => {
      if (canStartPanelDictation(numericTabId)) dictation?.toggle?.();
    }, 160);
  }
  if (runUi?.requestId) {
    const lastAssistantEl = messagesEl.querySelector('.message.assistant:last-of-type');
    const runAssistantEl = messagesEl.querySelector(`.message.assistant[data-run-request-id="${CSS.escape(String(runUi.requestId))}"]`)
      || (lastAssistantEl && !lastAssistantEl.dataset.runRequestId ? lastAssistantEl : null)
      || addMessage('assistant', '');
    currentAssistantEl = runAssistantEl;
    runAssistantEl.dataset.runRequestId = String(runUi.requestId);
    runAssistantEl.dataset.retryForeground = runUi.foreground === true ? 'true' : 'false';
    if (runUi.runId) runAssistantEl.dataset.runId = String(runUi.runId);
    let lastRenderedSeq = Number(runAssistantEl.dataset.lastRenderedSeq || 0);
    const replayEvents = Array.isArray(runUi.events) ? runUi.events : [];
    const snapshotStreamedText = runUi.streamedTextTruncated === true
      ? ''
      : String(runUi.streamedText || '');
    const streamedTextStartSeq = Number(runUi.streamedTextStartSeq || 0);
    const streamedTextSeq = Number(runUi.streamedTextSeq || 0);
    const shouldRestoreStreamedText = !!snapshotStreamedText
      && Number(runUi.seq || 0) >= lastRenderedSeq
      && (
        !isTerminalRunUiStatus(runUi.status)
        || lastRenderedSeq < Number(runUi.seq || 0)
      );
    if (shouldRestoreStreamedText
        && Object.prototype.hasOwnProperty.call(runUi, 'responseRetry')
        && !runUi.responseRetry
        && runUi.responseIncomplete !== true
        && runAssistantEl.querySelector('.message-text')?.dataset.responseIncomplete === 'true') {
      finishResponseRetry(runAssistantEl, { completed: true });
    }
    const hasReplayableStreamStart = shouldRestoreStreamedText
      && streamedTextStartSeq > lastRenderedSeq
      && replayEvents.some((event) => (
        event?.type === 'text_delta'
        && Number(event.seq || 0) === streamedTextStartSeq
      ));
    let restoredSnapshotStream = false;
    const restoreSnapshotStream = () => {
      if (!shouldRestoreStreamedText || restoredSnapshotStream) return;
      const textEl = runAssistantEl.querySelector('.message-text');
      if (!textEl) return;
      streamedAssistantTextByEl.set(textEl, snapshotStreamedText);
      textEl.dataset.streamedAssistantActive = 'true';
      renderStreamedAssistantMarkdownNow(textEl);
      if (!isTerminalRunUiStatus(runUi.status)) {
        showActivity(t(runUi.responseRetry ? 'sp.activity.retrying_response' : 'sp.activity.generating_answer'));
      }
      if (runUi.responseIncomplete === true) {
        markResponseIncomplete(runAssistantEl, { retrying: !!runUi.responseRetry && !isTerminalRunUiStatus(runUi.status) });
        if (!runUi.responseRetry || isTerminalRunUiStatus(runUi.status)) finishResponseRetry(runAssistantEl);
      }
      restoredSnapshotStream = true;
    };
    if (!hasReplayableStreamStart) restoreSnapshotStream();
    const unavailableBeforeSeq = runUiUnavailableBeforeSeq(runUi);
    const replayGapNoted = runAssistantEl.dataset.replayGapNoted === 'true'
      || Number(runAssistantEl.dataset.replayGapBeforeSeq || 0) > 0;
    if (unavailableBeforeSeq > lastRenderedSeq
        && !replayGapNoted) {
      addRunProgressReplayGapNote({ terminal: isFinishedRunUiStatus(runUi.status) });
      // Keep replay-loss notice deduplication separate from the rendered-event
      // cursor. A terminal snapshot can be fully acknowledged (and therefore
      // absent from events) while finalContent still needs to be restored.
      runAssistantEl.dataset.replayGapNoted = 'true';
    }
    for (const event of replayEvents) {
      if (Number(event?.seq || 0) <= lastRenderedSeq) continue;
      if (event?.type === 'clarify' && Object.prototype.hasOwnProperty.call(state, 'pendingCurrentClarification')
          && (!state.running || state.pendingCurrentClarification?.requestId !== requestId
            || state.pendingCurrentClarification?.clarifyId !== event.data?.clarifyId)) continue;
      const eventSeq = Number(event.seq || 0);
      const representedBySnapshotStream = shouldRestoreStreamedText
        && event.type === 'text_delta'
        && eventSeq >= streamedTextStartSeq
        && eventSeq <= streamedTextSeq;
      if (representedBySnapshotStream) {
        restoreSnapshotStream();
        runAssistantEl.dataset.lastRenderedSeq = String(event.seq);
        continue;
      }
      handleAgentUpdateMessage({
        target: 'sidepanel',
        action: 'agent_update',
        tabId: numericTabId,
        requestId: runUi.requestId,
        runId: runUi.runId,
        seq: event.seq,
        // Replayed journal events are history: a stored 402 may predate a
        // weekly reset, so it must not be treated as a live allowance failure.
        restored: true,
        type: event.type,
        data: event.type === 'run_complete'
          ? {
              ...event.data,
              submittedTurnDurable: state?.submittedTurnDurable === true,
            }
          : event.data,
      });
    }
    const canApplyResponseRetrySnapshot = Number(runUi.seq || 0) >= Number(runAssistantEl.dataset.lastRenderedSeq || 0);
    if (canApplyResponseRetrySnapshot && !isTerminalRunUiStatus(runUi.status)
        && runUi.responseRetry) {
      beginResponseRetry(runAssistantEl, runUi.responseRetry);
    } else if (canApplyResponseRetrySnapshot && (runAssistantEl.dataset.responseRetrying === 'true'
        || (shouldRestoreStreamedText && runUi.responseIncomplete === true))) {
      finishResponseRetry(runAssistantEl);
    }
    reconcileRunMessageAttachmentState(
      numericTabId,
      runAssistantEl,
      runUi.attachmentDeliveryState,
      { persist: true },
    );
    await reconcilePersistedStagedScreenshots(
      numericTabId,
      runUi.requestId,
      runUi.attachmentDeliveryState,
      { shouldContinue: shouldApplyState },
    );
    if (!shouldApplyState()) return false;
    const renderedSeq = Number(runAssistantEl.dataset.lastRenderedSeq || 0);
    // An acknowledgement lets the background drop these events. A hidden
    // panel never saves its chat, and becoming visible restores the saved
    // copy, so only the journal can replay what it rendered in the meantime
    // (a video that finished generating while the user was in another tab).
    if (document.visibilityState !== 'hidden' && renderedSeq > Number(runUi.ackedSeq || 0)) {
      await sendToBackground('agent_run_ack', {
        tabId: numericTabId,
        requestId: runUi.requestId,
        seq: renderedSeq,
      }).catch(() => {});
      if (!shouldApplyState()) return false;
    }
  }
  // The journal may have dropped an acknowledged notice. Restore controls
  // only from the live choice, never from saved HTML or a replayed offer.
  if ((state?.guardChoiceId || messagesEl.querySelector?.('.guard-supervision-notice[data-guard-choice-id]:not([data-guard-resolution])')?.dataset?.guardChoiceId)
      && (!runUi || Number(runUi.seq || 0) >= Number(currentAssistantEl?.dataset.lastRenderedSeq || 0))) {
    const choiceId = (state.running || state.starting) && requestId && !isTerminalRunUiStatus(runUi.status)
      && !cancelledRunRecoveryRequestIds.has(requestId) ? state.guardChoiceId : '';
    expireGuardSupervisionChoices(numericTabId, currentAssistantEl, choiceId);
    if (choiceId) renderGuardSupervisionNotice(currentAssistantEl, { choiceId }, { tabId: numericTabId, requestId });
  }
  const pendingPlan = state?.pendingPlan;
  const lastPlanLifecycleEvent = [...(Array.isArray(runUi?.events) ? runUi.events : [])]
    .reverse()
    .find(event => event?.type === 'plan_review' || event?.type === 'plan_resolved');
  const pendingPlanMatchesRun = !!pendingPlan?.planId
    && runUi?.status === 'awaiting_plan'
    && (String(runUi.pendingPlanId || '') === String(pendingPlan.planId)
      || (lastPlanLifecycleEvent?.type === 'plan_review'
        && String(lastPlanLifecycleEvent.data?.planId || '') === String(pendingPlan.planId)));
  if (pendingPlanMatchesRun) {
    renderPlanReviewCard({
      ...pendingPlan,
      tabId: numericTabId,
      requestId: runUi?.requestId || null,
      runId: runUi?.runId || null,
    });
    return true;
  }
  const restoredPlanResolution = lastPlanLifecycleEvent?.type === 'plan_resolved'
    ? lastPlanLifecycleEvent.data
    : runUi?.lastPlanResolution;
  if (restoredPlanResolution?.decision === 'timeout') {
    expirePlanReviewCards({
      tabId: numericTabId,
      planId: restoredPlanResolution.planId,
      requestId: runUi?.requestId,
      runId: runUi?.runId,
      retryPayload: retryPayloadForRunAssistant(currentAssistantEl),
    });
  }
  // Always sweep the tab: a run that died without a plan_resolved leaves a card
  // with a different planId that expirePlanReviewCards' filter never matches,
  // and its Approve/Cancel would post a decision the background has no plan for.
  // The card just expired above is skipped by invalidatePlanReviewCards' guard.
  invalidatePlanReviewCards({ tabId: numericTabId });
  if (runUi?.requestId && currentAssistantEl?.dataset.runRequestId === requestId) {
    await restorePendingCurrentClarification(numericTabId, state, currentAssistantEl, shouldApplyState);
    if (!shouldApplyState()) return false;
  }
  if (state?.running || state?.starting) {
    setTabProcessing(numericTabId, true);
    hideRecommendedActions();
    const stopping = requestId
      ? cancelledRunRecoveryRequestIds.has(requestId)
      : isTabAbortRequested(numericTabId);
    setTabAbortRequested(numericTabId, stopping);
    if (stopping) showActivity(t('sp.activity.stopping'));
    else startThinkingActivity();
    syncSendButtonState();
  } else {
    setPlanReviewAwaiting(numericTabId, false);
    setTabProcessing(numericTabId, false);
    setTabAbortRequested(numericTabId, false);
    const restoredAllowanceCardMissing = (!!parseCostAllowanceError(runUi?.finalContent)
      && !currentAssistantEl?.querySelector('.cost-allowance-error'))
      || (runUi?.quota?.code === 'webbrain_cloud_free_tier_exceeded' && !currentAssistantEl?.querySelector('.compass-quota'));
    if (runUi && ['completed', 'partial', 'stopped', 'failed', 'cancelled', 'clarification_required'].includes(runUi.status)
        && (Number(currentAssistantEl?.dataset.lastRenderedSeq || 0) < Number(runUi.seq || 0)
          || restoredAllowanceCardMissing)) {
      handleAgentUpdateMessage({
        tabId: numericTabId,
        requestId: runUi.requestId,
        runId: runUi.runId,
        ...(restoredAllowanceCardMissing ? {} : { seq: runUi.seq }),
        type: 'run_complete',
        restored: true,
        data: {
          status: runUi.status,
          ...(runUi.askOutcome ? { askOutcome: runUi.askOutcome } : {}),
          finalContent: runUi.finalContent,
          quota: runUi.quota || null,
          submittedTurnDurable: state?.submittedTurnDurable === true,
          attachmentDeliveryState: runUi.attachmentDeliveryState || '',
          endedAt: runUi.endedAt,
        },
      });
    }
    // Terminal snapshots may already be fully acknowledged, so no replayed
    // run_complete event remains to clear the shared activity strip. Make the
    // destination tab's idle state authoritative even in that case.
    hideActivity();
    syncSendButtonState();
  }
  if (Object.prototype.hasOwnProperty.call(state || {}, 'pendingFailureRecovery')) {
    reconcileFailureRecoveryCards(numericTabId, state.pendingFailureRecovery, currentAssistantEl, requestId);
  }
  return true;
}

function conversationHasUserMessages() {
  return messagesEl.querySelector('.message.user') != null;
}

function hideRecommendedActions() {
  recommendationsRequestId += 1;
  if (!recommendedActionsEl || !recommendedActionsListEl) return;
  recommendedActionsListEl.replaceChildren();
  recommendedActionsEl.classList.add('hidden');
}

function updateRecommendedActionsCollapsedState() {
  if (!recommendedActionsEl) return;
  recommendedActionsEl.classList.toggle('collapsed', recommendedActionsCollapsed);
  if (!recommendedActionsToggleEl) return;

  const labelKey = recommendedActionsCollapsed ? 'sp.recommended.expand' : 'sp.recommended.collapse';
  const label = t(labelKey);
  recommendedActionsToggleEl.dataset.i18nTitle = labelKey;
  recommendedActionsToggleEl.dataset.i18nAriaLabel = labelKey;
  recommendedActionsToggleEl.title = label;
  recommendedActionsToggleEl.setAttribute('aria-label', label);
  recommendedActionsToggleEl.setAttribute('aria-expanded', String(!recommendedActionsCollapsed));
}

function setRecommendedActionsCollapsed(collapsed, { persist = true } = {}) {
  recommendedActionsCollapsed = Boolean(collapsed);
  updateRecommendedActionsCollapsedState();
  if (persist) {
    void chrome.storage.local.set({ [RECOMMENDED_ACTIONS_COLLAPSED_KEY]: recommendedActionsCollapsed }).catch(() => {});
  }
}

if (recommendedActionsToggleEl) {
  recommendedActionsToggleEl.addEventListener('click', async () => {
    const next = !recommendedActionsCollapsed;
    setRecommendedActionsCollapsed(next, { persist: false });
    await chrome.storage.local.set({ [RECOMMENDED_ACTIONS_COLLAPSED_KEY]: next }).catch(() => {});
  });
}

chrome.storage.local.get(RECOMMENDED_ACTIONS_COLLAPSED_KEY).then((stored) => {
  setRecommendedActionsCollapsed(stored?.[RECOMMENDED_ACTIONS_COLLAPSED_KEY] === true, { persist: false });
}).catch(() => updateRecommendedActionsCollapsedState());

chrome.storage.onChanged.addListener((changes, area) => {
  if (area && area !== 'local') return;
  if (changes[RECOMMENDED_ACTIONS_COLLAPSED_KEY]) {
    setRecommendedActionsCollapsed(changes[RECOMMENDED_ACTIONS_COLLAPSED_KEY].newValue === true, { persist: false });
  }
});

document.addEventListener('wb-locale-changed', () => {
  updateRecommendedActionsCollapsedState();
  void refreshRecommendedActions();
});

function videoDownloadControl(button, options) {
  const group = document.createElement('div');
  group.className = 'recommended-video-download';
  const select = document.createElement('select');
  const label = t('sp.recommended.download_options');
  select.title = label;
  select.setAttribute('aria-label', label);
  const placeholder = new Option(label, '');
  placeholder.hidden = true;
  select.appendChild(placeholder);
  options.forEach((option, index) => select.add(new Option(option.label, String(index))));
  select.addEventListener('change', () => {
    const action = options[select.value];
    select.value = '';
    if (action && select.isConnected) void runRecommendedAction(action);
  });
  group.append(button, select);
  return group;
}

function sharePageControl(button, options, sourceUrl = '') {
  const group = document.createElement('div');
  group.className = 'recommended-share-page';
  const select = document.createElement('select');
  const label = t('sp.recommended.share.options');
  select.title = label;
  select.setAttribute('aria-label', label);
  const placeholder = new Option(label, '');
  placeholder.hidden = true;
  select.appendChild(placeholder);
  const resolved = options.map((option) => (sourceUrl && !option.sourceUrl ? { ...option, sourceUrl } : option));
  resolved.forEach((option, index) => select.add(new Option(option.optionLabel || option.label, String(index))));
  select.addEventListener('change', () => {
    const action = resolved[select.value];
    select.value = '';
    if (action && select.isConnected) void runRecommendedAction(action);
  });
  button.setAttribute('aria-haspopup', 'listbox');
  button.addEventListener('click', () => {
    select.focus();
    try {
      if (typeof select.showPicker === 'function') select.showPicker();
    } catch { /* focus stays on the outlet picker when showPicker is unavailable */ }
  });
  group.append(button, select);
  return group;
}

async function refreshRecommendedActions() {
  const requestId = ++recommendationsRequestId;
  if (!recommendedActionsEl || !recommendedActionsListEl || !shouldShowRecommendedActions({
    tabId: currentTabId,
    isProcessing,
    hasUserMessages: conversationHasUserMessages(),
  })) {
    hideRecommendedActions();
    return;
  }

  const tabId = currentTabId;
  try {
    let pageInfo;
    try {
      pageInfo = await sendToBackground('get_page_info', { tabId });
    } catch {
      // PDF tabs answer get_page_info with nothing: Chrome shows the PDF in
      // our own viewer page and Firefox's built-in pdf.js viewer blocks
      // content scripts. Fall back to the tab URL and title when the URL
      // itself identifies a paper page or PDF, so document contexts still
      // get suggested actions.
      const tab = await chrome.tabs.get(tabId);
      if (!isDocumentTabUrl(tab?.url || '')) throw new Error('no page info');
      pageInfo = { url: tab.url, title: tab.title || '' };
    }
    if (requestId !== recommendationsRequestId || currentTabId !== tabId || isProcessing) return;
    const sourceUrl = typeof pageInfo?.url === 'string' ? pageInfo.url : '';
    const maxActions = recommendedActionLimit(sourceUrl);
    const actions = buildRecommendedActions(pageInfo, { max: maxActions });
    const videoOptionsAvailable = actions.some(action => action.videoOptions)
      && await sendToBackground('video_download_options_available', { tabId }).catch(() => false);
    if (requestId !== recommendationsRequestId || currentTabId !== tabId || isProcessing) return;
    recommendedActionsListEl.replaceChildren();
    appendRecommendations(recommendedActionsListEl, actions, (action) => {
      const actionForClick = sourceUrl ? { ...action, sourceUrl } : action;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'recommended-action-chip';
      btn.textContent = action.label;
      btn.dataset.actionId = action.id;
      if (action.shareOptions?.length) {
        return sharePageControl(btn, action.shareOptions, sourceUrl);
      }
      btn.dataset.prompt = action.prompt;
      btn.addEventListener('click', () => runRecommendedAction(actionForClick));
      return videoOptionsAvailable === true && action.videoOptions
        ? videoDownloadControl(btn, action.videoOptions) : btn;
    });
    recommendedActionsEl.classList.toggle('hidden', actions.length === 0);
  } catch {
    if (requestId === recommendationsRequestId) hideRecommendedActions();
  }
}

async function recommendedActionSourceStillCurrent(action, tabId) {
  const sourceUrl = typeof action?.sourceUrl === 'string' ? action.sourceUrl : '';
  if (!sourceUrl) return true;
  try {
    const tab = await chrome.tabs.get(tabId);
    return (tab?.url || '') === sourceUrl;
  } catch {
    return false;
  }
}

async function runRecommendedAction(action) {
  const prompt = typeof action === 'string' ? action : action?.prompt;
  const displayText = typeof action === 'string'
    ? prompt
    : String(action?.label || prompt || '').trim();
  const tabId = currentTabId;
  if (!prompt || tabId == null || isProcessing) return;
  if (!displayText) return;
  if (!(await recommendedActionSourceStillCurrent(action, tabId)) || currentTabId !== tabId || isProcessing) {
    hideRecommendedActions();
    return;
  }
  if (action?.mode === 'act' || action?.mode === 'dev') {
    const ok = action.mode === 'dev' ? await ensureDevMode() : await ensureActMode();
    if (!ok) return;
    if (!(await recommendedActionSourceStillCurrent(action, tabId)) || currentTabId !== tabId || isProcessing) {
      hideRecommendedActions();
      return;
    }
  }
  inputEl.value = displayText;
  autoResizeInput();
  sendMessage(recommendedActionSendParams(action, { tabId, displayText }));
}

function recommendedActionSendParams(action, { tabId = null, displayText = '' } = {}) {
  const params = action?.runOptions ? { recommendedAction: action.runOptions } : {};
  if (isResearchAction(action)) params.__researchSource = action.sourceUrl || '';
  if (typeof action?.prompt === 'string' && action.prompt.trim()) {
    params.__agentPrompt = action.prompt.trim();
    params.__agentDisplayText = String(displayText || '').trim();
    params.__agentTabId = tabId;
  }
  if (['ask', 'act', 'dev'].includes(action?.mode)) {
    params.__mode = action.mode;
  }
  return params;
}

// After restoring innerHTML the copy buttons need their click handlers re-bound,
// since serialized HTML loses listeners.
function rebindCopyButtons() {
  document.querySelectorAll('.msg-copy-btn').forEach(btn => {
    bindMessageCopyButton(btn);
  });
  document.querySelectorAll('.code-copy-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const wrapper = btn.closest('.code-block-wrapper');
      const codeEl = wrapper?.querySelector('pre code');
      if (codeEl) {
        navigator.clipboard.writeText(codeEl.textContent).then(() => {
          btn.textContent = t('sp.copied');
          btn.classList.add('copied');
          setTimeout(() => { btn.textContent = t('sp.copy'); btn.classList.remove('copied'); }, 1500);
        });
      }
    });
  });
}

function progressLogIsVisible() {
  return verboseMode || compactProgressVisible;
}

function syncProgressDisplayMode() {
  if (verboseMode) compactProgressVisible = true;
  messagesEl?.classList.toggle('progress-verbose', verboseMode);
  messagesEl?.classList.toggle('progress-status-only', !verboseMode && !compactProgressVisible);
  messagesEl?.classList.remove('progress-preview');
  messagesEl?.classList.remove('progress-expanded');
  activityProgressToggle?.setAttribute('aria-expanded', String(verboseMode || compactProgressVisible));
  activityProgressToggle?.setAttribute('aria-disabled', String(verboseMode));
  agentActivity?.classList.toggle('progress-toggle-enabled', !verboseMode);
  syncAssistantMessageVisibility();
}

function setCompactProgressVisible(visible) {
  compactProgressVisible = verboseMode || visible !== false;
  syncProgressDisplayMode();
}

function toggleCompactProgressVisibility() {
  if (verboseMode) return;
  setCompactProgressVisible(!compactProgressVisible);
}

function bindCompactStepDetailsToggle(toggle) {
  if (!toggle || toggle.dataset.bound) return;
  toggle.dataset.bound = 'true';
  toggle.type = 'button';
  const currentDetails = toggle.closest('.step-item')?.nextElementSibling;
  toggle.setAttribute('aria-expanded', String(
    !!currentDetails?.classList.contains('step-details')
      && currentDetails.classList.contains('open'),
  ));
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const details = toggle.closest('.step-item')?.nextElementSibling;
    if (!details?.classList.contains('step-details')) return;
    const open = details.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

function rebindCompactStepDetailsToggles() {
  messagesEl.querySelectorAll('.step-details-toggle').forEach(bindCompactStepDetailsToggle);
  messagesEl.querySelectorAll('.step-expand-all').forEach(button => button.remove());
  messagesEl.querySelectorAll('.progress-expanded-marker').forEach(marker => marker.remove());
}

function rebindContinueButtons() {
  document.querySelectorAll('.continue-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => continueAgent({
      foreground: btn.dataset.foreground === 'true',
      ...automaticContinuationMode(),
    }));
  });
}

function rebindClarifyCards() {
  document.querySelectorAll('.clarify-card').forEach(card => {
    if (card.classList.contains('clarify-answered')) return;
    const clarifyId = String(card.dataset.clarifyId || '');
    if (!clarifyId) return;
    const rawTabId = card.dataset.scheduledTabId ?? card.dataset.tabId;
    const tabId = rawTabId != null && rawTabId !== '' ? Number(rawTabId) : currentTabId;
    if (tabId == null || Number.isNaN(tabId)) return;

    card.querySelectorAll('.permission-education-action').forEach(bindPermissionEducationAction);
    card.querySelectorAll('.clarify-skip-permissions').forEach(btn => bindPermissionSkipButton(btn, card, tabId, clarifyId));

    // Number the answers again: a card whose HTML was saved before the numbers
    // existed gets them now, so every live card answers to its digits.
    let shortcut = 0;
    card.querySelectorAll('.clarify-option').forEach(btn => {
      if (++shortcut <= 9) {
        btn.dataset.shortcut = String(shortcut);
        btn.setAttribute('aria-keyshortcuts', String(shortcut));
      }
      if (btn.dataset.bound) return;
      btn.dataset.bound = 'true';
      btn.addEventListener('click', () => {
        submitClarify(card, tabId, clarifyId, btn.dataset.value || btn.textContent, 'option');
      });
    });

    card.querySelectorAll('.clarify-input').forEach(input => {
      if (input.dataset.bound) return;
      input.dataset.bound = 'true';
      input.addEventListener('input', () => {
        keepClarifyAliveWhileTyping(card, tabId, clarifyId, input);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && input.value.trim()) {
          e.preventDefault();
          submitClarify(card, tabId, clarifyId, input.value.trim(), 'text');
        }
      });
    });

    card.querySelectorAll('.clarify-submit').forEach(btn => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = 'true';
      btn.addEventListener('click', () => {
        const input = card.querySelector('.clarify-input');
        const value = input?.value?.trim();
        if (value) submitClarify(card, tabId, clarifyId, value, 'text');
      });
    });

    // Restart countdown after HTML restore when timeout metadata survived on
    // the card. Skip permission/form-submit cards (they never auto-timeout).
    if (card.dataset.permission === '1' || card.dataset.submitConfirmation === '1'
      || card.dataset.recipientConfirmation === '1' || card.dataset.mutationConfirmation === '1'
      || card.dataset.modeConfirmation === '1' || card.dataset.videoLengthConfirmation === '1' || card.dataset.downloadReadConfirmation === '1') return;
    const deadlineTs = Number(card.dataset.deadlineTs);
    if (!Number.isFinite(deadlineTs) || deadlineTs <= 0) return;
    const firstOption = card.dataset.firstOption
      || card.querySelector('.clarify-option')?.dataset?.value
      || card.querySelector('.clarify-option')?.textContent
      || '(no response — timed out)';
    startClarifyCountdown(card, { tabId, clarifyId, deadlineTs, firstOption });
  });
}

function planReviewDisplayFields(plan, fallbackMarkdown = '') {
  const localized = plan?.localized && typeof plan.localized === 'object' ? plan.localized : null;
  const summary = String(localized?.summary || plan?.summary || '').trim();
  const stepsSource = Array.isArray(localized?.steps) && localized.steps.length
    ? localized.steps
    : (Array.isArray(plan?.steps) ? plan.steps : []);
  const steps = stepsSource
    .map((step, index) => ({
      id: String(step?.id || index + 1).replace(/\.$/, '') || String(index + 1),
      action: String(step?.action || '').trim(),
    }))
    .filter((step) => step.action);
  const risksSource = Array.isArray(localized?.risks) && localized.risks.length
    ? localized.risks
    : (Array.isArray(plan?.risks) ? plan.risks : []);
  const risks = risksSource.map((risk) => String(risk || '').trim()).filter(Boolean);
  if (!steps.length && !summary && fallbackMarkdown) {
    return parsePlanMarkdownToDraft(fallbackMarkdown);
  }
  return { summary, steps, risks };
}

function serializePlanDraftToMarkdown(draft) {
  const lines = [];
  const summary = String(draft?.summary || '').trim();
  if (summary) lines.push(`**${summary}**`, '');
  const steps = Array.isArray(draft?.steps) ? draft.steps : [];
  let stepNum = 0;
  for (const step of steps) {
    const action = String(step?.action || '').trim();
    if (!action) continue;
    stepNum += 1;
    lines.push(`${stepNum}. ${action}`);
  }
  const risks = Array.isArray(draft?.risks)
    ? draft.risks.map((risk) => String(risk || '').trim()).filter(Boolean)
    : [];
  if (risks.length) {
    if (stepNum) lines.push('');
    for (const risk of risks) lines.push(`- ⚠️ ${risk}`);
  }
  return lines.join('\n').trim();
}

// Tool names that may appear in verbose step suffixes like "Click Save (click, type)".
const PLAN_STEP_TOOL_SUFFIX_RE = /^(?:click|type|press|scroll|navigate|find|wait|select|hover|drag|upload|download|screenshot|extract|read|write|fill|submit|focus|blur|tab|enter|escape|key|keys|js|eval|api|fetch|http|network|clipboard|permission|schedule|resume|tool|get|set|new|go|execute|inspect|inject|remove|patch|revert|list|progress|research|shadow|iframe|highlight|scratchpad|done)(?:_[a-z0-9]+)*$/i;

function stripVerbosePlanStepToolSuffix(action) {
  const text = String(action || '').trim();
  const match = text.match(/^([\s\S]*?)\s+\(([^()]*)\)\s*$/);
  if (!match) return text;
  const suffix = match[2].trim();
  // Only strip parentheticals that look like planner tool lists, not user text
  // like "Open invoice (March)" or "Choose plan (annual)".
  const toolNames = suffix.split(',').map((name) => name.trim()).filter(Boolean);
  if (!toolNames.length || !toolNames.every((name) => PLAN_STEP_TOOL_SUFFIX_RE.test(name))) return text;
  return match[1].trim();
}

function looksLikeVerbosePlanMarkdown(text) {
  const raw = String(text || '');
  return /(?:^|\n)\s*Confidence:\s*\d/i.test(raw)
    || /(?:^|\n)\s*###\s+Completion requirements\b/i.test(raw)
    || /(?:^|\n)\s*###\s+Skills to activate\b/i.test(raw)
    || /(?:^|\n)\s*###\s+Memory strategy\b/i.test(raw)
    || /(?:^|\n)\s*###\s+Scheduling\b/i.test(raw);
}

function parsePlanMarkdownToDraft(text) {
  const lines = String(text || '').split('\n');
  let summary = '';
  const steps = [];
  const risks = [];
  // Ignore planner execution-metadata sections so "Done" from verbose raw mode
  // does not ingest skill IDs / memory bullets as risks.
  let section = 'body'; // body | steps | risks | meta
  let activeStep = null;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (section === 'steps' && activeStep) activeStep.action += '\n';
      continue;
    }

    const heading = trimmed.match(/^###\s+(.+)$/i);
    if (heading) {
      const title = heading[1].trim().toLowerCase();
      if (/^steps\b/.test(title)) section = 'steps';
      else if (/^risks?\b/.test(title) || /notes\b/.test(title)) section = 'risks';
      else if (
        /completion requirements|skills to activate|memory strategy|scheduling|planner execution metadata/
          .test(title)
      ) {
        section = 'meta';
      } else {
        section = 'meta';
      }
      activeStep = null;
      continue;
    }

    if (section === 'meta') {
      activeStep = null;
      continue;
    }
    if (/^confidence:\s*/i.test(trimmed)) continue;
    if (/^(submission required|scratchpad|progress ledger)\b/i.test(trimmed)) continue;

    const bold = trimmed.match(/^\*\*(.+)\*\*$/);
    if (bold && !summary) {
      summary = bold[1].trim();
      activeStep = null;
      continue;
    }

    const stepMatch = trimmed.match(/^(\d+)[\.)]\s+(.+)$/);
    if (stepMatch) {
      activeStep = {
        id: stepMatch[1],
        action: stepMatch[2].trim(),
      };
      steps.push(activeStep);
      section = 'steps';
      continue;
    }

    const riskMatch = trimmed.match(/^[-*]\s+(?:⚠️\s*)?(.+)$/);
    if (riskMatch) {
      const riskText = riskMatch[1].replace(/^⚠️\s*/, '').trim();
      if (!riskText) continue;
      // Only accept risk bullets that are explicitly marked, or that appear
      // under a Risks heading. Plain metadata bullets never qualify.
      const explicitRisk = /⚠️/.test(trimmed) || section === 'risks';
      if (section === 'steps' && activeStep && !explicitRisk) {
        activeStep.action += `\n${line.trimEnd()}`;
        continue;
      }
      activeStep = null;
      if (!explicitRisk) continue;
      if (/^skills?\s+to\s+activate/i.test(riskText)) continue;
      if (/^(submission required|scratchpad|progress ledger)\b/i.test(riskText)) continue;
      risks.push(riskText);
      continue;
    }

    if (section === 'steps' && activeStep) {
      activeStep.action += `\n${line.trimEnd()}`;
      continue;
    }

    if (!summary && section === 'body' && !/^(confidence|submission required|scratchpad|progress ledger)/i.test(trimmed)) {
      summary = trimmed.replace(/^#+\s*/, '');
    }
  }
  return {
    summary,
    steps: steps
      .map((step) => ({ ...step, action: stripVerbosePlanStepToolSuffix(step.action) }))
      .filter((step) => step.action),
    risks: risks.filter(Boolean),
  };
}

function resolveSavedPlanReviewEdit(card) {
  if (card?.dataset?.planDirty !== 'true' || card.dataset.planEditSource !== 'raw') return null;
  const editedText = String(card.dataset.editedText || '').trim();
  if (!editedText) return null;
  return {
    editedText,
    markdownMode: looksLikeVerbosePlanMarkdown(editedText) ? 'verbose' : 'compact',
  };
}

function setPlanReviewStructuredControlsDisabled(card, disabled) {
  const controls = card?.querySelectorAll?.(
    '.plan-review-summary-input, .plan-review-step-input, .plan-review-add-step, .plan-review-step-number, .plan-review-step-remove',
  ) || [];
  for (const control of controls) control.disabled = Boolean(disabled);
}

const planReviewScrollRestoreFrames = new WeakMap();
const planReviewScrollSnapshots = new WeakMap();
const planReviewAutosizeFrames = new WeakMap();
const planReviewContainerWidths = new WeakMap();

function restorePlanReviewScrollTop(container, scrollTop) {
  const previousScrollBehavior = container.style.scrollBehavior;
  container.style.scrollBehavior = 'auto';
  container.scrollTop = scrollTop;
  container.style.scrollBehavior = previousScrollBehavior;
}

function currentPlanReviewScrollSnapshot(el) {
  const container = el?.closest?.('#chat-container') || null;
  if (!container || document.activeElement !== el) return null;
  if (container.scrollHeight - container.scrollTop - container.clientHeight <= 2) return null;
  return { container, scrollTop: container.scrollTop };
}

function capturePlanReviewScrollSnapshot(el) {
  const snapshot = currentPlanReviewScrollSnapshot(el);
  if (snapshot) planReviewScrollSnapshots.set(el, snapshot);
  else planReviewScrollSnapshots.delete(el);
}

function takePlanReviewScrollSnapshot(el) {
  const snapshot = planReviewScrollSnapshots.get(el) || null;
  planReviewScrollSnapshots.delete(el);
  if (snapshot?.container?.isConnected && document.activeElement === el) return snapshot;
  return currentPlanReviewScrollSnapshot(el);
}

function autosizePlanReviewField(el) {
  if (!el || el.tagName !== 'TEXTAREA') return;
  const snapshot = takePlanReviewScrollSnapshot(el);

  el.style.height = 'auto';
  el.style.height = `${Math.max(el.scrollHeight, 28)}px`;

  if (!snapshot) return;
  const { container, scrollTop } = snapshot;
  restorePlanReviewScrollTop(container, scrollTop);
  const pendingFrame = planReviewScrollRestoreFrames.get(el);
  if (pendingFrame != null) cancelAnimationFrame(pendingFrame);
  const frame = requestAnimationFrame(() => {
    planReviewScrollRestoreFrames.delete(el);
    if (container.isConnected && document.activeElement === el) {
      restorePlanReviewScrollTop(container, scrollTop);
    }
  });
  planReviewScrollRestoreFrames.set(el, frame);
}

function autosizePlanReviewFields(root) {
  root?.querySelectorAll?.('.plan-review-summary-input, .plan-review-step-input')
    .forEach(autosizePlanReviewField);
}

function schedulePlanReviewFieldsAutosize(root) {
  if (!root?.querySelectorAll || planReviewAutosizeFrames.has(root)) return;
  const frame = requestAnimationFrame(() => {
    planReviewAutosizeFrames.delete(root);
    autosizePlanReviewFields(root);
  });
  planReviewAutosizeFrames.set(root, frame);
}

function handlePlanReviewContainerResize(entries) {
  for (const entry of entries || []) {
    const root = entry?.target;
    if (!root?.querySelectorAll) continue;
    const width = Number(entry?.contentRect?.width);
    if (Number.isFinite(width)) {
      if (planReviewContainerWidths.get(root) === width) continue;
      planReviewContainerWidths.set(root, width);
    }
    schedulePlanReviewFieldsAutosize(root);
  }
}

function getPlanReviewDraftFromDom(card) {
  const summary = String(card?.querySelector?.('.plan-review-summary-input')?.value || '').trim();
  const steps = [...(card?.querySelectorAll?.('.plan-review-step-input') || [])]
    .map((input, index) => ({
      id: String(index + 1),
      action: String(input.value || '').trim(),
    }))
    .filter((step) => step.action);
  let risks = [];
  try {
    risks = JSON.parse(card?.dataset?.planRisks || '[]');
  } catch {
    risks = [];
  }
  if (!Array.isArray(risks)) risks = [];
  risks = risks.map((risk) => String(risk || '').trim()).filter(Boolean);
  return { summary, steps, risks };
}

function planReviewOriginalMarkdown(card) {
  return String(card?.dataset?.originalMarkdown || card?.querySelector?.('.plan-review-edit')?.defaultValue || '').trim();
}

function syncPlanReviewDraft(card, { fromRaw = false } = {}) {
  if (!card) return getPlanReviewDraftFromDom(card);
  const rawTextarea = card.querySelector('.plan-review-edit');
  let draft;
  if (fromRaw && rawTextarea) {
    draft = parsePlanMarkdownToDraft(rawTextarea.value);
    applyPlanDraftToEditor(card, draft, { preserveFocus: false });
  } else {
    draft = getPlanReviewDraftFromDom(card);
  }
  const serialized = serializePlanDraftToMarkdown(draft);
  const original = planReviewOriginalMarkdown(card);
  const originalCompact = String(card.dataset.originalCompactMarkdown || '').trim();
  const rawMode = card.dataset.editing === 'true';
  const currentText = rawMode && rawTextarea
    ? String(rawTextarea.value || '').trim()
    : serialized;
  // Dirty relative to the text the user was shown, or to the compact baseline
  // for structured edits (so verbose display without changes stays clean).
  const dirty = rawMode
    ? currentText !== original
    : serialized !== originalCompact;
  card.dataset.planDirty = dirty ? 'true' : 'false';
  if (dirty) {
    card.dataset.editedText = currentText;
    if (!fromRaw) card.dataset.planEditSource = 'structured';
  } else {
    delete card.dataset.editedText;
    delete card.dataset.planEditSource;
  }
  if (!rawMode && rawTextarea && document.activeElement !== rawTextarea) {
    // Keep the hidden raw buffer aligned with structured state when dirty;
    // otherwise leave the original display text (important for verbose).
    rawTextarea.value = dirty ? (serialized || original) : original;
  }
  const emptyNote = card.querySelector('.plan-review-empty-steps');
  if (emptyNote) {
    emptyNote.hidden = draft.steps.length > 0;
  }
  schedulePersist();
  return draft;
}

function renumberPlanReviewSteps(card) {
  const list = card?.querySelector?.('.plan-review-steps');
  if (!list) return;
  [...list.querySelectorAll('.plan-review-step')].forEach((item, index) => {
    const number = item.querySelector('.plan-review-step-number');
    if (number) {
      const stepNumber = String(index + 1);
      const reorderLabel = typeof t === 'function'
        ? t('sp.plan.reorder_step', { step: stepNumber })
        : `Drag to reorder step ${stepNumber}`;
      number.textContent = stepNumber;
      number.setAttribute('aria-label', reorderLabel);
      number.title = reorderLabel;
    }
  });
}

const planReviewDraggedSteps = new WeakMap();

function clearPlanReviewDropTargets(card) {
  card?.querySelectorAll?.('.plan-review-step-drop-before, .plan-review-step-drop-after')
    .forEach((item) => item.classList.remove('plan-review-step-drop-before', 'plan-review-step-drop-after'));
}

function finishPlanReviewStepDrag(card) {
  const dragged = planReviewDraggedSteps.get(card);
  dragged?.classList?.remove('plan-review-step-dragging');
  planReviewDraggedSteps.delete(card);
  clearPlanReviewDropTargets(card);
}

function movePlanReviewStep(card, item, target, placeAfter = false) {
  const list = card?.querySelector?.('.plan-review-steps');
  if (!list || !item || !target || item === target) return false;
  const items = [...list.querySelectorAll('.plan-review-step')];
  const fromIndex = items.indexOf(item);
  const targetIndex = items.indexOf(target);
  if (fromIndex < 0 || targetIndex < 0) return false;
  const insertionIndex = targetIndex + (placeAfter ? 1 : 0) - (targetIndex > fromIndex ? 1 : 0);
  if (insertionIndex === fromIndex) return false;
  const reference = placeAfter ? target.nextElementSibling : target;
  list.insertBefore(item, reference || null);
  renumberPlanReviewSteps(card);
  syncPlanReviewDraft(card);
  return true;
}

function bindPlanReviewStepRow(card, item) {
  if (!card || !item) return;
  let number = item.querySelector('.plan-review-step-number');
  const action = item.querySelector('.plan-review-step-input');
  const removeBtn = item.querySelector('.plan-review-step-remove');

  // Upgrade persisted cards created before step numbers became buttons.
  if (number && number.tagName !== 'BUTTON') {
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'plan-review-step-number';
    handle.textContent = number.textContent;
    number.replaceWith(handle);
    number = handle;
  }

  if (removeBtn && !removeBtn.dataset.bound) {
    removeBtn.dataset.bound = 'true';
    removeBtn.addEventListener('click', () => {
      item.remove();
      renumberPlanReviewSteps(card);
      syncPlanReviewDraft(card);
      const remaining = card.querySelector('.plan-review-step-input');
      if (remaining) {
        try { remaining.focus(); } catch {}
      }
    });
  }

  if (action && !action.dataset.bound) {
    action.dataset.bound = 'true';
    action.addEventListener('beforeinput', () => capturePlanReviewScrollSnapshot(action));
    action.addEventListener('input', () => {
      autosizePlanReviewField(action);
      syncPlanReviewDraft(card);
    });
    autosizePlanReviewField(action);
  }

  if (number && !number.dataset.bound) {
    number.dataset.bound = 'true';
    number.draggable = true;
    number.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown');
    number.addEventListener('dragstart', (event) => {
      planReviewDraggedSteps.set(card, item);
      item.classList.add('plan-review-step-dragging');
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', number.textContent || '');
      }
    });
    number.addEventListener('dragend', () => finishPlanReviewStepDrag(card));
    number.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      const target = event.key === 'ArrowUp' ? item.previousElementSibling : item.nextElementSibling;
      if (!target?.classList?.contains('plan-review-step')) return;
      event.preventDefault();
      if (movePlanReviewStep(card, item, target, event.key === 'ArrowDown')) {
        try { number.focus(); } catch {}
      }
    });
  }

  if (!item.dataset.bound) {
    item.dataset.bound = 'true';
    item.addEventListener('dragover', (event) => {
      const dragged = planReviewDraggedSteps.get(card);
      if (!dragged || dragged === item) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
      const bounds = item.getBoundingClientRect();
      const placeAfter = event.clientY >= bounds.top + (bounds.height / 2);
      clearPlanReviewDropTargets(card);
      item.classList.add(placeAfter ? 'plan-review-step-drop-after' : 'plan-review-step-drop-before');
    });
    item.addEventListener('drop', (event) => {
      const dragged = planReviewDraggedSteps.get(card);
      if (!dragged || dragged === item) return;
      event.preventDefault();
      const bounds = item.getBoundingClientRect();
      const placeAfter = event.clientY >= bounds.top + (bounds.height / 2);
      const movedHandle = dragged.querySelector('.plan-review-step-number');
      movePlanReviewStep(card, dragged, item, placeAfter);
      finishPlanReviewStepDrag(card);
      try { movedHandle?.focus(); } catch {}
    });
  }
}

function createPlanReviewStepRow(card, step, index) {
  const item = document.createElement('div');
  item.className = 'plan-review-step';
  item.setAttribute('role', 'listitem');

  const number = document.createElement('button');
  number.type = 'button';
  number.className = 'plan-review-step-number';
  number.textContent = String(step?.id || index + 1).replace(/\.$/, '') || String(index + 1);

  const action = document.createElement('textarea');
  action.className = 'plan-review-step-input plan-review-step-action';
  action.rows = 1;
  action.value = String(step?.action || '');
  action.placeholder = typeof t === 'function' ? t('sp.plan.step_placeholder') : 'Step action';
  action.setAttribute('aria-label', typeof t === 'function' ? t('sp.plan.step_placeholder') : 'Step action');

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'plan-review-step-remove';
  removeBtn.setAttribute('aria-label', typeof t === 'function' ? t('sp.plan.remove_step') : 'Remove step');
  removeBtn.title = typeof t === 'function' ? t('sp.plan.remove_step') : 'Remove step';
  removeBtn.textContent = '×';

  item.appendChild(number);
  item.appendChild(action);
  item.appendChild(removeBtn);
  bindPlanReviewStepRow(card, item);
  queueMicrotask(() => autosizePlanReviewField(action));
  return item;
}

function renderPlanReviewRisks(view, risks) {
  if (!view) return;
  const list = Array.isArray(risks)
    ? risks.map((risk) => String(risk || '').trim()).filter(Boolean)
    : [];
  let risksEl = view.querySelector('.plan-review-risks');
  if (!list.length) {
    risksEl?.remove();
    return;
  }
  if (!risksEl) {
    risksEl = document.createElement('div');
    risksEl.className = 'plan-review-risks';
    // Keep risks above skills when present.
    const skills = view.querySelector('.plan-review-skills');
    if (skills) view.insertBefore(risksEl, skills);
    else view.appendChild(risksEl);
  }
  risksEl.replaceChildren();
  for (const risk of list) {
    const riskItem = document.createElement('div');
    riskItem.className = 'plan-review-risk';
    riskItem.textContent = `⚠️ ${risk}`;
    risksEl.appendChild(riskItem);
  }
}

function applyPlanDraftToEditor(card, draft, { preserveFocus = true } = {}) {
  const view = card?.querySelector?.('.plan-review-view');
  if (!view) return;
  const summaryInput = view.querySelector('.plan-review-summary-input');
  if (summaryInput && (!preserveFocus || document.activeElement !== summaryInput)) {
    summaryInput.value = String(draft?.summary || '');
    autosizePlanReviewField(summaryInput);
  }
  const list = view.querySelector('.plan-review-steps');
  if (!list) return;
  const active = document.activeElement;
  const activeIndex = preserveFocus && active?.classList?.contains('plan-review-step-input')
    ? [...list.querySelectorAll('.plan-review-step-input')].indexOf(active)
    : -1;
  const selectionStart = activeIndex >= 0 ? active.selectionStart : null;
  const selectionEnd = activeIndex >= 0 ? active.selectionEnd : null;
  list.replaceChildren();
  const steps = Array.isArray(draft?.steps) && draft.steps.length
    ? draft.steps
    : [{ id: '1', action: '' }];
  steps.forEach((step, index) => {
    list.appendChild(createPlanReviewStepRow(card, step, index));
  });
  renumberPlanReviewSteps(card);
  const risks = Array.isArray(draft?.risks) ? draft.risks : [];
  card.dataset.planRisks = JSON.stringify(risks);
  renderPlanReviewRisks(view, risks);
  if (activeIndex >= 0) {
    const next = list.querySelectorAll('.plan-review-step-input')[activeIndex];
    if (next) {
      try {
        next.focus();
        if (selectionStart != null) next.setSelectionRange(selectionStart, selectionEnd ?? selectionStart);
      } catch {}
    }
  }
}

function renderPlanReviewSkills(skillIds) {
  const skills = document.createElement('div');
  skills.className = 'plan-review-skills';
  const label = document.createElement('div');
  label.className = 'plan-review-skills-label';
  label.textContent = typeof t === 'function' ? t('sp.plan.skills') : 'Skills to activate';
  skills.appendChild(label);
  const values = document.createElement('div');
  values.className = 'plan-review-skill-list';
  for (const skillId of skillIds) {
    const value = document.createElement('code');
    value.className = 'plan-review-skill';
    value.textContent = skillId;
    values.appendChild(value);
  }
  skills.appendChild(values);
  return skills;
}

function renderPlanReviewView(plan, fallbackMarkdown = '') {
  const view = document.createElement('div');
  view.className = 'plan-review-view';
  const draft = planReviewDisplayFields(plan, fallbackMarkdown);
  const skillIds = Array.isArray(plan?.skill_ids)
    ? plan.skill_ids.map((id) => String(id || '').trim()).filter(Boolean)
    : [];

  const summaryInput = document.createElement('textarea');
  summaryInput.className = 'plan-review-summary-input plan-review-summary';
  summaryInput.rows = 1;
  summaryInput.value = draft.summary;
  summaryInput.placeholder = typeof t === 'function' ? t('sp.plan.summary_placeholder') : 'Plan summary';
  summaryInput.setAttribute('aria-label', typeof t === 'function' ? t('sp.plan.summary_placeholder') : 'Plan summary');
  view.appendChild(summaryInput);

  const list = document.createElement('div');
  list.className = 'plan-review-steps';
  list.setAttribute('role', 'list');
  view.appendChild(list);

  const reorderHint = document.createElement('div');
  reorderHint.className = 'plan-review-reorder-hint';
  const reorderIcon = document.createElement('span');
  reorderIcon.className = 'plan-review-reorder-icon';
  reorderIcon.setAttribute('aria-hidden', 'true');
  reorderIcon.textContent = '↕';
  const reorderText = document.createElement('span');
  reorderText.textContent = typeof t === 'function'
    ? t('sp.plan.reorder_hint')
    : 'Drag step numbers to reorder';
  reorderHint.append(reorderIcon, reorderText);
  view.appendChild(reorderHint);

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'plan-review-add-step';
  addBtn.textContent = typeof t === 'function' ? t('sp.plan.add_step') : 'Add step';
  view.appendChild(addBtn);

  const emptyNote = document.createElement('div');
  emptyNote.className = 'plan-review-empty-steps';
  emptyNote.hidden = true;
  emptyNote.textContent = typeof t === 'function'
    ? t('sp.plan.empty_steps')
    : 'Add at least one step before approving.';
  view.appendChild(emptyNote);

  if (skillIds.length) {
    view.appendChild(renderPlanReviewSkills(skillIds));
  }
  // Risks render after skills placeholder so renderPlanReviewRisks can insert
  // above skills once the view is mounted with the full draft.
  renderPlanReviewRisks(view, draft.risks);

  // Steps are filled after the view is attached to the card so remove handlers
  // can reach the card root via apply/create helpers called from bind.
  view._initialPlanDraft = draft;
  return view;
}

function mountPlanReviewEditor(card, view) {
  if (!card || !view) return;
  if (view.dataset.mounted === 'true') {
    // Rebind path: only re-wire controls if the restored markup already has them.
    bindPlanReviewEditorControls(card, view);
    return;
  }
  view.dataset.mounted = 'true';
  const draft = view._initialPlanDraft || getPlanReviewDraftFromDom(card);
  delete view._initialPlanDraft;
  card.dataset.planRisks = JSON.stringify(Array.isArray(draft.risks) ? draft.risks : []);
  applyPlanDraftToEditor(card, draft, { preserveFocus: false });
  bindPlanReviewEditorControls(card, view);
}

function bindPlanReviewEditorControls(card, view) {
  view.querySelectorAll('.plan-review-step').forEach((item) => bindPlanReviewStepRow(card, item));

  const summaryInput = view.querySelector('.plan-review-summary-input');
  if (summaryInput && !summaryInput.dataset.bound) {
    summaryInput.dataset.bound = 'true';
    summaryInput.addEventListener('beforeinput', () => capturePlanReviewScrollSnapshot(summaryInput));
    summaryInput.addEventListener('input', () => {
      autosizePlanReviewField(summaryInput);
      syncPlanReviewDraft(card);
    });
    autosizePlanReviewField(summaryInput);
  }

  const addBtn = view.querySelector('.plan-review-add-step');
  if (addBtn && !addBtn.dataset.bound) {
    addBtn.dataset.bound = 'true';
    addBtn.addEventListener('click', () => {
      const list = view.querySelector('.plan-review-steps');
      if (!list) return;
      const index = list.querySelectorAll('.plan-review-step').length;
      const row = createPlanReviewStepRow(card, { id: String(index + 1), action: '' }, index);
      list.appendChild(row);
      renumberPlanReviewSteps(card);
      syncPlanReviewDraft(card);
      const input = row.querySelector('.plan-review-step-input');
      try { input?.focus(); } catch {}
    });
  }

  // Cards are initially mounted while detached, and restored cards can be
  // rebound before layout settles. Measure on the next frame in both cases.
  schedulePlanReviewFieldsAutosize(card);
}

function setPlanReviewRawEditing(card, enabled, { focus = false } = {}) {
  const textarea = card?.querySelector?.('.plan-review-edit');
  const changeBtn = card?.querySelector?.('.plan-review-change');
  if (!textarea) return;
  if (enabled) {
    // Prefer original display text when clean (especially verbose). Only push
    // structured serialization when the user already dirtied the draft.
    const original = planReviewOriginalMarkdown(card);
    if (card.dataset.planDirty === 'true') {
      const draft = getPlanReviewDraftFromDom(card);
      const serialized = serializePlanDraftToMarkdown(draft);
      textarea.value = card.dataset.editedText || serialized || original;
    } else {
      textarea.value = original;
    }
    card.dataset.editing = 'true';
    if (changeBtn) {
      changeBtn.textContent = typeof t === 'function' ? t('sp.plan.done_editing_text') : 'Done';
    }
    if (focus) {
      try {
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      } catch {}
    }
  } else {
    // Collapse raw mode. If the buffer still matches the original display
    // text, skip re-parse so verbose metadata is never ingested as risks.
    const original = planReviewOriginalMarkdown(card);
    const current = String(textarea.value || '').trim();
    if (current && current !== original) {
      syncPlanReviewDraft(card, { fromRaw: true });
    } else {
      // Restore clean structured state from the compact baseline.
      const compact = String(card.dataset.originalCompactMarkdown || original).trim();
      if (compact) {
        applyPlanDraftToEditor(card, parsePlanMarkdownToDraft(compact), { preserveFocus: false });
      }
      card.dataset.planDirty = 'false';
      delete card.dataset.editedText;
      delete card.dataset.planEditSource;
      textarea.value = original;
    }
    card.dataset.editing = 'false';
    if (changeBtn) {
      changeBtn.textContent = typeof t === 'function' ? t('sp.plan.edit_as_text') : 'Edit as text';
    }
  }
  // The raw buffer is authoritative while visible. Disable the parallel
  // structured controls so they cannot collect edits that raw approval/Done
  // would discard. Re-enable them as soon as raw mode collapses.
  setPlanReviewStructuredControlsDisabled(card, enabled);
  schedulePersist();
}

function revealPlanReviewEditor(card, focus = false) {
  setPlanReviewRawEditing(card, true, { focus });
}

function resolvePlanReviewApprovalText(card) {
  const original = planReviewOriginalMarkdown(card);
  const rawTextarea = card.querySelector('.plan-review-edit');
  const rawMode = card.dataset.editing === 'true';
  const displayMode = String(card.dataset.planMarkdownMode || 'compact');

  if (rawMode) {
    const current = String(rawTextarea?.value || '').trim();
    if (!current || current === original) {
      // Unchanged raw buffer — pin original plan object (skills intact).
      return { editedText: '', markdownMode: displayMode };
    }
    // Compact-shaped buffers (or structured serialization after step edits)
    // must approve as compact so the agent re-appends execution metadata and
    // does not fail-close skill_ids via verbosePlanEdited.
    // Verbose-looking buffers keep verbose mode so the agent parses metadata
    // from the approved text.
    const markdownMode = looksLikeVerbosePlanMarkdown(current) ? 'verbose' : 'compact';
    return { editedText: current, markdownMode };
  }

  // "Done" collapses raw mode after syncing its parsed fields into the
  // structured editor. Keep the exact dirty buffer as the approval source so
  // edits to verbose-only metadata (skills, scheduling, submission, etc.) are
  // not replaced by the lossy structured serialization. A later structured
  // edit overwrites dataset.editedText with compact markdown via syncPlanReviewDraft.
  const savedEdit = resolveSavedPlanReviewEdit(card);
  if (savedEdit) return savedEdit;
  const draft = getPlanReviewDraftFromDom(card);
  if (!draft.steps.length) {
    return { editedText: '', markdownMode: displayMode, emptySteps: true };
  }
  const serialized = serializePlanDraftToMarkdown(draft);
  // Structured edits always approve as compact so the agent re-appends
  // execution metadata and keeps skill activation from the planner object.
  // Tradeoff: removing skill-related steps in the structured UI does not
  // clear planner skill_ids; only verbose raw edits fail-close that path.
  if (serialized && serialized !== String(card.dataset.originalCompactMarkdown || '').trim()) {
    return { editedText: serialized, markdownMode: 'compact' };
  }
  // Verbose display with no structured changes: leave empty so the agent pins
  // the original plan object (skills/metadata intact).
  return { editedText: '', markdownMode: displayMode };
}

function planReviewViewNeedsHydration(view, savedText = '') {
  const stepInputs = [...(view?.querySelectorAll?.('.plan-review-step-input') || [])];
  const hasLiveBindings = view?.querySelector?.('.plan-review-summary-input')?.dataset?.bound === 'true';
  if (hasLiveBindings) return false;
  return stepInputs.length === 0
    || !stepInputs.some((el) => String(el.value || '').trim())
    || String(savedText || '') !== '';
}

// The plan runs on its own when the review times out. A clock ring at the end of the action row
// empties over that time; it is rebuilt on a restored card and removed once the review is settled.
function stopPlanReviewTimeoutRing(card) {
  if (!card) return;
  if (card._planReviewRingTimer) {
    try { clearInterval(card._planReviewRingTimer); } catch {}
    card._planReviewRingTimer = null;
  }
  card.querySelectorAll('.plan-review-actions .timeout-ring').forEach((ring) => ring.remove());
}

function startPlanReviewTimeoutRing(card) {
  stopPlanReviewTimeoutRing(card);
  const deadlineTs = Number(card?.dataset?.deadlineTs);
  const actions = card?.querySelector?.('.plan-review-actions');
  if (!actions || !Number.isFinite(deadlineTs) || deadlineTs <= 0) return;
  const totalMs = Math.max((Number(card.dataset.timeoutSec) || 0) * 1000, deadlineTs - Date.now());
  if (deadlineTs - Date.now() <= 0 || totalMs <= 0) return;
  // The ring is the plan card's only countdown, so it is a named timer.
  const ring = createTimeoutRing({ label: time => t('sp.plan.auto_run_in', { time }) });
  actions.appendChild(ring);
  const tick = () => {
    const remainingMs = deadlineTs - Date.now();
    if (!card.isConnected || card.classList.contains('plan-reviewed') || remainingMs <= 0) {
      stopPlanReviewTimeoutRing(card);
      return;
    }
    updateTimeoutRing(ring, remainingMs, totalMs);
  };
  // The card is not in the document yet when it is first built, so only the interval checks that.
  updateTimeoutRing(ring, deadlineTs - Date.now(), totalMs);
  card._planReviewRingTimer = setInterval(tick, 250);
}

function bindPlanReviewCard(card) {
  if (!card || card.classList.contains('plan-reviewed')) return;
  const planId = String(card.dataset.planId || '');
  if (!planId) return;
  startPlanReviewTimeoutRing(card);
  const rawTabId = card.dataset.tabId;
  const tabId = rawTabId != null && rawTabId !== '' ? Number(rawTabId) : currentTabId;
  if (tabId == null || Number.isNaN(tabId)) return;

  const view = card.querySelector('.plan-review-view');
  if (view) {
    // Restored cards lose live textarea values (only defaultValue survives
    // innerHTML). Prefer dataset.editedText, else rebuild from the original
    // compact plan so empty restored inputs do not wipe the draft.
    const saved = card.dataset.editedText;
    const needsHydrate = planReviewViewNeedsHydration(view, saved);
    if (needsHydrate) {
      const sourceText = (saved != null && saved !== '')
        ? saved
        : String(card.dataset.originalCompactMarkdown || planReviewOriginalMarkdown(card) || '').trim();
      if (sourceText) {
        applyPlanDraftToEditor(card, parsePlanMarkdownToDraft(sourceText), { preserveFocus: false });
      } else if (view._initialPlanDraft) {
        applyPlanDraftToEditor(card, view._initialPlanDraft, { preserveFocus: false });
        delete view._initialPlanDraft;
      }
      if (saved != null && saved !== '') card.dataset.planDirty = 'true';
      view.dataset.mounted = 'true';
    } else if (view.dataset.mounted !== 'true') {
      mountPlanReviewEditor(card, view);
    }
    bindPlanReviewEditorControls(card, view);
  }

  const textarea = card.querySelector('.plan-review-edit');
  const changeBtn = card.querySelector('.plan-review-change');

  // A <textarea>'s live `.value` is NOT captured when the conversation is
  // persisted via innerHTML (only its defaultValue / child text is), so edits
  // made before a tab switch would be lost on restore — and silently pinned
  // un-edited on approval. Mirror live edits into a data attribute on the card
  // (which DOES survive the persist→restore round-trip) and rehydrate the
  // textarea from it on rebind. (#3)
  if (textarea) {
    const saved = card.dataset.editedText;
    if (saved != null && saved !== '' && card.dataset.editing === 'true') {
      textarea.value = saved;
    }
    if (!textarea.dataset.bound) {
      textarea.dataset.bound = 'true';
      textarea.addEventListener('input', () => {
        card.dataset.editedText = textarea.value;
        card.dataset.planDirty = 'true';
        card.dataset.planEditSource = 'raw';
        // The persist observer only watches childList/characterData, not
        // attributes, so the data attribute above won't trigger a save on its
        // own — schedule one so the edit reaches storage before a panel reload.
        schedulePersist();
      });
    }
  }

  if (card.dataset.editing === 'true') {
    setPlanReviewRawEditing(card, true, { focus: false });
  } else if (changeBtn) {
    changeBtn.textContent = typeof t === 'function' ? t('sp.plan.edit_as_text') : 'Edit as text';
  }

  if (changeBtn && !changeBtn.dataset.bound) {
    changeBtn.dataset.bound = 'true';
    changeBtn.addEventListener('click', () => {
      const enableRaw = card.dataset.editing !== 'true';
      setPlanReviewRawEditing(card, enableRaw, { focus: enableRaw });
    });
  }

  const approveBtn = card.querySelector('.plan-review-approve');
  if (approveBtn && !approveBtn.dataset.bound) {
    approveBtn.dataset.bound = 'true';
    approveBtn.addEventListener('click', () => {
      const resolution = resolvePlanReviewApprovalText(card);
      if (resolution.emptySteps) {
        const emptyNote = card.querySelector('.plan-review-empty-steps');
        if (emptyNote) emptyNote.hidden = false;
        return;
      }
      // Persist the markdown mode used for this approval (structured edits force
      // compact so planner execution metadata is re-appended server-side).
      card.dataset.planMarkdownMode = resolution.markdownMode;
      submitPlanReview(card, tabId, planId, 'approve', resolution.editedText);
    });
  }

  const cancelBtn = card.querySelector('.plan-review-cancel');
  if (cancelBtn && !cancelBtn.dataset.bound) {
    cancelBtn.dataset.bound = 'true';
    cancelBtn.addEventListener('click', () => {
      submitPlanReview(card, tabId, planId, 'reject', '');
    });
  }
}

function reattachPlanReviewActiveRun(card) {
  const assistantEl = card?.closest?.('.message.assistant');
  if (!assistantEl) return null;
  const tabId = Number(card?.dataset?.tabId || currentTabId);
  clearActiveChatPayloadForTab(tabId);
  currentAssistantEl = assistantEl;
  setTabProcessing(tabId, true);
  setTabAbortRequested(tabId, false);
  sendBtn.disabled = true;
  hideRecommendedActions();
  startThinkingActivity();
  return assistantEl;
}

function clearPlanReviewActiveRun(assistantEl, tabId = currentTabId) {
  if (currentAssistantEl === assistantEl) currentAssistantEl = null;
  setTabProcessing(tabId, false);
  setTabAbortRequested(tabId, false);
  if (sameTabId(currentTabId, tabId)) {
    sendBtn.disabled = false;
    hideActivity();
  }
  drainQueuedPromptsAfterRunSettles(tabId);
  refreshRecommendedActions();
}

function planReviewConfidenceText(plan) {
  const confidence = Number(plan?.confidence);
  if (!Number.isFinite(confidence)) return '';
  return `${Math.round(Math.max(0, Math.min(1, confidence)) * 100)}%`;
}

function rebindPlanReviewCards() {
  document.querySelectorAll('.plan-review-card').forEach(card => {
    bindPlanReviewCard(card);
  });
}

function rebindScheduleComposers() {
  document.querySelectorAll('form.schedule-composer').forEach(form => {
    bindScheduleComposer(form);
  });
}

function resumeAfterSubscription(btn) {
  if (isProcessing) {
    showComposerToast(t('sp.retry.busy'), { duration: 4000 });
    return;
  }
  const mode = ['ask', 'act', 'dev'].includes(btn?.dataset?.resumeMode)
    ? btn.dataset.resumeMode
    : agentMode;
  if (rejectSelectionScopedMode(mode)) return;
  setMode(mode);
  void continueAgent({
    mode,
    autoRouted: btn?.closest?.('.message.assistant')?.dataset?.autoRouted === 'true',
    foreground: btn?.dataset?.resumeForeground === 'true',
  });
}

const quotaController = createQuotaController({
  t, locale: getLocale,
  async request(path, body) {
    const result = await sendToBackground('get_providers');
    const device = result?.providers?.webbrain_cloud?.deviceGuid;
    if (!device) throw new Error(t('quota.unavailable'));
    const response = await fetch('https://api.webbrain.one' + path, {
      method: body ? 'POST' : 'GET', credentials: 'omit', cache: 'no-store',
      headers: { 'X-WebBrain-Device-Id': device, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message || t('quota.unavailable'));
    return data;
  },
  openUrl: openSubscribeUrl,
  providers: async () => Array.from(providerSelect.options).filter(option => option.value && option.value !== MORE_PROVIDERS_OPTION_VALUE)
    .map(option => ({ id: option.value, label: option.textContent })),
  async switchProvider(id) {
    if (isProcessing) throw new Error(t('sp.retry.busy'));
    await setActiveChatProvider(id);
    selectedProviderId = id; providerSelect.value = id; syncProviderPickerButton();
    const result = await testConnection({ providerId: id });
    if (!result?.ok) throw new Error(result?.error || t('sp.status.failed'));
  },
  openSettings: openProvidersSettingsPage,
  continueTask(btn, context) {
    if (context.retry) {
      const assistant = btn.closest('.message');
      const payload = retryPayloadForRunAssistant(assistant) || activeRetryPayloadForRequest(currentTabId, assistant?.dataset.runRequestId);
      if (!payload) { showComposerToast(t('sp.retry.attachments_unavailable')); return; }
      const proxy = document.createElement('button');
      if (configureRetryButton(proxy, payload)) proxy.click();
    } else resumeAfterSubscription(btn);
  },
  persist: schedulePersist,
});
window.addEventListener('focus', () => { void quotaController.refreshAll(); });
document.addEventListener('wb-locale-changed', () => quotaController.restore(messagesEl, true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) void quotaController.refreshAll(); });

function renderReturnedQuota(assistant, response, options = {}) {
  const text = assistant?.querySelector('.message-text');
  const quota = response?.quota || [...(response?.updates || [])].reverse().find(update => update?.data?.quota)?.data.quota;
  if (!text || !quota) return false;
  return renderSubscribeError(text, response.content || '', assistant.dataset.runMode, quota,
    {
      ...(Object.hasOwn(response, 'submittedTurnDurable') ? { submittedTurnDurable: response.submittedTurnDurable } : {}),
      restored: options.restored === true,
    });
}

function rebindSubscribeButtons() {
  quotaController.restore(messagesEl);
  document.querySelectorAll('.subscribe-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => openSubscribeUrl(btn.dataset.subscribeUrl));
  });
  document.querySelectorAll('.subscribe-resume-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => resumeAfterSubscription(btn));
  });
}

function rebindCostAllowanceButtons() {
  document.querySelectorAll('.cost-allowance-bump-btn').forEach(bindCostAllowanceButton);
  document.querySelectorAll('.cost-allowance-retry-btn').forEach(bindErrorRetryButton);
  document.querySelectorAll('.cost-allowance-continue-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => resumeAfterSubscription(btn));
  });
}

function retryPayloadFromButton(btn) {
  const text = String(btn?.dataset?.retryText || '').trim();
  if (!text) return null;
  const displayText = String(btn?.dataset?.retryDisplayText || text).trim() || text;
  const mode = ['ask', 'act', 'dev'].includes(btn.dataset.retryMode)
      || (btn.dataset.retryMode === 'auto' && autoModeSelection)
    ? btn.dataset.retryMode
    : agentMode;
  const retryId = btn.dataset.retryId || '';
  const attachments = retryAttachmentPayloads.get(retryId) || [];
  const attachmentCount = Number(btn.dataset.retryAttachmentCount || 0) || 0;
  const sourceGrounding = normalizeSelectionSourceGrounding(btn.dataset.retrySourceGrounding) || null;
  const selectionAction = sourceGrounding
    ? normalizeSelectionAction(btn.dataset.retrySelectionAction)
    : '';
  return {
    text,
    displayText,
    mode,
    apiMutationsAllowed: btn.dataset.retryApiMutationsAllowed === 'true',
    foreground: btn.dataset.retryForeground === 'true',
    ...(sourceGrounding ? { sourceGrounding } : {}),
    ...(selectionAction ? { selectionAction } : {}),
    attachments,
    missingAttachments: attachmentCount > 0 && attachments.length === 0,
  };
}

function bindErrorRetryButton(btn) {
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = 'true';
  btn.addEventListener('click', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isProcessing) {
      showComposerToast(t('sp.retry.busy'), { duration: 4000 });
      return;
    }
    const payload = retryPayloadFromButton(btn);
    if (!payload) return;
    if (rejectSelectionScopedMode(payload.mode, currentTabId, payload.sourceGrounding)) return;
    if (payload.missingAttachments) {
      showComposerToast(t('sp.retry.attachments_unavailable'), { duration: 5000 });
    }
    setMode(payload.mode);
    if (payload.apiMutationsAllowed) {
      grantApiMutationsForTab(currentTabId);
    }
    inputEl.value = payload.displayText;
    autoResizeInput();
    hideSlashCommandAutocomplete();
    const accepted = await sendMessage({
      ...(payload.displayText !== payload.text ? {
        __agentPrompt: payload.text,
        __agentDisplayText: payload.displayText,
        __agentTabId: currentTabId,
      } : {}),
      __retry: {
        mode: payload.mode,
        apiMutationsAllowed: payload.apiMutationsAllowed,
        foreground: payload.foreground,
        ...(payload.sourceGrounding ? { sourceGrounding: payload.sourceGrounding } : {}),
        ...(payload.selectionAction ? { selectionAction: payload.selectionAction } : {}),
        attachments: payload.attachments,
      },
    });
    if (accepted) {
      releaseRetryAttachmentPayload(btn.dataset.retryId);
      btn.disabled = true;
    }
  });
}

function rebindRetryButtons() {
  document.querySelectorAll('.error-retry-btn').forEach((btn) => {
    // Migrate pre-text-style icon-only buttons restored from chat history.
    if (!btn.textContent?.trim()) {
      btn.replaceChildren();
      btn.textContent = t('sp.retry');
      if (!btn.getAttribute('aria-label')) btn.setAttribute('aria-label', t('sp.retry'));
      if (!btn.title) btn.title = t('sp.retry');
    }
  });
  document.querySelectorAll('.error-retry-btn, .planner-request-failure-retry-btn, .ask-act-handoff-btn').forEach(bindErrorRetryButton);
}

function rebindPlanReviewRetryButtons() {
  document.querySelectorAll('.plan-review-retry').forEach(bindErrorRetryButton);
}

function createActiveChatPayloadState(retryPayload, requestId = '') {
  return {
    retryPayload,
    requestId: String(requestId || ''),
    renderedErrorMessages: new Set(),
  };
}

function activeRetryPayloadForRequest(tabId, requestId = '') {
  const state = activeChatPayloadsByTab.get(tabId);
  if (!state) return null;
  const cleanRequestId = String(requestId || '');
  if (cleanRequestId && state.requestId !== cleanRequestId) return null;
  return state.retryPayload || null;
}

function retryPayloadForRunAssistant(assistantEl) {
  const userEl = userMessageForRunAssistant(assistantEl);
  const displayText = String(userEl ? getComposerHistoryTextFromMessage(userEl) : '').trim();
  if (!displayText) return null;
  const storedRetryPayload = retryPayloadByAssistant.get(assistantEl);
  const internalPrompt = String(assistantEl?.dataset.retryAgentPrompt || '').trim();
  const text = internalPrompt || displayText;
  const sourceGrounding = normalizeSelectionSourceGrounding(assistantEl?.dataset.retrySourceGrounding) || null;
  const selectionAction = sourceGrounding
    ? normalizeSelectionAction(assistantEl?.dataset.retrySelectionAction)
    : '';
  const attachments = Array.isArray(storedRetryPayload?.attachments)
    ? storedRetryPayload.attachments.slice()
    : [];
  return {
    text,
    displayText,
    mode: ['ask', 'act', 'dev'].includes(assistantEl?.dataset.runMode)
        || (assistantEl?.dataset.runMode === 'auto' && autoModeSelection)
      ? assistantEl.dataset.runMode
      : agentMode,
    apiMutationsAllowed: assistantEl?.dataset.retryApiMutationsAllowed === 'true',
    foreground: assistantEl?.dataset.retryForeground === 'true',
    ...(sourceGrounding ? { sourceGrounding } : {}),
    ...(selectionAction ? { selectionAction } : {}),
    attachments,
    attachmentCount: Math.max(
      Number(assistantEl?.dataset.retryAttachmentCount || 0) || 0,
      attachments.length,
    ),
  };
}

function userMessageForRunAssistant(assistantEl) {
  let userEl = assistantEl?.previousElementSibling || null;
  while (userEl && !userEl.matches('.message.user')) userEl = userEl.previousElementSibling;
  return userEl;
}

function plannerRequestFailureUpdate(updates = []) {
  if (!Array.isArray(updates)) return null;
  return updates.find(update => (
    update?.type === 'warning'
    && update?.data?.code === 'planner_request_failed'
  )) || null;
}

function bindPlannerProviderSettingsButton(btn) {
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = 'true';
  btn.addEventListener('click', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    btn.disabled = true;
    try {
      await openProvidersSettingsPage();
    } finally {
      btn.disabled = false;
    }
  });
}

function rebindPlannerRequestFailureControls() {
  document.querySelectorAll('.planner-request-failure-provider-btn')
    .forEach(bindPlannerProviderSettingsButton);
  document.querySelectorAll('.planner-request-failure-giveup-btn')
    .forEach(bindPlannerGiveUpButton);
}

function bindPlannerGiveUpButton(button) {
  if (!button || button.dataset.bound) return;
  button.dataset.bound = 'true';
  button.addEventListener('click', () => {
    const actions = button.closest('.planner-request-failure-actions');
    if (!actions || actions.dataset.recoveryChosen === 'true') return;
    actions.dataset.recoveryChosen = 'true';
    actions.querySelectorAll('button').forEach(item => { item.disabled = true; });
    const status = document.createElement('div');
    status.className = 'failure-recovery-status';
    status.setAttribute('role', 'status');
    status.textContent = 'Stopped. No actions were started.';
    actions.after(status);
    schedulePersist();
  });
}

function renderPlannerRequestFailure(assistantEl, data, retryPayload = null) {
  if (!assistantEl || data?.code !== 'planner_request_failed') return false;
  const textEl = assistantEl.querySelector('.message-text');
  if (!textEl) return false;
  if (textEl.querySelector('.planner-request-failure-actions')) return true;

  clearAssistantTextStreamState(assistantEl);
  assistantEl.classList.add('planner-request-failure');
  textEl.classList.add('planner-request-failure-content');
  textEl.replaceChildren();
  // Set the role on the empty container first: screen readers announce
  // content inserted into an existing live region, not a region that arrives
  // already populated. A restored card stays silent, which is what we want.
  textEl.setAttribute('role', 'alert');

  const message = document.createElement('div');
  message.className = 'planner-request-failure-message';
  message.textContent = data.message || 'Planner request failed before a valid response was available.';
  // Name the provider that failed — with several configured, "open Providers"
  // is only actionable if the user knows which one to look at. The label is a
  // proper noun, so it needs no translation.
  if (data.provider) {
    const providerName = document.createElement('div');
    providerName.className = 'planner-request-failure-provider';
    providerName.textContent = data.provider;
    message.appendChild(providerName);
  }

  const actions = document.createElement('div');
  actions.className = 'planner-request-failure-actions';

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'planner-request-failure-action planner-request-failure-retry-btn';
  retryBtn.textContent = t('sp.retry');
  retryBtn.title = t('sp.retry');
  retryBtn.setAttribute('aria-label', t('sp.retry'));
  const retryReady = configureRetryButton(retryBtn, retryPayload);

  const providerBtn = document.createElement('button');
  providerBtn.type = 'button';
  providerBtn.className = 'planner-request-failure-action planner-request-failure-provider-btn';
  providerBtn.textContent = t('st.tab.providers');
  providerBtn.title = `${t('sp.btn.settings')}: ${t('st.tab.providers')}`;
  providerBtn.setAttribute('aria-label', providerBtn.title);
  bindPlannerProviderSettingsButton(providerBtn);

  const orderedActions = data.failureKind === 'auth'
    ? [providerBtn, retryReady ? retryBtn : null]
    : [retryReady ? retryBtn : null, providerBtn];
  const visibleActions = orderedActions.filter(Boolean);
  visibleActions[0]?.classList.add('primary');
  visibleActions.forEach(btn => actions.appendChild(btn));
  const giveUpButton = document.createElement('button');
  giveUpButton.type = 'button';
  giveUpButton.className = 'planner-request-failure-action planner-request-failure-giveup-btn';
  giveUpButton.textContent = 'Give up';
  bindPlannerGiveUpButton(giveUpButton);
  actions.appendChild(giveUpButton);

  textEl.append(message, actions);
  addMessageCopyButton(assistantEl);
  scrollToBottom();
  return true;
}

function clearActiveChatPayloadForTab(tabId) {
  if (tabId != null) activeChatPayloadsByTab.delete(tabId);
}

function takeActiveRetryPayloadForError(tabId, requestId, message) {
  const state = activeChatPayloadsByTab.get(tabId);
  const scopedRequestId = String(requestId || state?.requestId || '');
  const stateMatchesRequest = !!state && (!scopedRequestId || state.requestId === scopedRequestId);
  const renderedErrors = Array.from(messagesEl.querySelectorAll('.message.error')).map(el => ({
    tabId: el.dataset.tabId,
    requestId: el.dataset.runRequestId,
    key: el.dataset.errorMessageKey,
  }));
  const claim = claimRunError({
    seenErrors: stateMatchesRequest ? state.renderedErrorMessages : null,
    renderedErrors,
    tabId,
    requestId: scopedRequestId,
    message,
  });
  return { ...claim, retryPayload: stateMatchesRequest ? state.retryPayload : null };
}

function scheduleActiveChatPayloadCleanup(tabId, state) {
  setTimeout(() => {
    if (activeChatPayloadsByTab.get(tabId) === state) {
      activeChatPayloadsByTab.delete(tabId);
    }
  }, 30000);
}

function renderAgentErrorUpdate(data, tabId = currentTabId, requestId = '', options = {}) {
  const recoveryOwner = requestId && messagesEl.querySelector(`.message.assistant[data-run-request-id="${CSS.escape(String(requestId))}"]`);
  const responseOwner = recoveryOwner || currentAssistantEl;
  if (responseOwner?.dataset.responseRetrying === 'true') finishResponseRetry(responseOwner);
  if (recoveryOwner?.querySelector('.failure-recovery-card')) return;
  const message = formatErrorMessage(data?.message ?? data?.error ?? data);
  // Allowance routing depends on terminal durable-turn proof. Live error
  // updates arrive before that proof, so the run_complete/direct response
  // path owns the single actionable card.
  if (parseCostAllowanceError(message)) return;
  const active = takeActiveRetryPayloadForError(tabId, requestId, message);
  if (active.duplicate) return;
  const msgEl = addMessage('error', t('sp.error_prefix', { msg: message }), {
    retryPayload: isTabAbortRequested(tabId) ? null : active.retryPayload,
    subscribeResumeMode: active.retryPayload?.mode,
    quota: data?.quota,
    quotaRestored: options.restored === true,
    costAllowanceResume: {
      submittedTurnDurable: options.submittedTurnDurable,
      retryPayload: active.retryPayload,
    },
  });
  if (active.requestId) {
    msgEl.dataset.tabId = active.tabId;
    msgEl.dataset.runRequestId = active.requestId;
    msgEl.dataset.errorMessageKey = active.key;
  }
}

function syncFailureRecoveryButtons() {
  for (const card of messagesEl?.querySelectorAll?.('.failure-recovery-card') || []) {
    const disabled = card.dataset.recoveryCurrent !== 'true'
      || card.dataset.recoveryChosen === 'true'
      || card.dataset.recoveryBusy === 'true'
      || processingTabs.has(Number(card.dataset.tabId))
      || isConversationClearInProgress(Number(card.dataset.tabId));
    card.querySelectorAll('.failure-recovery-action').forEach(button => { button.disabled = disabled; });
  }
}

function bindFailureRecoveryCard(card) {
  for (const button of card.querySelectorAll('.failure-recovery-action')) {
    if (button.dataset.bound) continue;
    button.dataset.bound = 'true';
    button.addEventListener('click', async () => {
      if (button.disabled || card.dataset.recoveryBusy === 'true') return;
      const tabId = Number(card.dataset.tabId);
      if (!sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId) || isProcessing) return;
      const choice = button.dataset.recoveryChoice;
      const recoveryId = String(card.dataset.recoveryId || '');
      if (!recoveryId || !['retry', 'give_up'].includes(choice)) return;
      card.dataset.recoveryBusy = 'true';
      card.setAttribute('aria-busy', 'true');
      const status = card.querySelector('.failure-recovery-status');
      status.textContent = choice === 'retry' ? 'Retrying…' : 'Stopping…';
      syncFailureRecoveryButtons();
      try {
        if (choice === 'retry') {
          const accepted = await continueAgent({
            failureRecoveryId: recoveryId,
            mode: card.dataset.runMode,
            ...(card.dataset.autoRouted === 'true' ? { autoRouted: true } : {}),
            foreground: card.dataset.foreground === 'true',
            onFailureRecoveryAccepted: () => {
              card.dataset.recoveryChosen = 'true';
              card.removeAttribute('aria-busy');
              status.textContent = 'Retry requested.';
              schedulePersist();
            },
          });
          if (!accepted) throw new Error('Retry could not start. Try again when the current task has stopped.');
        } else {
          const result = await sendToBackground('failure_recovery_response', { tabId, recoveryId, choice });
          if (!result?.ok) throw new Error(result?.error || 'This recovery option is no longer available.');
        }
        card.dataset.recoveryChosen = 'true';
        status.textContent = choice === 'retry' ? 'Retry requested.' : 'Stopped. Your prepared work was kept.';
      } catch (error) {
        status.textContent = formatErrorMessage(error);
      } finally {
        delete card.dataset.recoveryBusy;
        card.removeAttribute('aria-busy');
        syncFailureRecoveryButtons();
        schedulePersist();
      }
    });
  }
}

function renderFailureRecoveryCard(assistantEl, data, { tabId = currentTabId, requestId = '' } = {}) {
  if (!assistantEl || !data?.recoveryId) return false;
  const recoveryId = String(data.recoveryId);
  const existing = assistantEl.querySelector(`.failure-recovery-card[data-recovery-id="${CSS.escape(recoveryId)}"]`);
  if (existing) {
    if (existing.dataset.recoveryChosen !== 'true') existing.dataset.recoveryCurrent = 'true';
    syncFailureRecoveryMessages(assistantEl);
    bindFailureRecoveryCard(existing);
    syncFailureRecoveryButtons();
    return true;
  }
  const card = createFailureRecoveryCard(data, { retryLabel: t('sp.retry') });
  if (!card) return false;
  card.dataset.tabId = String(tabId);
  card.dataset.runRequestId = String(requestId);
  card.dataset.runMode = assistantEl.dataset.runMode || agentMode;
  card.dataset.autoRouted = assistantEl.dataset.autoRouted === 'true' ? 'true' : 'false';
  card.dataset.foreground = assistantEl.dataset.retryForeground || 'false';
  card.dataset.recoveryCurrent = 'true';
  assistantEl.querySelector('.message-content')?.appendChild(card);
  syncFailureRecoveryMessages(assistantEl);
  bindFailureRecoveryCard(card);
  syncFailureRecoveryButtons();
  scrollToBottom();
  schedulePersist();
  return true;
}

function reconcileFailureRecoveryCards(tabId, pending, assistantEl = currentAssistantEl, requestId = '') {
  const currentId = String(pending?.recoveryId || '');
  for (const card of messagesEl?.querySelectorAll?.('.failure-recovery-card') || []) {
    if (!sameTabId(card.dataset.tabId, tabId) || card.dataset.recoveryChosen === 'true') continue;
    card.dataset.recoveryCurrent = card.dataset.recoveryId === currentId ? 'true' : 'false';
    if (card.dataset.recoveryCurrent === 'false') {
      // Billing notices contain diagnostics only and have no retry status.
      const status = card.querySelector('.failure-recovery-status');
      if (status) status.textContent = 'This recovery option is no longer available.';
    }
  }
  if (currentId) renderFailureRecoveryCard(assistantEl, pending, { tabId, requestId });
  syncFailureRecoveryButtons();
}

function rebindFailureRecoveryCards() {
  for (const card of document.querySelectorAll('.failure-recovery-card')) {
    // A restored offer is display data until the background validates it.
    card.dataset.recoveryCurrent = 'unknown';
    delete card.dataset.recoveryBusy;
    card.removeAttribute('aria-busy');
    syncFailureRecoveryMessages(card.closest('.message.assistant'));
    bindFailureRecoveryCard(card);
  }
  syncFailureRecoveryButtons();
}

function rebindRestoredMessageControls() {
  // Saved controls carry no authority. applyActiveRunState rebuilds them.
  messagesEl.querySelectorAll('.guard-supervision-actions').forEach(actions => actions.remove());
  enhanceFlashcards(messagesEl);
  void restoreGeneratedMedia(messagesEl, t);
  restoreStagedScreenshotAttachments();
  rebindCopyButtons();
  rebindMessageInfoToggles();
  rebindCompactStepDetailsToggles();
  rebindScreenshotSaveButtons();
  rebindRetryButtons();
  rebindPlanReviewRetryButtons();
  rebindPlannerRequestFailureControls();
  rebindFailureRecoveryCards();
  rebindContinueButtons();
  rebindClarifyCards();
  rebindPlanReviewCards();
  rebindScheduleComposers();
  document.querySelectorAll('.workflow-manager').forEach(bindSavedWorkflowManager);
  document.querySelectorAll('form.workflow-parameter-form').forEach(bindSavedWorkflowParameterForm);
  rebindSubscribeButtons();
  rebindCostAllowanceButtons();
  syncProgressDisplayMode();
}

function getProviderPickerOptions() {
  if (!providerPickerMenu) return [];
  return Array.from(providerPickerMenu.querySelectorAll('.provider-picker-option'));
}

function setProviderPickerOpen(open) {
  if (!providerPickerMenu || !providerPickerBtn) return;
  if (open) setLanguagePickerOpen(false);
  providerPickerMenu.classList.toggle('hidden', !open);
  providerPickerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) {
    void showCompassPickerQuota(webbrainCloudDeviceGuid, { maxAgeMs: 0 });
    const selected = getProviderPickerOptions().find((btn) => btn.getAttribute('aria-selected') === 'true')
      || getProviderPickerOptions()[0];
    setPickerMenuHighlight(providerPickerMenu, selected, { instant: true });
    // Focus the selected (or first) option so keyboard users can arrow immediately.
    queueMicrotask(() => selected?.focus());
  } else {
    setPickerMenuHighlight(providerPickerMenu, null);
  }
}

function moveProviderPickerFocus(delta) {
  const options = getProviderPickerOptions();
  if (!options.length) return;
  const active = document.activeElement;
  let idx = options.indexOf(active);
  if (idx < 0) idx = options.findIndex((btn) => btn.getAttribute('aria-selected') === 'true');
  if (idx < 0) idx = 0;
  const next = options[Math.max(0, Math.min(options.length - 1, idx + delta))];
  next?.focus();
}

function activateFocusedProviderPickerOption() {
  const active = document.activeElement;
  if (active?.classList?.contains('provider-picker-option')) {
    active.click();
  }
}

function ensurePickerMenuHighlight(menu) {
  if (!menu) return null;
  let highlight = menu.querySelector(':scope > .picker-menu-highlight');
  if (highlight) return highlight;
  highlight = document.createElement('div');
  highlight.className = 'picker-menu-highlight';
  highlight.setAttribute('aria-hidden', 'true');
  menu.prepend(highlight);
  return highlight;
}

function selectedPickerMenuOption(menu) {
  return menu?.querySelector('.provider-picker-option[aria-selected="true"]') || null;
}

function setPickerMenuHighlight(menu, option, { instant = false } = {}) {
  const highlight = ensurePickerMenuHighlight(menu);
  if (!highlight) return;
  if (!option || !menu.contains(option)) {
    highlight.classList.remove('visible');
    delete highlight.dataset.targetValue;
    return;
  }
  const targetValue = option.dataset.value || '';
  if (highlight.dataset.targetValue === targetValue && highlight.classList.contains('visible')) return;
  highlight.dataset.targetValue = targetValue;
  if (instant) highlight.classList.add('instant');
  highlight.style.left = `${option.offsetLeft}px`;
  highlight.style.width = `${option.offsetWidth}px`;
  highlight.style.height = `${option.offsetHeight}px`;
  highlight.style.transform = `translate3d(0, ${option.offsetTop}px, 0)`;
  highlight.classList.add('visible');
  if (instant) requestAnimationFrame(() => highlight.classList.remove('instant'));
}

function bindPickerMenuHighlight(menu) {
  if (!menu || menu.dataset.highlightBound === 'true') return;
  menu.dataset.highlightBound = 'true';
  menu.addEventListener('pointerover', (event) => {
    const option = event.target.closest?.('.provider-picker-option');
    setPickerMenuHighlight(menu, option && menu.contains(option) ? option : null);
  });
  menu.addEventListener('pointerleave', () => {
    setPickerMenuHighlight(menu, selectedPickerMenuOption(menu));
  });
  menu.addEventListener('focusin', (event) => {
    const option = event.target.closest?.('.provider-picker-option');
    if (option && menu.contains(option)) setPickerMenuHighlight(menu, option);
  });
  menu.addEventListener('focusout', () => {
    queueMicrotask(() => {
      if (!menu.contains(document.activeElement)) {
        setPickerMenuHighlight(menu, selectedPickerMenuOption(menu));
      }
    });
  });
}

bindPickerMenuHighlight(providerPickerMenu);
bindPickerMenuHighlight(languagePickerMenu);

function syncProviderPickerIcon() {
  const icon = providerPickerBtn?.querySelector('.provider-picker-icon');
  if (!icon) return;
  const id = providerSelect?.value || '';
  // The provider's logo, as in the menu: a model's brand (Claude on
  // OpenRouter, Qwen on Ollama) would hide which provider runs it.
  const src = providerIconUrl(providerPickerSourceById.get(id) || id);
  if (icon.dataset.src === src) return;
  icon.dataset.src = src;
  icon.classList.remove('has-logo');
  icon.querySelector('img')?.remove();
  if (!src) return;

  const img = document.createElement('img');
  img.className = 'provider-icon provider-picker-logo hidden';
  img.alt = '';
  img.width = 18;
  img.height = 18;
  img.draggable = false;
  // Keep the engine visible until the logo loads. A late result from a
  // previous selection must never change the current selection's icon.
  img.onload = () => {
    if (img.parentElement !== icon) return;
    img.classList.remove('hidden');
    icon.classList.add('has-logo');
  };
  img.onerror = () => {
    if (img.parentElement !== icon) return;
    img.remove();
    icon.classList.remove('has-logo');
  };
  icon.appendChild(img);
  img.src = src;
}

function syncProviderPickerButton() {
  if (!providerSelect || !providerPickerLabel) return;
  const id = providerSelect.value;
  const shortLabel = providerPickerLabelById.get(id)
    || providerSelect.selectedOptions?.[0]?.textContent
    || id
    || '';
  providerPickerLabel.textContent = shortLabel;
  syncProviderPickerIcon();
  if (providerPickerBtn) {
    // The button shows an icon only, so its name says which provider and
    // model are active (the option text carries a status, not the model).
    const model = providerPickerModelById.get(id) || '';
    const name = shortLabel && model && !shortLabel.includes(model) ? `${shortLabel} · ${model}` : (shortLabel || model);
    const label = name ? t('sp.provider_picker.current', { name }) : t('sp.provider_picker.none');
    providerPickerBtn.title = label;
    providerPickerBtn.setAttribute('aria-label', label);
  }
  // The dot is part of the button. When the selection has moved to another
  // provider (here or from Settings), the last result belongs to the old one:
  // show this one as untested until its own check. Otherwise say the live
  // status again, which also follows a language change.
  if (statusDot && statusDotProviderId !== id) markSelectedProviderUntested();
  else if (statusDot) statusDot.title = statusDotTitle();
  if (providerPickerMenu) {
    providerPickerMenu.querySelectorAll('.provider-picker-option').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.value === id ? 'true' : 'false');
    });
  }
  renderDecisionBackboneControl();
}

function appendProviderPickerGroup(label) {
  if (!providerPickerMenu || !label) return;
  const el = document.createElement('div');
  el.className = 'provider-picker-group-label';
  el.textContent = label;
  providerPickerMenu.appendChild(el);
}

function appendProviderPickerOption(id, name, meta, iconProviderId = id) {
  providerPickerSourceById.set(id, iconProviderId);
  if (!providerPickerMenu) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'provider-picker-option';
  btn.setAttribute('role', 'option');
  btn.dataset.value = id;
  btn.setAttribute('aria-selected', 'false');

  // Menu rows and the closed button both show the provider's logo.
  const iconSrc = providerIconUrl(iconProviderId);
  if (iconSrc) {
    const img = document.createElement('img');
    img.className = 'provider-icon provider-icon-sm';
    img.src = iconSrc;
    img.alt = '';
    img.width = 16;
    img.height = 16;
    img.decoding = 'async';
    img.draggable = false;
    btn.appendChild(img);
  }

  const text = document.createElement('span');
  text.className = 'provider-picker-option-text';
  text.textContent = name;
  btn.appendChild(text);

  if (meta) {
    const metaEl = document.createElement('span');
    metaEl.className = 'provider-picker-option-meta';
    metaEl.textContent = meta;
    btn.appendChild(metaEl);
  }

  btn.addEventListener('click', () => {
    setProviderPickerOpen(false);
    if (!providerSelect || providerSelect.value === id) {
      // Re-selecting "More providers…" should still open settings.
      if (id === MORE_PROVIDERS_OPTION_VALUE) {
        providerSelect.value = id;
        providerSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return;
    }
    providerSelect.value = id;
    // "More providers…" only opens Settings, and the change handler puts the
    // current provider back. Syncing the button to it first would drop the
    // logo and the connection status, which nothing checks again.
    if (id !== MORE_PROVIDERS_OPTION_VALUE) syncProviderPickerButton();
    providerSelect.dispatchEvent(new Event('change', { bubbles: true }));
  });

  providerPickerMenu.appendChild(btn);
}

function getLanguagePickerOptions() {
  if (!languagePickerMenu) return [];
  return Array.from(languagePickerMenu.querySelectorAll('.language-picker-option'));
}

function setLanguagePickerOpen(open) {
  if (!languagePickerMenu || !languagePickerBtn) return;
  if (open) setProviderPickerOpen(false);
  languagePickerMenu.classList.toggle('hidden', !open);
  languagePickerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) {
    const selected = getLanguagePickerOptions().find((btn) => btn.getAttribute('aria-selected') === 'true')
      || getLanguagePickerOptions()[0];
    setPickerMenuHighlight(languagePickerMenu, selected, { instant: true });
    queueMicrotask(() => selected?.focus());
  } else {
    setPickerMenuHighlight(languagePickerMenu, null);
    languagePickerTypeahead = '';
    if (languagePickerTypeaheadTimer) clearTimeout(languagePickerTypeaheadTimer);
    languagePickerTypeaheadTimer = null;
  }
}

function moveLanguagePickerFocus(delta) {
  const options = getLanguagePickerOptions();
  if (!options.length) return;
  const active = document.activeElement;
  let idx = options.indexOf(active);
  if (idx < 0) idx = options.findIndex((btn) => btn.getAttribute('aria-selected') === 'true');
  if (idx < 0) idx = 0;
  options[Math.max(0, Math.min(options.length - 1, idx + delta))]?.focus();
}

function activateFocusedLanguagePickerOption() {
  const active = document.activeElement;
  if (active?.classList?.contains('language-picker-option')) active.click();
}

function focusLanguagePickerByPrefix(key) {
  if (key.length !== 1 || !key.trim()) return false;
  languagePickerTypeahead += key.toLocaleLowerCase();
  if (languagePickerTypeaheadTimer) clearTimeout(languagePickerTypeaheadTimer);
  languagePickerTypeaheadTimer = setTimeout(() => {
    languagePickerTypeahead = '';
    languagePickerTypeaheadTimer = null;
  }, 700);

  const options = getLanguagePickerOptions();
  const activeIndex = Math.max(0, options.indexOf(document.activeElement));
  const ordered = [...options.slice(activeIndex + 1), ...options.slice(0, activeIndex + 1)];
  const matches = (btn, query) => (btn.dataset.search || '')
    .split('\n')
    .some((part) => part.startsWith(query));
  let match = ordered.find((btn) => matches(btn, languagePickerTypeahead));
  if (!match && languagePickerTypeahead.length > 1) {
    languagePickerTypeahead = key.toLocaleLowerCase();
    match = ordered.find((btn) => matches(btn, languagePickerTypeahead));
  }
  match?.focus();
  return !!match;
}

function syncLanguagePicker() {
  if (!languageSelect) return;
  const code = languageSelect.value || getLocale();
  const language = LANGUAGES.find((item) => item.code === code);
  if (languagePickerBtn) {
    const controlLabel = `${t('sp.btn.language')}: ${language?.label || code}`;
    languagePickerBtn.title = controlLabel;
    languagePickerBtn.setAttribute('aria-label', controlLabel);
  }
  getLanguagePickerOptions().forEach((btn) => {
    btn.setAttribute('aria-selected', btn.dataset.value === code ? 'true' : 'false');
  });
}

function appendLanguagePickerSeparator() {
  if (!languagePickerMenu) return;
  const separator = document.createElement('div');
  separator.className = 'language-picker-separator';
  separator.setAttribute('role', 'separator');
  languagePickerMenu.appendChild(separator);
}

function appendLanguagePickerOption(language) {
  if (!languagePickerMenu) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'provider-picker-option language-picker-option';
  btn.setAttribute('role', 'option');
  btn.setAttribute('aria-selected', 'false');
  btn.dataset.value = language.code;
  btn.dataset.search = [language.code, language.label, language.englishLabel]
    .filter(Boolean)
    .map((part) => String(part).toLocaleLowerCase())
    .join('\n');

  const copy = document.createElement('span');
  copy.className = 'language-picker-option-copy';
  const nativeName = document.createElement('span');
  nativeName.className = 'language-picker-option-native';
  nativeName.textContent = language.label;
  nativeName.dir = 'auto';
  copy.appendChild(nativeName);
  if (language.englishLabel && language.englishLabel !== language.label) {
    const englishName = document.createElement('span');
    englishName.className = 'language-picker-option-english';
    englishName.textContent = language.englishLabel;
    englishName.dir = 'ltr';
    copy.appendChild(englishName);
  }
  btn.appendChild(copy);

  const codeLabel = document.createElement('span');
  codeLabel.className = 'language-picker-option-code';
  codeLabel.textContent = language.code.toUpperCase();
  codeLabel.dir = 'ltr';
  btn.appendChild(codeLabel);

  const check = document.createElement('span');
  check.className = 'language-picker-check';
  check.textContent = '✓';
  check.setAttribute('aria-hidden', 'true');
  btn.appendChild(check);

  btn.addEventListener('click', () => {
    setLanguagePickerOpen(false);
    languagePickerBtn?.focus();
    if (!languageSelect || languageSelect.value === language.code) return;
    languageSelect.value = language.code;
    syncLanguagePicker();
    languageSelect.dispatchEvent(new Event('change', { bubbles: true }));
  });
  languagePickerMenu.appendChild(btn);
}

function initializeLanguagePicker() {
  if (!languageSelect) return;
  languageSelect.replaceChildren();
  languagePickerMenu?.replaceChildren();
  LANGUAGES.forEach((language, index) => {
    const option = document.createElement('option');
    option.value = language.code;
    option.textContent = language.label;
    languageSelect.appendChild(option);
    if (index === 2) appendLanguagePickerSeparator();
    appendLanguagePickerOption(language);
  });
  languageSelect.value = getLocale();
  syncLanguagePicker();
}

// Compass rows show the weekly cloud allowance left, so the service reads as
// a service: sign up, watch the quota, no setup needed.
let webbrainCloudDeviceGuid = '';

function applyCompassPickerQuota(left) {
  if (!providerSelect) return;
  const meta = t('sp.providers.compass_left', { pct: left });
  for (const id of ['webbrain_cloud', 'webbrain_cloud_max']) {
    const label = providerPickerLabelById.get(id);
    const option = Array.from(providerSelect.options).find(o => o.value === id);
    if (option && label) option.textContent = `${label} — ${meta}`;
    const metaEl = providerPickerMenu?.querySelector(`.provider-picker-option[data-value="${id}"] .provider-picker-option-meta`);
    if (metaEl) metaEl.textContent = meta;
  }
}

function compassPickerQuotaFromUsage(usage) {
  const base = Number(usage.weekly_limit_usd) || Number(usage.base_weekly_allowance_usd) || 0;
  const promoLeft = Math.max(0, Number(usage.promotional_balance_usd) || 0);
  const promoSpent = Math.max(0, Number(usage.promotional_spent_usd) || 0);
  const capacity = base + promoLeft + promoSpent;
  if (!(capacity > 0)) return null;
  const baseSpent = Math.min(base, Math.max(0, (Number(usage.weekly_used_usd) || 0) - promoSpent));
  return Math.max(0, Math.min(100, Math.round(((base - baseSpent + promoLeft) / capacity) * 100)));
}

// maxAgeMs 0 revalidates, so opening the list after a run cannot keep showing
// allowance that run already spent. The generation is read before the request
// and checked when it lands, so a read started before a 402 cannot undo it.
let compassPickerQuotaGeneration = 0;

async function showCompassPickerQuota(deviceGuid, { maxAgeMs = 60000 } = {}) {
  if (!deviceGuid || !providerSelect) return;
  webbrainCloudDeviceGuid = deviceGuid;
  try {
    const cached = showCompassPickerQuota._cache;
    const left = cached?.deviceGuid === deviceGuid && Date.now() - cached.fetchedAt < maxAgeMs ? cached.left : null;
    if (left != null) { applyCompassPickerQuota(left); return; }
    const pending = showCompassPickerQuota._inflight;
    if (pending?.deviceGuid === deviceGuid) { await pending.promise; return; }
    const generation = compassPickerQuotaGeneration;
    const promise = (async () => {
      const response = await fetch('https://api.webbrain.one/usage', {
        headers: { 'X-WebBrain-Device-Id': deviceGuid, 'X-WebBrain-Client': 'extension' },
        cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return;
      const nextLeft = compassPickerQuotaFromUsage(await response.json());
      if (nextLeft == null || generation !== compassPickerQuotaGeneration) return;
      showCompassPickerQuota._cache = { deviceGuid, left: nextLeft, fetchedAt: Date.now() };
      applyCompassPickerQuota(nextLeft);
    })();
    showCompassPickerQuota._inflight = { deviceGuid, promise };
    try { await promise; } finally {
      if (showCompassPickerQuota._inflight?.promise === promise) showCompassPickerQuota._inflight = null;
    }
  } catch { /* an unavailable report keeps the plain "No setup required" row */ }
}

// A 402 is authoritative for the free tier, so the list must not keep the
// percentage it read before the run. Reports already in flight started before
// the failure, so they are dropped and the next read revalidates for the reset.
function noteCompassPickerQuotaExhausted() {
  compassPickerQuotaGeneration += 1;
  showCompassPickerQuota._inflight = null;
  applyCompassPickerQuota(0);
  const cached = showCompassPickerQuota._cache;
  if (cached) cached.fetchedAt = 0;
}

async function loadProviders() {
  try {
    const res = await sendToBackground('get_providers', { includeSidepanelOnly: true });
    providerSelect.replaceChildren();
    providerPickerMenu?.replaceChildren();
    providerPickerLabelById.clear();
    providerPickerModelById.clear();
    providerPickerSourceById.clear();

    // Managed tier names are presentation only; keep background IDs/configs intact.
    const cloudLabel = 'Compass Light';
    const cloudGroup = document.createElement('optgroup');
    cloudGroup.label = t('sp.providers.no_setup_group');
    const cloudOption = document.createElement('option');
    cloudOption.value = 'webbrain_cloud';
    cloudOption.textContent = `${cloudLabel} — ${t('sp.providers.no_setup')}`;
    cloudGroup.appendChild(cloudOption);
    providerSelect.appendChild(cloudGroup);
    providerPickerLabelById.set('webbrain_cloud', cloudLabel);
    appendProviderPickerGroup(cloudGroup.label);
    appendProviderPickerOption('webbrain_cloud', cloudLabel, t('sp.providers.no_setup'));

    const cloudMaxLabel = 'Compass';
    const cloudMaxOption = document.createElement('option');
    cloudMaxOption.value = 'webbrain_cloud_max';
    cloudMaxOption.textContent = `${cloudMaxLabel} — ${t('sp.providers.no_setup')}`;
    cloudGroup.appendChild(cloudMaxOption);
    providerPickerLabelById.set('webbrain_cloud_max', cloudMaxLabel);
    appendProviderPickerOption('webbrain_cloud_max', cloudMaxLabel, t('sp.providers.no_setup'), 'webbrain_cloud');
    webbrainCloudDeviceGuid = String(res?.providers?.webbrain_cloud?.deviceGuid || '');
    void showCompassPickerQuota(webbrainCloudDeviceGuid);

    const configuredEntries = Object.entries(res.providers)
      .filter(([id, config]) => !['webbrain_cloud', 'webbrain_cloud_max'].includes(id) && config?.configured === true);
    if (configuredEntries.length) {
      const activeGroup = document.createElement('optgroup');
      activeGroup.label = t('sp.providers.active_group');
      appendProviderPickerGroup(activeGroup.label);
      for (const [id, config] of configuredEntries) {
        const name = config.label || id;
        const opt = document.createElement('option');
        opt.value = id;
        opt.textContent = `${name} — ${t('sp.providers.active')}`;
        activeGroup.appendChild(opt);
        providerPickerLabelById.set(id, name);
        if (typeof config.model === 'string' && config.model.trim()) providerPickerModelById.set(id, config.model.trim());
        appendProviderPickerOption(id, name, t('sp.providers.active'), config.sourceProviderId || id);
      }
      providerSelect.appendChild(activeGroup);
    }

    const moreOption = document.createElement('option');
    moreOption.value = MORE_PROVIDERS_OPTION_VALUE;
    moreOption.textContent = t('sp.providers.more');
    providerSelect.appendChild(moreOption);
    appendProviderPickerOption(MORE_PROVIDERS_OPTION_VALUE, t('sp.providers.more'), '');

    const selectableProviderIds = new Set(['webbrain_cloud', 'webbrain_cloud_max', ...configuredEntries.map(([id]) => id)]);
    selectedProviderId = selectableProviderIds.has(res.active) ? res.active : 'webbrain_cloud';
    providerSelect.value = selectedProviderId;
    syncProviderPickerButton();
    syncStandaloneWebgpuUi();
  } catch (e) {
    console.error('Failed to load providers:', e);
  }
}

async function openProvidersSettingsPage() {
  const url = chrome.runtime.getURL('src/ui/settings.html#llm');
  try {
    await chrome.tabs.create({ url });
  } catch {
    chrome.runtime.openOptionsPage();
  }
}

function setActiveChatProvider(providerId) {
  return sendToBackground('set_active_provider', { providerId });
}

function standaloneWebgpuRunPayload() {
  return isStandaloneWindow && standaloneWebgpuActive
    ? { providerId: 'webgpu', ...offlineRagRunPayload() }
    : {};
}

function syncStandaloneWebgpuUi() {
  if (!standaloneWebgpuBtn) return;
  standaloneWebgpuBtn.hidden = !isStandaloneWindow;
  if (!isStandaloneWindow) return;
  if (!standaloneWebgpuEnabled) standaloneWebgpuActive = false;
  standaloneRagReadinessRoot?.classList.add('hidden');
  standaloneWebgpuBtn.disabled = !standaloneWebgpuEnabled;
  standaloneWebgpuBtn.classList.toggle('active', standaloneWebgpuActive);
  standaloneWebgpuBtn.setAttribute('aria-pressed', String(standaloneWebgpuActive));
  standaloneWebgpuBtn.title = !standaloneWebgpuEnabled
    ? 'WebGPU is unavailable'
    : standaloneWebgpuActive
      ? standaloneWebgpuReady
        ? 'Using WebGPU for this standalone chat'
        : 'Using WebGPU for this standalone chat · download Compass Tiny v2.1 before sending'
      : standaloneWebgpuReady
        ? 'Use WebGPU for this standalone chat'
        : 'Use WebGPU for this standalone chat · model download required';
  providerSelect.disabled = standaloneWebgpuActive;
  providerPickerBtn.disabled = standaloneWebgpuActive;
  providerPicker?.classList.toggle('webgpu-override', standaloneWebgpuActive);
  if (standaloneWebgpuActive) setProviderPickerOpen(false);
}

async function refreshStandaloneWebgpuStatus() {
  if (!isStandaloneWindow || !standaloneWebgpuBtn) return;
  try {
    const status = await sendToBackground('get_standalone_webgpu_status');
    standaloneWebgpuEnabled = status?.enabled === true;
    standaloneWebgpuReady = status?.ready === true;
  } catch {
    standaloneWebgpuEnabled = false;
    standaloneWebgpuReady = false;
  }
  syncStandaloneWebgpuUi();
  if (standaloneWebgpuActive) await standaloneRagReadiness?.refresh().catch(() => {});
}

function isWebBrainCloudProviderSelected() {
  return ['webbrain_cloud', 'webbrain_cloud_max'].includes(providerSelect?.value);
}

function markSelectedProviderUntested() {
  setStatusDot('', () => providerSelect?.selectedOptions?.[0]?.textContent || providerSelect?.value || '');
}

function markSelectedProviderFailed(error) {
  const reason = error?.message;
  setStatusDot('offline', () => t('sp.status.error', { msg: reason || t('sp.status.failed') }));
}

async function testConnection(options = {}) {
  const providerId = options.providerId || providerSelect.value;
  const requestId = ++providerTestRequestId;
  if (options.skipWebBrainCloud && ['webbrain_cloud', 'webbrain_cloud_max'].includes(providerId)) {
    if (requestId === providerTestRequestId && providerSelect.value === providerId) {
      markSelectedProviderUntested();
    }
    return;
  }
  // The title says so too: it is the picker button's description, which must
  // not repeat the last result while the check runs.
  setStatusDot('connecting', () => t('sp.status.connecting'));
  try {
    const res = await sendToBackground('test_provider', {
      providerId,
    });
    if (requestId !== providerTestRequestId || providerSelect.value !== providerId) return;
    setStatusDot(res.ok ? 'online' : 'offline', res.ok
      ? () => t('sp.status.connected', { model: res.model || providerId })
      : () => t('sp.status.error', { msg: res.error }));
    return res;
  } catch (error) {
    if (requestId !== providerTestRequestId || providerSelect.value !== providerId) return;
    setStatusDot('offline', () => t('sp.status.failed'));
    return { ok: false, error: error?.message || t('sp.status.failed') };
  }
}

// Sets the connection dot's state ('' while untested) and its title, which is
// kept as a function so syncProviderPickerButton can say it again after a
// language change.
function setStatusDot(state, title) {
  statusDot.className = state ? `status-dot ${state}` : 'status-dot';
  statusDotTitle = title;
  statusDotProviderId = providerSelect?.value ?? null;
  statusDot.title = title();
}

function getSlashAutocompleteContext() {
  if (!inputEl) return null;
  const value = inputEl.value;
  const selectionStart = inputEl.selectionStart ?? value.length;
  const selectionEnd = inputEl.selectionEnd ?? selectionStart;
  if (selectionStart !== selectionEnd) return null;

  const beforeCursor = value.slice(0, selectionStart);
  const afterCursor = value.slice(selectionStart);
  if (afterCursor.trim()) return null;

  if (/^\/[a-z-]*$/i.test(beforeCursor)) {
    return {
      kind: 'command',
      query: beforeCursor.toLowerCase(),
      completionStart: 0,
      completionEnd: selectionStart,
    };
  }

  const optionMatch = beforeCursor.match(/^(\/[a-z-]+)\s+(.*)$/i);
  if (!optionMatch) return null;
  const command = findSlashCommand(optionMatch[1]);
  if (!command || !slashCommandIsDiscoverable(command)) return null;

  const args = optionMatch[2];
  const trailingWhitespace = !args || /\s$/.test(args);
  const tokens = args.trim() ? args.trim().split(/\s+/) : [];
  const query = trailingWhitespace ? '' : (tokens.pop() || '');
  if (query && !query.startsWith('--')) return null;

  const selected = new Set();
  const selectedGroups = new Set();
  for (const token of tokens) {
    if (!token.startsWith('--') || token === '--') return null;
    const flag = token.toLowerCase();
    const optionValue = command.optionAliases?.[flag] || flag;
    const option = slashCommandOptions(command).find((candidate) => candidate.value === optionValue);
    if (!option || !slashOptionIsAvailable(option, selected, selectedGroups) || option.takesRemainder) return null;
    selected.add(option.value);
    if (option.exclusiveGroup) selectedGroups.add(option.exclusiveGroup);
  }

  return {
    kind: 'option',
    command,
    query: query.toLowerCase(),
    selected,
    selectedGroups,
    completionStart: selectionStart - query.length,
    completionEnd: selectionStart,
  };
}

function slashCommandSelectionIsExecutable(command, selectedValues) {
  return [...selectedValues].every((value) => {
    const option = slashCommandOptions(command).find((candidate) => candidate.value === value);
    return !option?.requires || selectedValues.has(option.requires);
  });
}

function buildSlashAutocompleteMatches(context) {
  if (!context) return [];
  const candidates = context.kind === 'command'
    ? SLASH_COMMANDS.filter(slashCommandIsDiscoverable)
    : slashCommandOptions(context.command)
      .filter((option) => slashOptionIsAvailable(option, context.selected, context.selectedGroups))
      .map((option) => option === SLASH_HELP_OPTION
        ? { ...option, descriptionKey: context.command.descriptionKey }
        : option);
  const matches = candidates
    .filter((candidate) => candidate.value.startsWith(context.query))
    .map((candidate) => ({
      ...candidate,
      kind: context.kind,
      completionStart: context.completionStart,
      completionEnd: context.completionEnd,
    }));
  if (context.kind === 'option'
      && !context.query
      && slashCommandSelectionIsExecutable(context.command, context.selected)) {
    const selectedAction = slashCommandOptions(context.command)
      .find((option) => context.selected.has(option.value) && option.action);
    matches.unshift({
      value: context.command.value,
      label: '↵ Enter',
      descriptionKey: selectedAction?.descriptionKey || context.command.descriptionKey,
      kind: 'base-action',
    });
  }
  return matches;
}

function getRecognizedSlashCommandPrefix(value) {
  const leadingWhitespace = value.match(/^\s*/)?.[0] || '';
  const text = value.slice(leadingWhitespace.length);
  const lowerText = text.toLowerCase();
  const command = SLASH_COMMANDS.find((candidate) => {
    if (!lowerText.startsWith(candidate.value)) return false;
    const next = text.charAt(candidate.value.length);
    return !next || /\s/.test(next);
  });
  if (!command) return null;
  return {
    start: leadingWhitespace.length,
    end: leadingWhitespace.length + command.value.length,
  };
}

function syncSlashCommandHighlightScroll() {
  if (!inputEl || !inputHighlightEl) return;
  inputHighlightEl.scrollTop = inputEl.scrollTop;
  inputHighlightEl.scrollLeft = inputEl.scrollLeft;
}

function updateSlashCommandHighlight() {
  if (!inputEl || !inputHighlightEl) return;
  const value = inputEl.value;
  const commandRange = getRecognizedSlashCommandPrefix(value);
  if (!commandRange) {
    inputHighlightEl.textContent = value;
    syncSlashCommandHighlightScroll();
    return;
  }

  const before = escapeHtml(value.slice(0, commandRange.start));
  const command = escapeHtml(value.slice(commandRange.start, commandRange.end));
  const after = escapeHtml(value.slice(commandRange.end));
  inputHighlightEl.innerHTML = `${before}<span class="input-highlight-command">${command}</span>${after}`;
  syncSlashCommandHighlightScroll();
}

function scrollSlashCommandOptionIntoView(option) {
  if (!slashCommandMenuEl || !option) return;

  const menuRect = slashCommandMenuEl.getBoundingClientRect();
  const optionRect = option.getBoundingClientRect();
  const zoom = uiScaleZoom();
  if (optionRect.top < menuRect.top) {
    slashCommandMenuEl.scrollTop -= (menuRect.top - optionRect.top) / zoom;
  } else if (optionRect.bottom > menuRect.bottom) {
    slashCommandMenuEl.scrollTop += (optionRect.bottom - menuRect.bottom) / zoom;
  }
}

function updateSlashCommandActiveOption() {
  const options = slashCommandMenuEl?.querySelectorAll('.slash-command-option') || [];
  let selectedOption = null;
  options.forEach((option, index) => {
    const selected = index === slashCommandSelectedIndex;
    option.classList.toggle('selected', selected);
    option.setAttribute('aria-selected', String(selected));
    if (selected) selectedOption = option;
  });
  const activeId = `${SLASH_COMMAND_OPTION_ID_PREFIX}${slashCommandSelectedIndex}`;
  inputEl?.setAttribute('aria-activedescendant', activeId);
  scrollSlashCommandOptionIntoView(selectedOption);
}

function renderSlashCommandAutocomplete() {
  if (!slashCommandMenuEl || !inputEl || slashCommandMatches.length === 0) return;
  slashCommandMenuEl.replaceChildren();
  slashCommandMenuEl.setAttribute('aria-label', t('sp.slash.commands_label'));

  slashCommandMatches.forEach((command, index) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.id = `${SLASH_COMMAND_OPTION_ID_PREFIX}${index}`;
    option.className = 'slash-command-option';
    option.classList.toggle('slash-command-base-action', command.kind === 'base-action');
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(index === slashCommandSelectedIndex));

    const name = document.createElement('span');
    name.className = 'slash-command-name';
    name.textContent = command.label || command.value;

    const description = document.createElement('span');
    description.className = 'slash-command-description';
    description.textContent = t(command.descriptionKey);

    option.append(name, description);
    option.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (command.kind === 'base-action') activateSlashCommandBaseAction(index);
      else applySlashCommandCompletion(index);
    });
    option.addEventListener('mousemove', () => setSlashCommandSelectedIndex(index));
    slashCommandMenuEl.appendChild(option);
  });

  slashCommandMenuEl.classList.remove('hidden');
  inputEl.setAttribute('aria-autocomplete', 'list');
  inputEl.setAttribute('aria-controls', slashCommandMenuEl.id);
  inputEl.setAttribute('aria-expanded', 'true');
  updateSlashCommandActiveOption();
}

function hideSlashCommandAutocomplete() {
  slashCommandMatches = [];
  slashCommandSelectedIndex = 0;
  slashCommandMenuEl?.classList.add('hidden');
  slashCommandMenuEl?.replaceChildren();
  inputEl?.setAttribute('aria-expanded', 'false');
  inputEl?.removeAttribute('aria-activedescendant');
}

function updateSlashCommandAutocomplete() {
  const context = getSlashAutocompleteContext();
  if (!context) {
    hideSlashCommandAutocomplete();
    return;
  }

  const previouslySelected = slashCommandMatches[slashCommandSelectedIndex]?.value;
  const matches = buildSlashAutocompleteMatches(context);
  if (matches.length === 0) {
    hideSlashCommandAutocomplete();
    return;
  }

  slashCommandMatches = matches;
  const selectedIndex = matches.findIndex((command) => command.value === previouslySelected);
  slashCommandSelectedIndex = selectedIndex >= 0 ? selectedIndex : 0;
  renderSlashCommandAutocomplete();
}

function setSlashCommandSelectedIndex(index) {
  if (slashCommandMatches.length === 0) return;
  slashCommandSelectedIndex = (index + slashCommandMatches.length) % slashCommandMatches.length;
  updateSlashCommandActiveOption();
}

function applySlashCommandCompletion(index = slashCommandSelectedIndex) {
  const match = slashCommandMatches[index];
  if (!match || !inputEl) return false;
  const before = inputEl.value.slice(0, match.completionStart);
  const after = inputEl.value.slice(match.completionEnd);
  resetComposerHistoryNavigation(currentTabId);
  inputEl.value = `${before}${match.value} ${after}`;
  const cursor = before.length + match.value.length + 1;
  inputEl.setSelectionRange(cursor, cursor);
  autoResizeInput();
  updateSlashCommandAutocomplete();
  syncSendButtonState();
  inputEl.focus();
  return true;
}

function activateSlashCommandBaseAction(index = slashCommandSelectedIndex) {
  const match = slashCommandMatches[index];
  if (match?.kind !== 'base-action' || !inputEl) return false;
  resetComposerHistoryNavigation(currentTabId);
  inputEl.value = inputEl.value.trimEnd();
  hideSlashCommandAutocomplete();
  autoResizeInput();
  syncSendButtonState();
  inputEl.focus();
  void sendMessage();
  return true;
}

function isExactSlashCommandQuery() {
  const invocation = parseSlashInvocation(inputEl?.value || '');
  return !!invocation && !invocation.error;
}

function handleSlashCommandKeydown(e) {
  if (!slashCommandMatches.length || slashCommandMenuEl?.classList.contains('hidden')) {
    return false;
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    setSlashCommandSelectedIndex(slashCommandSelectedIndex + 1);
    return true;
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    setSlashCommandSelectedIndex(slashCommandSelectedIndex - 1);
    return true;
  }
  if (e.key === 'Tab') {
    const match = slashCommandMatches[slashCommandSelectedIndex];
    const completionIndex = match?.kind === 'base-action'
      ? slashCommandSelectedIndex + 1
      : slashCommandSelectedIndex;
    if (!slashCommandMatches[completionIndex]) return false;
    e.preventDefault();
    return applySlashCommandCompletion(completionIndex);
  }
  if (e.key === 'Enter') {
    const match = slashCommandMatches[slashCommandSelectedIndex];
    if (match?.kind === 'base-action') {
      e.preventDefault();
      return activateSlashCommandBaseAction();
    }
    // A copied example such as /paper --review is complete. Enter should
    // send it immediately. Tab still completes the option to add a focus.
    if (match?.kind === 'option') {
      const invocation = parseSlashInvocation(inputEl.value);
      if (!invocation?.error && invocation?.command?.research
          && invocation.options.at(-1)?.value === match.value) return false;
    }
    if (match?.kind === 'option' || !isExactSlashCommandQuery()) {
      e.preventDefault();
      return applySlashCommandCompletion();
    }
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    hideSlashCommandAutocomplete();
    return true;
  }
  return false;
}

function handleInput() {
  resetComposerHistoryNavigation(currentTabId);
  if (!isPermissionSkipCommandDraft(inputEl?.value)) {
    const tabId = normalizePermissionSkipTabId(currentTabId);
    if (tabId != null) permissionSkipCommandContextsByTab.delete(tabId);
  }
  autoResizeInput();
  updateSlashCommandAutocomplete();
  syncSendButtonState();
}

// --- Message Sending ---

// Per-conversation flag for API mutation override (set via /allow-api).
// Reset on clearConversation. A grant is reported only by the system message in
// the transcript, so every grant goes through grantApiMutationsForTab().
let alwaysAllowApiMutations = false;
let apiMutationsAllowed = false;
const apiMutationsAllowedByTab = new Map();

function isApiMutationsAllowedForTab(tabId) {
  return tabId != null && apiMutationsAllowedByTab.get(tabId) === true;
}

// Grants API mutations for a tab and announces the grant. Setting the per-tab
// flag directly re-enables POST/PUT/PATCH/DELETE for the whole conversation
// with nothing on screen. Note the bubble goes to the transcript currently
// rendered, which is not tabId when a slash command runs for a background tab.
function grantApiMutationsForTab(tabId) {
  const wasAlreadyAllowed = isApiMutationsAllowedForTab(tabId);
  setApiMutationsAllowedForTab(tabId, true);
  if (!wasAlreadyAllowed) {
    addPersistentSlashMessage(systemHtml(t('sp.api.enabled_html')));
  }
  return !wasAlreadyAllowed;
}

function setApiMutationsAllowedForTab(tabId, allowed) {
  if (tabId == null) return;
  if (allowed) {
    apiMutationsAllowedByTab.set(tabId, true);
  } else {
    apiMutationsAllowedByTab.delete(tabId);
  }
  if (currentTabId === tabId) syncApiMutationsAllowedForCurrentTab();
}

function syncApiMutationsAllowedForCurrentTab() {
  apiMutationsAllowed = alwaysAllowApiMutations || isApiMutationsAllowedForTab(currentTabId);
}

function isOutOfBandSlashDraft(value) {
  return slashInvocationIsOutOfBand(parseSlashInvocation(value));
}

function syncSendButtonState() {
  if (!sendBtn) return;
  syncComposerDeliveryState();
  const draft = String(inputEl?.value || '').trim();
  if (tabSwitchTransitionId != null || visibleStateRefreshPending || visibleStateRefreshInProgress) {
    sendBtn.disabled = true;
    return;
  }
  if (isAwaitingPlanReviewForTab()) {
    sendBtn.disabled = true;
    return;
  }
  if (isConversationClearInProgress()) {
    sendBtn.disabled = true;
    return;
  }
  if (steeringRequestsByTab.has(Number(currentTabId))) {
    sendBtn.disabled = true;
    return;
  }
  if (!isProcessing) {
    sendBtn.disabled = isAttachmentReadPendingForTab();
    return;
  }
  if (!draft) {
    sendBtn.disabled = true;
    return;
  }
  sendBtn.disabled = draft.startsWith('/') && !isOutOfBandSlashDraft(draft);
}

function showBusySlashCommandNotice() {
  const now = Date.now();
  if (now - busySlashNoticeLastShownAt < BUSY_SLASH_NOTICE_COOLDOWN_MS) return;
  busySlashNoticeLastShownAt = now;
  showComposerToast(t('sp.slash.busy_only_oob'), { duration: 5000 });
}

function showComposerToast(message, { duration = 2600, effect = '' } = {}) {
  if (!message) return;
  let toast = document.getElementById('composer-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'composer-toast';
    toast.className = 'composer-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    // Inside the composer, not between it and the activity bar above: there it
    // touched that bar and floated over a strip of panel background, cut off
    // from the composer by the input area's top border.
    inputArea?.prepend(toast);
  }
  if (isSystemHtml(message)) toast.innerHTML = message.__systemHtml;
  else toast.textContent = message;
  toast.classList.remove('memory-update-cue', 'memory-update-cue-enter');
  if (effect === 'memory') {
    toast.classList.add('memory-update-cue');
    if (!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      void toast.offsetWidth;
      toast.classList.add('memory-update-cue-enter');
    }
  }
  toast.classList.remove('hidden');
  clearTimeout(composerToastTimer);
  composerToastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('memory-update-cue', 'memory-update-cue-enter');
  }, duration);
}

function addPersistentSlashMessage(content) {
  const assistantContent = isProcessing && currentAssistantEl?.parentNode === messagesEl
    ? currentAssistantEl.querySelector('.message-content') : null;
  const textCursor = [...(assistantContent?.children || [])]
    .find(child => child.classList.contains('message-text'));
  let msgEl;
  if (textCursor) {
    // Keep the run's event target and streaming cursor intact. A separate
    // message before the assistant would precede the entire run; one after it
    // would leave all subsequent tool output above the command's response.
    msgEl = document.createElement('div');
    msgEl.className = 'slash-command-output';
    const contentEl = document.createElement('div');
    contentEl.className = 'slash-command-content';
    const textEl = document.createElement('div');
    textEl.className = 'slash-command-text';
    if (isSystemHtml(content)) textEl.innerHTML = content.__systemHtml;
    else textEl.textContent = content || '';
    contentEl.appendChild(textEl);
    msgEl.appendChild(contentEl);
    assistantContent.insertBefore(msgEl, textCursor);
    syncAssistantMessageElementVisibility(currentAssistantEl);
  } else {
    msgEl = addMessage('system', content);
  }
  scrollToBottom({ force: true, reveal: msgEl });
  return msgEl;
}

function screenshotFilenamePrefix(pageUrl) {
  try {
    const url = new URL(String(pageUrl || ''));
    if (!/^https?:$/.test(url.protocol)) return '';
    const hostname = url.hostname.replace(/^www\./i, '');
    let pathname = url.pathname;
    try { pathname = decodeURIComponent(pathname); } catch {}
    const raw = `${hostname}${pathname === '/' ? '' : `-${pathname.replace(/^\/+|\/+$/g, '')}`}`;
    return raw
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}._-]+/gu, '-')
      .slice(0, 160)
      .replace(/[-.]+$/g, '');
  } catch {
    return '';
  }
}

function screenshotDownloadFilename(pageUrl = '', fullPage = false) {
  const prefix = screenshotFilenamePrefix(pageUrl) || 'webbrain';
  return `${prefix}-${fullPage ? 'full-page-' : ''}screenshot.png`;
}

function renderScreenshotResult(dataUrl, {
  fullPage = false,
  warning = '',
  pageUrl = '',
  stagedAttachment = null,
} = {}) {
  const warningHtml = warning
    ? `<div class="screenshot-warning"><strong>⚠️ ${escapeHtml(warning)}</strong></div>`
    : '';
  const imageClass = fullPage
    ? 'screenshot-result-image screenshot-result-image-full-page'
    : 'screenshot-result-image';
  const filename = screenshotDownloadFilename(pageUrl, fullPage);
  const saveLabel = t('sp.screenshot.save_as');
  const stagedLabel = t('sp.screenshot.staged_next_message');
  const imageAlt = t(fullPage ? 'sp.screenshot.full_page_alt' : 'sp.screenshot.alt');
  const stagedMetadata = stagedAttachment ? encodeStagedScreenshotMetadata(stagedAttachment) : '';
  const stagedAttributes = stagedAttachment && stagedMetadata
    ? ` data-screenshot-attachment-id="${escapeHtml(stagedAttachment.stagedAttachmentId)}" data-staged-screenshot="${escapeHtml(stagedMetadata)}"`
    : '';
  const stagedHtml = stagedAttachment
    ? `<div class="screenshot-attachment-note" role="status" aria-label="${escapeHtml(stagedLabel)}">📎 ${escapeHtml(stagedLabel)} · ${escapeHtml(stagedAttachment.name)}</div>`
    : '';
  return `
    <div class="screenshot-result"${stagedAttributes}>
      ${warningHtml}
      <img src="${escapeHtml(dataUrl)}" class="${imageClass}" alt="${escapeHtml(imageAlt)}"/>
      ${stagedHtml}
      <div class="screenshot-result-actions">
        <button type="button" class="screenshot-save-btn" data-filename="${escapeHtml(filename)}" aria-label="${escapeHtml(saveLabel)}">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 3v12"></path>
            <path d="m7 10 5 5 5-5"></path>
            <path d="M5 21h14"></path>
          </svg>
          <span>${escapeHtml(saveLabel)}</span>
        </button>
      </div>
    </div>`;
}

function bindScreenshotSaveButton(btn) {
  if (!btn || btn.__wbScreenshotSaveBound) return;
  btn.__wbScreenshotSaveBound = true;
  btn.addEventListener('click', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const result = btn.closest('.screenshot-result');
    const dataUrl = result?.querySelector('.screenshot-result-image')?.getAttribute('src') || '';
    if (!/^data:image\/png;base64,/i.test(dataUrl)) return;

    const label = btn.querySelector('span');
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    if (label) label.textContent = t('sp.screenshot.saving');
    try {
      const filename = await filenameInConfiguredDownloadDirectory(chrome,
        btn.dataset.filename || screenshotDownloadFilename(
          '',
          result?.querySelector('.screenshot-result-image-full-page') != null,
        ));
      await chrome.downloads.download({
        url: dataUrl,
        filename,
        saveAs: true,
        conflictAction: 'uniquify',
      });
    } catch (error) {
      const message = error?.message || String(error);
      // Closing the native Save As dialog is an ordinary user choice.
      if (!/cancel(?:led|ed)/i.test(message)) {
        showComposerToast(t('sp.screenshot.save_failed', { msg: message }), { duration: 5000 });
      }
    } finally {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
      if (label) label.textContent = t('sp.screenshot.save_as');
    }
  });
}

function rebindScreenshotSaveButtons(root = document) {
  root.querySelectorAll?.('.screenshot-save-btn').forEach(bindScreenshotSaveButton);
  bindScreenshotMarkup(root);
}

function addScreenshotResultMessage(dataUrl, options = {}) {
  const msgEl = addPersistentSlashMessage(systemHtml(renderScreenshotResult(dataUrl, options)));
  rebindScreenshotSaveButtons(msgEl);
  return msgEl;
}

function resolvePendingPermissionPromptForContext(context) {
  const targetTabId = normalizePermissionSkipTabId(context?.targetTabId);
  const targetClarifyId = String(context?.clarifyId || '');
  if (targetTabId == null || !targetClarifyId) return false;
  for (const card of document.querySelectorAll('.clarify-card[data-permission="1"]')) {
    if (card.classList.contains('clarify-answered')) continue;
    // Turning prompts off cannot authorize an outside file or a converter upload.
    if (card.dataset.uploadExactFile === '1') continue;
    if (String(card.dataset.tabId || '') !== String(targetTabId)) continue;
    if (String(card.dataset.clarifyId || '') !== targetClarifyId) continue;
    submitClarify(card, targetTabId, targetClarifyId, 'once', 'slash-command');
    return true;
  }
  return false;
}

function resolvePendingPermissionPromptsForTab(tabId) {
  if (tabId == null) return 0;
  const targetTabId = String(tabId);
  let resolved = 0;
  for (const card of document.querySelectorAll('.clarify-card[data-permission="1"]')) {
    if (card.classList.contains('clarify-answered')) continue;
    if (card.dataset.uploadExactFile === '1') continue;
    if (String(card.dataset.tabId || '') !== targetTabId) continue;
    const clarifyId = String(card.dataset.clarifyId || '');
    if (!clarifyId) continue;
    submitClarify(card, tabId, clarifyId, 'once', 'slash-command');
    resolved += 1;
  }
  return resolved;
}

async function importConfigurationJson(json, tabId, { replace = false } = {}) {
  try {
    const res = await sendToBackground('import_config', { json, replace });
    await loadProviders();
    if (currentTabId === tabId) {
      const replaced = (res?.mode || (replace ? 'replace' : 'merge')) === 'replace';
      addPersistentSlashMessage(t(replaced ? 'sp.import_config.done' : 'sp.import_config.merged', { count: res?.settingCount || 0 }));
    }
  } catch (error) {
    if (currentTabId === tabId) {
      addPersistentSlashMessage(t('sp.import_config.error', { error: error?.message || 'invalid configuration' }));
    }
  }
}

function requestConfigurationFile(tabId, { replace = false } = {}) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) return;
    file.text()
      .then((json) => importConfigurationJson(json, tabId, { replace }))
      .catch((error) => {
        if (currentTabId === tabId) {
          addPersistentSlashMessage(t('sp.import_config.error', { error: error?.message || 'file read failed' }));
        }
      });
  }, { once: true });
  input.click();
}

/**
 * Parse leading slash commands out of the user's message.
 * Returns the cleaned text (empty string if fully consumed).
 * May trigger async UI side effects (screenshot, export, etc.).
 */
function toggledVisionProviderConfig(providerId, config) {
  if (providerId === 'ollama') {
    const visionEnabled = config.visionMode === 'on'
      || (config.visionMode === 'auto' && config.visionDetection?.supportsVision === true);
    const enabled = !visionEnabled;
    const { supportsVision: _legacy, ...withoutLegacy } = config;
    return { enabled, config: { ...withoutLegacy, visionMode: enabled ? 'on' : 'off' } };
  }
  if (visionProviderKind(providerId, config)) {
    const visionEnabled = config.visionMode === 'on'
      || (config.visionMode === 'auto' && config.visionDetection?.supportsVision === true);
    const enabled = !visionEnabled;
    const { supportsVision: _legacy, ...withoutLegacy } = config;
    return { enabled, config: { ...withoutLegacy, visionMode: enabled ? 'on' : 'off' } };
  }
  const router = String(providerId || '').trim().toLowerCase() === 'openrouter'
    || String(config?.providerName || '').trim().toLowerCase() === 'openrouter';
  if (router || providerId === 'webbrain_companion') {
    // Both providers use visionMode. Companion drops the legacy boolean when saving.
    const model = String(config?.model || '');
    const visionEnabled = config.visionMode === 'on'
      || (config.visionMode !== 'off' && (
        config.supportsVision === true
        || (config.supportsVision == null && (
          (router && isOpenRouterLingVisionModel(model))
          || baseModelNameSniffedVision(model.toLowerCase())
        ))
      ));
    const enabled = !visionEnabled;
    const { supportsVision: _legacy, ...withoutLegacy } = config;
    return { enabled, config: { ...withoutLegacy, visionMode: enabled ? 'on' : 'off' } };
  }
  const enabled = !config.supportsVision;
  return { enabled, config: { ...config, supportsVision: enabled } };
}

async function executePrintSlashCommand(tabId, currentTabId, tabs, scripting, showToast, translate) {
  try {
    const tab = tabId == null ? null : await tabs.get(tabId);
    if (currentTabId !== tabId || !tab?.active) return { skipped: true };
    await scripting.executeScript({
      target: { tabId },
      func: () => window.print(),
    });
    return { ok: true };
  } catch (error) {
    if (currentTabId === tabId) {
      showToast(translate('sp.print.error', { msg: error?.message || 'unknown error' }), { duration: 5000 });
    }
    return { error: error?.message || 'unknown error' };
  }
}

async function parseSlashCommands(text, tabId = currentTabId, options = {}) {
  if (/^\s*\/watch(?:\s|$)/i.test(text) && !/^\s*\/watch\s+--help\s*$/i.test(text)) {
    const watchArgs = parseWatchSlashCommand(text);
    if (!watchArgs.ok) {
      showComposerToast(t('sp.slash.invalid_usage', { usage: WATCH_COMMAND_USAGE }), { duration: 5000 });
      return '';
    }
    try {
      const res = await sendToBackground('create_watch_job', {
        tabId,
        watch: {
          prompt: watchArgs.prompt,
          keep: watchArgs.keep,
          interval_seconds: watchArgs.intervalSeconds,
          beep: watchArgs.beep,
          beep_style: watchArgs.beepStyle,
        },
      });
      if (res?.success === false || res?.ok === false || !res?.scheduledAt) {
        throw new Error(res?.error || 'Could not create watch.');
      }
      if (currentTabId === tabId) {
        addPersistentSlashMessage(res?.deduped
          ? t('sp.watch.exists')
          : t('sp.watch.created', { seconds: watchArgs.intervalSeconds }));
        await refreshScheduledJobs({ tabId });
      }
    } catch (error) {
      if (currentTabId === tabId) {
        addPersistentSlashMessage(t('sp.watch.error', { error: error?.message || 'unknown error' }));
      }
    }
    return '';
  }
  const invocation = parseSlashInvocation(text);
  if (!invocation) return text;
  if (invocation.error || invocation.unsupported) {
    showSlashInvocationError(invocation);
    return '';
  }
  const { command, action, payload, optionValues } = invocation;

  if (action === 'help') {
    addPersistentSlashMessage(systemHtml(buildSlashCommandDetailHtml(command)));
    return '';
  }

  if (command.value === '/prompts') {
    const active = () => tabSwitchTransitionId == null && sameTabId(tabId, currentTabId) && sameTabId(tabId, renderedTabId);
    const tab = await chrome.tabs.get(tabId).catch(() => null);
    if (!active()) return '';
    if (!tab || tab.incognito !== false) {
      showComposerToast(t('sp.prompts.private'));
      return '';
    }
    await openPromptLibrary({
      active, query: payload, toast: message => showComposerToast(message),
      isCommand: value => value.trimStart().startsWith('/') || !!parseTrailingRunCaptureDirective(value),
      insert(value) {
        if (!active() || inputEl.value || isProcessing) return false;
        resetComposerHistoryNavigation(tabId);
        inputEl.value = value;
        inputEl.setSelectionRange(value.length, value.length);
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        inputEl.focus();
        return true;
      },
    });
    return '';
  }

  if (command.value === '/help') {
    addPersistentSlashMessage(systemHtml(buildSlashCommandHelpHtml()));
    return '';
  }

  if (command.value === '/settings') {
    settingsBtn.click();
    return '';
  }

  if (command.value === '/model') {
    if (providerPickerBtn.disabled) await openProvidersSettingsPage();
    else setProviderPickerOpen(true);
    return '';
  }

  if ((command.value === '/screenshot'
      || (command.value === '/record' && action !== 'stop')
      || command.value === '/print')
      && isSelectionGroundedForTab(tabId)) {
    showComposerToast(t('sp.selection_scope.description'), { duration: 5000 });
    return '';
  }

  if (command.value === '/schedule' && action === 'list') {
    const jobs = await refreshScheduledJobs({ tabId });
    if (currentTabId !== tabId) return '';
    addPersistentSlashMessage(visibleScheduledJobs(jobs).length
      ? t('sp.schedule_form.list_refreshed')
      : t('sp.schedule_form.none'));
    return '';
  }

  if (command.value === '/progress') {
    await showProgress(tabId);
    return '';
  }

  if (command.value === '/scratchpad' && action === 'show') {
    await showScratchpad(tabId);
    return '';
  }

  if (command.value === '/memory' && action === 'add') {
    await rememberUserMemory(payload, tabId);
    return '';
  }

  if (command.value === '/memory' && action === 'show') {
    await showUserMemory(tabId);
    return '';
  }

  if (command.value === '/memory' && action === 'forget') {
    await forgetUserMemory(payload, tabId);
    return '';
  }

  if (command.value === '/teach' && action === 'status') {
    await showTeacherModeStatus(tabId);
    return '';
  }

  if (command.value === '/teach' && action === 'start') {
    await startTeacherMode(payload, tabId);
    return '';
  }

  if (command.value === '/teach' && action === 'end') {
    await endTeacherMode(tabId);
    return '';
  }

  if (command.value === '/workflow' && action === 'list') {
    await showSavedWorkflows(tabId);
    return '';
  }

  if (command.value === '/workflow' && action === 'save') {
    await saveLatestWorkflow(payload, tabId);
    return '';
  }

  if (command.value === '/workflow' && action === 'run') {
    await prepareSavedWorkflowRun(payload, tabId);
    return '';
  }

  if (command.value === '/workflow' && action === 'delete') {
    await deleteSavedWorkflow(payload, tabId);
    return '';
  }

  if (command.value === '/workflow' && action === 'export') {
    await exportSavedWorkflow(payload, tabId);
    return '';
  }

  if (command.value === '/workflow' && action === 'import') {
    requestSavedWorkflowFile(tabId);
    return '';
  }

  if (command.value === '/scratchpad' && action === 'append') {
    await editScratchpad(payload, tabId);
    return '';
  }

  if (command.value === '/scratchpad' && action === 'clear') {
    clearScratchpad(tabId);
    return '';
  }

  if (command.value === '/schedule' && action === 'create') {
    await renderScheduleComposer(payload, tabId);
    return '';
  }

  if (command.value === '/allow-api') {
    grantApiMutationsForTab(tabId);
    return payload;
  }

  if (command.value === '/foreground') {
    return payload;
  }

  if (command.value === '/dangerously-skip-permissions') {
    await chrome.storage.local.set({ [PERMISSION_GATE_KEY]: false }).catch(() => {});
    permissionGateStoredOff = true;
    syncAskBeforeConsequential();
    if (options.permissionSkipContext) {
      resolvePendingPermissionPromptForContext(options.permissionSkipContext);
    } else {
      resolvePendingPermissionPromptsForTab(tabId);
    }
    if (currentTabId === tabId) addPersistentSlashMessage(systemHtml(t('sp.permissions.disabled_html')));
    return payload;
  }

  if (command.value === '/compact') {
    const remainder = payload;
    const res = await sendToBackground('compact_conversation', { tabId });
    if (currentTabId !== tabId) return remainder;
    if (res?.ok && res.compacted) {
      addContextCompactedNote({ ...res, manual: true });
    } else if (res?.ok && res.reason === 'busy') {
      showComposerToast(t('sp.compact.busy'), { duration: 5000 });
    } else if (res?.ok) {
      showComposerToast(t('sp.compact.nothing_to_compact'), { duration: 5000 });
    } else {
      showComposerToast(tSystemHtml('sp.compact.failed', { error: res?.error || 'unknown error' }), { duration: 5000 });
    }
    return remainder;
  }

  if (command.value === '/verbose') {
    verboseMode = !verboseMode;
    if (verboseBtn) verboseBtn.classList.toggle('active', verboseMode);
    refreshOpenMessageInfoRows();
    syncProgressDisplayMode();
    await chrome.storage.local.set({ verboseMode }).catch(() => {});
    if (currentTabId !== tabId) return '';
    showComposerToast(systemHtml(verboseMode
      ? t('sp.compact.verbose_on')
      : t('sp.compact.verbose_off')));
    return '';
  }

  if (command.value === '/btw') {
    if (isBtwWindow) {
      showComposerToast(t('sp.slash.btw_disabled'), { duration: 3000 });
      return '';
    }
    await openBtwWindow(tabId, payload || '');
    return '';
  }

  if (command.value === '/reset') {
    const clearingRequestId = localRunRequestIdForTab(tabId);
    let backgroundClearSucceeded = false;
    let shouldRecoverActiveRun = false;
    setConversationClearInProgress(tabId, true);
    try {
      if (isTabProcessing(tabId)) await abortRunForConversationClear(tabId, clearingRequestId);
      await sendToBackground('clear_conversation', { tabId });
      backgroundClearSucceeded = true;
      if (failedConversationClearRecoveryTabs.has(Number(tabId))) {
        finishFailedConversationClearRecovery(tabId, { processing: false });
      }
      suppressRunUpdatesForClearedConversation(tabId, clearingRequestId);
      await renderClearedConversationForTab(tabId);
    } catch (error) {
      if (backgroundClearSucceeded) {
        try {
          // The authoritative conversation is already empty. Retry the cache
          // handoff, then finish the local reset even if that retry still fails.
          await renderClearedConversationForTab(tabId, { allowCacheClearFailure: true });
        } catch (localError) {
          showComposerToast(localError?.message || 'Unable to finish clearing the conversation.', { duration: 7000 });
        }
      } else {
        shouldRecoverActiveRun = true;
        holdFailedConversationClearRecovery(tabId);
        showComposerToast(error?.message || 'Unable to clear the conversation.', { duration: 7000 });
      }
    } finally {
      setConversationClearInProgress(tabId, false);
      if (shouldRecoverActiveRun) await recoverActiveRunAfterFailedConversationClear(tabId);
      else if (backgroundClearSucceeded) await drainQueuedPromptsAfterRunSettles(tabId);
    }
    return '';
  }

  if (command.value === '/print') {
    await executePrintSlashCommand(tabId, currentTabId, chrome.tabs, chrome.scripting, showComposerToast, t);
    return '';
  }

  if (command.value === '/screenshot' && action === 'viewport') {
    try {
      const tab = tabId == null ? null : await chrome.tabs.get(tabId);
      if (currentTabId !== tabId || !tab?.active) return '';
      const res = await sendToBackground('capture_viewport_screenshot', { tabId });
      if (currentTabId !== tabId) return '';
      if (!res?.ok || !res.dataUrl) {
        addPersistentSlashMessage(systemHtml(tSystemHtml('sp.screenshot.error', { msg: res?.error || 'unknown error' })));
        return '';
      }
      const stagedAttachment = await stageScreenshotAttachment(tabId, res.dataUrl, {
        pageUrl: tab.url,
        redactionSnapshotReady: res.redactionSnapshotReady === true,
        redactionSnapshot: res.redactionSnapshot,
        modelRedactionReady: res.modelRedactionReady === true,
        modelDataUrl: res.modelDataUrl,
      });
      if (currentTabId !== tabId) return '';
      addScreenshotResultMessage(res.dataUrl, { pageUrl: tab.url, stagedAttachment });
    } catch (e) {
      if (currentTabId !== tabId) return '';
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.screenshot.error', { msg: e.message })));
    }
    return '';
  }

  if (command.value === '/screenshot' && action === 'full-page') {
    try {
      const pageUrl = tabId == null
        ? ''
        : await chrome.tabs.get(tabId).then(tab => tab?.url || '').catch(() => '');
      const res = await sendToBackground('capture_full_page_screenshot', { tabId });
      if (currentTabId !== tabId) return '';
      if (!res?.ok || !res.dataUrl) {
        addPersistentSlashMessage(systemHtml(tSystemHtml('sp.screenshot.error', { msg: res?.error || 'unknown error' })));
        return '';
      }
      // An enabled privacy pass that could not prepare this capture makes it
      // undeliverable: _applyAttachments rejects a full-page screenshot with no
      // capture-time snapshot. Keep the preview and save button, but do not
      // stage a chip the user would have to remove before sending anything.
      const stagedAttachment = res.redactionUnavailable === true
        ? null
        : await stageScreenshotAttachment(tabId, res.dataUrl, {
          fullPage: true,
          pageUrl,
          captureBounds: res.captureBounds,
          redactionSnapshotReady: res.redactionSnapshotReady === true,
          redactionSnapshot: res.redactionSnapshot,
        });
      if (currentTabId !== tabId) return '';
      addScreenshotResultMessage(res.dataUrl, {
        fullPage: true,
        warning: res.warning,
        pageUrl,
        stagedAttachment,
      });
    } catch (e) {
      if (currentTabId !== tabId) return '';
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.screenshot.error', { msg: e.message })));
    }
    return '';
  }

  if (command.value === '/record' && action === 'stop') {
    const res = await stopRecording({ showAlert: false });
    if (currentTabId !== tabId) return '';
    if (!res?.ok) {
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.error', { error: res?.error || 'unknown' })));
    }
    return '';
  }

  if (command.value === '/record' && action === 'full-screen') {
    await startFullScreenRecording(tabId, {
      showBanner: !optionValues.has('--hide-recording-indicator'),
      transcribeAfter: optionValues.has('--transcribe'),
    });
    return '';
  }

  if (command.value === '/record' && action === 'tab') {
    try {
      const res = await sendToBackground('start_tab_recording', {
        tabId,
        options: {
          video: true,
          mic: true,
          showBanner: true,
          transcribeAfter: optionValues.has('--transcribe'),
        },
      });
      if (currentTabId !== tabId) return '';
      if (!res?.ok) {
        addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.error', { error: res?.error || 'unknown' })));
      } else if (res.state && res.state.hasMic === false && res.state.micError) {
        addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.mic_unavailable', { error: res.state.micError })));
      }
    } catch (e) {
      if (currentTabId !== tabId) return '';
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.error', { error: e.message })));
    }
    return '';
  }

  if (command.value === '/import' && action === 'file') {
    requestConfigurationFile(tabId, { replace: optionValues.has('--replace') });
    return '';
  }

  if (command.value === '/import' && action === 'json') {
    await importConfigurationJson(payload, tabId, { replace: optionValues.has('--replace') });
    return '';
  }

  if (command.value === '/export' && action === 'config') {
    try {
      const res = await sendToBackground('export_config', { locale: getLocale() });
      if (!res?.ok || !res.json) throw new Error(res?.error || 'empty configuration');
      const blob = new Blob([res.json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = `webbrain-config-${Date.now()}.json`;
      document.body.appendChild(a);
      try {
        a.click();
      } finally {
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 7000);
      }
      if (currentTabId === tabId) addPersistentSlashMessage(t('sp.export_config.done'));
    } catch (error) {
      if (currentTabId === tabId) addPersistentSlashMessage(t('sp.export_config.error', { error: error?.message || 'unknown error' }));
    }
    return '';
  }

  if (command.value === '/export' && action === 'traces') {
    let res;
    try {
      res = await sendToBackground('export_traces', { tabId, full: optionValues.has('--full') });
      if (optionValues.has('--full') && res?.ok && res.sessionId) {
        const [store, { exportRecordedSession }] = await Promise.all([
          import('../trace/recorder.js'),
          import('../trace/session-export.js'),
        ]);
        res = { ok: true, ...await exportRecordedSession(store, res.sessionId, chrome.runtime.getManifest().version || '') };
      }
    } catch (e) {
      if (currentTabId === tabId) addPersistentSlashMessage(`${t('sp.export_traces.error')} (${e?.message || e})`);
      return '';
    }
    if (!res?.ok) {
      if (currentTabId === tabId) addPersistentSlashMessage(`${t('sp.export_traces.error')} (${res?.error || 'unknown error'})`);
      return '';
    }
    if (!(res.json || res.markdown) || res.turnCount === 0) {
      if (currentTabId === tabId) addPersistentSlashMessage(
        res.reason === 'no-conversation'
          ? t('sp.export_traces.no_conversation')
          : t('sp.export_traces.none'),
      );
      return '';
    }
    const blob = new Blob([res.json || res.markdown], { type: res.json ? 'application/json' : 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.download = `webbrain-traces-${Date.now()}.${res.json ? 'json' : 'md'}`;
    document.body.appendChild(a);
    try {
      a.click();
    } finally {
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 7000);
    }
    if (currentTabId !== tabId) return '';
    if (res.recordingTruncated) {
      addPersistentSlashMessage(t('sp.export_traces.recording_truncated'));
    } else if (res.partial) {
      addPersistentSlashMessage(t('sp.export_traces.partial'));
    } else if (res.truncated) {
      addPersistentSlashMessage(t('sp.export_traces.truncated'));
    } else {
      addPersistentSlashMessage(t('sp.export_traces.done'));
    }
    return '';
  }

  if (command.value === '/export' && action === 'conversation') {
    const messages = Array.from(messagesEl.querySelectorAll(':scope > .message')).flatMap(msgEl => [
      ...msgEl.querySelectorAll('.slash-command-output'), msgEl,
    ]);
    const webbrainVersion = chrome.runtime.getManifest().version || 'unknown';
    let md = `# WebBrain Conversation\n\n_Exported with WebBrain v${webbrainVersion}_\n\n`;
    for (const msg of messages) {
      const textEl = msg.querySelector('.message-text') || msg.querySelector('.slash-command-text');
      if (!textEl) continue;
      const content = textEl.textContent.trim();
      if (!content) continue;
      if (msg.classList.contains('user')) {
        md += `**You:** ${content}\n\n`;
      } else if (msg.classList.contains('assistant')) {
        md += `**WebBrain:** ${content}\n\n`;
      } else if (msg.classList.contains('system') || msg.classList.contains('slash-command-output')) {
        md += `*${content}*\n\n`;
      }
    }
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.download = `webbrain-chat-${Date.now()}.md`;
    document.body.appendChild(a);
    try {
      a.click();
    } finally {
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 7000);
    }
    addPersistentSlashMessage(t('sp.export.done'));
    return '';
  }

  if (command.value === '/profile') {
    const stored = await chrome.storage.local.get(['profileEnabled', 'profileText']);
    const newState = !stored.profileEnabled;
    await chrome.storage.local.set({ profileEnabled: newState });
    if (currentTabId !== tabId) return '';
    showComposerToast(systemHtml(newState
      ? t('sp.profile.on')
      : t('sp.profile.off')));
    return '';
  }

  if (command.value === '/ask') {
    setMode('ask');
    return payload;
  }

  if (command.value === '/act') {
    const ok = await ensureActMode();
    return ok ? payload : '';
  }

  if (command.value === '/dev') {
    const ok = await ensureDevMode();
    return ok ? payload : '';
  }

  if (command.value === '/plan') {
    setMode('ask');
    return payload ? `Plan the following step by step: ${payload}` : '';
  }

  if (command.value === '/vision') {
    try {
      const { providers, active } = await sendToBackground('get_providers', { includeSidepanelOnly: true });
      const config = providers[active];
      if (config) {
        const toggled = toggledVisionProviderConfig(config.sourceProviderId || active, config);
        await sendToBackground('update_provider', {
          providerId: active,
          config: toggled.config,
        });
        if (currentTabId !== tabId) return '';
        showComposerToast(systemHtml(toggled.enabled
          ? t('sp.vision.on')
          : t('sp.vision.off')));
      }
    } catch (e) {
      if (currentTabId !== tabId) return '';
      showComposerToast(systemHtml(tSystemHtml('sp.vision.error', { msg: e.message })), { duration: 5000 });
    }
    return '';
  }

  showSlashInvocationError({ error: 'invalid-usage', command });
  return '';
}

// Resolve a research shortcut once, against its initiating tab. Send it through
// the same Ask path as the corresponding button, keeping the typed command
// visible and the expanded instructions out of the user's draft and history.
async function researchCommandForDraft({ tabId, text }) {
  const invocation = parseSlashInvocation(parseTrailingRunCaptureDirective(text)?.prompt || text);
  if (!invocation?.command?.research || invocation.action === 'help') return null;
  if (invocation.error) {
    showSlashInvocationError(invocation);
    return false;
  }
  const { command, options, payload } = invocation;
  const paper = command.value === '/paper';
  if (!paper && !payload.trim()) {
    addPersistentSlashMessage(systemHtml(buildSlashCommandDetailHtml(command)));
    return false;
  }
  const tab = paper ? await chrome.tabs.get(tabId).catch(() => null) : null;
  if (!composerSubmissionIsCurrent({ tabId, text }) || !sameTabId(renderedTabId, tabId)) return false;
  if (paper && !tab?.url) {
    showComposerToast(t('sp.page.unavailable'));
    return false;
  }
  const action = createResearchAction({
    command: command.value.slice(1), flag: options[0]?.action || '', input: payload.trim(),
    pageInfo: tab ? { url: tab.url, title: tab.title || '' } : {},
  });
  if (action.error) {
    showComposerToast(t('sp.slash.invalid_usage', { usage: action.error }), { duration: 5000 });
    return false;
  }
  return { ...action, sourceUrl: tab?.url || '' };
}

function modeForMessageText(text) {
  if (isStandaloneWindow) return 'ask';
  const invocation = parseSlashInvocation(text);
  if (invocation?.command?.research) return 'ask';
  if (invocation?.command?.value === '/ask' || invocation?.command?.value === '/plan') return 'ask';
  if (invocation?.command?.value === '/act') return 'act';
  if (invocation?.command?.value === '/dev') return 'dev';
  if (autoModeSelection) return 'auto';
  return agentMode;
}

function reportTrailingRunCaptureError(directive, error, tabId) {
  if (currentTabId !== tabId || renderedTabId !== tabId) return;
  const message = error?.message || String(error || 'unknown error');
  const html = directive?.kind === 'record'
    ? tSystemHtml('sp.record.error', { error: message })
    : tSystemHtml('sp.screenshot.error', { msg: message });
  addPersistentSlashMessage(systemHtml(html));
}

async function startFullScreenRecording(tabId = currentTabId, recordOptions = {}) {
  try {
    const prep = await sendToBackground('prepare_recording_host');
    if (!prep?.ok) {
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.error', { error: prep?.error || 'unknown' })));
      return;
    }
    const res = await sendToBackground('start_display_recording', {
      tabId,
      options: {
        video: true,
        audio: true,
        mic: true,
        showBanner: recordOptions.showBanner !== false,
        transcribeAfter: !!recordOptions.transcribeAfter,
      },
    });
    if (currentTabId !== tabId) return;
    if (!res?.ok) {
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.error', { error: res?.error || 'unknown' })));
      return;
    }
    recordingStartedAt = res.state?.startedAt || Date.now();
    setRecordingUI(true, res.state || {
      source: 'display',
      showBanner: recordOptions.showBanner !== false,
    });
    addPersistentSlashMessage(systemHtml(t(recordOptions.showBanner === false
      ? 'sp.record.full_screen_started_hidden_html'
      : 'sp.record.full_screen_started_html')));
    if (res.state?.hasMic === false && res.state?.micError) {
      addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.mic_unavailable', { error: res.state.micError })));
    }
  } catch (e) {
    if (currentTabId !== tabId) return;
    addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.error', { error: e?.message || 'unknown' })));
  }
}

async function sendMessage(extraChatParams = {}) {
  if (isStandaloneWindow) {
    if (extraChatParams?.workflowId) {
      rejectStandaloneWorkflowRun();
      return false;
    }
    const retryOptions = extraChatParams?.__retry;
    extraChatParams = {
      ...(extraChatParams || {}),
      __mode: 'ask',
      ...(retryOptions ? { __retry: { ...retryOptions, mode: 'ask' } } : {}),
    };
  }
  // A click owns the currently displayed draft and tab, before any asynchronous
  // preference/refresh work. A new draft or competing send revokes that claim.
  const composerSubmission = { tabId: currentTabId, text: inputEl.value.trim() };
  const submissionRenderedTabId = renderedTabId;
  const submissionStartedDuringRun = isProcessing;
  dismissSelectionAskAction();
  const retryOptions = extraChatParams?.__retry || null;
  const automaticDraft = inputEl.queuedComposerSubmission;
  const queuedComposerMessage = extraChatParams?.__queuedComposerMessage
    || (automaticDraft && queuedComposerSubmissionIsCurrent(automaticDraft) ? automaticDraft : null);
  let researchAction = null;
  if (!retryOptions && !isProcessing && !extraChatParams.__agentPrompt && !extraChatParams.contextMenuClaim
      && /^\/(?:paper|lit)(?:\s|$)/i.test(composerSubmission.text)) {
    researchAction = await researchCommandForDraft(composerSubmission);
    if (researchAction === false) return false;
    if (researchAction) {
      extraChatParams = { ...extraChatParams, ...recommendedActionSendParams(researchAction, {
        tabId: composerSubmission.tabId, displayText: composerSubmission.text,
      }) };
    }
  }
  const modeOverride = ['ask', 'act', 'dev'].includes(extraChatParams?.__mode) ? extraChatParams.__mode : null;
  const onContextMenuClaimRejected = typeof extraChatParams?.__onContextMenuClaimRejected === 'function'
    ? extraChatParams.__onContextMenuClaimRejected
    : null;
  const chatExtraParams = { ...(extraChatParams || {}) };
  const researchSource = chatExtraParams.__researchSource;
  delete chatExtraParams.__researchSource;
  const agentPrompt = typeof chatExtraParams.__agentPrompt === 'string'
    ? chatExtraParams.__agentPrompt.trim()
    : '';
  const agentDisplayText = typeof chatExtraParams.__agentDisplayText === 'string'
    ? chatExtraParams.__agentDisplayText.trim()
    : '';
  const rawAgentTabId = Number(chatExtraParams.__agentTabId);
  const agentTabId = Number.isFinite(rawAgentTabId) ? rawAgentTabId : null;
  delete chatExtraParams.__deliveryMode;
  delete chatExtraParams.__queuedComposerMessage;
  delete chatExtraParams.__retry;
  delete chatExtraParams.__mode;
  delete chatExtraParams.__onContextMenuClaimRejected;
  delete chatExtraParams.__agentPrompt;
  delete chatExtraParams.__agentDisplayText;
  delete chatExtraParams.__agentTabId;
  const isWorkflowRun = !!chatExtraParams.workflowId;
  const contextMenuClaim = chatExtraParams.contextMenuClaim;
  let contextMenuClaimOwned = Boolean(contextMenuClaim?.promptId && contextMenuClaim?.claimantId);
  const claimedContextMenuTabId = contextMenuClaimOwned
    ? Number(chatExtraParams.contextMenuClear?.tabId ?? currentTabId)
    : null;
  const releaseOwnedContextMenuClaim = async (
    rejection = { reason: 'panel-hidden', retryAfterMs: 250 },
  ) => {
    if (!contextMenuClaimOwned) return;
    contextMenuClaimOwned = false;
    try {
      await sendToBackground('release_context_menu_prompt_claim', {
        tabId: claimedContextMenuTabId,
        promptId: contextMenuClaim.promptId,
        claimantId: contextMenuClaim.claimantId,
      });
    } catch { /* the durable lease still expires if release fails */ }
    onContextMenuClaimRejected?.(rejection);
  };
  const requestedSourceGrounding = retryOptions?.sourceGrounding ?? chatExtraParams.sourceGrounding;
  const sourceGrounding = normalizeSelectionSourceGrounding(requestedSourceGrounding) || null;
  delete chatExtraParams.sourceGrounding;
  if (sourceGrounding) chatExtraParams.sourceGrounding = sourceGrounding;
  // The shortcut action rides along only on the turn that started the scope,
  // or on an explicit retry of that same turn. Later follow-ups have none: the
  // agent reads the action off the durable selected-text scope instead.
  const requestedSelectionAction = retryOptions?.selectionAction ?? chatExtraParams.selectionAction;
  const selectionAction = sourceGrounding ? normalizeSelectionAction(requestedSelectionAction) : '';
  delete chatExtraParams.selectionAction;
  if (selectionAction) chatExtraParams.selectionAction = selectionAction;
  await composerDeliveryModeReady;
  await waitForVisibleSidePanelStateRefresh();
  // A reopened panel may still be reading the tab's kept mode: never send a
  // message as Auto that the user kept in Ask, Act or Dev.
  await restoreComposerModeBeforeSend(composerSubmission.tabId);
  if (!sameTabId(submissionRenderedTabId, composerSubmission.tabId)
      || !composerSubmissionIsCurrent(composerSubmission, { allowProcessing: submissionStartedDuringRun })) {
    await releaseOwnedContextMenuClaim();
    return false;
  }
  if (queuedComposerMessage && !queuedComposerSubmissionIsCurrent(queuedComposerMessage)) return false;
  if (agentPrompt && (
    !agentDisplayText
    || agentTabId == null
    || !sameTabId(currentTabId, agentTabId)
    || !sameTabId(renderedTabId, agentTabId)
    || inputEl.value.trim() !== agentDisplayText
  )) return false;
  if (agentPrompt && isProcessing) return false;
  if (contextMenuClaimOwned
      && (document.visibilityState === 'hidden'
        || !sameTabId(currentTabId, claimedContextMenuTabId)
        || !sameTabId(renderedTabId, claimedContextMenuTabId))) {
    await releaseOwnedContextMenuClaim();
    return false;
  }
  stopListening();
  let text = inputEl.value.trim();
  const submittedText = text;
  if (!text) {
    if (contextMenuClaimOwned) {
      await releaseOwnedContextMenuClaim({ reason: 'preflight-empty', retryAfterMs: 1_000 });
      return false;
    }
    // Attachments alone cannot start a run and Send stays enabled while idle, so
    // a staged chip with an empty composer would otherwise fail silently.
    if (getPendingAttachmentsForTab(undefined, { create: false }).length) {
      showComposerToast(t('sp.attach.needs_prompt'));
    }
    return;
  }
  if (agentPrompt && !researchAction) text = agentPrompt;
  const tabId = currentTabId;
  if (isConversationClearInProgress(tabId)) {
    await releaseOwnedContextMenuClaim({ reason: 'conversation-clear', retryAfterMs: 1_000 });
    return false;
  }
  if (steeringRequestsByTab.has(Number(tabId))) return false;
  const permissionSkipContext = permissionSkipCommandContextForDraft(tabId, text);
  const requestId = createRunRequestId(tabId);
  if (isAwaitingPlanReviewForTab(tabId)) {
    await releaseOwnedContextMenuClaim({ reason: 'plan-review-pending', retryAfterMs: 1_000 });
    showComposerToast(t('sp.plan.awaiting_review'), { duration: 5000 });
    syncSendButtonState();
    return false;
  }
  if (!retryOptions && !sourceGrounding && !isWorkflowRun && !contextMenuClaimOwned
      && !isProcessing && isAttachmentReadPendingForTab(tabId)) {
    await releaseOwnedContextMenuClaim({ reason: 'attachment-read-pending', retryAfterMs: 1_000 });
    syncSendButtonState();
    return false;
  }
  if (isProcessing) {
    if (contextMenuClaimOwned) {
      await releaseOwnedContextMenuClaim({ reason: 'run-active', retryAfterMs: 1_000 });
      return false;
    }
    if (isOutOfBandSlashDraft(text)) {
      resetComposerHistoryNavigation(tabId);
      saveInputDraftForTab(tabId, '');
      hideSlashCommandAutocomplete();
      inputEl.value = '';
      autoResizeInput();
      syncSendButtonState();
      await parseSlashCommands(text, tabId, { permissionSkipContext });
      if (currentTabId === tabId) {
        if (!inputEl.value.trim() || inputEl.value.trim() === text) {
          inputEl.value = '';
          autoResizeInput();
        }
        syncSendButtonState();
      }
      return true;
    }
    if (text.startsWith('/')) {
      showBusySlashCommandNotice();
      return false;
    }
    if (extraChatParams?.__deliveryMode === 'immediate'
        || (extraChatParams?.__deliveryMode !== 'queue' && composerDeliveryMode === 'steer')) {
      return steerComposerMessage(tabId, text, { fromComposer: true });
    }
    return enqueueQueuedComposerMessage(tabId, text, modeOverride);
  }
  let runCaptureDirective = null;
  if (!retryOptions) {
    if (sourceGrounding
        && !/^\s*\/record\s+--stop(?:\s|$)/i.test(text)
        && /^\s*\/(?:screenshot|record|print)(?:\s|$)/i.test(text)) {
      showComposerToast(t('sp.selection_scope.description'), { duration: 5000 });
      return false;
    }
    if (researchAction && (sourceGrounding || isSelectionGroundedForTab(tabId))) {
      showComposerToast(t('sp.selection_scope.description'), { duration: 5000 });
      return false;
    }
    runCaptureDirective = parseTrailingRunCaptureDirective(text);
    if (runCaptureDirective?.error) {
      showComposerToast(t('sp.slash.invalid_usage', {
        usage: trailingRunCaptureUsage(runCaptureDirective.kind),
      }), { duration: 5000 });
      return false;
    }
    if (runCaptureDirective
        && (sourceGrounding || isSelectionGroundedForTab(tabId))) {
      showComposerToast(t('sp.selection_scope.description'), { duration: 5000 });
      return false;
    }
    if (runCaptureDirective) text = runCaptureDirective.prompt;
    if (researchAction) text = agentPrompt;
  }
  const modeForSend = retryOptions?.mode || modeOverride || modeForMessageText(text);
  if (rejectSelectionScopedMode(modeForSend, tabId, sourceGrounding)) return false;
  const apiMutationsAllowedForSend = retryOptions
    ? !!retryOptions.apiMutationsAllowed
    : isApiMutationsAllowedForTab(tabId) || /^\/allow-api\b/i.test(text);
  const foregroundForSend = retryOptions
    ? !!retryOptions.foreground
    : /^\/foreground\b/i.test(text);
  resetComposerHistoryNavigation(tabId);
  saveInputDraftForTab(tabId, '');
  hideSlashCommandAutocomplete();

  // Clear input early so slash commands don't linger visually.
  let expectedComposerDraft = composerSubmission.text;
  if (!retryOptions && text.startsWith('/')) {
    inputEl.value = '';
    expectedComposerDraft = '';
    autoResizeInput();
    syncSendButtonState();
  }

  // Parse any leading slash command. parseSlashCommands may strip the
  // command from `text` and toggle apiMutationsAllowed as a side effect.
  if (researchAction && !(await recommendedActionSourceStillCurrent(researchAction, tabId))) {
    if (currentTabId === tabId) showComposerToast(t('sp.page.changed'));
    return false;
  }
  if (!retryOptions) text = await parseSlashCommands(text, tabId, { permissionSkipContext });
  let renderToCurrentTab = document.visibilityState !== 'hidden'
    && sameTabId(currentTabId, tabId)
    && sameTabId(renderedTabId, tabId);
  if (!renderToCurrentTab) {
    await releaseOwnedContextMenuClaim();
    if (text && !tabInputDrafts.has(Number(tabId))) saveInputDraftForTab(tabId, agentPrompt ? submittedText : text);
    return false;
  }
  if (!composerSubmissionIsCurrent(composerSubmission, { text: expectedComposerDraft })) {
    saveInputDraftForTab(tabId, inputEl.value);
    await releaseOwnedContextMenuClaim();
    return false;
  }
  // If the entire message was just the slash command, there's nothing
  // left to send to the agent — bail out after the side effect.
  if (!text) {
    await releaseOwnedContextMenuClaim({ reason: 'preflight-empty', retryAfterMs: 1_000 });
    inputEl.value = '';
    autoResizeInput();
    syncSendButtonState();
    return;
  }
  // Automatic follow-ups retain queue ownership through asynchronous preference,
  // visible-state and slash preflight. A newer draft, removed item or competing run must
  // not substitute a different command or consume this item's place in FIFO.
  if (queuedComposerMessage) {
    if (!queuedComposerSubmissionIsCurrent(queuedComposerMessage)) return false;
    removeQueuedComposerMessage(tabId, queuedComposerMessage.id);
    if (inputEl.queuedComposerSubmission === queuedComposerMessage) delete inputEl.queuedComposerSubmission;
  }
  setTabProcessing(tabId, true);
  setTabAbortRequested(tabId, false);
  inputEl.value = '';
  autoResizeInput();
  syncSendButtonState();

  await prepareChatHistoryForTurn(tabId, modeForSend);
  if (isTabAbortRequested(tabId)) {
    await releaseOwnedContextMenuClaim();
    setTabProcessing(tabId, false);
    setTabAbortRequested(tabId, false);
    syncSendButtonState();
    return false;
  }
  renderToCurrentTab = document.visibilityState !== 'hidden'
    && sameTabId(currentTabId, tabId)
    && sameTabId(renderedTabId, tabId);
  if (!renderToCurrentTab) {
    await releaseOwnedContextMenuClaim();
    if (text) saveInputDraftForTab(tabId, agentPrompt ? submittedText : text);
    setTabProcessing(tabId, false);
    setTabAbortRequested(tabId, false);
    syncSendButtonState();
    return false;
  }

  if (contextMenuClaim?.promptId && contextMenuClaim?.claimantId) {
    let renewedClaim = null;
    try {
      renewedClaim = await sendToBackground('claim_context_menu_prompt', {
        tabId,
        promptId: contextMenuClaim.promptId,
        claimantId: contextMenuClaim.claimantId,
      });
    } catch {
      renewedClaim = { claimed: false, reason: 'connection', retryAfterMs: 1_000 };
    }
    contextMenuClaimOwned = renewedClaim?.claimed === true;
    const claimStillVisible = document.visibilityState !== 'hidden'
      && sameTabId(currentTabId, tabId)
      && sameTabId(renderedTabId, tabId);
    if (contextMenuClaimOwned && !claimStillVisible) {
      await releaseOwnedContextMenuClaim();
      setTabProcessing(tabId, false);
      setTabAbortRequested(tabId, false);
      if (sameTabId(currentTabId, tabId)) syncSendButtonState();
      return false;
    }
    if (!renewedClaim?.claimed) {
      onContextMenuClaimRejected?.(renewedClaim || {
        reason: 'claim-lost',
        retryAfterMs: 1_000,
      });
      setTabProcessing(tabId, false);
      setTabAbortRequested(tabId, false);
      if (sameTabId(currentTabId, tabId)) syncSendButtonState();
      return false;
    }
  }

  renderToCurrentTab = document.visibilityState !== 'hidden'
    && sameTabId(currentTabId, tabId)
    && sameTabId(renderedTabId, tabId);
  if (!renderToCurrentTab) {
    await releaseOwnedContextMenuClaim();
    if (text) saveInputDraftForTab(tabId, agentPrompt ? submittedText : text);
    setTabProcessing(tabId, false);
    setTabAbortRequested(tabId, false);
    syncSendButtonState();
    return false;
  }

  let userEl = null;
  let assistantEl = null;
  // Selection/context-menu prompts and saved workflow replay must not inherit
  // attachment chips prepared for a later ordinary chat turn.
  const attachmentsForSend = sourceGrounding || isWorkflowRun || contextMenuClaimOwned
    ? []
    : retryOptions
      ? (Array.isArray(retryOptions.attachments) ? retryOptions.attachments.slice() : [])
      : getPendingAttachmentsForTab(tabId, { create: false }).slice();
  const stagedScreenshotsReady = await markStagedScreenshots(
    chrome.storage.local,
    tabId,
    attachmentsForSend,
    { deliveryState: 'sending', requestId },
  ).catch(() => false);
  if (!stagedScreenshotsReady) {
    await releaseOwnedContextMenuClaim({ reason: 'attachment-persistence', retryAfterMs: 1_000 });
    setTabProcessing(tabId, false);
    setTabAbortRequested(tabId, false);
    if (sameTabId(currentTabId, tabId) && !inputEl.value.trim()) {
      inputEl.value = submittedText;
      saveInputDraftForTab(tabId, submittedText);
      autoResizeInput();
      updateSlashCommandAutocomplete();
    }
    showComposerToast(t('sp.persistence.unavailable'));
    syncSendButtonState();
    return false;
  }
  const retryPayload = {
    text,
    displayText: agentPrompt ? submittedText : text,
    mode: modeForSend,
    apiMutationsAllowed: apiMutationsAllowedForSend,
    foreground: foregroundForSend,
    ...(sourceGrounding ? { sourceGrounding } : {}),
    ...(selectionAction ? { selectionAction } : {}),
    attachments: attachmentsForSend,
  };
  if (renderToCurrentTab) {
    setTabProcessing(tabId, true);
    setTabAbortRequested(tabId, false);
    syncSendButtonState();
    hideRecommendedActions();
    if (!sourceGrounding && !isWorkflowRun && !contextMenuClaimOwned) {
      if (retryOptions) consumePendingAttachmentsForTab(tabId, attachmentsForSend);
      else clearPendingAttachmentsForTab(tabId, { preserveStoredScreenshots: true });
      renderAttachmentPreviews();
    }
    resetChatNavigation();
    userEl = addMessage('user', agentPrompt ? submittedText : text, {
      attachments: attachmentsForSend,
      attachmentState: attachmentsForSend.length ? 'sending' : '',
      ...(sourceGrounding ? { sourceGrounding } : {}),
    });
    startThinkingActivity();
    assistantEl = addMessage('assistant', '');
    assistantEl.dataset.runRequestId = requestId;
    assistantEl.dataset.runMode = modeForSend;
    if (typeof researchSource === 'string'
        || (contextMenuClaimOwned && chatExtraParams.restoreSelectionScope && isClaimVerificationPrompt(text))
        || (retryOptions && /^\/(?:paper|lit)(?:\s|$)/i.test(submittedText))) {
      startResearchSources(assistantEl, researchSource);
    }
    assistantEl.dataset.retryApiMutationsAllowed = apiMutationsAllowedForSend ? 'true' : 'false';
    assistantEl.dataset.retryForeground = foregroundForSend ? 'true' : 'false';
    assistantEl.dataset.retrySourceGrounding = sourceGrounding || '';
    assistantEl.dataset.retrySelectionAction = selectionAction;
    assistantEl.dataset.retryAttachmentCount = String(attachmentsForSend.length);
    if (agentPrompt) assistantEl.dataset.retryAgentPrompt = agentPrompt;
    rememberRetryPayloadForAssistant(assistantEl, retryPayload);
    userEl.dataset.runRequestId = requestId;
    assistantEl.dataset.lastRenderedSeq = '0';
    currentAssistantEl = assistantEl;
    if (beginReadingFirstTurn(userEl, assistantEl)) {
      scrollChatToQuestion({ smooth: false });
    }
  }
  const activePayloadState = createActiveChatPayloadState(retryPayload, requestId);
  activeChatPayloadsByTab.set(tabId, activePayloadState);
  localRunRequestIds.set(tabId, requestId);

  let accepted = false;
  let captureStartFailed = false;
  let contextMenuReservationRejected = false;
  let completedSuccessfully = false;
  let promptEligibleCompletion = false;
  let runEndedByStop = false;
  const selectionGroundedBeforeSend = isSelectionGroundedForTab(tabId);
  if (sourceGrounding) setSelectionGroundedForTab(tabId, true, sourceGrounding);
  // A new literature search uses the existing web-only Ask profile. Normal
  // Ask supplies a live snapshot of the active page before each model call.
  // Keep the same boundary on retries and leave tool-free windows alone.
  const literatureSearch = !isStandaloneWindow && modeForSend === 'ask' && agentPrompt
    && (researchAction?.id?.startsWith('lit-') || (retryOptions && /^\/lit\s/i.test(submittedText)));
  if (assistantEl && literatureSearch) assistantEl.dataset.literatureSearch = 'true';
  try {
    const res = await sendRunWithReconnect('chat_start', {
      tabId,
      requestId,
      text,
      mode: modeForSend,
      locale: getLocale(),
      intentFailureMessage: t('sp.plan.intent_unavailable'),
      apiMutationsAllowed: apiMutationsAllowedForSend,
      foreground: foregroundForSend,
      ...(isStandaloneWindow ? { standaloneChat: true } : {}),
      ...(isTabChat ? { standaloneWebTools: true } : {}),
      ...(literatureSearch ? { standaloneChat: true, standaloneWebTools: true } : {}),
      ...(runCaptureDirective ? {
        runCapture: {
          kind: runCaptureDirective.kind,
          saveAs: runCaptureDirective.saveAs,
        },
      } : {}),
      ...(attachmentsForSend.length ? { attachments: attachmentsForSend } : {}),
      ...chatExtraParams,
      ...standaloneWebgpuRunPayload(),
    });
    applyConversationScopeState(tabId, res);
    if (res?.conversationId) {
      chatHistoryConversationIdsByTab.set(tabId, res.conversationId);
      chatHistoryRecordIdsByTab.set(tabId, res.conversationId);
    }
    accepted = true;
    runEndedByStop = ['stopped', 'cancelled'].includes(res?.runStatus);
    completedSuccessfully = isSuccessfulActCompletion(res);
    promptEligibleCompletion = completedSuccessfully || isSuccessfulAskCompletion(modeForSend, res);
    if (sameTabId(currentTabId, tabId)) renderReturnedQuota(assistantEl, res);
    const returnedPlannerFailure = plannerRequestFailureUpdate(res?.updates);
    if (returnedPlannerFailure
        && renderToCurrentTab
        && currentTabId === tabId
        && !isTabAbortRequested(tabId)
        && !clearedConversationRunRequestIds.has(requestId)) {
      renderPlannerRequestFailure(assistantEl, returnedPlannerFailure.data, retryPayload);
    }
    const returnedErrorUpdate = Array.isArray(res?.updates)
      ? res.updates.find(u => u?.type === 'error')
      : null;
    if (returnedErrorUpdate
        && renderToCurrentTab
        && currentTabId === tabId
        && !isTabAbortRequested(tabId)
        && !clearedConversationRunRequestIds.has(requestId)) {
      renderAgentErrorUpdate(returnedErrorUpdate.data, tabId, requestId, {
        submittedTurnDurable: res.submittedTurnDurable,
      });
    }

    // An unsupported-attachment rejection never records the turn in history;
    // the agent signals it via a structured 'attachment_rejected' update (not
    // by matching the error copy, which could false-positive on a genuine
    // assistant answer). We optimistically cleared the chips on send, so
    // re-add them here — otherwise "switch providers and try again" is
    // impossible without re-picking every file.
    const attachmentsRejected = attachmentsForSend.length
      && res?.updates?.some(u => u?.type === 'attachment_rejected');
    if (attachmentsRejected) {
      setMessageAttachmentState(userEl, 'not-sent');
      await persistMessageAttachmentState(tabId, userEl);
      await restorePendingAttachmentsForTab(tabId, attachmentsForSend);
      // Restore the prompt only if the user hasn't started typing a new one
      // while the rejected turn was in flight.
      if (currentTabId === tabId && !inputEl.value.trim()) {
        inputEl.value = agentPrompt ? submittedText : text;
        saveInputDraftForTab(tabId, agentPrompt ? submittedText : text);
        autoResizeInput();
        updateSlashCommandAutocomplete();
      }
    } else if (attachmentsForSend.length) {
      const deliveryState = res?.submittedTurnDurable === true ? 'included' : 'unknown';
      // Only a confirmed inclusion may delete the durable pixels. An
      // unconfirmed turn most likely never reached history, and this record is
      // the only copy left, so hand it back to the composer exactly as
      // reconcilePersistedStagedScreenshots does on the reconnect path. The
      // message card keeps its "delivery not confirmed" marker either way.
      if (deliveryState === 'included') {
        await removePersistedStagedAttachments(tabId, attachmentsForSend);
      } else {
        await restorePendingAttachmentsForTab(tabId, attachmentsForSend);
      }
      setMessageAttachmentState(userEl, deliveryState);
      await persistMessageAttachmentState(tabId, userEl);
    }

    if (renderToCurrentTab && currentTabId === tabId && isTabAbortRequested(tabId)) {
      // Agent was stopped — show what we got so far
      const textEl = assistantEl?.querySelector('.message-text');
      if (textEl && !textEl.textContent.trim()) {
        textEl.innerHTML = t('sp.stopped_by_user_html');
        addMessageCopyButton(assistantEl);
      }
    } else if (renderToCurrentTab && currentTabId === tabId && res?.content && assistantEl
        && !(assistantEl.querySelector('.plan-review-expired')
          && isPlanReviewTimeoutTerminal(res.content))) {
      const textEl = assistantEl.querySelector('.message-text');
      if (textEl && parseCostAllowanceError(res.content)) {
        if (!textEl.classList.contains('cost-allowance-error')) {
          renderCostAllowanceError(textEl, res.content, modeForSend, {
            submittedTurnDurable: res.submittedTurnDurable,
            retryPayload,
          });
        }
        addMessageCopyButton(assistantEl);
      } else if (textEl && (getStreamedAssistantText(textEl) === String(res.content)
          || (textEl.dataset.responseIncomplete === 'true' && (res.askOutcome || isSuccessfulAskCompletion(modeForSend, res))))) {
        renderAssistantTextUpdate(assistantEl, res.content);
      } else if (textEl && !textEl.textContent.trim()) {
        if (!renderCostAllowanceError(textEl, res.content, modeForSend, {
              submittedTurnDurable: res.submittedTurnDurable,
              retryPayload,
            })
            && !renderSubscribeError(textEl, res.content, modeForSend)) {
          textEl.innerHTML = formatMarkdown(res.content, { recoverNestedMarkdown: true });
        }
        addMessageCopyButton(assistantEl);
      }
    }
  } catch (e) {
    if (clearedConversationRunRequestIds.has(requestId)
        || conversationClearFollowerCancellationRequestIds.has(requestId)) return accepted;
    reconcileFailedSelectionGroundedStart(tabId, {
      sourceGrounding,
      selectionGroundedBeforeSend,
      accepted,
    });
    captureStartFailed = !!runCaptureDirective
      && String(e?.message || '').startsWith(RUN_CAPTURE_START_ERROR_PREFIX);
    contextMenuReservationRejected = e?.code === 'context-menu-reservation-rejected';
    if (contextMenuReservationRejected) {
      const rejection = {
        reason: e.reason || 'claim-lost',
        leaseExpiresAt: e.leaseExpiresAt,
        retryAfterMs: e.retryAfterMs || 1_000,
      };
      if (contextMenuClaimOwned) await releaseOwnedContextMenuClaim(rejection);
      else onContextMenuClaimRejected?.(rejection);
      userEl?.remove();
      assistantEl?.remove();
      if (currentAssistantEl === assistantEl) currentAssistantEl = null;
      await restorePendingAttachmentsForTab(tabId, attachmentsForSend);
    } else if (captureStartFailed) {
      const message = String(e?.message || '').slice(RUN_CAPTURE_START_ERROR_PREFIX.length);
      reportTrailingRunCaptureError(runCaptureDirective, new Error(message), tabId);
      await restorePendingAttachmentsForTab(tabId, attachmentsForSend);
      if (renderToCurrentTab && currentTabId === tabId) {
        userEl?.remove();
        assistantEl?.remove();
        if (currentAssistantEl === assistantEl) currentAssistantEl = null;
        if (!inputEl.value.trim()) {
          inputEl.value = submittedText;
          saveInputDraftForTab(tabId, submittedText);
          autoResizeInput();
          updateSlashCommandAutocomplete();
        }
        syncSendButtonState();
      }
    } else {
      if (attachmentsForSend.length) {
        const deliveryUnknown = isBackgroundConnectionError(e);
        setMessageAttachmentState(userEl, deliveryUnknown ? 'unknown' : 'not-sent');
        await persistMessageAttachmentState(tabId, userEl);
        // Neither outcome is a confirmed inclusion, so the durable pixels stay
        // recoverable. A torn-down service worker is precisely when this record
        // is the only copy the user has left.
        await restorePendingAttachmentsForTab(tabId, attachmentsForSend);
      }
      if (renderToCurrentTab
          && currentTabId === tabId
          && !isTabAbortRequested(tabId)
          && !clearedConversationRunRequestIds.has(requestId)) {
        renderAgentErrorUpdate({ message: e.message, quota: e.quota }, tabId, requestId);
      }
    }
  } finally {
    const ownsRunState = localRunRequestIds.get(tabId) === requestId;
    if (ownsRunState) localRunRequestIds.delete(tabId);
    cancelledRunRecoveryRequestIds.delete(requestId);
    conversationClearFollowerCancellationRequestIds.delete(requestId);
    if (activeChatPayloadsByTab.get(tabId) === activePayloadState) {
      scheduleActiveChatPayloadCleanup(tabId, activePayloadState);
    }
    clearAssistantTextStreamState(assistantEl);
    if (!ownsRunState) return accepted;
    if (renderToCurrentTab && currentTabId === tabId) finalizeSteps(assistantEl);
    // Chime the user when the agent finishes. We play on both success and
    // error completion — anything that wasn't an explicit user abort. The
    // sound is what takes them from "glance back at the tab" to "know it's
    // done" without having to sit and watch the sidebar.
    const wasAborted = isTabAbortRequested(tabId);
    setTabProcessing(tabId, false);
    setTabAbortRequested(tabId, false);
    if (renderToCurrentTab && currentTabId === tabId) {
      syncSendButtonState();
      hideActivity();
    }
    if (currentAssistantEl === assistantEl) currentAssistantEl = null;
    if (renderToCurrentTab && currentTabId === tabId) scrollToBottom();
    if (renderToCurrentTab && renderedTabId === tabId) await flushRenderedTabChat();
    if (renderToCurrentTab && renderedTabId === tabId) await flushChatHistorySnapshot(tabId, { refreshTabInfo: true });
    if (renderToCurrentTab && !wasAborted && !captureStartFailed && !contextMenuReservationRejected) {
      notifyCompletion({
        storeReviewSuccess: currentTabId === tabId && promptEligibleCompletion,
      });
    }
    if (renderToCurrentTab && currentTabId === tabId) refreshRecommendedActions();
    if (wasAborted || runEndedByStop) holdQueuedComposerMessages(tabId);
    await drainQueuedPromptsAfterRunSettles(tabId);
  }
  return accepted;
}

// ─── Tab Recorder (v7.4) ────────────────────────────────────────────
// State: idle ↔ recording. Slash commands flip the panel into recording mode
// via background broadcasts. Both capture paths show the banner Stop button by
// default; full-screen recording can hide it explicitly. The visible banner
// timer is driven off recordingState.startedAt (received from background), so
// it survives remount.

let recordingTimerInterval = null;
let recordingStartedAt = null;
let recordingActive = false;
let recordingShowsBanner = false;
let recordingEscapeArmedUntil = 0;
const RECORDING_DOUBLE_ESCAPE_MS = 1400;

function formatRecordTimer(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function shouldShowRecordingBanner(state) {
  return state?.showBanner !== false;
}

function setRecordingUI(active, state = null) {
  recordingActive = !!active;
  recordingShowsBanner = !!active && shouldShowRecordingBanner(state || {});
  recordingEscapeArmedUntil = 0;
  if (recordingBanner) recordingBanner.classList.toggle('hidden', !recordingShowsBanner);
  if (active) {
    if (!recordingTimerInterval) {
      recordingTimerInterval = setInterval(() => {
        if (recordingStartedAt) {
          const elapsed = Date.now() - recordingStartedAt;
          if (recordingShowsBanner && recordingTimerEl) {
            recordingTimerEl.textContent = formatRecordTimer(elapsed);
          }
        }
      }, 1000);
    }
    if (recordingShowsBanner && recordingTimerEl && recordingStartedAt) {
      recordingTimerEl.textContent = formatRecordTimer(Date.now() - recordingStartedAt);
    } else if (recordingTimerEl) {
      recordingTimerEl.textContent = '00:00';
    }
  } else {
    if (recordingTimerInterval) {
      clearInterval(recordingTimerInterval);
      recordingTimerInterval = null;
    }
    if (recordingTimerEl) recordingTimerEl.textContent = '00:00';
    recordingStartedAt = null;
    recordingActive = false;
    recordingShowsBanner = false;
    recordingEscapeArmedUntil = 0;
  }
}

async function hydrateRecordingFromBackground() {
  try {
    const res = await sendToBackground('get_recording_state');
    if (res?.state?.active) {
      recordingStartedAt = res.state.startedAt;
      setRecordingUI(true, res.state);
    } else {
      setRecordingUI(false);
    }
  } catch { /* background not ready yet, ignore */ }
}

async function stopRecording(options = {}) {
  const showAlert = options?.showAlert !== false;
  if (recordingStopBtn) recordingStopBtn.disabled = true;
  try {
    const res = await sendToBackground('stop_tab_recording');
    // Always tear down the banner. Whether the stop saved a file, cleared a
    // stale/orphaned recording, or failed outright, the user pressed Stop —
    // the banner must go away so they're never trapped (see the stuck-for-hours
    // report). Errors are surfaced but no longer block the UI from clearing.
    setRecordingUI(false);
    if (!res?.ok) {
      if (showAlert) alert(t('sp.record.error', { error: res?.error || 'unknown' }));
    }
    return res;
  } catch (e) {
    setRecordingUI(false);
    if (showAlert) alert(t('sp.record.error', { error: e?.message || 'unknown' }));
    return { ok: false, error: e?.message || 'unknown' };
  } finally {
    if (recordingStopBtn) recordingStopBtn.disabled = false;
  }
}

if (recordingStopBtn) recordingStopBtn.addEventListener('click', stopRecording);

// Hydrate on panel boot — the agent may have started a recording before
// this panel even mounted (Cmd+T to a new tab, then switch back).
hydrateRecordingFromBackground();

// --- Listen for Agent Updates ---

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.target !== 'sidepanel'
      || msg.action !== 'user_memory_created'
      || document.visibilityState === 'hidden') return;
  showComposerToast(t('sp.memory.remembered'), { duration: 3200, effect: 'memory' });
});

chrome.runtime.onMessage.addListener((msg) => {
  if (!isStandaloneWindow || !['webgpu-text-download-state', 'apocalypse-mode-state'].includes(msg?.type)) return;
  void refreshStandaloneWebgpuStatus();
});

// Recorder broadcasts — independent of the per-tab agent_update flow.
// These are intentionally NOT scoped by tabId because the recording banner
// is global (a panel on any tab in the window should reflect that a record
// is in progress on tab X).
// Holds the latest finished recording result (filename + optional
// transcript) so Phase 3's "Summarize" CTA can read it.
let lastRecordingResult = null;
let lastTranscript = null;

function focusComposerFromHandoff() {
  if (!inputEl) return;
  const focusNow = () => {
    if (!inputEl || inputEl.disabled || document.visibilityState === 'hidden') return;
    try { window.focus(); } catch { /* ignore */ }
    inputEl.focus();
    const end = inputEl.value.length;
    try { inputEl.setSelectionRange(end, end); } catch { /* ignore */ }
  };
  focusNow();
  requestAnimationFrame(focusNow);
  setTimeout(focusNow, 120);
}

const consumedOverlayHandoffIds = new Map();

// The setup screens cover Stop. Keep the draft and require a fresh mic click
// after setup rather than starting a recording behind either screen.
function canStartPanelDictation(tabId) {
  return sameTabId(currentTabId, tabId) && !document.hidden
    && !document.querySelector('#pin-coachmark:not(.hidden), #onboarding:not(.hidden)');
}

function applyOverlaySidePanelHandoff(handoff, tabId = currentTabId) {
  if (!handoff || typeof handoff !== 'object' || !inputEl) return false;
  if (handoff.reviewDictationAt && (isBtwWindow || isTabChat || document.hidden)) return false;
  if (tabId != null && !sameTabId(currentTabId, tabId)) return false;
  const handoffId = String(handoff.id || '');
  const previous = consumedOverlayHandoffIds.get(handoffId);
  const receipt = { revision: handoff.draftRevision || 0 };
  if (previous && previous.revision >= receipt.revision) return false;
  if (handoffId) {
    consumedOverlayHandoffIds.set(handoffId, receipt);
    if (consumedOverlayHandoffIds.size > 60) {
      consumedOverlayHandoffIds.delete(consumedOverlayHandoffIds.keys().next().value);
    }
  }

  const commandText = typeof handoff.commandText === 'string' ? handoff.commandText.trim() : '';
  const draftText = typeof handoff.draftText === 'string' ? handoff.draftText : '';

  if (handoff.reviewDictationAt) {
    // Only revise the exact span previously transferred by this overlay.
    // Text typed in the panel before or after that span belongs to the user.
    const value = inputEl.value;
    const replace = previous?.text && value.startsWith(previous.text, previous.start);
    const start = replace ? previous.start : value.length;
    const prefix = value.slice(0, start);
    const suffix = replace ? value.slice(start + previous.text.length) : '';
    const text = (draftText && prefix && !/\s$/.test(prefix) ? ' ' : '') + draftText;
    if (receipt.revision) Object.assign(receipt, { start, text });
    if (text || replace) {
      inputEl.value = prefix + text + suffix;
      handleInput();
    }
    focusComposerFromHandoff();
    // Keep a delayed draft, but never reopen a consent dialog on a later visit.
    if (canStartPanelDictation(tabId) && Date.now() - handoff.reviewDictationAt < 10000) {
      dictation?.reviewConsent();
    }
    return true;
  }

  if (commandText && handoff.autoSubmit === true) {
    resetComposerHistoryNavigation(currentTabId);
    inputEl.value = commandText;
    autoResizeInput();
    syncSendButtonState();
    hideSlashCommandAutocomplete();
    const runCommand = async () => {
      if ((tabId != null && !sameTabId(currentTabId, tabId)) || !inputEl || inputEl.disabled) return;
      try {
        await sendMessage();
      } finally {
        const ae = document.activeElement;
        const insideOtherField = ae
          && ae !== inputEl
          && ae !== document.body
          && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName);
        if (!insideOtherField) focusComposerFromHandoff();
      }
    };
    setTimeout(() => { void runCommand(); }, 40);
    return true;
  }

  if (commandText) {
    resetComposerHistoryNavigation(currentTabId);
    inputEl.value = commandText;
    autoResizeInput();
    syncSendButtonState();
    hideSlashCommandAutocomplete();
    focusComposerFromHandoff();
    return true;
  }

  if (draftText) {
    resetComposerHistoryNavigation(currentTabId);
    inputEl.value = draftText;
    autoResizeInput();
    syncSendButtonState();
    focusComposerFromHandoff();
    if (draftText.trimStart().startsWith('/')) {
      updateSlashCommandAutocomplete();
      setTimeout(() => {
        if (inputEl && inputEl.value.trimStart().startsWith('/')) {
          updateSlashCommandAutocomplete();
        }
      }, 130);
    }
    return true;
  }

  focusComposerFromHandoff();
  return true;
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.target !== 'sidepanel' || !['focus_composer', 'start_dictation', 'overlay_handoff'].includes(msg.action)) return;
  if (msg.tabId != null && !sameTabId(currentTabId, msg.tabId)) return;
  // During a tab switch the composer still belongs to the previous tab.
  // restoreActiveRunState takes the pending handoff after the new draft is in place.
  if (msg.handoff?.reviewDictationAt && !sameTabId(renderedTabId, msg.tabId)) return;
  if (Array.isArray(msg.overlayTurns) && msg.overlayTurns.length) {
    hydrateOverlayTurnsIntoPanel(msg.overlayTurns);
  }
  if (msg.action === 'overlay_handoff' && msg.handoff) {
    applyOverlaySidePanelHandoff(msg.handoff, msg.tabId);
    return;
  }
  focusComposerFromHandoff();
  if (msg.action === 'start_dictation' && canStartPanelDictation(msg.tabId)) {
    setTimeout(() => {
      if (canStartPanelDictation(msg.tabId)) dictation?.toggle?.();
    }, 120);
  }
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.target !== 'sidepanel' || msg.action !== 'context_menu_prompt') return;
  acceptContextMenuPrompt(msg.prompt || msg);
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.target !== 'sidepanel'
      || msg.action !== 'tab_chat_handoff_request'
      || String(msg.ownerId || '') !== tabChatHandoffOwnerId) return;
  const respond = () => {
    const snapshot = lastVisibleTabChatSnapshot;
    if (!snapshot || !sameTabId(snapshot.tabId, msg.tabId)
        || tabChatHandoffGenerations.get(Number(msg.tabId)) !== Number(msg.generation)) {
      sendResponse({ ok: false });
      return;
    }
    sendResponse({
      ok: true,
      tabId: Number(snapshot.tabId),
      ownerId: tabChatHandoffOwnerId,
      generation: Number(msg.generation),
      html: snapshot.html,
    });
  };
  if (historyRecoveryTabs.has(Number(msg.tabId))) {
    void waitForHistoryRecovery(msg.tabId).then(respond);
    return true;
  }
  respond();
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.target !== 'sidepanel'
      || msg.action !== 'tab_chat_cleared') return;
  if (msg.clearedContextMenuPromptId) {
    clearQueuedForTab(msg.tabId, { promptId: msg.clearedContextMenuPromptId });
  }
  if (msg.handoffOwnerId === tabChatHandoffOwnerId
      || document.visibilityState === 'hidden'
      || isConversationClearInProgress(msg.tabId)
      || !sameTabId(currentTabId, msg.tabId)) return;
  tabChats.delete(Number(msg.tabId));
  if (lastVisibleTabChatSnapshot
      && sameTabId(lastVisibleTabChatSnapshot.tabId, msg.tabId)) {
    lastVisibleTabChatSnapshot = null;
  }
  requestVisibleSidePanelStateRefresh();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    visibleStateRefreshPending = false;
    // This document was authoritative immediately before it became hidden.
    // Bypass the hidden-writer guard exactly once so the next visible panel
    // cannot restore the older pre-debounce storage snapshot.
    const snapshot = lastVisibleTabChatSnapshot;
    if (snapshot && persistTimer && sameTabId(persistTimerTabId, snapshot.tabId)) {
      clearTimeout(persistTimer);
      persistTimer = null;
      persistTimerTabId = null;
    }
    if (snapshot) {
      persistTabChat(snapshot.tabId, snapshot.html, { allowHidden: true }).catch(() => {});
    }
    return;
  }
  requestVisibleSidePanelStateRefresh();
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.target !== 'sidepanel' || msg.action !== 'context_menu_tab_navigated') return;
  clearQueuedForTab(msg.tabId);
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.target !== 'sidepanel' || msg.action !== 'recording_update') return;
  if (msg.event === 'started') {
    recordingStartedAt = msg.state?.startedAt || Date.now();
    setRecordingUI(true, msg.state || {});
  } else if (msg.event === 'saving') {
    // Capture has stopped; browser is still committing the file to disk.
    setRecordingUI(false);
    showRecordingStatus(t('sp.record.saving'));
  } else if (msg.event === 'saved') {
    // Prior session finished saving. Host normally blocks concurrent starts, so
    // this is defensive for a live banner from another path.
    lastRecordingResult = msg.result || null;
    if (lastRecordingResult && lastRecordingResult.ok === false) {
      showRecordingStatus(
        t('sp.record.error', { error: lastRecordingResult.error || 'unknown' }),
        { autoHide: 8000 }
      );
    } else if (lastRecordingResult?.filename) {
      showRecordingStatus(t('sp.record.saved', { filename: lastRecordingResult.filename }), { autoHide: 6000 });
    }
  } else if (msg.event === 'stopped') {
    setRecordingUI(false);
    lastRecordingResult = msg.result || null;
    if (lastRecordingResult && lastRecordingResult.ok === false) {
      // The recorder couldn't be finalized (lost/evicted recorder, or a
      // MediaRecorder/download error). host.js still cleared the stuck state,
      // but no .webm was saved — surface that instead of silently dropping it.
      showRecordingStatus(
        t('sp.record.error', { error: lastRecordingResult.error || 'unknown' }),
        { autoHide: 8000 }
      );
    } else if (lastRecordingResult?.transcribeAfter) {
      showRecordingStatus(t('sp.record.transcribing'));
    } else if (lastRecordingResult?.filename) {
      showRecordingStatus(t('sp.record.saved', { filename: lastRecordingResult.filename }), { autoHide: 6000 });
    }
  } else if (msg.event === 'transcribing') {
    showRecordingStatus(t('sp.record.transcribing'));
  } else if (msg.event === 'transcribed') {
    if (msg.result?.ok) {
      lastTranscript = msg.result.text || null;
      showRecordingStatus(
        t('sp.record.transcribed', { filename: msg.result.transcriptFilename || 'transcript.txt' }),
        { autoHide: 8000, summarizable: true }
      );
    } else {
      showRecordingStatus(t('sp.record.transcribe_failed', { error: msg.result?.error || 'unknown' }), { autoHide: 8000 });
    }
  }
});

// Minimal status strip just below the (now-hidden) recording banner.
// Carries post-recording notifications: saved path, "transcribing…",
// "transcript ready" + optional Summarize CTA (Phase 3).
function showRecordingStatus(text, opts = {}) {
  let el = document.getElementById('recording-status');
  if (!el) {
    el = document.createElement('div');
    el.id = 'recording-status';
    el.className = 'recording-status';
    const banner = document.getElementById('recording-banner');
    if (banner && banner.parentNode) {
      banner.parentNode.insertBefore(el, banner.nextSibling);
    } else {
      document.body.appendChild(el);
    }
  }
  el.innerHTML = ''; // reset
  const span = document.createElement('span');
  span.textContent = text;
  el.appendChild(span);
  if (opts.summarizable && lastTranscript) {
    const btn = document.createElement('button');
    btn.textContent = t('sp.record.summarize');
    btn.className = 'btn-summarize-recording';
    btn.addEventListener('click', () => summarizeLastTranscript());
    el.appendChild(btn);
  }
  el.classList.remove('hidden');
  if (opts.autoHide) {
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => el.classList.add('hidden'), opts.autoHide);
  }
}

// Phase 3 placeholder — wired below when we add the summarize message
// handoff. Defined here so showRecordingStatus can reference it.
function summarizeLastTranscript() {
  if (!lastTranscript) return;
  // The sidepanel's send-message path expects a user-typed string. Drop the
  // transcript in as if the user pasted it with a summary instruction.
  const prompt =
    `I just recorded a tab. Here is the Whisper transcript — please summarize it ` +
    `in 5-8 bullet points and extract any action items, decisions, and open ` +
    `questions. Be concise.\n\n----- TRANSCRIPT -----\n${lastTranscript}\n----- END TRANSCRIPT -----`;
  if (inputEl) {
    inputEl.value = prompt;
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (sendBtn) sendBtn.click();
}

function ensureCurrentRunAssistant(msg) {
  if (!msg?.requestId) return currentAssistantEl;
  const requestId = String(msg.requestId);
  let assistantEl = messagesEl.querySelector(`.message.assistant[data-run-request-id="${CSS.escape(requestId)}"]`);
  if (!assistantEl && currentAssistantEl
      && (!currentAssistantEl.dataset.runRequestId || currentAssistantEl.dataset.runRequestId === requestId)) {
    assistantEl = currentAssistantEl;
  }
  if (!assistantEl) {
    resetChatNavigation();
    assistantEl = addMessage('assistant', '');
  }
  assistantEl.dataset.runRequestId = requestId;
  if (msg.runId) assistantEl.dataset.runId = String(msg.runId);
  currentAssistantEl = assistantEl;
  return assistantEl;
}

function localRunRequestIdForTab(tabId) {
  return String(
    localRunRequestIds.get(Number(tabId))
      || (sameTabId(currentTabId, tabId) ? currentAssistantEl?.dataset?.runRequestId : '')
      || '',
  );
}

function suppressRunUpdatesForClearedConversation(tabId, requestId = localRunRequestIdForTab(tabId)) {
  requestId = String(requestId || '');
  if (!requestId) return;
  // Runtime messages are delivered asynchronously. Keep recently cleared
  // request IDs so a terminal update already queued by the background cannot
  // recreate an assistant bubble after the empty conversation is rendered.
  clearedConversationRunRequestIds.delete(requestId);
  clearedConversationRunRequestIds.add(requestId);
  if (localRunFollowers.get(Number(tabId))?.requestId === requestId) {
    cancelledRunRecoveryRequestIds.add(requestId);
    conversationClearFollowerCancellationRequestIds.add(requestId);
  }
  if (localRunRequestIds.get(Number(tabId)) === requestId) {
    localRunRequestIds.delete(Number(tabId));
  }
  while (clearedConversationRunRequestIds.size > 100) {
    clearedConversationRunRequestIds.delete(clearedConversationRunRequestIds.values().next().value);
  }
}

function isPlanReviewTimeoutTerminal(content) {
  return String(content || '').trim() === 'Task cancelled — plan was not approved.';
}

function expirePlanReviewCards({
  tabId = currentTabId,
  planId = '',
  requestId = '',
  runId = '',
  retryPayload = null,
} = {}) {
  for (const card of messagesEl.querySelectorAll('.plan-review-card')) {
    if (tabId != null && String(card.dataset.tabId || '') !== String(tabId)) continue;
    if (planId && String(card.dataset.planId || '') !== String(planId)) continue;
    if (requestId && card.dataset.runRequestId && card.dataset.runRequestId !== String(requestId)) continue;
    if (runId && card.dataset.runId && card.dataset.runId !== String(runId)) continue;

    setPlanReviewAwaiting(tabId, false);
    card.classList.add('plan-reviewed', 'plan-review-expired');
    card.dataset.planResolution = 'timeout';
    // Skip the timeout footer: a repeat expire pass (journal replay, panel
    // reopen) must not disable the Retry button an earlier pass appended.
    card.querySelectorAll('button, textarea').forEach(el => {
      if (el.closest('.plan-review-timeout-footer')) return;
      el.disabled = true;
    });
    card.querySelectorAll('[draggable="true"]').forEach(el => { el.draggable = false; });
    card.querySelector('.plan-review-view')?.setAttribute('inert', '');

    const assistantEl = card.closest('.message.assistant');
    const textEl = assistantEl?.querySelector('.message-text');
    if (textEl && !textEl.querySelector('.plan-review-timeout-history-note')) {
      // extractChatHistoryMessages drops assistant messages whose .message-text
      // is empty, and every path that would render the terminal cancellation
      // suppresses it once the card is expired. Without a marker the turn
      // disappears from saved and exported history. The marker cannot wait for
      // that text either: _waitForPlanReview emits plan_resolved before its
      // caller returns the string, so on a live timeout the text is still empty
      // here and only the restore path ever sees it.
      const historyNote = document.createElement('span');
      historyNote.className = 'plan-review-timeout-history-note';
      historyNote.textContent = t('sp.plan.timed_out');
      if (isPlanReviewTimeoutTerminal(textEl.textContent)) {
        textEl.replaceChildren(historyNote);
        assistantEl.querySelector('.msg-copy-btn')?.remove();
        assistantEl.querySelector('.msg-share-btn')?.remove();
        assistantEl.querySelector('.pa-evidence')?.remove();
        assistantEl.querySelector('.message-actions')?.remove();
      } else {
        // Anything already streamed before the plan card is real output; keep it.
        textEl.appendChild(historyNote);
      }
    }

    let footer = card.querySelector('.plan-review-timeout-footer');
    if (!footer) {
      footer = document.createElement('div');
      footer.className = 'plan-review-timeout-footer';
      footer.setAttribute('role', 'status');

      const title = document.createElement('div');
      title.className = 'plan-review-timeout-title';
      title.textContent = t('sp.plan.timed_out');

      const hint = document.createElement('div');
      hint.className = 'plan-review-timeout-hint';
      hint.textContent = t('sp.plan.timed_out_hint');

      footer.append(title, hint);
      card.appendChild(footer);
    }

    let retryBtn = footer.querySelector('.plan-review-retry');
    if (!retryBtn && retryPayload?.text) {
      retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'plan-review-retry';
      retryBtn.textContent = t('sp.retry');
      retryBtn.title = t('sp.retry');
      retryBtn.setAttribute('aria-label', t('sp.retry'));
      if (configureRetryButton(retryBtn, retryPayload)) footer.appendChild(retryBtn);
    } else if (retryBtn) {
      // Restored from persisted HTML, where an earlier disabled state may have
      // been serialized along with the button.
      retryBtn.disabled = false;
      bindErrorRetryButton(retryBtn);
    }
  }
}

function invalidatePlanReviewCards({ tabId = currentTabId, planId = '', requestId = '', runId = '', remove = true } = {}) {
  for (const card of messagesEl.querySelectorAll('.plan-review-card')) {
    if (tabId != null && String(card.dataset.tabId || '') !== String(tabId)) continue;
    if (planId && String(card.dataset.planId || '') !== String(planId)) continue;
    if (requestId && card.dataset.runRequestId && card.dataset.runRequestId !== String(requestId)) continue;
    if (runId && card.dataset.runId && card.dataset.runId !== String(runId)) continue;
    setPlanReviewAwaiting(tabId, false);
    if (remove && card.classList.contains('plan-review-expired')) continue;
    if (remove) card.remove();
    else {
      card.classList.add('plan-reviewed');
      card.querySelectorAll('button, textarea').forEach(el => { el.disabled = true; });
    }
  }
}

function handleAgentUpdateMessage(msg) {
  if (msg.type === 'conversation_scope') {
    applyConversationScopeState(msg.tabId, msg.data);
    return;
  }
  if (msg.type === 'scheduled_job') {
    handleScheduledJobEvent(msg.data, msg.tabId).catch((err) => {
      console.warn('[WebBrain] failed to handle scheduled job event:', err);
    });
    return;
  }

  if (msg.requestId && clearedConversationRunRequestIds.has(String(msg.requestId))) return;

  // Fallback queues belong to their source tab even while another tab is visible.
  if (msg.type === 'steering_queued') {
    if (isConversationClearInProgress(msg.tabId)) return;
    const held = msg.data?.stopped === true || isTabAbortRequested(msg.tabId);
    queueUnconsumedSteeringMessages(msg.tabId, msg.data?.messages, { held });
    // A finishing run hands back the corrections it did not apply. This update
    // can arrive after the run's own end-of-run drain, so it asks for one too;
    // the drain waits until the background reports the tab idle. Before then,
    // a run this panel follows drains them itself when it ends.
    if (!held && sameTabId(currentTabId, msg.tabId) && !isTabProcessing(msg.tabId)) {
      void drainQueuedPromptsAfterRunSettles(msg.tabId);
    }
  }
  // A run stopped outside this panel (page Stop button) also holds its queue.
  if (msg.type === 'run_complete' && ['stopped', 'cancelled'].includes(msg.data?.status)) {
    holdQueuedComposerMessages(msg.tabId);
  }

  // Drop updates that belong to a different tab's run. agent_update is a
  // window-wide broadcast (chrome.runtime.sendMessage has no per-tab
  // targeting from the service worker), and the side panel mounts a
  // fresh instance on every tab — so without this guard, an agent run
  // still in flight on tab A would render its "thinking…" / tool steps
  // / final text into a brand-new Cmd+T tab B's panel the moment B's
  // panel finished mounting. `msg.tabId == null` keeps backward compat
  // for any in-flight events from a pre-tabId background build.
  if (msg.tabId != null && msg.tabId !== currentTabId) return;

  const eventTabId = msg.tabId ?? currentTabId;
  const localRequestId = localRunRequestIds.get(Number(eventTabId));
  if (localRequestId && msg.requestId && localRequestId !== String(msg.requestId)) return;
  const locallyOwnedEvent = !!localRequestId
    && (!msg.requestId || localRequestId === String(msg.requestId));
  const sequencedRequestAssistantEl = msg.requestId && Number.isFinite(Number(msg.seq))
    ? messagesEl.querySelector(`.message.assistant[data-run-request-id="${CSS.escape(String(msg.requestId))}"]`)
    : null;
  if (sequencedRequestAssistantEl
      && Number(sequencedRequestAssistantEl.dataset.lastRenderedSeq || 0) >= Number(msg.seq)) return;
  const eventAssistantEl = ensureCurrentRunAssistant(msg);
  if (eventAssistantEl && Number.isFinite(Number(msg.seq))
      && Number(eventAssistantEl.dataset.lastRenderedSeq || 0) >= Number(msg.seq)) return;

  const { type, data } = msg;

  switch (type) {
    case 'page_feedback': {
      const jobId = String(data?.scheduledJobId || '');
      const target = jobId ? findScheduledAssistantMessageForJob(jobId) : eventAssistantEl;
      if (jobId && (!target || scheduledAssistantPreparationJobIds.has(jobId))) {
        if (data.navigation && data.id) {
          const events = pendingScheduledPageFeedback.get(jobId) || new Map();
          events.set(data.id, data);
          while (events.size > 32) events.delete(events.keys().next().value);
          pendingScheduledPageFeedback.set(jobId, events);
          while (pendingScheduledPageFeedback.size > 50) pendingScheduledPageFeedback.delete(pendingScheduledPageFeedback.keys().next().value);
        }
      } else if (renderPageFeedbackNote(target || currentAssistantEl, data, t)) schedulePersist();
      break;
    }

    case 'steering_applied': {
      if ((eventAssistantEl || currentAssistantEl)?.dataset.responseRetrying === 'true') {
        finishResponseRetry(eventAssistantEl || currentAssistantEl);
      }
      // The run is now reconsidering the task; an earlier tool or completion
      // status ("Finishing up") no longer describes what it is doing.
      clearThinkingActivityTimers();
      beginThinkingActivity();
      const id = String(data?.id || '');
      if (id && !messagesEl.querySelector(`[data-steering-message-id="${CSS.escape(id)}"]`)) {
        const userEl = addMessage('user', data.text, { beforeCurrentAssistant: true });
        userEl.dataset.steeringMessageId = id;
        schedulePersist();
      }
      break;
    }

    case 'thinking':
      if (data?.note) {
        // Keep the planner phase visible until the first main execution step.
        showActivity(String(data.note));
        if (data.step === 0) activityDisplayMode = 'planning';
      } else {
        startThinkingActivity();
      }
      break;

    case 'text':
      // Empty content usually means "nothing new" — keep prior prose. Exception:
      // replace:true with empty content clears a rejected streamed terminal
      // (e.g. plan-only recovery) so the bubble is free for the real summary.
      if (data?.content) showActivity(t('sp.activity.generating_answer'));
      if (currentAssistantEl && (data.content || data.replace === true)) {
        renderAssistantTextUpdate(currentAssistantEl, data.content || '', { replace: data.replace === true });
      }
      break;

    case 'text_delta':
      if (data?.content) showActivity(t('sp.activity.generating_answer'));
      if (currentAssistantEl) {
        const textEl = currentAssistantEl.querySelector('.message-text');
        if (data?.content && (textEl?.dataset.responseIncomplete === 'true'
            || currentAssistantEl.dataset.responseRetrying === 'true')) {
          // A replacement stream starts a fresh answer, never appending to
          // the interrupted attempt retained for the user.
          finishResponseRetry(currentAssistantEl, { completed: true });
          textEl.textContent = '';
          clearStreamedAssistantText(textEl);
        }
        if (textEl && textEl.dataset.suppressToolCallStream !== 'true') {
          // Keep the raw Markdown separate from the rendered DOM. Reading back
          // textContent would discard markers such as ** and backticks after
          // the first incremental render, corrupting every later chunk. A
          // restored chat intentionally persists only an active-stream marker,
          // while the background journal normally rehydrates the raw source.
          // Use visible text only as a legacy/overflow fallback so a new chunk
          // cannot erase the existing response before the authoritative
          // terminal render restores exact Markdown formatting.
          const previousText = getStreamedAssistantText(textEl)
            || (hasStreamedAssistantText(textEl) ? textEl.innerText || textEl.textContent : '');
          const nextText = previousText + String(data.content || '');
          if (looksLikeRawToolCallText(nextText)) {
            textEl.textContent = '';
            clearStreamedAssistantText(textEl);
            textEl.dataset.suppressToolCallStream = 'true';
          } else {
            streamedAssistantTextByEl.set(textEl, nextText);
            textEl.dataset.streamedAssistantActive = 'true';
            scheduleStreamedAssistantMarkdownRender(textEl);
          }
        }
      }
      break;

    case 'response_retry':
      beginResponseRetry(eventAssistantEl || currentAssistantEl, data);
      break;

    case 'tool_call':
      if (currentAssistantEl?.dataset?.research) trackResearchRead(currentAssistantEl, 'tool_call', data, t);
      showActivity(friendlyToolLabel(data.name, data.args));
      // "Finishing up" stays only while the run is actually finishing; a
      // later main step means the completion did not end the run.
      if (isTerminalDoneTool(data.name)) activityDisplayMode = 'terminal';
      showInspectionBanner(data.name);
      if (currentAssistantEl) {
        clearTransientAssistantTextForToolCall();
        if (verboseMode) appendVerboseToolCall(data.name, data.args, data.callId || '', data.parallel === true);
        else appendCompactStep(data.name, data.args, data.callId || '', data.parallel === true);
      }
      scrollToBottom();
      break;

    case 'tool_progress':
      if (data?.message) showActivity(data.message);
      if (currentAssistantEl && data?.message) {
        updateActiveToolProgress(data.name, data.message, data.callId || '');
      }
      scrollToBottom();
      break;

    case 'tool_result':
      if (currentAssistantEl?.dataset?.research) trackResearchRead(currentAssistantEl, 'tool_result', data, t);
      // A refused completion (blocked done, or a completion skipped for a
      // fresh turn) keeps the run working; do not leave "Finishing up" shown
      // while the next step is decided.
      if (isTerminalDoneTool(data.name) && (data.result?.blockedDone === true
          || (data.result?.success === false && data.result?.done !== true))) {
        clearThinkingActivityTimers();
        beginThinkingActivity();
      }
      if (currentAssistantEl) {
        if (data.name === 'generate_image') {
          void appendGeneratedMedia(currentAssistantEl.querySelector('.message-content'), data.result, t);
          schedulePersist();
        }
        if (verboseMode) appendVerboseToolResult(data.name, data.result, data.callId || '');
        else markLastStepDone(data.name, data.result, data.callId || '');
      }
      scrollToBottom();
      break;

    case 'guard_supervision_notice':
      renderGuardSupervisionNotice(eventAssistantEl || currentAssistantEl, data, msg);
      break;

    case 'guard_supervision_resolved':
      resolveGuardSupervisionChoice((eventAssistantEl || currentAssistantEl)?.querySelector('.guard-supervision-notice'),
        data?.choiceId, data?.decision);
      break;

    case 'run_capture_warning':
      if (data?.kind === 'record' && data?.message) {
        addPersistentSlashMessage(systemHtml(tSystemHtml('sp.record.mic_unavailable', {
          error: data.message,
        })));
      }
      break;

    case 'run_capture_complete':
      if (data?.kind === 'screenshot' && Array.isArray(data.filenames)) {
        showComposerToast(t('sp.record.saved', {
          filename: data.filenames.join(', '),
        }), { duration: 6000 });
      }
      break;

    case 'run_capture_error':
      reportTrailingRunCaptureError({ kind: data?.kind }, new Error(data?.message || 'unknown error'), eventTabId);
      break;

    case 'message_info':
      applyMessageCompletion(eventAssistantEl || currentAssistantEl, data);
      break;

    case 'run_mode':
      // An automatically routed run reports the mode it was routed to, which
      // its Retry, Continue and recovery controls then reuse.
      if (['ask', 'act', 'dev'].includes(data?.mode) && (eventAssistantEl || currentAssistantEl)) {
        (eventAssistantEl || currentAssistantEl).dataset.runMode = data.mode;
        // Only an automatic run reports its mode. Continuing one that went
        // read-only routes it again (continueAgent).
        (eventAssistantEl || currentAssistantEl).dataset.autoRouted = 'true';
        updateActWarning();
      }
      break;

    case 'ask_mode_handoff':
      if (data?.value === 'act') {
        renderAskActHandoffButton(eventAssistantEl || currentAssistantEl, msg.tabId ?? currentTabId, msg.requestId);
      }
      break;

    case 'quota': {
      const target = eventAssistantEl || currentAssistantEl;
      const text = target?.querySelector('.message-text');
      if (text) renderSubscribeError(text, '', '', data.quota, { restored: msg.restored === true });
      break;
    }

    case 'error':
      hideActivity();
      if (currentAssistantEl) markLastStepFailed();
      renderAgentErrorUpdate(data, currentTabId, msg.requestId, { restored: msg.restored === true });
      break;

    case 'failure_recovery':
      hideActivity();
      if ((eventAssistantEl || currentAssistantEl)?.dataset.responseRetrying === 'true') {
        finishResponseRetry(eventAssistantEl || currentAssistantEl);
      }
      if (currentAssistantEl) markLastStepFailed();
      renderFailureRecoveryCard(eventAssistantEl || currentAssistantEl, data, {
        tabId: eventTabId, requestId: msg.requestId,
      });
      break;

    case 'max_steps_reached':
      hideActivity();
      // Don't gate on currentAssistantEl — this event sometimes arrives
      // after the chat sendResponse has resolved and the finally block has
      // already nulled out currentAssistantEl. The continue bar attaches to
      // the messages container, not to a specific message, so it's fine to
      // show unconditionally.
      {
        const retryPayload = activeRetryPayloadForRequest(eventTabId, msg.requestId)
          || retryPayloadForRunAssistant(eventAssistantEl);
        showContinueButton({ foreground: retryPayload?.foreground === true });
      }
      break;

    case 'warning':
      hideActivity();
      if (data?.code === 'planner_request_failed') {
        const targetAssistantEl = eventAssistantEl || currentAssistantEl;
        const retryPayload = activeRetryPayloadForRequest(eventTabId, msg.requestId)
          || retryPayloadForRunAssistant(targetAssistantEl);
        renderPlannerRequestFailure(targetAssistantEl, data, retryPayload);
      } else if (data?.code === 'planner_failed_continue_act') {
        const message = data?.message || t('sp.plan.intent_unavailable');
        const scheduledJobId = String(data?.scheduledJobId || '');
        const scheduledAssistantPending = scheduledAssistantPreparationJobIds.has(scheduledJobId);
        const scheduledAssistantEl = scheduledJobId && !scheduledAssistantPending
          ? findScheduledAssistantMessageForJob(scheduledJobId)
          : null;
        if (scheduledJobId && (scheduledAssistantPending || !scheduledAssistantEl)) {
          queueScheduledPlannerFallbackMessage(scheduledJobId, message);
        } else {
          addPlannerFallbackNote(message, scheduledAssistantEl || eventAssistantEl || currentAssistantEl);
        }
      } else if (data?.code === 'ask_stream_fallback') {
        showActivity(t('sp.activity.retrying_response'));
        showComposerToast(t('sp.streaming.fallback'), { duration: 6000 });
      } else if (data?.code === 'persistence_degraded') {
        showComposerToast(t('sp.persistence.unavailable'), { duration: 10000 });
      }
      break;

    case 'workflow_healed':
      showComposerToast(t('sp.workflows.healing.saved', {
        name: data?.workflowName || '',
        count: data?.count || 0,
      }), { duration: 7000 });
      break;

    case 'workflow_healing_not_saved':
      showComposerToast(t('sp.workflows.healing.not_saved', {
        name: data?.workflowName || '',
      }), { duration: 9000 });
      break;

    case 'run_complete':
      if ((eventAssistantEl || currentAssistantEl)?.dataset.responseRetrying === 'true'
          && (data?.status !== 'completed' || !data?.finalContent)) {
        finishResponseRetry(eventAssistantEl || currentAssistantEl);
      }
      if (data?.quota) {
        const target = eventAssistantEl || currentAssistantEl;
        const text = target?.querySelector('.message-text');
        if (text) renderSubscribeError(text, data.finalContent, '', data.quota, {
          submittedTurnDurable: data.submittedTurnDurable, restored: msg.restored === true,
        });
      }
      showActivity(t('tool.done'));
      setMessageCreatedAt(eventAssistantEl || currentAssistantEl, data?.endedAt, { replace: true });
      if (currentAssistantEl) finalizeSteps(currentAssistantEl);
      reconcileRunMessageAttachmentState(
        eventTabId,
        eventAssistantEl || currentAssistantEl,
        data?.attachmentDeliveryState,
        { persist: true },
      );
      void reconcilePersistedStagedScreenshots(
        eventTabId,
        msg.requestId,
        data?.attachmentDeliveryState,
      );
      invalidatePlanReviewCards({
        tabId: msg.tabId ?? currentTabId,
        requestId: msg.requestId,
        runId: msg.runId,
      });
      // A finished run accepts no more answers: a card it still showed (the
      // permission card on screen when Stop was pressed, say) closes with it.
      // A scheduled task's cards belong to that task.
      invalidateUnresolvedClarifyCards(eventAssistantEl || currentAssistantEl, '', { keepScheduled: true });
      const guardNotice = (eventAssistantEl || currentAssistantEl)?.querySelector('.guard-supervision-notice');
      if (guardNotice?.dataset?.guardChoiceId) resolveGuardSupervisionChoice(guardNotice, guardNotice.dataset.guardChoiceId, 'expired');
      const suppressTimedOutPlanTerminal = !!(eventAssistantEl || currentAssistantEl)
        ?.querySelector('.plan-review-expired')
        && isPlanReviewTimeoutTerminal(data?.finalContent);
      if (currentAssistantEl && data?.finalContent && !suppressTimedOutPlanTerminal) {
        const textEl = currentAssistantEl.querySelector('.message-text');
        const streamedText = getStreamedAssistantText(textEl);
        const hasStreamedText = hasStreamedAssistantText(textEl);
        const visibleStreamedText = streamedText
          || (hasStreamedText ? textEl?.innerText || textEl?.textContent || '' : '');
        if (textEl && parseCostAllowanceError(data.finalContent)) {
          clearAssistantTextStreamState(currentAssistantEl);
          if (!textEl.classList.contains('cost-allowance-error')) {
            renderCostAllowanceError(textEl, data.finalContent, '', {
              submittedTurnDurable: data.submittedTurnDurable,
              retryPayload: activeRetryPayloadForRequest(eventTabId, msg.requestId)
                || retryPayloadForRunAssistant(currentAssistantEl),
            });
          }
          addMessageCopyButton(currentAssistantEl);
        } else if (textEl && (hasStreamedText
            || ((data.status === 'completed' || data.askOutcome) && textEl.dataset.responseIncomplete === 'true'))) {
          // Background/restored runs do not necessarily reach the local
          // sendRunWithReconnect response handler. Finalize their lightweight
          // live Markdown here, cancelling any queued frame and enabling the
          // terminal-only syntax, math, and copy enhancements. Preserve useful
          // partial text when the user stopped the run; otherwise the terminal
          // snapshot is authoritative if it differs from the live stream.
          const terminalContent = data.status === 'stopped' || data.status === 'cancelled'
            ? visibleStreamedText
            : String(data.finalContent);
          renderAssistantTextUpdate(currentAssistantEl, terminalContent, {
            replace: terminalContent !== streamedText,
          });
        } else if (textEl && !textEl.textContent.trim()) {
          clearAssistantTextStreamState(currentAssistantEl);
          if (data.status === 'stopped' || data.status === 'cancelled') textEl.innerHTML = t('sp.stopped_by_user_html');
          else if (!renderCostAllowanceError(textEl, data.finalContent, '', {
                submittedTurnDurable: data.submittedTurnDurable,
                retryPayload: activeRetryPayloadForRequest(eventTabId, msg.requestId),
              })
              && !renderSubscribeError(textEl, data.finalContent)) textEl.innerHTML = formatMarkdown(data.finalContent, { recoverNestedMarkdown: true });
          addMessageCopyButton(currentAssistantEl);
        }
      }
      setPlanReviewAwaiting(msg.tabId ?? currentTabId, false);
      if (!locallyOwnedEvent) {
        clearPlanReviewActiveRun(currentAssistantEl, eventTabId);
      }
      schedulePersist();
      scrollToBottom();
      break;

    case 'context_compacted':
      // The agent auto-summarized older turns to stay within the model's
      // context window. Show a subtle inline separator so the user knows
      // earlier history was compacted (not lost to a bug).
      addContextCompactedNote(data);
      break;

    case 'clarify':
      // Agent paused to ask the user a question. Render an inline card in
      // the current assistant bubble; the user picks an option or types a
      // custom answer, and we post `clarify_response` back to the bg.
      renderClarifyCard({ ...data, tabId: msg.tabId ?? currentTabId, requestId: msg.requestId, runId: msg.runId });
      break;

    case 'clarify_auto':
      // Agent auto-selected an answer after the clarify timeout. Lock the
      // matching card in the UI (agent already resolved the pending Promise).
      lockClarifyCardFromAuto(data);
      break;

    case 'clarify_timeout_extended':
      // Custom-answer typing renewed the authoritative agent deadline. Keep
      // this card (and restored copies) on the same countdown.
      applyClarifyTimeoutExtension(data);
      break;

    case 'plan_review':
      invalidatePlanReviewCards({
        tabId: msg.tabId ?? currentTabId,
        requestId: msg.requestId,
      });
      renderPlanReviewCard({ ...data, tabId: msg.tabId ?? currentTabId, requestId: msg.requestId, runId: msg.runId });
      break;

    case 'plan_resolved':
      if (data?.decision === 'timeout') {
        expirePlanReviewCards({
          tabId: msg.tabId ?? currentTabId,
          planId: data?.planId,
          requestId: msg.requestId,
          runId: msg.runId,
          retryPayload: activeRetryPayloadForRequest(eventTabId, msg.requestId)
            || retryPayloadForRunAssistant(eventAssistantEl || currentAssistantEl),
        });
      } else {
        invalidatePlanReviewCards({
          tabId: msg.tabId ?? currentTabId,
          planId: data?.planId,
          requestId: msg.requestId,
          runId: msg.runId,
        });
      }
      schedulePersist();
      break;

    case 'plan_auto_approved':
      addPlanAutoApprovedNote(data);
      break;
  }
  if (eventAssistantEl && Number.isFinite(Number(msg.seq))) {
    eventAssistantEl.dataset.lastRenderedSeq = String(msg.seq);
  }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.target !== 'sidepanel' || msg.action !== 'agent_update') return;
  if (queueAgentUpdateDuringTabSwitch(msg)) return;
  handleAgentUpdateMessage(msg);
});

/**
 * Render a clarify() prompt inside the current assistant message. Shows the
 * question, optional "reason" hint, suggested-option buttons, and a free-
 * text input. First submit (option click OR text submit) disables the card
 * and routes the answer to the background. UI stays visible after answering
 * so the user can see what they chose.
 */
function workflowHealingTargetLabel(target) {
  const role = String(target?.role || 'element').slice(0, 40);
  const primary = String(
    target?.name || target?.label || target?.ariaLabel || target?.placeholder
      || target?.fieldName || target?.id || target?.href || '',
  ).trim().slice(0, 180);
  const identity = [
    target?.label && target.label !== primary ? `label=${String(target.label).slice(0, 80)}` : '',
    target?.ariaLabel && target.ariaLabel !== primary ? `aria-label=${String(target.ariaLabel).slice(0, 80)}` : '',
    target?.id ? `id=${String(target.id).slice(0, 80)}` : '',
    target?.fieldName ? `name=${String(target.fieldName).slice(0, 80)}` : '',
    target?.type ? `type=${String(target.type).slice(0, 40)}` : '',
    target?.href && target.href !== primary ? `href=${String(target.href).slice(0, 120)}` : '',
  ].filter(Boolean).join(', ');
  return `${role}${primary ? ` “${primary}”` : ''}${identity ? ` (${identity})` : ''}`;
}

function renderClarifyCard(data) {
  // A clarification / permission card needs the user's attention right now.
  // Repair display-side too so cards persisted before the agent-side fix (or
  // arriving via an older background) no longer show literal `\"`. Inlined
  // (no external helper) so function-extraction test harnesses keep working.
  if (data && typeof data === 'object') {
    // Mirrors repairClarifyText agent-side, inlined so function-extraction
    // test harnesses keep working. Preserves UNC leading `\\`.
    const cleanClarify = v => {
      if (typeof v !== 'string' || !v.includes('\\')) return v;
      const stripped = v.replace(/\\+(?=["'])/g, '');
      return stripped.replace(/\\\\/g, (m, offset, str) => {
        const before = offset === 0 ? '' : str[offset - 1];
        const after = str[offset + 2] || '';
        if ((offset === 0 || /[\s"'(\[{]/.test(before)) && /[A-Za-z0-9]/.test(after)) return m;
        return '\\';
      });
    };
    if (typeof data.question === 'string') data = { ...data, question: cleanClarify(data.question) };
    if (typeof data.reason === 'string') data = { ...data, reason: cleanClarify(data.reason) };
    if (Array.isArray(data.options)) data = { ...data, options: data.options.map(opt => typeof opt === 'string' ? cleanClarify(opt) : opt) };
    if (data.researchEscalation && typeof data.researchEscalation.request === 'string') {
      data = { ...data, researchEscalation: { ...data.researchEscalation, request: cleanClarify(data.researchEscalation.request) } };
    }
  }
  const tabId = data?.scheduledTabId ?? data?.tabId ?? currentTabId;
  if (tabId == null) return;
  const scheduledJobId = data?.scheduledJobId ? String(data.scheduledJobId) : '';
  if (scheduledJobId) hideRecommendedActions();
  let assistantEl = currentAssistantEl;
  if (scheduledJobId && data.forceNewScheduledCard) {
    resetChatNavigation();
    assistantEl = addMessage('assistant', '');
  } else if (scheduledJobId && !assistantEl) {
    resetChatNavigation();
    assistantEl = addMessage('assistant', '');
    currentAssistantEl = assistantEl;
  } else if (!assistantEl) {
    return;
  }
  if (scheduledJobId) {
    assistantEl.dataset.scheduledJobId = scheduledJobId;
  }
  const clarifyId = String(data.clarifyId || '');
  if (!clarifyId) return;
  const requestId = String(data.requestId || assistantEl.dataset.runRequestId || '');
  const submissionKey = clarificationSubmissionKey(tabId, requestId, clarifyId);
  if (submittedClarificationIds.has(submissionKey)) return;
  const existing = assistantEl.querySelector(`.clarify-card[data-clarify-id="${CSS.escape(clarifyId)}"]`);
  if (existing) {
    if (!existing.classList.contains('clarify-answered') && Number(data.deadlineTs) > Number(existing.dataset.deadlineTs || 0)) {
      applyClarifyTimeoutExtension(data);
    }
    return;
  }

  const content = assistantEl.querySelector('.message-content');
  if (!content) return;
  hideActivity();

  const card = document.createElement('div');
  card.className = 'clarify-card';
  card.dataset.clarifyId = clarifyId;
  card.dataset.tabId = String(tabId);
  card.dataset.runRequestId = requestId;
  if (data.runId || assistantEl.dataset.runId) card.dataset.runId = String(data.runId || assistantEl.dataset.runId);
  if (data.pendingReconciliation === true) card.dataset.pendingReconciliation = '1';
  card.dataset.memorySource = scheduledJobId
    ? 'scheduled_clarification'
    : data.workflowHealing || data.pendingReconciliation === true || data.recipientConfirmation
      || data.mutationConfirmation || data.unverifiedStepConfirmation || data.videoLengthConfirmation
      || data.downloadReadConfirmation || data.modeConfirmation
      ? ''
      : data.submitConfirmation
        ? 'form_confirmation'
        : data.permission
          ? 'permission'
          : 'clarification_response';
  if (card.dataset.memorySource === 'clarification_response') {
    card.dataset.memoryQuestion = String(data.question || '').slice(0, 600);
  }
  if (scheduledJobId) {
    card.dataset.scheduledJobId = scheduledJobId;
  }
  if (data.scheduledTabId != null) {
    card.dataset.scheduledTabId = String(data.scheduledTabId);
  }
  // Persist timeout metadata on the card so chat HTML restore / rebind can
  // restart the countdown after the panel is closed and reopened.
  const timeoutSec = Number(data.timeoutSec);
  const deadlineTs = Number(data.deadlineTs);
  if (Number.isFinite(timeoutSec) && timeoutSec > 0 && Number.isFinite(deadlineTs) && deadlineTs > 0) {
    card.dataset.timeoutSec = String(Math.floor(timeoutSec));
    card.dataset.deadlineTs = String(Math.floor(deadlineTs));
  }

  // Every answer carries its own number, shown in a small square at the right
  // edge of the button, and typing that digit answers the card
  // (handleClarifyShortcutKeydown). The number lives in a data attribute the
  // CSS draws rather than in the button's text, because a card restored from
  // saved chat HTML sends that text back as the answer. Inlined, like the text
  // repair above, so function-extraction test harnesses keep working.
  const numberClarifyOptions = (optionsEl) => {
    let shortcut = 0;
    for (const button of optionsEl.querySelectorAll('.clarify-option')) {
      if (++shortcut > 9) break;
      button.dataset.shortcut = String(shortcut);
      button.setAttribute('aria-keyshortcuts', String(shortcut));
    }
  };

  const qEl = document.createElement('div');
  qEl.className = 'clarify-question';
  if (data.pendingReconciliation === true) qEl.style.whiteSpace = 'pre-wrap';
  qEl.textContent = String(data.question || '').slice(0, data.pendingReconciliation === true ? 6000 : 600);
  card.appendChild(qEl);

  if (data.modeConfirmation === 'act' || data.modeConfirmation === 'dev') {
    card.dataset.modeConfirmation = '1';
    qEl.textContent = t(`sp.mode.${data.modeConfirmation}.confirm`);
    qEl.style.whiteSpace = 'pre-wrap';
    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    for (const mode of ['ask', data.modeConfirmation]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'clarify-option';
      button.textContent = t(`sp.mode.${mode}`);
      button.title = t(`sp.mode.${mode}.title`);
      button.dataset.value = mode;
      button.addEventListener('click', () => {
        card.dataset.answerLabel = button.textContent;
        submitClarify(card, tabId, clarifyId, mode, 'option');
      });
      optionsEl.appendChild(button);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  if (data.workflowHealing) {
    card.dataset.workflowHealing = '1';
    const healing = data.workflowHealing;
    qEl.textContent = t('sp.workflows.healing.question', {
      name: String(healing.workflowName || '').slice(0, 80),
      step: Number(healing.stepNumber) || 1,
    });
    const previousEl = document.createElement('div');
    previousEl.className = 'clarify-reason';
    previousEl.textContent = t('sp.workflows.healing.previous', {
      target: workflowHealingTargetLabel(healing.previousTarget),
    });
    card.appendChild(previousEl);

    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    for (const candidate of Array.isArray(healing.candidates) ? healing.candidates.slice(0, 5) : []) {
      if (!/^candidate_[0-4]$/.test(String(candidate?.id || ''))) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'clarify-option';
      button.textContent = t('sp.workflows.healing.use', {
        target: workflowHealingTargetLabel(candidate.target),
      });
      button.dataset.value = candidate.id;
      button.addEventListener('click', () => submitClarify(
        card, tabId, clarifyId, candidate.id, 'option',
      ));
      optionsEl.appendChild(button);
    }
    const deny = document.createElement('button');
    deny.type = 'button';
    deny.className = 'clarify-option';
    deny.textContent = t('sp.workflows.healing.keep');
    deny.dataset.value = 'deny';
    deny.addEventListener('click', () => submitClarify(card, tabId, clarifyId, 'deny', 'option'));
    optionsEl.appendChild(deny);
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  if (data.submitConfirmation) {
    card.dataset.submitConfirmation = '1';
    const submit = data.submitConfirmation || {};
    const host = String(submit.host || '').slice(0, 300) || 'this site';
    qEl.textContent = String(data.question || `WebBrain wants to submit this form on ${host}.`).slice(0, 600);

    const summary = String(submit.summary || '').trim();
    if (summary) {
      const summaryEl = document.createElement('div');
      summaryEl.className = 'clarify-reason';
      summaryEl.textContent = summary.slice(0, 1200);
      card.appendChild(summaryEl);
    } else if (Array.isArray(submit.changedFields) && submit.changedFields.length) {
      const fieldsEl = document.createElement('div');
      fieldsEl.className = 'clarify-reason';
      fieldsEl.textContent = submit.changedFields
        .slice(0, 6)
        .map(field => `${String(field.label || 'Field').slice(0, 80)}: ${String(field.value || '').slice(0, 120) || '(blank)'}`)
        .join('; ');
      card.appendChild(fieldsEl);
    }

    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    const choices = [
      ['once', 'Submit once'],
      ['deny', 'Do not submit'],
    ];
    for (const [value, label] of choices) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = label;
      b.dataset.value = value;
      b.addEventListener('click', () => submitClarify(card, tabId, clarifyId, value, 'option'));
      optionsEl.appendChild(b);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  // Recipient confirmation: WebBrain asks whether a message may go to the
  // person the open conversation shows. Fixed choices return stable values
  // ('once'/'always'/'deny') with no free-text input, so nothing is parsed.
  if (data.recipientConfirmation) {
    card.dataset.recipientConfirmation = '1';
    const confirmation = data.recipientConfirmation || {};
    const recipients = (Array.isArray(confirmation.recipients) ? confirmation.recipients : [])
      .map(item => ({ identity: String(item?.identity || '').slice(0, 240), role: String(item?.role || 'to').toLowerCase() }))
      .filter(item => item.identity)
      .slice(0, 16);
    const recipient = recipients
      .map(item => (item.role === 'cc' || item.role === 'bcc' ? `${item.identity} (${item.role.toUpperCase()})` : item.identity))
      .join(', ') || String(data.question || '').slice(0, 240);
    const requested = (Array.isArray(confirmation.requested) ? confirmation.requested : [])
      .map(value => String(value || '').slice(0, 240)).filter(Boolean).join(', ');
    const host = String(confirmation.host || '').slice(0, 300) || 'this site';
    qEl.textContent = t('sp.recipient.question', { recipient });
    const reasonEl = document.createElement('div');
    reasonEl.className = 'clarify-reason';
    reasonEl.textContent = confirmation.reason === 'unrequested'
      ? t('sp.recipient.reason_unrequested', { recipient, host })
      : confirmation.reason === 'unnamed'
        ? t('sp.recipient.reason_unnamed', { recipient, host })
        : requested
          ? t('sp.recipient.reason_requested', { requested, recipient, host })
          : t('sp.recipient.reason_open', { recipient, host });
    card.appendChild(reasonEl);
    // The message itself, as plain text, so the user sees what will be sent.
    const message = String(confirmation.message || '').slice(0, 300);
    if (message) {
      const messageEl = document.createElement('div');
      messageEl.className = 'clarify-subject';
      messageEl.textContent = message;
      card.appendChild(messageEl);
    }
    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    const choices = [
      ['once', t('sp.recipient.send', { recipient })],
      ...(confirmation.offerAll === true ? [['always', t('sp.recipient.send_all')]] : []),
      ['deny', t('sp.recipient.dont_send')],
    ];
    for (const [value, label] of choices) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = String(label).slice(0, 300);
      b.dataset.value = value;
      b.addEventListener('click', () => {
        card.dataset.answerLabel = b.textContent;
        submitClarify(card, tabId, clarifyId, value, 'option');
      });
      optionsEl.appendChild(b);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  // Deletion confirmation: WebBrain asks whether an item may be deleted when
  // the request's wording does not bind the deletion to it. The item is the
  // page's own text, shown as text. Fixed choices return stable values
  // ('once'/'deny') with no free-text input, so nothing is parsed.
  if (data.mutationConfirmation) {
    card.dataset.mutationConfirmation = '1';
    const confirmation = data.mutationConfirmation || {};
    const host = String(confirmation.host || '').slice(0, 300) || 'this site';
    qEl.textContent = t('sp.delete.question', { host });
    const reasonKey = { not_requested: 'sp.delete.reason_not_requested', not_named: 'sp.delete.reason_not_named',
      repeat: 'sp.delete.reason_repeat' }[confirmation.reason] || 'sp.delete.reason_unverified';
    const reasonEl = document.createElement('div');
    reasonEl.className = 'clarify-reason';
    reasonEl.textContent = t(reasonKey);
    card.appendChild(reasonEl);
    const item = String(confirmation.item || '').slice(0, 280);
    const url = String(confirmation.url || '').slice(0, 600);
    if (item || url) {
      const subjectEl = document.createElement('div');
      subjectEl.className = 'clarify-subject';
      subjectEl.textContent = [item, url].filter(Boolean).join('\n');
      card.appendChild(subjectEl);
    }
    const dialog = String(confirmation.dialog || '').slice(0, 300);
    if (dialog) {
      const dialogEl = document.createElement('div');
      dialogEl.className = 'clarify-reason';
      dialogEl.textContent = t('sp.delete.site_asks', { dialog });
      card.appendChild(dialogEl);
    }
    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    for (const [value, label] of [['once', t('sp.delete.delete')], ['deny', t('sp.delete.dont_delete')]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = String(label).slice(0, 200);
      b.dataset.value = value;
      b.addEventListener('click', () => {
        card.dataset.answerLabel = b.textContent;
        submitClarify(card, tabId, clarifyId, value, 'option');
      });
      optionsEl.appendChild(b);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  // Video length: the requested video needs longer than WebBrain makes, so
  // the user decides whether the shorter version is worth its clips. Fixed
  // choices return stable values ('once'/'deny'); the card never times out.
  if (data.videoLengthConfirmation) {
    card.dataset.videoLengthConfirmation = '1';
    const video = data.videoLengthConfirmation || {};
    const clock = value => {
      const seconds = Math.max(0, Math.round(Number(value) || 0));
      return seconds < 60 ? t('sp.video_length.seconds', { seconds }) : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    };
    qEl.textContent = t('sp.video_length.question', { estimate: clock(video.estimatedSeconds), max: clock(video.maxSeconds) });
    const offerEl = document.createElement('div');
    offerEl.className = 'clarify-reason';
    offerEl.textContent = t('sp.video_length.offer', {
      total: clock(video.totalSeconds),
      clips: Math.max(1, Math.round(Number(video.clipCount) || 1)),
    });
    card.appendChild(offerEl);
    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    for (const [value, label] of [['once', t('sp.video_length.generate', { total: clock(video.totalSeconds) })], ['deny', t('sp.video_length.dont')]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = String(label).slice(0, 200);
      b.dataset.value = value;
      b.addEventListener('click', () => {
        card.dataset.answerLabel = b.textContent;
        submitClarify(card, tabId, clarifyId, value, 'option');
      });
      optionsEl.appendChild(b);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  // Downloaded-file read: the model asked to read a file from the browser's
  // download history that WebBrain did not download in this chat. The name is
  // the download's own (page-settable) name, shown as text only. Fixed choices
  // return stable values ('once'/'deny'); the card never times out.
  if (data.downloadReadConfirmation) {
    card.dataset.downloadReadConfirmation = '1';
    const file = data.downloadReadConfirmation || {};
    const filename = String(file.filename || '').slice(0, 260);
    const host = String(file.host || '').slice(0, 300);
    qEl.textContent = t('sp.download_read.question');
    const reasonEl = document.createElement('div');
    reasonEl.className = 'clarify-reason';
    reasonEl.textContent = t('sp.download_read.reason');
    card.appendChild(reasonEl);
    const fileEl = document.createElement('div');
    fileEl.className = 'clarify-subject';
    fileEl.textContent = host ? t('sp.download_read.file_from', { filename, host }) : filename;
    card.appendChild(fileEl);
    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    for (const [value, label] of [['once', t('sp.download_read.read')], ['deny', t('sp.download_read.dont')]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = String(label).slice(0, 200);
      b.dataset.value = value;
      b.addEventListener('click', () => {
        card.dataset.answerLabel = b.textContent;
        submitClarify(card, tabId, clarifyId, value, 'option');
      });
      optionsEl.appendChild(b);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  // Unverifiable step: one of WebBrain's checks could not verify a commit,
  // publish or submit, so it asks instead of refusing. The text is what the
  // page showed when WebBrain asked: page content, shown as text only
  // (textContent, never markup). Fixed choices return stable values
  // ('once'/'deny') with no free-text input, so nothing is parsed. A quality
  // check's card counts down to the answer the user's timeout setting
  // picks; a hard check's card has no countdown. The sign-in password card
  // ('type', credential-not-provided) shows the text it would type masked
  // ('masked'), or none of it with strict secret handling ('hidden'), and
  // answers "Type it" / "Don't type it".
  if (data.unverifiedStepConfirmation) {
    card.dataset.unverifiedStepConfirmation = '1';
    const step = data.unverifiedStepConfirmation || {};
    const stepHost = String(step.host || '').slice(0, 300) || 'this site';
    const stepAction = ['commit', 'submit', 'publish', 'click', 'type', 'delete', 'send'].includes(step.action) ? step.action : 'submit';
    qEl.textContent = t(`sp.unverified.question.${stepAction}`, { host: stepHost });
    const stepReason = ['editor_unverified', 'draft_unverified', 'draft_unobserved',
      'submit_unclear', 'target_unresolved', 'repeat_unverified', 'credential_not_provided',
      'delete_unbound', 'prior_submission_unreconciled', 'recipient_unreadable'].includes(step.reason)
      ? step.reason : 'step_unverified';
    const reasonEl = document.createElement('div');
    reasonEl.className = 'clarify-reason';
    reasonEl.textContent = t(`sp.unverified.reason.${stepReason}`);
    card.appendChild(reasonEl);
    const stepLabel = ['editor', 'composer', 'masked', 'hidden', 'request'].includes(step.contentLabel) ? step.contentLabel : 'page';
    const stepText = stepLabel === 'hidden' ? '' : String(step.content || '').slice(0, 1501);
    const labelEl = document.createElement('div');
    labelEl.className = 'clarify-reason';
    labelEl.textContent = stepLabel === 'hidden' ? t('sp.unverified.content.hidden')
      : stepText ? t(`sp.unverified.content.${stepLabel}`) : t('sp.unverified.check_page');
    card.appendChild(labelEl);
    if (stepText) {
      const textEl = document.createElement('div');
      textEl.className = 'clarify-subject clarify-content';
      textEl.textContent = stepText;
      card.appendChild(textEl);
    }
    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    // A Delete control's card (deletion-guard-refusal) answers with the
    // deletion card's own buttons.
    const stepButtons = stepAction === 'type'
      ? [['once', t('sp.unverified.type_it')], ['deny', t('sp.unverified.dont_type')]]
      : stepAction === 'delete'
        ? [['once', t('sp.delete.delete')], ['deny', t('sp.delete.dont_delete')]]
        : [['once', t('sp.unverified.go_ahead')], ['deny', t('sp.unverified.dont')]];
    for (const [value, label] of stepButtons) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = String(label).slice(0, 200);
      b.dataset.value = value;
      b.addEventListener('click', () => {
        card.dataset.answerLabel = b.textContent;
        submitClarify(card, tabId, clarifyId, value, 'option');
      });
      optionsEl.appendChild(b);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    // The agent's timer decides; this countdown shows it and backs it up.
    const stepTimeoutAnswer = ['once', 'deny'].includes(data.timeoutAnswer) ? data.timeoutAnswer : '';
    if (step.hard !== true && stepTimeoutAnswer && data.timeoutSec > 0 && data.deadlineTs) {
      card.dataset.firstOption = stepTimeoutAnswer;
      startClarifyCountdown(card, { tabId, clarifyId, deadlineTs: Number(data.deadlineTs), firstOption: stepTimeoutAnswer });
    }
    content.appendChild(card);
    scrollToBottom({ force: true });
    return;
  }

  // Permission-prompt mode: localized question + fixed choices that
  // return a stable VALUE ('once'/'always'/'deny'), and NO free-text input —
  // so there's nothing to parse and no English/locale dependency.
  if (data.permission && data.permission.capability) {
    card.dataset.permission = '1';
    const host = String(data.permission.host || '');
    const cap = String(data.permission.capability || '');
    const verbKey = 'sp.perm.verb.' + cap;
    const verb = t(verbKey);
    // English falls back to the single CAPABILITY_LABEL source of truth so the
    // consent wording cannot drift between two English copies; other locales
    // carry their own translation under the key.
    const resolvedVerb = verb === verbKey ? (CAPABILITY_LABEL[cap] || cap) : verb;
    const grouped = data.permission.grouped === true;
    // An upload card names the exact file the page would receive and has no
    // "always". Its name, path and address are data, set as text only. Like
    // the grouped-search card, its copy is English for now.
    const upload = !grouped && data.permission.upload && typeof data.permission.upload === 'object'
      ? uploadApprovalCard(data.permission.upload)
      : null;
    const serverNotice = upload && converterUploadNotice(host);
    if (upload && (!upload.runOwned || serverNotice)) card.dataset.uploadExactFile = '1';
    qEl.textContent = grouped
      ? String(data.question || `WebBrain wants to run a task-scoped low-risk search on ${host}.`).slice(0, 600)
      : upload
        ? (serverNotice ? `${host} — ${serverNotice}` : `WebBrain wants to attach a local file to a page on ${host}. The page can read the file as soon as it is attached. Allow it?`)
        : t('sp.perm.question', { verb: resolvedVerb, host });

    const fileLines = !upload ? []
      : upload.kind === 'picker'
        ? ["File: the one you choose next in WebBrain's file picker."]
        : [
          upload.name ? `File: ${upload.name}` : '',
          upload.path ? `Local path: ${upload.path}` : '',
          upload.sourceUrl ? `Downloaded from: ${upload.sourceUrl}` : '',
        ].filter(Boolean);
    for (const line of fileLines) {
      const fileEl = document.createElement('div');
      fileEl.className = 'clarify-reason';
      fileEl.textContent = line;
      card.appendChild(fileEl);
    }

    const reasonEl = document.createElement('div');
    reasonEl.className = 'clarify-reason';
    reasonEl.textContent = grouped
      ? 'This one-time approval covers only this unchanged search on this tab. It does not allow passwords, payments, mutations, JavaScript, or future tasks.'
      : upload
        ? (!upload.runOwned
          ? 'You did not attach this file and this task did not download it. WebBrain asks each time it attaches such a file, even with permission prompts off. Allow only if you asked for this exact file.'
          : serverNotice
            ? `This approval covers one attachment to ${host}. The page can read the file immediately.`
            : upload.kind === 'picker'
              ? `Allowing covers only files you choose for ${host} until the task ends.`
              : `You attached this file, or this task downloaded it. Allowing covers only this file on ${host} until the task ends.`)
        : t('sp.perm.reason');
    card.appendChild(reasonEl);

    const optionsEl = document.createElement('div');
    optionsEl.className = 'clarify-options';
    const choices = grouped || upload
      ? [
        ['once', t('sp.perm.allow_once')],
        ['deny', t('sp.perm.dont_allow')],
      ]
      : [
        ['once', t('sp.perm.allow_once')],
        ['always', t('sp.perm.always_allow', { host })],
        ['deny', t('sp.perm.dont_allow')],
      ];
    for (const [value, label] of choices) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = String(label).slice(0, 200);
      b.dataset.value = value;
      b.addEventListener('click', () => submitClarify(card, tabId, clarifyId, value, 'option'));
      optionsEl.appendChild(b);
    }
    // Not a .clarify-option: it opens the skip dialog instead of answering,
    // and a restored card must not send its label as the answer.
    if (!upload) {
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'clarify-skip-permissions';
      skip.textContent = t('sp.perm.skip_all');
      bindPermissionSkipButton(skip, card, tabId, clarifyId);
      optionsEl.appendChild(skip);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
    content.appendChild(card);
    // The hint offers "Always allow", which an upload card does not have.
    if (!upload) void maybeShowPermissionEducationHint(card);
    scrollToBottom({ force: true });
    return;
  }

  if (data.reason) {
    const reasonEl = document.createElement('div');
    reasonEl.className = 'clarify-reason';
    reasonEl.textContent = String(data.reason).slice(0, 400);
    card.appendChild(reasonEl);
  }

  if (data.researchEscalation?.request) {
    card.dataset.researchEscalation = '1';
    const requestEl = document.createElement('div');
    requestEl.className = 'clarify-reason clarify-research-request';
    const engine = String(data.researchEscalation.engine || 'ChatGPT');
    requestEl.textContent = `${engine === 'chatgpt' ? 'ChatGPT' : engine} ← ${String(data.researchEscalation.request).slice(0, 6000)}`;
    card.appendChild(requestEl);
  }

  const options = Array.isArray(data.options) ? data.options.slice(0, 4) : [];
  const optionsEl = options.length ? document.createElement('div') : null;
  if (optionsEl) {
    optionsEl.className = 'clarify-options';
    for (const opt of options) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'clarify-option';
      b.textContent = String(opt).slice(0, 200);
      b.addEventListener('click', () => submitClarify(card, tabId, clarifyId, b.textContent, 'option'));
      optionsEl.appendChild(b);
    }
    numberClarifyOptions(optionsEl);
    card.appendChild(optionsEl);
  }

  const row = document.createElement('div');
  row.className = 'clarify-row';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'clarify-input';
  input.placeholder = options.length
    ? (typeof t === 'function' ? t('sp.clarify.input_placeholder_with_options') : 'Or type a different answer…')
    : (typeof t === 'function' ? t('sp.clarify.input_placeholder') : 'Type your answer…');
  input.addEventListener('input', () => {
    keepClarifyAliveWhileTyping(card, tabId, clarifyId, input);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      e.preventDefault();
      submitClarify(card, tabId, clarifyId, input.value.trim(), 'text');
    }
  });
  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.className = 'clarify-submit';
  submitBtn.textContent = typeof t === 'function' ? t('sp.clarify.submit') : 'Send';
  submitBtn.addEventListener('click', () => {
    const v = input.value.trim();
    if (v) submitClarify(card, tabId, clarifyId, v, 'text');
  });
  row.appendChild(input);
  row.appendChild(submitBtn);
  card.appendChild(row);

  // Countdown for auto-select (agent is authoritative; UI is display + backup).
  // The agent says which answer the user's timeout setting picks.
  const firstOption = typeof data.timeoutAnswer === 'string' && data.timeoutAnswer
    ? data.timeoutAnswer
    : (options[0] || '(no response — timed out)');
  if (firstOption) card.dataset.firstOption = String(firstOption).slice(0, 200);
  if (data.timeoutContinues === true) card.dataset.timeoutContinues = '1';
  if (data.timeoutSec > 0 && data.deadlineTs) {
    startClarifyCountdown(card, {
      tabId,
      clarifyId,
      deadlineTs: Number(data.deadlineTs),
      firstOption,
    });
  }

  content.appendChild(card);
  scrollToBottom({ force: true });
  try { input.focus(); } catch {}
}

function clearClarifyCountdown(card) {
  if (!card) return;
  if (card._clarifyActivityTimer) {
    try { clearTimeout(card._clarifyActivityTimer); } catch {}
    card._clarifyActivityTimer = null;
  }
  if (card._clarifyCountdownTimer) {
    try { clearInterval(card._clarifyCountdownTimer); } catch {}
    card._clarifyCountdownTimer = null;
  }
  const timerEl = card.querySelector('.clarify-timeout');
  if (timerEl) timerEl.remove();
}

/**
 * Show a live countdown on a regular clarify card. When the deadline hits,
 * lock the card and post the first option as a backup if the agent timer
 * already fired, submitClarifyResponse is a no-op.
 */
function startClarifyCountdown(card, { tabId, clarifyId, deadlineTs, firstOption }) {
  if (!card || !deadlineTs || deadlineTs <= 0) return;
  clearClarifyCountdown(card);

  // The label says what the timeout does; the ring in the corner shows how much time is left.
  const timerEl = document.createElement('div');
  timerEl.className = 'clarify-timeout';
  const labelEl = document.createElement('span');
  labelEl.className = 'clarify-timeout-label';
  const ringEl = createTimeoutRing();
  timerEl.append(labelEl, ringEl);
  card.appendChild(timerEl);
  // The full period (typing renews the deadline to a whole period again); a restored card without
  // it falls back to what was left when the countdown started.
  const configuredTotalMs = (Number(card.dataset.timeoutSec) || 0) * 1000;
  const totalMs = Math.max(configuredTotalMs, Math.max(0, (Number(card.dataset.deadlineTs) || deadlineTs) - Date.now()));

  const tick = () => {
    if (card.classList.contains('clarify-answered')) {
      clearClarifyCountdown(card);
      return;
    }
    const activeDeadlineTs = Number(card.dataset.deadlineTs) || deadlineTs;
    const remainingMs = Math.max(0, activeDeadlineTs - Date.now());
    const remainingSec = Math.ceil(remainingMs / 1000);
    // Name the answer when it is one of the buttons; a 'finish' timeout
    // with no named option lets the run continue on its own.
    const timeoutAnswer = String(card.dataset.firstOption || firstOption || '');
    const continues = card.dataset.timeoutContinues === '1';
    // A WebBrain card's buttons carry a stable value ('once'/'deny') under a
    // localized label; the countdown names the label.
    const namedButton = continues ? null : Array.from(card.querySelectorAll('.clarify-option'))
      .find(button => button.textContent === timeoutAnswer || (!!button.dataset.value && button.dataset.value === timeoutAnswer));
    updateTimeoutRing(ringEl, remainingMs, totalMs);
    labelEl.textContent = typeof t === 'function'
      ? (continues
        ? t('sp.clarify.auto_timeout_continue', { seconds: remainingSec })
        : namedButton
          ? t('sp.clarify.auto_timeout_answer', { answer: namedButton.textContent.slice(0, 80), seconds: remainingSec })
          : t('sp.clarify.auto_timeout', { seconds: remainingSec }))
      : `Auto-selects in ${remainingSec}s`;
    if (remainingMs <= 0) {
      clearClarifyCountdown(card);
      // Backup path: if agent already settled, this is a no-op on the agent
      // side; still locks the card for the user.
      submitClarify(card, tabId, clarifyId, firstOption, 'timeout');
    }
  };
  tick();
  card._clarifyCountdownTimer = setInterval(tick, 250);
}

function applyClarifyTimeoutExtension(data) {
  const clarifyId = String(data?.clarifyId || '');
  const deadlineTs = Number(data?.deadlineTs);
  const timeoutSec = Number(data?.timeoutSec);
  if (!clarifyId || !Number.isFinite(deadlineTs) || deadlineTs <= 0) return;
  for (const card of document.querySelectorAll('.clarify-card')) {
    if (String(card.dataset.clarifyId || '') !== clarifyId) continue;
    if (card.classList.contains('clarify-answered')) continue;
    const currentDeadlineTs = Number(card.dataset.deadlineTs) || 0;
    if (deadlineTs < currentDeadlineTs) continue;
    card.dataset.deadlineTs = String(Math.floor(deadlineTs));
    if (Number.isFinite(timeoutSec) && timeoutSec > 0) {
      card.dataset.timeoutSec = String(Math.floor(timeoutSec));
    }
    if (!card._clarifyCountdownTimer) {
      const rawTabId = card.dataset.scheduledTabId ?? card.dataset.tabId;
      const tabId = rawTabId != null && rawTabId !== '' ? Number(rawTabId) : currentTabId;
      const firstOption = card.dataset.firstOption
        || card.querySelector('.clarify-option')?.dataset?.value
        || card.querySelector('.clarify-option')?.textContent
        || '(no response — timed out)';
      if (tabId != null && !Number.isNaN(tabId)) {
        startClarifyCountdown(card, { tabId, clarifyId, deadlineTs, firstOption });
      }
    }
  }
  schedulePersist();
}

/**
 * Treat custom-answer input as activity, not silence. Renew immediately on
 * the first keystroke and periodically while typing so the agent cannot
 * auto-select an option out from under an in-progress answer.
 */
function keepClarifyAliveWhileTyping(card, tabId, clarifyId, input) {
  if (!card || card.classList.contains('clarify-answered') || !input?.value?.length) return;
  const timeoutSec = Number(card.dataset.timeoutSec);
  if (!Number.isFinite(timeoutSec) || timeoutSec <= 0) return;

  const sendActivity = () => {
    card._clarifyActivityTimer = null;
    if (card.classList.contains('clarify-answered') || !input.value.length) return;
    const activityTs = Date.now();
    card._lastClarifyActivitySentAt = activityTs;
    card.dataset.deadlineTs = String(Math.floor(activityTs + timeoutSec * 1000));
    schedulePersist();
    sendToBackground('clarify_input_activity', { tabId, clarifyId })
      .then((response) => {
        if (response?.matched) applyClarifyTimeoutExtension(response);
      })
      .catch(() => { /* the live run may have settled between keystrokes */ });
  };

  const now = Date.now();
  const minIntervalMs = Math.max(250, Math.min(5000, timeoutSec * 500));
  const lastSentAt = Number(card._lastClarifyActivitySentAt) || 0;
  const elapsedMs = now - lastSentAt;
  if (!lastSentAt || elapsedMs >= minIntervalMs) {
    if (card._clarifyActivityTimer) clearTimeout(card._clarifyActivityTimer);
    sendActivity();
    return;
  }
  if (card._clarifyActivityTimer) clearTimeout(card._clarifyActivityTimer);
  card._clarifyActivityTimer = setTimeout(sendActivity, minIntervalMs - elapsedMs);
}

/**
 * Lock a clarify card after the agent auto-selected (timeout or Instant).
 * Does not re-send clarify_response — the agent already resolved its pending Promise.
 */
function lockClarifyCardFromAuto(data) {
  const clarifyId = String(data?.clarifyId || '');
  if (!clarifyId) return;
  const answer = String(data?.answer || '').trim();
  const source = String(data?.source || 'timeout');
  for (const card of document.querySelectorAll('.clarify-card')) {
    if (String(card.dataset.clarifyId || '') !== clarifyId) continue;
    if (card.classList.contains('clarify-answered')) return;
    // WebBrain's own cards never time out, except the unverified-step card
    // of a quality check: it locks on the timeout's answer like a question.
    const unverifiedStep = card.dataset.unverifiedStepConfirmation === '1';
    if (card.dataset.permission === '1' || card.dataset.submitConfirmation === '1'
      || card.dataset.recipientConfirmation === '1' || card.dataset.mutationConfirmation === '1'
      || card.dataset.modeConfirmation === '1' || card.dataset.videoLengthConfirmation === '1' || card.dataset.downloadReadConfirmation === '1') return;
    clearClarifyCountdown(card);
    card.classList.add('clarify-answered');
    for (const el of card.querySelectorAll('button, input')) {
      el.disabled = true;
    }
    const answered = document.createElement('div');
    answered.className = 'clarify-your-answer';
    const prefix = source === 'auto'
      ? (typeof t === 'function' ? t('sp.clarify.auto_selected_instant') : 'Auto-selected (Instant):')
      : (typeof t === 'function' ? t('sp.clarify.auto_selected') : 'Auto-selected (timed out):');
    // Its answer is a stable value; show the button's label.
    const answerLabel = unverifiedStep
      ? Array.from(card.querySelectorAll('.clarify-option')).find(button => button.dataset.value === answer)?.textContent || answer
      : answer;
    answered.textContent = data?.continues === true || card.dataset.timeoutContinues === '1'
      ? (typeof t === 'function' ? t('sp.clarify.continued') : 'No reply — WebBrain continued the task')
      : `${prefix} ${answerLabel}`;
    card.appendChild(answered);
    placeAnsweredClarifyCardInTimeline(card);
    scrollToBottom();
    return;
  }
}

/**
 * Render a planner gate card — structured plan with approve/cancel.
 */
function renderPlanReviewCard(data) {
  hideActivity();
  const tabId = data?.tabId ?? currentTabId;
  if (tabId == null) return;
  let assistantEl = currentAssistantEl;
  if (!assistantEl) {
    resetChatNavigation();
    assistantEl = addMessage('assistant', '');
    currentAssistantEl = assistantEl;
    const questionEl = precedingUserMessage(assistantEl);
    beginReadingFirstTurn(questionEl, assistantEl);
  }

  const planId = String(data.planId || '');
  if (!planId) return;

  const existing = [...messagesEl.querySelectorAll('.plan-review-card')]
    .find(card => String(card.dataset.planId || '') === planId
      && String(card.dataset.tabId || '') === String(tabId)
      && (!data.requestId || card.dataset.runRequestId === String(data.requestId))
      && (!data.runId || card.dataset.runId === String(data.runId)));
  if (existing) {
    if (!existing.classList.contains('plan-reviewed')) {
      bindPlanReviewCard(existing);
      setPlanReviewAwaiting(tabId, true, existing.closest('.message.assistant'));
    }
    return;
  }

  const content = assistantEl.querySelector('.message-content');
  if (!content) return;

  const card = document.createElement('div');
  card.className = 'plan-review-card';
  card.dataset.planId = planId;
  card.dataset.tabId = String(tabId);
  if (data.requestId) card.dataset.runRequestId = String(data.requestId);
  if (data.runId) card.dataset.runId = String(data.runId);
  card.dataset.editing = 'false';
  const planTimeoutSec = Number(data.timeoutSec);
  const planDeadlineTs = Number(data.deadlineTs);
  if (Number.isFinite(planTimeoutSec) && planTimeoutSec > 0 && Number.isFinite(planDeadlineTs) && planDeadlineTs > 0) {
    card.dataset.timeoutSec = String(Math.floor(planTimeoutSec));
    card.dataset.deadlineTs = String(Math.floor(planDeadlineTs));
  }

  const header = document.createElement('div');
  header.className = 'plan-review-header';
  const titleEl = document.createElement('div');
  titleEl.className = 'plan-review-title';
  titleEl.textContent = typeof t === 'function' ? t('sp.plan.title') : 'Review plan';
  header.appendChild(titleEl);
  const confidenceText = planReviewConfidenceText(data.plan);
  if (confidenceText) {
    const confidenceEl = document.createElement('div');
    confidenceEl.className = 'plan-review-confidence';
    confidenceEl.textContent = typeof t === 'function'
      ? t('sp.plan.confidence', { confidence: confidenceText })
      : `Confidence ${confidenceText}`;
    header.appendChild(confidenceEl);
  }
  card.appendChild(header);

  // Match the agent-side scratchpad cap (formatPlanScratchpad keeps up to 8000
  // chars). A lower display cap would silently drop the plan's tail the moment
  // the user edits a long plan, since the edited textarea becomes the pinned
  // text. (#5)
  const compactMarkdown = String(data.markdown || data.plan?.summary || '').slice(0, 8000);
  const verboseMarkdown = String(data.verboseMarkdown || compactMarkdown).slice(0, 8000);
  const useVerbosePlan = verboseMode && !!data.verboseMarkdown;
  const originalMarkdown = useVerbosePlan ? verboseMarkdown : compactMarkdown;
  card.dataset.planMarkdownMode = useVerbosePlan ? 'verbose' : 'compact';
  card.dataset.originalMarkdown = originalMarkdown;
  // Structured dirty checks always compare against compact display text so
  // step edits do not look "clean" relative to a verbose original blob.
  card.dataset.originalCompactMarkdown = compactMarkdown;
  card.dataset.planDirty = 'false';

  const view = renderPlanReviewView(data.plan, compactMarkdown);
  card.appendChild(view);

  const editHint = document.createElement('div');
  editHint.className = 'plan-review-hint';
  editHint.textContent = typeof t === 'function' ? t('sp.plan.edit_hint') : 'Optional: edit the plan as markdown';
  card.appendChild(editHint);

  const textarea = document.createElement('textarea');
  textarea.className = 'plan-review-edit';
  textarea.rows = useVerbosePlan ? 8 : 5;
  textarea.value = originalMarkdown;
  textarea.defaultValue = originalMarkdown;
  card.appendChild(textarea);

  const actions = document.createElement('div');
  actions.className = 'plan-review-actions';

  const approveBtn = document.createElement('button');
  approveBtn.type = 'button';
  approveBtn.className = 'plan-review-approve';
  approveBtn.textContent = typeof t === 'function' ? t('sp.plan.approve') : 'Run';

  const changeBtn = document.createElement('button');
  changeBtn.type = 'button';
  changeBtn.className = 'plan-review-change';
  changeBtn.textContent = typeof t === 'function' ? t('sp.plan.edit_as_text') : 'Edit as text';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'plan-review-cancel';
  cancelBtn.textContent = typeof t === 'function' ? t('sp.plan.cancel') : 'Cancel';

  actions.appendChild(approveBtn);
  actions.appendChild(changeBtn);
  actions.appendChild(cancelBtn);
  card.appendChild(actions);
  mountPlanReviewEditor(card, view);
  // Anchor dirty-checks to the structured serializer's output, not the
  // planner markdown string, so renumbering/whitespace alone is not an edit.
  const initialSerialized = serializePlanDraftToMarkdown(getPlanReviewDraftFromDom(card));
  card.dataset.originalCompactMarkdown = initialSerialized;
  if (!useVerbosePlan) {
    card.dataset.originalMarkdown = initialSerialized;
    textarea.value = initialSerialized;
    textarea.defaultValue = initialSerialized;
  }
  bindPlanReviewCard(card);

  content.appendChild(card);
  setPlanReviewAwaiting(tabId, true, assistantEl);
  scrollToBottom({ force: true });
}

function submitPlanReview(card, tabId, planId, action, editedText) {
  if (card.classList.contains('plan-reviewed')) return;
  const activeAssistantEl = action === 'approve' ? reattachPlanReviewActiveRun(card) : null;
  const markdownMode = String(card.dataset.planMarkdownMode || 'compact') === 'verbose' ? 'verbose' : 'compact';
  card.classList.add('plan-reviewed');
  setPlanReviewAwaiting(tabId, false);
  if (action !== 'approve') {
    const requestId = String(card.dataset.runRequestId || '');
    if (requestId) cancelledRunRecoveryRequestIds.add(requestId);
    setTabAbortRequested(tabId, true);
    card.remove();
    scrollToBottom();
    sendPlanReviewDecisionWithReconnect({
      tabId, planId, decision: action, editedText, markdownMode,
    }, requestId).catch(() => {});
    return;
  }
  for (const el of card.querySelectorAll('button, textarea')) {
    el.disabled = true;
  }
  const note = document.createElement('div');
  note.className = 'plan-review-note';
  const expiredText = () => (typeof t === 'function' ? t('sp.plan.expired') : 'This plan is no longer awaiting review — the run was cancelled.');
  const failureText = (error) => isBackgroundConnectionError(error)
    ? 'WebBrain reloaded or the background worker stopped before this plan could be approved. Reload the sidebar and try again.'
    : expiredText();

  sendPlanReviewDecisionWithReconnect(
    { tabId, planId, decision: action, editedText, markdownMode },
    String(card.dataset.runRequestId || ''),
  )
    .then((res) => {
      if (action !== 'approve') return;
      if (res?.matched) {
        card.remove();
        void restoreActiveRunState(tabId);
      } else {
        note.textContent = expiredText();
        card.appendChild(note);
        setPlanReviewAwaiting(tabId, false);
        if (activeAssistantEl) clearPlanReviewActiveRun(activeAssistantEl, tabId);
      }
      scrollToBottom();
    })
    .catch((error) => {
      if (action === 'approve') {
        note.textContent = failureText(error);
        card.appendChild(note);
        card.classList.remove('plan-reviewed');
        for (const el of card.querySelectorAll('button, textarea')) {
          el.disabled = false;
        }
        // The submission stopped the ring; the review is still live.
        startPlanReviewTimeoutRing(card);
        setPlanReviewAwaiting(tabId, true, activeAssistantEl || card.closest('.message.assistant'));
        scrollToBottom();
      }
    });
}

function submitClarify(card, tabId, clarifyId, answer, source) {
  if (card.dataset.pendingReconciliation === '1' && (source === 'option' || source === 'text')) source = 'manual';
  // Lock the card so the user can't double-submit and so it's visually
  // clear what was chosen. The pending Promise on the agent side only
  // accepts the first response anyway, but UI feedback matters.
  if (card.classList.contains('clarify-answered') || card.classList.contains('clarify-obsolete')) return;
  const requestId = String(card.dataset.runRequestId || card.closest('.message.assistant')?.dataset.runRequestId || '');
  const submissionKey = clarificationSubmissionKey(tabId, requestId, clarifyId);
  if (submittedClarificationIds.has(submissionKey)) return;
  submittedClarificationIds.add(submissionKey);
  while (submittedClarificationIds.size > 256) submittedClarificationIds.delete(submittedClarificationIds.values().next().value);
  card.classList.add('clarify-answered');
  clearClarifyCountdown(card);

  // Permission cards are transient: once the user chooses, remove the card
  // entirely so it doesn't linger at the bottom of the conversation (it could
  // otherwise render below the run's final result). General clarify cards stay
  // visible, locked, with the chosen answer shown.
  if (card.dataset.permission === '1') {
    card.remove();
  } else {
    for (const el of card.querySelectorAll('button, input')) {
      el.disabled = true;
    }
    const answered = document.createElement('div');
    answered.className = 'clarify-your-answer';
    let prefix;
    if (source === 'timeout') {
      prefix = typeof t === 'function' ? t('sp.clarify.auto_selected') : 'Auto-selected (timed out):';
    } else if (source === 'auto') {
      prefix = typeof t === 'function' ? t('sp.clarify.auto_selected_instant') : 'Auto-selected (Instant):';
    } else {
      prefix = typeof t === 'function' ? t('sp.clarify.your_answer') : 'Your answer:';
    }
    // A WebBrain card sends a stable value; its backup timeout submit has no
    // clicked label, so the unverified-step card names the matching button.
    const answerLabel = card.dataset.answerLabel
      || (card.dataset.unverifiedStepConfirmation === '1'
        ? Array.from(card.querySelectorAll('.clarify-option')).find(button => button.dataset.value === answer)?.textContent
        : '')
      || answer;
    answered.textContent = source === 'timeout' && card.dataset.timeoutContinues === '1'
      ? (typeof t === 'function' ? t('sp.clarify.continued') : 'No reply — WebBrain continued the task')
      : `${prefix} ${answerLabel}`;
    card.appendChild(answered);
    placeAnsweredClarifyCardInTimeline(card);
    scrollToBottom();
  }

  // IMPORTANT: include `target: 'background'`. Without it, background's
  // message router (chrome.runtime.onMessage in background.js) silently
  // drops the message — the very first line is
  //   if (msg.target !== 'background') return;
  // …and the agent's pending clarify Promise hangs forever, leaving the
  // run stuck in `status: "running"` even after the user answers. Use
  // sendToBackground() rather than chrome.runtime.sendMessage directly
  // so the target field is always injected.
  const isScheduledClarify = !!card.dataset.scheduledJobId;
  if (isScheduledClarify) {
    clearActiveChatPayloadForTab(tabId);
    const msgEl = card.closest('.message.assistant');
    const scheduledJobId = card.dataset.scheduledJobId;
    if (msgEl && (!currentAssistantEl || currentAssistantEl.dataset?.scheduledJobId === scheduledJobId)) {
      currentAssistantEl = msgEl;
    }
    setTabProcessing(tabId, true);
    setTabAbortRequested(tabId, false);
    syncSendButtonState();
    hideRecommendedActions();
    startThinkingActivity();
  }
  const clarifyPayload = { tabId, clarifyId, answer, source };
  // Timeout / Instant auto-selects are not user-authored answers — skip user-memory.
  const isAutoClarify = source === 'timeout' || source === 'auto';
  if (!isAutoClarify && card.dataset.memorySource) {
    clarifyPayload.memorySource = card.dataset.memorySource;
  }
  if (!isAutoClarify && card.dataset.memoryQuestion) {
    clarifyPayload.question = card.dataset.memoryQuestion;
  }
  sendToBackground('clarify_response', clarifyPayload)
    .then(response => {
      if (response?.matched !== false) return;
      submittedClarificationIds.delete(submissionKey);
      card.dataset.clarifySubmissionFailed = '1';
      if (sameTabId(currentTabId, tabId)) void restoreActiveRunState(tabId);
    })
    .catch(() => {
      submittedClarificationIds.delete(submissionKey);
      card.dataset.clarifySubmissionFailed = '1';
      if (sameTabId(currentTabId, tabId)) void restoreActiveRunState(tabId);
      if (isScheduledClarify) {
        setTabProcessing(tabId, false);
        setTabAbortRequested(tabId, false);
        if (sameTabId(currentTabId, tabId)) {
          syncSendButtonState();
          hideActivity();
        }
        drainQueuedPromptsAfterRunSettles(tabId);
      }
      /* background may be torn down — clarify state already lives there */
    });
}


/**
 * The numbered answer a digit picks on the live clarify card, or null.
 *
 * The digit only counts where nothing else claims the keyboard: no focus, the
 * composer, or the card itself. A field with text in it keeps the digit as
 * text, so an answer the user is typing is never cut short; an empty field
 * gives it up, which is what makes "1" work while the card's own input holds
 * the caret. The lowest card is the live one — an older unanswered card sits
 * above it, already invalidated or abandoned.
 */
function clarifyShortcutOption(event) {
  if (event.defaultPrevented || event.isComposing) return null;
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return null;
  if (!/^[1-9]$/.test(event.key)) return null;
  const cards = document.querySelectorAll('.clarify-card:not(.clarify-answered):not(.clarify-obsolete)');
  const card = cards[cards.length - 1];
  if (!card) return null;
  const active = document.activeElement;
  if (active && active !== document.body && active !== inputEl && !card.contains(active)) return null;
  const tag = active?.tagName;
  if (tag === 'SELECT' || active?.isContentEditable) return null;
  if ((tag === 'INPUT' || tag === 'TEXTAREA') && String(active.value || '')) return null;
  const option = card.querySelector(`.clarify-option[data-shortcut="${event.key}"]`);
  return option && !option.disabled ? option : null;
}

function handleClarifyShortcutKeydown(event) {
  const option = clarifyShortcutOption(event);
  if (!option) return;
  // preventDefault keeps the digit out of the composer it was typed into.
  event.preventDefault();
  event.stopPropagation();
  // Click the button rather than answering here, so a permission card's own
  // label bookkeeping and a scheduled card's tab still go through one path.
  option.click();
}

document.addEventListener('keydown', handleClarifyShortcutKeydown, true);

// ==========================================================================
// ACTIVITY HISTORY — retained in every mode, revealed by verbose mode
// ==========================================================================

function placeAnsweredClarifyCardInTimeline(card) {
  const content = card?.closest('.message-content');
  if (!content || card.parentElement !== content) return;
  const textEl = [...content.children]
    .find(child => child.classList.contains('message-text')) || null;
  if (!textEl) return;

  // Clarify prompts are appended after the text element so the blocking card
  // is always the live edge while it awaits input. Once answered, move the
  // card immediately before that text cursor. Verbose tool calls already
  // insert at the cursor; compact mode creates a fresh steps segment there,
  // keeping resumed activity and the final answer after the Q&A in time order.
  content.insertBefore(card, textEl);
}

function getOrCreateStepsContainer(assistantEl = currentAssistantEl) {
  if (!assistantEl) return null;
  const content = assistantEl.querySelector('.message-content');
  const textEl = [...content.children]
    .find(child => child.classList.contains('message-text')) || null;
  if (!textEl) return null;

  // Answered clarifications and slash responses are timeline boundaries.
  // Reusing an earlier compact steps container would place resumed events
  // above the response, so only reuse a segment after the latest boundary and before the
  // final-text cursor.
  const latestBoundary = [...content.children]
    .reverse()
    .find(child => child.matches('.clarify-card.clarify-answered, .slash-command-output')) || null;
  let candidate = latestBoundary
    ? latestBoundary.nextElementSibling
    : content.firstElementChild;
  let container = null;
  while (candidate && candidate !== textEl) {
    if (candidate.classList.contains('steps-container')) {
      container = candidate;
      break;
    }
    candidate = candidate.nextElementSibling;
  }
  if (!container) {
    container = document.createElement('div');
    container.className = 'steps-container';
    content.insertBefore(container, textEl);
  }
  return container;
}

function findLastActiveCompactStep(toolName = '', callId = '') {
  if (!currentAssistantEl) return null;
  const activeSteps = [...currentAssistantEl.querySelectorAll('.steps-container .step-item.active')];
  if (callId) {
    return activeSteps.find(step => step.dataset.callId === String(callId)) || null;
  }
  if (toolName) {
    const matchingStep = activeSteps
      .slice()
      .reverse()
      .find(step => step.dataset.tool === toolName);
    return matchingStep || null;
  }
  return activeSteps.at(-1) || null;
}

// When a step completes or fails, restore its friendly localized label so any
// transient tool_progress message (which may be English-only) does not linger,
// and clear the progress marker so future locale changes refresh the label.
function restoreStepFriendlyLabel(step) {
  if (!step || !step.dataset?.tool) return;
  const label = step.querySelector('.step-label');
  if (isTerminalDoneTool(step.dataset.tool)) {
    const failed = step.querySelector('.step-icon')?.classList.contains('fail')
      || step.dataset.rejectedCompletion === 'true';
    const key = step.dataset.rejectedCompletion === 'true'
      ? 'sp.tool.done.rejected'
      : (failed ? 'sp.tool.done.failed' : 'sp.tool.done.completed');
    if (label) label.textContent = String(t(key)).trim();
    step.dataset.doneLabelKey = key;
    step.dataset.labelSource = 'done-terminal';
    return;
  }
  if (label) {
    let stepArgs = null;
    try {
      stepArgs = step.dataset.args ? JSON.parse(step.dataset.args) : null;
    } catch {
      stepArgs = null;
    }
    label.textContent = friendlyToolLabel(step.dataset.tool, stepArgs);
  }
  step.dataset.labelSource = 'friendly';
}

function appendCompactStep(toolName, args, callId = '', parallel = false) {
  const container = getOrCreateStepsContainer();
  if (!container) return;

  // A previous call may live before an answered clarification boundary while
  // this call belongs to the new segment after it. Never leave the old spinner
  // active merely because the timeline now has more than one steps container,
  // unless both calls belong to the same concurrent parallel span.
  const prev = findLastActiveCompactStep();
  if (prev && !(parallel && prev.dataset?.parallel === 'true')) {
    prev.classList.remove('active');
    prev.classList.add('done');
    const icon = prev.querySelector('.step-icon');
    if (icon) { icon.className = 'step-icon check'; icon.textContent = '\u2713'; }
    restoreStepFriendlyLabel(prev);
  }

  if (isTerminalDoneTool(toolName)) {
    // Collapse retries only within this segment, never across a user-visible
    // slash response or answered clarification.
    const rejectedSteps = container.querySelectorAll(
      '.step-item[data-tool="done"][data-rejected-completion="true"], .step-item[data-tool="done_json"][data-rejected-completion="true"]',
    );
    const priorRejected = rejectedSteps[rejectedSteps.length - 1];
    if (priorRejected) {
      priorRejected.classList.remove('done');
      priorRejected.classList.add('active');
      priorRejected.dataset.rejectedCompletion = 'pending';
      const priorIcon = priorRejected.querySelector('.step-icon');
      if (priorIcon) {
        priorIcon.className = 'step-icon spinning';
        priorIcon.textContent = '';
      }
      const priorLabel = priorRejected.querySelector('.step-label');
      if (priorLabel) priorLabel.textContent = friendlyToolLabel(toolName, args);
      priorRejected.dataset.args = safeLabelArgs(args);
      priorRejected.dataset.labelSource = 'friendly';
      const priorDetails = priorRejected.nextElementSibling;
      if (priorDetails?.classList?.contains('step-details')) {
        const priorArgs = priorDetails.querySelector('.detail-args');
        if (priorArgs) priorArgs.textContent = JSON.stringify(args, null, 2);
        priorDetails.querySelectorAll('.detail-result').forEach((resultEl) => resultEl.remove());
      }
      return;
    }
  }

  const step = document.createElement('div');
  step.className = 'step-item active';
  step.dataset.tool = toolName;
  step.dataset.args = safeLabelArgs(args);
  step.dataset.labelSource = 'friendly';
  if (callId) step.dataset.callId = String(callId);
  if (parallel) step.dataset.parallel = 'true';

  const icon = document.createElement('span');
  icon.className = 'step-icon spinning';
  icon.textContent = '';

  const label = document.createElement('span');
  label.className = 'step-label';
  label.textContent = friendlyToolLabel(toolName, args);

  // Small toggle to peek at details
  const toggle = document.createElement('button');
  toggle.className = 'step-details-toggle';
  toggle.textContent = t('sp.step.details');

  step.appendChild(icon);
  step.appendChild(label);
  step.appendChild(toggle);
  container.appendChild(step);

  // Hidden details panel (populated when result arrives)
  const details = document.createElement('div');
  details.className = 'step-details';
  details.innerHTML = `<div class="detail-label">${escapeHtml(t('sp.step.input_label'))}</div><div class="detail-args">${escapeHtml(JSON.stringify(args, null, 2))}</div>`;
  container.appendChild(details);
  bindCompactStepDetailsToggle(toggle);
}

function updateActiveToolProgress(toolName, message, callId = '') {
  if (!currentAssistantEl || !message) return;
  if (verboseMode) {
    const content = currentAssistantEl.querySelector('.message-content');
    const awaiting = Array.from(content?.querySelectorAll('.tool-call[data-awaiting-result="true"]') || []);
    const active = callId
      ? awaiting.find(el => el.dataset.callId === String(callId))
      : awaiting.reverse().find(el => !toolName || el.dataset.toolName === toolName);
    const label = active?.querySelector('.tool-call-name');
    if (label) label.textContent = ` ${message}`;
    return;
  }
  const active = findLastActiveCompactStep(toolName, callId);
  const label = active?.querySelector('.step-label');
  if (label) label.textContent = message;
  if (active) active.dataset.labelSource = 'progress';
}

function markLastStepDone(toolName, result, callId = '') {
  // A blocking clarify/confirmation tool emits its result only after its card
  // is answered. Settle that original pre-card step; do not create or search a
  // post-card container until a later tool_call actually starts there.
  const active = findLastActiveCompactStep(toolName, callId);
  if (active) {
    active.classList.remove('active');
    active.classList.add('done');
    const rejectedCompletion = isTerminalDoneTool(toolName) && result?.blockedDone === true;
    if (isTerminalDoneTool(toolName)) {
      active.dataset.rejectedCompletion = rejectedCompletion ? 'true' : 'false';
    }
    const failed = rejectedCompletion
      || !!result?.error
      || result?.success === false
      || result?.outcome === 'failed';
    const icon = active.querySelector('.step-icon');
    if (icon) {
      icon.className = failed ? 'step-icon fail' : 'step-icon check';
      icon.textContent = failed ? '\u2717' : '\u2713';
    }
    if (isTerminalDoneTool(toolName)) {
      const label = active.querySelector('.step-label');
      if (label) {
        const key = rejectedCompletion
          ? 'sp.tool.done.rejected'
          : (failed ? 'sp.tool.done.failed' : 'sp.tool.done.completed');
        label.textContent = String(t(key)).trim();
        active.dataset.doneLabelKey = key;
        active.dataset.labelSource = 'done-terminal';
      }
    } else {
      // A transient tool_progress message may have overwritten the friendly
      // label; restore the localized label now that the result arrived so a
      // later locale change or transcript restore shows the right text.
      restoreStepFriendlyLabel(active);
    }

    // Append result to the details panel
    const details = active.nextElementSibling;
    if (details && details.classList.contains('step-details')) {
      const resultDiv = document.createElement('div');
      resultDiv.className = 'detail-result';
      resultDiv.innerHTML = `<div class="detail-label">${escapeHtml(t('sp.step.result_label'))}</div>${escapeHtml((['auto_screenshot', 'staged_screenshot'].includes(toolName) && typeof result?.description === 'string' ? JSON.stringify(result, null, 2) : truncate(JSON.stringify(result), 1200)))}`;
      const expandAll = details.querySelector?.('.step-expand-all') || null;
      if (expandAll && typeof details.insertBefore === 'function') details.insertBefore(resultDiv, expandAll);
      else details.appendChild(resultDiv);
    }
  }
}

function markLastStepFailed() {
  const active = findLastActiveCompactStep();
  if (active) {
    active.classList.remove('active');
    active.classList.add('done');
    const icon = active.querySelector('.step-icon');
    if (icon) { icon.className = 'step-icon fail'; icon.textContent = '\u2717'; }
    restoreStepFriendlyLabel(active);
  }
}

function finalizeSteps(assistantEl = currentAssistantEl) {
  if (!assistantEl) return;
  const isAborted = isTabAbortRequested(currentTabId);
  const actives = assistantEl.querySelectorAll('.step-item.active');
  actives.forEach(step => {
    step.classList.remove('active');
    step.classList.add('done');
    const isTerminal = isTerminalDoneTool(step.dataset?.tool);
    const failed = isAborted || isTerminal;
    const icon = step.querySelector('.step-icon');
    if (icon) {
      icon.className = failed ? 'step-icon fail' : 'step-icon check';
      icon.textContent = failed ? '\u2717' : '\u2713';
    }
    restoreStepFriendlyLabel(step);
  });
}

function appendVerboseToolCall(name, args, callId = '', parallel = false) {
  if (!currentAssistantEl) return;
  const content = currentAssistantEl.querySelector('.message-content');
  if (!content) return;
  content.querySelectorAll('.tool-call[data-awaiting-result="true"]').forEach(tool => {
    if (!(parallel && tool.dataset?.parallel === 'true')) {
      tool.dataset.awaitingResult = 'false';
    }
  });

  if (name === 'done') {
    const rejectedTools = content.querySelectorAll(
      '.tool-call[data-tool-name="done"][data-rejected-completion="true"]',
    );
    const latestBoundary = [...content.children].reverse()
      .find(child => child.matches('.clarify-card.clarify-answered, .slash-command-output'));
    const priorRejected = [...rejectedTools].reverse().find(tool => !latestBoundary
      || (latestBoundary.compareDocumentPosition(tool) & Node.DOCUMENT_POSITION_FOLLOWING));
    if (priorRejected) {
      priorRejected.querySelector('.tool-call-body').textContent = JSON.stringify(args, null, 2);
      priorRejected.querySelector('.tool-result')?.remove();
      const priorLabel = priorRejected.querySelector('.tool-call-name');
      if (priorLabel) priorLabel.textContent = ` ${name}`;
      priorRejected.dataset.rejectedCompletion = 'pending';
      priorRejected.dataset.awaitingResult = 'true';
      return;
    }
  }

  const el = document.createElement('div');
  el.className = 'tool-call';
  el.dataset.toolName = name || '';
  el.dataset.awaitingResult = 'true';
  if (callId) el.dataset.callId = String(callId);
  if (parallel) el.dataset.parallel = 'true';

  const header = document.createElement('div');
  header.className = 'tool-call-header';
  const icon = document.createElement('span');
  icon.className = 'icon';
  icon.textContent = '\u26A1';
  const nameLabel = document.createElement('span');
  nameLabel.className = 'tool-call-name';
  nameLabel.textContent = ` ${name || ''}`;
  header.append(icon, nameLabel);

  const body = document.createElement('div');
  body.className = 'tool-call-body';
  body.textContent = JSON.stringify(args, null, 2);

  el.append(header, body);
  const textEl = content.querySelector('.message-text');
  content.insertBefore(el, textEl);
}

function appendVerboseToolResult(name, result, callId = '') {
  if (!currentAssistantEl) return;
  const content = currentAssistantEl.querySelector('.message-content');
  const awaitingTools = content?.querySelectorAll('.tool-call[data-awaiting-result="true"]') || [];
  const lastTool = callId
    ? Array.from(awaitingTools).find(tool => tool.dataset.callId === String(callId))
    : Array.from(awaitingTools)
        .reverse()
        .find(tool => !name || tool.dataset.toolName === name);
  if (!lastTool) return;

  const resultEl = document.createElement('div');
  resultEl.className = 'tool-result';
  resultEl.textContent = (['auto_screenshot', 'staged_screenshot'].includes(name) && typeof result?.description === 'string' ? JSON.stringify(result, null, 2) : truncate(JSON.stringify(result), 200));
  lastTool.appendChild(resultEl);

  if (name === 'done') {
    const rejected = result?.blockedDone === true;
    const failed = rejected
      || !!result?.error
      || result?.success === false
      || result?.outcome === 'failed';
    lastTool.dataset.rejectedCompletion = rejected ? 'true' : 'false';
    const nameLabel = lastTool.querySelector('.tool-call-name');
    if (nameLabel) nameLabel.textContent = rejected
      ? t('sp.tool.done.rejected')
      : (failed ? t('sp.tool.done.failed') : t('sp.tool.done.completed'));
  }
  lastTool.dataset.awaitingResult = 'false';
}

function looksLikeRawToolCallText(text) {
  return /<\/?(?:tool_call|function|parameter)\b|<\|\/?tool_call|ref_id\s*["']?\s*[:=]\s*["']?ref_\d+/i.test(String(text || ''));
}

const streamedAssistantTextByEl = new WeakMap();
const streamedAssistantRenderFrameByEl = new WeakMap();

function getStreamedAssistantText(textEl) {
  return streamedAssistantTextByEl.get(textEl) || textEl?.dataset?.streamedAssistantText || '';
}

function hasStreamedAssistantText(textEl) {
  return !!textEl && (
    streamedAssistantTextByEl.has(textEl)
    || textEl.dataset.streamedAssistantActive === 'true'
    || !!textEl.dataset.streamedAssistantText
  );
}

function clearStreamedAssistantText(textEl) {
  if (!textEl) return;
  const frame = streamedAssistantRenderFrameByEl.get(textEl);
  if (frame != null) cancelAnimationFrame(frame);
  streamedAssistantRenderFrameByEl.delete(textEl);
  streamedAssistantTextByEl.delete(textEl);
  delete textEl.dataset.streamedAssistantActive;
  delete textEl.dataset.streamedAssistantText;
}

function renderStreamedAssistantMarkdownNow(textEl) {
  if (!textEl || textEl.dataset.suppressToolCallStream === 'true') return;
  const streamedText = getStreamedAssistantText(textEl);
  if (!streamedText) return;
  textEl.innerHTML = formatMarkdown(streamedText, { enhance: false, recoverNestedMarkdown: true });
  scrollToBottom();
}

function scheduleStreamedAssistantMarkdownRender(textEl) {
  if (!textEl || streamedAssistantRenderFrameByEl.has(textEl)) return;
  const frame = requestAnimationFrame(() => {
    if (streamedAssistantRenderFrameByEl.get(textEl) !== frame) return;
    streamedAssistantRenderFrameByEl.delete(textEl);
    renderStreamedAssistantMarkdownNow(textEl);
  });
  streamedAssistantRenderFrameByEl.set(textEl, frame);
}

function flushPendingStreamedAssistantMarkdownRenders(root = messagesEl) {
  root?.querySelectorAll?.('.message-text[data-streamed-assistant-active="true"]').forEach((textEl) => {
    const frame = streamedAssistantRenderFrameByEl.get(textEl);
    if (frame == null) return;
    cancelAnimationFrame(frame);
    streamedAssistantRenderFrameByEl.delete(textEl);
    renderStreamedAssistantMarkdownNow(textEl);
  });
}

function markResponseIncomplete(assistantEl, { retrying = false } = {}) {
  const textEl = assistantEl.querySelector('.message-text');
  if (!textEl) return;
  renderStreamedAssistantMarkdownNow(textEl);
  const partialText = getStreamedAssistantText(textEl);
  if (partialText || textEl.textContent.trim()) {
    textEl.dataset.responseIncomplete = 'true';
    // Only retained retries need raw text in persisted markup. The journal
    // remains authoritative; this also keeps a restored partial readable
    // when its original deltas have already been acknowledged.
    if (partialText) textEl.dataset.streamedAssistantText = partialText;
    let note = assistantEl.querySelector('.response-incomplete-note');
    if (!note) {
      note = document.createElement('div');
      note.className = 'response-incomplete-note';
      note.setAttribute('role', 'status');
      textEl.after(note);
    }
    note.textContent = t(retrying ? 'sp.response.incomplete_retrying' : 'sp.response.incomplete');
  }
}

function beginResponseRetry(assistantEl, data = {}) {
  if (!assistantEl || data.reason !== 'stream_interrupted') return;
  assistantEl.dataset.responseRetrying = 'true';
  if (data.retainPartial === true) markResponseIncomplete(assistantEl, { retrying: true });
  showActivity(t('sp.activity.retrying_response'));
  schedulePersist();
}

function finishResponseRetry(assistantEl, { completed = false } = {}) {
  if (!assistantEl) return;
  delete assistantEl.dataset.responseRetrying;
  const textEl = assistantEl.querySelector('.message-text');
  const note = assistantEl.querySelector('.response-incomplete-note');
  if (completed) {
    if (textEl) delete textEl.dataset.responseIncomplete;
    note?.remove();
  } else {
    // Failed/cancelled retries may retain useful prose, but it remains
    // explicitly incomplete and excluded from saved conversation messages.
    if (note) note.textContent = t('sp.response.incomplete');
    if (textEl?.dataset.responseIncomplete === 'true') clearStreamedAssistantText(textEl);
  }
  schedulePersist();
}

function clearAssistantTextStreamState(assistantEl) {
  if (assistantEl?.dataset.responseRetrying === 'true') finishResponseRetry(assistantEl);
  const textEl = assistantEl?.querySelector('.message-text');
  if (!textEl) return;
  clearStreamedAssistantText(textEl);
  delete textEl.dataset.suppressToolCallStream;
}

function renderAssistantTextUpdate(assistantEl, content, options = {}) {
  const textEl = assistantEl.querySelector('.message-text');
  if (!textEl) return;
  const replacesIncompleteResponse = textEl.dataset.responseIncomplete === 'true';

  if (isStoppedByUserStatus(content)) {
    if (replacesIncompleteResponse) {
      finishResponseRetry(assistantEl);
      return;
    }
    textEl.innerHTML = t('sp.stopped_by_user_html');
    clearStreamedAssistantText(textEl);
    delete textEl.dataset.suppressToolCallStream;
    if (!assistantEl.querySelector('.msg-copy-btn:not(.scratchpad-copy-btn)')) addMessageCopyButton(assistantEl);
    return;
  }

  if (replacesIncompleteResponse || assistantEl.dataset.responseRetrying === 'true') {
    finishResponseRetry(assistantEl, { completed: true });
  }

  // Cost-limit text can stream before the terminal snapshot tells us whether
  // Retry or Continue is safe. Keep the bubble empty so the terminal renderer
  // can build the card with authoritative resume context.
  if (parseCostAllowanceError(content)) {
    textEl.replaceChildren();
    clearStreamedAssistantText(textEl);
    delete textEl.dataset.suppressToolCallStream;
    return;
  }

  if (renderSubscribeError(textEl, content)) {
    clearStreamedAssistantText(textEl);
    delete textEl.dataset.suppressToolCallStream;
    if (!assistantEl.querySelector('.msg-copy-btn:not(.scratchpad-copy-btn)')) addMessageCopyButton(assistantEl);
    return;
  }

  const streamedText = getStreamedAssistantText(textEl);
  const hasStreamedText = hasStreamedAssistantText(textEl);
  const restoredStreamNeedsReplacement = hasStreamedText && !streamedText;
  // Final text must keep the same Markdown fence structure shown during streaming.
  const renderedContent = formatMarkdown(content, { recoverNestedMarkdown: true });

  if (options.replace === true || restoredStreamNeedsReplacement || replacesIncompleteResponse) {
    // A rejected streamed terminal must replace its already-rendered deltas
    // even in Verbose mode; appending would leave the invalid plan visible.
    // Empty content clears the bubble (plan-only retry before recovery tools).
    if (content) {
      textEl.innerHTML = renderedContent;
      streamedAssistantTextByEl.set(textEl, String(content));
    } else {
      textEl.textContent = '';
      clearStreamedAssistantText(textEl);
    }
  } else if (verboseMode && !hasStreamedText) {
    // Verbose mode: append each non-streamed turn as its own paragraph so
    // intermediate prose is preserved alongside the steps log. Streaming
    // finals are already visible live, so format the authoritative terminal
    // content in place even when cleanup changed it from the raw stream.
    const para = document.createElement('div');
    para.className = 'reasoning-step';
    para.innerHTML = renderedContent;
    textEl.appendChild(para);
  } else {
    // Compact mode keeps only the latest blurb. A streamed final lands here
    // too for one authoritative render with terminal-only enhancements.
    textEl.innerHTML = renderedContent;
  }

  clearStreamedAssistantText(textEl);
  delete textEl.dataset.suppressToolCallStream;

  // Add copy button if not already present
  if (!assistantEl.querySelector('.msg-copy-btn:not(.scratchpad-copy-btn)')) {
    addMessageCopyButton(assistantEl);
  }
}

function isStoppedByUserStatus(content) {
  const text = String(content || '')
    .replace(/<\/?(?:[\w-]+:)?think\b[^>]*>/gi, '')
    .trim();
  return /^\[Stopped by user\]?$/i.test(text);
}

function clearTransientAssistantTextForToolCall() {
  if (!currentAssistantEl) return;
  if (currentAssistantEl.dataset.responseRetrying === 'true'
      || currentAssistantEl.querySelector('.message-text')?.dataset.responseIncomplete === 'true') {
    finishResponseRetry(currentAssistantEl, { completed: true });
  }
  const textEl = currentAssistantEl.querySelector('.message-text');
  if (!textEl) return;
  const text = textEl.textContent || '';
  if (!text.trim()) {
    clearStreamedAssistantText(textEl);
    delete textEl.dataset.suppressToolCallStream;
    return;
  }
  textEl.textContent = '';
  clearStreamedAssistantText(textEl);
  delete textEl.dataset.suppressToolCallStream;
}


// ==========================================================================
// UI Helpers
// ==========================================================================

// WebBrain Compass returns a 402 with one trailing billing action. Keep the
// matcher narrow so ordinary subscription text is not converted into billing UI.
const SUBSCRIBE_ERROR_RE = /(Subscribe for more usage|Upgrade to WebBrain Plus|Update payment method):\s*(https?:\/\/\S+)/i;
const SUBSCRIBE_ACTION_LABELS = { upgrade: 'sp.subscribe.upgrade', payment: 'st.account.update_payment', subscribe: 'sp.subscribe.btn' };
const SUBSCRIBE_RESUME_LABELS = { upgrade: 'sp.subscribe.resume_upgrade', payment: 'sp.subscribe.resume_payment', subscribe: 'sp.subscribe.resume' };
const COST_ALLOWANCE_ERROR_RE = /Cloud cost allowance reached:\s*(this session|total cloud\/router usage)\s+is\s+\$[\d.]+\s+against\s+the\s+\$([\d.]+)\s+limit\./i;
const COST_ALLOWANCE_BUMP_USD = 10;

function parseCostAllowanceError(content) {
  if (typeof content !== 'string') return null;
  const match = content.match(COST_ALLOWANCE_ERROR_RE);
  if (!match) return null;
  const limitUsd = Number(match[2]);
  if (!Number.isFinite(limitUsd) || limitUsd < 0) return null;
  return {
    scope: match[1].toLowerCase() === 'this session' ? 'session' : 'total',
    limitUsd,
    message: content.replace(/\s*Increase or reset the allowance in Settings(?: → Budgets)?\.\s*$/i, '').trim(),
  };
}

function formatCostAllowanceUsd(value) {
  const amount = Number(value);
  return '$' + (Number.isFinite(amount) && amount >= 0 ? amount : 0).toFixed(2);
}

function bindCostAllowanceButton(btn) {
  if (!btn || btn.dataset.bound) return;
  btn.dataset.bound = 'true';
  btn.addEventListener('click', async () => {
    if (btn.disabled) return;
    const scope = btn.dataset.costAllowanceScope === 'session' ? 'session' : 'total';
    const storageKey = scope === 'session' ? 'costAllowanceSessionUsd' : 'costAllowanceTotalUsd';
    const parsedLimit = Number(btn.dataset.costAllowanceLimit);
    btn.disabled = true;
    btn.textContent = '…';
    btn.setAttribute('aria-busy', 'true');

    try {
      const stored = await chrome.storage.local.get([storageKey]);
      const storedLimit = Number(stored?.[storageKey]);
      const currentLimit = Number.isFinite(storedLimit) && storedLimit >= 0
        ? storedLimit
        : (Number.isFinite(parsedLimit) && parsedLimit >= 0 ? parsedLimit : COST_ALLOWANCE_BUMP_USD);
      const nextLimit = Math.round((currentLimit + COST_ALLOWANCE_BUMP_USD) * 100) / 100;
      await chrome.storage.local.set({ [storageKey]: nextLimit });

      btn.dataset.costAllowanceLimit = String(nextLimit);
      btn.textContent = `✓ ${formatCostAllowanceUsd(nextLimit)}`;
      btn.setAttribute('aria-busy', 'false');
      btn.classList.add('cost-allowance-bumped');
      const card = btn.closest('.cost-allowance-error');
      const resumeBtn = card?.querySelector('.cost-allowance-retry-btn, .cost-allowance-continue-btn');
      if (resumeBtn) resumeBtn.hidden = false;
      const status = card?.querySelector('.cost-allowance-status');
      const scopeLabel = t(scope === 'session'
        ? 'st.display.cost_session_limit.label'
        : 'st.display.cost_total_limit.label');
      const success = `${scopeLabel}: ${formatCostAllowanceUsd(nextLimit)}`;
      if (status) status.textContent = success;
      showComposerToast(success, { duration: 5000 });
      schedulePersist();
    } catch (error) {
      btn.disabled = false;
      btn.textContent = '+ $10';
      btn.setAttribute('aria-busy', 'false');
      const failure = t('sp.error_prefix', {
        msg: error?.message || String(error || 'unknown error'),
      });
      const status = btn.closest('.cost-allowance-error')?.querySelector('.cost-allowance-status');
      if (status) status.textContent = failure;
      showComposerToast(failure, { duration: 5000 });
    }
  });
}

function parseSubscribeError(content) {
  if (typeof content !== 'string') return null;
  const m = content.match(SUBSCRIBE_ERROR_RE);
  if (!m) return null;
  // Strip trailing punctuation that markdown/markup might have appended.
  const url = m[2].replace(/[)\].,"'>]+$/, '');
  const message = content.slice(0, m.index).replace(/\s+$/, '').trim();
  return { url, message, action: /^Update payment/i.test(m[1]) ? 'payment' : (/^Upgrade/i.test(m[1]) ? 'upgrade' : 'subscribe') };
}

function openSubscribeUrl(url) {
  if (!url) return;
  try { chrome.tabs.create({ url }); }
  catch { window.open(url, '_blank', 'noopener'); }
}

// Render the quota error as a card with Subscribe and explicit resume actions. Returns
// true when `content` matched and the card was rendered into `textEl`, so the
// caller can skip its normal markdown rendering. The URL is stashed on the
// button's dataset so it survives chat-history restore (messagesEl.innerHTML),
// where the click closure is lost and rebindSubscribeButtons re-attaches it.
// `continuation.restored` marks `quota` as replayed from a stored run, which
// proves a 402 happened, not that the allowance is spent now.
function renderSubscribeError(textEl, content, resumeMode = '', quota = null, continuation = {}) {
  // An automatic send resumes in the mode its run was routed to.
  if (resumeMode === 'auto') resumeMode = '';
  const parsed = parseSubscribeError(content);
  let metadata = quota;
  if (!metadata && textEl.dataset?.quota) {
    try { metadata = JSON.parse(textEl.dataset.quota); } catch { /* old history */ }
  }
  if (!metadata && parsed?.action === 'subscribe') metadata = { code: 'webbrain_cloud_free_tier_exceeded', subscribe_url: parsed.url, usage: {} };
  if (metadata?.code === 'webbrain_cloud_free_tier_exceeded' && typeof quotaController !== 'undefined') {
    // A replayed 402 can predate a weekly reset, so only a live one zeros the rows.
    if (quota && continuation?.restored !== true) noteCompassPickerQuotaExhausted();
    let storedContext = {};
    try { storedContext = JSON.parse(textEl.dataset.quotaContext || '{}'); } catch {}
    return quotaController.mount(textEl, metadata, {
      mode: resumeMode || storedContext.mode || textEl.closest('.message')?.dataset.runMode || agentMode,
      foreground: textEl.closest('.message')?.dataset.retryForeground === 'true',
      retry: typeof continuation.submittedTurnDurable === 'boolean' ? continuation.submittedTurnDurable === false : storedContext.retry === true,
    });
  }
  if (metadata?.code && metadata.code !== 'webbrain_cloud_free_tier_exceeded' && typeof quotaController !== 'undefined') quotaController.forget(textEl);
  if (!parsed) return false;

  textEl.replaceChildren();
  textEl.classList.add('subscribe-error');

  const msg = document.createElement('div');
  msg.className = 'subscribe-error-text';
  msg.textContent = parsed.message || t('sp.subscribe.allowance_used');
  textEl.appendChild(msg);

  const actions = document.createElement('div');
  actions.className = 'subscribe-actions';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'subscribe-btn';
  btn.textContent = t(SUBSCRIBE_ACTION_LABELS[parsed.action] || SUBSCRIBE_ACTION_LABELS.subscribe);
  if (parsed.action === 'upgrade') btn.classList.add('subscribe-upgrade-btn');
  btn.dataset.subscribeUrl = parsed.url;
  btn.dataset.bound = 'true';
  btn.addEventListener('click', () => openSubscribeUrl(btn.dataset.subscribeUrl));
  actions.appendChild(btn);

  const resumeBtn = document.createElement('button');
  resumeBtn.type = 'button';
  resumeBtn.className = 'subscribe-resume-btn';
  resumeBtn.textContent = t(SUBSCRIBE_RESUME_LABELS[parsed.action] || SUBSCRIBE_RESUME_LABELS.subscribe);
  resumeBtn.dataset.resumeMode = ['ask', 'act', 'dev'].includes(resumeMode)
    ? resumeMode
    : (textEl.closest('.message.assistant')?.dataset.runMode || agentMode);
  resumeBtn.dataset.resumeForeground = textEl.closest('.message.assistant')?.dataset.retryForeground === 'true'
    ? 'true'
    : 'false';
  resumeBtn.dataset.bound = 'true';
  resumeBtn.addEventListener('click', () => resumeAfterSubscription(resumeBtn));
  actions.appendChild(resumeBtn);

  textEl.appendChild(actions);
  return true;
}

function renderCostAllowanceError(textEl, content, resumeMode = '', resumeOptions = {}) {
  const parsed = parseCostAllowanceError(content);
  if (!parsed) return false;

  textEl.replaceChildren();
  textEl.classList.add('cost-allowance-error');

  const msg = document.createElement('div');
  msg.className = 'cost-allowance-error-text';
  msg.textContent = parsed.message;
  textEl.appendChild(msg);

  const actions = document.createElement('div');
  actions.className = 'cost-allowance-actions';

  const bumpBtn = document.createElement('button');
  bumpBtn.type = 'button';
  bumpBtn.className = 'cost-allowance-bump-btn';
  bumpBtn.textContent = '+ $10';
  bumpBtn.dataset.costAllowanceScope = parsed.scope;
  bumpBtn.dataset.costAllowanceLimit = String(parsed.limitUsd);
  const allowanceLabel = t(parsed.scope === 'session'
    ? 'st.display.cost_session_limit.label'
    : 'st.display.cost_total_limit.label');
  bumpBtn.title = `${allowanceLabel}: +$10`;
  bumpBtn.setAttribute('aria-label', bumpBtn.title);
  bindCostAllowanceButton(bumpBtn);
  actions.appendChild(bumpBtn);

  const canContinue = resumeOptions?.submittedTurnDurable === true;
  const requiresRetry = !canContinue;
  if (requiresRetry && resumeOptions?.retryPayload?.text) {
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'cost-allowance-retry-btn';
    retryBtn.textContent = t('sp.retry');
    retryBtn.hidden = true;
    configureRetryButton(retryBtn, resumeOptions.retryPayload);
    actions.appendChild(retryBtn);
  } else if (canContinue) {
    const continueBtn = document.createElement('button');
    continueBtn.type = 'button';
    continueBtn.className = 'cost-allowance-continue-btn';
    continueBtn.textContent = t('sp.continue_btn');
    continueBtn.dataset.resumeMode = ['ask', 'act', 'dev'].includes(resumeMode)
      ? resumeMode
      : (textEl.closest('.message.assistant')?.dataset.runMode || agentMode);
    continueBtn.dataset.resumeForeground = resumeOptions?.retryPayload?.foreground === true
      || textEl.closest('.message.assistant')?.dataset.retryForeground === 'true'
      ? 'true'
      : 'false';
    continueBtn.hidden = true;
    continueBtn.dataset.bound = 'true';
    continueBtn.addEventListener('click', () => resumeAfterSubscription(continueBtn));
    actions.appendChild(continueBtn);
  }

  textEl.appendChild(actions);

  const status = document.createElement('div');
  status.className = 'cost-allowance-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  textEl.appendChild(status);
  return true;
}

function configureRetryButton(btn, retryPayload) {
  if (!btn || !retryPayload?.text) return false;
  const retryId = `retry-${Date.now()}-${++retryPayloadSeq}`;
  const attachments = Array.isArray(retryPayload.attachments) ? retryPayload.attachments.slice() : [];
  if (attachments.length) {
    retryAttachmentPayloads.set(retryId, attachments);
    trackRetryAttachmentId(renderedTabId ?? currentTabId, retryId);
  }
  btn.dataset.retryId = retryId;
  btn.dataset.retryText = String(retryPayload.text || '');
  btn.dataset.retryDisplayText = String(retryPayload.displayText || retryPayload.text || '');
  btn.dataset.retryMode = retryPayload.mode || 'ask';
  btn.dataset.retryApiMutationsAllowed = retryPayload.apiMutationsAllowed ? 'true' : 'false';
  btn.dataset.retryForeground = retryPayload.foreground ? 'true' : 'false';
  btn.dataset.retrySourceGrounding = normalizeSelectionSourceGrounding(retryPayload.sourceGrounding);
  btn.dataset.retrySelectionAction = btn.dataset.retrySourceGrounding
    ? normalizeSelectionAction(retryPayload.selectionAction)
    : '';
  const attachmentCount = Number.isFinite(Number(retryPayload.attachmentCount))
    ? Math.max(0, Number(retryPayload.attachmentCount))
    : attachments.length;
  btn.dataset.retryAttachmentCount = String(attachmentCount);
  bindErrorRetryButton(btn);
  return true;
}

function addErrorRetryButton(msgEl, retryPayload) {
  if (!msgEl || !retryPayload?.text
      || msgEl.querySelector('.error-retry-btn, .cost-allowance-retry-btn, .planner-request-failure-retry-btn')) return;
  msgEl.classList.add('retryable');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'error-retry-btn';
  btn.textContent = t('sp.retry');
  btn.title = t('sp.retry');
  btn.setAttribute('aria-label', t('sp.retry'));
  if (configureRetryButton(btn, retryPayload)) {
    msgEl.querySelector('.message-content')?.appendChild(btn);
  }
}

function renderAskActHandoffButton(assistantEl, tabId, requestId) {
  if (!assistantEl) return;
  if (assistantEl.dataset.runMode && assistantEl.dataset.runMode !== 'ask') return;
  const content = assistantEl.querySelector('.message-content');
  if (!content || content.querySelector('.ask-act-handoff-btn')) return;

  const baseRetryPayload = activeRetryPayloadForRequest(tabId, requestId)
    || retryPayloadForRunAssistant(assistantEl);
  if (!baseRetryPayload) return;
  const retryPayload = {
    ...baseRetryPayload,
    mode: 'act',
    attachments: Array.isArray(baseRetryPayload.attachments)
      ? baseRetryPayload.attachments.slice()
      : [],
  };
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ask-act-handoff-btn';
  btn.innerHTML = `<span>${escapeHtml(t('sp.mode.act_handoff_button'))}</span>`;
  btn.title = t('sp.mode.act_handoff_hint');
  btn.setAttribute('aria-label', btn.title);
  configureRetryButton(btn, retryPayload);
  content.appendChild(btn);
  scrollToBottom();
}

const MESSAGE_ATTACHMENT_STATES = new Set(['sending', 'included', 'not-sent', 'unknown']);

function attachmentDataUrlBytes(dataUrl) {
  const encoded = String(dataUrl || '').split(',', 2)[1] || '';
  if (!encoded) return 0;
  const padding = encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((encoded.length * 3) / 4) - padding);
}

function attachmentMetadata(att, deliveryState = 'included') {
  const state = MESSAGE_ATTACHMENT_STATES.has(deliveryState) ? deliveryState : 'included';
  return {
    kind: ['image', 'document', 'text', 'video'].includes(att?.kind) ? att.kind : 'document',
    name: String(att?.name || 'attachment').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 240) || 'attachment',
    mimeType: String(att?.mimeType || '').slice(0, 120),
    size: Number.isFinite(Number(att?.size)) ? Math.max(0, Number(att.size)) : 0,
    source: att?.source === 'slash_screenshot' ? 'slash_screenshot' : 'user_upload',
    deliveryState: state,
  };
}

function attachmentStateLabel(state) {
  if (state === 'included') return { symbol: '✓', label: t('sp.attach.state.included') };
  if (state === 'not-sent') return { symbol: '!', label: t('sp.attach.state.not_sent') };
  if (state === 'unknown') return { symbol: '?', label: t('sp.attach.state.unknown') };
  return { symbol: '…', label: t('sp.attach.state.sending') };
}

function renderMessageAttachments(msgEl, attachments, state = 'included') {
  if (!msgEl || !Array.isArray(attachments) || !attachments.length) return;
  const list = document.createElement('div');
  list.className = 'message-attachments';
  for (const attachment of attachments) {
    const meta = attachmentMetadata(attachment, state);
    const item = document.createElement('div');
    item.className = `message-attachment message-attachment-${meta.deliveryState}`;
    item.dataset.kind = meta.kind;
    item.dataset.name = meta.name;
    item.dataset.mimeType = meta.mimeType;
    item.dataset.size = String(meta.size);
    item.dataset.source = meta.source;
    item.dataset.deliveryState = meta.deliveryState;

    const icon = document.createElement('span');
    icon.className = 'message-attachment-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = meta.kind === 'image' ? '▧' : meta.kind === 'text' ? '≡' : meta.kind === 'video' ? '▶' : '▤';

    const name = document.createElement('span');
    name.className = 'message-attachment-name';
    name.textContent = meta.name;

    const stateEl = document.createElement('span');
    stateEl.className = 'message-attachment-state';
    stateEl.setAttribute('aria-hidden', 'true');
    const stateInfo = attachmentStateLabel(meta.deliveryState);
    stateEl.textContent = stateInfo.symbol;
    item.title = `${meta.name} — ${stateInfo.label}`;
    item.setAttribute('aria-label', `${meta.name}: ${stateInfo.label}`);
    item.append(icon, name, stateEl);
    list.appendChild(item);
  }
  msgEl.querySelector('.message-content')?.appendChild(list);
}

function setMessageAttachmentState(msgEl, state) {
  if (!msgEl || !MESSAGE_ATTACHMENT_STATES.has(state)) return false;
  let changed = false;
  msgEl.querySelectorAll('.message-attachment').forEach((item) => {
    if (item.dataset.deliveryState !== state) changed = true;
    for (const known of MESSAGE_ATTACHMENT_STATES) item.classList.remove(`message-attachment-${known}`);
    item.classList.add(`message-attachment-${state}`);
    item.dataset.deliveryState = state;
    const info = attachmentStateLabel(state);
    const name = item.dataset.name || 'attachment';
    item.querySelector('.message-attachment-state')?.replaceChildren(info.symbol);
    item.title = `${name} — ${info.label}`;
    item.setAttribute('aria-label', `${name}: ${info.label}`);
  });
  return changed;
}

async function persistMessageAttachmentState(tabId, msgEl) {
  if (!msgEl?.isConnected || !sameTabId(renderedTabId, tabId)) return;
  const html = messagesEl.innerHTML;
  tabChats.set(Number(tabId), html);
  if (document.visibilityState !== 'hidden') {
    lastVisibleTabChatSnapshot = { tabId: Number(tabId), html };
  }
  await persistTabChat(tabId, html, { allowHidden: true }).catch(() => {});
  if (document.visibilityState !== 'hidden') scheduleHistoryPersist(tabId);
}

function reconcileRunMessageAttachmentState(tabId, assistantEl, state, { persist = false } = {}) {
  if (!MESSAGE_ATTACHMENT_STATES.has(state)) return false;
  const userEl = userMessageForRunAssistant(assistantEl);
  const changed = setMessageAttachmentState(userEl, state);
  if (changed && persist) void persistMessageAttachmentState(tabId, userEl);
  return changed;
}

function messageAttachmentMetadata(msgEl) {
  return Array.from(msgEl?.querySelectorAll?.('.message-attachment') || []).map((item) => attachmentMetadata({
    kind: item.dataset.kind,
    name: item.dataset.name,
    mimeType: item.dataset.mimeType,
    size: Number(item.dataset.size),
    source: item.dataset.source,
  }, item.dataset.deliveryState));
}

function messageCreatedAt(msgEl) {
  const value = Number(msgEl?.dataset?.messageCreatedAt);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

function setMessageCreatedAt(msgEl, value, { replace = false } = {}) {
  if (!msgEl) return null;
  const existing = Number(msgEl.dataset.messageCreatedAt);
  if (!replace && Number.isFinite(existing) && existing > 0) return existing;
  const candidate = Number(value);
  const next = Number.isFinite(candidate) && candidate > 0 ? candidate : existing;
  if (!Number.isFinite(next) || next <= 0) return null;
  msgEl.dataset.messageCreatedAt = String(Math.round(next));
  if (msgEl.classList.contains('message-info-open')) renderMessageInfo(msgEl);
  return next;
}

function messageCompletionFromElement(msgEl) {
  return {
    inputTokens: Number(msgEl?.dataset?.messageInputTokens) || 0,
    outputTokens: Number(msgEl?.dataset?.messageOutputTokens) || 0,
    totalTokens: Number(msgEl?.dataset?.messageTotalTokens) || 0,
    durationMs: Number(msgEl?.dataset?.messageDurationMs) || 0,
    finishReason: String(msgEl?.dataset?.messageFinishReason || ''),
  };
}

function messageInfoOpenedAt(msgEl) {
  const value = Number(msgEl?.dataset?.messageInfoOpenedAt);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

let messageInfoRowId = 0;

function ensureMessageInfoElements(msgEl) {
  let bar = msgEl.querySelector(':scope > .message-info-bar');
  let row = bar?.querySelector(':scope > .message-info')
    || msgEl.querySelector(':scope > .message-info');
  let toggle = msgEl.querySelector(':scope > .message-info-toggle')
    || bar?.querySelector(':scope > .message-info-toggle');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'message-info-bar';
    const legacyControl = toggle || row;
    if (legacyControl) msgEl.insertBefore(bar, legacyControl);
    else msgEl.appendChild(bar);
  }
  if (!row) {
    row = document.createElement('div');
    row.className = 'message-info';
    row.setAttribute('role', 'status');
  }
  if (row.parentNode !== bar) {
    bar.appendChild(row);
  }
  if (!row.id) {
    let id;
    do {
      id = `message-info-${++messageInfoRowId}`;
    } while (document.getElementById(id));
    row.id = id;
  }
  if (!toggle) {
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'message-info-toggle';
  }
  toggle.textContent = '';
  if (toggle.parentNode !== msgEl) {
    msgEl.insertBefore(toggle, msgEl.children[0] || null);
  }
  toggle.setAttribute('aria-controls', row.id);
  toggle.setAttribute('aria-expanded', String(msgEl.classList.contains('message-info-open')));
  toggle.setAttribute('aria-label', t('sp.message_info.hint'));
  toggle.title = t('sp.message_info.hint');
  return { row, toggle };
}

function renderMessageInfo(msgEl) {
  if (!msgEl) return;
  const { row } = ensureMessageInfoElements(msgEl);
  const pills = buildMessageInfoPills({
    createdAt: messageCreatedAt(msgEl),
    completion: messageCompletionFromElement(msgEl),
    verbose: verboseMode,
    locale: getLocale(),
    now: messageInfoOpenedAt(msgEl) ?? Date.now(),
  });
  row.replaceChildren(...pills.map((pill) => {
    const item = document.createElement('span');
    item.className = `message-info-item message-info-pill message-info-${pill.kind}`;
    item.textContent = t(pill.key, pill.params);
    if (pill.title) item.title = pill.title;
    return item;
  }));
  row.hidden = !msgEl.classList.contains('message-info-open') || pills.length === 0;
}

function messageInfoClickIsInteractive(target) {
  return !!target?.closest?.(
    'a, button, input, textarea, select, summary, [role="button"], [contenteditable="true"]',
  );
}

function messageInfoClickHasTextSelection() {
  const selection = globalThis.getSelection?.();
  return Boolean(selection && !selection.isCollapsed);
}

function toggleMessageInfo(msgEl) {
  const open = msgEl.classList.toggle('message-info-open');
  if (open) msgEl.dataset.messageInfoOpenedAt = String(Date.now());
  else delete msgEl.dataset.messageInfoOpenedAt;
  ensureMessageInfoElements(msgEl).toggle.setAttribute('aria-expanded', String(open));
  renderMessageInfo(msgEl);
  schedulePersist();
}

function bindMessageInfoToggle(msgEl) {
  if (!msgEl?.matches?.('.message.user, .message.assistant')) return;
  if (!messageCreatedAt(msgEl)) return;
  msgEl.removeAttribute('tabindex');
  msgEl.removeAttribute('aria-expanded');
  msgEl.removeAttribute('title');
  const { toggle } = ensureMessageInfoElements(msgEl);
  if (msgEl.classList.contains('message-info-open')) {
    if (!messageInfoOpenedAt(msgEl)) msgEl.dataset.messageInfoOpenedAt = String(Date.now());
    renderMessageInfo(msgEl);
  }
  if (msgEl.__wbMessageInfoBound) return;
  msgEl.__wbMessageInfoBound = true;
  toggle.addEventListener('click', () => toggleMessageInfo(msgEl));
  msgEl.addEventListener('click', (event) => {
    if (messageInfoClickIsInteractive(event.target)) return;
    if (messageInfoClickHasTextSelection()) return;
    toggleMessageInfo(msgEl);
  });
}

function rebindMessageInfoToggles() {
  messagesEl.querySelectorAll(':scope > .message.user, :scope > .message.assistant')
    .forEach(bindMessageInfoToggle);
}

function applyMessageCompletion(msgEl, completion = {}) {
  if (!msgEl) return;
  const values = {
    messageInputTokens: completion.inputTokens,
    messageOutputTokens: completion.outputTokens,
    messageTotalTokens: completion.totalTokens,
    messageDurationMs: completion.durationMs,
  };
  for (const [key, value] of Object.entries(values)) {
    const number = Number(value);
    msgEl.dataset[key] = String(Number.isFinite(number) && number >= 0 ? Math.round(number) : 0);
  }
  msgEl.dataset.messageFinishReason = String(completion.finishReason || '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 80);
  if (msgEl.classList.contains('message-info-open')) renderMessageInfo(msgEl);
  schedulePersist();
}

function refreshOpenMessageInfoRows() {
  messagesEl.querySelectorAll(':scope > .message.user, :scope > .message.assistant').forEach((msgEl) => {
    if (!messageCreatedAt(msgEl)) return;
    ensureMessageInfoElements(msgEl);
    if (msgEl.classList.contains('message-info-open')) renderMessageInfo(msgEl);
  });
}

function assistantAnswerElementForSelectionNode(node) {
  let element = node?.nodeType === 1 ? node : node?.parentElement;
  const viaClosest = element?.closest?.('.message.assistant') || null;
  if (viaClosest) return viaClosest;
  while (element) {
    if (element.matches?.('.message.assistant')) return element;
    element = element.parentElement || element.getRootNode?.()?.host || null;
  }
  return null;
}

function selectedAssistantAnswer() {
  const selection = window.getSelection?.();
  if (!selection || selection.rangeCount < 1 || selection.isCollapsed) return null;
  const range = selection.getRangeAt(0);
  if (!range.startContainer.isConnected || !range.endContainer.isConnected) return null;
  const startTextElement = assistantAnswerElementForSelectionNode(range.startContainer);
  const endTextElement = assistantAnswerElementForSelectionNode(range.endContainer);
  const text = selectionTextFromRange(range) || String(range.toString?.() || '').trim();
  if (!selectionIsQuoteable({ startTextElement, endTextElement, text })) return null;
  return { range, text, assistantEl: startTextElement };
}

function ensureSelectionAskActionEl() {
  if (!selectionAskActionEl?.isConnected) {
    selectionAskActionEl = document.getElementById('selection-ask-action');
  }
  if (!selectionAskActionEl) {
    selectionAskActionEl = document.createElement('button');
    selectionAskActionEl.id = 'selection-ask-action';
    selectionAskActionEl.className = 'selection-ask-action hidden';
    selectionAskActionEl.type = 'button';
  }
  if (selectionAskActionEl.parentElement !== document.body) {
    document.body.appendChild(selectionAskActionEl);
  }
  return selectionAskActionEl;
}

function dismissSelectionAskAction() {
  if (selectionAskActionRefreshTimer != null) {
    clearTimeout(selectionAskActionRefreshTimer);
    selectionAskActionRefreshTimer = null;
  }
  if (selectionAskActionRefreshFrame != null) {
    cancelAnimationFrame(selectionAskActionRefreshFrame);
    selectionAskActionRefreshFrame = null;
  }
  pendingAnswerSelection = null;
  selectionAskActionEl?.classList.add('hidden');
  responseShareController?.hideSelection();
}

function positionSelectionAskAction(range) {
  if (!selectionAskActionEl) return;
  const zoom = uiScaleZoom();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const actionRect = selectionAskActionEl.getBoundingClientRect();
  const actionWidth = actionRect.width || 180;
  const actionHeight = actionRect.height || 32;
  const inputTop = inputArea?.getBoundingClientRect().top;
  const floor = Math.min(vh, Number.isFinite(inputTop) ? inputTop : vh) - 8;
  const gap = 6;
  const rect = range ? selectionRangeRect(range) : null;
  const usable = rect && selectionRangeIsVisible(rect, { width: vw, height: vh });
  const left = Math.min(
    Math.max(8, usable ? rect.left : (vw - actionWidth) / 2),
    Math.max(8, vw - actionWidth - 8),
  );
  const maxTop = Math.max(8, floor - actionHeight);
  const aboveTop = usable ? rect.top - actionHeight - gap : maxTop;
  const belowTop = usable ? rect.bottom + gap : maxTop;
  const preferredTop = usable && aboveTop >= 8 ? aboveTop : belowTop;
  const top = Math.min(maxTop, Math.max(8, preferredTop));
  // The button is inside the zoomed body, while these measurements are in
  // viewport pixels. Convert them back to the body's CSS coordinate space.
  selectionAskActionEl.style.left = `${left / zoom}px`;
  selectionAskActionEl.style.top = `${top / zoom}px`;
}

function applySelectionAskActionLabel() {
  if (!selectionAskActionEl) return;
  const locale = getLocale();
  if (selectionAskActionLocale === locale && selectionAskActionLabel
      && selectionAskActionEl.textContent === selectionAskActionLabel) {
    return;
  }
  selectionAskActionLocale = locale;
  selectionAskActionLabel = getSelectionShortcutLocalization(locale).strings.addSelectionToChat;
  selectionAskActionEl.textContent = selectionAskActionLabel;
  selectionAskActionEl.title = selectionAskActionLabel;
  selectionAskActionEl.setAttribute('aria-label', selectionAskActionLabel);
}

function refreshSelectionAskAction() {
  const selected = selectedAssistantAnswer();
  if (selected) {
    showSelectionAskAction(selected);
    return;
  }
  dismissSelectionAskAction();
}

function showSelectionAskAction(selected) {
  if (!selected?.text || !ensureSelectionAskActionEl()) return;
  pendingAnswerSelection = {
    text: selected.text,
    assistantEl: selected.assistantEl || null,
    range: typeof selected.range?.cloneRange === 'function'
      ? selected.range.cloneRange()
      : selected.range,
  };
  applySelectionAskActionLabel();
  selectionAskActionEl.classList.remove('hidden');
  positionSelectionAskAction(pendingAnswerSelection.range);
  responseShareController?.syncSelection(pendingAnswerSelection, selectionAskActionEl);
}

function scheduleSelectionAskActionRefresh() {
  if (selectionAskActionRefreshTimer != null) clearTimeout(selectionAskActionRefreshTimer);
  if (selectionAskActionRefreshFrame != null) {
    cancelAnimationFrame(selectionAskActionRefreshFrame);
    selectionAskActionRefreshFrame = null;
  }
  selectionAskActionRefreshTimer = setTimeout(() => {
    selectionAskActionRefreshTimer = null;
    refreshSelectionAskAction();
  }, 60);
}

function handleSelectionAskPointerDown(event) {
  if (selectionAskActionEl?.contains(event.target)) return;
  if (event.target?.closest?.('#selection-share-action')) return;
  dismissSelectionAskAction();
}

function handleSelectionAskPointerUp() {
  const selected = selectedAssistantAnswer();
  if (selected) {
    showSelectionAskAction(selected);
    return;
  }
  requestAnimationFrame(() => {
    const next = selectedAssistantAnswer();
    if (next) showSelectionAskAction(next);
    else scheduleSelectionAskActionRefresh();
  });
}

function handleSelectionAskScroll() {
  scheduleSelectionAskActionRefresh();
}

function askAboutSelectedAnswer() {
  const liveSelection = selectedAssistantAnswer();
  const selection = liveSelection || pendingAnswerSelection;
  if (!selection?.text) {
    dismissSelectionAskAction();
    return;
  }
  const attachment = buildSelectionTextAttachment(selection.text);
  if (!attachment || attachment.size > MAX_TEXT_ATTACHMENT_BYTES) {
    dismissSelectionAskAction();
    if (attachment) {
      addMessage('system', systemHtml(tSystemHtml('sp.attach.too_large', {
        name: attachment.name,
        max: '5MB',
      })));
    }
    return;
  }
  const tabId = normalizeAttachmentTabId(renderedTabId ?? currentTabId);
  if (tabId == null) {
    dismissSelectionAskAction();
    showComposerToast(t('sp.attach.no_tab'));
    return;
  }
  const pending = getPendingAttachmentsForTab(tabId);
  // Re-adding the same snippet is a no-op, so repeated clicks cannot pile up
  // identical chips. A *different* snippet gets its own chip instead of
  // overwriting the previous one: replacing by filename would silently drop an
  // earlier selection the user still expects to send, and would clobber an
  // uploaded file that happens to share the name.
  const alreadyStaged = pending.some(att => att?.kind === 'text' && att?.textContent === attachment.textContent);
  if (!alreadyStaged) {
    const takenNames = new Set(pending.map(att => att?.name));
    let name = attachment.name;
    for (let suffix = 2; takenNames.has(name); suffix += 1) name = `selected-text-${suffix}.txt`;
    pending.push({ ...attachment, name });
  }
  renderAttachmentPreviews();
  dismissSelectionAskAction();
  window.getSelection?.()?.removeAllRanges();
  handleInput();
  inputEl.focus();
  inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
}

function addMessage(role, content, options = {}) {
  const messageRoot = options.root || messagesEl;
  const msgEl = document.createElement('div');
  msgEl.className = `message ${role}`;

  const contentEl = document.createElement('div');
  contentEl.className = 'message-content';

  const textEl = document.createElement('div');
  textEl.className = 'message-text';
  if (role === 'user') {
    // Selection/context-menu prompts include model-only untrusted wrappers;
    // show a clean version in the bubble while still sending the full prompt.
    const userText = String(content || '');
    const displayText = formatSelectionPromptForDisplay(userText);
    textEl.textContent = displayText;
    if (displayText === userText) {
      msgEl.dataset.composerHistoryVerbatim = 'true';
    } else {
      // Keep the model-facing boundary intact when the bubble is recalled.
      // Dataset assignment is inert and survives messagesEl.innerHTML restore.
      msgEl.dataset.composerHistoryText = userText;
    }
  } else if (role === 'system') {
    if (isSystemHtml(content)) textEl.innerHTML = content.__systemHtml;
    else textEl.textContent = content || '';
  } else if (!renderCostAllowanceError(
    textEl,
    content,
    options.subscribeResumeMode,
    options.costAllowanceResume,
  )
      && !renderSubscribeError(textEl, content, options.subscribeResumeMode, options.quota,
        { ...options.costAllowanceResume, restored: options.quotaRestored === true })) {
    textEl.innerHTML = content ? formatMarkdown(content, { recoverNestedMarkdown: role === 'assistant' }) : '';
  }

  contentEl.appendChild(textEl);
  msgEl.appendChild(contentEl);
  if (role === 'assistant' && !assistantMessageHasRenderableContent(msgEl)) {
    // Keep the node as the run's event target, but do not paint its bordered
    // shell until text, a tool step, or an interactive card arrives.
    msgEl.classList.add('assistant-awaiting-content');
  }
  if (role === 'user' && Array.isArray(options.attachments) && options.attachments.length) {
    renderMessageAttachments(msgEl, options.attachments, options.attachmentState || 'included');
  }
  if (options.beforeCurrentAssistant && currentAssistantEl?.parentNode === messageRoot) {
    messageRoot.insertBefore(msgEl, currentAssistantEl);
  } else {
    messageRoot.appendChild(msgEl);
  }
  if (role === 'user' && options.sourceGrounding) {
    addSelectionScopeDivider(msgEl, options.sourceGrounding);
  }
  if (role === 'user' || role === 'assistant') {
    setMessageCreatedAt(msgEl, options.createdAt ?? Date.now());
    bindMessageInfoToggle(msgEl);
  }

  if (role === 'error' && options.retryPayload
      && !textEl.classList.contains('cost-allowance-error')) {
    addErrorRetryButton(msgEl, options.retryPayload);
  }

  // Add copy button to assistant messages
  if (role === 'assistant' && content) {
    addMessageCopyButton(msgEl);
  }

  if (!options.detached) scrollToBottom();

  return msgEl;
}

function addPlanAutoApprovedNote(data) {
  const note = document.createElement('div');
  note.className = 'plan-auto-approved-note';
  const confidence = planReviewConfidenceText(data) || '—';
  note.textContent = typeof t === 'function'
    ? t('sp.plan.auto_approved', { confidence })
    : `Plan auto-approved (confidence ${confidence})`;
  const stepsContainer = getOrCreateStepsContainer();
  if (stepsContainer) {
    stepsContainer.appendChild(note);
  } else {
    messagesEl.appendChild(note);
  }
  scrollToBottom();
}

function addPlannerFallbackNote(message, assistantEl = currentAssistantEl) {
  if (!assistantEl || !message) return;

  let note = assistantEl.querySelector('.planner-fallback-note');
  if (!note) {
    const stepsContainer = getOrCreateStepsContainer(assistantEl);
    if (!stepsContainer) return;

    note = document.createElement('div');
    note.className = 'planner-fallback-note';
    note.setAttribute('role', 'status');
    note.setAttribute('aria-live', 'polite');

    const icon = document.createElement('span');
    icon.className = 'planner-fallback-note-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '!';

    const text = document.createElement('span');
    text.className = 'planner-fallback-note-text';
    note.append(icon, text);
    stepsContainer.appendChild(note);
  }

  note.querySelector('.planner-fallback-note-text').textContent = message;
  scrollToBottom();
}

/**
 * Render the "Context automatically compacted" notice as a centered inline
 * separator in the conversation. Fired by the agent's onUpdate('context_compacted')
 * when older turns were summarized to stay within the model's context window.
 */
function addContextCompactedNote(data) {
  const note = document.createElement('div');
  note.className = 'context-compacted-note';
  note.textContent = t(data?.manual ? 'sp.context_compacted_manual' : 'sp.context_compacted');
  if (data && data.summarized != null && data.remaining != null) {
    note.title = t('sp.context_compacted_detail', {
      summarized: data.summarized,
      remaining: data.remaining,
    });
  }
  // Insert into the active assistant bubble's steps log so the separator lands
  // at the actual compaction point, interleaved with the tool steps. Appending
  // to messagesEl would drop it *after* the still-open bubble — i.e. before the
  // text/tool output that the same bubble keeps receiving post-compaction.
  const stepsContainer = getOrCreateStepsContainer();
  if (stepsContainer) {
    stepsContainer.appendChild(note);
  } else {
    messagesEl.appendChild(note);
  }
  scrollToBottom({ force: data?.manual === true });
}

/**
 * Run-journal replay loss is UI history loss, not model-context compaction.
 * Keep the styling subtle but use a distinct class and unambiguous copy.
 */
function addRunProgressReplayGapNote(options = {}) {
  const note = document.createElement('div');
  note.className = 'context-compacted-note run-progress-replay-gap-note';
  note.textContent = t(options?.terminal ? 'sp.run_progress_replay_gap_terminal' : 'sp.run_progress_replay_gap');
  const stepsContainer = getOrCreateStepsContainer();
  if (stepsContainer) {
    stepsContainer.appendChild(note);
  } else {
    messagesEl.appendChild(note);
  }
  scrollToBottom();
}

const MAX_AGENT_STEPS_UNLIMITED_SENTINEL = 200;

function displayMaxAgentSteps(value) {
  const n = Number(value);
  if (Number.isFinite(n) && (n === 0 || n >= MAX_AGENT_STEPS_UNLIMITED_SENTINEL)) return '∞';
  return Number.isFinite(n) && n > 0 ? String(Math.floor(n)) : '130';
}

function showContinueButton(options = {}) {
  // Remove any existing continue button
  document.querySelectorAll('.continue-bar').forEach(el => el.remove());
  resetChatNavigation();

  const bar = document.createElement('div');
  bar.className = 'continue-bar';
  bar.innerHTML = `
    <span class="continue-text">${escapeHtml(t('sp.continue_bar', { steps: displayMaxAgentSteps(agent_maxSteps) }))}</span>
    <button class="continue-btn" id="btn-continue">${escapeHtml(t('sp.continue_btn'))}</button>
  `;
  messagesEl.appendChild(bar);
  scrollToBottom({ force: true });

  const continueBtn = document.getElementById('btn-continue');
  continueBtn.dataset.foreground = options?.foreground === true ? 'true' : 'false';
  continueBtn.dataset.bound = 'true';
  continueBtn.addEventListener('click', () => continueAgent({
    foreground: continueBtn.dataset.foreground === 'true',
    ...automaticContinuationMode(),
  }));
}

// Keep research in Ask even if the composer is pinned to Act.
// Automatic continuations keep the routed mode of the latest run.
function automaticContinuationMode() {
  const latest = [...messagesEl.querySelectorAll('.message.assistant')].at(-1)?.dataset;
  if (latest?.research === 'true') {
    return { mode: 'ask', research: true, literatureSearch: latest.literatureSearch === 'true' };
  }
  if (!autoModeSelection) return {};
  const mode = latest?.runMode;
  return ['ask', 'act', 'dev'].includes(mode) ? { mode, ...(latest.autoRouted === 'true' ? { autoRouted: true } : {}) } : {};
}

async function continueAgent(options = {}) {
  if (isStandaloneWindow) options = { ...options, mode: 'ask' };
  if (isProcessing) return false;
  const tabId = currentTabId;
  // A run WebBrain routed to Ask is routed again when continued, so it can
  // still hand itself to Act; any other run keeps its mode.
  const modeForSend = autoModeSelection && options?.autoRouted === true && options?.mode === 'ask' ? 'auto'
    : ['ask', 'act', 'dev'].includes(options?.mode) ? options.mode : agentMode;
  if (rejectSelectionScopedMode(modeForSend, tabId)) return false;
  const requestId = createRunRequestId(tabId);
  const foregroundForSend = options?.foreground === true;
  clearActiveChatPayloadForTab(tabId);
  localRunRequestIds.set(tabId, requestId);

  setTabProcessing(tabId, true);
  setTabAbortRequested(tabId, false);
  syncSendButtonState();

  let assistantEl = null;
  let runAccepted = false;

  try {
    await prepareChatHistoryForTurn(tabId, modeForSend);
    if (isTabAbortRequested(tabId)) return false;
    if (!sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId)) return false;

    // Remove the continue bar only after the durable history id is hydrated.
    document.querySelectorAll('.continue-bar').forEach(el => el.remove());

    resetChatNavigation();
    assistantEl = addMessage('assistant', '');
    assistantEl.dataset.runRequestId = requestId;
    assistantEl.dataset.runMode = modeForSend;
    assistantEl.dataset.retryForeground = foregroundForSend ? 'true' : 'false';
    if (options.research && modeForSend === 'ask') {
      startResearchSources(assistantEl);
      if (options.literatureSearch) assistantEl.dataset.literatureSearch = 'true';
    }
    assistantEl.dataset.lastRenderedSeq = '0';
    currentAssistantEl = assistantEl;
    const questionEl = precedingUserMessage(assistantEl);
    if (beginReadingFirstTurn(questionEl, assistantEl)) {
      scrollChatToQuestion({ smooth: false });
    }
    showActivity(t('sp.activity.continuing'));

    const res = await sendRunWithReconnect(options.failureRecoveryId ? 'failure_recovery_response' : 'continue_start', {
      tabId,
      requestId,
      mode: modeForSend,
      foreground: foregroundForSend,
      ...(options.failureRecoveryId ? { recoveryId: options.failureRecoveryId, choice: 'retry' } : { manualContinue: true }),
      ...(isStandaloneWindow ? { standaloneChat: true } : {}),
      ...(isTabChat ? { standaloneWebTools: true } : {}),
      ...(!isStandaloneWindow && modeForSend === 'ask' && options.literatureSearch
        ? { standaloneChat: true, standaloneWebTools: true } : {}),
      ...standaloneWebgpuRunPayload(),
    }, {
      onStateObserved: state => {
        if (!runAccepted && (state?.runUi?.requestId === requestId || state?.startingRequestId === requestId)) {
          runAccepted = true;
          options.onFailureRecoveryAccepted?.();
        }
      },
    });
    runAccepted = true;
    if (sameTabId(currentTabId, tabId)) renderReturnedQuota(assistantEl, res);
    applyConversationScopeState(tabId, res);
    if (res?.conversationId) {
      chatHistoryConversationIdsByTab.set(tabId, res.conversationId);
      chatHistoryRecordIdsByTab.set(tabId, res.conversationId);
    }

    if (currentTabId === tabId && res?.content && assistantEl) {
      const textEl = assistantEl.querySelector('.message-text');
      if (textEl && parseCostAllowanceError(res.content)) {
        if (!textEl.classList.contains('cost-allowance-error')) {
          renderCostAllowanceError(textEl, res.content, modeForSend, {
            submittedTurnDurable: res.submittedTurnDurable,
          });
        }
        addMessageCopyButton(assistantEl);
      } else if (textEl && getStreamedAssistantText(textEl) === String(res.content)) {
        renderAssistantTextUpdate(assistantEl, res.content);
      } else if (textEl && !textEl.textContent.trim()) {
        if (!renderCostAllowanceError(textEl, res.content, modeForSend, {
              submittedTurnDurable: res.submittedTurnDurable,
            })
            && !renderSubscribeError(textEl, res.content)) {
          textEl.innerHTML = formatMarkdown(res.content, { recoverNestedMarkdown: true });
        }
        addMessageCopyButton(assistantEl);
      }
    }
  } catch (e) {
    if (options.failureRecoveryId && !runAccepted) throw e;
    if (currentTabId === tabId
        && assistantEl
        && !isTabAbortRequested(tabId)
        && !clearedConversationRunRequestIds.has(requestId)
        && !conversationClearFollowerCancellationRequestIds.has(requestId)) {
      renderAgentErrorUpdate({ message: e.message, quota: e.quota }, tabId, requestId);
    }
  } finally {
    const ownsRunState = localRunRequestIds.get(tabId) === requestId;
    if (ownsRunState) localRunRequestIds.delete(tabId);
    cancelledRunRecoveryRequestIds.delete(requestId);
    conversationClearFollowerCancellationRequestIds.delete(requestId);
    clearAssistantTextStreamState(assistantEl);
    if (!ownsRunState) return;
    if (currentTabId === tabId && assistantEl) finalizeSteps(assistantEl);
    setTabProcessing(tabId, false);
    setTabAbortRequested(tabId, false);
    if (currentTabId === tabId) {
      syncSendButtonState();
      hideActivity();
    }
    if (currentAssistantEl === assistantEl) currentAssistantEl = null;
    if (currentTabId === tabId) scrollToBottom();
    if (currentTabId === tabId && renderedTabId === tabId) await flushRenderedTabChat();
    if (currentTabId === tabId && renderedTabId === tabId) await flushChatHistorySnapshot(tabId, { refreshTabInfo: true });
    await drainQueuedPromptsAfterRunSettles(tabId);
  }
  return runAccepted;
}

// Track max steps for display in continue bar
let agent_maxSteps = 130;
chrome.storage.local.get('maxAgentSteps').then(s => { agent_maxSteps = s.maxAgentSteps ?? 130; });
chrome.storage.onChanged.addListener((changes) => {
  if (changes.maxAgentSteps) agent_maxSteps = changes.maxAgentSteps.newValue;
});

// Page inspection banner — shown when agent starts interacting with the page
const PAGE_TOOLS = new Set(['read_page', 'read_page_source', 'get_interactive_elements', 'click', 'type_text', 'scroll', 'extract_data', 'inspect_element_styles', 'inject_css', 'remove_injected_css', 'patch_element', 'revert_patch', 'execute_js', 'read_console', 'inspect_network_requests', 'inspect_event_listeners', 'highlight_element', 'wait_for_element', 'get_selection']);
let inspectionBannerShown = false;

function showInspectionBanner(toolName) {
  return; // stop
  if (inspectionBannerShown || !PAGE_TOOLS.has(toolName)) return;
  inspectionBannerShown = true;

  const banner = document.getElementById('inspection-banner');
  if (banner) {
    banner.classList.remove('hidden');
  }

  // Set extension badge
  chrome.action?.setBadgeText?.({ text: '🔍' }).catch(() => {});
  chrome.action?.setBadgeBackgroundColor?.({ color: '#6c63ff' }).catch(() => {});
}

function hideInspectionBanner() {
  return;
  inspectionBannerShown = false;
  const banner = document.getElementById('inspection-banner');
  if (banner) {
    banner.classList.add('hidden');
  }
  chrome.action?.setBadgeText?.({ text: '' }).catch(() => {});
}

const THINKING_ACTIVITY_KEYS = [
  'sp.activity.communicating',
  'sp.activity.thinking_more',
  'sp.activity.working_next',
  'sp.activity.coordinating_next',
  'sp.activity.checking_next',
  'sp.activity.preparing_next',
  'sp.activity.connecting_pieces',
  'sp.activity.reviewing_progress',
];
const THINKING_ACTIVITY_ROTATION_MS = 3600;
let thinkingActivityTimer = null;
let thinkingActivityIndex = 0;
let activityDisplayMode = 'idle';

function clearThinkingActivityTimers() {
  if (thinkingActivityTimer) clearTimeout(thinkingActivityTimer);
  thinkingActivityTimer = null;
}

function setActivityText(text, { announce = false } = {}) {
  const nextText = String(text || '');
  if (activityText.textContent !== nextText) activityText.textContent = nextText;
  if (announce && activityLiveStatus?.textContent !== nextText) {
    activityLiveStatus.textContent = nextText;
  }
}

function rotateThinkingActivity() {
  if (activityDisplayMode !== 'thinking') return;
  setActivityText(t(THINKING_ACTIVITY_KEYS[thinkingActivityIndex % THINKING_ACTIVITY_KEYS.length]), {
    announce: thinkingActivityIndex === 0,
  });
  thinkingActivityIndex += 1;
  thinkingActivityTimer = setTimeout(rotateThinkingActivity, THINKING_ACTIVITY_ROTATION_MS);
}

function beginThinkingActivity() {
  activityDisplayMode = 'thinking';
  thinkingActivityIndex = 0;
  agentActivity.classList.remove('hidden');
  rotateThinkingActivity();
}

function startThinkingActivity() {
  // A main step ends the planner status and a completion that did not end the
  // run. Keep other concrete tool statuses until another concrete update.
  if (activityDisplayMode !== 'idle' && activityDisplayMode !== 'planning'
      && activityDisplayMode !== 'terminal') return;
  beginThinkingActivity();
}

function showActivity(text) {
  clearThinkingActivityTimers();
  activityDisplayMode = 'concrete';
  agentActivity.classList.remove('hidden');
  setActivityText(text, { announce: true });
}

function hideActivity() {
  clearThinkingActivityTimers();
  activityDisplayMode = 'idle';
  if (activityLiveStatus) activityLiveStatus.textContent = '';
  if (!compactProgressVisible) setCompactProgressVisible(true);
  agentActivity.classList.add('hidden');
  hideInspectionBanner();
}

// A new turn is reading-first: its question stays put while the answer grows.
// Auto-follow resumes only after the reader deliberately reaches the bottom;
// the floating control provides explicit shortcuts between both turn anchors.
const CHAT_SCROLL_EDGE_PX = 24;
const CHAT_TURN_VISIBILITY_PX = 8;
const CHAT_USER_SCROLL_SETTLE_MS = 160;
let scrollToBottomFrame = null;
let chatNavigationFrame = null;
let chatNavigationRestoreFrame = null;
let chatNavigationTurn = null;
let chatAutoFollow = true;
let chatUserScrollActive = false;
let chatUserScrollSettleTimer = null;
let chatUserChoseReadingPosition = false;
let chatNavigationDismissedAssistantEl = null;
let chatNavigationInsetAssistantEl = null;

function precedingUserMessage(assistantEl) {
  let candidate = assistantEl?.previousElementSibling || null;
  while (candidate) {
    if (candidate.matches?.('.message.user')) return candidate;
    candidate = candidate.previousElementSibling;
  }
  return null;
}

function latestChatTurn() {
  const latestMessageEl = [...(messagesEl?.querySelectorAll?.(':scope > .message') || [])].at(-1) || null;
  if (!latestMessageEl?.matches?.('.message.assistant')) return null;
  const assistantEl = latestMessageEl;
  // Scheduled runs intentionally have no user-message anchor. Do not infer one
  // from an unrelated older turn when restoring a tab or panel session.
  if (assistantEl?.dataset?.scheduledJobId) return null;
  const userEl = precedingUserMessage(assistantEl);
  return assistantEl && userEl ? { userEl, assistantEl } : null;
}

function chatHasPendingInteraction() {
  return !!messagesEl?.querySelector?.(
    '.clarify-card:not(.clarify-answered), .plan-review-card:not(.plan-reviewed), .continue-bar',
  );
}

function chatTurnIsConnected(turn = chatNavigationTurn) {
  return !!turn?.userEl?.isConnected && !!turn?.assistantEl?.isConnected;
}

function chatTurnIsRunning(turn = chatNavigationTurn) {
  return !!turn && isProcessing && currentAssistantEl === turn.assistantEl;
}

function setChatNavigationVisible(visible) {
  const insetAssistantEl = visible && chatTurnIsConnected()
    ? chatNavigationTurn.assistantEl
    : null;
  if (chatNavigationInsetAssistantEl !== insetAssistantEl) {
    chatNavigationInsetAssistantEl?.classList.remove('chat-navigation-inset');
    insetAssistantEl?.classList.add('chat-navigation-inset');
    chatNavigationInsetAssistantEl = insetAssistantEl;
  }
  chatNavigationEl?.classList.toggle('hidden', !visible);
}

function resetChatNavigation() {
  chatNavigationTurn = null;
  chatAutoFollow = true;
  chatUserScrollActive = false;
  chatUserChoseReadingPosition = false;
  if (chatUserScrollSettleTimer != null) clearTimeout(chatUserScrollSettleTimer);
  chatUserScrollSettleTimer = null;
  if (scrollToBottomFrame != null) cancelAnimationFrame(scrollToBottomFrame);
  if (chatNavigationFrame != null) cancelAnimationFrame(chatNavigationFrame);
  if (chatNavigationRestoreFrame != null) cancelAnimationFrame(chatNavigationRestoreFrame);
  scrollToBottomFrame = null;
  chatNavigationFrame = null;
  chatNavigationRestoreFrame = null;
  setChatNavigationVisible(false);
  chatNavigationEl?.removeAttribute('data-direction');
  chatNavigationEl?.removeAttribute('data-action');
}

function setChatNavigationTurn(userEl, assistantEl, { autoFollow = false } = {}) {
  if (!userEl?.isConnected || !assistantEl?.isConnected) {
    resetChatNavigation();
    return false;
  }
  if (chatNavigationDismissedAssistantEl !== assistantEl) {
    chatNavigationDismissedAssistantEl = null;
  }
  chatNavigationTurn = { userEl, assistantEl };
  chatAutoFollow = autoFollow;
  chatUserChoseReadingPosition = false;
  scheduleChatNavigationUpdate();
  return true;
}

function beginReadingFirstTurn(userEl, assistantEl) {
  return setChatNavigationTurn(userEl, assistantEl, { autoFollow: false });
}

function chatTurnNeedsReadingNavigation(turn = chatNavigationTurn) {
  if (!chatContainerEl || !chatTurnIsConnected(turn)) return false;
  const userRect = turn.userEl.getBoundingClientRect();
  const assistantRect = turn.assistantEl.getBoundingClientRect();
  const turnHeight = (assistantRect.bottom - userRect.top) / uiScaleZoom();
  return turnHeight > chatContainerEl.clientHeight - CHAT_SCROLL_EDGE_PX;
}

function prefersReducedChatMotion() {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
}

function scrollChatToQuestion({ smooth = true } = {}) {
  if (!chatContainerEl || !chatTurnIsConnected()) return;
  chatAutoFollow = false;
  if (smooth) chatUserChoseReadingPosition = true;
  const containerRect = chatContainerEl.getBoundingClientRect();
  const questionRect = chatNavigationTurn.userEl.getBoundingClientRect();
  const offsetFromTop = (questionRect.top - containerRect.top) / uiScaleZoom();
  const targetTop = Math.max(
    0,
    chatContainerEl.scrollTop + offsetFromTop - CHAT_TURN_VISIBILITY_PX,
  );
  chatContainerEl.scrollTo({
    top: targetTop,
    behavior: smooth && !prefersReducedChatMotion() ? 'smooth' : 'auto',
  });
  scheduleChatNavigationUpdate();
}

function renderChatNavigation() {
  if (!chatContainerEl || !chatNavigationEl || !chatNavigationActionEl
      || !chatNavigationLabelEl || !chatTurnIsConnected()
      || chatNavigationDismissedAssistantEl === chatNavigationTurn.assistantEl) {
    setChatNavigationVisible(false);
    return;
  }

  const containerRect = chatContainerEl.getBoundingClientRect();
  const userRect = chatNavigationTurn.userEl.getBoundingClientRect();
  const assistantRect = chatNavigationTurn.assistantEl.getBoundingClientRect();
  const responseContinuesBelow = assistantRect.bottom > containerRect.bottom + CHAT_TURN_VISIBILITY_PX;
  const questionIsAbove = userRect.bottom < containerRect.top + CHAT_TURN_VISIBILITY_PX;
  let action = '';
  let labelKey = '';
  let direction = '';

  if (responseContinuesBelow) {
    action = 'latest';
    direction = 'down';
    labelKey = chatTurnIsRunning() ? 'sp.chat.follow_response' : 'sp.chat.jump_latest';
  } else if (questionIsAbove) {
    action = 'question';
    direction = 'up';
    labelKey = 'sp.chat.back_to_question';
  }

  if (!action) {
    setChatNavigationVisible(false);
    return;
  }

  const label = t(labelKey);
  chatNavigationEl.dataset.action = action;
  chatNavigationEl.dataset.direction = direction;
  chatNavigationActionEl.setAttribute('aria-label', label);
  chatNavigationActionEl.title = label;
  chatNavigationLabelEl.textContent = label;
  setChatNavigationVisible(true);
}

function scheduleChatNavigationUpdate() {
  if (chatNavigationFrame != null) return;
  chatNavigationFrame = requestAnimationFrame(() => {
    chatNavigationFrame = null;
    renderChatNavigation();
  });
}

function restoreLatestChatTurnPosition() {
  if (chatNavigationRestoreFrame != null) cancelAnimationFrame(chatNavigationRestoreFrame);
  chatNavigationRestoreFrame = requestAnimationFrame(() => {
    chatNavigationRestoreFrame = null;
    if (chatHasPendingInteraction()) {
      resetChatNavigation();
      scrollToBottom({ force: true });
      return;
    }
    const turn = latestChatTurn();
    if (!turn) {
      resetChatNavigation();
      scrollToBottom({ force: true });
      return;
    }
    setChatNavigationTurn(turn.userEl, turn.assistantEl, { autoFollow: true });
    if (chatTurnIsRunning(turn) || chatTurnNeedsReadingNavigation(turn)) {
      chatAutoFollow = false;
      scrollChatToQuestion({ smooth: false });
    } else {
      scrollToBottom({ force: true });
    }
  });
}

function settleChatUserScrollIntent() {
  if (chatUserScrollSettleTimer != null) clearTimeout(chatUserScrollSettleTimer);
  chatUserScrollSettleTimer = setTimeout(() => {
    chatUserScrollSettleTimer = null;
    chatUserScrollActive = false;
  }, CHAT_USER_SCROLL_SETTLE_MS);
}

function markChatUserScrollIntent() {
  // Scroll events also fire for our own pin/jump calls. Once direct input
  // starts a scroll sequence, keep it user-driven until scrolling settles so
  // touch and trackpad momentum can still engage follow at the bottom edge.
  chatUserScrollActive = true;
  settleChatUserScrollIntent();
}

function pinChatToBottom(container) {
  // The chat container uses smooth scrolling for user-visible navigation.
  // During streaming, though, repeatedly assigning scrollTop while that
  // animation is still running makes the viewport lag behind the growing
  // conversation. Temporarily bypass smooth behavior for auto-follow.
  const previousScrollBehavior = container.style.scrollBehavior;
  container.style.scrollBehavior = 'auto';
  container.scrollTop = container.scrollHeight;
  container.style.scrollBehavior = previousScrollBehavior;
}

function scrollToBottom({ force = false, reveal = null } = {}) {
  const container = chatContainerEl;
  if (!container) return;
  // A forced jump deliberately takes the reader to the live edge (blocking
  // prompts, slash-command output, or the navigation pill). Keep subsequent
  // deltas visible until the reader scrolls upward again.
  if (force) {
    chatAutoFollow = true;
    chatUserChoseReadingPosition = false;
  }
  if (!force && !chatAutoFollow
      && (chatUserChoseReadingPosition
        || (chatTurnIsConnected() && (chatTurnIsRunning() || chatTurnNeedsReadingNavigation())))) {
    scheduleChatNavigationUpdate();
    return;
  }

  const pinAndReveal = () => {
    pinChatToBottom(container);
    // The final-text cursor may already contain a long streamed answer below
    // an inline command. Reveal the requested card and preserve that reading
    // position instead of immediately pulling it away on the next delta.
    if (reveal?.isConnected
        && reveal.getBoundingClientRect().top < container.getBoundingClientRect().top) {
      reveal.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      chatAutoFollow = false;
      chatUserChoseReadingPosition = true;
    }
  };
  pinAndReveal();
  if (scrollToBottomFrame != null) cancelAnimationFrame(scrollToBottomFrame);
  scrollToBottomFrame = requestAnimationFrame(() => {
    scrollToBottomFrame = null;
    if (container.isConnected && (force || chatAutoFollow || !chatTurnIsConnected())) {
      pinAndReveal();
    }
    scheduleChatNavigationUpdate();
  });
}

chatContainerEl?.addEventListener('wheel', markChatUserScrollIntent, { passive: true });
chatContainerEl?.addEventListener('touchmove', markChatUserScrollIntent, { passive: true });
chatContainerEl?.addEventListener('pointerdown', markChatUserScrollIntent, { passive: true });
chatContainerEl?.addEventListener('pointermove', (event) => {
  if (event.buttons) markChatUserScrollIntent();
}, { passive: true });
chatContainerEl?.addEventListener('scroll', () => {
  if ((chatTurnIsConnected() || chatUserChoseReadingPosition) && chatUserScrollActive) {
    const distanceToBottom = chatContainerEl.scrollHeight
      - chatContainerEl.scrollTop
      - chatContainerEl.clientHeight;
    chatAutoFollow = distanceToBottom <= CHAT_SCROLL_EDGE_PX;
    chatUserChoseReadingPosition = !chatAutoFollow;
    settleChatUserScrollIntent();
  }
  scheduleChatNavigationUpdate();
}, { passive: true });

document.addEventListener('keydown', (event) => {
  if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) return;
  const target = event.target;
  if (target?.matches?.('input, textarea, select, button, [contenteditable="true"]')) return;
  markChatUserScrollIntent();
});

chatNavigationActionEl?.addEventListener('click', () => {
  if (!chatTurnIsConnected()) return;
  if (chatNavigationEl.dataset.action === 'question') {
    scrollChatToQuestion();
    return;
  }
  chatAutoFollow = true;
  scrollToBottom({ force: true });
});

chatNavigationDismissEl?.addEventListener('click', () => {
  if (!chatTurnIsConnected()) return;
  chatNavigationDismissedAssistantEl = chatNavigationTurn.assistantEl;
  setChatNavigationVisible(false);
});

function scheduleSidepanelResponsiveUpdates() {
  scheduleChatNavigationUpdate();
  schedulePlanReviewFieldsAutosize(messagesEl);
}

globalThis.addEventListener?.('resize', scheduleSidepanelResponsiveUpdates);
if (globalThis.ResizeObserver && messagesEl) {
  const chatNavigationResizeObserver = new ResizeObserver((entries) => {
    scheduleChatNavigationUpdate();
    handlePlanReviewContainerResize(entries);
  });
  chatNavigationResizeObserver.observe(messagesEl);
}

// Debounce math rendering so streaming updates don't re-walk the DOM
// on every token.
let _mathRenderTimer = null;
function scheduleMathRender() {
  if (_mathRenderTimer) return;
  _mathRenderTimer = setTimeout(() => {
    _mathRenderTimer = null;
    try {
      if (typeof window.renderMathInElement !== 'function') return;
      const target = document.getElementById('messages');
      if (!target) return;
      window.renderMathInElement(target, {
        // Delimiters in order of precedence. Single `$...$` is NOT one:
        // LLM responses often contain dollar amounts ("$1,263 ... $2,526")
        // and KaTeX would pair them up and italicize the prose between them.
        // formatMarkdown turns $...$ that reads as TeX into \\( ... \\)
        // first (replaceInlineDollarMath).
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
        ],
        // Don't crash the whole message on a bad expression — show the raw
        // source in red instead.
        throwOnError: false,
        errorColor: '#f44336',
        // Skip rendering inside code blocks and already-rendered math.
        ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
        ignoredClasses: ['katex', 'code-block-wrapper'],
      });
    } catch (e) {
      console.warn('[webbrain] math render failed:', e);
    }
  }, 50);
}

function formatMarkdown(text, options = {}) {
  if (!text) return '';
  const enhance = options.enhance !== false;
  const streaming = options.recoverNestedMarkdown === true;

  const placeholders = createMarkdownPlaceholders(text);

  // 1. Extract fenced code blocks BEFORE escaping HTML
  const codeBlocks = [];
  text = replaceMarkdownCodeFences(text, (info, code) => {
    const lang = codeFenceLanguage(info);
    const index = codeBlocks.length;
    codeBlocks.push({ lang: lang || '', code });
    const highlighted = enhance ? highlightCode(code, lang) : escapeHtml(code);
    const langLabel = lang ? `<span class="code-lang">${escapeHtml(lang)}</span>` : '';
    const copyBtn = enhance
      ? `<button class="code-copy-btn" data-code-index="${index}" title="${escapeHtml(t('sp.copy.code.title'))}">${escapeHtml(t('sp.copy'))}</button>`
      : '';
    const header = langLabel || copyBtn ? `<div class="code-block-header">${langLabel}${copyBtn}</div>` : '';
    return placeholders.add(`<div class="code-block-wrapper">${header}<pre><code>${highlighted}</code></pre></div>`, code);
  }, { streaming });

  // 2. Extract inline code before escaping
  text = text.replace(/`([^`\n]+)`/g, (_match, code) => {
    const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return placeholders.add(`<code>${escaped}</code>`, code);
  });

  // 2b. Inline $...$ that reads as TeX ($\rightarrow$, $O(n^2)$) becomes
  // \(...\) text for the KaTeX pass, kept away from emphasis and escaping.
  // Prices stay text (replaceInlineDollarMath has the rules).
  if (enhance) {
    text = replaceInlineDollarMath(text, tex => placeholders.add(escapeHtml(`\\(${tex}\\)`), `$${tex}$`));
  }

  // 3. Escape HTML in the remaining text
  text = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 4. Tables, then lists and --- rules, quotes, headings, inline formatting,
  // markdown link sanitization, then newline → <br>. Quotes and headings
  // swallow their trailing newline, so tables and lists must run first or a
  // table or list on the next line is glued onto them.
  // Code and inline-code placeholders were extracted above, so
  // Markdown-looking source inside them is not interpreted here.
  const emphasis = value => value
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
  // Protect destinations from emphasis (a URL can itself contain '*').
  const inline = value => emphasis(linkifyPlainUrls(sanitizeMarkdownLinks(value)).replace(/(<a\b[^>]*>)([\s\S]*?)(<\/a>)/g, (_match, open, label, close) => (
    placeholders.add(`${open}${/^https?:\/\/\S+$/i.test(label) ? label : emphasis(label)}${close}`)
  )));
  text = renderMarkdownTables(text);
  // Each list item is formatted on its own, so a * bullet never pairs with an
  // emphasis marker in another item.
  const blocks = [];
  text = renderMarkdownListsAndRules(text, {
    renderItem: value => inline(value).replace(/\n/g, '<br>'),
    wrap: html => {
      const token = placeholders.add(html);
      blocks.push(token);
      return token;
    },
  });
  text = renderMarkdownBlockquotes(text);
  text = renderMarkdownHeadings(text);
  // A list or rule is a block: the newline after it is not a line break.
  for (const token of blocks) text = text.split(`${token}\n`).join(token);
  text = inline(text).replace(/\n/g, '<br>');
  text = placeholders.restore(text);

  // Schedule KaTeX rendering of any math expressions in the messages area.
  // auto-render walks text nodes and replaces $...$, $$...$$, \(...\), \[...\]
  // with rendered spans. It's idempotent (rendered spans are skipped on
  // subsequent passes) so we can safely call it after every innerHTML write.
  if (enhance) scheduleMathRender();
  // Mount after the caller has assigned the HTML, once per completed deck.
  if (enhance && text.includes(' data-flashcards>')) {
    queueMicrotask(() => enhanceFlashcards(messagesEl));
  }

  // Store raw code for copy buttons to use
  if (enhance && codeBlocks.length > 0) {
    setTimeout(() => {
      document.querySelectorAll('.code-copy-btn').forEach(btn => {
        if (btn.dataset.bound) return;
        btn.dataset.bound = 'true';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          // Get the code from the adjacent pre>code element
          const wrapper = btn.closest('.code-block-wrapper');
          const codeEl = wrapper?.querySelector('pre code');
          if (codeEl) {
            navigator.clipboard.writeText(codeEl.textContent).then(() => {
              btn.textContent = t('sp.copied');
              btn.classList.add('copied');
              setTimeout(() => { btn.textContent = t('sp.copy'); btn.classList.remove('copied'); }, 1500);
            });
          }
        });
      });
    }, 0);
  }

  return text;
}

/** Adds a copy button to an entire assistant message (for non-code text) */
function addMessageCopyButton(msgEl) {
  if (!msgEl) return;
  const content = msgEl.querySelector('.message-content');
  if (!content) return;
  const existing = content.querySelector('.msg-copy-btn:not(.scratchpad-copy-btn)');
  if (existing) {
    let actions = existing.closest('.message-actions');
    if (!actions || actions.parentNode !== content) {
      // Legacy/restored markup kept the footer buttons as direct children
      // of .message-content (a floated Share beside a block Copy, which did
      // not share a line); move them into the flex row so they align.
      actions = content.querySelector(':scope > .message-actions');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'message-actions';
        content.appendChild(actions);
      }
      const evidence = content.querySelector(':scope > .pa-evidence');
      if (evidence) actions.prepend(evidence);
      actions.appendChild(existing);
    }
    if (document.getElementById('response-share') && msgEl.matches('.message.assistant') && !content.querySelector('.msg-share-btn')) {
      const share = document.createElement('button');
      share.type = 'button';
      share.className = 'msg-share-btn';
      share.textContent = t('sp.share.btn');
      share.title = t('sp.share.message.title');
      existing.after(share);
    }
    bindMessageCopyButton(existing);
    return existing;
  }
  const btn = document.createElement('button');
  btn.className = 'msg-copy-btn';
  btn.textContent = t('sp.copy');
  btn.title = t('sp.copy.message.title');
  const actions = document.createElement('div');
  actions.className = 'message-actions';
  if (document.getElementById('page-actions') && msgEl.matches('.message.assistant') && !content.querySelector('.pa-evidence')) {
    // The answer is matched only when the user asks. Restored buttons use delegation.
    const evidence = document.createElement('button');
    evidence.type = 'button';
    evidence.className = 'pa-evidence';
    evidence.textContent = t('sp.page.evidence');
    actions.append(evidence);
  }
  actions.appendChild(btn);
  if (document.getElementById('response-share') && msgEl.matches('.message.assistant') && !content.querySelector('.msg-share-btn')) {
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'msg-share-btn';
    share.textContent = t('sp.share.btn');
    share.title = t('sp.share.message.title');
    actions.append(share);
  }
  bindMessageCopyButton(btn);
  content.appendChild(actions);
  return btn;
}

function addScratchpadCopyButton(msgEl) {
  if (!msgEl) return;
  const content = msgEl.querySelector('.message-content, .slash-command-content');
  const pre = content?.querySelector('pre.scratchpad-dump');
  if (!content || !pre) return;
  const existing = content.querySelector('.scratchpad-copy-btn');
  if (existing) {
    bindMessageCopyButton(existing);
    return existing;
  }
  const btn = document.createElement('button');
  btn.className = 'msg-copy-btn scratchpad-copy-btn';
  btn.textContent = t('sp.copy');
  btn.title = t('sp.copy.code.title');
  bindMessageCopyButton(btn);
  content.appendChild(btn);
  return btn;
}

function getMessageCopyText(btn) {
  const content = btn?.closest('.message-content, .slash-command-content');
  if (!content) return null;
  if (btn.classList.contains('scratchpad-copy-btn')) {
    return content.querySelector('pre.scratchpad-dump')?.textContent || '';
  }
  const textEl = content.querySelector('.message-text');
  if (textEl?.querySelector('.flashcard-deck')) return historyTextFromElement(textEl).trim();
  return textEl?.innerText || null;
}

function bindMessageCopyButton(btn) {
  if (!btn || btn.__wbCopyBound) return;
  btn.__wbCopyBound = true;
  btn.addEventListener('click', () => {
    const text = getMessageCopyText(btn);
    if (text == null) return;
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = t('sp.copied');
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = t('sp.copy'); btn.classList.remove('copied'); }, 1500);
    });
  });
}

function systemHtml(html) {
  return { __systemHtml: String(html == null ? '' : html) };
}

function isSystemHtml(content) {
  return !!content && typeof content === 'object' && Object.prototype.hasOwnProperty.call(content, '__systemHtml');
}

function tSystemHtml(key, params) {
  const safeParams = {};
  for (const [name, value] of Object.entries(params || {})) {
    safeParams[name] = escapeHtml(value);
  }
  return t(key, safeParams);
}

function truncate(str, len) {
  return str.length > len ? str.slice(0, len) + '...' : str;
}

function autoResizeInput() {
  const maxHeight = 120;
  inputEl.style.height = 'auto';
  if (!inputEl.value) {
    inputEl.style.height = '';
    inputEl.style.overflowY = 'hidden';
    updateSlashCommandHighlight();
    return;
  }
  // Measure unconstrained height first; only scroll once past max-height so a
  // single-line / empty composer does not show a dead vertical scrollbar.
  const contentHeight = inputEl.scrollHeight;
  inputEl.style.height = Math.min(contentHeight, maxHeight) + 'px';
  inputEl.style.overflowY = contentHeight > maxHeight ? 'auto' : 'hidden';
  updateSlashCommandHighlight();
}

function getInputPlaceholderKeys() {
  if (isSelectionGroundedForTab(currentTabId)) {
    return ['sp.input.selection_placeholder'];
  }
  let keys;
  if (autoModeSelection) keys = AUTO_PLACEHOLDER_KEYS;
  else if (agentMode === 'ask') keys = ASK_PLACEHOLDER_KEYS;
  else if (agentMode === 'dev') keys = ['sp.input.dev_placeholder'];
  else keys = ['sp.input.act_placeholder'];
  if (askBeforeConsequential && permissionEducationState.promptCount > 0) {
    return [...keys, PERMISSION_REMINDER_PLACEHOLDER_KEY];
  }
  return keys;
}

function updateInputPlaceholder() {
  const keys = getInputPlaceholderKeys();
  const key = keys[placeholderRotationIndex % keys.length];
  inputEl.placeholder = t(key);
  // Keep this attribute aligned with the currently visible placeholder so the
  // generic i18n pass can refresh it after locale changes without disabling
  // the rotating tip behavior.
  inputEl.dataset.i18nPlaceholder = key;
}

function resetInputPlaceholderRotation() {
  placeholderRotationIndex = 0;
  updateInputPlaceholder();
}

function startInputPlaceholderRotation() {
  if (placeholderRotationTimer) return;
  placeholderRotationTimer = setInterval(() => {
    placeholderRotationIndex += 1;
    updateInputPlaceholder();
  }, PLACEHOLDER_ROTATION_INTERVAL_MS);
}

// --- Communication ---

function sendPlanReviewDecisionWithReconnect(payload, requestId = '') {
  const tabId = Number(payload?.tabId);
  return sendPlanResponseWithReconnect({
    payload,
    requestId,
    send: nextPayload => sendToBackground('plan_response', nextPayload),
    probe: ({ requestId: probedRequestId } = {}) => sendToBackground('agent_run_state', {
      tabId,
      requestId: probedRequestId || requestId,
    }),
    isConnectionError: isBackgroundConnectionError,
    onState: state => applyActiveRunState(tabId, state),
    onStatus: ({ phase }) => {
      if (!sameTabId(currentTabId, tabId)) return;
      if (phase === 'reconnecting') showActivity('Reconnecting…');
      if (phase === 'reconnected' && !isAwaitingPlanReviewForTab(tabId)) {
        showActivity('Reconnected — continuing…');
      }
    },
  });
}

async function sendRunWithReconnect(initialAction, payload, recoveryOptions = {}) {
  const tabId = Number(payload?.tabId);
  const requestId = String(payload?.requestId || '');
  cancelledRunRecoveryRequestIds.delete(requestId);
  conversationClearFollowerCancellationRequestIds.delete(requestId);
  const shouldContinueRunRecovery = () => !conversationClearFollowerCancellationRequestIds.has(requestId);
  const promise = runDetachedWithReconnect({
    initialAction,
    payload,
    start: (action, nextPayload) => sendToBackground(action, nextPayload),
    probe: ({ requestId: probedRequestId } = {}) => sendToBackground('agent_run_state', {
      tabId,
      requestId: probedRequestId || requestId,
    }),
    isConnectionError: isBackgroundConnectionError,
    onState: state => {
      if (!shouldContinueRunRecovery()) return;
      recoveryOptions.onStateObserved?.(state);
      applyConversationScopeState(tabId, state);
      return applyActiveRunState(tabId, state, { shouldContinue: shouldContinueRunRecovery });
    },
    shouldResume: () => !isTabAbortRequested(tabId)
      && !cancelledRunRecoveryRequestIds.has(requestId),
    shouldContinue: shouldContinueRunRecovery,
    onStatus: ({ phase }) => {
      if (!sameTabId(currentTabId, tabId)) return;
      if (phase === 'reconnecting' || phase === 'retrying_start') {
        showActivity('Reconnecting…');
      } else if (phase === 'resuming') {
        showActivity('Reconnected — resuming…');
      } else if (phase === 'reconnected' && !isAwaitingPlanReviewForTab(tabId)) {
        showActivity('Reconnected — continuing…');
      }
    },
    ...recoveryOptions,
  });
  const follower = { requestId, promise };
  localRunFollowers.set(tabId, follower);
  // Without a reconnect the run's own inbox returned whatever it left
  // unapplied. This reaction is registered first, so it runs before the
  // awaiting code below resumes.
  let backgroundInterrupted = true;
  promise.then(result => {
    backgroundInterrupted = result?.reconnected === true || result?.resumed === true;
  }, () => {});
  try {
    return await promise;
  } finally {
    if (localRunFollowers.get(tabId) === follower) localRunFollowers.delete(tabId);
    if (backgroundInterrupted && shouldContinueRunRecovery()) await reclaimUnappliedSteering(tabId);
  }
}

function formatBackgroundSendError(action, message) {
  if (String(message || '').trim() === `Unknown action: ${action}`) {
    return `WebBrain's sidebar and background are out of sync. Reload WebBrain from your browser's extension manager, reopen the sidebar, and try again.`;
  }
  if (isBackgroundConnectionError(message)) {
    return `WebBrain extension connection was lost while sending "${action}". Reload the sidebar/extension and try again.`;
  }
  return message;
}

function sendToBackground(action, data = {}) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      { target: 'background', action, ...data },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(formatBackgroundSendError(action, chrome.runtime.lastError.message)));
        } else if (response == null) {
          reject(new Error(`No response from WebBrain background for "${action}". The background script may have restarted or crashed; reload the sidebar/extension and check the extension console for the original error.`));
        } else if (response?.error) {
          const error = new Error(formatBackgroundSendError(action, response.error));
          if (response.quota) error.quota = response.quota;
          reject(error);
        } else {
          resolve(response);
        }
      }
    );
  });
}

// --- Keyboard shortcuts ---

function handleRecordingEscapeKey(e) {
  if (e.key !== 'Escape' || !recordingActive || !e.isTrusted) return false;
  e.preventDefault();
  e.stopPropagation();
  const now = Date.now();
  if (now <= recordingEscapeArmedUntil) {
    recordingEscapeArmedUntil = 0;
    stopRecording();
    return true;
  }
  recordingEscapeArmedUntil = now + RECORDING_DOUBLE_ESCAPE_MS;
  return true;
}

async function handleGlobalKeydown(e) {
  if (e.target?.closest?.('dialog[open].explain-area, #page-actions[open], #response-share[open]')) return;
  if (e.defaultPrevented) return;
  if (e.target?.closest?.('dialog.screenshot-markup[open]')) return;

  if (e.target?.closest?.('dialog.prompt-library[open]')) return;
  const scaleAction = uiScaleShortcutAction(e);
  if (scaleAction) {
    e.preventDefault();
    e.stopPropagation();
    await setSidepanelUiScale(scaleAction).catch(() => {});
    return;
  }

  // Don't steal shortcuts from other input elements (e.g. schedule form fields)
  const tag = e.target?.tagName;
  const isOtherFormField = e.target !== inputEl && (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT');

  if (e.key === 'Escape') {
    // IME Escape cancels a composition candidate — never abort the run for that.
    if (e.isComposing) return;
    // The popover's own Escape handler only fires while focus is inside it —
    // clicking the trigger leaves focus on a sibling. This listener is on the
    // capture phase either way, so without closing the popover here Escape
    // would fall through to abortRun() and cancel a running agent.
    if (historyPopover?.matches(':popover-open')) {
      e.preventDefault();
      e.stopPropagation();
      historyPopover.hidePopover();
      historyBtn?.focus();
      return;
    }
    if (closeUiScalePopover()) {
      e.preventDefault();
      uiScaleBtn?.focus();
      return;
    }
    if (closePermissionGatePopover()) {
      e.preventDefault();
      permissionGateBtn?.focus();
      return;
    }
    const slashMenuOpen = !!slashCommandMenuEl && !slashCommandMenuEl.classList.contains('hidden');
    if (slashMenuOpen) return;
    if (selectionAskActionEl && !selectionAskActionEl.classList.contains('hidden')) {
      e.preventDefault();
      dismissSelectionAskAction();
      return;
    }
    // Provider/language pickers close on Escape in bubble/target handlers; do not
    // abort the active run while those listboxes are open.
    const providerPickerOpen = !!providerPickerMenu && !providerPickerMenu.classList.contains('hidden');
    if (providerPickerOpen) return;
    const languagePickerOpen = !!languagePickerMenu && !languagePickerMenu.classList.contains('hidden');
    if (languagePickerOpen) return;
    if (isProcessing) {
      e.preventDefault();
      abortRun();
      return;
    }
    if (isOtherFormField) return;
    if (handleRecordingEscapeKey(e)) return;
  }

  if (isOtherFormField) return;
  // AltGr (Ctrl+Alt) and Option chords type international characters — never
  // treat them as Ctrl/Cmd shortcuts.
  if (e.altKey || e.getModifierState?.('AltGraph')) return;

  const mod = e.ctrlKey || e.metaKey;

  // Ctrl+/ (Cmd+/ on Mac): focus input
  if (mod && e.key === '/') {
    e.preventDefault();
    inputEl.focus();
    inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    return;
  }
  // Ctrl+Shift+A: switch to Ask mode (blocked while agent is running).
  // In Automatic mode the shortcuts choose a mode for the next message only.
  if (mod && e.shiftKey && e.key === 'A' && !isProcessing) {
    e.preventDefault();
    if (!isStandaloneWindow) prefixComposerModeCommand('/ask');
    else setMode('ask');
    return;
  }
  // Ctrl+Shift+X: switch to Act mode (blocked while agent is running)
  if (mod && e.shiftKey && e.key === 'X' && !isProcessing) {
    e.preventDefault();
    if (!isStandaloneWindow) prefixComposerModeCommand('/act');
    else await ensureActMode();
    return;
  }
  // Ctrl+Shift+D: switch to Dev mode (blocked while agent is running)
  if (mod && e.shiftKey && e.key === 'D' && !isProcessing) {
    e.preventDefault();
    if (!isStandaloneWindow) prefixComposerModeCommand('/dev');
    else await ensureDevMode();
    return;
  }
}

// Automatic mode: a mode shortcut writes its slash command in front of the
// draft, replacing an earlier one, so the choice stays visible and applies to
// that message only.
function prefixComposerModeCommand(command) {
  const draft = inputEl.value.replace(/^\/(?:ask|act|dev|plan)(?:\s+|$)/i, '');
  inputEl.value = `${command} ${draft}`;
  inputEl.focus();
  inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
  autoResizeInput();
}

// --- Mode Toggle ---

function positionModeHighlight(btn, { instant = false } = {}) {
  if (!modeToggleHighlight || !btn) return;
  if (instant) modeToggleHighlight.classList.add('instant');
  modeToggleHighlight.style.width = `${btn.offsetWidth}px`;
  modeToggleHighlight.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
  if (instant) requestAnimationFrame(() => modeToggleHighlight.classList.remove('instant'));
}

function setMode(mode, { pinned = false } = {}) {
  mode = normalizeAgentMode(mode);
  // Automatic never pins a mode: callers pass the mode of their own send.
  if (autoModeSelection) mode = 'ask';
  // A mode kept in the "!" menu changes only there; other callers (slash
  // commands, Retry, Continue) pass their own send's mode.
  else if (!pinned && composerModePinForCurrentTab()) return;
  const previousMode = agentMode;
  agentMode = mode;
  // A kept mode follows the visible tab, so a tab switch must not drain a
  // Dev run still going in another tab: leaving a kept Dev drains only its
  // own tab (setComposerModePinForTab).
  if (previousMode === 'dev' && mode !== 'dev' && !pinned) {
    // Dev mode is panel-wide, while diagnostics may be active on a tab the
    // user switched away from. Ask the background to drain its tracked set
    // instead of assuming currentTabId is the tab that started capture.
    sendToBackground('disable_dev_diagnostics', { all: true }).catch(() => {});
  }

  modeAskBtn.classList.toggle('active', mode === 'ask');
  modeAskBtn.classList.remove('act');
  modeActBtn.classList.toggle('active', mode === 'act');
  modeActBtn.classList.toggle('act', mode === 'act');
  modeDevBtn?.classList.toggle('active', mode === 'dev');
  modeDevBtn?.classList.toggle('act', mode === 'dev');
  inputArea.classList.toggle('act-mode', mode !== 'ask');

  // Slide the highlight pill to the active button
  const activeBtn = mode === 'ask' ? modeAskBtn : mode === 'act' ? modeActBtn : modeDevBtn;
  modeToggleHighlight?.classList.toggle('act', mode !== 'ask');
  positionModeHighlight(activeBtn);

  updateActWarning();
  resetInputPlaceholderRotation();
}

function normalizeAgentMode(mode) {
  if (isStandaloneWindow) return 'ask';
  return mode === 'act' || mode === 'dev' ? mode : 'ask';
}

// In-browser (WebGPU) models answer questions in Ask mode only. The agent
// enforces this too; checking here keeps the toggle from switching first.
async function inBrowserProviderBlocksMode() {
  try {
    const tierInfo = await sendToBackground('get_active_prompt_tier');
    if (tierInfo?.providerId !== 'webgpu') return false;
    addMessage('system', systemHtml(tSystemHtml('sp.mode.webgpu.ask_only')));
    return true;
  } catch {
    // A stale lookup must not block the toggle; the agent still refuses.
    return false;
  }
}

// `switchMode: false` only answers whether Act may run; the caller switches the mode itself (the
// new-tab handoff does so after re-checking the composer, which can change while this awaits).
// That query also re-checks the provider when Act is already selected: picking an Ask-only
// provider (WebGPU) leaves the mode as it was.
async function ensureActMode({ switchMode = true } = {}) {
  if (isSelectionGroundedForTab(currentTabId)) {
    showComposerToast(t('sp.selection_scope.description'), { duration: 5000 });
    return false;
  }
  if (agentMode === 'act' && switchMode) return true;
  if (await inBrowserProviderBlocksMode()) return false;
  if (autoModeSelection) return true;
  if (switchMode && agentMode !== 'act') setMode('act');
  return true;
}

async function ensureDevMode({ switchMode = true } = {}) {
  if (isSelectionGroundedForTab(currentTabId)) {
    showComposerToast(t('sp.selection_scope.description'), { duration: 5000 });
    return false;
  }
  if (agentMode === 'dev' && switchMode) return true;
  if (await inBrowserProviderBlocksMode()) return false;
  try {
    const tierInfo = await sendToBackground('get_active_prompt_tier');
    if (tierInfo?.tier === 'compact') {
      addMessage('system', systemHtml(tSystemHtml('sp.mode.dev.compact_blocked', {
        provider: tierInfo.name || tierInfo.providerId || 'active provider',
      })));
      return false;
    }
  } catch (e) {
    // The agent also enforces this server-side; don't block Dev on a stale
    // sidepanel/background lookup failure.
  }
  if (autoModeSelection || !switchMode) return true;
  setMode('dev');
  return true;
}

modeAskBtn.addEventListener('click', () => setMode('ask'));

modeActBtn.addEventListener('click', async () => {
  await ensureActMode();
});

modeDevBtn?.addEventListener('click', async () => {
  await ensureDevMode();
});

// Set initial highlight position without animation
requestAnimationFrame(() => positionModeHighlight(modeAskBtn, { instant: true }));

// Recalculate highlight when the toggle resizes (e.g. side panel drag)
if (modeToggleEl) {
  new ResizeObserver(() => {
    const activeBtn = modeToggleEl.querySelector('.mode-btn.active');
    if (activeBtn) positionModeHighlight(activeBtn, { instant: true });
  }).observe(modeToggleEl);
}

// Reposition highlight when document direction changes (RTL locale switch)
new MutationObserver(() => {
  requestAnimationFrame(() => {
    const activeBtn = modeToggleEl?.querySelector('.mode-btn.active');
    if (activeBtn) positionModeHighlight(activeBtn, { instant: true });
  });
}).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });

// --- Stop / Abort ---

async function abortRun(tabId = currentTabId) {
  if (!isTabProcessing(tabId)) return;
  const requestId = String(
    localRunRequestIds.get(Number(tabId))
      || (sameTabId(currentTabId, tabId) ? currentAssistantEl?.dataset?.runRequestId : '')
      || '',
  );
  const follower = localRunFollowers.get(Number(tabId));
  if (requestId) cancelledRunRecoveryRequestIds.add(requestId);
  setTabAbortRequested(tabId, true);
  holdQueuedComposerMessages(tabId);
  if (sameTabId(currentTabId, tabId)) showActivity(t('sp.activity.stopping'));

  let fallbackTimer = null;
  let fallbackCancelled = false;
  let fallbackProbeFailures = 0;
  const maxFallbackProbeFailures = 5;
  const fallbackPromise = new Promise(resolve => {
    const settleWhenInactive = async () => {
      if (fallbackCancelled) {
        resolve();
        return;
      }
      if (!isTabAbortRequested(tabId)) {
        resolve();
        return;
      }
      let state;
      try {
        state = await sendToBackground('agent_run_state', { tabId, requestId });
      } catch {
        state = null;
      }
      if (fallbackCancelled) {
        resolve();
        return;
      }
      if (!state) {
        fallbackProbeFailures += 1;
        // A local follower has its own bounded reconnect policy and remains
        // authoritative. Without one, eventually release a panel whose
        // background disappeared instead of polling "Stopping…" forever.
        if (follower?.requestId === requestId
            || fallbackProbeFailures < maxFallbackProbeFailures) {
          fallbackTimer = setTimeout(settleWhenInactive, 1000);
          return;
        }
      } else if (state.running || state.starting) {
        fallbackProbeFailures = 0;
        fallbackTimer = setTimeout(settleWhenInactive, 1000);
        return;
      }
      if (!sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId)) {
        resolve();
        return;
      }
      finalizeSteps();
      if (currentAssistantEl) {
        const textEl = currentAssistantEl.querySelector('.message-text');
        if (textEl && !textEl.textContent.trim()) {
          textEl.innerHTML = t('sp.stopped_by_user_html');
        }
      }
      setTabProcessing(tabId, false);
      syncSendButtonState();
      hideActivity();
      currentAssistantEl = null;
      // A stopped run that a restart had interrupted returns its corrections.
      if (Number(state?.unappliedSteeringCount) > 0) await reclaimUnappliedSteering(tabId);
      // Messages queued while "Stopping…" are held too; nothing runs on its own.
      holdQueuedComposerMessages(tabId);
      setTabAbortRequested(tabId, false);
      await flushRenderedTabChat();
      await drainQueuedPromptsAfterRunSettles(tabId);
      resolve();
    };
    fallbackTimer = setTimeout(settleWhenInactive, 3000);
  });

  try {
    // Only a user Stop holds the tab's browser-menu prompt; a conversation
    // clear stops the run under its own rules for that prompt.
    if (isConversationClearInProgress(tabId)) await sendToBackground('abort', { tabId, conversationClear: true });
    else await sendToBackground('abort', { tabId });
  } catch {
    // Best effort
  }
  if (follower?.requestId === requestId) {
    await Promise.race([
      follower.promise.catch(() => {}),
      fallbackPromise,
    ]);
    // A stopped background run can become inactive before this reconnect
    // follower consumes its terminal journal. New conversation awaits
    // abortRun(), so do not let it clear that journal until the follower has
    // observed the terminal snapshot (or reached its bounded failure).
    await follower.promise.catch(() => {});
    fallbackCancelled = true;
    clearTimeout(fallbackTimer);
  }
}

const CONVERSATION_CLEAR_LOCAL_ABORT_TIMEOUT_MS = 2_000;

async function abortRunForConversationClear(tabId, requestId = localRunRequestIdForTab(tabId)) {
  requestId = String(requestId || '');
  const follower = localRunFollowers.get(Number(tabId));
  if (requestId && follower?.requestId === requestId) {
    conversationClearFollowerCancellationRequestIds.add(requestId);
  }
  let timeoutId = null;
  const timeout = new Promise(resolve => {
    timeoutId = setTimeout(resolve, CONVERSATION_CLEAR_LOCAL_ABORT_TIMEOUT_MS);
  });
  try {
    await Promise.race([abortRun(tabId).catch(() => {}), timeout]);
  } finally {
    if (timeoutId != null) clearTimeout(timeoutId);
  }
}

stopBtn.addEventListener('click', () => abortRun());

// --- Voice input (mic dictation) ---
// SpeechRecognition is available as an explicit legacy browser preference.
let browserSpeech = false;
const dictation = micBtn && inputEl && installDictation({
  api: chrome, mic: micBtn, input: inputEl, tabId: () => currentTabId,
  onInput: handleInput, t, report: message => addMessage('system', message),
  device: async () => webbrainCloudDeviceGuid
    || (await sendToBackground('get_providers'))?.providers?.webbrain_cloud?.deviceGuid,
  askPermission: openMicPermissionPopup,
});
const voiceComposerFree = () => !isProcessing && !isConversationClearInProgress()
  && !isListening && !micBtn?.classList.contains('listening') && !inputEl.value.trim()
  && currentTabId === renderedTabId && !getPendingAttachmentsForTab(undefined, { create: false }).length;
if (!isStandaloneWindow && !isTabChat) installVoiceReview({
  api: chrome, t, tabId: () => currentTabId, available: voiceComposerFree,
  approve: async (tabId, mode, text) => {
    if (mode === 'act' && !await ensureActMode({ switchMode: false })) return;
    if (document.hidden || tabId !== currentTabId || !voiceComposerFree()) return;
    inputEl.value = text;
    handleInput();
    await sendMessage({ __mode: mode });
  },
});
const SpeechRecognitionImpl = window.SpeechRecognition || window.webkitSpeechRecognition;
let speechRecognition = null;
let isListening = false;
let micInterimText = ''; // the interim transcript tail we last appended to the input
let voiceInputSettingEnabled = true; // mirrors storage 'voiceInputEnabled', on by default
let micDisabledReason = null; // null | 'unsupported' | 'settings' | 'permission_denied'
let micPermissionDenied = false; // latched when Chrome denies mic; cleared by permissionchange
let micRequestInFlight = false; // prevents concurrent requestMicAndStart() calls

function setMicIdleIcon() {
  if (!micBtn) return;
  micBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3z"/><path d="M19 11a7 7 0 0 1-14 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 18v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}

function updateMicButtonState() {
  if (!micBtn) return;
  micDisabledReason = (browserSpeech ? !SpeechRecognitionImpl : !navigator.mediaDevices?.getUserMedia) ? 'unsupported'
    : !voiceInputSettingEnabled ? 'settings'
    : micPermissionDenied ? 'permission_denied'
    : null;
  micBtn.classList.toggle('mic-disabled', !!micDisabledReason);
  micBtn.title = micDisabledReason === 'unsupported' ? t('sp.mic.unsupported')
    : micDisabledReason === 'settings' ? t('sp.mic.disabled_settings')
    : micDisabledReason === 'permission_denied' ? t('sp.mic.permission_denied')
    : (isListening ? t('sp.btn.mic_stop') : t('sp.btn.mic'));
}

function stopListening() {
  dictation?.cancel();
  if (!isListening) return;
  isListening = false;
  if (micBtn) {
    micBtn.classList.remove('listening');
    setMicIdleIcon();
  }
  updateMicButtonState();
  // Detach handlers before stop(): the engine can fire a trailing
  // onresult/onend *after* stop() for buffered audio. Left attached, that
  // late onresult would repaint the input (resurrecting just-sent text), and
  // a stale onend would clobber the state of a freshly-started session.
  const recognition = speechRecognition;
  speechRecognition = null;
  micInterimText = '';
  if (recognition) {
    recognition.onresult = null;
    recognition.onerror = null;
    recognition.onend = null;
    try { recognition.stop(); } catch { /* ignore */ }
  }
}

function startListening() {
  if (!SpeechRecognitionImpl || !inputEl) return;
  const recognition = new SpeechRecognitionImpl();
  speechRecognition = recognition;
  recognition.lang = getLocale();
  recognition.continuous = true;
  recognition.interimResults = true;
  micInterimText = '';

  // Append transcripts to whatever is currently in the box, replacing only
  // the interim tail we ourselves appended. This preserves text the user
  // types by hand during dictation instead of overwriting it.
  recognition.onresult = (e) => {
    if (!isListening || speechRecognition !== recognition) return;
    // Strip our previous interim tail only if it's still the suffix — a
    // manual edit after it means the user took over, so leave it alone.
    if (micInterimText && inputEl.value.endsWith(micInterimText)) {
      inputEl.value = inputEl.value.slice(0, inputEl.value.length - micInterimText.length);
    }
    let interimTranscript = '';
    let finalTranscript = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const transcript = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalTranscript += transcript;
      else interimTranscript += transcript;
    }
    if (finalTranscript) {
      const sep = inputEl.value && !/\s$/.test(inputEl.value) ? ' ' : '';
      inputEl.value += sep + finalTranscript;
    }
    if (interimTranscript) {
      const sep = inputEl.value && !/\s$/.test(inputEl.value) ? ' ' : '';
      micInterimText = sep + interimTranscript;
      inputEl.value += micInterimText;
    } else {
      micInterimText = '';
    }
    handleInput();
  };

  recognition.onerror = (e) => {
    stopListening();
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      if (!micPermissionDenied) {
        micPermissionDenied = true;
        updateMicButtonState();
        addMessage('system', t('sp.mic.permission_denied'));
      }
    }
  };
  recognition.onend = () => {
    if (speechRecognition !== recognition) return; // superseded by a newer session
    isListening = false;
    speechRecognition = null;
    micInterimText = '';
    if (micBtn) {
      micBtn.classList.remove('listening');
      setMicIdleIcon();
    }
    updateMicButtonState();
  };

  isListening = true;
  if (micBtn) {
    micBtn.classList.add('listening');
    micBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>`;
  }
  updateMicButtonState();
  recognition.start();
}

// Chrome's side panel context never surfaces the getUserMedia permission
// dialog — it silently rejects. A real popup window does trigger it.
// On first failure we open a small popup, wait for the user to click Allow,
// then start listening once the permission is cached on the extension origin.
function openMicPermissionPopup() {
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
    const onMsg = (msg) => {
      if (msg.type === 'mic-permission-granted') settle(true);
      else if (msg.type === 'mic-permission-denied') settle(false);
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

async function requestMicAndStart() {
  if (micRequestInFlight) return;
  micRequestInFlight = true;
  try {
    let granted = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop());
      granted = true;
    } catch {
      // Side panel can't show the permission dialog — delegate to a popup window.
      granted = await openMicPermissionPopup();
    }
    if (!granted) {
      micPermissionDenied = true;
      updateMicButtonState();
      addMessage('system', t('sp.mic.permission_denied'));
      return;
    }
    // "Allow this time" only grants access to the popup window, not the side
    // panel. Verify the permission carried over before starting.
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach(t => t.stop());
    } catch {
      addMessage('system', t('sp.mic.use_allow_site'));
      return;
    }
    startListening();
  } finally {
    micRequestInFlight = false;
  }
}

if (micBtn) {
  chrome.storage.local.get(['voiceInputEnabled', 'dictationEngine']).then((stored) => {
    browserSpeech = stored?.dictationEngine === 'browser';
    voiceInputSettingEnabled = stored?.voiceInputEnabled ?? true;
    updateMicButtonState();
  }).catch(() => {});
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.dictationEngine) {
      stopListening();
      browserSpeech = changes.dictationEngine.newValue === 'browser';
      updateMicButtonState();
    }
    if (changes.voiceInputEnabled) {
      voiceInputSettingEnabled = changes.voiceInputEnabled.newValue ?? true;
      if (!voiceInputSettingEnabled) stopListening();
      updateMicButtonState();
    }
  });
  micBtn.addEventListener('click', async () => {
    if (micDisabledReason === 'unsupported') {
      addMessage('system', t('sp.mic.unsupported'));
      return;
    }
    if (micDisabledReason === 'settings') {
      addMessage('system', t('sp.mic.disabled_settings'));
      return;
    }
    if (micDisabledReason === 'permission_denied') return; // tooltip already explains; no spam
    if (!browserSpeech) return dictation.toggle();
    if (isListening) stopListening();
    else await requestMicAndStart();
  });
  // Re-enable button automatically if the user grants mic from browser settings.
  try {
    const micPermissionQuery = navigator.permissions?.query?.({ name: 'microphone' });
    if (micPermissionQuery) {
      micPermissionQuery.then((micPerm) => {
        micPerm.addEventListener('change', () => {
          micPermissionDenied = micPerm.state === 'denied';
          updateMicButtonState();
        });
      }).catch(() => { /* permissions API unavailable */ });
    }
  } catch { /* permissions API unavailable */ }
  updateMicButtonState();
}

// --- File attachments (+ button, issue #220) ---
// Images go through the OpenAI-style image_url content block (works with any
// vision-capable provider, validated in agent.js against provider.supportsVision).
// PDFs go through Anthropic's {type:'document'} block (Anthropic-only —
// agent.js returns a clear chat error for other providers via
// provider.supportsDocuments). Both are read client-side as data URLs and
// sent as-is; agent.js strips the data: prefix when building the PDF block.
const attachBtn = document.getElementById('btn-attach');
const fileAttachInput = document.getElementById('file-attach-input');
const attachmentPreviewList = document.getElementById('attachment-preview-list');
const MAX_ATTACHMENT_BYTES = 16 * 1024 * 1024; // matches PDF_PASSTHROUGH_MAX_BYTES (pdf-tools.js)
// Text files are injected VERBATIM into the prompt as a text block (no
// server-side processing like PDFs), so the 16MB binary cap would blow any
// context window — cap them far lower.
const MAX_TEXT_ATTACHMENT_BYTES = 5 * 1024 * 1024;
// Videos are upload-only and never enter model context, so the cap only needs
// to match the 25MB limit that upload_file applies to user attachments.
const MAX_VIDEO_ATTACHMENT_BYTES = 25 * 1024 * 1024;

function normalizeAttachmentTabId(tabId = renderedTabId ?? currentTabId) {
  if (tabId == null || tabId === '') return null;
  const numericTabId = Number(tabId);
  return Number.isFinite(numericTabId) ? numericTabId : null;
}

function newStagedScreenshotAttachmentId() {
  try {
    const id = globalThis.crypto?.randomUUID?.();
    if (id) return `screenshot-${id}`;
  } catch {}
  return `screenshot-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

function encodeStagedScreenshotMetadata(attachment) {
  try {
    return encodeURIComponent(JSON.stringify({
      version: 1,
      stagedAttachmentId: String(attachment?.stagedAttachmentId || ''),
      name: String(attachment?.name || '').slice(0, 240),
      mimeType: String(attachment?.mimeType || '').slice(0, 120),
      size: Number(attachment?.size) || 0,
      capturedAt: Number(attachment?.capturedAt) || 0,
      fullPage: attachment?.fullPage === true,
      redactionSnapshotReady: attachment?.redactionSnapshotReady === true,
      ...(attachment?.redactionSnapshot ? { redactionSnapshot: attachment.redactionSnapshot } : {}),
      ...(attachment?.captureBounds ? { captureBounds: attachment.captureBounds } : {}),
    }));
  } catch {
    return '';
  }
}

function decodeStagedScreenshotMetadata(value, dataUrl, storedRecord = null) {
  try {
    const metadata = JSON.parse(decodeURIComponent(String(value || '')));
    const stagedAttachmentId = String(metadata?.stagedAttachmentId || '');
    const size = Number(metadata?.size);
    const actualSize = attachmentDataUrlBytes(dataUrl);
    const modelDataUrl = String(storedRecord?.modelDataUrl || '');
    if (metadata?.version !== 1
        || !/^screenshot-[A-Za-z0-9-]{8,160}$/.test(stagedAttachmentId)
        || !(Number.isFinite(size) && size > 0 && size <= MAX_ATTACHMENT_BYTES)
        || actualSize !== size
        || !/^data:image\/(?:png|jpeg);base64,/i.test(String(dataUrl || ''))) {
      return null;
    }
    return {
      kind: 'image',
      name: String(metadata.name || 'webbrain-screenshot.png').slice(0, 240),
      dataUrl,
      mimeType: String(metadata.mimeType || '').startsWith('image/jpeg') ? 'image/jpeg' : 'image/png',
      size,
      source: 'slash_screenshot',
      stagedAttachmentId,
      capturedAt: Number(metadata.capturedAt) || Date.now(),
      fullPage: metadata.fullPage === true,
      redactionSnapshotReady: metadata.redactionSnapshotReady === true,
      ...(storedRecord ? { modelRedactionReady: storedRecord.modelRedactionReady === true } : {}),
      ...(storedRecord?.modelRedactionReady === true && /^data:image\/(?:png|jpeg);base64,/i.test(modelDataUrl)
        ? { modelDataUrl }
        : {}),
      ...(metadata.redactionSnapshot ? { redactionSnapshot: metadata.redactionSnapshot } : {}),
      ...(metadata.fullPage === true && metadata.captureBounds ? { captureBounds: metadata.captureBounds } : {}),
    };
  } catch {
    return null;
  }
}

function findStagedScreenshotResult(stagedAttachmentId, root = document) {
  const id = String(stagedAttachmentId || '');
  if (!id) return null;
  return Array.from(root.querySelectorAll?.('.screenshot-result[data-screenshot-attachment-id]') || [])
    .find(result => result.dataset.screenshotAttachmentId === id) || null;
}

function setScreenshotAttachmentStaged(tabId, attachment, staged) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null || !sameTabId(renderedTabId ?? currentTabId, numericTabId)) return;
  const result = findStagedScreenshotResult(attachment?.stagedAttachmentId, messagesEl);
  if (!result) return;
  const note = result.querySelector('.screenshot-attachment-note');
  if (!staged) {
    delete result.dataset.stagedScreenshot;
    note?.remove();
    return;
  }
  const metadata = encodeStagedScreenshotMetadata(attachment);
  if (!metadata) return;
  result.dataset.stagedScreenshot = metadata;
  if (!note) {
    const restoredNote = document.createElement('div');
    const label = t('sp.screenshot.staged_next_message');
    restoredNote.className = 'screenshot-attachment-note';
    restoredNote.setAttribute('role', 'status');
    restoredNote.setAttribute('aria-label', label);
    restoredNote.textContent = `📎 ${label} · ${attachment.name}`;
    result.querySelector('.screenshot-result-actions')?.before(restoredNote);
  }
}

async function restoreStagedScreenshotAttachments(root = messagesEl, tabId = renderedTabId ?? currentTabId) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return;
  updateAttachmentReadCount(numericTabId, 1);
  try {
    const results = Array.from(root.querySelectorAll?.('.screenshot-result') || []);
    const pendingScreenshotIdsBeforeLoad = new Set(getPendingAttachmentsForTab(
      numericTabId,
      { create: false },
    ).filter(attachment => attachment?.source === 'slash_screenshot')
      .map(attachment => attachment.stagedAttachmentId));
    const storedAttachments = await loadStagedScreenshots(chrome.storage.local, numericTabId);
    if (!sameTabId(renderedTabId ?? currentTabId, numericTabId)) return;
    const pendingStoredAttachments = storedAttachments.filter(attachment => attachment.deliveryState === 'pending');
    const storedById = new Map(pendingStoredAttachments.map(attachment => [attachment.stagedAttachmentId, attachment]));
    const restored = [];
    let changed = false;
    for (const result of results) {
      const persistedMetadata = result.dataset.stagedScreenshot;
      const note = result.querySelector('.screenshot-attachment-note');
      if (!persistedMetadata) {
        if (note) {
          note.remove();
          changed = true;
        }
        continue;
      }
      const stagedAttachmentId = String(result.dataset.screenshotAttachmentId || '');
      const stored = storedById.get(stagedAttachmentId);
      const attachment = decodeStagedScreenshotMetadata(persistedMetadata, stored?.dataUrl || '', stored);
      if (!attachment || attachment.stagedAttachmentId !== stagedAttachmentId) {
        delete result.dataset.stagedScreenshot;
        note?.remove();
        changed = true;
        continue;
      }
      restored.push({ result, attachment });
    }

    // Records without a pending result card may belong to a send whose card
    // was persisted after its staged marker was cleared. Terminal run state,
    // explicit removal, conversation clear, or tab close owns their cleanup.
    const restoredIds = new Set(restored.map(item => item.attachment.stagedAttachmentId));
    const pending = getPendingAttachmentsForTab(numericTabId).filter(attachment => (
      attachment?.source !== 'slash_screenshot'
      || restoredIds.has(attachment.stagedAttachmentId)
      // A capture may finish while storage is being read. It is not part of
      // this restore snapshot and must remain staged for the next message.
      || !pendingScreenshotIdsBeforeLoad.has(attachment.stagedAttachmentId)
    ));
    for (const { result, attachment } of restored) {
      const image = result.querySelector('.screenshot-result-image');
      if (image?.getAttribute('src') !== attachment.dataUrl) image?.setAttribute('src', attachment.dataUrl);
      if (!pending.some(candidate => candidate?.stagedAttachmentId === attachment.stagedAttachmentId)) {
        pending.push(attachment);
      }
    }
    if (pending.length) pendingAttachmentsByTab.set(numericTabId, pending);
    else pendingAttachmentsByTab.delete(numericTabId);
    if (normalizeAttachmentTabId() === numericTabId) renderAttachmentPreviews();
    if (changed) schedulePersist();
  } catch {
    if (sameTabId(renderedTabId ?? currentTabId, numericTabId)) {
      for (const result of root.querySelectorAll?.('.screenshot-result[data-staged-screenshot]') || []) {
        delete result.dataset.stagedScreenshot;
        result.querySelector('.screenshot-attachment-note')?.remove();
      }
      const pending = getPendingAttachmentsForTab(numericTabId, { create: false })
        .filter(attachment => attachment?.source !== 'slash_screenshot');
      if (pending.length) pendingAttachmentsByTab.set(numericTabId, pending);
      else pendingAttachmentsByTab.delete(numericTabId);
      renderAttachmentPreviews();
      schedulePersist();
    }
  } finally {
    updateAttachmentReadCount(numericTabId, -1);
  }
}

function getPendingAttachmentsForTab(tabId = renderedTabId ?? currentTabId, { create = true } = {}) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return [];
  let attachments = pendingAttachmentsByTab.get(numericTabId);
  if (!attachments && create) {
    attachments = [];
    pendingAttachmentsByTab.set(numericTabId, attachments);
  }
  return attachments || [];
}

function getAttachmentGeneration(tabId) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return 0;
  return attachmentGenerationByTab.get(numericTabId) || 0;
}

function bumpAttachmentGeneration(tabId) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return;
  attachmentGenerationByTab.set(numericTabId, getAttachmentGeneration(numericTabId) + 1);
}

function isAttachmentReadPendingForTab(tabId = renderedTabId ?? currentTabId) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  return numericTabId != null && (attachmentReadCountsByTab.get(numericTabId) || 0) > 0;
}

function updateAttachmentReadCount(tabId, delta) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return;
  const next = Math.max(0, (attachmentReadCountsByTab.get(numericTabId) || 0) + delta);
  if (next) attachmentReadCountsByTab.set(numericTabId, next);
  else attachmentReadCountsByTab.delete(numericTabId);
  if (normalizeAttachmentTabId() === numericTabId) syncSendButtonState();
}

function clearPendingAttachmentsForTab(tabId, { preserveStoredScreenshots = false } = {}) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return;
  const pending = getPendingAttachmentsForTab(numericTabId, { create: false });
  pending.forEach(attachment => setScreenshotAttachmentStaged(numericTabId, attachment, false));
  if (!preserveStoredScreenshots) {
    clearStagedScreenshots(chrome.storage.local, numericTabId).catch(() => {});
  }
  pendingAttachmentsByTab.delete(numericTabId);
  bumpAttachmentGeneration(numericTabId);
  if (normalizeAttachmentTabId() === numericTabId) {
    renderAttachmentPreviews();
    syncSendButtonState();
  }
}

async function restorePendingAttachmentsForTab(tabId, attachments, {
  shouldContinue = () => true,
  attachmentGeneration = null,
} = {}) {
  if (!Array.isArray(attachments) || !attachments.length) return;
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null || !shouldContinue()) return;
  const expectedGeneration = attachmentGeneration ?? getAttachmentGeneration(numericTabId);
  const screenshotsPersisted = await markStagedScreenshots(
    chrome.storage.local,
    numericTabId,
    attachments,
    { deliveryState: 'pending' },
  ).catch(() => false);
  if (getAttachmentGeneration(numericTabId) !== expectedGeneration) {
    await removeStagedScreenshots(chrome.storage.local, numericTabId, attachments).catch(() => {});
    return;
  }
  const restorable = screenshotsPersisted
    ? attachments
    : attachments.filter(attachment => attachment?.source !== 'slash_screenshot');
  const pending = getPendingAttachmentsForTab(numericTabId);
  const pendingScreenshotIds = new Set(pending
    .filter(attachment => attachment?.source === 'slash_screenshot')
    .map(attachment => attachment.stagedAttachmentId));
  pending.unshift(...restorable.filter(attachment => (
    !pending.includes(attachment)
    && (attachment?.source !== 'slash_screenshot'
      || !pendingScreenshotIds.has(attachment.stagedAttachmentId))
  )));
  restorable.forEach(attachment => setScreenshotAttachmentStaged(numericTabId, attachment, true));
  if (normalizeAttachmentTabId() === numericTabId) {
    renderAttachmentPreviews();
    syncSendButtonState();
  }
}

async function removePersistedStagedAttachments(tabId, attachments) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null || !Array.isArray(attachments)) return;
  await removeStagedScreenshots(chrome.storage.local, numericTabId, attachments).catch(() => {});
}

async function reconcilePersistedStagedScreenshots(tabId, requestId, deliveryState, {
  shouldContinue = () => true,
} = {}) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null
      || !['included', 'not-sent', 'unknown'].includes(deliveryState)
      || !shouldContinue()) return;
  const attachmentGeneration = getAttachmentGeneration(numericTabId);
  const stored = await loadStagedScreenshots(chrome.storage.local, numericTabId).catch(() => []);
  if (!shouldContinue()) return;
  const matching = stored.filter(attachment => (
    attachment.deliveryState === 'sending'
    && String(attachment.requestId || '') === String(requestId || '')
  ));
  if (!matching.length) return;
  // 'unknown' means the background could not confirm the turn was persisted, so
  // the turn most likely never landed and these pixels are the only copy left.
  // Return it to the composer like an outright rejection rather than deleting
  // the capture: leaving the record 'sending' would preserve the bytes but the
  // remount restore only re-adopts 'pending' records, so they would be
  // unreachable. The message card still carries its "delivery not confirmed"
  // marker, so the user sees both signals and decides whether to re-send.
  if (deliveryState === 'included') {
    await removePersistedStagedAttachments(numericTabId, matching);
  } else {
    await restorePendingAttachmentsForTab(numericTabId, matching, {
      shouldContinue,
      attachmentGeneration,
    });
  }
}

function consumePendingAttachmentsForTab(tabId, attachments) {
  if (!Array.isArray(attachments) || !attachments.length) return;
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return;
  const pending = getPendingAttachmentsForTab(numericTabId, { create: false });
  if (!pending.length) return;
  const consumed = new Set(attachments);
  // A staged screenshot can be re-entered as a fresh object loaded back from
  // storage, so object identity alone leaves the old chip in the composer and
  // wedges every later send on the markStagedScreenshots guard. Match the same
  // durable id the restore paths key on.
  const consumedScreenshotIds = new Set(attachments
    .filter(attachment => attachment?.source === 'slash_screenshot' && attachment.stagedAttachmentId)
    .map(attachment => attachment.stagedAttachmentId));
  const remaining = pending.filter(attachment => !consumed.has(attachment)
    && !(attachment?.source === 'slash_screenshot'
      && consumedScreenshotIds.has(attachment.stagedAttachmentId)));
  attachments.forEach(attachment => setScreenshotAttachmentStaged(numericTabId, attachment, false));
  if (remaining.length) pendingAttachmentsByTab.set(numericTabId, remaining);
  else pendingAttachmentsByTab.delete(numericTabId);
  if (normalizeAttachmentTabId() === numericTabId) {
    renderAttachmentPreviews();
    syncSendButtonState();
  }
}

async function stageScreenshotAttachment(tabId, dataUrl, {
  fullPage = false,
  pageUrl = '',
  captureBounds = null,
  redactionSnapshotReady = false,
  redactionSnapshot = null,
  modelRedactionReady = false,
  modelDataUrl = null,
} = {}) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null || !/^data:image\/(?:png|jpeg);base64,/i.test(String(dataUrl || ''))) return null;
  const size = attachmentDataUrlBytes(dataUrl);
  const name = screenshotDownloadFilename(pageUrl, fullPage);
  if (size > MAX_ATTACHMENT_BYTES) {
    if (normalizeAttachmentTabId() === numericTabId) {
      addMessage('system', systemHtml(tSystemHtml('sp.attach.too_large', { name, max: '16MB' })));
    }
    return null;
  }
  const attachment = {
    kind: 'image',
    name,
    dataUrl,
    mimeType: String(dataUrl).startsWith('data:image/jpeg') ? 'image/jpeg' : 'image/png',
    size,
    source: 'slash_screenshot',
    stagedAttachmentId: newStagedScreenshotAttachmentId(),
    capturedAt: Date.now(),
    fullPage: !!fullPage,
    redactionSnapshotReady: redactionSnapshotReady === true,
    ...(redactionSnapshot ? { redactionSnapshot } : {}),
    modelRedactionReady: modelRedactionReady === true,
    ...(modelRedactionReady === true && modelDataUrl ? { modelDataUrl } : {}),
    ...(fullPage && captureBounds ? { captureBounds } : {}),
  };
  let persisted = false;
  try {
    persisted = await saveStagedScreenshot(chrome.storage.local, numericTabId, attachment);
  } catch {}
  if (!persisted) {
    if (normalizeAttachmentTabId() === numericTabId) showComposerToast(t('sp.persistence.unavailable'));
    return null;
  }
  if (normalizeAttachmentTabId() !== numericTabId) {
    await removeStagedScreenshot(chrome.storage.local, numericTabId, attachment.stagedAttachmentId).catch(() => {});
    return null;
  }
  getPendingAttachmentsForTab(numericTabId).push(attachment);
  if (normalizeAttachmentTabId() === numericTabId) {
    renderAttachmentPreviews();
    syncSendButtonState();
  }
  return attachment;
}

function renderAttachmentPreviews() {
  if (!attachmentPreviewList) return;
  const previewTabId = normalizeAttachmentTabId();
  const pendingAttachments = getPendingAttachmentsForTab(previewTabId, { create: false });
  attachmentPreviewList.innerHTML = '';
  attachmentPreviewList.classList.toggle('hidden', pendingAttachments.length === 0);
  pendingAttachments.forEach((att, i) => {
    const chip = document.createElement('div');
    chip.className = 'attachment-chip';
    const label = document.createElement('span');
    label.className = 'attachment-chip-name';
    label.textContent = att.name;
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'attachment-chip-remove';
    removeBtn.setAttribute('aria-label', t('sp.attach.remove'));
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => {
      const attachments = getPendingAttachmentsForTab(previewTabId, { create: false });
      removeStagedScreenshot(
        chrome.storage.local,
        previewTabId,
        attachments[i]?.stagedAttachmentId,
      ).catch(() => {});
      setScreenshotAttachmentStaged(previewTabId, attachments[i], false);
      attachments.splice(i, 1);
      if (attachments.length === 0 && previewTabId != null) pendingAttachmentsByTab.delete(previewTabId);
      renderAttachmentPreviews();
      syncSendButtonState();
    });
    chip.append(label, removeBtn);
    attachmentPreviewList.appendChild(chip);
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

async function handleAttachedFiles(fileList, tabId = renderedTabId ?? currentTabId) {
  const numericTabId = normalizeAttachmentTabId(tabId);
  if (numericTabId == null) return;
  const files = Array.from(fileList || []);
  if (!files.length) return;
  const generation = getAttachmentGeneration(numericTabId);
  updateAttachmentReadCount(numericTabId, 1);
  try {
    for (const file of files) {
      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf';
      // The reported MIME type for text files is OS-registry dependent and
      // often empty — fall back to the extension.
      const isTextFile = isTextAttachment(file);
      const isVideo = !isImage && !isPdf && !isTextFile && isVideoAttachment(file);
      if (!isImage && !isPdf && !isTextFile && !isVideo) {
        if (normalizeAttachmentTabId() === numericTabId) {
          addMessage('system', systemHtml(tSystemHtml('sp.attach.unsupported_type', { name: file.name })));
        }
        continue;
      }
      const maxBytes = isTextFile ? MAX_TEXT_ATTACHMENT_BYTES : isVideo ? MAX_VIDEO_ATTACHMENT_BYTES : MAX_ATTACHMENT_BYTES;
      if (file.size > maxBytes) {
        if (normalizeAttachmentTabId() === numericTabId) {
          addMessage('system', systemHtml(tSystemHtml('sp.attach.too_large', { name: file.name, max: isTextFile ? '5MB' : isVideo ? '25MB' : '16MB' })));
        }
        continue;
      }
      try {
        if (isTextFile) {
          // Keep the decoded text for model context and the original bytes for
          // an exact upload_file replay (encoding/BOM and MIME must survive).
          const [textContent, dataUrl] = await Promise.all([
            readFileAsText(file),
            readFileAsDataUrl(file),
          ]);
          if (generation !== getAttachmentGeneration(numericTabId)) continue;
          getPendingAttachmentsForTab(numericTabId).push({
            kind: 'text',
            name: file.name,
            textContent,
            dataUrl,
            mimeType: file.type || '',
            size: file.size,
            source: 'user_upload',
          });
        } else {
          const dataUrl = await readFileAsDataUrl(file);
          if (generation !== getAttachmentGeneration(numericTabId)) continue;
          getPendingAttachmentsForTab(numericTabId).push({
            kind: isImage ? 'image' : isVideo ? 'video' : 'document',
            name: file.name,
            dataUrl,
            mimeType: isVideo ? videoMimeType(file) : (file.type || (isPdf ? 'application/pdf' : '')),
            size: file.size,
            source: 'user_upload',
          });
        }
      } catch {
        if (generation === getAttachmentGeneration(numericTabId) && normalizeAttachmentTabId() === numericTabId) {
          addMessage('system', systemHtml(tSystemHtml('sp.attach.read_failed', { name: file.name })));
        }
      }
    }
  } finally {
    updateAttachmentReadCount(numericTabId, -1);
    if (generation === getAttachmentGeneration(numericTabId) && normalizeAttachmentTabId() === numericTabId) {
      renderAttachmentPreviews();
    }
  }
}

if (attachBtn && fileAttachInput) {
  attachBtn.addEventListener('click', () => fileAttachInput.click());
  fileAttachInput.addEventListener('change', () => {
    // Bind to renderedTabId: while a run is in flight the user can switch
    // tabs (currentTabId moves ahead), but the conversation on screen — the
    // one they picked files for — is still the rendered tab's. Sends are
    // gated while processing, and renderedTabId catches up to currentTabId
    // before the next send, so chips and sent attachments stay consistent.
    handleAttachedFiles(fileAttachInput.files, renderedTabId ?? currentTabId);
    fileAttachInput.value = ''; // allow re-selecting the same file
  });
}

installFileDropHandlers(inputArea, (files) => {
  handleAttachedFiles(files, renderedTabId ?? currentTabId);
});

installClipboardImagePasteHandler(inputEl, (files) => {
  handleAttachedFiles(files, renderedTabId ?? currentTabId);
});

// --- Event Listeners ---

ensureSelectionAskActionEl();
if (selectionAskActionEl) {
  if (selectionAskActionEl.parentElement !== document.body) {
    document.body.appendChild(selectionAskActionEl);
  }
  selectionAskActionEl.addEventListener('mousedown', (event) => event.preventDefault());
  selectionAskActionEl.addEventListener('click', (event) => {
    event.stopPropagation();
    askAboutSelectedAnswer();
  });
  document.addEventListener('selectionchange', scheduleSelectionAskActionRefresh);
  document.addEventListener('pointerdown', handleSelectionAskPointerDown, true);
  document.addEventListener('pointerup', handleSelectionAskPointerUp, true);
  document.addEventListener('pointercancel', handleSelectionAskPointerUp, true);
  document.addEventListener('mouseup', handleSelectionAskPointerUp, true);
  window.addEventListener('pointerup', handleSelectionAskPointerUp, true);
  window.addEventListener('pointercancel', handleSelectionAskPointerUp, true);
  document.addEventListener('keyup', scheduleSelectionAskActionRefresh);
  chatContainerEl?.addEventListener('scroll', handleSelectionAskScroll, { passive: true });
  window.addEventListener('resize', dismissSelectionAskAction);
  document.addEventListener('wb-locale-changed', () => {
    selectionAskActionLocale = '';
    applySelectionAskActionLabel();
    scheduleSelectionAskActionRefresh();
  });
}

sendBtn.addEventListener('click', sendMessage);

document.addEventListener('keydown', handleGlobalKeydown, true);

queuedMessagesEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-queue-action][data-queue-id]');
  if (!btn) return;
  const action = btn.dataset.queueAction;
  const queueId = btn.dataset.queueId;
  if (action === 'edit') {
    editQueuedComposerMessage(currentTabId, queueId);
  } else if (action === 'steer') {
    const item = getQueuedComposerMessages(currentTabId).find(item => item.id === queueId);
    if (item) void steerComposerMessage(currentTabId, item.text, { queueId });
  } else if (action === 'delete') {
    deleteQueuedComposerMessage(currentTabId, queueId);
  } else if (action === 'run-context-menu-prompt' || action === 'delete-context-menu-prompt') {
    void handleHeldContextMenuPromptAction(action, queueId);
  }
});

inputEl.addEventListener('keydown', (e) => {
  // During an active IME composition, every keydown belongs to the input method,
  // including the Enter that commits the composition rather than sending.
  if (e.isComposing || e.keyCode === 229) return;
  if (handleSlashCommandKeydown(e)) return;
  const isPlainArrow = !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey;
  if (isPlainArrow) {
    if (e.key === 'ArrowUp' && editLastQueuedComposerMessageForCurrentTab()) {
      e.preventDefault();
      return;
    }
    if (e.key === 'ArrowUp' && navigateComposerHistory(-1)) {
      e.preventDefault();
      return;
    }
    if (e.key === 'ArrowDown' && navigateComposerHistory(1)) {
      e.preventDefault();
      return;
    }
  }
  if (e.key === 'Enter' && (!e.shiftKey || (e.altKey && isProcessing))) {
    e.preventDefault();
    // Alt+Enter always steers the running task; Alt+Shift+Enter is its mirror
    // and always queues, even when steering is the default delivery mode.
    if (e.altKey && e.shiftKey && isProcessing) {
      sendMessage({ __deliveryMode: 'queue' });
    } else {
      sendMessage(e.altKey && isProcessing ? { __deliveryMode: 'immediate' } : {});
    }
    return;
  }
});

inputEl.addEventListener('input', handleInput);
inputEl.addEventListener('scroll', syncSlashCommandHighlightScroll);
inputEl.addEventListener('focus', updateSlashCommandAutocomplete);
inputEl.addEventListener('blur', () => setTimeout(hideSlashCommandAutocomplete, 120));
document.addEventListener('wb-locale-changed', () => {
  syncSendButtonState();
  if (slashCommandMatches.length) renderSlashCommandAutocomplete();
  renderQueuedComposerMessages();
  syncSelectionScopeUi();
  refreshOpenMessageInfoRows();
  refreshRenderedStepLabels();
  void loadProviders();
});

async function startNewConversationForTab(tabId) {
  dictation?.cancel();
  if (isConversationClearInProgress(tabId) || newConversationConfirmationState) return false;
  if (!await requestNewConversationConfirmation(tabId)) return false;
  if (!sameTabId(currentTabId, tabId)) return false;
  const clearingRequestId = localRunRequestIdForTab(tabId);
  let backgroundClearSucceeded = false;
  let shouldRecoverActiveRun = false;
  setConversationClearInProgress(tabId, true);
  try {
    if (isTabProcessing(tabId)) await abortRunForConversationClear(tabId, clearingRequestId);
    const clearResult = await sendToBackground('clear_conversation', { tabId, clearContextMenuPrompt: true });
    backgroundClearSucceeded = true;
    if (failedConversationClearRecoveryTabs.has(Number(tabId))) {
      finishFailedConversationClearRecovery(tabId, { processing: false });
    }
    suppressRunUpdatesForClearedConversation(tabId, clearingRequestId);
    clearQueuedComposerMessagesForTab(tabId);
    if (clearResult?.clearedContextMenuPromptId) {
      clearQueuedForTab(tabId, { promptId: clearResult.clearedContextMenuPromptId });
    }
    await renderClearedConversationForTab(tabId);
    return true;
  } catch (error) {
    if (backgroundClearSucceeded) {
      try {
        await renderClearedConversationForTab(tabId, { allowCacheClearFailure: true });
        return true;
      } catch (localError) {
        showComposerToast(localError?.message || 'Unable to finish clearing the conversation.', { duration: 7000 });
        return false;
      }
    }
    shouldRecoverActiveRun = true;
    holdFailedConversationClearRecovery(tabId);
    showComposerToast(error?.message || 'Unable to clear the conversation.', { duration: 7000 });
    return false;
  } finally {
    setConversationClearInProgress(tabId, false);
    if (shouldRecoverActiveRun) await recoverActiveRunAfterFailedConversationClear(tabId);
    else if (backgroundClearSucceeded) await drainQueuedPromptsAfterRunSettles(tabId);
  }
}

clearBtn.addEventListener('click', async () => {
  await startNewConversationForTab(currentTabId);
});

selectionScopeNewConversationBtn?.addEventListener('click', async () => {
  await startNewConversationForTab(currentTabId);
});

selectionScopeRestoreBtn?.addEventListener('click', async () => {
  const tabId = currentTabId;
  if (!isSelectionGroundedForTab(tabId) || isTabProcessing(tabId)) return;
  const confirmed = typeof globalThis.confirm === 'function'
    ? globalThis.confirm(`${t('sp.selection_scope.restore')}\n\n${t('sp.selection_scope.restore_description')}`)
    : true;
  if (!confirmed) return;
  try {
    const state = await sendToBackground('restore_selection_scope', { tabId });
    if (state?.ok !== true) throw new Error(state?.error || 'Unable to restore the broader conversation.');
    applyConversationScopeState(tabId, state);
    showComposerToast(t('sp.selection_scope.restore'), { duration: 4000 });
  } catch (error) {
    showComposerToast(error?.message || t('sp.selection_scope.description'), { duration: 6000 });
  }
});

providerSelect.addEventListener('change', async () => {
  const providerId = providerSelect.value;
  if (providerId === MORE_PROVIDERS_OPTION_VALUE) {
    providerSelect.value = selectedProviderId;
    syncProviderPickerButton();
    await openProvidersSettingsPage();
    return;
  }
  syncProviderPickerButton();
  const requestId = ++providerSelectionRequestId;
  providerTestRequestId += 1;
  // The button already names the new provider: while it is activated and
  // checked, its status says so rather than the previous provider's result.
  setStatusDot('connecting', () => t('sp.status.connecting'));
  try {
    await setActiveChatProvider(providerId);
  } catch (e) {
    if (requestId === providerSelectionRequestId && providerSelect.value === providerId) {
      markSelectedProviderFailed(e);
    }
    return;
  }
  if (requestId !== providerSelectionRequestId || providerSelect.value !== providerId) {
    const latestProviderId = providerSelect.value;
    if (latestProviderId && latestProviderId !== providerId) {
      setActiveChatProvider(latestProviderId).catch(() => {});
    }
    return;
  }
  selectedProviderId = providerId;
  await testConnection({ providerId });
});

standaloneWebgpuBtn?.addEventListener('click', async () => {
  await refreshStandaloneWebgpuStatus();
  if (!standaloneWebgpuEnabled) return;
  standaloneWebgpuActive = !standaloneWebgpuActive;
  syncStandaloneWebgpuUi();
  if (standaloneWebgpuActive) await standaloneRagReadiness?.refresh().catch(() => {});
});

providerPickerBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  const open = providerPickerMenu?.classList.contains('hidden') !== false;
  setProviderPickerOpen(open);
});

// Open with keyboard from the closed trigger (combobox-ish).
providerPickerBtn?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (providerPickerMenu?.classList.contains('hidden')) {
      setProviderPickerOpen(true);
      if (event.key === 'ArrowUp') {
        const options = getProviderPickerOptions();
        options[options.length - 1]?.focus();
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      setProviderPickerOpen(false);
    }
  }
});

providerPickerMenu?.addEventListener('keydown', (event) => {
  if (providerPickerMenu.classList.contains('hidden')) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveProviderPickerFocus(1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    moveProviderPickerFocus(-1);
  } else if (event.key === 'Home') {
    event.preventDefault();
    getProviderPickerOptions()[0]?.focus();
  } else if (event.key === 'End') {
    event.preventDefault();
    const options = getProviderPickerOptions();
    options[options.length - 1]?.focus();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    activateFocusedProviderPickerOption();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    setProviderPickerOpen(false);
    providerPickerBtn?.focus();
  } else if (event.key === 'Tab') {
    // Let Tab move focus out; focusout closes the menu.
    setProviderPickerOpen(false);
  }
});

document.addEventListener('click', (event) => {
  if (!providerPickerMenu || providerPickerMenu.classList.contains('hidden')) return;
  const root = document.getElementById('provider-picker');
  if (root && !root.contains(event.target)) setProviderPickerOpen(false);
});

document.getElementById('provider-picker')?.addEventListener('focusout', (event) => {
  if (!providerPickerMenu || providerPickerMenu.classList.contains('hidden')) return;
  const root = document.getElementById('provider-picker');
  const next = event.relatedTarget;
  // relatedTarget is null when focus leaves the document; still close.
  if (!root) return;
  if (next && root.contains(next)) return;
  // Defer so option click (focus move then click) still registers.
  queueMicrotask(() => {
    if (!providerPickerMenu || providerPickerMenu.classList.contains('hidden')) return;
    if (root.contains(document.activeElement)) return;
    setProviderPickerOpen(false);
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && providerPickerMenu && !providerPickerMenu.classList.contains('hidden')) {
    setProviderPickerOpen(false);
    providerPickerBtn?.focus();
  }
});

async function openChatHistoryPage() {
  let url = chrome.runtime.getURL('src/ui/history.html');
  try {
    const tabInfo = await getTabInfoForHistory(currentTabId);
    if (tabInfo?.url) {
      const pageUrl = new URL(url);
      pageUrl.searchParams.set('url', tabInfo.url);
      url = pageUrl.toString();
    }
  } catch {
    // Opening the unfiltered history page is still useful.
  }
  try {
    await chrome.tabs.create({ url });
  } catch {
    window.open(url, '_blank', 'noopener');
  }
}

const historyPopover = document.getElementById('history-popover');
let historyPopoverRequest = 0;

function createHistoryRecoveryTranscript(record) {
  const root = document.createElement('div');
  for (const message of record.messages || []) {
    if (!['user', 'assistant'].includes(message.role)) continue;
    const restored = addMessage(message.role, message.text, { root, detached: true, createdAt: message.createdAt,
      attachments: message.attachments, attachmentState: 'included' });
    if (message.role === 'user') {
      delete restored.dataset.composerHistoryVerbatim;
      delete restored.dataset.composerHistoryText;
      const provenance = historyRecoveryMetadata(message);
      if (provenance.userTextSource === 'verbatim') restored.dataset.composerHistoryVerbatim = 'true';
      if (provenance.modelText) restored.dataset.composerHistoryText = provenance.modelText;
    }
  }
  return root.innerHTML;
}

async function recoverHistoryRecord(recordId, tabId, pageUrl) {
  if (tabSwitchTransitionId != null || isTabProcessing(tabId) || isConversationClearInProgress(tabId)
      || !sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId)) return;
  historyRecoveryTabs.add(tabId);
  setConversationClearInProgress(tabId, true);
  let recoveryRequested = false;
  try {
    if ((await getTabInfoForHistory(tabId)).url !== pageUrl) throw new Error(t('sp.history.changed'));
    const archived = await flushChatHistorySnapshot(tabId, { refreshTabInfo: true, allowHidden: true });
    if (!archived?.ok) throw new Error(t('sp.history.failed'));
    const source = await getChatHistoryRecord(recordId);
    if (!source) throw new Error(t('sp.history.failed'));
    const html = createHistoryRecoveryTranscript(source);
    recoveryRequested = true;
    const result = await sendToBackground('recover_chat_history', {
      tabId, recordId, html, recordUpdatedAt: source.updatedAt, handoffOwnerId: tabChatHandoffOwnerId,
      handoffGeneration: tabChatHandoffGenerations.get(Number(tabId)),
    });
    if (!result?.ok) throw new Error(result?.error || t('sp.history.failed'));
    if (!sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId)) return;
    if (historyPersistTimer) clearTimeout(historyPersistTimer);
    nextChatHistorySaveSeqForTab(tabId);
    releaseRetryAttachmentsInTree(messagesEl);
    clearRetryAttachmentsForTab(tabId);
    setApiMutationsAllowedForTab(tabId, false);
    clearPendingAttachmentsForTab(tabId);
    clearQueuedComposerMessagesForTab(tabId);
    resetComposerHistoryNavigation(tabId);
    resetChatNavigation();
    messagesEl.replaceChildren();
    currentAssistantEl = null;
    chatHistoryRecordIdsByTab.set(tabId, result.conversationId);
    chatHistoryConversationIdsByTab.set(tabId, result.conversationId);
    chatHistoryCreatedAtByTab.set(tabId, Date.now());
    applyConversationScopeState(tabId, result);
    setComposerModePinForTab(tabId, null);
    setMode('ask');
    // The background already durably committed this HTML with the model state.
    tabChatHandoffGenerations.set(Number(tabId), result.handoffGeneration);
    messagesEl.innerHTML = result.html;
    tabChats.set(Number(tabId), result.html);
    lastVisibleTabChatSnapshot = { tabId: Number(tabId), html: result.html };
    rebindRestoredMessageControls();
    await flushChatHistorySnapshot(tabId, { refreshTabInfo: true, allowHidden: true });
    historyPopover.hidePopover();
  } catch (error) {
    if (recoveryRequested) {
      // A lost response may follow a successful commit. Drop every cached old
      // identity/snapshot before the handoff reload so it cannot overwrite the
      // new transcript or enable sends against a different model conversation.
      console.warn('[WebBrain] Reconciling history recovery:', error);
      tabChats.delete(Number(tabId));
      chatHistoryRecordIdsByTab.delete(tabId);
      chatHistoryConversationIdsByTab.delete(tabId);
      chatHistoryCreatedAtByTab.delete(tabId);
      tabChatHandoffGenerations.delete(Number(tabId));
      if (lastVisibleTabChatSnapshot && sameTabId(lastVisibleTabChatSnapshot.tabId, tabId)) lastVisibleTabChatSnapshot = null;
      if (persistTimer && sameTabId(persistTimerTabId, tabId)) { clearTimeout(persistTimer); persistTimer = null; persistTimerTabId = null; }
      // Visibility restoration performs this same refresh when the panel is hidden.
      requestVisibleSidePanelStateRefresh();
    } else {
      showComposerToast(error?.message || t('sp.history.failed'), { duration: 7000 });
    }
  } finally {
    historyRecoveryTabs.delete(tabId);
    setConversationClearInProgress(tabId, false);
  }
}

historyPopover?.addEventListener('toggle', () => {
  historyBtn?.setAttribute('aria-expanded', String(historyPopover.matches(':popover-open')));
  if (!historyPopover.matches(':popover-open')) historyPopoverRequest++;
});

historyBtn?.addEventListener('click', async () => {
  if (historyPopover.matches(':popover-open')) { historyPopover.hidePopover(); return; }
  const request = ++historyPopoverRequest;
  const tabId = currentTabId;
  // History sits in the header: open below it, end-aligned with the button.
  // The rect is in zoomed pixels, while the popover's own lengths are not.
  const zoom = uiScaleZoom();
  const anchor = historyBtn.getBoundingClientRect();
  const width = 320 * zoom;
  const left = Math.max(8, Math.min(anchor.right - width, window.innerWidth - width - 8));
  const top = anchor.bottom + 8;
  historyPopover.style.left = `${left / zoom}px`;
  historyPopover.style.top = `${top / zoom}px`;
  historyPopover.style.bottom = 'auto';
  historyPopover.style.maxHeight = `${Math.max(60, Math.min(420, (window.innerHeight - top - 8) / zoom))}px`;
  historyPopover.replaceChildren();
  const status = document.createElement('p');
  status.textContent = t('sp.history.loading');
  status.setAttribute('role', 'status');
  historyPopover.append(status);
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'history-more';
  more.textContent = t('sp.providers.more');
  more.addEventListener('click', () => { historyPopover.hidePopover(); void openChatHistoryPage(); });
  historyPopover.append(more);
  historyPopover.showPopover();
  try {
    const tab = await getTabInfoForHistory(tabId);
    const records = tab.url ? await listChatHistoryRecords({ limit: 5, url: tab.url }) : [];
    if (request !== historyPopoverRequest || !sameTabId(currentTabId, tabId)) return;
    status.textContent = records.length ? t('sp.history.recent') : t('hist.no_match');
    for (const record of records) {
      const row = document.createElement('div');
      row.className = 'history-popover-record';
      const summary = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = formatSelectionPromptForDisplay(record.title || record.firstUserMessage || record.url);
      title.title = title.textContent;
      const date = document.createElement('small');
      date.textContent = new Date(record.updatedAt).toLocaleString(getLocale());
      summary.append(title, date);
      const recover = document.createElement('button');
      recover.type = 'button';
      recover.textContent = t('sp.history.recover');
      recover.disabled = isTabProcessing(tabId) || isConversationClearInProgress(tabId);
      recover.addEventListener('click', async () => {
        recover.disabled = true;
        try { await recoverHistoryRecord(record.id, tabId, tab.url); }
        finally { recover.disabled = false; }
      });
      row.append(summary, recover);
      historyPopover.insertBefore(row, more);
    }
  } catch {
    if (request === historyPopoverRequest) status.textContent = t('sp.history.failed');
  }
});

settingsBtn.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

function standaloneWindowBounds(display = window.screen) {
  const availableWidth = Math.max(1, Number(display?.availWidth) || 1280);
  const availableHeight = Math.max(1, Number(display?.availHeight) || 800);
  const availableLeft = Number(display?.availLeft) || 0;
  const availableTop = Number(display?.availTop) || 0;
  const width = Math.min(availableWidth, Math.max(360, Math.round(availableWidth * 0.9)));
  const height = Math.min(availableHeight, Math.max(560, Math.round(availableHeight * 0.9)));
  return {
    width,
    height,
    left: availableLeft + Math.round((availableWidth - width) / 2),
    top: availableTop + Math.round((availableHeight - height) / 2),
  };
}

function btwWindowBounds(display = window.screen) {
  const availableWidth = Math.max(1, Number(display?.availWidth) || 1280);
  const availableHeight = Math.max(1, Number(display?.availHeight) || 800);
  const availableLeft = Number(display?.availLeft) || 0;
  const availableTop = Number(display?.availTop) || 0;
  const width = Math.min(availableWidth, Math.max(380, Math.round(availableWidth * 0.45)));
  const height = Math.min(availableHeight, Math.max(500, Math.round(availableHeight * 0.7)));
  return {
    width,
    height,
    left: availableLeft + Math.round((availableWidth - width) / 2),
    top: availableTop + Math.round((availableHeight - height) / 2),
  };
}

const BTW_WINDOWS_KEY = 'btwWindows';

async function getBtwWindowStates() {
  try {
    const stored = await chrome.storage.session.get(BTW_WINDOWS_KEY);
    return stored[BTW_WINDOWS_KEY] || {};
  } catch {
    return {};
  }
}

async function getBtwWindowState(tabId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return null;
  const states = await getBtwWindowStates();
  return states[numericTabId] || null;
}

async function setBtwWindowState(tabId, state) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  const states = await getBtwWindowStates();
  states[numericTabId] = state;
  await chrome.storage.session.set({ [BTW_WINDOWS_KEY]: states }).catch(() => {});
}

async function clearBtwWindowState(tabId, windowId) {
  const numericTabId = Number(tabId);
  if (!Number.isFinite(numericTabId)) return;
  const states = await getBtwWindowStates();
  if (windowId != null && states[numericTabId]?.windowId !== windowId) return;
  delete states[numericTabId];
  await chrome.storage.session.set({ [BTW_WINDOWS_KEY]: states }).catch(() => {});
}

async function openBtwWindow(tabId, prompt = '') {
  if (tabId == null) return;

  const existing = await getBtwWindowState(tabId);
  if (existing?.windowId != null) {
    try {
      const win = await chrome.windows.get(existing.windowId, { populate: true });
      if (win) {
        await chrome.windows.update(existing.windowId, { focused: true });
        if (prompt) {
          const queued = Array.isArray(existing.pendingPrompts)
            ? existing.pendingPrompts.filter((p) => typeof p === 'string' && p)
            : (typeof existing.pendingPrompt === 'string' && existing.pendingPrompt ? [existing.pendingPrompt] : []);
          queued.push(prompt);
          await setBtwWindowState(tabId, { ...existing, pendingPrompt: prompt, pendingPrompts: queued });
          const target = win.tabs?.[0];
          if (target?.id != null) {
            await chrome.tabs.sendMessage(target.id, { action: 'btw_prompt', prompt }).catch(() => {});
          }
        }
        return;
      }
    } catch {
      await clearBtwWindowState(tabId, existing.windowId);
    }
  }

  const promptParam = prompt ? `&prompt=${encodeURIComponent(prompt)}` : '';
  const url = chrome.runtime.getURL(`src/ui/sidepanel.html?mode=ask&standalone=true&btw=1&forkFromTabId=${tabId}${promptParam}`);
  const win = await chrome.windows.create({
    url,
    type: 'popup',
    ...btwWindowBounds(),
  });

  await setBtwWindowState(tabId, { windowId: win.id, tabId });
}

async function sendBtwPrompt(prompt) {
  if (!prompt || !inputEl) return;
  inputEl.value = prompt;
  inputEl.dispatchEvent(new Event('input', { bubbles: true }));
  await sendMessage();
}

async function consumePendingBtwPrompt(directPrompt = '') {
  if (!isBtwWindow || btwSourceTabId == null) return;
  await btwReady;
  const state = await getBtwWindowState(btwSourceTabId);
  let prompts = Array.isArray(state?.pendingPrompts)
    ? state.pendingPrompts.filter((p) => typeof p === 'string' && p)
    : (typeof state?.pendingPrompt === 'string' && state.pendingPrompt ? [state.pendingPrompt] : []);
  const direct = String(directPrompt || '');
  if (direct && prompts[prompts.length - 1] !== direct) prompts.push(direct);
  if (!prompts.length) return;
  await setBtwWindowState(btwSourceTabId, { ...state, pendingPrompt: '', pendingPrompts: [] });
  for (const p of prompts) {
    await sendBtwPrompt(p);
  }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (!isBtwWindow || msg?.action !== 'btw_prompt') return;
  void consumePendingBtwPrompt(msg?.prompt).catch(() => {});
});

if (expandBtn) {
  if (isStandaloneWindow) {
    expandBtn.style.display = 'none';
  } else {
    expandBtn.addEventListener('click', () => {
      const standaloneUrl = chrome.runtime.getURL('src/ui/sidepanel.html?mode=ask&standalone=true');
      chrome.windows.create({
        url: standaloneUrl,
        type: 'popup',
        ...standaloneWindowBounds(),
      });
    });
  }
}

// --- Language picker (compact trigger + accessible custom listbox) ---
if (languageSelect) {
  initializeLanguagePicker();
  languageSelect.addEventListener('change', async () => {
    await setLocale(languageSelect.value);
    applyDOMTranslations(document);
    syncLanguagePicker();
    syncProviderPickerButton();
    updateInputPlaceholder();
    syncSelectionScopeUi();
    renderComposerModePicker();
    scheduleChatNavigationUpdate();
  });
  document.addEventListener('wb-locale-changed', () => {
    languageSelect.value = getLocale();
    syncLanguagePicker();
    syncProviderPickerButton();
    updateInputPlaceholder();
    syncSelectionScopeUi();
    renderComposerModePicker();
    scheduleChatNavigationUpdate();
  });
}

languagePickerBtn?.addEventListener('click', (event) => {
  event.stopPropagation();
  const open = languagePickerMenu?.classList.contains('hidden') !== false;
  setLanguagePickerOpen(open);
});

languagePickerBtn?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (languagePickerMenu?.classList.contains('hidden')) {
      setLanguagePickerOpen(true);
      if (event.key === 'ArrowUp') {
        queueMicrotask(() => {
          const options = getLanguagePickerOptions();
          options[options.length - 1]?.focus();
        });
      }
    }
  }
});

languagePickerMenu?.addEventListener('keydown', (event) => {
  if (languagePickerMenu.classList.contains('hidden')) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    moveLanguagePickerFocus(1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    moveLanguagePickerFocus(-1);
  } else if (event.key === 'Home') {
    event.preventDefault();
    getLanguagePickerOptions()[0]?.focus();
  } else if (event.key === 'End') {
    event.preventDefault();
    const options = getLanguagePickerOptions();
    options[options.length - 1]?.focus();
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    activateFocusedLanguagePickerOption();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    setLanguagePickerOpen(false);
    languagePickerBtn?.focus();
  } else if (event.key === 'Tab') {
    setLanguagePickerOpen(false);
  } else if (!event.ctrlKey && !event.metaKey && !event.altKey && focusLanguagePickerByPrefix(event.key)) {
    event.preventDefault();
  }
});

document.addEventListener('click', (event) => {
  if (!languagePickerMenu || languagePickerMenu.classList.contains('hidden')) return;
  const root = document.getElementById('language-picker');
  if (root && !root.contains(event.target)) setLanguagePickerOpen(false);
});

document.getElementById('language-picker')?.addEventListener('focusout', (event) => {
  if (!languagePickerMenu || languagePickerMenu.classList.contains('hidden')) return;
  const root = document.getElementById('language-picker');
  const next = event.relatedTarget;
  if (!root || (next && root.contains(next))) return;
  queueMicrotask(() => {
    if (!languagePickerMenu || languagePickerMenu.classList.contains('hidden')) return;
    if (root.contains(document.activeElement)) return;
    setLanguagePickerOpen(false);
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && languagePickerMenu && !languagePickerMenu.classList.contains('hidden')) {
    setLanguagePickerOpen(false);
    languagePickerBtn?.focus();
  }
});

// --- Start ---
document.addEventListener('wb-locale-changed', () => standaloneRagReadiness?.render());
globalThis.addEventListener('pagehide', () => standaloneRagReadiness?.close(), { once: true });
startInputPlaceholderRotation();
if (!isStandaloneWindow) {
  installPageActions({
    tab: () => currentTabId,
    busy: () => isProcessing || isConversationClearInProgress(currentTabId),
    hasDraft: () => !!inputEl.value.trim() || isAttachmentReadPendingForTab(currentTabId)
      || getPendingAttachmentsForTab(currentTabId, { create: false }).length > 0,
    scoped: () => isSelectionGroundedForTab(),
    toast: showComposerToast,
    readInfo: tabId => sendToBackground('get_page_info', { tabId }),
    run: runRecommendedAction,
    compare: (tabId, label, prompt) => {
      inputEl.value = label;
      autoResizeInput();
      return sendMessage({
        __mode: 'ask', __agentTabId: tabId, __agentDisplayText: label, __agentPrompt: prompt,
        sourceGrounding: SELECTION_ONLY_SOURCE_GROUNDING, selectionAction: 'custom',
      });
    },
    stage: async (file, tabId) => {
      const count = getPendingAttachmentsForTab(tabId).length;
      await handleAttachedFiles([file], tabId);
      if (tabId !== currentTabId || getPendingAttachmentsForTab(tabId).length <= count) return;
      if (!inputEl.value.trim()) {
        inputEl.value = '/ask ' + t('sp.page.explainDraft');
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      inputEl.focus();
    },
  });
  responseShareController = installResponseShare({
    tab: () => currentTabId,
    toast: showComposerToast,
    uiScaleZoom,
    model: (assistantEl) => String(assistantEl?.dataset?.model || '').trim(),
    mode: (assistantEl) => {
      const runMode = String(assistantEl?.dataset?.runMode || '').trim().toLowerCase();
      return ['ask', 'act', 'dev'].includes(runMode) ? runMode : '';
    },
    dismissSelection: dismissSelectionAskAction,
    selectedTextForAssistant: (assistantEl) => {
      const sel = selectedAssistantAnswer();
      return sel && sel.assistantEl === assistantEl ? sel.text : '';
    },
    getMessageText: (assistantEl) => {
      const textEl = assistantEl?.querySelector('.message-text');
      if (!textEl) return '';
      if (textEl.querySelector('.flashcard-deck')) return historyTextFromElement(textEl).trim();
      return textEl.innerText || textEl.textContent || '';
    },
    getTab: (tabId) => chrome.tabs.get(tabId),
    deviceId: async () => {
      if (webbrainCloudDeviceGuid) return webbrainCloudDeviceGuid;
      const result = await sendToBackground('get_providers').catch(() => null);
      return result?.providers?.webbrain_cloud?.deviceGuid || '';
    },
    readTrace: async (tabId, runId) => {
      if (!runId) return null;
      try {
        if (tabId != null) {
          await sendToBackground('export_traces', { tabId, full: true }).catch(() => null);
        }
        const store = await import('../trace/recorder.js');
        const run = await store.getRun(runId);
        if (!run?.runId) return null;
        const events = await store.getRunEvents(run.runId);
        return { run, events };
      } catch {
        return null;
      }
    },
    captureScreenshot: async (tabId) => {
      if (tabId == null) return null;
      try {
        const res = await sendToBackground('capture_viewport_screenshot', { tabId });
        if (!res?.ok) return null;
        return res.modelDataUrl || res.dataUrl || null;
      } catch {
        return null;
      }
    },
  });
}
init();


// The notice is a sibling of .message-text so streaming and final Markdown
// renders cannot remove it. Only a live runtime offer can add controls.
function renderGuardSupervisionNotice(assistantEl, { choiceId } = {}, { tabId, requestId, restored } = {}) {
  const content = assistantEl?.querySelector('.message-content');
  if (!content) return;
  let notice = content.querySelector('.guard-supervision-notice');
  if (!notice) {
    notice = document.createElement('div');
    notice.className = 'guard-supervision-notice';
    notice.setAttribute('role', 'note');
    const text = document.createElement('p');
    text.setAttribute('aria-live', 'polite');
    text.textContent = t(choiceId ? 'sp.guard_supervision.notice' : 'sp.guard_supervision.future');
    const link = document.createElement('a');
    link.href = chrome.runtime.getURL('src/ui/settings.html#action-guards');
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = t('sp.guard_supervision.settings');
    link.title = t('st.tab.advanced') + ' › ' + t('st.display.action_guards.label');
    notice.append(text, link);
    content.appendChild(notice);
    schedulePersist();
    scrollToBottom();
  }
  if (!choiceId || typeof choiceId !== 'string' || !Number.isInteger(tabId) || tabId <= 0
      || !requestId || requestId !== assistantEl.dataset.runRequestId
      || notice.dataset.guardResolution || notice.querySelector('.guard-supervision-actions')
      || (notice.dataset.guardChoiceId && notice.dataset.guardChoiceId !== choiceId)) return;
  notice.dataset.guardChoiceId = choiceId;
  notice.dataset.tabId = String(tabId);
  if (restored) return;
  expireGuardSupervisionChoices(tabId, assistantEl, choiceId);
  const actions = document.createElement('div');
  actions.className = 'guard-supervision-actions';
  for (const decision of ['disable', 'keep']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.decision = decision;
    button.textContent = t(decision === 'disable' ? 'sp.guard_supervision.continue' : 'sp.guard_supervision.keep');
    button.addEventListener('click', async event => {
      if (!event.isTrusted || button.disabled || !button.isConnected || notice.dataset.guardResolution) return;
      if (currentAssistantEl !== assistantEl || assistantEl.dataset.runRequestId !== requestId
          || !sameTabId(currentTabId, tabId) || !sameTabId(renderedTabId, tabId)
          || localRunRequestIdForTab(tabId) !== requestId || isTabAbortRequested(tabId)
          || clearedConversationRunRequestIds.has(requestId) || cancelledRunRecoveryRequestIds.has(requestId)) {
        resolveGuardSupervisionChoice(notice, choiceId, 'expired');
        return;
      }
      for (const option of actions.children) option.disabled = true;
      let response;
      try {
        response = await sendToBackground('guard_supervision_response', { tabId, requestId, choiceId, decision });
      } catch {
        // The run may still be awaiting a choice. Reconcile with the
        // background without sending or assuming either decision again.
        if (notice.isConnected && !notice.dataset.guardResolution && sameTabId(currentTabId, tabId)) {
          await restoreActiveRunState(tabId).catch(() => {});
          if (actions.isConnected && !notice.dataset.guardResolution) {
            for (const option of actions.children) option.disabled = false;
          }
        }
        return;
      }
      if (!notice.isConnected) return;
      const accepted = response?.accepted === true && (decision === 'keep' || response.disabled === true);
      resolveGuardSupervisionChoice(notice, choiceId, accepted ? decision : 'expired');
    });
    actions.appendChild(button);
  }
  notice.querySelector('a').before(actions);
  schedulePersist();
  scrollToBottom();
}

function resolveGuardSupervisionChoice(notice, choiceId, decision) {
  if (!choiceId || notice?.dataset.guardChoiceId !== choiceId
      || !['disable', 'keep', 'expired'].includes(decision)
      || (notice.dataset.guardResolution && notice.dataset.guardResolution !== 'expired')) return;
  notice.dataset.guardResolution = decision;
  notice.querySelector('.guard-supervision-actions')?.remove();
  notice.querySelector('p').textContent = decision === 'disable' ? t('sp.guard_supervision.off')
    : decision === 'keep' ? '✓ ' + t('sp.guard_supervision.keep') : t('sp.guard_supervision.expired');
  schedulePersist();
}

function expireGuardSupervisionChoices(tabId, activeAssistant = null, activeChoiceId = '') {
  for (const notice of messagesEl.querySelectorAll('.guard-supervision-notice[data-guard-choice-id]:not([data-guard-resolution])')) {
    if (!sameTabId(notice.dataset.tabId, tabId)) continue;
    if (activeAssistant?.contains(notice) && notice.dataset.guardChoiceId === activeChoiceId) continue;
    resolveGuardSupervisionChoice(notice, notice.dataset.guardChoiceId, 'expired');
  }
}
