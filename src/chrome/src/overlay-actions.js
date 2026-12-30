// These actions only originate from a confirmed floating chat command.
// Bind the offer to the caller and the exact command, including its options.
const fail = error => ({ ok: false, error });
const invalid = () => fail('Invalid floating chat action.');
const expired = () => fail('This confirmation is no longer available. Run the command again.');

function parseAction(text) {
  const grant = /^\/allow-api(?:\s+([\s\S]*))?$/i.exec(text);
  if (grant) return { grant: true, followup: grant[1]?.trim() || '' };
  const [command, ...args] = text.toLowerCase().split(/\s+/);
  if (command !== '/record') return null;
  if (args.length === 1 && args[0] === '--stop') return { stop: true };
  const flags = new Set(args);
  if (flags.size !== args.length || args.some(arg =>
    !['--full-screen', '--transcribe', '--hide-recording-indicator'].includes(arg))) return null;
  const display = flags.has('--full-screen');
  const showBanner = !flags.has('--hide-recording-indicator');
  if (!display && !showBanner) return null;
  return { display, showBanner, transcribeAfter: flags.has('--transcribe') };
}

function confirmation(action) {
  if (action.grant) {
    return 'Allow POST, PUT, PATCH and DELETE requests without per-site API approval for this tab’s conversation? Ask stays read-only.';
  }
  const source = action.display ? 'the screen, window or tab you choose in Chrome' : 'this tab';
  return `Record ${source}, including shared audio and your microphone when available? WebBrain will save a WebM file to your downloads.`
    + (action.transcribeAfter ? ' The full recording will be sent to your transcription provider and the transcript saved as a text file.' : '')
    + (action.showBanner ? '' : ' WebBrain’s recording indicator will be hidden. Use /record --stop to stop.');
}

export function createOverlayActions({ agent, tabs, states, isOverlaySender, assertIdle, recorder }) {
  const offers = new Map();
  tabs.onRemoved?.addListener(tabId => offers.delete(tabId));
  // Firefox may omit documentId even on a reload of the exact same URL.
  tabs.onUpdated?.addListener((tabId, change) => {
    if (change.status === 'loading' || change.url) offers.delete(tabId);
  });

  return async function overlayAction(msg, sender) {
    const tabId = sender?.tab?.id;
    if (!isOverlaySender(sender) || !Number.isInteger(tabId) || tabId <= 0 || sender.frameId !== 0
        || (sender.documentLifecycle && sender.documentLifecycle !== 'active')
        || (msg.tabId !== undefined && msg.tabId !== tabId)) return invalid();
    if (msg.type === 'WB_OVERLAY_ACTION_STATE') {
      const state = await recorder?.state();
      const recording = state?.active === true && state.tabId === tabId;
      return { ok: true, allowApi: agent.apiAllowedTabs.has(tabId), recording,
        showBanner: recording && state.showBanner !== false, recordingId: recording ? state.recordingId : null };
    }
    if (msg.type !== 'WB_OVERLAY_ACTION' || typeof msg.text !== 'string'
        || typeof msg.requestId !== 'string' || !msg.requestId.trim() || msg.requestId.length > 200
        || states.get(tabId)?.turns?.some(turn => turn.requestId === msg.requestId)) return invalid();
    const text = msg.text.trim();
    const action = parseAction(text);
    if (!action || (!action.grant && !recorder)) return invalid();
    if (action.stop) {
      if (msg.confirmationId !== undefined) return invalid();
      const state = await recorder.state();
      if (!state?.active || state.tabId !== tabId || !state.recordingId) return fail('No recording is active for this tab.');
      const result = await recorder.stop({ expectedRecordingId: state.recordingId });
      if (result?.skipped) return fail('The recording has changed. Try again.');
      if (!result?.ok || result.cleared) return fail('The recording could not be saved.');
      return { ok: true, recording: false, content: result.alreadyStopped ? 'Recording stopped.' : 'Recording saved to your downloads.' };
    }

    const document = sender.documentId || sender.url;
    const offer = offers.get(tabId);
    if (msg.confirmationId !== undefined) {
      if (!offer || msg.confirmationId !== offer.id || msg.requestId !== offer.requestId
          || document !== offer.document || text !== offer.text) return expired();
      offers.delete(tabId);
    }
    const tab = await tabs.get(tabId);
    const conversationId = await agent.getConversationId(tabId);
    if (!tab?.active || tab.url !== sender.url || !isOverlaySender(sender)) return expired();
    const runId = states.get(tabId)?.requestId;
    try { assertIdle(tabId); } catch { return fail('Wait for the current task to finish.'); }
    if (msg.confirmationId === undefined) {
      const id = crypto.randomUUID();
      offers.set(tabId, { id, requestId: msg.requestId, document, text, conversationId, runId, expires: Date.now() + 60000 });
      return { ok: false, confirmationId: id, confirm: confirmation(action) };
    }
    if (offer.conversationId !== conversationId || offer.runId !== runId || Date.now() >= offer.expires) return expired();
    if (action.grant) {
      agent.setApiMutationsAllowed(tabId, true);
      return { ok: true, allowApi: true, followup: action.followup,
        content: 'API changes are allowed for this conversation. Use /reset to end this grant.' };
    }

    // Build only the options covered by the confirmation. Chrome owns source
    // selection, microphone permission and the tabCapture grant.
    const options = { overlay: true, video: true, audio: true, mic: true,
      showBanner: action.showBanner, transcribeAfter: action.transcribeAfter };
    const result = action.display
      ? await recorder.startDisplay({ ...options, tabId })
      : await recorder.startTab(tabId, options);
    if (!result?.ok) {
      if (result?.error?.startsWith('tabCapture failed:')) {
        return fail('Chrome could not capture this tab. Open WebBrain from the toolbar and try again, or use /record --full-screen and choose this tab.');
      }
      if (result?.error?.startsWith('A recording is already')) return fail('A recording is already in progress.');
      return fail(result?.error || 'The recording could not start.');
    }
    const state = result.state;
    return { ok: true, recording: true, recordingId: state.recordingId, showBanner: action.showBanner,
      content: 'Recording started. Use /record --stop to finish.'
        + (state.hasMic === false ? ' Microphone unavailable.' : '')
        + (state.hasAudio === false ? ' Shared audio unavailable.' : '') };
  };
}
