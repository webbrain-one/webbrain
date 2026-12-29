import { parseWatchSlashCommand, WATCH_COMMAND_USAGE } from './ui/watch-command.js';
import { validateTaskArgs } from './agent/scheduler.js';
import { visionProviderKind } from './providers/vision-capabilities.js';
import { baseModelNameSniffedVision, isOpenRouterLingVisionModel } from './providers/provider-compatibility.js';

const destructive = new Map([
  ['/scratchpad --clear', () => 'Clear the scratchpad for this conversation?'],
  ['/memory --forget', id => 'Forget saved memory “' + id + '”?'],
  ['/workflow --delete', id => 'Delete saved workflow “' + id + '”?'],
]);
const withValue = new Set(['/scratchpad --append', '/memory --add', '/memory --forget',
  '/workflow --save', '/workflow --delete', '/workflow --run', '/teach --start', '/schedule']);
const withPrompt = new Set(['/btw', '/compact']);
const outOfBand = new Set(['/scratchpad', '/memory', '/progress', '/schedule --list', '/verbose', '/btw',
  '/workflow', '/workflow --save', '/workflow --delete', '/teach', '/teach --start', '/teach --end', '/screenshot']);

const fail = error => ({ ok: false, error });
const answer = content => ({ ok: true, content });
const invalid = () => fail('Invalid command or options. Use /help to see available commands.');

function invocation(text) {
  const [head] = text.split(/\s/, 1);
  let command = head.toLowerCase();
  if (command === '/watch') return { command };
  let payload = text.slice(head.length).trimStart();
  const option = /^--\S+/.exec(payload)?.[0];
  if (option) {
    command += ' ' + option.toLowerCase();
    payload = payload.slice(option.length).trimStart();
  }
  // Like the panel, "--" lets a free-form value begin with dashes.
  if (withValue.has(command) || withPrompt.has(command)) {
    if (payload.startsWith('--')) {
      if (!/^--(?:\s|$)/.test(payload)) return null;
      payload = payload.slice(2).trimStart();
    }
    if (!payload && withValue.has(command)) return null;
  } else if (payload) return null;
  if (destructive.has(command) && (/\s/.test(payload) || payload.length > 200)) return null;
  return { command, payload };
}

function scheduledTask(prompt, options) {
  if (!options || !Number.isInteger(options.after_seconds) || !['ask', 'act'].includes(options.mode)
      || Object.keys(options).some(key => !['after_seconds', 'interval_minutes', 'mode'].includes(key))
      || prompt.length > 8000) return null;
  const schedule = { type: 'once', after_seconds: options.after_seconds };
  if ('interval_minutes' in options) {
    if (!Number.isInteger(options.interval_minutes)) return null;
    schedule.type = 'recurring';
    schedule.interval_minutes = options.interval_minutes;
  }
  const job = { title: prompt.slice(0, 80), prompt, schedule, target: { type: 'current_tab' }, mode: options.mode };
  return validateTaskArgs(job).ok ? job : null;
}

// Match the panel's effective vision state. Only send the changed field back
// to the provider manager, and never return provider settings to the page.
async function toggleVision(call) {
  const { providers, active } = await call('get_providers', { includeSidepanelOnly: true });
  const config = providers?.[active];
  if (!config) return fail('Choose a provider first.');
  const id = config.sourceProviderId || active;
  let enabled;
  if (id === 'ollama' || visionProviderKind(id, config)) {
    enabled = config.visionMode === 'on' || (config.visionMode === 'auto' && config.visionDetection?.supportsVision === true);
  } else if ([id, config.providerName].some(name => name?.toLowerCase() === 'openrouter')) {
    const model = String(config.model || '');
    enabled = config.visionMode === 'on' || (config.visionMode !== 'off'
      && (config.supportsVision ?? (isOpenRouterLingVisionModel(model) || baseModelNameSniffedVision(model.toLowerCase()))));
  } else {
    enabled = !!config.supportsVision;
    await call('update_provider', { providerId: active, config: { supportsVision: !enabled } });
    return answer(enabled ? 'Vision off.' : 'Vision on.');
  }
  await call('update_provider', { providerId: active, config: { visionMode: enabled ? 'off' : 'on' } });
  return answer(enabled ? 'Vision off.' : 'Vision on.');
}

