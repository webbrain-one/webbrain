import { normalizeOpenAICompatibleBaseUrl } from '../providers/provider-compatibility.js';

export const CLOUD_URL = 'https://api.webbrain.one/v1/audio/transcriptions';
export const RATE = 24000;
export const MAX_SECONDS = 120;

// Companion uses whisper.cpp b5907 language IDs (including jw for Javanese).
// These are independent of WebBrain's interface languages.
export const COMPANION_DICTATION_LANGUAGES = Object.freeze({
  af: 'Afrikaans', am: 'አማርኛ', ar: 'العربية', as: 'অসমীয়া', az: 'Azərbaycanca',
  ba: 'Башҡортса', be: 'Беларуская', bg: 'Български', bn: 'বাংলা', bo: 'བོད་སྐད་',
  br: 'Brezhoneg', bs: 'Bosanski', ca: 'Català', cs: 'Čeština', cy: 'Cymraeg',
  da: 'Dansk', de: 'Deutsch', el: 'Ελληνικά', en: 'English', es: 'Español',
  et: 'Eesti', eu: 'Euskara', fa: 'فارسی', fi: 'Suomi', fo: 'Føroyskt',
  fr: 'Français', gl: 'Galego', gu: 'ગુજરાતી', ha: 'Hausa', haw: 'ʻŌlelo Hawaiʻi',
  he: 'עברית', hi: 'हिन्दी', hr: 'Hrvatski', ht: 'Kreyòl ayisyen', hu: 'Magyar',
  hy: 'Հայերեն', id: 'Bahasa Indonesia', is: 'Íslenska', it: 'Italiano', ja: '日本語',
  jw: 'Basa Jawa', ka: 'ქართული', kk: 'Қазақ тілі', km: 'ខ្មែរ', kn: 'ಕನ್ನಡ',
  ko: '한국어', la: 'Latina', lb: 'Lëtzebuergesch', ln: 'Lingála', lo: 'ລາວ',
  lt: 'Lietuvių', lv: 'Latviešu', mg: 'Malagasy', mi: 'Te reo Māori', mk: 'Македонски',
  ml: 'മലയാളം', mn: 'Монгол', mr: 'मराठी', ms: 'Bahasa Melayu', mt: 'Malti',
  my: 'မြန်မာ', ne: 'नेपाली', nl: 'Nederlands', nn: 'Norsk nynorsk', no: 'Norsk',
  oc: 'Occitan', pa: 'ਪੰਜਾਬੀ', pl: 'Polski', ps: 'پښتو', pt: 'Português',
  ro: 'Română', ru: 'Русский', sa: 'संस्कृतम्', sd: 'سنڌي', si: 'සිංහල',
  sk: 'Slovenčina', sl: 'Slovenščina', sn: 'ChiShona', so: 'Soomaali', sq: 'Shqip',
  sr: 'Српски', su: 'Basa Sunda', sv: 'Svenska', sw: 'Kiswahili', ta: 'தமிழ்',
  te: 'తెలుగు', tg: 'Тоҷикӣ', th: 'ไทย', tk: 'Türkmençe', tl: 'Tagalog',
  tr: 'Türkçe', tt: 'Татарча', uk: 'Українська', ur: 'اردو', uz: 'Oʻzbekcha',
  vi: 'Tiếng Việt', yi: 'ייִדיש', yo: 'Yorùbá', yue: '粵語', zh: '中文',
});

export function normalizeCompanionDictationLanguage(code) {
  return typeof code === 'string' && Object.hasOwn(COMPANION_DICTATION_LANGUAGES, code) ? code : 'auto';
}

export function speechDestination(config) {
  if (!config) return { cloud: true, url: CLOUD_URL, label: 'WebBrain Cloud → OpenAI', rate: RATE };
  const base = normalizeOpenAICompatibleBaseUrl(config.baseUrl);
  const parsed = new URL(base);
  if (parsed.username || parsed.password || parsed.search || parsed.hash || !config.model?.trim()
      || !(parsed.protocol === 'https:' || (parsed.protocol === 'http:'
        && ['127.0.0.1', '[::1]', 'localhost'].includes(parsed.hostname)))) {
    throw new Error('endpoint');
  }
  return {
    url: base + '/audio/transcriptions', label: parsed.origin,
    model: config.model.trim(), key: config.apiKey?.trim(), rate: RATE,
  };
}

// Only the port is configurable. A synced remote provider address cannot
// redirect offline recordings outside the machine.
export function companionOrigin(address = 'http://127.0.0.1:8327/v1') {
  const url = new URL(address);
  if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(url.hostname)
      || url.username || url.password || url.search || url.hash
      || !['/', '/v1', '/v1/'].includes(url.pathname)) throw new Error('loopback');
  return 'http://127.0.0.1:' + (url.port || '80');
}

