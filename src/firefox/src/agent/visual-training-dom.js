// Isolated DOM actions do not normally have a vision keyframe. Pair only
// single, unambiguous operations. Never attach the debugger for collection.
import { createCanvas, decodeImage } from './vision-encoder.js';
import { currentVisualFrame, getVisualContext, publicPage, queueVisualPair, visualCandidates, visualClickChanged } from './visual-training.js';
import { readVisualScan } from './visual-training-scan.js';

const api = () => globalThis.browser || globalThis.chrome;
const CAPTURE_MS = 350;
const EDIT_GRACE_MS = 300;
const MAX_AGE_MS = 10000;
const recent = new WeakMap();
const batches = new WeakMap();
const captures = new WeakMap();
export const pendingDomCapture = (agent, tabId) => captures.get(agent)?.get(tabId);
const current = (a, b) => !!a && !!b && a.run === b.run && a.sessionId === b.sessionId
  && a.config === b.config && a.deviceGuid === b.deviceGuid && a.userAt === b.userAt;
const active = (tab, tabId, url) => tab?.id === tabId && tab.active === true && tab.incognito === false
  && Number.isInteger(tab.windowId) && tab.url === url && !tab.pendingUrl && tab.status === 'complete';

function locate(name, args) {
  if (!args || args.submit || args.frameId || args.frame_id || args._vision || args._browserBatch) return;
  if (['click_ax', 'type_ax', 'set_field', 'set_checked'].includes(name)) {
    if (!/^ref_[0-9]{1,30}$/.test(args.ref_id)) return;
    if (name === 'set_checked' && typeof args.checked !== 'boolean') return;
    return { ref: args.ref_id };
  }
  if (name !== 'click' && name !== 'type_text') return;
  if (args.ref_id || args.index != null || args.x != null || args.y != null || name === 'click' && args.text) return;
  if (typeof args.selector === 'string' && args.selector && args.selector.length <= 256) return { selector: args.selector, typing: name === 'type_text' };
  if (name === 'type_text' && args.selector == null) return { focused: true };
}

function actionKind(name, role) {
  if (name === 'click_ax' || name === 'click') return 'click';
  if (name === 'set_checked') return ['checkbox', 'radio'].includes(role) ? 'set_checked' : null;
  return role === 'textbox' ? 'type_text' : role === 'combobox' ? 'select_option' : null;
}

// One model step can produce at most one record. A new step invalidates
// unfinished work even when the next tool is not recordable.
export function planDomStep(agent, tabId, calls) {
  const feedback = agent._pageFeedbackRuns?.get(tabId);
  if (!feedback || typeof feedback !== 'object') return;
  batches.delete(feedback);
  if (!agent.visualHelpEnabled || !calls?.length || calls.length > 10 || pendingDomCapture(agent, tabId)) return;
  const batch = { feedback, next: 0 };
  if (calls.some(c => c?._vision)) {
    // A translated click_at + type_text is a single edit. Sample only the
    // typing step, after the pointer actually focused its intended control.
    const click = calls[0]?._vision, edit = calls[1]?._vision;
    const point = click?.cssPoint;
    if (calls.length !== 2 || calls[0]?.function?.name !== 'click' || calls[1]?.function?.name !== 'type_text'
        || click?.tool !== 'click_at' || click.internalName !== 'click' || click.button !== 'left'
        || click.clickCount !== 1 || click.error || edit?.tool !== 'type_text' || edit.error
        || !Number.isFinite(point?.x) || !Number.isFinite(point?.y)
        || edit.focusFollowUp?.x !== point.x || edit.focusFollowUp.y !== point.y) return;
    batch.next = 1;
    batch.point = { x: point.x, y: point.y };
    batch.previousClick = feedback.lastVisionClick;
  } else if (calls.length > 1) {
    const refs = [];
    for (const call of calls) {
      if (call?.function?.name !== 'set_field') return;
      let args;
      try { args = JSON.parse(call.function.arguments); } catch { return; }
      if (!locate('set_field', args)?.ref || refs.includes(args.ref_id) || args.clear === false
          || typeof args.text !== 'string' || !args.text) return;
      refs.push(args.ref_id);
    }
    batch.refs = refs;
  }
  batches.set(feedback, batch);
  return batch;
}

