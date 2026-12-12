import { hasSafariAIConsent, safariAIOrigins, safariRecipient, setSafariAIConsent } from '../safari-ai-consent.js';

let openConsent;
export async function confirmSafariRecipient(recipient) {
  if (hasSafariAIConsent(recipient.origin)) return true;
  if (openConsent) return false;
  const dialog = document.createElement('dialog');
  dialog.className = 'feedback-trace-dialog';
  dialog.setAttribute('aria-labelledby', 'safari-data-title');
  const add = (tag, text, parent = dialog) => {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  };
  add('h2', 'Allow this AI destination?').id = 'safari-data-title';
  add('p', recipient.description);
  add('p', recipient.origin);
  if (recipient.origin.startsWith('http://')) {
    add('p', 'This destination is not encrypted: anything you send travels in cleartext on the way there.');
  }
  add('p', 'This destination can receive your prompts, relevant page text, tool results, screenshots and attachments. For tasks on messaging sites, this can include contact names and private messages. This permission also applies to future tasks using this destination, including scheduled tasks you enable.');
  add('p', 'You can revoke access in WebBrain Settings → Advanced. Compass research and training have a separate opt-in.');
  const actions = add('div', '');
  actions.className = 'feedback-trace-actions';
  const cancel = add('button', 'Cancel', actions);
  const allow = add('button', 'Allow this destination', actions);
  for (const button of [cancel, allow]) button.type = 'button';
  const priorFocus = document.activeElement;
  openConsent = dialog;
  try {
    return await new Promise((resolve, reject) => {
      dialog.addEventListener('cancel', event => { event.preventDefault(); resolve(false); });
      cancel.onclick = () => resolve(false);
      allow.onclick = () => {
        try { setSafariAIConsent(recipient.origin, true); resolve(true); } catch (error) { reject(error); }
      };
      dialog.addEventListener('keydown', event => event.stopPropagation());
      document.body.append(dialog);
      dialog.showModal();
      cancel.focus();
    });
  } finally {
    openConsent = null;
    if (dialog.open) dialog.close();
    dialog.remove();
    priorFocus?.focus();
  }
}

export function installSafariConsentSettings(container, getActive) {
  const heading = document.createElement('h3');
  heading.textContent = 'AI data access';
  const list = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  container.append(heading, list, status);
  container.hidden = false;
  const refresh = async () => {
    let active;
    try { active = await getActive(); } catch { /* Other destinations can still be revoked. */ }
    const { approved, pending } = safariAIOrigins();
    const origins = new Set([...(active?.origin ? [active.origin] : []), ...pending, ...approved]);
    list.replaceChildren();
    for (const origin of origins) {
      const row = document.createElement('p');
      const allowed = hasSafariAIConsent(origin);
      const name = document.createElement('span');
      name.textContent = origin + ' ';
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'btn-secondary';
      action.textContent = allowed ? 'Revoke access' : 'Review access';
      action.onclick = async () => {
        try {
          if (allowed) setSafariAIConsent(origin, false);
          else await confirmSafariRecipient(active?.origin === origin ? active : safariRecipient(origin));
          status.textContent = '';
          await refresh();
        } catch (error) { status.textContent = error.message; }
      };
      row.append(name, action);
      list.append(row);
    }
  };
  const update = () => { void refresh().catch(error => { status.textContent = error.message; }); };
  addEventListener('storage', update);
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.providers || changes.activeProvider)) update();
  });
  update();
}

export function configureSafariResearchCopy(root) {
  const description = root.querySelector('[data-i18n-html="st.display.help_improve.desc_html"]');
  if (!description) return;
  description.removeAttribute('data-i18n-html');
  description.textContent = 'Off by default. If you turn this on, WebBrain may retain eligible Compass prompts, page text, model answers, tool calls and task outcomes for evaluation, research and training. Image bytes are excluded. Turning it off opts the current conversation out.';
  const policy = document.createElement('a');
  policy.textContent = 'Privacy policy';
  policy.href = 'https://webbrain.one/privacy';
  policy.target = '_blank';
  policy.rel = 'noopener noreferrer';
  description.append(' ', policy);
}
