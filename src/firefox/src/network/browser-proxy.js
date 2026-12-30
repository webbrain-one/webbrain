import { normalizeProxySelection, matchesProxyDomains } from './proxy-providers.js';
import { createProxyAuth } from './proxy-auth.js';
import { createProxyRoutes, firefox } from './proxy-routes.js';
import { readResponseText } from './response-body.js';

const KEY = 'browserProxy';
const IP_HOST = 'api64.ipify.org';
const TEST_TIMEOUT = 12000;

function parseSelection(input, current) {
  if (!input) return null;
  if (current && input.keepPassword === true && input.id === current.id && input.username === current.username && !input.password) {
    input = { ...input, password: current.password };
  }
  const selected = normalizeProxySelection(input);
  if (!selected) return null;
  if (selected.taskOnly && input.tabId != null) {
    if (!Number.isInteger(input.tabId) || input.tabId < 0) return null;
    selected.tabId = input.tabId;
  }
  if (selected.taskOnly && input.taskId != null) {
    if (selected.tabId != null || typeof input.taskId !== 'string' || !/^(?:workflow|job):[^\p{Cc}]{1,256}$/u.test(input.taskId)) return null;
    selected.taskId = input.taskId;
  }
  return selected;
}

async function exitIp(signal) {
  const response = await fetch('https://' + IP_HOST + '/?format=json', {
    cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal,
  });
  if (!response.ok) throw Error('IP test failed');
  const { text, exceeded } = await readResponseText(response, { maxBytes: 512, signal });
  if (exceeded) throw Error('Invalid IP response');
  const { ip } = JSON.parse(text);
  if (typeof ip === 'string' && /^[0-9a-f:.]{2,45}$/i.test(ip)) {
    if (ip.includes(':')) return new URL('https://[' + ip + ']/').hostname.slice(1, -1);
    if (/^\d+\.\d+\.\d+\.\d+$/.test(ip) && new URL('https://' + ip).hostname === ip) return ip;
  }
  throw Error('Invalid IP response');
}