export async function startDomStep(agent, tabId, batch, index, name, args, step) {
  if (batch.next !== index || batches.get(batch.feedback) !== batch) return;
  if (batch.point) {
    const { feedback } = batch, click = feedback.lastVisionClick;
    if (name !== 'type_text' || !locate(name, args)?.focused || !click?.operationId
        || click === batch.previousClick || click.userAt !== feedback.lastUserAt
        || !click.documentToken || click.documentToken !== feedback.frames?.get(0)?.token
        || !Number.isFinite(click.at) || Math.abs(Date.now() - click.at) > MAX_AGE_MS) return;
  }
  if (!batch.refs) return beginDomAction(agent, tabId, name, args, step, batch);
  if (name !== 'set_field' || locate(name, args)?.ref !== batch.refs[index] || args.clear === false
      || typeof args.text !== 'string' || !args.text) return;
  if (index === 0) batch.before = await beginDomAction(agent, tabId, name, args, step, batch);
  if (!batch.before) return;
  try {
    // Keep only one-use salted digests locally. A later field may change
    // an earlier one even though every individual tool reported success.
    batch.salt ??= crypto.randomUUID();
    batch.digests ??= [];
    batch.digests[index] = await valueDigest(batch.salt, args.text);
  } catch { return; }
  return batch.before;
}

async function valueDigest(salt, text) {
  const bytes = new TextEncoder().encode(salt + text);
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
}

// Executed in the isolated world. Neither field values nor digests are
// included in the viewport scan or sent to the training service.
async function formStillMatches({ refs, salt, digests }) {
  const matches = await Promise.all(refs.map(async (ref, i) => {
    const el = window.__wb_ax_lookup?.(ref);
    if (!el?.isConnected || typeof el.value !== 'string' || el.validity?.valid === false) return false;
    const bytes = new TextEncoder().encode(salt + el.value);
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    return digest.every((b, j) => b === digests[i][j]);
  }));
  return matches.every(Boolean);
}

export async function finishDomStep(agent, tabId, before, result, probe) {
  const batch = before.batch;
  if (batch.refs) {
    const ref = batch.refs[batch.next];
    batch.before = null;
    if (result?.success !== true || result.verified !== true || result.ref_id !== ref
        || result.dispatched === false || result.noDispatch || result.noop || result.skipped || result.submitted
        || result.outcomeUnknown || result.confirmationRequired || result.credentialConfirmation
        || result.formValidationFailed || result.frameId || result.frame_id
        || probe?.frameId || probe?.dispatchBinding?.frameId || probe?.refId && probe.refId !== ref
        || probe?.refScopeUrl && probe.refScopeUrl !== before.scan.url) return;
    if (++batch.next < batch.refs.length) {
      batch.before = before;
      return;
    }
    // Every child was verified. The only aggregate target is its containing form.
    result = { success: true, verified: true, dispatched: true, ref_id: before.scan.selected.ref };
    probe = null;
  }
  const pending = finishDomAction(agent, tabId, before, result, probe);
  let active = captures.get(agent);
  if (!active) captures.set(agent, active = new Map());
  active.set(tabId, pending);
  pending.then(() => {
    if (active.get(tabId) === pending) active.delete(tabId);
  });
  // Vision uses the same indicator hide/show cycle and cannot overlap.
  if (agent._visionRunState?.(tabId)?.active) await pending;
}

