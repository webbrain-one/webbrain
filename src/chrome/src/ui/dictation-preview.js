import { transcribe } from './dictation-audio.js';

// The worklet delivers 100 ms frames. Stop sends the original recording,
// including any partial frame flushed after capture ends.
const INTERVAL = 25;
const PAUSE = 5;
const MAX_FRAMES = 100;

function audible(frame) {
  let energy = 0;
  for (const sample of frame) energy += sample * sample;
  return energy > frame.length * 160 ** 2; // about -46 dBFS
}

export function createOfflinePreview(target, signal, show) {
  if (!target.local) throw new Error('Expected Companion');
  const previews = new AbortController();
  const previewSignal = AbortSignal.any([signal, previews.signal]);
  // References to the current phrase and any audio received during inference.
  // Only a successful response can advance the beginning of this window.
  const frames = [];
  let prefix = '', displayed = '', covered = 0;
  let quiet = 0, elapsed = 0, cooldown = 0;
  let stopped = false, pending;

  function commitPhrase() {
    prefix = displayed;
    frames.splice(0, covered);
    covered = 0;
  }

  async function update(clip, seal) {
    const start = performance.now();
    // Stop trying previews for this recording if even one takes too long.
    // The session signal stays usable for the independent full transcription.
    // Automatic language detection needs a second encoder pass on the CPU.
    const timeout = setTimeout(() => previews.abort(), target.language === 'auto' ? 12000 : 8000);
    try {
      const text = await transcribe(target, clip, previewSignal);
      if (stopped || previewSignal.aborted) return;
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
    }
  }

  function send(frame) {
    if (stopped || previewSignal.aborted) return;
    ++elapsed;
    const voiced = audible(frame);
    quiet = voiced ? 0 : quiet + 1;
    if (quiet <= PAUSE) frames.push({ frame, voiced });
    if (pending) return;

    // Never slide past unheard words. On overflow keep the last successful
    // text and decode the oldest remaining audio first, even after an error.
    if (covered && frames.length > MAX_FRAMES) commitPhrase();
    const pause = quiet >= PAUSE;
    if (!frames.some((part, i) => i >= covered && part.voiced)) {
      if (pause && covered) commitPhrase();
      if (!covered && frames.length > 2) frames.splice(0, frames.length - 2);
      return;
    }
    if (elapsed < cooldown || (pause ? elapsed < 10 : Math.min(elapsed, frames.length) < INTERVAL)) return;
    const phrase = frames.slice(0, MAX_FRAMES);
    if (phrase.filter(part => part.voiced).length < 4) return;
    const seal = pause || phrase.length + Math.max(INTERVAL, cooldown) > MAX_FRAMES;
    elapsed = 0;
    pending = update(phrase.map(part => part.frame), seal);
  }

  async function finish(recording) {
    stopped = true;
    if (pending) {
      // Briefly let a nearly finished decode release Companion's single
      // worker. A long preview must not delay the user's final transcript.
      const timeout = setTimeout(() => previews.abort(), 250);
      try { await pending; } finally { clearTimeout(timeout); }
    }
    // Only a 409 confirms that the recording was refused before decoding.
    for (const delay of [100, 200, 400, 800, 0]) {
      signal.throwIfAborted();
      try {
        return await transcribe(target, recording, signal);
      } catch (error) {
        if (error.status !== 409 || !delay) throw error;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  return { send, finish };
}