export function createBrowserProxy(api) {
  let configured = null;
  let active = null;
  let probe = null;
  let version = 0;
  const tasks = new Map();
  const routes = createProxyRoutes(api, select);
  function select({ url, incognito }) {
    if (incognito || !url) return null;
    const { protocol, hostname } = new URL(url);
    if (protocol !== 'http:' && protocol !== 'https:') return null;
    if (probe && protocol === 'https:' && hostname === IP_HOST && Date.now() < probe.until) {
      probe.matched = true;
      return probe.selection;
    }
    return active && matchesProxyDomains(hostname, active.domains) ? active : null;
  }

  const auth = createProxyAuth(api, {
    firefox,
    async getSelection(details) {
      // A challenge during a test cannot wait for that test to finish.
      await ready;
      const candidate = select(details);
      return candidate && await routes.effective() && candidate === select(details) ? candidate : null;
    },
  });
  // MV3 event listeners must be registered synchronously at worker startup.
  if (!firefox && api.webRequest?.onAuthRequired) auth.enable();

  function notify() {
    api.runtime.sendMessage({ target: 'proxy-settings', action: 'refresh' })?.catch(() => {});
  }

  function desired(selection) {
    if (!selection?.taskOnly) return selection;
    for (const task of tasks.values()) {
      if (selection.tabId != null && selection.tabId !== task.tabId) continue;
      if (selection.taskId && selection.taskId !== task.taskId) continue;
      return selection;
    }
    return null;
  }

  async function route(next, test = null) {
    const generation = version;
    if (firefox && (next?.username || test?.selection.username)) auth.enable();
    await routes.apply(next, test);
    if (generation !== version) throw Error('Proxy permission changed');
    active = next;
    probe = test;
    if (firefox && !next?.username && !test?.selection.username) auth.disable();
  }

  // A WebExtension's session area survives worker restarts and is inaccessible
  // to content scripts by default. Never write credentials or tab IDs to disk.
  async function persist(next) {
    if (next?.username || next?.tabId != null) {
      await api.storage.session.set({ [KEY]: next });
      await api.storage.local.remove(KEY);
    } else {
      if (next) await api.storage.local.set({ [KEY]: next });
      else await api.storage.local.remove(KEY);
      await api.storage.session.remove(KEY);
    }
  }

  async function validTab(selection) {
    if (selection.tabId == null) return true;
    const tab = await api.tabs.get(selection.tabId).catch(() => null);
    return tab && !tab.incognito;
  }

  async function restore() {
    const generation = version;
    const session = (await api.storage.session.get(KEY))[KEY];
    const stored = session ?? (await api.storage.local.get(KEY))[KEY];
    const next = !session && (stored?.username || stored?.tabId != null) ? null : parseSelection(stored);
    if (next && await validTab(next) && await routes.allowed(next) && generation === version) {
      configured = next;
      await route(desired(next));
    } else {
      if (stored) await persist(null);
      // Drop a task/test override left by an interrupted Chrome worker.
      if (!firefox) await routes.clear();
    }
  }

  const ready = restore().catch(async () => {
    await routes.clear().catch(() => {});
    if (firefox) auth.disable();
  });
  let pending = ready;
  function enqueue(task) {
    const result = pending.then(task);
    pending = result.catch(() => {});
    return result;
  }

  async function status() {
    const blocked = await routes.blocked();
    const result = { ok: true, blocked, selection: null, active: !!active && !blocked && await routes.effective() };
    if (configured) {
      const { password, ...fields } = configured;
      result.selection = { ...fields, hasPassword: !!password };
    }
    return result;
  }

  async function save(next, generation) {
    if (generation !== version) return { error: 'denied' };
    const previous = configured;
    try {
      await persist(next);
      if (generation !== version) return { error: 'denied' };
      await route(desired(next));
      configured = next;
    } catch {
      if (generation === version) {
        await persist(previous).catch(() => {});
        await route(desired(previous)).catch(() => {});
      }
      return { error: 'error' };
    }
    notify();
    return status();
  }

  async function test(selection, generation) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TEST_TIMEOUT);
    const previous = active;
    try {
      await route(previous, { host: IP_HOST, selection, controller, until: Date.now() + TEST_TIMEOUT });
      if (!await routes.effective()) throw Error('Inactive proxy');
      const ip = await exitIp(controller.signal);
      if (generation !== version || (firefox && !probe?.matched) || !await routes.effective()) throw Error('Proxy changed');
      return { ok: true, ip };
    } catch {
      return { error: 'test_failed' };
    } finally {
      clearTimeout(timeout);
      if (generation === version) {
        probe = null;
        try {
          await route(previous);
        } catch {
          active = null;
          await routes.clear();
          throw Error('Could not restore proxy');
        }
      }
    }
  }

  function handle(message, sender) {
    if (sender?.id !== api.runtime.id || sender.url?.split(/[?#]/)[0] !== api.runtime.getURL('src/ui/settings.html')) {
      return { ok: false };
    }
    const generation = version;
    return enqueue(async () => {
      if (!('selection' in message)) return status();
      if (message.selection === null && !message.test) return save(null, generation);
      const next = parseSelection(message.selection, configured);
      if (!next) return { error: 'invalid' };
      if (!await validTab(next)) return { error: 'invalid' };
      if (await routes.blocked()) return { error: 'blocked' };
      if (!await routes.allowed(next) || generation !== version) return { error: 'denied' };
      if (!await auth.compatible(next, message.test && configured)) return { error: 'cache' };
      if (generation !== version) return { error: 'denied' };
      return message.test ? test(next, generation) : save(next, generation);
    }).catch(() => ({ error: 'error' }));
  }

  // Independent runs can overlap. One finishing must not switch off a
  // second matching run, or revive a selection the user has since disabled.
  function beginTask(tabId, taskId) {
    return enqueue(async () => {
      const token = Symbol();
      tasks.set(token, { tabId, taskId });
      try {
        if (configured?.taskOnly && !active && desired(configured)) {
          await route(configured);
          notify();
        }
      } catch {
        tasks.delete(token);
        await routes.clear().catch(() => {});
        throw Error('Could not start the selected automation proxy. Check Settings → Proxies.');
      }
      return () => {
        if (active?.taskOnly && tasks.has(token)) probe?.controller.abort();
        return enqueue(async () => {
          if (!tasks.delete(token) || !active?.taskOnly || desired(configured)) return;
          await route(null);
          notify();
        });
      };
    });
  }

  api.tabs.onRemoved.addListener(tabId => {
    enqueue(() => configured?.tabId === tabId && save(null, version));
  });
  if (firefox) api.permissions.onRemoved.addListener(removed => {
    if (!removed.permissions?.some(p => p === 'proxy' || p === 'webRequestBlocking')
        && !removed.data_collection?.some(type => ['browsingActivity', 'websiteContent', 'authenticationInfo'].includes(type))) return;
    ++version;
    probe?.controller.abort();
    probe = active = configured = null;
    routes.clear().catch(() => {});
    auth.disable();
    enqueue(() => persist(null));
    notify();
  });
  return { handle, beginTask };
}
