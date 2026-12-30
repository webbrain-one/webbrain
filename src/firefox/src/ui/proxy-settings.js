import { t, getLocale, applyDOMTranslations } from './i18n.js';
import { PROXY_COUNTRIES, PROXY_PROVIDERS, normalizeProxySelection } from '../network/proxy-providers.js';
import { proxyApi as api, requestProxyAccess } from './proxy-control.js';

const card = document.getElementById('proxy-card');
const template = document.getElementById('proxy-provider');
const status = document.getElementById('proxy-status');
const error = document.getElementById('proxy-error');
const disable = document.getElementById('proxy-disable');
let state = {};
let busy = false;
let revision = 0;

function countries(select) {
  const current = select.value;
  const names = new Intl.DisplayNames([getLocale()], { type: 'region' });
  const choices = PROXY_COUNTRIES.map(code => new Option(names.of(code) || code, code));
  choices.sort((a, b) => a.text.localeCompare(b.text, getLocale()));
  select.replaceChildren(new Option(t('st.proxy.auto'), ''), ...choices);
  select.value = current;
}

async function loadTasks(row, selected = row.fields.taskScope.value) {
  const { taskScope, taskOnly } = row.fields;
  taskScope.hidden = !taskOnly.checked;
  if (taskScope.hidden) return;
  const generation = row.loading = Symbol();
  render();
  const list = action => api.runtime.sendMessage({ target: 'background', action, all: true }).catch(() => null);
  const [tabs, workflows, schedule] = await Promise.all([
    api.tabs.query({}).catch(() => []), list('list_saved_workflows'), list('list_scheduled_jobs'),
  ]);
  if (generation !== row.loading) return;
  const options = tabs.filter(tab => !tab.incognito && /^https?:/.test(tab.url)).map(tab =>
    new Option('#' + tab.id + ' · ' + new URL(tab.url).hostname, 'tab:' + tab.id));
  taskScope.replaceChildren(new Option(t('st.proxy.any_tab'), ''), ...options);
  function group(label, items, prefix) {
    if (!items?.length) return;
    const group = document.createElement('optgroup');
    group.label = label;
    for (const item of items) group.append(new Option(item.name || item.title || item.id, prefix + item.id));
    taskScope.append(group);
  }
  group(t('sp.workflows.title_html').replace(/<\/?strong>/g, ''), workflows?.workflows, 'workflow:');
  group(t('st.display.scheduled_tasks.label'), schedule?.jobs, 'job:');
  // A closed tab or deleted task must never silently expand to all runs.
  taskScope.value = selected;
  if (selected && !taskScope.value) taskScope.add(new Option(selected, selected, false, true));
  row.loading = null;
  render();
}

const rows = PROXY_PROVIDERS.map(provider => {
  const form = template.content.firstElementChild.cloneNode(true);
  form.dataset.proxyProvider = provider.id;
  const name = form.querySelector('a');
  name.href = provider.url;
  name.id = 'proxy-' + provider.id;
  name.textContent = provider.name;
  form.setAttribute('aria-labelledby', name.id);
  form.querySelector('code').textContent = `${provider.scheme}://${provider.host}`;
  if (provider.scheme !== 'http') form.querySelector('.proxy-endpoint p').remove();
  for (const field of form.querySelectorAll('.field')) {
    const input = field.querySelector('input,select');
    input.id = name.id + '-' + input.name;
    field.querySelector('label').htmlFor = input.id;
  }
  const fields = form.elements;
  fields.port.value = provider.port;
  countries(fields.country);
  const use = form.querySelector('button[type=submit]');
  const test = form.querySelector('button[type=button]');
  const output = form.querySelector('output');
  const row = { provider, form, fields, use, test, output };
  use.dataset.i18nParams = JSON.stringify({ provider: provider.name });
  fields.taskOnly.addEventListener('change', () => loadTasks(row));
  form.addEventListener('input', () => {
    output.textContent = '';
    render();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!use.disabled) submit(row, false);
  });
  test.addEventListener('click', () => {
    if (form.reportValidity()) submit(row, true);
  });
  applyDOMTranslations(form);
  card.append(form);
  return row;
});

