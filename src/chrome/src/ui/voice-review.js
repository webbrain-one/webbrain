import { validVoiceCommand } from '../voice-commands.js';

export function installVoiceReview({ api, t, tabId, available, canAct, approve }) {
  let pending;
  const dismiss = () => pending?.cancel();
  document.addEventListener('visibilitychange', dismiss);
  window.addEventListener('pagehide', dismiss);
  api.tabs.onActivated.addListener(dismiss);
  api.tabs.onUpdated.addListener((id, info) => { if (id === pending?.tabId && info.status === 'loading') dismiss(); });
  api.tabs.onRemoved?.addListener(id => { if (id === pending?.tabId) dismiss(); });
  api.storage.onChanged.addListener(changes => {
    const url = providers => providers?.webbrain_companion?.baseUrl;
    if (changes.voicePairingKey || changes.voiceInputEnabled
        || url(changes.providers?.oldValue) !== url(changes.providers?.newValue)) dismiss();
  });

  api.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type !== 'voice_review' || !sender?.id || sender.tab || pending
        || !Number.isInteger(message.tabId) || message.tabId < 0 || !['ask', 'act'].includes(message.mode)) return;
    const wait = message.waitForReview === true;
    if (wait && typeof sendResponse !== 'function') return;
    let cancelled = false;
    const eligible = () => {
      try {
        return !cancelled && sender.id === api.runtime.id && message.tabId === tabId()
          && !document.hidden && Boolean(available());
      } catch { return false; }
    };
    if (!eligible() || !validVoiceCommand({ type: message.mode, text: message.text })) return;
    const activeTab = async () => {
      try {
        const [active] = await api.tabs.query({ active: true, lastFocusedWindow: true });
        return active?.id === message.tabId && !active.incognito && !active.hidden;
      } catch { return false; }
    };
    const review = document.createElement('dialog');
    const cancelReview = () => {
      cancelled = true;
      if (review.open) review.close();
    };
    const request = { tabId: message.tabId, cancel: cancelReview };
    review.className = 'dictation-consent voice-review';
    const title = document.createElement('strong');
    title.textContent = 'Companion · ' + t('sp.mode.' + message.mode);
    const draft = document.createElement('textarea');
    draft.value = message.text;
    draft.rows = 5;
    draft.setAttribute('aria-label', title.textContent);
    const cancel = document.createElement('button');
    cancel.textContent = t('sp.plan.cancel');
    cancel.onclick = cancelReview;
    const send = document.createElement('button');
    send.textContent = t('sp.btn.send') + ' · ' + t('sp.mode.' + message.mode);
    let revision = 0, submission;
    draft.oninput = () => {
      revision++;
      send.disabled = !validVoiceCommand({ type: message.mode, text: draft.value });
    };
    send.onclick = async () => {
      if (pending !== request || !review.open || send.disabled || submission) return;
      send.disabled = true;
      const submittedRevision = revision;
      const text = draft.value.trim();
      let allowed = false;
      try {
        allowed = (message.mode !== 'act' || await canAct()) && await activeTab();
      } catch { /* A failed provider check blocks Act. */ }
      // An edit during the provider or tab check needs a fresh click on Send.
      if (pending !== request || !review.open || submittedRevision !== revision) return;
      if (!allowed || !eligible() || !validVoiceCommand({ type: message.mode, text })) return cancelReview();
      clearTimeout(timeout);
      submission = Promise.resolve().then(() => eligible() && approve(message.tabId, message.mode, text))
        .catch(() => false);
      review.close();
      return submission;
    };
    review.append(title, draft, cancel, send);
    document.body.append(review);
    review.onclose = async () => {
      review.onclose = null;
      clearTimeout(timeout);
      review.remove();
      // Keep the slot until both native dialog teardown and the submitted run
      // settle. The queue can deliver its next request as soon as we reply.
      let reviewed = false;
      if (wait && submission) {
        reviewed = await submission === true && eligible() && await activeTab() && eligible();
      }
      pending = null;
      if (wait) {
        try { sendResponse({ reviewed }); } catch { /* The sender disconnected. */ }
      }
    };
    try { review.showModal(); } catch { review.remove(); return; }
    if (!review.open) { review.remove(); return; }
    pending = request;
    const timeout = setTimeout(cancelReview, 60000);
    if (wait) return true;
  });
}
