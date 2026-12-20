import { liveDictation } from './dictation-live.js';
import { capture, localSpeech, MAX_SECONDS, speechDestination, transcribe } from './dictation-audio.js';

const audioTypes = ['personallyIdentifyingInfo', 'personalCommunications'];

async function allow(target, api, signal, t) {
  const storage = api.storage.local;
  const permissions = await api.permissions?.getAll?.();
  const needsGrant = permissions?.data_collection && !audioTypes.every(
    type => permissions.data_collection.includes(type),
  );
  const saved = await storage.get('dictationPermission');
  signal.throwIfAborted();
  if (!needsGrant && saved.dictationPermission === target.url) return true;

  const dialog = document.createElement('dialog');
  dialog.className = 'dictation-consent';
  const message = document.createElement('p');
  message.textContent = t('dictation.consent', { target: target.label });
  dialog.append(message);
  for (const [name, label] of [
    ['cancel', t('sp.plan.cancel')], ['once', t('sp.perm.allow_once')],
    ['remember', t('dictation.remember')],
  ]) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = async () => {
      // Firefox must receive this request directly from the click.
      if (needsGrant && name !== 'cancel') {
        const granted = await api.permissions.request({ data_collection: audioTypes }).catch(() => false);
        if (!granted || signal.aborted) return dialog.close('cancel');
      }
      dialog.close(name);
    };
    dialog.append(button);
  }
  document.body.append(dialog);
  const closed = new Promise(resolve => { dialog.onclose = resolve; });
  const abort = () => dialog.close('cancel');
  signal.addEventListener('abort', abort, { once: true });
  dialog.showModal();
  await closed;
  signal.removeEventListener('abort', abort);
  dialog.remove();
  signal.throwIfAborted();
  if (dialog.returnValue === 'remember') {
    await storage.set({ dictationPermission: target.url });
    return true;
  }
  return dialog.returnValue === 'once';
}

