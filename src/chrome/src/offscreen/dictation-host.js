/**
 * Offscreen Dictation Host (Chrome MV3).
 *
 * Runs WebBrain's speech engine (TinyASR, Companion · Whisper, WebBrain Cloud,
 * or custom transcription provider) on the extension origin so the In-Page
 * Overlay Command Bar shares the exact same engine and microphone permission
 * as the Side Panel without asking host websites for mic access or hitting
 * host-page CSP / Private Network Access blocks.
 */
import { createLiveConnection } from '../ui/dictation-live.js';
import { createOfflinePreview } from '../ui/dictation-preview.js';
import { dictationCopy } from '../ui/locales/dictation-copy.mjs';
import {
  capture, localSpeech, MAX_SECONDS, speechDestination, tinyError, tinyProgress, tinySpeech, transcribe, watchTranscription,
} from '../ui/dictation-audio.js';

const connection = createLiveConnection();
let active = null;

function emit(tabId, event, extra = {}) {
  chrome.runtime.sendMessage({
    target: 'background',
    action: 'overlay_dictation_event',
    tabId,
    event,
    ...extra,
  }).catch(() => {});
}

function releaseMic(session) {
  session.warmup?.abort();
  session.source?.close();
  session.source = null;
  session.stream?.getTracks().forEach((track) => track.stop());
  session.stream = null;
}

function cancelSession(notify = true) {
  const session = active;
  if (!session) return;
  active = null;
  session.controller.abort();
  clearTimeout(session.timeout);
  releaseMic(session);
  if (notify) emit(session.tabId, 'cancelled');
}

function failSession(session, error) {
  if (session !== active) return;
  const tabId = session.tabId;
  cancelSession(false);
  if (session.target?.tiny && session.state === 'processing') {
    emit(tabId, 'error', { error: tinyError(error, session.t) });
    return;
  }
  const name = error?.name || '';
  const message = name === 'NotAllowedError'
    ? 'Microphone permission denied.'
    : (error?.message === 'offline'
      ? 'WebBrain Companion Whisper is offline. Open Companion or switch speech engine in Settings.'
      : (error?.message === 'short' || error?.message === 'empty'
        ? 'No speech detected.'
        : (error?.message || 'Transcription failed.')));
  emit(tabId, 'error', { error: message, code: name === 'NotAllowedError' ? 'mic_permission_required' : 'failed' });
}

async function finishSession(session) {
  if (session !== active || session.state !== 'recording') return;
  session.state = 'processing';
  session.preview?.stop();
  watchTranscription(session, failSession);
  emit(session.tabId, 'processing', { label: 'Transcribing…' });
  try {
    await session.source.flush();
    releaseMic(session);
    session.signal.throwIfAborted();
    const { target, chunks, signal } = session;
    if (session.samples < target.rate / 10) throw new Error('short');
    const liveText = session.preview
      ? await session.preview.finish(chunks)
      : await session.live?.finish();
    signal.throwIfAborted();
    const text = liveText ?? await transcribe(target, chunks, signal);
    if (active !== session) return;
    const tabId = session.tabId;
    cancelSession(false);
    emit(tabId, 'final', { text: String(text || '').trim() });
  } catch (error) {
    failSession(session, error);
  }
}