export function createOverlayCommands({ handleMessage, agent, tabs, storage, states, active, windows, runtime }) {
  const pending = new Map();
  tabs.onRemoved?.addListener(tabId => pending.delete(tabId));

  return async function overlayCommand(msg, sender) {
    const tabId = sender?.tab?.id;
    if (!Number.isInteger(tabId) || tabId <= 0 || sender.frameId !== 0
        || msg?.type !== 'WB_OVERLAY_COMMAND' || typeof msg.text !== 'string'
        || typeof msg.requestId !== 'string' || !msg.requestId.trim() || msg.requestId.length > 200
        || states.get(tabId)?.turns?.some(turn => turn.requestId === msg.requestId)) return invalid();
    const text = msg.text.trim();
    const parsed = invocation(text);
    if (!parsed) return invalid();
    const { command, payload } = parsed;
    if (msg.schedule !== undefined && command !== '/schedule') return invalid();
    if (!outOfBand.has(command) && (active.has(tabId) || agent.isRunning(tabId))) {
      return fail('Wait for the current run to finish before using this command.');
    }

    // Only a second, matching request from this document may consume an offer.
    const offer = pending.get(tabId);
    const document = sender.documentId || sender.url;
    if (msg.confirmationId !== undefined) {
      if (!offer || msg.confirmationId !== offer.id || msg.requestId !== offer.requestId
          || document !== offer.document || text !== offer.text || Date.now() >= offer.expires
          || offer.runId !== states.get(tabId)?.requestId) return fail('This confirmation is no longer available.');
      pending.delete(tabId);
    } else if (destructive.has(command)) {
      const id = crypto.randomUUID();
      pending.set(tabId, { id, text, requestId: msg.requestId, document, expires: Date.now() + 60000,
        runId: states.get(tabId)?.requestId });
      return { ok: false, confirm: destructive.get(command)(payload), confirmationId: id };
    }

    // Never spread a content-script message into the background action router.
    async function call(action, fields = {}) {
      const result = await handleMessage({ action, tabId, ...fields }, sender);
      if (!result || result.ok === false || result.success === false) {
        throw new Error(result?.reason || 'failed');
      }
      return result;
    }

    try {
      switch (command) {
        case '/scratchpad': {
          const { body, exists } = await call('get_scratchpad');
          return answer(exists && body && body !== '(empty)' ? body : 'No scratchpad for this conversation yet.');
        }
        case '/scratchpad --append':
          await call('write_scratchpad', { text: payload });
          return answer('Scratchpad updated.');
        case '/scratchpad --clear':
          await call('clear_scratchpad');
          return answer('Scratchpad cleared.');
        case '/memory': {
          const { records } = await call('get_user_memory');
          return answer(records.filter(r => r?.text && !r.archivedAt)
            .map(r => r.id + ' [' + (r.kind || 'preference') + '] ' + r.text).join('\n') || 'No saved user memory yet.');
        }
        case '/memory --add':
          await call('add_user_memory', { text: payload });
          return answer('Saved to user memory.');
        case '/memory --forget':
          await call('delete_user_memory', { id: payload });
          return answer('Memory forgotten.');
        case '/progress': {
          const { rows, counts } = await call('get_progress');
          if (!rows.length) return answer('No progress recorded for this conversation yet.');
          const totals = ['total', 'pending', 'acted', 'processed', 'skipped', 'failed', 'unresolved']
            .filter(key => counts?.[key]).map(key => counts[key] + ' ' + key);
          return answer([totals.join(' · '), ...rows.map(row => '[' + row.status + '] ' + (row.label || row.id))].join('\n').trim());
        }
        case '/compact': {
          const result = await call('compact_conversation');
          if (result.reason === 'busy') return fail('Wait for the current run to finish before compacting.');
          return { ...answer(result.compacted ? 'Conversation compacted.' : 'Nothing to compact yet.'),
            ...(payload && { prompt: payload }) };
        }
        case '/verbose':
        case '/profile': {
          const key = command === '/verbose' ? 'verboseMode' : 'profileEnabled';
          const enabled = !(await storage.get(key))[key];
          await storage.set({ [key]: enabled });
          return answer((key === 'verboseMode' ? 'Verbose mode' : 'Profile') + (enabled ? ' on.' : ' off.'));
        }
        case '/vision':
          return await toggleVision(call);
        case '/teach': {
          const { session } = await call('get_teacher_mode');
          return answer(session?.active ? 'Teaching “' + session.name + '” · ' + session.actionCount + ' actions captured.'
            : 'Teacher mode is not active.');
        }
        case '/teach --start':
          await call('start_teacher_mode', { name: payload });
          return answer('Teaching “' + payload + '”. Perform the workflow, then use /teach --end.');
        case '/teach --end':
        case '/workflow --save': {
          const result = command === '/teach --end' ? await call('end_teacher_mode')
            : await call('save_latest_workflow', { name: payload });
          return answer(['Saved workflow “' + result.workflow.name + '” (' + result.workflow.id + ').',
            ...(result.warnings || [])].join('\n'));
        }
        case '/workflow': {
          const { workflows } = await call('list_saved_workflows');
          return answer(workflows.map(w => w.id + ' · ' + w.name + ' · ' + (w.steps?.length || 0) + ' steps').join('\n')
            || 'No saved workflows yet.');
        }
        case '/workflow --run': {
          if (!/^[A-Za-z0-9_-]{1,80}$/.test(payload)) return invalid();
          const { workflow } = await call('get_saved_workflow', { id: payload });
          // Prompt for inputs before launching any step. Keep the stored
          // actions and targets in the background.
          const { id, name, updatedAt, parameters } = workflow;
          // Host pages may observe keyboard events from the in-page form.
          if (parameters.some(param => param.sensitive)) return { ok: true, action: 'panel' };
          return { ok: true, workflow: { id, name, updatedAt, parameters: parameters.map(
            ({ id, label, required, sensitive }) => ({ id, label, required, sensitive })) } };
        }
        case '/workflow --delete':
          await call('delete_saved_workflow', { id: payload });
          return answer('Deleted workflow “' + payload + '”.');
        case '/schedule --list': {
          const { jobs } = await call('list_scheduled_jobs');
          return answer(jobs.map(job => [job.status, job.title, job.nextRunAt].filter(Boolean).join(' · ')).join('\n')
            || 'No scheduled tasks for this tab.');
        }
        case '/schedule': {
          const job = scheduledTask(payload, msg.schedule);
          if (!job) return fail('Check the prompt, start time and repeat interval.');
          const result = await call('create_scheduled_job', { job });
          return result.scheduledAt ? answer('Scheduled “' + job.title + '” for ' + result.scheduledAt + '.')
            : fail('Could not schedule this task.');
        }
        case '/watch': {
          const watch = parseWatchSlashCommand(text);
          if (!watch.ok || watch.prompt.length > 8000) return fail(WATCH_COMMAND_USAGE);
          const result = await call('create_watch_job', { watch: {
            prompt: watch.prompt, keep: watch.keep, interval_seconds: watch.intervalSeconds,
            beep: watch.beep, beep_style: watch.beepStyle,
          } });
          if (!result.scheduledAt) return fail('Could not create this watch.');
          return answer(result.deduped ? 'This watch already exists.' : 'Watching this page every ' + watch.intervalSeconds + ' seconds.');
        }
        case '/screenshot':
        case '/screenshot --full-page':
        case '/screenshot --full-screen': {
          const before = await tabs.get(tabId);
          if (!before?.active) return fail('Switch back to this tab to capture it.');
          const action = command === '/screenshot' ? 'capture_viewport_screenshot' : 'capture_full_page_screenshot';
          const capture = await call(action);
          if (capture.redactionUnavailable) return fail('Screenshot redaction could not scan this page.');
          const after = await tabs.get(tabId);
          if (!capture.dataUrl || !after?.active || before.windowId !== after.windowId || before.url !== after.url) {
            return fail('The tab changed during capture. Try /screenshot again.');
          }
          const { dataUrl, redactionSnapshotReady, redactionSnapshot, modelRedactionReady, modelDataUrl, captureBounds } = capture;
          return { ok: true, dataUrl, redactionSnapshotReady, redactionSnapshot, modelRedactionReady, modelDataUrl, captureBounds };
        }
        case '/btw': {
          // The standalone composer also parses slash commands on startup.
          if (/^\/|\s\/(?:record|screenshot)(?:\s+--save-as\b.*)?$/i.test(payload)) return invalid();
          const url = new URL(runtime.getURL('src/ui/sidepanel.html'));
          url.search = new URLSearchParams({ mode: 'ask', standalone: 'true', btw: '1', forkFromTabId: tabId,
            ...(payload && { prompt: payload }) });
          await windows.create({ type: 'popup', url: url.href, width: 580, height: 640 });
          return answer('Opened a separate Ask window.');
        }
        default: return invalid();
      }
    } catch (error) {
      // Do not echo raw provider errors or storage data into the page.
      if (error?.message === 'invalid_or_sensitive') return fail('That note is empty or may contain a secret.');
      if (error?.message === 'not_found') return fail('No saved item has that ID.');
      if (error?.message === 'no_trace') return fail('Complete a traced task before saving a workflow.');
      return fail('Could not complete ' + command + '.');
    }
  };
}