async function isolated(tabId, func, args) {
  const browser = api();
  return browser.scripting?.executeScript
    ? (await browser.scripting.executeScript({ target: { tabId, frameIds: [0] }, func, args: [args] }))[0]?.result
    : (await browser.tabs.executeScript(tabId, { frameId: 0,
      code: '(' + func.toString() + ')(' + JSON.stringify(args) + ')' }))[0];
}

// CDP can bind to a backend node without returning an AX ref. Keep one
// short-lived receipt in the isolated world. Never read or store event data.
function dispatchReceipt({ token, selector, ref, typing, focused, point, ttl, requireTrusted }) {
  const key = Symbol.for('webbrain.visual.selectorReceipt');
  const pending = window[key];
  if (!ref) return pending?.token === token && pending.consume(requireTrusted);
  const element = window.__wb_ax_lookup?.(ref);
  const unique = () => {
    if (!element?.isConnected || window.__wb_ax_lookup?.(ref) !== element) return false;
    if (focused) return document.activeElement === element
      && (!point || document.elementFromPoint(point.x, point.y) === element);
    const matches = document.querySelectorAll(selector);
    return matches.length === 1 && matches[0] === element;
  };
  if (!unique()) return false;
  pending?.cancel();
  const events = focused ? ['input', 'focusout'] : typing ? ['input', 'change'] : ['click'];
  let seen = false, trusted = false, mismatch = false;
  const observe = event => {
    if (event.type === 'focusout' || !unique()
        || !(event.target === element || (!typing && element.contains(event.target)))) mismatch = true;
    else {
      seen = true;
      if (event.isTrusted) trusted = true;
    }
  };
  const cancel = () => {
    clearTimeout(timer);
    for (const name of events) window.removeEventListener(name, observe, true);
    if (window[key]?.token === token) delete window[key];
  };
  const timer = setTimeout(cancel, ttl);
  for (const name of events) window.addEventListener(name, observe, { capture: true, passive: true });
  window[key] = { token, cancel, consume(requireTrusted) {
    cancel();
    return seen && (!requireTrusted || trusted) && !mismatch && unique();
  } };
  return true;
}

async function scan(tabId, target) {
  const result = await readVisualScan(api(), tabId, target);
  if (!result || !(result.documentStart > 0)
      || ![result.width, result.height, result.dpr, result.innerWidth, result.innerHeight].every(x => Number.isFinite(x) && x > 0)
      || result.width > result.innerWidth + 1 || result.height > result.innerHeight + 1) return null;
  return result;
}

async function raster(data, view, cropped) {
  const image = await decodeImage(data);
  try {
    // Chromium's surface includes traditional scrollbars. A rescaled or
    // mismatched screenshot would put the recorded control boxes over the
    // wrong pixels, so the surface must match the measured viewport exactly.
    const dpr = cropped ? 1 : view.dpr;
    const width = (cropped ? view.width : view.innerWidth) * dpr;
    const height = (cropped ? view.height : view.innerHeight) * dpr;
    if (Math.abs(image.width - width) > 1 || Math.abs(image.height - height) > 1) return null;
    const scale = Math.min(1, 1440 / Math.max(view.width, view.height));
    const canvas = createCanvas(view.width * scale, view.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0, view.width * dpr, view.height * dpr, 0, 0, canvas.width, canvas.height);
    return ctx.isContextLost?.() ? null : canvas;
  } finally { image.close?.(); }
}

// Chromium's captureVisibleTab selects by window, not tab. Invalidate even
// an away-and-back switch while the screenshot is in flight.
async function frame(agent, tabId, target, previous, batch) {
  let expired = false, timer, readingEdit = false;
  const deadline = new Promise(resolve => {
    const expire = () => { expired = true; resolve(null); };
    timer = setTimeout(() => {
      // Slow Chrome surfaces can still be encoding the PNG when the first
      // budget expires. Allow one bounded extension only for a focused edit
      // whose initial scan passed and whose pixel read has already started.
      if (readingEdit) timer = setTimeout(expire, EDIT_GRACE_MS);
      else expire();
    }, CAPTURE_MS);
  });
  try {
    const stale = () => expired || (batch && batches.get(batch.feedback) !== batch);
    const reading = () => { readingEdit = true; };
    return await Promise.race([capture(agent, tabId, target, previous, stale, deadline, reading), deadline]);
  } finally { expired = true; clearTimeout(timer); }
}