function render() {
  const { selection, blocked } = state;
  const current = rows.find(row => row.provider.id === selection?.id);
  status.textContent = blocked ? t('st.proxy.blocked')
    : current && !state.active && !selection.taskOnly ? t('st.proxy.error')
    : current ? t(!state.active ? 'st.proxy.waiting' : 'st.proxy.active',
      { provider: current.provider.name, port: selection.port })
    : selection === null ? t('st.proxy.off') : '';
  status.classList.toggle('active', !!state.active);
  error.textContent = state.error ? t('st.proxy.' + state.error) : '';
  disable.hidden = !selection;
  disable.disabled = busy;
  for (const row of rows) {
    const { username, password } = row.fields;
    const saved = current === row && selection.hasPassword && selection.username === username.value.trim();
    password.placeholder = saved ? t('st.proxy.saved') : '';
    row.form.querySelector('.proxy-cache').hidden = !username.value;
    for (const field of row.form.querySelectorAll('input, select, button')) field.disabled = busy || !!blocked || !!row.loading;
  }
}

function display(result) {
  const next = result.selection;
  if (JSON.stringify(state.selection) !== JSON.stringify(next)) {
    for (const row of rows) {
      const fields = row.fields;
      row.output.textContent = '';
      if (row.provider.id === state.selection?.id) {
        fields.password.value = fields.username.value = '';
        fields.country.value = '';
      }
      if (row.provider.id !== next?.id) continue;
      fields.port.value = next.port;
      fields.username.value = next.username;
      fields.password.value = '';
      fields.country.value = next.country;
      fields.domains.value = next.domains.join(', ');
      fields.taskOnly.checked = next.taskOnly;
      loadTasks(row, next.tabId == null ? next.taskId || '' : 'tab:' + next.tabId);
    }
  }
  state = result;
  render();
}

function request(args = {}) {
  return api.runtime.sendMessage({ target: 'background', action: 'browser_proxy', ...args });
}

async function refresh() {
  if (busy) return;
  const requestId = ++revision;
  const result = await request().catch(() => null);
  if (requestId === revision) display(result?.ok ? result : { error: 'error' });
}

async function submit(row, test) {
  if (busy) return;
  const { fields, output } = row;
  const selection = {
    id: row.provider.id, port: fields.port.valueAsNumber,
    username: fields.username.value.trim(), password: fields.password.value,
    country: fields.country.value, domains: fields.domains.value,
    taskOnly: fields.taskOnly.checked,
  };
  const scope = fields.taskScope.value;
  if (selection.taskOnly && scope) {
    if (scope.startsWith('tab:')) selection.tabId = Number(scope.slice(4));
    else selection.taskId = scope;
  }
  if (!selection.password && state.selection?.hasPassword && state.selection.id === selection.id
      && selection.username === state.selection.username) selection.keepPassword = true;
  output.classList.remove('fail');
  output.textContent = test ? t('st.providers.testing') : '';
  if (!normalizeProxySelection({ ...selection, password: selection.keepPassword ? '*' : selection.password })) {
    output.classList.add('fail');
    output.textContent = t('st.proxy.invalid');
    return;
  }
  await change({ selection, test }, row);
}

async function change(args, row) {
  if (busy) return;
  ++revision;
  state.error = '';
  busy = true;
  render();
  let result;
  try {
    // Firefox requires a direct user gesture for optional permissions.
    result = args.selection && !await requestProxyAccess(args.selection)
      ? { error: 'denied' } : await request(args);
  } catch { result = null; }
  busy = false;
  if (!result?.ok) {
    const key = ['denied', 'invalid', 'test_failed', 'blocked', 'cache'].includes(result?.error) ? result.error : 'error';
    if (row) {
      row.output.classList.add('fail');
      row.output.textContent = t('st.proxy.' + key);
    }
    if (!row) state.error = key;
  } else if (args.test) {
    row.output.textContent = t('st.proxy.ip', { ip: result.ip });
  } else {
    if (row) row.fields.password.value = '';
    display(result);
  }
  render();
}

disable.addEventListener('click', () => change({ selection: null }));
document.addEventListener('wb-locale-changed', () => {
  for (const row of rows) {
    countries(row.fields.country);
    loadTasks(row);
    row.output.textContent = '';
  }
  render();
});
api.runtime.onMessage?.addListener(message => {
  if (message.target === 'proxy-settings') refresh();
});
api.proxy?.settings?.onChange?.addListener(refresh);
refresh();
