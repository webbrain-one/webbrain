// Whisper times are relative to the start of the recording, not the episode.
// Preserve the full provider text if the segment stream is incomplete.
export function transcriptDownloadText({ text, segments }) {
  if (!Array.isArray(segments) || !segments.length) return text;
  const lines = [];
  const words = [];
  let previous = -1;
  for (const segment of segments) {
    const start = segment?.start;
    const content = typeof segment?.text === 'string' ? segment.text.trim() : '';
    if (!content || !Number.isFinite(start) || start < 0 || start < previous) return text;
    previous = start;
    const parts = [Math.floor(start / 3600), Math.floor(start / 60) % 60, Math.floor(start) % 60];
    const time = parts.map(part => String(part).padStart(2, '0')).join(':');
    lines.push('[' + time + '] ' + content);
    words.push(content);
  }
  const normalize = value => value.replace(/\s+/gu, '');
  return normalize(words.join('')) === normalize(text) ? lines.join('\n') : text;
}
