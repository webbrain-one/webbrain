import { MAX_CONFIG_IMPORT_CHARS } from './config-transfer.js';
import { MAX_PORTABLE_WORKFLOW_BYTES } from './agent/workflows.js';

const REVIEW_PAGE = 'src/ui/overlay-review.html';
const fail = error => ({ ok: false, error });
const expired = () => fail('This review has expired. Run the command again.');
const cancelled = () => ({ ok: true, content: 'Cancelled.' });

function parseCommand(text) {
  if (/^\/export\s+--config$/i.test(text)) return { kind: 'exportConfig' };
  const traces = /^\/export\s+--traces(\s+--full)?$/i.exec(text);
  if (traces) return { kind: 'exportTraces', full: !!traces[1] };
  if (/^\/workflow\s+--(?:import\s+--file|file\s+--import)$/i.test(text)) return { kind: 'importWorkflow' };
  const workflow = /^\/workflow\s+--(run|export)\s+([A-Za-z0-9_-]{1,80})$/i.exec(text);
  if (workflow) return { kind: workflow[1].toLowerCase() === 'run' ? 'run' : 'exportWorkflow', id: workflow[2] };
  const skip = /^\/dangerously-skip-permissions(?:\s+([\s\S]+))?$/i.exec(text);
  if (skip && !/^--\S/.test(skip[1] || '')) return { kind: 'skip', prompt: (skip[1] || '').replace(/^--(?:\s+|$)/, '') };
  if (/^\/import(?:\s|$)/i.test(text)) {
    let json = text.slice(7).trim();
    const flags = new Set();
    while (json.startsWith('--')) {
      const flag = json.split(/\s/, 1)[0].toLowerCase();
      if (!['--replace', '--file'].includes(flag) || flags.has(flag)) return null;
      flags.add(flag);
      json = json.slice(flag.length).trimStart();
    }
    if (json.length > MAX_CONFIG_IMPORT_CHARS || (flags.has('--file') && json)) return null;
    return { kind: 'importConfig', file: flags.has('--file'), replace: flags.has('--replace'), json };
  }
  return null;
}

