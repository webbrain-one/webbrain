import { t, applyDOMTranslations } from './i18n.js';
import { PROXY_PROVIDERS } from '../network/proxy-providers.js';
import { changeProxy, readProxy, watchProxy } from './proxy-control.js';

const api = globalThis.browser?.runtime?.sendMessage ? browser : chrome;
const card = document.getElementById('proxy-card');
const template = document.getElementById('proxy-provider');
const status = document.getElementById('proxy-status');
const error = document.getElementById('proxy-error');
const disable = document.getElementById('proxy-disable');
let state = {};
let busy = false;
let revision = 0;

const rows = PROXY_PROVIDERS.map(provider => {
  const form = template.content.firstElementChild.cloneNode(true);
  form.dataset.proxyProvider = provider.id;
  form.querySelector('a').href = provider.url;
  const img = form.querySelector('img');
  img.src = `../../icons/sponsors/${provider.id}.png`;
  img.alt = provider.name;
  const name = form.querySelector('h4');
  name.id = 'proxy-' + provider.id;
  name.textContent = provider.name;
  form.setAttribute('aria-labelledby', name.id);
  form.querySelector('code').textContent = `${provider.scheme}://${provider.host}`;
  if (provider.scheme !== 'http') form.querySelector('p').remove();
  const port = form.querySelector('input');
  port.id = name.id + '-port';
  port.value = provider.port;
  form.querySelector('label').htmlFor = port.id;
  const use = form.querySelector('button');
  use.dataset.i18nParams = JSON.stringify({ provider: provider.name });
  port.addEventListener('input', render);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!use.disabled) save({ id: provider.id, port: port.valueAsNumber });
  });
  applyDOMTranslations(form);
  card.append(form);
  return { provider, port, use };
});

function render() {
  const { selection, blocked } = state;
  const current = rows.find(row => row.provider.id === selection?.id);
  status.textContent = blocked ? t('st.proxy.blocked')
    : current ? t('st.proxy.active', { provider: current.provider.name, port: selection.port })
    : selection === null ? t('st.proxy.off') : '';
  status.classList.toggle('active', !!current);
  error.textContent = state.error ? t('st.proxy.' + state.error) : '';
  // A higher-priority setting can mask our override. Let users clear it
  // before the other extension or browser policy releases control.
  disable.hidden = selection === null;
  disable.disabled = busy;
  for (const row of rows) {
    row.port.disabled = busy || !!blocked;
    row.use.disabled = busy || !!blocked || (row === current && row.port.valueAsNumber === selection.port);
  }
}

function display(result) {
  const next = result.selection;
  if (next && (next.id !== state.selection?.id || next.port !== state.selection?.port)) {
    const row = rows.find(row => row.provider.id === next.id);
    if (row) row.port.value = next.port;
  }
  state = result;
  render();
}

async function refresh() {
  if (busy) return;
  const request = ++revision;
  const result = await readProxy(api).catch(() => ({ error: 'error' }));
  if (request === revision) display(result);
}

async function save(selection) {
  if (busy) return;
  ++revision;
  busy = true;
  render();
  let result = await changeProxy(api, selection).catch(() => ({ error: 'error' }));
  // A failed edit may coincide with a permission or policy change.
  if (result.error && !('selection' in result)) {
    const actual = await readProxy(api).catch(() => state);
    result = { ...actual, error: result.error };
  }
  busy = false;
  display(result);
}

disable.addEventListener('click', () => save(null));
document.addEventListener('wb-locale-changed', render);
watchProxy(api, refresh);
refresh();
