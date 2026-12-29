import { models } from './models.js';
import { readModel } from './assets.js';
import { Recognizer } from './recognizer.js';

let recognizer;
self.onmessage = async ({ data: { samples, language, previousLanguage, cacheName } }) => {
  const progress = (stage, percent) => self.postMessage({ progress: { stage, language, percent } });
  const load = name => readModel(name, cacheName, percent => progress('download', percent));
  try {
    if (!recognizer) {
      const binary = await (await fetch(new URL('./runtime.wasm', import.meta.url))).arrayBuffer();
      recognizer = await Recognizer.create(binary, load);
    }
    let confident;
    if (language === 'auto') {
      progress('detect');
      const guess = recognizer.detect(samples);
      if (!guess) throw new Error('tinyasr-silence');
      language = guess.probability < 0.4 && previousLanguage ? previousLanguage : guess.language;
      // As in the demo, remember only confident guesses. Avoid downloading
      // arbitrary packs for ambiguous fragments and background noise.
      if (guess.probability < 0.1 && !previousLanguage) throw new Error('tinyasr-language');
      if (guess.probability >= 0.6) confident = language;
    }
    if (!Object.hasOwn(models.languages, language)) throw new Error('tinyasr-language');
    const [file, code] = models.languages[language];
    await recognizer.select(file, load);
    progress('transcribe');
    const text = recognizer.transcribe(samples, code);
    if (!text) throw new Error('tinyasr-silence');
    self.postMessage({ text, confident });
  } catch (error) {
    self.postMessage({ error: ['tinyasr-language', 'tinyasr-silence', 'tinyasr-download'].includes(error.message)
      ? error.message : 'tinyasr-runtime' });
  }
};
