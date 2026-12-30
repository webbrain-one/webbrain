const api = globalThis.browser || chrome;
const token = location.hash.slice(1);
const byId = id => document.getElementById(id);
const confirmButton = byId('confirm');
const cancelButton = byId('cancel');
const fields = byId('fields');
let heartbeat;
let readInput = async () => ({});
let download;

const send = (step, data = {}) =>
  api.runtime.sendMessage({ type: 'WB_OVERLAY_REVIEW', token, step, ...data });

function field(label, tag, attributes) {
  const row = document.createElement('label');
  row.textContent = label;
  const input = Object.assign(document.createElement(tag), { autocomplete: 'off', spellcheck: false }, attributes);
  row.append(input);
  fields.append(row);
  return input;
}

function present(command) {
  const { kind, name, replace, full, file, prompt } = command;
  const [title, details, button] = {
    exportConfig: ['Save a settings backup?', 'The JSON file contains plaintext API keys and private settings. Save it somewhere only you can access.', 'Choose location'],
    exportTraces: [full ? 'Save full traces?' : 'Save conversation traces?',
      full ? 'The JSON file may include screenshots and detailed activity from this conversation.'
        : 'The Markdown file contains recorded activity and may include private page content.', 'Choose location'],
    exportWorkflow: ['Export workflow?', 'Save “' + name + '” as a portable JSON file.', 'Choose location'],
    importWorkflow: ['Import workflow?', 'Choose a WebBrain workflow file you trust. Importing saves it for future use.', 'Import workflow'],
    importConfig: replace
      ? ['Replace settings?', 'This replaces your settings and removes providers missing from the backup. Only use a file or JSON from a trusted source.', 'Replace settings']
      : ['Merge settings?', 'Matching settings and providers will be updated. Other providers will be kept. Only use JSON you trust.', 'Merge settings'],
    run: ['Run “' + name + '”?', 'WebBrain will use these values to perform this workflow on the original tab. Verify the site before continuing.', 'Run workflow'],
    skip: ['Turn off permission prompts?', 'WebBrain will stop asking before consequential actions across all tabs. This stays off until you turn it back on in Settings.', 'Turn off prompts'],
  }[kind];
  byId('title').textContent = title;
  byId('details').textContent = details;
  confirmButton.textContent = button;
  confirmButton.classList.toggle('danger', kind === 'skip' || replace === true);
  if (kind === 'skip' && prompt) field('Follow-up prompt', 'textarea', { value: prompt, readOnly: true });
  if (kind === 'importWorkflow' || file) {
    const picker = field('JSON file', 'input', { type: 'file', accept: '.json,application/json', required: true });
    readInput = async () => {
      const source = picker.files[0];
      if (!source || source.size > (kind === 'importWorkflow' ? 1024 * 1024 : 10000000)) {
        throw Error('Choose a smaller JSON file.');
      }
      return { json: await source.text() };
    };
  } else if (kind === 'importConfig') {
    const area = field('Settings JSON', 'textarea', { value: command.json, required: true, maxLength: 10000000 });
    readInput = async () => ({ json: area.value });
  } else if (kind === 'run') {
    const inputs = command.parameters.map(p => [p.id, field(p.label || p.id, 'input', {
      type: p.sensitive ? 'password' : 'text', required: p.required, maxLength: 10000,
    })]);
    readInput = async () => ({ parameters: Object.fromEntries(inputs.map(([id, input]) => [id, input.value])) });
  }
  confirmButton.disabled = false;
}

async function saveFile(data, kind) {
  // Full trace exports can exceed the runtime message limit. Read the
  // retained screenshots here, on the extension origin that owns IndexedDB.
  if (data.sessionId) {
    const [store, { exportRecordedSession }] = await Promise.all([
      import('../trace/recorder.js'), import('../trace/session-export.js'),
    ]);
    const result = await exportRecordedSession(store, data.sessionId, api.runtime.getManifest().version);
    if (!result.turnCount) throw Error('No recorded traces for this conversation.');
    data = { json: result.json, truncated: result.recordingTruncated };
  }
  const prefix = { exportTraces: 'traces', exportConfig: 'config', exportWorkflow: 'workflow' }[kind];
  const filename = 'webbrain-' + prefix + '-' + Date.now() + (data.json ? '.json' : '.md');
  const blob = new Blob([data.json || data.markdown], { type: data.json ? 'application/json' : 'text/markdown' });
  const url = URL.createObjectURL(blob);
  try {
    const id = await api.downloads.download({ url, filename, saveAs: true });
    if (!Number.isInteger(id)) throw Error('No download selected.');
    return await send('saved', { truncated: !!data.truncated });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function dismiss() {
  clearInterval(heartbeat);
  fields.replaceChildren();
  window.close();
}
cancelButton.addEventListener('click', async e => {
  if (!e.isTrusted) return;
  try { await send('cancel'); } finally { dismiss(); }
});

async function init() {
  const result = await send('init');
  if (!result?.ok) throw Error();
  byId('site').textContent = result.site;
  present(result.command);
  // Keep the worker awake while the user reads the review. The worker
  // enforces an absolute timeout regardless of these liveness checks.
  heartbeat = setInterval(async () => {
    try { if ((await send('ping'))?.ok) return; } catch {}
    dismiss();
  }, 15000);
  confirmButton.addEventListener('click', async e => {
    if (!e.isTrusted || confirmButton.disabled) return;
    if ([...fields.querySelectorAll('input, textarea')].some(input => !input.reportValidity())) return;
    confirmButton.disabled = cancelButton.disabled = true;
    byId('error').textContent = '';
    try {
      let response;
      if (!download) {
        const input = await readInput();
        response = await send('approve', input);
        if (response?.download) download = response.download;
      }
      if (download) response = await saveFile(download, result.command.kind);
      if (response?.ok) return dismiss();
      byId('error').textContent = response?.error || 'This review is no longer available.';
    } catch {
      byId('error').textContent = 'Could not complete the command. Check your selection and try again.';
    }
    confirmButton.disabled = cancelButton.disabled = false;
  });
}
init().catch(() => {
  byId('error').textContent = 'This review is no longer available. Run the command again.';
});
