import { encodeCanvasRegion } from './vision-encoder.js';
import { managedCompass, authorizeRun, consentVersion, queueVisualAction } from './visual-training-delivery.js';
import { readVisualScan } from './visual-training-scan.js';

// Keep training metadata off conversations, provider requests, traces and
// serialized tool calls. Keys are the exact objects used by the vision loop.
const runs = new WeakMap(), scans = new WeakMap(), decisions = new WeakMap(), batches = new WeakMap();
const id = () => crypto.randomUUID().replaceAll('-', '');
// One stored frame stays inside the request budget the collector accepts.
const MAX_FRAME_BYTES = 1024 * 1024;
// Exclude the word "signing" (e.g. DNSSEC signing keys) while still blocking
// "signing in", separated sign-in labels and identifiers like signInGoogle.
const sensitive = /log(?:in|(?:ging)?[\W_]+(?:(?:me|you|us|them|back|the[\W_]+user)[\W_]+){0,2}in(?!dex(?:es)?\b))|sign(?:in(?!g\b)|.in|(?:ing)?[\W_]+(?:(?:me|you|us|them|back|the[\W_]+user)[\W_]+){0,2}in)|password|passwd|passcode|one.?time.?code|otp|credential|secret(?!ar(?:y|ies)\b)|api.?key|authenticat|checkout|payment|bank|credit.?card|billing|wallet|medical|patient|inbox|private.?message|oauth|captcha|parola|giriş|oturum/i;
// A standalone "footpath" contains "otp". Keep embedded credential names
// (e.g. getOtpCode) sensitive and still inspect every other word in the task.
const isSensitive = text => sensitive.test(text.replace(/\bfootpaths?\b/gi, ' '));

