// Request-only reductions for repeated Vision Act turns. Tool availability,
// the dispatcher’s argument schemas and the durable history stay unchanged.
import { AGENT_TOOLS } from './tools.js';

// Restrict reductions to tested native tool transports. Prompted tools can
// depend on the original descriptions as part of their output grammar.
export function supportsCompactVisionRequest(provider) {
  const name = String(provider?.config?.providerName || '').trim().toLowerCase();
  return ['webbrain-cloud', 'webbrain-companion', 'gemini'].includes(name)
    && provider.supportsTools === true && !provider.requiresPromptedTools;
}

// Only shorten the standard descriptions. A skill or a policy may attach
// additional restrictions, and the call must retain those verbatim.
const standard = new Map(AGENT_TOOLS.map(({ function: fn }) => [fn.name, fn.description]));
const brief = {
  calculate: 'Calculate from observed numbers after checking scope, units and missing inputs. Supports + - * /, parentheses, decimal/scientific notation and sum/avg/min/max/count(values). Count only supplied values. Check exact and fraction for rounded results.',
  read_page: 'Read bounded page prose, links and forms. Use exact continuationArgs while hasMore, never reread by scrolling. tool_output_window or no_blocking_page_gate does not imply a paywall. A confirmed gate has accessState=blocked_by_page_gate and accessGateEvidence=pageGate. visibleLayers describes overlays above the prose. PDF tabs use read_pdf.',
  read_pdf: 'Read PDF text directly. The browser PDF viewer cannot be used for page interactions. Default pages 1–50, continue with fromPage/toPage. Scans without extractable text require vision. Local files require file access permission.',
  get_window_info: 'Read browser bounds, CSS viewport size and devicePixelRatio when available.',
  resize_window: 'Resize the active window on request. Dimensions are outer browser pixels. Verify the viewport with get_window_info.',
  press_keys: 'Press a single supported unmodified key. No modifier combinations or browser shortcuts.',
  go_back: 'Go back one history entry in this tab. Check success even on a same-URL SPA. Unsaved changes block leaving unless explicitly discarded with force:true.',
  go_forward: 'Go forward one history entry in this tab. Check success even on a same-URL SPA. Unsaved changes block leaving unless explicitly discarded with force:true.',
  wait_for_stable: 'Wait for DOM and network quiet before observing a changing page. A timeout can mean ongoing polling. Check the actual page and target separately.',
  list_downloads: 'Check this conversation’s downloads for completion, filenames, URLs and bytes received.',
  read_downloaded_file: 'Read saved bytes via downloadId, never re-fetch the source. Returns up to 16k text characters, small binary base64 or large-file metadata. Other downloads require approval for that exact file.',
  download_files: 'Download up to 50 files, three at once. Verify each completion state. The app saves downloadId for uploads automatically. Keep filenames and paths out of scratchpad.',
  scratchpad_write: 'Pin short factual notes for long tasks before summarization loses details. Appends by default. replace:true overwrites the pad. Use progress_update for repeated items.',
  progress_read: 'Read the persistent structured ledger of repeated items to resume, check unfinished rows or summarize.',
  download_social_media: 'Prefer for media on Facebook, Instagram, X, LinkedIn, Reddit, Pinterest or YouTube (thumbnails only). Confirm in list_downloads. Only completedCount saved. Report shortfalls honestly, including blocked or openedInTabCount items. No downloads continue in the background. Relay recommendation.message verbatim when present.',
};

function shortTool(tool) {
  const fn = tool.function;
  if (!Object.hasOwn(brief, fn.name) || standard.get(fn.name) !== fn.description) return tool;
  return { ...tool, function: { ...fn, description: brief[fn.name] } };
}

function parse(text) {
  try { return JSON.parse(text); } catch { return null; }
}

// Only the exact, single nonce-bound box created by _wrapUntrusted is
// eligible. Additional trusted notes, malformed data and partial windows
// are kept verbatim. A string from a page never becomes a trusted message.
function readBox(content) {
  if (typeof content !== 'string') return null;
  const match = /^(<untrusted_page_content id="([a-z0-9]{8})">\n)([\s\S]+)(\n<\/untrusted_page_content id="\2">)$/.exec(content);
  if (!match || match[0] !== content || /<\/?untrusted_page_content\b/i.test(match[3])) return null;
  return { start: match[1], id: match[2], raw: match[3], end: match[4] };
}

function successful(result) {
  return result?.success === true && !result.error && !result.skipped && !result.noDispatch
    && !result.denied && !result.cancelled && !result.outcomeUnknown && !result.inconclusive
    && !result.noProgress && result.dispatched !== false && !result.formValidationFailed && !result.pageGate;
}

