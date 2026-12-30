function validWorkflowRun({ workflowId, workflowUpdatedAt, workflowParameters, workflowHandle, text, displayQuestion, mode, attachments }) {
  return mode === 'act' && !attachments?.length
    && typeof workflowId === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(workflowId)
    && text === '/workflow --run ' + workflowId && displayQuestion === text
    && Number.isFinite(workflowUpdatedAt) && workflowUpdatedAt > 0
    && (workflowHandle != null
      ? typeof workflowHandle === 'string' && workflowHandle.length > 0 && workflowHandle.length <= 200 && workflowParameters == null
      : workflowParameters && typeof workflowParameters === 'object' && !Array.isArray(workflowParameters)
    && Object.keys(workflowParameters).length <= 50
    && Object.entries(workflowParameters).every(([key, value]) =>
      /^[A-Za-z0-9_-]{1,80}$/.test(key) && typeof value === 'string' && value.length <= 10000));
}

import { parseResearchCommand } from './ui/research-catalog.js';
import { createResearchAction } from './ui/research-commands.js';
import { createResearchReads, recordResearchRead } from './ui/research-sources.js';

// Only the typed draft crosses the overlay boundary. Build the hidden Ask
// prompt, reader options and web-only policy inside the extension worker.
const researchFields = new Set(['type', 'requestId', 'text', 'displayQuestion', 'mode', 'uiMode', 'research']);
function researchRequest(msg, text, sender) {
  const invalid = { error: 'Invalid research command. Use /paper --help or /lit --help.' };
  if (msg.type !== 'WB_OVERLAY_RUN' || msg.research !== true
      || Object.keys(msg).some(key => !researchFields.has(key))
      || (msg.mode !== undefined && msg.mode !== 'ask')
      || (msg.uiMode !== undefined && !['auto', 'ask', 'act'].includes(msg.uiMode))
      || (msg.displayQuestion !== undefined && msg.displayQuestion !== text)) return invalid;
  const parsed = parseResearchCommand(text);
  if (!parsed) return invalid;
  const paper = parsed.command === 'paper';
  const url = paper ? sender.tab.url : '';
  if (paper && (!url || url !== sender.url || !/^https?:\/\//i.test(url))) {
    return { error: 'Open the paper in this tab and try again.' };
  }
  const action = createResearchAction({ ...parsed, pageInfo: { url } });
  if (action.error) return { error: 'Usage: ' + action.error };
  return { command: parsed.command, action };
}

// Firefox asks for a file after upload permission is granted. Check the
// encoded length and padding against the actual file size before dispatch.
function selectedFile({ cancelled, name, mimeType, size, base64 }) {
  if (cancelled === true) return { cancelled: true, reason: 'File selection cancelled' };
  if (!Number.isSafeInteger(size) || size < 1 || size > 25 * 1024 * 1024
      || typeof name !== 'string' || !name.trim() || name.length > 1024 || /[/\\\p{Cc}]/u.test(name)
      || typeof mimeType !== 'string' || mimeType.length > 255 || /\p{Cc}/u.test(mimeType)
      || typeof base64 !== 'string' || base64.length !== Math.ceil(size / 3) * 4
      || /[^a-zA-Z0-9+/=]/.test(base64)) return null;
  const padding = (3 - size % 3) % 3;
  if (base64.indexOf('=') !== (padding ? base64.length - padding : -1)
      || !base64.endsWith('='.repeat(padding))) return null;
  return { name, type: mimeType, size, base64 };
}

// Overlay runs use the same start reservation, cancellation and agent-owned
// recovery registry as the panel. No page-supplied tab, mode or prompt can
// redirect a recovery choice to a different task.
export function createOverlayRuns({
  tabs, states, active, agent, assertIdle, launch, panelVisible,
  isOverlaySender, getOwner, planResolved, clarificationAnswered,
}) {
  // A restored overlay may belong to a new document. Keep the paper URL
  // private and never resume a paper check against a different source.
  const paperUrls = new WeakMap();

  function senderTab(sender) {
    const id = sender?.tab?.id;
    if (!Number.isSafeInteger(id) || id <= 0 || sender.frameId !== 0
        || (sender.documentLifecycle && sender.documentLifecycle !== 'active')
        || (isOverlaySender && !isOverlaySender(sender))) return null;
    return id;
  }

  // A navigation replaces the top-frame script. Only its own GET_STATE can
  // reclaim the still-running turn, never a reply from the previous document.
  function stateForSender(sender) {
    const state = states.get(senderTab(sender));
    if (state) state.documentId = sender.documentId;
    return state;
  }

  // Keep display data only for outstanding interactions. Journal history can
  // include cards resolved by the panel, by a timeout or by a task correction.
  function currentPrompts(tabId) {
    const state = states.get(tabId);
    if (!state?.prompts?.size || !active.has(tabId) || state.handedOffToSidePanel
        || state.aborted || state.runSettled) return [];
    const owner = getOwner(tabId);
    if (!owner?.overlay || owner.cancelled || owner.requestId !== state.requestId) return [];
    const live = agent.activeRunState(tabId);
    if (!live.running) return [];
    const prompts = [];
    for (const [eventType, data] of state.prompts) {
      if (eventType === 'plan_review' && live.pendingPlan?.planId !== data.planId) continue;
      if (eventType === 'upload_picker' && !agent._pendingUploadPickers?.get(tabId)?.has(data.pickerId)) continue;
      if (eventType === 'guard_supervision_notice'
          && (!owner.guardChoiceMessage || live.guardChoiceId !== data.choiceId)) continue;
      if (eventType === 'clarify') {
        const current = live.pendingCurrentClarification;
        if (current) {
          if (current.requestId !== state.requestId || current.clarifyId !== data.clarifyId
              || current.runId !== live.runId) continue;
        } else {
          // A mode question or deterministic workflow can precede a trace.
          // Once the agent captured an authority, its invalidation is final.
          const entry = agent._pendingClarifications?.get(tabId)?.get(data.clarifyId);
          if (!entry || entry.settled || entry.uiCurrentClarification) continue;
        }
      }
      prompts.push({ eventType, data });
    }
    return prompts;
  }

  function respond(msg, sender) {
    const tabId = senderTab(sender);
    const state = states.get(tabId);
    const stale = { ok: false, matched: false, error: 'This prompt is no longer available.' };
    if (!tabId || !state || state.documentId !== sender.documentId || state.requestId !== msg.requestId
        || (msg.tabId != null && msg.tabId !== tabId)) return stale;
    const prompts = currentPrompts(tabId);
    const pending = type => prompts.find(item => item.eventType === type)?.data;
    // Validate and consume the live prompt synchronously. Never forward an
    // overlay message to the general background dispatcher.
    if (msg.action === 'upload_picker_response') {
      if (!msg.pickerId || pending('upload_picker')?.pickerId !== msg.pickerId) return stale;
      // File bytes go straight to the agent, never to the journal or a turn.
      const file = selectedFile(msg);
      if (!file || !agent.submitUploadPickerResponse(tabId, msg.pickerId, file)) return stale;
      state.prompts.delete('upload_picker');
      return { ok: true, matched: true };
    }
    if (msg.action === 'plan_response') {
      const { planId, decision, editedText = '', markdownMode = 'compact' } = msg;
      if (!planId || pending('plan_review')?.planId !== planId || !['approve', 'reject'].includes(decision)
          || typeof editedText !== 'string' || !['compact', 'verbose'].includes(markdownMode)) return stale;
      if (!agent.submitPlanResponse(tabId, planId, decision, editedText, markdownMode)) return stale;
      state.prompts.delete('plan_review');
      planResolved(tabId, state.requestId, { planId, decision });
      return { ok: true, matched: true };
    }
    if (msg.action === 'guard_supervision_response') {
      const { requestId, choiceId, decision } = msg;
      if (!choiceId || pending('guard_supervision_notice')?.choiceId !== choiceId
          || !['disable', 'keep'].includes(decision)) return stale;
      const result = agent.respondToGuardNotice(tabId, { requestId, choiceId, decision });
      if (result.accepted) state.prompts.delete('guard_supervision_notice');
      return { ok: result.accepted, ...result };
    }
    const data = pending('clarify');
    if (!msg.clarifyId || data?.clarifyId !== msg.clarifyId) return stale;
    if (msg.action === 'clarify_input_activity') {
      const update = agent.noteClarifyInputActivity(tabId, data.clarifyId);
      return { ok: !!update, matched: !!update, ...update };
    }
    if (msg.action !== 'clarify_response' || typeof msg.answer !== 'string') return stale;
    const answer = msg.answer.trim();
    const option = data.options?.includes(answer) || data.workflowHealing?.candidates?.some(
      candidate => candidate.id === answer && /^candidate_[0-4]$/.test(answer));
    const text = data.promptKind === 'clarify' && !data.permission && !data.researchEscalation && !data.pendingReconciliation;
    if (!answer || !(msg.source === 'option' && option || msg.source === 'text' && text
        || msg.source === 'manual' && data.pendingReconciliation && option)) return stale;
    const source = data.pendingReconciliation ? 'manual' : msg.source;
    if (!agent.submitClarifyResponse(tabId, data.clarifyId, answer, source)) return stale;
    state.prompts.delete('clarify');
    clarificationAnswered(tabId, data, answer);
    return { ok: true, matched: true };
  }

  function update(tabId, requestId, type, data) {
    const state = states.get(tabId);
    if (!state || state.requestId !== requestId || state.aborted || state.runSettled) return;
    if (state.reads) recordResearchRead(state.reads, type, data, state.research === 'lit');
    const prompts = state.prompts;
    if (type === 'upload_picker' && data?.pickerId && agent._pendingUploadPickers?.get(tabId)?.has(data.pickerId)) {
      prompts.set(type, { pickerId: data.pickerId, selector: data.selector });
    }
    if ((type === 'plan_review' && data?.planId) || (type === 'clarify' && data?.clarifyId)
        || (type === 'guard_supervision_notice' && data?.choiceId)) prompts.set(type, data);
    if (type === 'plan_resolved' && prompts.get('plan_review')?.planId === data?.planId) prompts.delete('plan_review');
    if (type === 'guard_supervision_resolved' && prompts.get('guard_supervision_notice')?.choiceId === data?.choiceId) {
      prompts.delete('guard_supervision_notice');
    }
    if (data?.clarifyId && prompts.get('clarify')?.clarifyId === data.clarifyId) {
      if (type === 'clarify_auto') prompts.delete('clarify');
      if (type === 'clarify_timeout_extended') prompts.set('clarify', { ...prompts.get('clarify'), ...data });
    }
    if (type === 'steering_applied') prompts.clear();
    if (type === 'failure_recovery') state.recovery = data;
    if (type === 'error') state.error = data?.message;
    if (type === 'response_retry') state.error = '';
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
    const tabId = senderTab(sender);
    if (!tabId) return { ok: false, error: 'Overlay unavailable in this frame.' };
    const prev = states.get(tabId);
    const recovering = msg.type === 'WB_OVERLAY_RECOVER';
    const requestId = msg.requestId;
    const attachments = Array.isArray(msg.attachments) ? msg.attachments.slice(0, 6) : [];
    const text = typeof msg.text === 'string' ? msg.text.trim() : '';
    const { workflowId, workflowParameters, workflowUpdatedAt, workflowHandle } = msg;
    if (workflowId != null && (recovering || !validWorkflowRun(msg))) {
      return { ok: false, error: 'Use /workflow --run <id> without attachments.' };
    }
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

    const request = !recovering && msg.research !== undefined ? researchRequest(msg, text, sender) : null;
    if (request?.error) return { ok: false, error: request.error };
    const research = recovering ? prev.research : request?.command;
    if (research && (!recovering || msg.choice === 'retry')) {
      if (agent.selectionGroundingScopes?.has(tabId)) {
        return { ok: false, error: 'Start a new chat to use research commands outside a text selection.' };
      }
      if (recovering && research === 'paper'
          && (sender.tab.url !== paperUrls.get(prev) || sender.tab.url !== sender.url)) {
        return { ok: false, error: 'Return to the original paper to retry this check.' };
      }
    }
    const mode = research ? 'ask' : recovering ? prev.mode : ['auto', 'ask', 'act', 'dev'].includes(msg.mode) ? msg.mode : 'auto';
    const uiMode = recovering ? prev.uiMode : ['auto', 'ask', 'act'].includes(msg.uiMode)
      ? msg.uiMode : (mode === 'dev' ? 'act' : mode);
    const question = recovering ? prev.question
      : (typeof msg.displayQuestion === 'string' && msg.displayQuestion.trim())
        || text || attachments.map(a => a?.name).filter(Boolean).join(', ') || 'Analyze the attached file(s).';
    const turn = { requestId, question, answer: '', createdAt: Date.now() };
    const turns = prev?.turns || [];
    const state = {
      requestId, question, mode, uiMode,
      ...(research ? { research } : {}),
      documentId: sender.documentId, prompts: new Map(),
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
        ...(research && { overlayResearch: research }),
        ...(research === 'lit' && { standaloneChat: true, standaloneWebTools: true }),
        ...(request && {
          text: request.action.prompt,
          ...(request.action.runOptions && { recommendedAction: request.action.runOptions }),
        }),
        ...(!recovering && !request && {
          text: text || 'Analyze the attached file(s).',
          ...(workflowId ? { workflowId, workflowUpdatedAt, ...(workflowHandle ? { workflowHandle } : { workflowParameters }) } : {}),
          ...(msg.foreground === true ? { foreground: true } : {}),
          ...(attachments.length ? { attachments } : {}),
          ...(!workflowId && msg.recommendedAction && typeof msg.recommendedAction === 'object'
            ? { recommendedAction: msg.recommendedAction } : {}),
        }),
      }, sender);
    } catch (error) {
      if (recovering) agent._restoreFailureRecoveryStart(tabId, requestId);
      return { ok: false, error: error.message };
    }
    if (research === 'paper') paperUrls.set(state, sender.tab.url);
    if (research) {
      state.reads = createResearchReads(research === 'paper' ? sender.tab.url : '');
      if (recovering) state.reads.rows.push(...(prev.turns.at(-1)?.sources || []));
      turn.sources = state.reads.rows;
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
    state.prompts.clear();
    if (states.get(tabId) !== state || state.aborted) return { ok: true, aborted: true };
    active.delete(tabId);
    state.runSettled = true;
    const recovery = currentRecovery(tabId, state);
    if (!recovery && state.error) turn.error = state.error;
    // Preserve a partial response and its error together across navigation.
    turn.answer = state.lastAnswer = content === turn.error ? '' : content || recovery?.message || '';
    if (state.handedOffToSidePanel) {
      const tab = await tabs.get(tabId).catch(() => null);
      if (states.get(tabId) !== state || !tab || panelVisible(tab.windowId)) return { ok: true, handedOff: true };
      state.handedOffToSidePanel = false;
    }

    // Deliver only display data, never raw tool results, conversation state
    // or monitoring tokens. The callback and navigation path share one result.
    const outcome = { ok: !turn.error, content: turn.answer, error: turn.error, recovery,
      ...(turn.sources?.length ? { sources: turn.sources } : {}) };
    state.openOverlay = true;
    tabs.sendMessage(tabId, {
      type: 'WB_OVERLAY_RUN_COMPLETE', requestId, ...outcome,
    }, { frameId: 0 }).then(ack => {
      if (ack?.ok) state.openOverlay = false;
    }).catch(() => {}); // A newly loading document will pick it up via GET_STATE.
    return outcome;
  }

  return { run, update, currentRecovery, stateForSender, currentPrompts, respond };
}