// Reuse only across an uninterrupted document generation. Compare the viewport,
// the paint counter and the control states again with the new target resolved.
// A page with self-painting surfaces (canvas, video, embeds, running
// animations) can change its screen with no DOM record at all, so it is only
// ever recorded from a fresh screenshot.
function matches(source, context, scan) {
  if (!source || !current(context, source.context) || !scan.generation || scan.live) return false;
  const old = source.scan;
  return ['generation', 'documentStart', 'url', 'width', 'height', 'left', 'top', 'innerWidth', 'innerHeight', 'dpr', 'paint']
    .every(k => old[k] === scan[k])
    && JSON.stringify(old.states) === JSON.stringify(scan.states)
    && old.controls.length === scan.controls.length && old.controls.every((c, i) =>
      ['x','y','w','h','role'].every(k => c[k] === scan.controls[i][k]));
}

function committedSelectorLink(before, url) {
  const { feedback, selectorOperation, started, scan } = before;
  const marker = feedback.agentDocument;
  return !!selectorOperation && marker?.operationId === selectorOperation && marker.at >= started
    && marker.url === url && feedback.url === url && scan.selected.href === url
    && scan.controls[scan.selected.index].role === 'link'
    && !(feedback.traversedAt >= started) && !feedback.traversalAttribution;
}