// Secrets and file contents travel only between the worker and a dedicated
// extension page. The original overlay receives a short status or a one-use
// reference, never a workflow input, configuration export or trace payload.
export function createOverlayReview({ api, handleMessage, isOverlaySender, agent }) {
  const page = api.runtime.getURL(REVIEW_PAGE);
  const reviews = new Map();
  const handles = new Map();

  function finish(entry, response) {
    if (reviews.get(entry.token) !== entry) return;
    reviews.delete(entry.token);
    clearTimeout(entry.timer);
    entry.resolve(response);
  }

  function clearHandle(key) {
    clearTimeout(handles.get(key)?.timer);
    handles.delete(key);
  }

  function invalidateSource(tabId) {
    for (const entry of reviews.values()) {
      if (entry.tabId === tabId) finish(entry, expired());
    }
    for (const [key, record] of handles) if (record.tabId === tabId) clearHandle(key);
  }

  // Firefox can omit documentId. Invalidate on a same-URL reload as well.
  api.webNavigation.onCommitted.addListener(({ tabId, frameId }) => {
    if (frameId === 0) invalidateSource(tabId);
  });
  api.tabs.onRemoved.addListener(invalidateSource);
  api.windows.onRemoved.addListener(windowId => {
    for (const entry of reviews.values()) {
      if (entry.popupWindow !== windowId) continue;
      entry.closed = true;
      if (!entry.busy) finish(entry, cancelled());
    }
  });

  async function sourceLive(entry) {
    const { sender, tabId } = entry;
    const frame = await api.webNavigation.getFrame({ tabId, frameId: 0 }).catch(() => null);
    return Date.now() < entry.expires && reviews.get(entry.token) === entry && isOverlaySender(sender)
      && frame?.url === sender.url && (!sender.documentId || sender.documentId === frame.documentId);
  }

  async function call(entry, action, fields = {}) {
    const result = await handleMessage({ action, tabId: entry.tabId, ...fields }, entry.sender);
    if (!result?.ok) throw Error('Operation failed.');
    return result;
  }

  async function launch(entry) {
    try {
      if (!await sourceLive(entry)) return finish(entry, expired());
      const { command } = entry;
      if (command.id) {
        const { workflow } = await call(entry, 'get_saved_workflow', { id: command.id });
        if (workflow.id !== command.id) return finish(entry, expired());
        command.name = workflow.name;
        command.updatedAt = workflow.updatedAt;
        if (command.kind === 'run') {
          command.parameters = workflow.parameters.map(({ id, label, required, sensitive }) =>
            ({ id, label, required, sensitive }));
        }
      }
      if (!reviews.has(entry.token)) return;
      // The popup may send its first message before windows.create resolves.
      entry.opening = api.windows.create({
        url: page + '#' + entry.token, type: 'popup', width: 510, height: 570, focused: true,
      }).then(win => {
        if (!Number.isInteger(win?.id) || !Number.isInteger(win.tabs?.[0]?.id)) throw Error('Missing popup');
        entry.popupWindow = win.id;
        entry.popupTab = win.tabs[0].id;
      });
      await entry.opening;
    } catch {
      finish(entry, fail('Could not open the review window. Check the command and try again.'));
    }
  }

  function open(msg, sender) {
    const tabId = sender?.tab?.id;
    const command = typeof msg?.text === 'string' && parseCommand(msg.text.trim());
    if (!command || typeof msg.requestId !== 'string'
        || !msg.requestId.trim() || msg.requestId.length > 200 || !Number.isInteger(tabId)
        || tabId <= 0 || sender.frameId !== 0 || !isOverlaySender(sender)) return expired();
    if ([...reviews.values()].some(r => r.tabId === tabId)) return fail('Finish the open review first.');
    return new Promise(resolve => {
      const token = crypto.randomUUID();
      const entry = { token, tabId, sender, command, resolve, expires: Date.now() + 240000 };
      reviews.set(token, entry);
      entry.timer = setTimeout(() => finish(entry, expired()), 240000);
      void launch(entry);
    });
  }

  function issueHandle(entry, parameters) {
    const { sender, tabId, command } = entry;
    if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)
        || Object.keys(parameters).length !== command.parameters.length
        || command.parameters.some(({ id, required }) => !Object.hasOwn(parameters, id)
          || typeof parameters[id] !== 'string' || parameters[id].length > 10000
          || (required && !parameters[id]))) throw Error('Invalid inputs.');
    const key = crypto.randomUUID();
    handles.set(key, {
      tabId, url: sender.url, documentId: sender.documentId, workflowId: command.id,
      updatedAt: command.updatedAt, parameters, expires: Date.now() + 60000,
      timer: setTimeout(() => clearHandle(key), 60000),
    });
    return { ok: true, workflowId: command.id, workflowUpdatedAt: command.updatedAt, workflowHandle: key };
  }

  function redeem(msg, sender, workflow) {
    const record = handles.get(msg.workflowHandle);
    clearHandle(msg.workflowHandle);
    if (!record || Date.now() >= record.expires || !isOverlaySender(sender) || sender.frameId !== 0
        || record.tabId !== sender.tab?.id || record.tabId !== msg.tabId
        || record.url !== sender.url || record.documentId !== sender.documentId
        || record.workflowId !== workflow.id || record.workflowId !== msg.workflowId
        || record.updatedAt !== workflow.updatedAt || record.updatedAt !== msg.workflowUpdatedAt) {
      throw Error('Workflow approval expired. Run the command again.');
    }
    return record.parameters;
  }

  async function approve(entry, msg) {
    const { command, tabId } = entry;
    let content;
    switch (command.kind) {
      case 'skip':
        if (agent.isRunning(tabId)) return fail('Wait for the current task to finish.');
        await api.storage.local.set({ askBeforeConsequentialActions: false });
        finish(entry, { ok: true, content: 'Permission prompts turned off.', prompt: command.prompt });
        return { ok: true };
      case 'run':
        if (agent.isRunning(tabId)) return fail('Wait for the current task to finish.');
        finish(entry, issueHandle(entry, msg.parameters));
        return { ok: true };
      case 'importConfig':
        if (typeof msg.json !== 'string' || !msg.json || msg.json.length > MAX_CONFIG_IMPORT_CHARS) {
          return fail('Choose or paste valid configuration JSON.');
        }
        await call(entry, 'import_config', { json: msg.json, replace: command.replace });
        content = command.replace ? 'Settings replaced.' : 'Settings merged.';
        break;
      case 'importWorkflow':
        if (typeof msg.json !== 'string' || new TextEncoder().encode(msg.json).length > MAX_PORTABLE_WORKFLOW_BYTES) {
          return fail('Choose a workflow JSON file up to 1 MB.');
        }
        await call(entry, 'import_saved_workflow', { definition: JSON.parse(msg.json) });
        content = 'Workflow imported.';
        break;
      case 'exportWorkflow': {
        const { workflow } = await call(entry, 'export_saved_workflow', { id: command.id });
        if (workflow.id !== command.id || workflow.updatedAt !== command.updatedAt) return expired();
        return { ok: true, download: { json: JSON.stringify(workflow) } };
      }
      case 'exportConfig': {
        const { json } = await call(entry, 'export_config');
        return { ok: true, download: { json } };
      }
      case 'exportTraces': {
        const { sessionId, markdown, turnCount, truncated, partial } = await call(entry, 'export_traces', { full: command.full });
        if ((!sessionId && !markdown) || turnCount === 0) return fail('No recorded traces for this conversation.');
        return { ok: true, download: { sessionId, markdown, truncated: !!(truncated || partial) } };
      }
    }
    finish(entry, { ok: true, content });
    return { ok: true };
  }

  async function respond(msg, sender) {
    const entry = reviews.get(msg?.token);
    if (!entry || msg.type !== 'WB_OVERLAY_REVIEW' || sender?.id !== api.runtime.id
        || sender.frameId !== 0 || sender.url?.split('#')[0] !== page || !entry.opening) return expired();
    let processing = false;
    try {
      await entry.opening;
      if (entry.popupTab !== sender.tab?.id || entry.popupWindow !== sender.tab.windowId
          || (entry.ready && entry.popupDocument !== sender.documentId)) return expired();
      if (!await sourceLive(entry) || !reviews.has(entry.token)) {
        finish(entry, expired());
        return expired();
      }
      if (msg.step === 'ping') return { ok: true };
      if (entry.busy) return fail('Already processing this request.');
      if (msg.step === 'cancel') {
        finish(entry, cancelled());
        return { ok: true };
      }
      if (msg.step === 'init' && !entry.ready) {
        entry.ready = true;
        entry.popupDocument = sender.documentId;
        return { ok: true, command: entry.command, site: new URL(entry.sender.url).host };
      }
      if (msg.step === 'saved' && entry.downloading) {
        finish(entry, { ok: true, content: msg.truncated ? 'Export saved with omissions.' : 'Export saved.' });
        return { ok: true };
      }
      if (msg.step !== 'approve' || !entry.ready || entry.downloading) return expired();
      processing = true;
      entry.busy = true;
      const result = await approve(entry, msg);
      if (result.download) entry.downloading = true;
      return reviews.has(entry.token) || !result.download ? result : expired();
    } catch {
      return fail('Could not complete this command. Check your input and try again.');
    } finally {
      if (processing) {
        entry.busy = false;
        if (entry.closed) finish(entry, cancelled());
      }
    }
  }
  return { open, respond, redeem };
}
