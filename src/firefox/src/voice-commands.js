import { companionOrigin } from './ui/dictation-audio.js';

const encoder = new TextEncoder();
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const ALARM = 'webbrain-voice-wake';
const COMMANDS = new Set(['next_tab', 'prev_tab', 'scroll_down', 'scroll_up', 'ask', 'act']);
const KEY = /^[a-f0-9]{64}$/;

export function validVoiceCommand(command) {
  if (!COMMANDS.has(command?.type)) return false;
  if (command.type !== 'ask' && command.type !== 'act') return !command.text;
  return typeof command.text === 'string' && command.text.trim().length > 0 && command.text.length <= 4000
    && !/[\p{Cc}\p{Cf}]/u.test(command.text) && !command.text.trimStart().startsWith('/');
}

// A different process can bind the same port after Companion quits. Never
// send the pairing secret, and authenticate each reply before parsing it.
export async function pollCommand(origin, secret, signal, receipt = '') {
  if (!KEY.test(secret) || origin !== companionOrigin(origin)) throw Error('pairing');
  if (receipt && !/^[a-f0-9]{32}:(ready|stopped)$/.test(receipt)) throw Error('review');
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {
    name: 'HMAC', hash: 'SHA-256',
  }, false, ['sign', 'verify']);
  const nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
  const payload = 'poll:' + nonce + (receipt ? ':' + receipt : '');
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const response = await fetch(origin + '/v1/voice/commands', {
    headers: {
      'X-WebBrain-Client': 'extension',
      'X-WebBrain-Voice-Nonce': nonce,
      ...(receipt ? { 'X-WebBrain-Voice-Review': receipt } : {}),
      'X-WebBrain-Voice-MAC': hex(new Uint8Array(mac)),
    },
    signal, credentials: 'omit', redirect: 'error', cache: 'no-store',
  });
  if (response.status === 204) return null;
  const signature = response.headers.get('X-WebBrain-Voice-MAC');
  if (response.status !== 200 || !signature || !KEY.test(signature)) throw Error('pairing');
  const bytes = Uint8Array.from(signature.match(/../g), value => parseInt(value, 16));
  const raw = await response.text();
  if (raw.length > 24000 || !await crypto.subtle.verify(
    'HMAC', key, bytes, encoder.encode('reply:' + nonce + ':' + raw),
  )) throw Error('invalid response');
  const command = JSON.parse(raw);
  if (!validVoiceCommand(command)) throw Error('unsupported command');
  if (command.review !== undefined && (command.review !== nonce || !['ask', 'act'].includes(command.type))) {
    throw Error('invalid review');
  }
  return command;
}

// Instant commands have no generic input, script or URL field. Complex
// requests are reviewed inside the extension, never injected into a page.
export async function dispatchVoiceCommand(api, command, signal) {
  if (!validVoiceCommand(command)) return;
  const win = await api.windows.getLastFocused();
  if (!win.focused || win.incognito || win.type !== 'normal') return;
  const tabs = (await api.tabs.query({ windowId: win.id })).filter(tab => !tab.hidden && !tab.incognito);
  const index = tabs.findIndex(tab => tab.active);
  if (signal.aborted || index < 0) return;
  const tab = tabs[index];
  if (command.type === 'next_tab' || command.type === 'prev_tab') {
    if (tabs.length < 2) return;
    const delta = command.type === 'next_tab' ? 1 : -1;
    return api.tabs.update(tabs[(index + delta + tabs.length) % tabs.length].id, { active: true });
  }
  if (command.type === 'scroll_up' || command.type === 'scroll_down') {
    if (!/^https?:\/\//.test(tab.url)) return;
    return api.scripting.executeScript({
      target: { tabId: tab.id },
      func: direction => window.scrollBy({ top: direction * window.innerHeight * 0.8, behavior: 'smooth' }),
      args: [command.type === 'scroll_up' ? -1 : 1],
    });
  }
  return api.runtime.sendMessage({
    type: 'voice_review', tabId: tab.id, mode: command.type, text: command.text.trim(),
    ...(command.review ? { waitForReview: true } : {}),
  });
}

// A Live Voice review can outlast a long poll. The next authenticated poll
// acknowledges only this command, without forwarding any text or tab data.
async function reviewReceipt(api, command, signal) {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(180000)]);
  const stopped = command.review + ':stopped';
  let finish;
  const interrupted = new Promise(resolve => { finish = () => resolve(null); });
  deadline.addEventListener('abort', finish, { once: true });
  try {
    const response = await Promise.race([dispatchVoiceCommand(api, command, deadline), interrupted]);
    return response?.reviewed === true && !deadline.aborted ? command.review + ':ready' : stopped;
  } catch {
    return stopped;
  } finally {
    deadline.removeEventListener('abort', finish);
  }
}

export function installVoiceCommands(api) {
  let current, revision = 0;
  async function run(origin, secret, signal) {
    let delay = 1000;
    let receipt = '';
    while (!signal.aborted) {
      const started = Date.now();
      try {
        const command = await pollCommand(origin, secret, AbortSignal.any([signal, AbortSignal.timeout(25000)]), receipt);
        receipt = '';
        if (command?.review && !signal.aborted) {
          receipt = await reviewReceipt(api, command, signal);
          delay = 1000;
          continue;
        }
        if (command && !signal.aborted) await dispatchVoiceCommand(api, command, signal);
        delay = 1000;
        if (Date.now() - started >= 500) continue;
      } catch {
        // The tray may be closed, unpaired or busy. Never replay a response.
        delay = Math.min(delay * 2, 20000);
      }
      if (!signal.aborted) await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  async function configure() {
    const version = ++revision;
    current?.abort();
    current = null;
    const stored = await api.storage.local.get(['voicePairingKey', 'providers', 'voiceInputEnabled']);
    if (version !== revision) return;
    if (!KEY.test(stored.voicePairingKey) || stored.voiceInputEnabled === false) {
      await api.alarms.clear(ALARM);
      return;
    }
    const origin = companionOrigin(stored.providers?.webbrain_companion?.baseUrl);
    current = new AbortController();
    // MV3 can suspend when Companion is offline. A periodic alarm wakes it.
    api.alarms.create(ALARM, { periodInMinutes: 1 });
    void run(origin, stored.voicePairingKey, current.signal);
  }
  const refresh = () => { void configure().catch(() => {}); };
  api.storage.onChanged.addListener((changes, area) => {
    const url = providers => providers?.webbrain_companion?.baseUrl;
    if (area === 'local' && (changes.voicePairingKey || changes.voiceInputEnabled
        || url(changes.providers?.oldValue) !== url(changes.providers?.newValue))) refresh();
  });
  api.alarms.onAlarm.addListener(alarm => { if (!current && alarm.name === ALARM) refresh(); });
  refresh();
}