async function capture(agent, tabId, target, previous, expired, deadline, reading) {
  const { tabs } = api();
  const context = await getVisualContext(agent, tabId);
  if (expired() || !context || previous && !current(previous.context, context)) return null;
  const tab = await tabs.get(tabId);
  if (expired() || !active(tab, tabId, context.url) || !publicPage(tab.url)) return null;
  if (previous && previous.scan.url !== tab.url) {
    if (previous.kind !== 'click' || previous.scan.selected.href !== tab.url) return null;
    target = { navigation: true };
  }
  // A committed link destroyed the previous document's isolated listener.
  // Only its own AX-bound dispatch can substitute for the missing receipt.
  const committed = target.navigation && previous.receipt && committedSelectorLink(previous, tab.url);
  if (previous?.receipt && !previous.edit && !committed
      && !await isolated(tabId, dispatchReceipt, { token: previous.receipt })) return null;
  let stale = false;
  const activated = event => { if (event.windowId === tab.windowId) stale = true; };
  const updated = (id, info) => { if (id === tabId && (info.url || info.status === 'loading')) stale = true; };
  const valid = async () => {
    const live = await tabs.get(tabId);
    return !expired() && !stale && active(live, tabId, context.url) && live.windowId === tab.windowId
      && !agent._checkAbort?.(tabId) && !agent._hasPendingSteering?.(tabId);
  };
  const take = async paint => {
    if (expired()) return null;
    const first = await scan(tabId, target);
    if (!first || first.url !== context.url || !await valid()) return null;
    if (committed && first.documentStart === previous.scan.documentStart) return null;
    const focused = target.focused && first.controls[first.selected.index]?.role === 'textbox'
      && (!first.selected.state || target.clear);
    if (target.point && !focused) return null;
    let canvas;
    if (!previous) {
      const cached = recent.get(context.run);
      clearTimeout(cached?.timer);
      recent.delete(context.run);
      let source = cached;
      // A field's typed value can change by direct .value assignment with no
      // event, mutation or animation, and the presence-only state cannot see
      // it. A step that acts on a writable field is therefore always
      // photographed fresh; unmasked pixels must show what they show.
      if (first.controls[first.selected?.index]?.role === 'textbox') source = null;
      else if (!matches(source, context, first)) {
        const visual = currentVisualFrame(agent, tabId);
        source = matches(visual, context, first) ? visual : null;
      }
      if (source) {
        canvas = source.canvas;
      }
    }
    if (!canvas) {
      await paint;
      if (expired() || stale) return null;
      const cropped = typeof tabs.captureTab === 'function';
      if (focused || previous?.edit) reading();
      const data = cropped
        ? await tabs.captureTab(tabId, { format: 'png', scale: 1,
          rect: { x: first.left, y: first.top, width: first.width, height: first.height } })
        : await tabs.captureVisibleTab(tab.windowId, { format: 'png' });
      if (expired() || !data || stale) return null;
      // Start the second scan immediately. Decoding is independent of the DOM.
      // Neither result can be used if the tab or the page geometry changed.
      const [last, decoded] = await Promise.all([scan(tabId, target), raster(data, first, cropped)]);
      if (!decoded || expired() || stale || JSON.stringify(first) !== JSON.stringify(last) || !await valid()) return null;
      canvas = decoded;
    }
    if (previous?.edit && !await isolated(tabId, dispatchReceipt, {
      token: previous.receipt, requireTrusted: previous.requireTrusted,
    })) return null;
    if (previous?.edit || previous?.batch?.refs) {
      const { refs, salt, digests } = previous.edit || previous.batch;
      if (expired() || stale || !await isolated(tabId, formStillMatches, { refs, salt, digests })) return null;
    }
    const live = !stale && canvas && await getVisualContext(agent, tabId);
    if (!current(context, live) || live.url !== context.url || !await valid()) return null;
    const receipt = target.selector || focused ? crypto.randomUUID() : null;
    if (receipt && !await isolated(tabId, dispatchReceipt, {
      token: receipt, selector: target.selector, typing: target.typing || focused, focused, point: target.point,
      ref: first.selected.ref, ttl: MAX_AGE_MS,
    })) return null;
    if (expired() || stale) return null;
    // The captured canvas itself is stored, so the frame is the pixels the
    // browser rendered and nothing else.
    return { context, canvas, scan: first, receipt };
  };
  try {
    tabs.onActivated.addListener(activated);
    tabs.onUpdated.addListener(updated);
    return await agent._withIndicatorsHidden(tabId, paint => Promise.race([take(paint), deadline]), { layoutFirst: true });
  } finally {
    stale = true;
    tabs.onActivated.removeListener(activated);
    tabs.onUpdated.removeListener(updated);
  }
}

export async function beginDomAction(agent, tabId, name, args, step, batch) {
  try {
    const target = locate(name, args);
    const feedback = agent._pageFeedbackRuns?.get(tabId);
    if (!target || !feedback || !Number.isSafeInteger(step) || step < 1) return;
    if (target.focused) {
      if (typeof args.text !== 'string' || !args.text) return;
      target.point = batch?.point;
      target.clear = args.clear === true;
    }
    const before = await frame(agent, tabId, batch?.refs ? { refs: batch.refs } : target, null, batch);
    if (!before?.scan.selected) return;
    const control = before.scan.controls[before.scan.selected.index];
    const kind = batch?.refs ? 'fill_form' : actionKind(name, control?.role);
    if (!kind || !control) return;
    let edit;
    if (target.focused && before.receipt) {
      const salt = crypto.randomUUID();
      const text = args.text.replace(/\r\n?/g, '\n');
      edit = { refs: [before.scan.selected.ref], salt, digests: [await valueDigest(salt, text)] };
    }
    return { ...before, step, kind, feedback, name, checked: args.checked, started: Date.now(), batch, edit };
  } catch { /* A failed capture must never block the actual action. */ }
}