export async function localSpeech(address, signal, language = 'auto') {
  const origin = companionOrigin(address);
  const target = {
    local: true, rate: 16000, label: 'Companion · Whisper', model: 'whisper-large-v3-turbo',
    url: origin + '/v1/audio/transcriptions', language: normalizeCompanionDictationLanguage(language),
  };
  const options = {
    credentials: 'omit', cache: 'no-store', redirect: 'error', headers: speechHeaders(target),
  };
  const response = await fetch(origin + '/v1/audio/status', {
    ...options, signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
  });
  if (!response.ok) throw new Error('offline');
  const status = await response.json();
  if (status.ready !== true || status.model !== target.model) throw new Error('offline');
  if (status.detectLanguage === true && target.language === 'auto') target.detectLanguage = true;
  // Checking availability alone must never start the local worker.
  if (status.prepare === true) {
    target.prepare = async warmupSignal => {
      const prepared = await fetch(origin + '/v1/audio/prepare', { ...options, method: 'POST', signal: warmupSignal });
      // Auto gets the newer device decision from its language request.
      // A delayed warmup must never overwrite a fallback to CPU.
      if (!target.detectLanguage && !warmupSignal.aborted && prepared.status === 204) {
        target.fastPreview = prepared.headers.get('X-WebBrain-Preview') === 'cuda';
      }
    };
  }
  return target;
}

export function speechHeaders(target) {
  if (target.local) return { 'X-WebBrain-Client': 'extension' };
  if (!target.cloud) return target.key ? { Authorization: 'Bearer ' + target.key } : {};
  if (!target.device) throw new Error('device');
  return {
    'X-WebBrain-Device-Id': target.device, 'X-WebBrain-Client': 'extension',
    'X-WebBrain-Audio-Consent': '1',
  };
}

export function wav(chunks, rate) {
  const bytes = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const view = new DataView(new ArrayBuffer(44));
  function ascii(offset, value) {
    for (let i = 0; i < value.length; ++i) view.setUint8(offset + i, value.charCodeAt(i));
  }
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + bytes, true);
  ascii(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, bytes, true);
  return new Blob([view, ...chunks], { type: 'audio/wav' });
}

export async function transcribe(target, chunks, signal, dictation) {
  const body = new FormData();
  body.append('file', wav(chunks, target.rate), 'dictation.wav');
  if (target.cloud) {
    for (const word of ['WebBrain', 'Murshid', 'Companion']) body.append('keywords[]', word);
  } else if (target.local) {
    if (target.language && target.language !== 'auto') body.append('language', target.language);
  } else {
    body.append('model', target.model);
    body.append('response_format', 'json');
  }
  const headers = speechHeaders(target);
  if (target.local && dictation) headers['X-WebBrain-Dictation'] = dictation;
  const res = await fetch(target.url, {
    method: 'POST', body, headers, signal,
    credentials: 'omit', redirect: 'error', cache: 'no-store',
  });
  if (!res.ok) throw Object.assign(new Error('HTTP ' + res.status), { status: res.status });
  if (target.local && dictation?.startsWith('detect ')) {
    if (!signal.aborted) target.fastPreview = res.status === 204 && res.headers.get('X-WebBrain-Preview') === 'cuda';
    return;
  }
  const { text } = await res.json();
  if (typeof text !== 'string' || !text.trim()) throw new Error('empty');
  return text.trim();
}

// Return the stop handle immediately so a hidden panel can tear the context
// down even while the worklet module loads. No microphone output to speakers.
export function capture(stream, rate, onChunk, onFailure) {
  const ctx = new AudioContext();
  let node, timer, resolveFlush;
  const flushed = new Promise(resolve => { resolveFlush = resolve; });
  const ready = (async () => {
    await ctx.resume();
    await ctx.audioWorklet.addModule(new URL('./dictation-worklet.js', import.meta.url));
    if (ctx.state === 'closed') return;
    node = new AudioWorkletNode(ctx, 'webbrain-dictation', {
      numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit',
      processorOptions: { rate },
    });
    node.onprocessorerror = onFailure;
    node.port.onmessage = ({ data }) => data ? onChunk(data) : resolveFlush();
    ctx.createMediaStreamSource(stream).connect(node);
    stream.getAudioTracks()[0].onended = onFailure;
  })();
  return {
    ready,
    flush() {
      node.port.postMessage('flush');
      timer = setTimeout(onFailure, 2000);
      return flushed;
    },
    close() {
      clearTimeout(timer);
      resolveFlush();
      node?.port.close();
      void ctx.close().catch(() => {});
    },
  };
}