// Keep the draft and the recording independent. Only a final result can be
// inserted. The user still presses Send, even when the transcript is a command.
export function installDictation({ api, mic, input, tabId, onInput, t, report, device, askPermission }) {
  const status = document.createElement('output');
  status.className = 'dictation-status';
  status.hidden = true;
  document.getElementById('input-wrapper').before(status);
  const idleIcon = mic.innerHTML;
  let active;

  function cancel() {
    const session = active;
    if (!session) return;
    active = null;
    session.controller.abort();
    clearTimeout(session.timeout);
    releaseMicrophone(session);
    status.hidden = true;
    status.textContent = '';
    mic.classList.remove('listening');
    mic.innerHTML = idleIcon;
    mic.title = t('sp.btn.mic');
    mic.setAttribute('aria-pressed', 'false');
  }

  function releaseMicrophone(session) {
    session.source?.close();
    session.source = null;
    session.stream?.getTracks().forEach(track => track.stop());
    session.stream = null;
  }

  function fail(session, error) {
    if (session !== active) return;
    cancel();
    const code = /^HTTP [0-9]{3}$/.test(error?.message) ? error.message : t('st.tab.speech');
    report(error?.name === 'NotAllowedError' ? t('sp.mic.permission_denied')
      : t('sp.record.transcribe_failed', { error: code }));
  }

  async function finish(session) {
    if (session !== active || session.state !== 'recording') return;
    session.state = 'processing';
    clearTimeout(session.timeout);
    status.textContent = t('st.providers.loading');
    mic.title = t('sp.plan.cancel');
    session.timeout = setTimeout(() => fail(session), session.target.local ? 150000 : 45000);
    try {
      await session.source.flush();
      releaseMicrophone(session);
      session.signal.throwIfAborted();
      const { target, chunks, signal } = session;
      if (session.samples < target.rate / 10) throw new Error('short');
      const liveText = await session.live?.finish();
      signal.throwIfAborted();
      const text = liveText ?? await transcribe(target, chunks, signal);
      if (active !== session) return;
      cancel();
      if (session.tab !== tabId() || document.hidden) return;
      input.value += (input.value && !/\s$/.test(input.value) ? ' ' : '') + text;
      onInput();
      input.focus();
    } catch (error) { fail(session, error); }
  }

  async function start(session) {
    const { signal } = session;
    const stored = await api.storage.local.get(['transcriptionModel', 'voiceInputEnabled', 'dictationEngine']);
    signal.throwIfAborted();
    if (stored.voiceInputEnabled === false || stored.dictationEngine === 'browser') return cancel();
    let target;
    if (stored.dictationEngine === 'companion') {
      const { providers } = await api.storage.local.get('providers');
      try {
        target = await localSpeech(providers?.webbrain_companion?.baseUrl, signal);
      } catch {
        if (signal.aborted) return;
        cancel();
        report(t('dictation.install'));
        return;
      }
    } else {
      target = speechDestination(stored.transcriptionModel);
    }
    session.target = target;
    const allowed = target.local || await allow(target, api, signal, t);
    if (signal.aborted) return;
    if (!allowed) return cancel();
    signal.throwIfAborted();
    if (target.cloud) target.device = await device();
    signal.throwIfAborted();
    const open = () => navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } });
    let stream;
    try { stream = await open(); }
    catch (error) {
      if (signal.aborted || !askPermission || error.name !== 'NotAllowedError'
          || !await askPermission()) throw error;
      signal.throwIfAborted();
      stream = await open();
    }
    if (signal.aborted) return stream.getTracks().forEach(track => track.stop());
    session.stream = stream;
    session.timeout = setTimeout(() => fail(session), 10000);
    session.source = capture(stream, target.rate, chunk => {
      if (session !== active) return;
      const part = chunk.subarray(0, target.rate * MAX_SECONDS - session.samples);
      if (part.length) {
        session.samples += part.length;
        session.chunks.push(part);
        session.live?.send(part);
      }
      if (session.samples >= target.rate * MAX_SECONDS) void finish(session);
    }, () => fail(session));
    await session.source.ready;
    signal.throwIfAborted();
    session.state = 'recording';
    if (target.cloud) {
      let interim = '';
      session.live = liveDictation(target, signal, {
        limit: () => void finish(session),
        failed: error => fail(session, error),
        preview: delta => {
          if (session !== active) return;
          interim = (interim + delta).slice(-4096);
          status.textContent = '● ' + interim;
          status.scrollTop = status.scrollHeight;
        },
      });
      for (const chunk of session.chunks) session.live.send(chunk);
    }
    clearTimeout(session.timeout);
    session.timeout = setTimeout(() => void finish(session), MAX_SECONDS * 1000);
    status.hidden = false;
    status.textContent = '● ' + target.label + ' · Esc';
    mic.classList.add('listening');
    mic.title = t('sp.btn.mic_stop');
    mic.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18"><rect fill="currentColor" x="3" y="3" width="14" height="14" rx="2"/></svg>';
    mic.setAttribute('aria-pressed', 'true');
  }

  document.addEventListener('keydown', event => {
    if (active && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      cancel();
    }
  }, true);
  window.addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  api.permissions?.onRemoved?.addListener(removed => {
    if (removed.data_collection?.some(type => audioTypes.includes(type))) cancel();
  });
  api.storage.onChanged.addListener(changes => {
    if (changes.voiceInputEnabled || changes.transcriptionModel || changes.dictationEngine
        || (changes.dictationPermission && !changes.dictationPermission.newValue)) cancel();
  });
  return {
    cancel,
    toggle() {
      if (active?.state === 'recording') return void finish(active);
      if (active) return cancel();
      const controller = new AbortController();
      const session = active = {
        controller, signal: controller.signal, tab: tabId(), samples: 0, chunks: [], state: 'starting',
      };
      start(session).catch(error => fail(session, error));
    },
  };
}