function outcome(before, after, result) {
  const prev = before.scan.selected, next = after.scan.selected;
  const role = before.scan.controls[prev.index].role;
  if (before.scan.url !== after.scan.url) {
    if (before.receipt && before.scan.documentStart !== after.scan.documentStart
        && !committedSelectorLink(before, after.scan.url)) return;
    if (result.success === true && before.kind === 'click' && role === 'link' && prev.href === after.scan.url
        && [before.feedback.agentRoute, before.feedback.agentDocument].some(m =>
          m?.operationId && m.at >= before.started && m.url === after.scan.url)) {
      return { outcome: 'success', evidence: 'navigation' };
    }
    return;
  }
  if (before.scan.documentStart !== after.scan.documentStart || !next || next.ref !== prev.ref
      || after.scan.controls[next.index]?.role !== role) return;
  if (result.formValidationFailed) return { outcome: 'failure', evidence: 'rejected' };
  if (result.success === false && result.dispatched === true) return { outcome: 'failure', evidence: 'error' };
  const toggled = visualClickChanged(prev.state, next.state);
  if (result.success === true && (before.kind === 'click' && toggled
      || before.kind === 'set_checked' && toggled && result.checkedAfter === before.checked && next.state === String(before.checked)
      || (before.kind === 'type_text' || before.kind === 'fill_form') && result.verified === true && next.state === true
      || before.kind === 'select_option' && result.verified === true && prev.state !== next.state)) {
    return { outcome: 'success', evidence: 'target_state' };
  }
  return { outcome: 'unknown', evidence: 'none' };
}

export async function finishDomAction(agent, tabId, before, result, probe) {
  try {
    if (!before || !result || result.noDispatch || result.noop || result.dispatched === false || result.outcomeUnknown
        || result.skipped || result.submitted || result.confirmationRequired || result.credentialConfirmation
        || result.frameId || result.frame_id || Date.now() - before.started > MAX_AGE_MS) return;
    const { selected } = before.scan;
    if (probe?.frameId || probe?.dispatchBinding?.frameId || probe?.refScopeUrl && probe.refScopeUrl !== before.scan.url
        || probe?.refId && probe.refId !== selected.ref || result.ref_id && result.ref_id !== selected.ref) return;
    // A ref-less edit needs both native dispatch proof and exact local readback.
    const bound = (result.ref_id || probe?.refId) === selected.ref;
    if (!before.receipt && !bound) return;
    if (bound && before.receipt && before.name === 'click' && selected.href) {
      const selectorOperation = agent._pageFeedbackSelectorOperation?.(before.feedback, result, selected.ref, before.scan.url);
      if (selectorOperation) before = { ...before, selectorOperation };
    }
    if (before.edit) {
      if (result.success !== true || result.verified !== true || result.error || result.formValidationFailed) return;
      before.requireTrusted = !bound || result.method === 'cdp-insert-focused';
    }
    if (result.dispatched !== true && !(result.success === true && (result.verified === true
        || result.method === 'click_ax' || before.receipt && before.name === 'click'))) return;
    const refs = before.batch?.refs;
    const after = await frame(agent, tabId, refs ? { refs } : { ref: selected.ref }, before, before.batch);
    if (!after || before.feedback !== agent._pageFeedbackRuns?.get(tabId)
        || (before.batch && batches.get(before.feedback) !== before.batch)
        || before.feedback.lastUserAt !== before.context.userAt || Date.now() - before.started > MAX_AGE_MS) return;
    const label = outcome(before, after, result);
    if (!label) return;
    const { candidates, targetId } = visualCandidates(before.scan, selected.index);
    const action = { tool: before.kind, target_id: targetId };
    if (after.scan.generation && !refs) {
      const run = after.context.run;
      clearTimeout(recent.get(run)?.timer);
      recent.set(run, { ...after, timer: setTimeout(() => recent.delete(run), 8000) });
    }
    queueVisualPair(before.context, { step_id: before.step, proposed: action, executed: action, candidates, ...label },
      before.canvas, after.canvas);
  } catch { /* Ignore stale controls and encoding failures. */ }
}
