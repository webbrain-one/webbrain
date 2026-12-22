import { transcribe } from './dictation-audio.js';

// The worklet delivers 100 ms frames. Stop sends the original recording,
// including any partial frame flushed after capture ends.
const INTERVAL = 25;
const PAUSE = 5;
const MAX_FRAMES = 100;
const SHORT_WINDOW = 60; // Companion's six-second fast path
const AUTO_TIMEOUT = 12000;

function audible(frame) {
  let energy = 0;
  for (const sample of frame) energy += sample * sample;
  return energy > frame.length * 160 ** 2; // about -46 dBFS
}

export function createOfflinePreview(target, signal, show) {
  if (!target.local) throw new Error('Expected Companion');
  const id = crypto.randomUUID().toLowerCase();
  const previews = new AbortController();
  const previewSignal = AbortSignal.any([signal, previews.signal]);
  // References to the current phrase and any audio received during inference.
  // Only a successful response can advance the beginning of this window.
  const frames = [];
  const speech = [];
  let samplesNeeded = target.detectLanguage === true && target.language === 'auto' ? target.rate * 1.25 : 0;
  let detecting = false, previewDue = false;
  let prefix = '', displayed = '', covered = 0;
  let quiet = 0, elapsed = 0, cooldown = 0;
  let pending, final;

  function commitPhrase() {
    prefix = displayed;
    frames.splice(0, covered);
    covered = 0;
  }

  function maybeDetect() {
    if (pending || samplesNeeded || !speech.length || previewSignal.aborted) return;
    // Stop can submit the final WAV while Companion finishes the same
    // recording's language check. Only discard or timeout cancels it.
    const controller = new AbortController();
    const detectSignal = AbortSignal.any([signal, controller.signal]);
    // Allow the server's 12 s timeout plus its worker shutdown grace.
    const timeout = setTimeout(() => controller.abort(), AUTO_TIMEOUT + 2000);
    const request = transcribe(target, speech.splice(0), detectSignal, 'detect ' + id);
    detecting = true;
    function resume() {
      if (!detecting) return;
      clearTimeout(timeout);
      detectSignal.removeEventListener('abort', resume);
      detecting = false;
      maybePreview();
    }
    // A hung transport can ignore abort. Release the preview gate either way.
    detectSignal.addEventListener('abort', resume, { once: true });
    request.then(resume, resume);
  }

  async function update(clip, seal) {
    const start = performance.now();
    // Stop trying previews for this recording if even one takes too long.
    // The session signal stays usable for the independent full transcription.
    // Automatic language detection needs a second encoder pass on the CPU.
    const timeout = setTimeout(() => previews.abort(), target.language === 'auto' ? AUTO_TIMEOUT : 8000);
    try {
      const text = await transcribe(target, clip, previewSignal, 'preview ' + id);
      if (previewSignal.aborted) return;
      displayed = (prefix ? prefix + ' ' + text : text).slice(-4096);
      covered = clip.length;
      // Space slow requests apart, but never delay by more than a full
      // window. A slow first reply can change which words must be kept.
      cooldown = Math.min(MAX_FRAMES, Math.ceil((performance.now() - start) * 2 / 100));
      if (seal || covered + cooldown > MAX_FRAMES) commitPhrase();
      show(displayed);
    } catch {
      // Keep both the last successful preview and all unconfirmed audio.
      cooldown = 50;
    } finally {
      clearTimeout(timeout);
      pending = null;
      // A pause may have started a preview before enough speech arrived.
      maybeDetect();
    }
  }

  function send(frame) {
    if (previewSignal.aborted) return;
    ++elapsed;
    const voiced = audible(frame);
    quiet = voiced ? 0 : quiet + 1;
    if (quiet <= PAUSE) frames.push({ frame, voiced });
    if (samplesNeeded && voiced) {
      const part = frame.subarray(0, samplesNeeded);
      speech.push(part);
      samplesNeeded -= part.length;
      if (!samplesNeeded) maybeDetect();
    }
    maybePreview();
  }

  function maybePreview() {
    if (pending || signal.aborted || previewSignal.aborted) return;

    // Never slide past unheard words. On overflow keep the last successful
    // text and decode the oldest remaining audio first, even after an error.
    if (covered && frames.length > MAX_FRAMES) commitPhrase();
    const pause = quiet >= PAUSE;
    if (!frames.some((part, i) => i >= covered && part.voiced)) {
      if (pause && covered) commitPhrase();
      if (!covered && frames.length > 2) frames.splice(0, frames.length - 2);
      return;
    }
    const ready = pause ? elapsed >= 10 : Math.min(elapsed, frames.length) >= INTERVAL;
    if (elapsed < cooldown || (!ready && !previewDue)) return;
    // Remember a pause even if speech resumes before detection completes.
    if (detecting) {
      previewDue = true;
      return;
    }
    // A slow detector can leave just over six seconds queued. Keep the
    // first preview fast and leave the remaining frames in the same queue.
    const phrase = frames.slice(0, previewDue ? SHORT_WINDOW : MAX_FRAMES);
    previewDue = false;
    if (phrase.filter(part => part.voiced).length < 4) return;
    const seal = pause || phrase.length + Math.max(INTERVAL, cooldown) > MAX_FRAMES;
    elapsed = 0;
    pending = update(phrase.map(part => part.frame), seal);
  }

  function stop() {
    previews.abort();
  }

  function finish(recording) {
    stop();
    // A stalled preview must never hold up the complete recording.
    return final ??= uploadFinal(recording);
  }

  async function uploadFinal(recording) {
    // Older Companion builds refuse a busy worker with 409 before decoding.
    for (const delay of [100, 200, 400, 800, 0]) {
      signal.throwIfAborted();
      try {
        return await transcribe(target, recording, signal, 'final ' + id);
      } catch (error) {
        if (error.status !== 409 || !delay) throw error;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  return { send, stop, finish };
}