// fetchUrl formats JSON with two-space indentation. Only compact a complete
// earlier response that round-trips exactly, including whitespace in values.
// Keep the reported window lengths explicitly tied to the original text.
function compactApiBody(result) {
  const { json } = result;
  if (typeof json !== 'string' || result.offset !== 0 || result.hasMore !== false
      || result.nextOffset !== null || result.originalLength !== json.length || result.maxChars !== json.length
      || Object.hasOwn(result, 'jsonDisplay')) return;
  try {
    const value = JSON.parse(json);
    if (JSON.stringify(value, null, 2) !== json) return;
    const body = JSON.stringify(value);
    if (json.length - body.length < 160) return;
    return JSON.stringify({ ...result, json: body, jsonDisplay: 'Minified. Lengths refer to the original formatted JSON.' });
  } catch { return; }
}

function readOnly(fn) {
  if (typeof fn?.arguments !== 'string') return false;
  if (fn.name === 'read_page') return true;
  if (fn.name !== 'fetch_url' && fn.name !== 'research_url') return false;
  const args = parse(fn.arguments);
  return !!args?.url && (args.method == null || args.method === 'GET') && !args.body && !args.replayRequestId && !args.apiReplayRequestId;
}

export function compactVisionRequest(messages, tools, enabled) {
  const full = { messages, tools };
  if (!enabled) return full;
  // Keep the full request for a first turn, recovery or incomplete batch.
  const last = messages.findLastIndex(message => message.role === 'assistant');
  const latest = messages[last]?.tool_calls;
  if (!Array.isArray(latest) || !latest.length) return full;
  const pending = new Set(latest.map(call => call?.id));
  if (pending.size !== latest.length || pending.has(undefined)) return full;
  for (let i = last + 1; i < messages.length; i++) {
    const msg = messages[i];
    if (msg.role === 'user' && !msg.webbrainAppOwned && !msg.webbrainVisionFrame) return full;
    if (msg.role !== 'tool') continue;
    if (!pending.delete(msg.tool_call_id) || typeof msg.content !== 'string') return full;
    const box = readBox(msg.content);
    const result = parse(box?.raw || msg.content);
    if (successful(result)) continue;
    // A normal read_page window has no success flag. This exception only
    // permits shorter descriptions. Partial page text stays intact below.
    const call = latest.find(item => item.id === msg.tool_call_id);
    if (!box || call?.function?.name !== 'read_page' || !result || Object.hasOwn(result, 'success')
        || result.accessState !== 'no_blocking_page_gate' || typeof result.text !== 'string' || !result.text
        || typeof result.url !== 'string' || !result.url || !successful({ ...result, success: true })) return full;
  }
  if (pending.size) return full;

  const copy = messages.slice();
  const seen = new Map();
  const duplicates = [];
  let calls;
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    if (msg.role === 'user' && !msg.webbrainAppOwned && !msg.webbrainVisionFrame) seen.clear();
    if (msg.role === 'assistant') calls = Array.isArray(msg.tool_calls) ? msg.tool_calls : null;
    if (msg.role !== 'tool' || typeof msg.content !== 'string' || msg.content.length < 512) continue;
    const fn = calls?.find(call => call?.id === msg.tool_call_id)?.function;
    if (!readOnly(fn)) continue;
    const box = readBox(msg.content);
    if (!box) continue;
    const result = parse(box.raw);
    if (!successful(result) || result.truncated || result.hasMore || result.textTruncated
        || result.continuationArgs) continue;
    try { if (JSON.stringify(result) !== box.raw) continue; } catch { continue; }
    // An older exact repeat keeps its own call, result and nonce. Never infer
    // equivalence from a matching URL, a hash, or a similar snippet.
    const key = JSON.stringify([fn.name, fn.arguments, box.raw]);
    const latest = seen.get(key) || {};
    if (latest.box) duplicates.push({ i: latest.i, box: latest.box, latest });
    latest.i = i;
    latest.box = box;
    seen.set(key, latest);
    if (fn.name === 'fetch_url' && i < last) {
      const compact = compactApiBody(result);
      if (compact) copy[i] = { ...msg, content: box.start + compact + box.end };
    }
  }
  // Point each repeat directly to the retained box, even when a later
  // request to the same URL then produced a different result.
  for (const { i, box, latest } of duplicates) {
    copy[i] = { ...messages[i], content: box.start + JSON.stringify({
      success: true, duplicateRead: 'Identical result shown below in untrusted block ' + latest.box.id,
    }) + box.end };
  }
  const reducedTools = tools.map(shortTool);
  const reduction = { shorterSchemas: 0, schemaCharsSaved: 0, repeatedReads: duplicates.length, messageCharsSaved: 0 };
  for (let i = 0; i < tools.length; i++) {
    if (tools[i] === reducedTools[i]) continue;
    reduction.shorterSchemas++;
    reduction.schemaCharsSaved += tools[i].function.description.length - reducedTools[i].function.description.length;
  }
  let changedReads = 0;
  for (let i = 0; i < copy.length; i++) {
    if (messages[i] === copy[i]) continue;
    changedReads++;
    reduction.messageCharsSaved += messages[i].content.length - copy[i].content.length;
  }
  reduction.minifiedJson = changedReads - duplicates.length;
  if (!reduction.shorterSchemas && !changedReads) return full;
  return { messages: copy, tools: reducedTools, reduction };
}
