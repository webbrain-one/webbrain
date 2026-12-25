// Overlay runs use the same start reservation, cancellation and agent-owned
// recovery registry as the panel. No page-supplied tab, mode or prompt can
// redirect a recovery choice to a different task.
export function createOverlayRuns({ tabs, states, active, agent, assertIdle, launch, panelVisible }) {
  function update(tabId, requestId, type, data) {
    const state = states.get(tabId);
    if (!state || state.requestId !== requestId || state.aborted || state.runSettled) return;
    if (type === 'failure_recovery') state.recovery = data;
    if (type === 'error') state.error = data?.message;
    if (type === 'run_mode' && ['act', 'dev'].includes(data?.mode)) state.mode = data.mode;
    if (type === 'tool_call' && data?.name) {
      state.statusLabel = `Running ${String(data.name).replace(/_/g, ' ')}…`;
    }
    if (!active.has(tabId)) return;
    tabs.sendMessage(tabId, {
      type: 'WB_OVERLAY_AGENT_UPDATE', requestId, eventType: type, data,
    }, { frameId: 0 }).catch(() => {});
  }

  function currentRecovery(tabId, state) {
    const offer = state?.recovery;
    if (!offer || offer.retryMode === null) return offer || null;
    const pending = agent._pendingFailureRecoveryForUi(tabId);
    return pending?.recoveryId === offer.recoveryId ? pending : null;
  }

  async function run(msg, sender) {
    const tabId = sender?.tab?.id;
    if (!tabId || sender.frameId !== 0) return { ok: false, error: 'Overlay unavailable in this frame.' };
    const prev = states.get(tabId);
    const recovering = msg.type === 'WB_OVERLAY_RECOVER';
    const requestId = msg.requestId;
    const attachments = Array.isArray(msg.attachments) ? msg.attachments.slice(0, 6) : [];
    const text = typeof msg.text === 'string' ? msg.text.trim() : '';
    if (recovering) {
      if (!prev?.runSettled || prev.aborted || prev.handedOffToSidePanel
          || prev.requestId !== msg.failedRequestId || !msg.recoveryId
          || prev.recovery?.recoveryId !== msg.recoveryId || prev.recovery.retryMode === null
          || !['retry', 'give_up'].includes(msg.choice)) {
        return { ok: false, error: 'This recovery is no longer available.' };
      }
    } else if (!text && !attachments.length) {
      return { ok: false, error: 'Enter a question or attach a file.' };
    }
    if (typeof requestId !== 'string' || !requestId || requestId.length > 200
        || prev?.turns?.some(turn => turn.requestId === requestId)) {
      return { ok: false, error: 'Invalid overlay request.' };
    }

    const mode = recovering ? prev.mode : ['auto', 'ask', 'act', 'dev'].includes(msg.mode) ? msg.mode : 'auto';
    const uiMode = recovering ? prev.uiMode : ['auto', 'ask', 'act'].includes(msg.uiMode)
      ? msg.uiMode : (mode === 'dev' ? 'act' : mode);
    const question = recovering ? prev.question
      : (typeof msg.displayQuestion === 'string' && msg.displayQuestion.trim())
        || text || attachments.map(a => a?.name).filter(Boolean).join(', ') || 'Analyze the attached file(s).';
    const turn = { requestId, question, answer: '', createdAt: Date.now() };
    const turns = prev?.turns || [];
    const state = {
      requestId, question, mode, uiMode,
      statusLabel: mode === 'act' ? 'Inspecting page…' : (mode === 'auto' ? 'Thinking…' : 'Reading page…'),
      lastAnswer: '', openOverlay: false, aborted: false, handedOffToSidePanel: false, runSettled: false,
      turns: [...(recovering ? turns.slice(0, -1) : turns.slice(-19)), turn],
    };

    // Reserve synchronously, before the first await. Stop can then cancel a
    // provider still starting up. Retry replaces the failed turn in place.
    let task;
    try {
      if (recovering) {
        assertIdle(tabId);
        const result = agent.requestFailureRecovery(tabId, msg.recoveryId, msg.choice, requestId);
        if (!result?.ok) return result;
        if (msg.choice === 'give_up' || !result.continue) {
          prev.recovery = null;
          return result;
        }
      }
      task = launch(recovering ? 'continue' : 'chat', {
        tabId, requestId, mode,
        ...(!recovering && {
          text: text || 'Analyze the attached file(s).',
          ...(attachments.length ? { attachments } : {}),
          ...(msg.recommendedAction && typeof msg.recommendedAction === 'object'
            ? { recommendedAction: msg.recommendedAction } : {}),
        }),
      }, sender);
    } catch (error) {
      if (recovering) agent._restoreFailureRecoveryStart(tabId, requestId);
      return { ok: false, error: error.message };
    }
    states.set(tabId, state);
    active.add(tabId);
    let content = '';
    try {
      const result = await task;
      content = typeof result?.content === 'string' ? result.content : '';
    } catch (error) {
      state.error = error?.message || String(error);
    }
    if (states.get(tabId) !== state || state.aborted) return { ok: true, aborted: true };
    active.delete(tabId);
    state.runSettled = true;
    const recovery = currentRecovery(tabId, state);
    turn.answer = state.lastAnswer = content || recovery?.message || '';
    if (!turn.answer && state.error) turn.error = state.error;
    if (state.handedOffToSidePanel) {
      const tab = await tabs.get(tabId).catch(() => null);
      if (states.get(tabId) !== state || !tab || panelVisible(tab.windowId)) return { ok: true, handedOff: true };
      state.handedOffToSidePanel = false;
    }

    // Deliver only display data, never raw tool results, conversation state
    // or monitoring tokens. The callback and navigation path share one result.
    const outcome = { ok: !turn.error, content: turn.answer, error: turn.error, recovery };
    state.openOverlay = true;
    tabs.sendMessage(tabId, {
      type: 'WB_OVERLAY_RUN_COMPLETE', requestId, ...outcome,
    }, { frameId: 0 }).then(ack => {
      if (ack?.ok) state.openOverlay = false;
    }).catch(() => {}); // A newly loading document will pick it up via GET_STATE.
    return outcome;
  }

  return { run, update, currentRecovery };
}
