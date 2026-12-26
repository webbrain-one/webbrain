import { t } from './i18n.js';

const KEY = 'wbSavedPrompts';
const LIMIT = 50;
const NAME_LENGTH = 80;
const TEXT_LENGTH = 8000;
const label = key => t('sp.prompts.' + key);

function element(tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}

function button(text, action, cls) {
  const el = element('button', text, cls);
  el.type = 'button';
  el.addEventListener('click', action);
  return el;
}

async function readPrompts() {
  const data = (await chrome.storage.local.get(KEY))[KEY] || [];
  if (!Array.isArray(data)) throw new Error('Invalid saved prompts');
  return data.slice(0, LIMIT).filter(row =>
    typeof row?.id === 'string' && /^[a-f0-9-]{36}$/i.test(row.id)
    && typeof row.name === 'string' && row.name.trim() && row.name.length <= NAME_LENGTH
    && typeof row.text === 'string' && row.text.trim() && row.text.length <= TEXT_LENGTH);
}

// An editor may have been open in another panel or window. Never overwrite a
// newer edit, silently resurrect a deleted entry or discard a concurrent add.
async function changePrompt(original, replacement) {
  return navigator.locks.request(KEY, async () => {
    const current = await readPrompts();
    if (original) {
      const prior = current.find(row => row.id === original.id);
      if (!prior || prior.name !== original.name || prior.text !== original.text) {
        throw new Error('Prompt changed');
      }
    } else if (current.length >= LIMIT) {
      throw new Error('Prompt library full');
    }
    const next = current.filter(row => row.id !== original?.id);
    if (replacement) next.unshift(replacement);
    if (next.length) await chrome.storage.local.set({ [KEY]: next });
    else await chrome.storage.local.remove(KEY);
    return next;
  });
}

// The library has no provider or run API. Insert only hands a draft back to
// the composer, after the panel rechecks the tab and the draft it owns.
export async function openPromptLibrary({ active, insert, isCommand, toast, query = '' }) {
  if (!active() || document.querySelector('.prompt-library[open]')) return;
  if (chrome.extension?.inIncognitoContext) return toast(label('private'));
  document.querySelector('.prompt-library:not([open])')?.remove();
  const dialog = element('dialog', '', 'prompt-library');
  const title = element('h2', label('title'));
  title.id = 'prompt-library-heading';
  dialog.setAttribute('aria-labelledby', title.id);
  const close = button('×', () => dialog.close(), 'pl-close');
  close.setAttribute('aria-label', t('sp.review.close'));
  const header = element('div', '', 'pl-line');
  header.append(title, close);
  const main = element('div', '', 'pl-main');
  const status = element('p', '', 'pl-status');
  status.setAttribute('role', 'alert');
  dialog.append(header, main, status);
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key === 'Escape' && !event.isComposing) {
      // Search inputs ordinarily consume Escape just to clear the filter.
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.showModal();
  const current = () => dialog.open && active();
  const cancel = () => button(t('sp.plan.cancel'), () => list());
  let rows;
  let busy = false;

  async function commit(original, replacement) {
    if (busy || !current()) return;
    busy = true;
    status.textContent = '';
    try {
      rows = await changePrompt(original, replacement);
      if (!current()) return;
      if (replacement) query = '';
      list();
    } catch {
      status.textContent = label('error');
    } finally {
      busy = false;
    }
  }

  function editor(row) {
    status.textContent = '';
    const form = element('form', '', 'pl-editor');
    const name = element('input');
    const text = element('textarea');
    const nameLabel = element('label', label('name'));
    const textLabel = element('label', label('text'));
    nameLabel.append(name);
    textLabel.append(text);
    name.required = text.required = true;
    name.autocomplete = text.autocomplete = 'off';
    name.maxLength = NAME_LENGTH;
    text.maxLength = TEXT_LENGTH;
    name.value = row?.name || '';
    text.value = row?.text || '';
    const actions = element('div', '', 'pl-line');
    const save = element('button', label('save'), 'pl-primary');
    save.type = 'submit';
    actions.append(cancel(), save);
    form.append(nameLabel, textLabel, actions);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const body = text.value.trim();
      if (!name.value.trim()) return name.focus();
      if (!body || isCommand(body)) {
        status.textContent = label('plain');
        text.focus();
        return;
      }
      void commit(row, { id: row?.id || crypto.randomUUID(), name: name.value.trim(), text: body });
    });
    main.replaceChildren(form);
    name.focus();
  }

  function entry(row) {
    const card = element('article');
    const preview = element('p', row.text, 'pl-preview');
    const actions = element('div', '', 'pl-line');
    const use = button(label('insert'), () => {
      if (!current()) return dialog.close();
      if (isCommand(row.text)) {
        status.textContent = label('plain');
        return;
      }
      dialog.close();
      if (!insert(row.text)) toast(t('sp.perm.skip_hint_draft'));
    }, 'pl-insert');
    const remove = button(label('delete'), () => {
      const confirm = button(label('confirm'), () => commit(row, null), 'pl-confirm');
      actions.replaceChildren(cancel(), confirm);
      confirm.focus();
    });
    actions.append(use, button(label('edit'), () => editor(row)), remove);
    card.append(element('h3', row.name), preview, actions);
    return card;
  }

  function list() {
    status.textContent = '';
    const search = element('input');
    search.type = 'search';
    search.autocomplete = 'off';
    search.placeholder = label('search');
    search.setAttribute('aria-label', label('search'));
    search.value = query;
    const add = button(label('add'), () => editor(), 'pl-primary');
    const tools = element('div', '', 'pl-line');
    const results = element('div', '', 'pl-results');
    tools.append(search, add);
    add.disabled = rows.length >= LIMIT;
    main.replaceChildren(element('p', label('hint')), tools, results);
    if (add.disabled) main.insertBefore(element('p', label('full')), results);
    function filter() {
      query = search.value;
      const term = query.trim().toLocaleLowerCase();
      const matches = rows.filter(row => (row.name + '\n' + row.text).toLocaleLowerCase().includes(term));
      results.replaceChildren(...matches.map(entry));
      if (term && !matches.length) results.append(element('p', label('empty')));
    }
    search.addEventListener('input', filter);
    filter();
    if (rows.length) search.focus();
    else add.focus();
  }

  try {
    rows = await readPrompts();
    if (current()) list();
    else dialog.close();
  } catch {
    status.textContent = label('error');
  }
}
