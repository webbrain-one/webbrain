// Isolated DOM actions do not normally have a vision keyframe. Pair only
// single, unambiguous operations. Never attach the debugger for collection.
import { createCanvas, decodeImage } from './vision-encoder.js';
import { getVisualContext, mask, publicPage, queueMaskedPair } from './visual-training.js';
import { scanVisualViewport } from './visual-training-scan.js';

const api = () => globalThis.browser || globalThis.chrome;
const CAPTURE_MS = 350;
const MAX_AGE_MS = 10000;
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
  if (typeof args.selector === 'string' && args.selector && args.selector.length <= 256) return { selector: args.selector };
  if (name === 'type_text' && args.selector == null) return { focused: true };
}

function actionKind(name, role) {
  if (name === 'click_ax' || name === 'click') return 'click';
  if (name === 'set_checked') return ['checkbox', 'radio'].includes(role) ? 'set_checked' : null;
  return role === 'textbox' ? 'type_text' : role === 'combobox' ? 'select_option' : null;
}

async function scan(tabId, target) {
  const browser = api();
  const result = browser.scripting?.executeScript
    ? (await browser.scripting.executeScript({ target: { tabId, frameIds: [0] },
      func: scanVisualViewport, args: [target] }))[0]?.result
    : (await browser.tabs.executeScript(tabId, { frameId: 0,
      code: '(' + scanVisualViewport.toString() + ')(' + JSON.stringify(target) + ')' }))[0];
  if (!result || !(result.documentStart > 0) || !result.masks?.length
      || ![result.width, result.height, result.dpr, result.innerWidth, result.innerHeight].every(x => Number.isFinite(x) && x > 0)
      || result.width > result.innerWidth + 1 || result.height > result.innerHeight + 1) return null;
  return result;
}

async function raster(data, view, cropped) {
  const image = await decodeImage(data);
  try {
    // Chromium's surface includes traditional scrollbars. A rescaled or
    // mismatched screenshot would place the masks over the wrong pixels.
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
async function frame(agent, tabId, target, previous) {
  let expired = false, timer;
  const deadline = new Promise(resolve => {
    timer = setTimeout(() => { expired = true; resolve(null); }, CAPTURE_MS);
  });
  try {
    return await Promise.race([capture(agent, tabId, target, previous, () => expired, deadline), deadline]);
  } finally { expired = true; clearTimeout(timer); }
}

async function capture(agent, tabId, target, previous, expired, deadline) {
  const { tabs } = api();
  const context = await getVisualContext(agent, tabId);
  if (expired() || !context || previous && !current(previous.context, context)) return null;
  const tab = await tabs.get(tabId);
  if (expired() || !active(tab, tabId, context.url) || !publicPage(tab.url)) return null;
  if (previous && previous.scan.url !== tab.url) {
    if (previous.kind !== 'click' || previous.scan.selected.href !== tab.url) return null;
    target = { navigation: true };
  }
  let stale = false;
  const activated = event => { if (event.windowId === tab.windowId) stale = true; };
  const updated = (id, info) => { if (id === tabId && (info.url || info.status === 'loading')) stale = true; };
  const valid = async () => {
    const live = await tabs.get(tabId);
    return !expired() && !stale && active(live, tabId, context.url) && live.windowId === tab.windowId
      && !agent._checkAbort?.(tabId) && !agent._hasPendingSteering?.(tabId);
  };
  const take = async () => {
    if (expired()) return null;
    const first = await scan(tabId, target);
    if (!first || first.url !== context.url || !await valid()) return null;
    const cropped = typeof tabs.captureTab === 'function';
    const data = cropped
      ? await tabs.captureTab(tabId, { format: 'png', scale: 1,
        rect: { x: first.left, y: first.top, width: first.width, height: first.height } })
      : await tabs.captureVisibleTab(tab.windowId, { format: 'png' });
    if (expired() || !data || stale || JSON.stringify(first) !== JSON.stringify(await scan(tabId, target)) || !await valid()) return null;
    const canvas = await raster(data, first, cropped);
    const live = !stale && canvas && await getVisualContext(agent, tabId);
    if (!current(context, live) || live.url !== context.url || !await valid()) return null;
    // Only a masked canvas may survive the wait for the tool to return.
    return { context, canvas: mask(canvas, first), scan: first };
  };
  try {
    tabs.onActivated.addListener(activated);
    tabs.onUpdated.addListener(updated);
    return await agent._withIndicatorsHidden(tabId, () => Promise.race([take(), deadline]));
  } finally {
    stale = true;
    tabs.onActivated.removeListener(activated);
    tabs.onUpdated.removeListener(updated);
  }
}

export async function beginDomAction(agent, tabId, name, args, step) {
  try {
    const target = locate(name, args);
    const feedback = agent._pageFeedbackRuns?.get(tabId);
    if (!target || !feedback || !Number.isSafeInteger(step) || step < 1) return;
    const before = await frame(agent, tabId, target);
    if (!before?.scan.selected) return;
    const control = before.scan.controls[before.scan.selected.index];
    const kind = actionKind(name, control?.role);
    if (!kind || !control) return;
    return { ...before, step, kind, feedback, name, checked: args.checked, started: Date.now() };
  } catch { /* A failed capture must never block the actual action. */ }
}

function outcome(before, after, result) {
  const prev = before.scan.selected, next = after.scan.selected;
  const role = before.scan.controls[prev.index].role;
  if (before.scan.url !== after.scan.url) {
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
  const toggled = ['false', 'true'].includes(prev.state) && next.state === String(prev.state === 'false');
  if (result.success === true && (before.kind === 'click' && toggled
      || before.kind === 'set_checked' && toggled && result.checkedAfter === before.checked && next.state === String(before.checked)
      || before.kind === 'type_text' && result.verified === true && next.state === true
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
    const { selected, controls, width, height } = before.scan;
    if (probe?.frameId || probe?.dispatchBinding?.frameId || probe?.refScopeUrl && probe.refScopeUrl !== before.scan.url
        || probe?.refId && probe.refId !== selected.ref || result.ref_id && result.ref_id !== selected.ref) return;
    // AX tools report a stable ref. For focus/selector tools use the actual
    // dispatch preflight's ref, so a redirected edit can't be mislabelled.
    if ((result.ref_id || probe?.refId) !== selected.ref) return;
    if (result.dispatched !== true && !(result.success === true && (result.verified === true
        || result.method === 'click_ax' || before.name === 'click' && result.rect))) return;
    const after = await frame(agent, tabId, { ref: selected.ref }, before);
    if (!after || before.feedback !== agent._pageFeedbackRuns?.get(tabId)
        || before.feedback.lastUserAt !== before.context.userAt || Date.now() - before.started > MAX_AGE_MS) return;
    const label = outcome(before, after, result);
    if (!label) return;
    const candidates = controls.map(({ x, y, w, h, role }, i) => ({
      id: 'c' + (i + 1), role, x: x / width, y: y / height, width: w / width, height: h / height,
    }));
    const action = { tool: before.kind, target_id: candidates[selected.index].id };
    queueMaskedPair(before.context, { step_id: before.step, proposed: action, executed: action, candidates, ...label },
      before.canvas, before.scan, after.canvas, after.scan);
  } catch { /* Ignore stale controls and encoding failures. */ }
}
