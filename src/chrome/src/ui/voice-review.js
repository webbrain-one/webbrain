import { validVoiceCommand } from '../voice-commands.js';

export function installVoiceReview({ api, t, tabId, available, approve }) {
  let dialog;
  const dismiss = () => dialog?.close();
  document.addEventListener('visibilitychange', dismiss);
  api.tabs.onActivated.addListener(dismiss);
  api.tabs.onUpdated.addListener((id, info) => { if (id === tabId() && info.status === 'loading') dismiss(); });
  api.storage.onChanged.addListener(changes => {
    if (changes.voicePairingKey || changes.voiceInputEnabled) dismiss();
  });

  api.runtime.onMessage.addListener((message, sender) => {
    if (message?.type !== 'voice_review' || sender.id !== api.runtime.id || sender.tab
        || dialog || !['ask', 'act'].includes(message.mode)) return;
    const eligible = () => message.tabId === tabId() && !document.hidden && available();
    if (!eligible() || !validVoiceCommand({ type: message.mode, text: message.text })) return;
    const review = dialog = document.createElement('dialog');
    review.className = 'dictation-consent voice-review';
    const title = document.createElement('strong');
    title.textContent = 'Companion · ' + t('sp.mode.' + message.mode);
    const draft = document.createElement('textarea');
    draft.value = message.text;
    draft.rows = 5;
    draft.setAttribute('aria-label', title.textContent);
    const cancel = document.createElement('button');
    cancel.textContent = t('sp.plan.cancel');
    cancel.onclick = dismiss;
    const send = document.createElement('button');
    send.textContent = t('sp.btn.send') + ' · ' + t('sp.mode.' + message.mode);
    let revision = 0;
    draft.oninput = () => {
      revision++;
      send.disabled = !validVoiceCommand({ type: message.mode, text: draft.value });
    };
    send.onclick = async () => {
      send.disabled = true;
      const submittedRevision = revision;
      const text = draft.value.trim();
      const [active] = await api.tabs.query({ active: true, lastFocusedWindow: true }).catch(() => []);
      // An edit during the tab check needs a fresh click on Send.
      if (dialog !== review || !review.open || submittedRevision !== revision) return;
      review.close();
      if (active?.id !== message.tabId || active.incognito || !eligible()
          || !validVoiceCommand({ type: message.mode, text })) return;
      await approve(message.tabId, message.mode, text);
    };
    review.append(title, draft, cancel, send);
    document.body.append(review);
    const timeout = setTimeout(dismiss, 60000);
    review.onclose = () => {
      clearTimeout(timeout);
      review.remove();
      dialog = null;
    };
    review.showModal();
  });
}
