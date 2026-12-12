import { withCompletionTimeout } from './completion-verifier.js';

// A pause may keep the plan, never a grant, previous proof or a decision to
// perform an action. Only the scheduler and the app's planner can issue the
// two halves of this hand-off. Nothing is recovered from tool arguments.
const plans = new WeakMap();
export const resumePlanKey = tabId => 'agentResumePlan:' + tabId;

export function bindResumePlan(guard, gate, options, mode) {
  if (!guard.enabled || mode !== 'act' || !gate.resumablePlan || !guard.approvedPlanAnchor
      || !guard.conversationId || !guard.siteWorkflowUrl || guard.siteWorkflow || guard.conditionalSiteWorkflow
      || guard.messaging || guard.draftRecipients || guard.requiresDownload || guard.requiredSchedulingTool
      || guard.steeringPriorSubmission || gate.responseLanguageApprovedPlanOverride || gate.responseOnly
      || gate.progressLedgerPolicy === 'enabled' || gate.expectedItems?.length || gate.progressAction
      || options.cloudRun || options.trustedContinuation || options.steeringRevision != null
      || options.sourceGrounding || options.traceAttachments?.length || options.plannerCardAnswered
      || (options.scheduledRun && !gate.reusedPlan)) return;
  // Whitelist the fields that determine this task's obligations. Never
  // serialize the execution guard, counters, receipts, or permission choices.
  const { requiresStateChange, requiresSubmission, readScope, deliverables, multipleDeliverables,
    allowsPlannerShapedResult, allowsAppStateToolEvidence } = guard;
  const { responseLanguagePolicy, progressLedgerPolicy } = gate;
  plans.set(guard, { requiresStateChange, requiresSubmission, readScope, deliverables: [...deliverables],
    multipleDeliverables, allowsPlannerShapedResult, allowsAppStateToolEvidence,
    responseLanguagePolicy, progressLedgerPolicy });
}

// Runs in the extension's isolated world. Dynamic status text is expected to
// change while waiting. A replacement document, account or subject is not.
function resumeSubject() {
  if (document.readyState === 'loading' || !document.body || !performance.timeOrigin) return null;
  for (const node of document.querySelectorAll('input[type=password], dialog[open], [aria-modal=true]')) {
    if (node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden') return null;
  }
  return {
    url: location.href, originTime: performance.timeOrigin, title: document.title,
    heading: document.querySelector('main h1, [role=main] h1, h1')?.textContent?.trim().slice(0, 512) || '',
    canonical: document.querySelector('link[rel=canonical]')?.href || '',
    account: document.querySelector('meta[name=user-login]')?.content || '',
    revision: document.querySelector('input[name=head_sha], input[name=expected_head_oid]')?.value || '',
  };
}

async function subject(api, tabId, url, signal) {
  if (!/^https?:\/\//.test(url)) return null;
  // A sleeping tab or stalled document cannot hold the alarm's result open.
  const frames = await withCompletionTimeout(() => api.scripting.executeScript({
    target: { tabId, frameIds: [0] }, func: resumeSubject,
  }), signal, 1500);
  const page = frames?.find(frame => frame.frameId === 0)?.result;
  return page?.url === url && page.originTime && page.title ? page : null;
}

function identity(agent, tabId, resumeTaskId, page, planText, jobId, contract) {
  const messages = agent.conversations.get(tabId) || [];
  const task = agent._activeTaskBinding(messages);
  const conversation = agent.conversationIds.get(tabId);
  if (!conversation || !task.text || !resumeTaskId || task.pinnedIndices.length !== 1
      || messages[task.taskIndex]?.webbrainResumeTaskId !== resumeTaskId
      || agent._hasPendingSteering(tabId) || agent._checkAbort(tabId) || agent.strictSecretMode
      || agent.selectionGroundingScopes.has(tabId) || agent._plannerMode() !== 'try') return null;
  const pinned = agent._scratchpadApprovedPlanRanges(messages[agent._findScratchpadIndex(messages)]).at(-1)?.text;
  if (!pinned || !planText || pinned !== planText.trim()) return null;
  return agent._sha256TextSync(JSON.stringify([tabId, conversation, resumeTaskId, task.text, pinned, page, jobId, contract]));
}

export async function saveResumePlan(api, agent, tabId, resumeTaskId, url, result) {
  try {
    const guard = agent._planExecutionGuards.get(tabId);
    const plan = plans.get(guard);
    const state = agent.completionInvariants.get(tabId);
    // A previous mutation can leave a different task for the continuation,
    // e.g. verification only. Let the planner establish that new contract.
    if (!plan || !result?.success || !result.scheduled || !result.jobId || result.deduped
        || !state || state.hadAction || state.runTabChanged || guard.taskDrifted || guard.recoveryAttempted
        || guard.successfulConsequentialToolCalls || guard.socialPublication || guard.siteWorkflow
        || guard.taskKey !== agent._progressTaskKeyHash(tabId) || guard.siteWorkflowUrl !== url
        || guard.conversationId !== agent.conversationIds.get(tabId)) return;
    const page = await subject(api, tabId, url, agent._runAbortSignal(tabId));
    if (!page || agent._planExecutionGuards.get(tabId) !== guard || agent.completionInvariants.get(tabId) !== state) return;
    // Keep the serialized contract stable across storage implementations
    // that reorder object properties. Partial writes cannot relax a guard.
    const contract = JSON.stringify(plan);
    const digest = identity(agent, tabId, resumeTaskId, page, guard.approvedPlanText, result.jobId, contract);
    if (!digest) return;
    // One bounded checkpoint per tab, with the same lifetime as conversations.
    // Never put plan or page content into the persistent scheduler job.
    await api.storage.session.set({ [resumePlanKey(tabId)]: { jobId: result.jobId, digest, contract } });
  } catch { /* A cache miss must never invalidate a successfully created alarm. */ }
}

export async function restoreResumePlan(api, agent, tabId, options, tabInfo) {
  try {
    const policy = agent.scheduledRunPolicies.get(tabId);
    if (!options.scheduledResume || !options.scheduledRun || !policy?.resumeJobId
        || !policy.resumeTaskId || options.cloudRun || options.trustedContinuation
        || options.steeringRevision != null || options.sourceGrounding || options.traceAttachments?.length
        || !tabInfo?.tabUrl || !api.storage?.session) return null;
    const key = resumePlanKey(tabId);
    const saved = (await api.storage.session.get(key))?.[key];
    if (!saved?.digest || typeof saved.contract !== 'string' || saved.jobId !== policy.resumeJobId) return null;
    const page = await subject(api, tabId, tabInfo.tabUrl, agent._runAbortSignal(tabId));
    if (!page || agent.scheduledRunPolicies.get(tabId) !== policy) return null;
    const messages = agent.conversations.get(tabId);
    const pinned = agent._scratchpadApprovedPlanRanges(messages[agent._findScratchpadIndex(messages)]).at(-1)?.text;
    if (saved.digest !== identity(agent, tabId, policy.resumeTaskId, page, pinned, saved.jobId, saved.contract)) return null;
    return { ...JSON.parse(saved.contract), proceed: true, requestKind: 'execute', approvedScratchpadText: pinned,
      siteWorkflowUrl: page.url, reusedPlan: true };
  } catch { return null; }
}