// Ordinary public pages are eligible. Only a page that carries a credential,
// an authentication code, payment data or a private conversation is skipped,
// and it is skipped whole rather than redrawn.
const privateHost = /(?:^|\.)(?:mail|webmail|email|gmail|outlook|office|office365|sharepoint|teams|protonmail|proton(?:\.me)?|tutanota|fastmail|gmx|yahoo|zoho|icloud|whatsapp|telegram|discord|slack|messenger|meet\.google|docs\.google|drive\.google|photos\.google|accounts\.google)(?:$|\.)/i;
const sensitivePath = /(?:^|\/)(?:login|log-in|logon|signin|sign-in|signup|sign-up|register|registration|authenticate|authentication|oauth|oidc|sso|sessions?|passwords?|passwd|forgot[-_.]?password|reset[-_.]?password|two[-_.]?factor|2fa|mfa|otp|verify|verification|credentials?|api[-_.]?keys?|secret[-_.]?keys?|private[-_.]?keys?|billing|payments?|checkout|cart|basket|invoices?|subscriptions?|wallets?|cards?|cvv|iban|transfers?|deposits?|withdrawals?|inboxes?|outboxes?|mailboxes?|messaging|messages?|conversations?|direct[-_.]?messages?|chats?|compose|webmail)(?:[\/?#]|$)/i;
const secretQuery = /(?:^|[?&])(?:token|access[_-]?token|refresh[_-]?token|auth[_-]?token|id[_-]?token|bearer|apikey|api[_-]?key|secret|password|passwd|session|sid|otp|credential|private[_-]?key|signature|sig)=/i;

// Only retain an unambiguous action verb, never a prompt fragment.
export function visualIntent(task) {
  const text = ' ' + task.normalize('NFKC').toLowerCase().replaceAll('i\u0307', 'i').replace(/[^\p{L}]+/gu, ' ') + ' ';
  if (/ (?:no|not|don t|never|without|yapma|değil|açma|kapatma|seçme|gönderme) /.test(text)) return 'other';
  const matches = [
    ['navigate', / (?:navigate|visit|go to|git|gidin|ziyaret et) /],
    ['select', / (?:select|choose|pick|seç|seçin) /],
    ['toggle', / (?:toggle|enable|disable|turn on|turn off|etkinleştir|devre dışı bırak) /],
    ['submit', / (?:submit|send|gönder|gönderin) /],
    ['open', / (?:open|aç|açın) /],
    ['dismiss', / (?:close|dismiss|kapat|kapatın) /],
  ].filter(([, pattern]) => pattern.test(text));
  return matches.length === 1 ? matches[0][0] : 'other';
}

// Only Compass mirrors the global preference onto its provider config.
// Other providers still require the explicit profile grant before capture.
function allowsVisualRun(config) {
  return config && (config.helpImproveWebBrain === true
    || (config.providerName !== 'webbrain-cloud' && config.helpImproveWebBrain === undefined));
}

export function beginVisualRun(agent, tabId, options, task, attachments) {
  const snapshot = agent._visionRunSnapshots?.get(tabId);
  if (agent.visualHelpEnabled !== true || agent.visualCaptureUnsupported
      || !snapshot || options.privateFinalResult || options.taskMemory
      || options.scheduledResume || options.sourceGrounding || attachments?.length
      || typeof task !== 'string' || isSensitive(task)) return;
  const managed = options.cloudRun === true;
  if (managed !== agent.visualTrainingManaged || (!managed && agent.strictSecretMode)
      || (managed && !/^[a-f\d]{32}$/.test(options.visualTrainingRunId || ''))) return;
  try {
    const config = agent._activeProvider(tabId)?.config;
    if (!allowsVisualRun(config)) return;
    const run = { managed, config, intent: visualIntent(task),
      runId: managed ? options.visualTrainingRunId : null, epoch: consentVersion() };
    runs.set(snapshot, run);
  } catch { /* No observable consent state, no training. */ }
}

export function managedVisualRunId(agent, tabId, provider) {
  const run = runs.get(agent._visionRunSnapshots?.get(tabId));
  if (run?.managed && managedCompass(provider?.config) && run.config === provider.config && run.epoch === consentVersion()
      && agent.visualHelpEnabled && agent.visualTrainingManaged) {
    return { visualTrainingRunId: run.runId };
  }
  return {};
}

// Eligibility is decided by the address and by what the page is, never by
// which tags or CSS features it happens to use.
export function publicPage(url) {
  const u = new URL(url);
  return u.protocol === 'https:' && !u.username && !u.password
    && /\.[a-z]{2,}$/i.test(u.hostname)
    && !/\.(localhost|local|internal|lan|arpa|onion|home)$/i.test(u.hostname)
    && !privateHost.test(u.hostname)
    && !sensitivePath.test(u.pathname)
    && !secretQuery.test(u.search + u.hash)
    && !isSensitive(decodeURIComponent(url));
}

// Both coordinate and DOM actions check the tab, task, mode and conversation
// before reading the current sharing preference.
export async function getVisualContext(agent, tabId) {
  try {
    const snapshot = agent._visionRunSnapshots?.get(tabId);
    const run = runs.get(snapshot);
    if (!run || !agent.visualHelpEnabled || agent.visualCaptureUnsupported || run.epoch !== consentVersion()
        || (!run.managed && agent.strictSecretMode) || agent._effectiveRunMode(tabId) !== 'act') return null;
    const config = agent._activeProvider(tabId)?.config;
    const sessionId = agent.conversationIds.get(tabId);
    if (run.config !== config || !allowsVisualRun(config)
        || typeof sessionId !== 'string' || !/^conv_[0-9]+_[a-z0-9]+_[a-z0-9]{12}$/.test(sessionId)) return null;
    const tab = await (globalThis.browser || globalThis.chrome).tabs.get(tabId);
    if (tab.incognito !== false || tab.pendingUrl || tab.status !== 'complete' || !publicPage(tab.url)) return null;
    // Resolve preferences once on the first eligible page, including a
    // page reached after starting from a blank tab. No network round trip.
    run.authorization ??= authorizeRun(run.managed, run.epoch);
    const deviceGuid = await run.authorization;
    if (!deviceGuid || run.epoch !== consentVersion() || snapshot !== agent._visionRunSnapshots.get(tabId)
        || sessionId !== agent.conversationIds.get(tabId) || config !== agent._activeProvider(tabId)?.config
        || agent._checkAbort?.(tabId) || agent._hasPendingSteering?.(tabId)) return null;
    run.runId ??= id();
    return { run, sessionId, config, deviceGuid, url: tab.url, userAt: agent._pageFeedbackRuns?.get(tabId)?.lastUserAt };
  } catch { return null; }
}

async function inspect(agent, tabId, probe, run) {
  if (!publicPage(probe.url)) return null;
  const context = await getVisualContext(agent, tabId);
  if (!context || context.run !== run || context.url !== probe.url) return null;
  const api = globalThis.browser || globalThis.chrome;
  const scan = await readVisualScan(api, tabId);
  if (!scan || scan.url !== probe.url || !(scan.documentStart > 0)
      || !Array.isArray(scan.controls) || scan.controls.length > 1024
      || ![[scan.width, probe.cssWidth], [scan.height, probe.cssHeight], [scan.left, probe.scrollX], [scan.top, probe.scrollY]]
        .every(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 0.51)) return null;
  return { ...context, scan };
}

// Fence an existing tab capture with two independent, bounded isolated-world
// inspections. The model never waits for an encoder or a training upload.
export async function inspectVisualFrame(agent, tabId, probe) {
  const run = runs.get(agent._visionRunSnapshots?.get(tabId));
  if (!run) return null;
  let timer;
  try {
    const outcome = await Promise.race([inspect(agent, tabId, probe, run), new Promise(resolve => {
      timer = setTimeout(() => resolve('TIMEOUT'), 200);
    })]);
    return outcome === 'TIMEOUT' ? null : outcome;
  } catch { return null; }
  finally { clearTimeout(timer); }
}

export function registerVisualFrame(canvas, first, last, redaction) {
  if (!canvas || !first || !last || first.run !== last.run || first.config !== last.config
      || first.sessionId !== last.sessionId || first.userAt !== last.userAt
      || ![null, 'redacted', 'no_regions', 'no_regions_in_view'].includes(redaction)
      || JSON.stringify(first.scan) !== JSON.stringify(last.scan)) return;
  scans.set(canvas, first);
}

// Never retain an extra copy of a Vision screenshot. A DOM action borrows the
// exact inspected keyframe the model was looking at, so the stored frame is
// the frame the decision was made from.
export function currentVisualFrame(agent, tabId) {
  const session = agent._visionSessions?.get(tabId);
  const frame = session?.latestDecisionFrame;
  if (frame?.kind !== 'keyframe' || session.latestViewportDecisionFrame !== frame
      || !session.keyframe || session.keyframe.id !== frame.id || session.keyframe.epoch !== frame.epoch
      || session.epoch !== frame.epoch || session.pendingZooms?.length
      || session.observationFailed || session.screenMoved || session.forceKeyframe) return;
  const context = scans.get(frame.canvas);
  if (context) return { context, canvas: frame.canvas, scan: context.scan };
}

// A patch updates the model's existing view. Its full, separately inspected
// raster is already available. Keep only references to the encoded images in
// this short chain, never the old canvases.
const patchHistory = new WeakMap();
export function registerVisualPatch(session, previous, images) {
  const frame = session.latestViewportDecisionFrame;
  const current = scans.get(frame?.canvas), prior = scans.get(previous?.canvas);
  if (!current || !prior || current.run !== prior.run || current.sessionId !== prior.sessionId
      || current.userAt !== prior.userAt || current.scan.documentStart !== prior.scan.documentStart
      || current.scan.url !== prior.scan.url || frame.kind !== 'patch_composite'
      || previous.epoch !== session.epoch || frame.epoch !== session.epoch || !images.length) return;
  const history = previous.kind === 'keyframe'
    ? [[{ id: previous.id, dataUrl: previous.dataUrl }]] : patchHistory.get(previous);
  if (!history || history.length !== session.patchChainLength || history[0][0].id !== session.keyframe?.id) return;
  patchHistory.set(frame, [...history, images.map(({ id, dataUrl }) => ({ id, dataUrl }))]);
}

function patchSource(session, frame, messages) {
  const history = patchHistory.get(frame);
  if (!history || session.latestViewportDecisionFrame !== frame || session.epoch !== frame.epoch
      || session.keyframe?.id !== history[0][0].id || history.length !== session.patchChainLength + 1
      || session.pendingZooms?.length) return null;
  let index = 0;
  for (const message of messages) {
    const tag = message?.webbrainVisionFrame;
    if (tag?.epoch !== frame.epoch || !['key', 'patch'].includes(tag.kind)) continue;
    if (index >= history.length || tag.kind !== (index ? 'patch' : 'key') || !Array.isArray(message.content)) return null;
    const images = message.content.filter(block => block?.type === 'image_url');
    if (!history[index].every(({ id, dataUrl }, i) => dataUrl && tag.ids?.[i] === id
        && images[i]?.image_url?.url === dataUrl)) return null;
    index++;
  }
  return index === history.length ? { frame } : null;
}

export function modelVisualFrame(agent, tabId, messages) {
  const session = agent._visionSessions?.get(tabId);
  const frame = session?.latestDecisionFrame;
  if (frame?.kind === 'patch_composite') return patchSource(session, frame, messages);
  if (frame?.kind !== 'keyframe' || !scans.has(frame.canvas)) return null;
  const present = messages.some(m => m?.webbrainVisionFrame?.ids?.includes(frame.id)
    && Array.isArray(m.content) && m.content.some(b => b?.image_url?.url === frame.dataUrl));
  return present ? { frame } : null;
}

// A decision must reference the exact source of its overlay.
export function rememberVisualDecision(result, provider, frame, candidate) {
  if (provider && candidate && scans.has(frame?.canvas)) decisions.set(result, { frame, candidate });
  return result;
}

export const visualDecision = result => decisions.get(result);

// The scan may name every control the dataset understands. A page that merely
// contains a search box or a select is no longer excluded from click training.
const roles = new Set(['button', 'checkbox', 'combobox', 'link', 'menuitem', 'option',
  'other', 'radio', 'switch', 'tab', 'textbox']);
const inside = (c, point) => point.x >= c.x && point.x < c.x + c.w && point.y >= c.y && point.y < c.y + c.h;
const sameControl = (a, b) => a.role === b.role && a.name === b.name;

// V1 accepts 100 candidates. Preserve DOM order and the selected control
// together with its nearest visible alternatives. No names leave the scan.
export function visualCandidates({ controls, width, height }, selected) {
  const target = controls[selected];
  let visible = controls;
  if (controls.length > 100) {
    const distance = c => Math.hypot(c.x + c.w / 2 - target.x - target.w / 2, c.y + c.h / 2 - target.y - target.h / 2);
    const keep = new Set(controls.filter(c => c !== target).sort((a, b) => distance(a) - distance(b)).slice(0, 99));
    visible = controls.filter(c => c === target || keep.has(c));
  }
  const candidates = visible.map((c, i) => ({
    id: 'c' + (i + 1), role: c.role, x: c.x / width, y: c.y / height, width: c.w / width, height: c.h / height,
  }));
  return { candidates, targetId: candidates[visible.indexOf(target)].id };
}

export function bindVisualClick(agent, tabId, source, calls, step) {
  if (!source || calls.length !== 1 || !Number.isSafeInteger(step) || step < 1) return;
  const vision = calls[0]?._vision, session = agent._visionSessions.get(tabId);
  if (vision?.tool !== 'click_at' || vision.internalName !== 'click' || vision.clickCount !== 1
      || vision.button !== 'left' || vision.needsStabilityCheck || session?.latestDecisionFrame !== source.frame
      || session.observationFailed || session.screenMoved || session.forceKeyframe
      || vision.error || !vision.cssPoint || source.frame.epoch !== session.epoch) return;
  if (vision.imageId !== session.keyframe?.id) {
    // resolvePoint has already mapped the patch point into viewport coordinates.
    const image = session.images?.get(vision.imageId);
    if (source.frame.kind !== 'patch_composite' || source.frame !== session.latestViewportDecisionFrame
        || image?.kind !== 'patch' || image.epoch !== session.epoch || vision.keyframeId !== session.keyframe?.id
        || !patchHistory.get(source.frame)?.at(-1).some(item => item.id === vision.imageId)) return;
  }
  const before = scans.get(source.frame.canvas);
  if (!before || before.run.epoch !== consentVersion()) return;
  const point = vision.cssPoint;
  const { controls, width, height } = before.scan;
  const matches = controls.filter(c => inside(c, point));
  if (matches.length !== 1 || controls.filter(c => sameControl(c, matches[0])).length !== 1) return;
  const target = matches[0], selected = controls.indexOf(target);
  if (source.candidate && (!inside(target, { x: source.candidate.cx, y: source.candidate.cy })
      || source.candidate.role !== target.role || source.candidate.sensitive)) return;
  if (controls.some(c => !roles.has(c.role) || ![c.x, c.y, c.w, c.h].every(Number.isFinite)
      || c.x < 0 || c.y < 0 || c.w <= 0 || c.h <= 0 || c.x + c.w > width || c.y + c.h > height)) return;
  const { candidates, targetId } = visualCandidates(before.scan, selected);
  const feedback = agent._pageFeedbackRuns?.get(tabId);
  if (!feedback || feedback.lastUserAt !== before.userAt) return;
  batches.set(calls, { before, feedback, step, candidates, point, target, targetId,
    canvas: source.frame.canvas, imageId: vision.imageId, previousClick: feedback.lastVisionClick });
}

export function noteVisualDispatch(calls, result, verified = null) {
  const action = batches.get(calls);
  if (!action || result?.dispatched !== true || result.noDispatch || result.image !== action.imageId
      || !['cdp-vision-pointer', 'synthetic-vision-pointer', 'firefox-bidi'].includes(result.method)
      || result.x !== action.point.x || result.y !== action.point.y
      || !result.control || !sameControl(result.control, action.target)) return;
  action.executed = true;
  action.failure = verified?.formValidationFailed === true ? 'rejected'
    : result.success === false && result.outcomeUnknown !== true ? 'error' : null;
  action.click = action.feedback.lastVisionClick;
}

// A successful dispatch or a changed screenshot alone does not prove a
// click. Check the transition of the same bound control and its own target.
export function visualClickChanged(before, after) {
  if (before === 'true' || before === 'false') return after === String(before === 'false');
  if (!before?.control || !before.target || before.control !== after?.control
      || before.target !== after.target || before.action !== after.action
      || typeof before.active !== 'boolean' || after.active !== !before.active) return false;
  return before.action === 'toggle' || before.action === (after.active ? 'show' : 'hide');
}

function verify(action, after) {
  const { feedback, click, previousClick, target, before } = action;
  if (action.failure) return { outcome: 'failure', evidence: action.failure };
  if (click && click !== previousClick && click.operationId && click.userAt === feedback.lastUserAt) {
    if (target.role === 'link' && before.scan.url !== after.scan.url && [feedback.agentDocument, feedback.agentRoute]
        .some(marker => marker?.operationId === click.operationId && marker.url === after.scan.url)) {
      return { outcome: 'success', evidence: 'navigation' };
    }
    const same = after.scan.controls.filter(c => sameControl(c, target));
    if (before.scan.documentStart === after.scan.documentStart && before.scan.url === after.scan.url
        && same.length === 1 && inside(same[0], action.point)
        && visualClickChanged(target.state, same[0].state)) return { outcome: 'success', evidence: 'target_state' };
  }
  return { outcome: 'unknown', evidence: 'none' };
}

// The stored image is the captured viewport itself. Only its container is
// normalized to what the collector accepts: one still-image chunk, no alpha,
// no animation and no metadata. No pixel of the page is ever replaced, and
// nothing that was not on screen is ever drawn.
async function encode(canvas) {
  if (!canvas?.width || !canvas?.height || canvas.width > 2048 || canvas.height > 2048) throw new Error('Invalid frame');
  const result = await encodeCanvasRegion(canvas, null, {
    mimeType: 'image/webp', quality: 0.92, maxBase64Chars: Math.floor(MAX_FRAME_BYTES / 3) * 4,
  });
  if (result.mimeType !== 'image/webp' || result.bytes > MAX_FRAME_BYTES) throw new Error('WebP unavailable');
  const binary = atob(result.dataUrl.split(',')[1]);
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const size = offset => view.getUint32(offset + 4, true);
  const next = offset => offset + 8 + size(offset) + (size(offset) % 2);
  if (binary.slice(0, 4) !== 'RIFF' || binary.slice(8, 12) !== 'WEBP' || size(0) + 8 !== binary.length) {
    throw new Error('Unsupported image');
  }
  // Keep the one still image the browser encoded and rebuild the container
  // around it. Metadata chunks are dropped from the container; an animated or
  // alpha-carrying capture cannot be stored as a single still frame, so it is
  // skipped whole. Not one pixel is redrawn.
  let image = null, offset = 12;
  while (offset + 8 <= binary.length) {
    const fourcc = binary.slice(offset, offset + 4), end = next(offset);
    if (end > binary.length) throw new Error('Truncated WebP container');
    // An alpha channel or an animation frame cannot be stored as the single
    // still image the dataset accepts, so that capture is skipped whole
    // instead of being rewritten.
    if (['ANIM', 'ANMF', 'ALPH'].includes(fourcc)) throw new Error('Unsupported WebP chunk');
    if (['VP8 ', 'VP8L'].includes(fourcc)) {
      if (image) throw new Error('More than one image in one frame');
      image = [offset, end];
    }
    offset = end;
  }
  if (!image) throw new Error('No still image in the frame');
  const chunk = binary.slice(image[0], image[1]);
  const header = new Uint8Array(12);
  const headerView = new DataView(header.buffer);
  header.set([0x52, 0x49, 0x46, 0x46]);
  headerView.setUint32(4, 4 + chunk.length, true);
  header.set([0x57, 0x45, 0x42, 0x50], 8);
  return { webp: btoa(String.fromCharCode(...header) + chunk),
    width: result.width, height: result.height, masked: false };
}

function encoder(fields, before, after) {
  return async () => ({ ...fields, before: await encode(before), after: await encode(after) });
}

// Both frames are stored exactly as the browser captured them.
export function queueVisualPair(context, fields, beforeCanvas, afterCanvas) {
  const { sessionId, deviceGuid, run } = context;
  if (run.epoch !== consentVersion()) return;
  const action = { ...fields, schema_version: 1, run_id: run.runId, action_id: id(), intent: run.intent };
  queueVisualAction({ sessionId, managed: run.managed, deviceGuid, epoch: run.epoch,
    encode: encoder(action, beforeCanvas, afterCanvas) });
}

export function finishVisualClick(agent, tabId, calls, canvas) {
  const action = batches.get(calls);
  batches.delete(calls);
  if (!action?.executed) return;
  try {
    const after = scans.get(canvas), { before, feedback, targetId } = action;
    if (!after || after.run !== before.run || after.sessionId !== before.sessionId || after.config !== before.config
        || feedback !== agent._pageFeedbackRuns.get(tabId) || before.userAt !== feedback.lastUserAt
        || before.run.epoch !== consentVersion() || agent._hasPendingSteering?.(tabId)
        || agent._activeProvider(tabId)?.config !== before.config || agent._checkAbort(tabId)) return;
    const fields = {
      step_id: action.step, candidates: action.candidates,
      proposed: { tool: 'click_at', target_id: targetId }, executed: { tool: 'click', target_id: targetId },
      ...verify(action, after),
    };
    queueVisualPair(before, fields, action.canvas, canvas);
  } catch { /* Unknown targets and encoding errors lose only this example. */ }
}
