const STAGES = new Set(['publication_audit', 'plan_alignment', 'inference', 'verification', 'planning']);
// The agent sends these fixed messages in English; the panel shows its own translation.
const MESSAGE_KEYS = {
  'browser_interaction/interaction_loop': 'sp.recovery.code.interaction_loop',
  'model/context_window_exceeded': 'sp.recovery.code.context_window_exceeded',
  'model/empty_response': 'sp.recovery.code.empty_response',
  'response_generation/empty_response': 'sp.recovery.code.empty_response',
};

export function failureRecoveryMessage(data = {}, t) {
  const messageKey = MESSAGE_KEYS[`${data.stage}/${data.code}`];
  if (messageKey) return t(messageKey);
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  // Provider JSON belongs in diagnostics, rather than the main recovery copy.
  if (message && !/webbrain-cloud error|\{"error"|Error communicating with LLM/i.test(message)) {
    return message.slice(0, 2000);
  }
  return t(`sp.recovery.stage.${STAGES.has(data.stage) ? data.stage : 'other'}`);
}

export function syncFailureRecoveryMessages(assistantEl) {
  const normalize = value => String(value || '').replace(/\s+/g, ' ').trim();
  const textEl = assistantEl?.querySelector('.message-text');
  const assistantText = normalize(textEl?.innerText || textEl?.textContent);
  for (const card of assistantEl?.querySelectorAll('.failure-recovery-card') || []) {
    const message = card.querySelector('.failure-recovery-message');
    // Keep transcript text for Copy and history; only hide repeated offer copy.
    if (message) message.hidden = !!assistantText && assistantText === normalize(message.textContent);
  }
}

export function createFailureRecoveryCard(data, { document = globalThis.document, t }) {
  if (!data?.recoveryId) return null;
  const card = document.createElement('div');
  card.className = 'failure-recovery-card';
  card.dataset.recoveryId = String(data.recoveryId);
  card.dataset.recoveryStage = String(data.stage || 'inference');
  card.dataset.retryMode = data.retryMode === null ? 'none'
    : ['publication_without_audit', 'action_monitoring_relaxed'].includes(data.retryMode) ? data.retryMode : 'resume';
  card.setAttribute('role', 'alert');

  const message = document.createElement('div');
  message.className = 'failure-recovery-message';
  message.textContent = failureRecoveryMessage(data, t);
  card.appendChild(message);

  if (['publication_without_audit', 'action_monitoring_relaxed'].includes(card.dataset.retryMode)) {
    const note = document.createElement('div');
    note.className = 'failure-recovery-note';
    note.textContent = card.dataset.retryMode === 'action_monitoring_relaxed'
      ? t('sp.recovery.note_monitoring')
      : t('sp.recovery.note_audit');
    card.appendChild(note);
  }
  if (typeof data.diagnostics === 'string' && data.diagnostics.trim()) {
    const details = document.createElement('details');
    details.className = 'failure-recovery-details';
    const summary = document.createElement('summary');
    summary.textContent = t('sp.recovery.details');
    const body = document.createElement('pre');
    body.textContent = data.diagnostics.slice(0, 10000);
    details.append(summary, body);
    card.appendChild(details);
  }

  if (data.retryMode === null) return card;
  const actions = document.createElement('div');
  actions.className = 'failure-recovery-actions';
  for (const [choice, label] of [['give_up', t('sp.recovery.give_up')], ['retry', t('sp.retry')]]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `failure-recovery-action${choice === 'retry' ? ' primary' : ''}`;
    button.dataset.recoveryChoice = choice;
    button.textContent = label;
    actions.appendChild(button);
  }
  const status = document.createElement('div');
  status.className = 'failure-recovery-status';
  status.setAttribute('role', 'status');
  card.append(actions, status);
  return card;
}
