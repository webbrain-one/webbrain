import { createLiveConnection } from './dictation-live.js';
import { createOfflinePreview } from './dictation-preview.js';
import {
  capture, dictationEngineFor, localSpeech, MAX_SECONDS, speechDestination,
  tinyError, tinyProgress, tinySpeech, transcribe, watchTranscription,
} from './dictation-audio.js';

const audioTypes = ['personallyIdentifyingInfo', 'personalCommunications'];

async function needsAudioGrant(api) {
  const permissions = await api.permissions?.getAll?.();
  return permissions?.data_collection && !audioTypes.every(
    type => permissions.data_collection.includes(type),
  );
}

async function allow(target, api, signal, t, review) {
  const storage = api.storage.local;
  const needsGrant = await needsAudioGrant(api);
  const saved = await storage.get('dictationPermission');
  signal.throwIfAborted();
  if (!review && !needsGrant && saved.dictationPermission === target.url) return true;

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
  const connection = createLiveConnection();
  let active;
  let intentTimer, intentVersion = 0;

  function clearIntent() {
    ++intentVersion;
    clearTimeout(intentTimer);
  }

  async function prepare(version, tab) {
    const eligible = () => version === intentVersion && !active && tabId() === tab
      && !document.hidden && !mic.disabled && !mic.classList.contains('mic-disabled');
    if (!eligible()) return;
    const stored = await api.storage.local.get(['transcriptionModel', 'voiceInputEnabled',
      'dictationEngine', 'dictationPermission', 'strictSecretMode']);
    const target = speechDestination(null);
    if (!eligible() || stored.voiceInputEnabled === false || stored.strictSecretMode
        || stored.transcriptionModel || dictationEngineFor(stored) !== 'auto'
        || stored.dictationPermission !== target.url || await needsAudioGrant(api)) return;
    if (!eligible()) return;
    target.device = await device();
    if (eligible()) connection.prepare(target);
  }

  // Ignore incidental pointer crossings. No microphone permission prompt
  // or recording until the existing click handler calls toggle().
  function intent(event) {
    if (!event.isTrusted || active || document.hidden || event.pointerType === 'touch'
        || (event.type === 'focus' && !mic.matches(':focus-visible'))) return;
    clearIntent();
    const version = intentVersion, tab = tabId();
    intentTimer = setTimeout(() => { void prepare(version, tab).catch(() => {}); }, 150);
  }
  mic.addEventListener('pointerenter', intent);
  mic.addEventListener('focus', intent);
  mic.addEventListener('pointerleave', clearIntent);
  mic.addEventListener('blur', clearIntent);

  function discardIdle() {
    clearIntent();
    connection.discard();
  }

  function cancel() {
    discardIdle();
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
    session.warmup?.abort();
    session.source?.close();
    session.source = null;
    session.stream?.getTracks().forEach(track => track.stop());
    session.stream = null;
  }

  function fail(session, error) {
    if (session !== active) return;
    cancel();
    if (session.target?.tiny && session.state === 'processing') return report(tinyError(error, t));
    const code = /^HTTP [0-9]{3}$/.test(error?.message) ? error.message : t('st.tab.speech');
    report(error?.name === 'NotAllowedError' ? t('sp.mic.permission_denied')
      : t('sp.record.transcribe_failed', { error: code }));
  }

  async function finish(session) {
    if (session !== active || session.state !== 'recording') return;
    session.state = 'processing';
    session.preview?.stop();
    status.textContent = t('st.providers.loading');
    mic.title = t('sp.plan.cancel');
    watchTranscription(session, fail);
    try {
      await session.source.flush();
      releaseMicrophone(session);
      session.signal.throwIfAborted();
      const { target, chunks, signal } = session;
      if (session.samples < target.rate / 10) throw new Error('short');
      const liveText = session.preview
        ? await session.preview.finish(chunks)
        : await session.live?.finish();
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
    const stored = await api.storage.local.get([
      'transcriptionModel', 'voiceInputEnabled', 'dictationEngine', 'tinyasrDictationLanguage',
    ]);
    signal.throwIfAborted();
    const engine = dictationEngineFor(stored);
    if (stored.voiceInputEnabled === false || engine === 'browser') return cancel();
    // A queued remote-consent review must never start a local recording.
    if (session.review && engine !== 'auto') return cancel();
    let target;
    if (engine === 'tinyasr') {
      target = tinySpeech(stored.tinyasrDictationLanguage, progress => {
        if (session !== active) return;
        watchTranscription(session, fail);
        status.textContent = tinyProgress(progress, t) + ' · Esc';
      });
    } else if (engine === 'companion') {
      const { providers, companionDictationLanguage } = await api.storage.local.get(['providers', 'companionDictationLanguage']);
      try {
        target = await localSpeech(providers?.webbrain_companion?.baseUrl, signal, companionDictationLanguage);
      } catch (error) {
        if (signal.aborted) return;
        cancel();
        report(t(error?.message === 'companion-busy' ? 'dictation.busy' : 'dictation.install'));
        return;
      }
    } else {
      target = speechDestination(stored.transcriptionModel);
    }
    session.target = target;
    const allowed = target.local || await allow(target, api, signal, t, session.review);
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
    if (target.local && target.prepare) {
      // Start the worker alongside capture. A failed warmup needs no fallback.
      session.warmup = new AbortController();
      void target.prepare(session.warmup.signal).catch(() => {});
    }
    session.timeout = setTimeout(() => fail(session), 10000);
    session.source = capture(stream, target.rate, chunk => {
      if (session !== active) return;
      const part = chunk.subarray(0, target.rate * MAX_SECONDS - session.samples);
      if (part.length) {
        session.samples += part.length;
        session.chunks.push(part);
        session.live?.send(part);
        if (session.state === 'recording' && session.samples < target.rate * MAX_SECONDS) session.preview?.send(part);
      }
      if (session.samples >= target.rate * MAX_SECONDS) void finish(session);
    }, () => fail(session));
    await session.source.ready;
    signal.throwIfAborted();
    session.state = 'recording';
    const showPreview = text => {
      if (session !== active || session.state !== 'recording' || session.tab !== tabId() || document.hidden) return;
      status.textContent = '● ' + text;
      status.scrollTop = status.scrollHeight;
    };
    if (target.local && !target.tiny) {
      session.preview = createOfflinePreview(target, signal, showPreview);
      for (const chunk of session.chunks) session.preview.send(chunk);
    } else if (target.cloud) {
      let interim = '';
      session.live = connection.start(target, signal, {
        limit: () => void finish(session),
        failed: error => fail(session, error),
        preview: delta => {
          interim = (interim + delta).slice(-4096);
          showPreview(interim);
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
    if (!active && event.key === 'Escape') discardIdle();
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
    if (changes.dictationPermission || changes.strictSecretMode || changes.webbrainDeviceGuid) discardIdle();
    if (changes.voiceInputEnabled || changes.transcriptionModel || changes.dictationEngine
        || (changes.dictationPermission && !changes.dictationPermission.newValue)) cancel();
  });
  function begin(review) {
    clearIntent();
    const controller = new AbortController();
    const session = active = {
      controller, signal: controller.signal, tab: tabId(), samples: 0, chunks: [], state: 'starting', review,
    };
    start(session).catch(error => fail(session, error));
  }
  return {
    cancel,
    // A handoff must neither stop an active session nor bypass the promised
    // review if another window remembered a grant while the panel opened.
    reviewConsent() {
      if (!active && !document.hidden) begin(true);
    },
    toggle() {
      if (active?.state === 'recording') return void finish(active);
      if (active) return cancel();
      begin(false);
    },
  };
}