async function startSession(msg) {
  const previousTabId = active?.tabId;
  cancelSession(previousTabId != null && Number(previousTabId) !== Number(msg.tabId));
  const controller = new AbortController();
  const session = {
    controller,
    signal: controller.signal,
    tabId: msg.tabId,
    samples: 0,
    chunks: [],
    state: 'starting',
  };
  active = session;

  let target;
  try {
    if (msg.engine === 'companion') {
      target = await localSpeech(msg.companionBaseUrl, session.signal, msg.companionLanguage || 'auto');
    } else if (msg.engine === 'cloud') {
      target = speechDestination(msg.transcriptionModel || null);
      if (target.cloud) target.device = String(msg.deviceId || '');
    } else {
      const copy = dictationCopy(msg.locale);
      session.t = key => copy[key];
      target = tinySpeech(msg.tinyasrLanguage, progress => {
        if (session !== active) return;
        watchTranscription(session, failSession);
        emit(session.tabId, 'progress', { label: tinyProgress(progress, session.t) });
      });
    }
  } catch (error) {
    if (active === session) cancelSession(false);
    if (error?.message === 'companion-busy') {
      return { ok: false, code: 'companion_busy', error: dictationCopy(msg.locale)['dictation.busy'] };
    }
    return {
      ok: false,
      code: msg.engine === 'companion' ? 'companion_offline' : 'endpoint',
      error: msg.engine === 'companion'
        ? 'WebBrain Companion Whisper is offline. Start Companion or change speech engine in Settings.'
        : (error?.message || 'Speech endpoint unavailable.'),
    };
  }
  session.target = target;

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1 } });
  } catch (error) {
    if (active === session) cancelSession(false);
    return {
      ok: false,
      code: error?.name === 'NotAllowedError' ? 'mic_permission_required' : 'mic_failed',
      error: error?.message || 'Microphone access failed.',
    };
  }

  if (session.signal.aborted || active !== session) {
    stream.getTracks().forEach((track) => track.stop());
    return { ok: false, code: 'aborted' };
  }

  session.stream = stream;
  if (target.local && target.prepare) {
    session.warmup = new AbortController();
    void target.prepare(session.warmup.signal).catch(() => {});
  }

  session.timeout = setTimeout(() => failSession(session, new Error('Audio setup timed out.')), 10000);
  session.source = capture(stream, target.rate, (chunk) => {
    if (session !== active) return;
    const part = chunk.subarray(0, target.rate * MAX_SECONDS - session.samples);
    if (part.length) {
      session.samples += part.length;
      session.chunks.push(part);
      session.live?.send(part);
      if (session.state === 'recording' && session.samples < target.rate * MAX_SECONDS) {
        session.preview?.send(part);
      }
    }
    if (session.samples >= target.rate * MAX_SECONDS) void finishSession(session);
  }, () => failSession(session, new Error('Audio capture interrupted.')));

  try {
    await session.source.ready;
  } catch (error) {
    failSession(session, error);
    return { ok: false, code: 'capture_failed', error: error?.message || 'Audio capture failed.' };
  }

  if (session.signal.aborted || active !== session) {
    releaseMic(session);
    return { ok: false, code: 'aborted' };
  }

  session.state = 'recording';
  const showPreview = (text) => {
    if (session !== active || session.state !== 'recording') return;
    emit(session.tabId, 'preview', { text: String(text || ''), label: target.label });
  };

  if (target.local && !target.tiny) {
    session.preview = createOfflinePreview(target, session.signal, showPreview);
    for (const chunk of session.chunks) session.preview.send(chunk);
  } else if (target.cloud) {
    let interim = '';
    session.live = connection.start(target, session.signal, {
      limit: () => void finishSession(session),
      failed: (error) => failSession(session, error),
      preview: (delta) => {
        interim = (interim + delta).slice(-4096);
        showPreview(interim);
      },
    });
    for (const chunk of session.chunks) session.live.send(chunk);
  }

  clearTimeout(session.timeout);
  session.timeout = setTimeout(() => void finishSession(session), MAX_SECONDS * 1000);
  emit(session.tabId, 'recording', { label: target.label });
  return { ok: true, state: 'recording', label: target.label };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.target !== 'offscreen-dictation') return false;

  if (msg.action === 'cancel') {
    if (msg.tabId != null && active && Number(active.tabId) !== Number(msg.tabId)) {
      sendResponse({ ok: false, ignored: true });
      return false;
    }
    cancelSession(msg.notify !== false);
    sendResponse({ ok: true });
    return false;
  }

  if (msg.action === 'stop') {
    if (msg.tabId != null && active && Number(active.tabId) !== Number(msg.tabId)) {
      sendResponse({ ok: false, ignored: true });
      return false;
    }
    if (active && active.state === 'recording') {
      void finishSession(active);
      sendResponse({ ok: true, state: 'processing' });
    } else {
      cancelSession(false);
      sendResponse({ ok: true, state: 'idle' });
    }
    return false;
  }

  if (msg.action === 'start') {
    startSession(msg)
      .then((res) => sendResponse(res))
      .catch((error) => sendResponse({ ok: false, error: error?.message || 'Dictation failed.' }));
    return true;
  }

  return false;
});
