# WebBrain V50 — Decision-First Architecture & Parallel Execution Engine

> **Status:** Design & Phased Implementation Specification (`feat/v50`)
> **Primary Decision Model:** TypeSafe System One **Jev 1.14** (`jev-1.14.0` / `jev-latest`) — **provider-agnostic** across OpenRouter, WebBrain Compass, local LAN servers, and on-device WebGPU (`Compass VLD`, `D1`)
> **Targets:** Chrome MV3 (`src/chrome/`) & Firefox MV2 (`src/firefox/`) with byte-identical shared logic

---

## 1. Executive Summary & Trace-Driven Motivation

WebBrain V50 restructures the agent execution loop from an **LLM-every-step** architecture into a **two-stage Decision-First** pipeline paired with a **parallel tool execution engine**.

Analysis of **6,725 production OpenRouter trace checkpoints** (August–October 2026) and daily `webbrain-improver` session audits through **November 25, 2026** (extension cohorts up to `49.2.0`) established five primary latency bottlenecks:

| Empirical Finding (Production Traces & Audits) | Measured Value | V50 Architectural Remedy |
| --- | --- | --- |
| Active LLM generation latency dominates step time | **p50 3,653 ms**, mean **7,294 ms**, p90 **20,519 ms** | Route routine steps through a sub-second decision model (**~430–500 ms** observed on Jev 1.14) before invoking an LLM |
| Mechanical browser actions & reads dominate tool volume | **~85%** of 3,559 tool calls (`get_accessibility_tree` **29.6%**, `click_ax` **12.9%**, `click` **9.2%**, `read_page` **5.9%**, `scroll` **5.1%**, `set_field`/`type_*` **7.8%**, `navigate` **4.7%**, `wait_for_stable` **4.2%**, `inspect_viewport` **2.8%**, `press_keys` **1.4%**) | Use observed AX controls and numbered Vision targets for routine interactions |
| Vision Mode ("Tesla mode") bypassed fast decisions | **67.3%** of trace checkpoints carry screenshots, yet `_maybeJevFastTurn` immediately returned `null` in Vision Mode | Let an image-capable decision model select a numbered control on the current viewport |
| Single-call turns & sequential multi-URL research | **97.5%** of tool turns emit 1 call; `fetch_url`/`research_url` (**2.7%**) execute serially in `_executeToolBatchInner` | Partition contiguous read-only calls into a bounded parallel pool (`fetch_url`: 6, `research_url`: 4) and request same-turn reads for independent user-supplied URLs |
| High daily volume of internal helper LLM calls | **429–602** internal helper calls/day (`planner`, `run_mode`, `semantic_*`, `completion_verifier`, `ask_handoff`) | Consolidate turn-start checks (`run_mode`, `plan_need`, `research_intent`) into one parallel decision request and run semantic batches concurrently |

### Core Design Principles

Stage 1 handles eligible browser steps using a closed set of actions and observed targets. A direct action enters the normal tool dispatcher, including its permission, confirmation and loop checks. A typed escalation hands control back to the active model. On a changed page the router can try Stage 1 again.

For manual runs, the lightning switch enables Stage 1 when the configured provider supports browser decisions. Enabling the browser feature explicitly in Decision settings also selects it until the user chooses a setting in the composer. The saved composer choice survives a change of chat provider. New managed profiles retain the existing opt-in default.

### December trace review

The 19 exports spanning 50.0.0 through 50.1.2 contain 39 distinct run IDs. Sixteen runs handed off to a different mode. Among the other 23 runs, 12 reached `done`. All three `page_unstable` outcomes occurred on 50.1.2. Across those three runs passive DOM updates superseded 38 proposed `type_text` calls before dispatch. The longest run lasted 1,023 seconds. The archive contains no 50.1.3 runs.

The model requested 16 network reads, each in its own response. In a local six-source benchmark on installed Chrome 158, four rendered sources and two HTTP GETs took a median of 2,628 ms at `6dcf9a0ce` and 1,429 ms with the revised scheduler (three runs per build). Peak simultaneous reads rose from four to six. All six results returned in request order and the extension closed every research tab. These timings cover tool execution on a loopback fixture.

On installed Firefox 161 a seven-source run also reached six simultaneous reads and closed all its research tabs. For vision decisions on Chrome 158, preparing a 1440 × 900 frame with 12 numbered targets took a median of 21.90 ms, down from 45.25 ms over 20 alternating samples per implementation. The marked image bytes were identical.

A live managed Compass run on Chrome 158 compared three MDN HTTP status references. The decision model selected multi-source research, and the chat model requested the three GETs in its first turn. Chrome recorded their starts within 0.55 ms of one another. All three returned HTTP 200 within 431 ms of the first start. The run completed in 9.57 s, including one-time host approval, and correctly distinguished HTTP 201, 204 and 304.

In a three-field draft on installed Chrome 158 with the live managed provider, both review runs filled the expected values with one AX mapping decision and zero submits. They finished in 11.13 s and 12.35 s. The same task on the base build took 12.58 s and 13.04 s. The small sample verifies the removed preparation call. Longer series are needed to estimate end-to-end latency across sites.

## 2. System Architecture Diagrams

### 2.1 Two-Stage Decision-First Execution Loop

```mermaid
flowchart TD
    A["Current task and browser state"] --> B{"Stage 1 eligible?"}
    B -->|AX| C["Bounded controls, options and page evidence"]
    B -->|Vision| D["Numbered controls on the current viewport"]
    C --> E{"Confident action with an observed target?"}
    D --> E
    E -->|Yes| F["Normal tool dispatch and runtime guards"]
    E -->|No| G["Stage 2 active model"]
    B -->|No| G
    G -->|Tool calls| F
    F -->|Updated page state| A
```

### 2.2 Provider-Agnostic Capability Negotiation (Jev 1.14 First)

```mermaid
flowchart LR
    CFG["Decision Settings + Active Provider<br/>(decision-config.js)"] --> CAP["resolveDecisionCapabilities()<br/>choice | noul | score | box | images | longContext | imageProtocol | maxTextBytes"]

    CAP -->|"compass / typesafe jev-1.14.0 / jev-latest"| J14["Jev 1.14 Full Path<br/>choice+noul+score+box | typesafe_assets PNG/JPEG | 128 KB Long-Context"]
    CAP -->|"typesafe jev-1.13.0"| J13["Jev 1.13 Path<br/>choice+noul+score | typesafe_assets + numbered targets"]
    CAP -->|"openrouter / local"| EXT["External SystemOne Path<br/>image_url if vision supported | 1500 B cap for clef-flash | optional box"]
    CAP -->|"webgpu_chat (Compass VLD) / webgpu_d1"| LOC["On-Device WebGPU Path<br/>webgpu_images | choice+noul+score (no box)"]

    J14 --> AX["AX-Tree & Vision Direct Routing"]
    J13 --> AX
    EXT --> AX
    LOC --> AX
```

### 2.3 Parallel Tool Execution & Decision Research Triage Pipeline

```mermaid
flowchart LR
    TC["Turn Tool Calls<br/>(from LLM or Stage-1 Decision Router)"] --> PART["partitionToolCallsForExecution()<br/>Contiguous PARALLEL_SAFE_TOOLS vs Serial Barriers"]

    PART -->|"Serial Barrier (click, type, navigate, browser_batch)"| SER["Sequential Execution<br/>(Exact existing lifecycle & guards)"]
    PART -->|"Contiguous Parallel Span (>= 2 calls)"| PRE["Preflight Validation & Deduplicated<br/>Permission Gate by (capability, host)"]

    PRE --> POOL["Bounded Concurrent Pool<br/>fetch_url max 6 | research_url max 4 hidden tabs | shared AbortSignal"]
    POOL --> ORD["Reassemble Results in Original<br/>tool_call_id Order + Loop Accounting"]

    ORD -->|">= 2 URLs & decisions enabled"| TRI["Single Parallel Decision Request<br/>choice verdict per source"]
    TRI --> MSG["Append Ordered Tool Messages +<br/>Optional triage.verdict on each result"]
    ORD -->|"< 2 URLs or decisions off"| MSG
```

---

## 3. Provider-Agnostic Decision Contract & Verified Jev 1.14 Wire Format

### 3.1 Verified Live TypeSafe Jev 1.14 Wire Contract

Live smoke verification against `POST https://api.typesafe.ai/v1/systemone` (read-only probe with `jev-1.14.0` and `jev-latest`) confirmed the following wire details:

- **Endpoint:** `POST https://api.typesafe.ai/v1/systemone`
- **Default Model ID:** `jev-1.14.0` (calling `jev-latest` also resolves to `"model": "jev-1.14.0"` in the JSON response; `systemone-judge.js` accepts any `jev-*` version when `jev-latest` or `jev-preview` is configured).
- **Observed End-to-End Latency:** **432–500 ms** for a combined multimodal `choice` + `noul` + `box` request on a 1280×720 PNG screenshot.
- **Image Asset Transport (`assets`):**
  - Requires request header `TypeSafe-Danger-Zone-Images: true`.
  - Top-level `assets` map: `{ "<ref>": { "type": "image", "format": "png" | "jpeg", "data_base64": "<raw-base64>" } }`.
  - **Dimension Constraint (Critical):** Each side of an image sent to TypeSafe `assets` MUST be between **280 px and 1568 px** (smaller images return HTTP 400 `"Invalid image dimensions."`), and only **static PNG or JPEG** formats are accepted (no WebP).
- **Long Context Mode:**
  - Opt-in request header `TypeSafe-Danger-Zone-Long-Context: true` raises context limits up to 262k tokens (client enforces a bounded `128_000` byte cap for predictable latency).
- **`box` Primitive:**
  - Request question: `{ "type": "box", "instructions": "..." }`.
  - Response answer: `{ "type": "box", "box": { "top": 0.59, "bottom": 0.68, "left": 0.25, "right": 0.77 }, "confidence": 0.84 }`, where all four coordinates are normalized floats in `[0, 1]` (`top < bottom`, `left < right`) and `confidence` is in `[0, 1]` (or `null`).
- **Usage Accounting:** `usage.input_tokens` and `usage.output_tokens` are non-negative integers (`output_tokens` may be `> 0` on `box` responses, e.g., `66`, while billed at `$0.042 / 1M` input tokens and `$0` output tokens).

### 3.2 Normalized Provider Capability Matrix

Every resolved decision configuration from `resolveDecisionConfig()` includes a normalized `capabilities` descriptor:

```js
{
  choice: true,
  noul: true,
  score: true,
  box: boolean,
  images: boolean,
  longContext: boolean,
  imageProtocol: 'typesafe_assets' | 'image_url' | 'webgpu_images' | 'none',
  maxTextBytes: number,
}
```

| Provider (`decisionProvider`) | Default Model | `box` | `images` (`imageProtocol`) | `longContext` (`maxTextBytes`) | Notes |
| --- | --- | --- | --- | --- | --- |
| `typesafe` | `jev-1.14.0` | **Yes** (`jev-1.14+`, `jev-latest`, `jev-preview`) | **Yes** (`typesafe_assets`, PNG/JPEG 280..1568 px) | **Yes** (`128,000` B; header sent when `>16 KB`) | Primary V50 reference model |
| `typesafe` (explicit older) | `jev-1.13.0` | No | **Yes** (`typesafe_assets`) | **Yes** (`128,000` B) | Preserves full backwards compatibility |
| `openrouter` | `cloudflare/clef-flash` (or user choice) | Opt-in (`decisionBoxSupported`) | Configured (`image_url`) | No (`1,500` B for `clef-flash`, `16,000` B otherwise) | Strict byte-budget enforcement |
| `compass` | Managed (`jev-1.14.0`) | **Yes** (`box` enabled) | **Yes** (`typesafe_assets`, PNG/JPEG 280..1568 px) | **Yes** (`128,000` B; header forwarded when `>16 KB`) | Managed `api.webbrain.one/v1/decisions` proxy (`webbrain-cloud`) |
| `local` | `kev-latest` (or user LAN model) | Opt-in (`decisionBoxSupported`) | Configured (`image_url`) | No (`16,000` B) | Uses Chrome offscreen proxy on LAN hosts |
| `webgpu_chat` (Chrome only) | `Compass VLD v6 2B` | No | Yes (`webgpu_images`) | No (`16,000` B) | On-device; `requiresIndependentSuccessConfirmation` |
| `webgpu_d1` | `D1 FP16` | No | Yes (`webgpu_images`) | No (`16,000` B) | On-device; `requiresIndependentSuccessConfirmation` |

### 3.3 Provider Runtime Routing & Feature Availability Matrix

Across deployment topologies (`decision-config.js`, `decision-availability.js`), WebBrain resolves decision routing without requiring repeated key entry once configured (`typesafeApiKey`, `decisionProvider`, and `decisionMode` persist in extension storage). Provider precedence in `selectedDecisionConfig()` is:
1. Explicit `webgpu_d1` (`decisionMode: 'on'`, consented) or explicit `webgpu_chat` (`decisionMode: 'on'`, Chrome)
2. Active **WebBrain Compass** (`provider: 'compass'`)
3. Stored BYOK provider (`typesafe`, `openrouter`, or `local`)

In default `decisionMode: 'auto'`, if an in-browser decision model with a trained probe (`webbrain-one/webbrain-compass-vld-v6-2b-onnx`, `webbrain-one/webbrain-compass-vld-tiny-v5-onnx`, or consented `webgpu_d1`) is downloaded and free on the WebGPU worker, it handles local checks (`done`, `watch`, `completion`) as `local_assist`; on WebBrain Compass, `semantic`, `classifications`, and V50 `browser` AX/Vision routing stay on Compass's managed endpoint.

Stage 1 Vision requires an enabled browser decision feature and a provider configured to accept images. The provider's image protocol determines how WebBrain sends the numbered viewport. The same candidate selection works with or without the optional `box` primitive. Independent network reads can still run concurrently with decision models switched off. Optional research triage uses the classifications switch.

## 4. Tool and Classifier Routing

### 4.1 Vision Mode

The browser checks visible controls and returns up to 96 candidates to the extension, favoring the working area over global navigation. Headers and footers inside a document section count as part of that section. Before truncating the list, the browser moves up to four uniquely labeled actions from toolbars, headers and footers to the front. This keeps those controls available even when the request uses a different language or refers to an earlier task.

On crowded screens the extension keeps the first 18 candidates and can use up to six more places for labels that share words with the task. The task stays out of the page probe. Matching words affects only which controls get a number.

The extension draws up to 24 numbered controls on a current viewport image offscreen. Stage 1 receives the marked image, candidate descriptions, task and recent attempts. It can select a candidate, scroll, press an allowed key, flag possible completion, or escalate. Each choice identifies the type of control and its region on the screen. Labels stay inside the untrusted page data. A click resolves against the same viewport geometry even when the main model has an active zoom. Confidence checks and the normal tool guards apply before dispatch.

After an agent-initiated navigation, Jev can select from fresh candidates on the destination page. The active model handles zoom, visual targets without a matching DOM candidate, and steps that require composing text. A current browser observation can identify an already-focused writable editor so the model can type directly. A completion candidate goes through the usual completion checks.

Vision can start after an initial viewport resize while the provider loads. A page-originated top-frame style edit invalidates the old visual decision. Jev can resume once the screen has a fresh observation. The AX route keeps its veto. User activity, steering and ambiguous navigation still take priority.

In a trace, `system_one` notes with phase `browser_decision_gate` record changes in browser-decision eligibility for vision and AX. The preference identifies the composer choice, the browser decision setting, or the default. The reason distinguishes a disabled route, an interruption, a missing fresh frame, and a repeated observation. Use `vision_fast_turn` to examine the vision decision or fallback.

### 4.2 AX-Tree Mode

The rich AX router uses a bounded set of up to 64 controls. Its request includes page evidence, observed options and prepared field values, subject to the provider's byte budget. Trimming a control also removes it from target choices and removes its options. Link hints keep origin and path while dropping query strings and fragments.

Stage 1 can click an observed control, fill one or more fields, choose a native select option, set a checkbox, scroll, press an allowed key or wait for a stable page. It can also flag possible completion or escalate. Smaller-context providers use the compact AX path by default.

### 4.3 Internal Classifier & Verifier Consolidation

1. **Turn-Start Parallel Bundle (`agent.js` `_routeAutoRunMode`):**
   - Evaluates `run_mode`, `plan_need`, and `research_intent` (`none | single_source | multi_source_parallel`) in **one single decision-model request** overlapped with initial page capture.
   - When `plan_need === 'direct'`, `try` mode skips the full `planner.js` LLM call.
2. **Semantic Language Decisions (`semantic-decisions.js`):**
   - `deletion_request`, `deletion_prerequisite`, `user_turn_kind`, `run_mode`, `plan_need`, `carousel_order`, `done_summary`, `page_read_scope`, `incomplete_task`, `sending_forbidden`, `calculation_request`, `carousel_control`, `status_message`, `workflow_state`, `control_effect`, `field_purpose`, `message_control`, `message_field`, `message_author`, `form_field_match`, `message_status`, `follow_state`, `home_instance`, `metadata_field`, `publication_field`, `review_thread_control`, `page_blocker`, `progress_action`, `control_repeat`, `missing_value` — all pass through the decision model first; multi-item batches run with bounded concurrency (`3`).
3. **Multimodal Completion & Watch Verification (`completion-runtime.js`, `scheduler.js`):**
   - When `capabilities.imageProtocol === 'typesafe_assets'`, `completion-runtime.js` attaches screenshots via `assets` + `TypeSafe-Danger-Zone-Images: true` so Jev 1.14 visually verifies completion alongside AX evidence.

### 4.4 Stage-2 Typed Escalation Taxonomy

Every non-direct decision outcome returns an explicit `stage2` escalation code:

| `stage2` Code | Trigger / Included Tools | Stage-2 LLM Execution Strategy |
| --- | --- | --- |
| `llm_compose_values` | Form fields need values composed or extracted, or the `chat_send` body is unavailable | For explicit assignments to every named field on one observed form, Stage 1 checks the complete form and each literal-to-field mapping in one decision. Ambiguous assignments and unconfirmed mappings use the normal model preparation and mapping steps. Batch writes run in order and revalidate each target. |
| `llm_research_plan` | The task needs external sources | The active model plans the reads. When turn-start routing identifies multiple sources, the model can group independent URLs from the request or from a source directory it reads. A URL that depends on an earlier result waits for that result. |
| `llm_synthesize_answer` | Ask-mode Q&A, translation, summarization, comparison, or Act task `done_ready` verification & final response | Full Stage-2 answer synthesis (streaming in Ask; verified `done` summary in Act). |
| `llm_dev_or_code` | Dev tools (`execute_js`, `inject_css`, `patch_element`, `inspect_element_styles`, `read_console`, `inspect_network_requests`, `read_page_source`), complex `extract_data`, `calculate` | Full Stage-2 LLM turn with Dev/extraction schemas. |
| `llm_complex_ui` | `drag_drop`, `drag_at`, `iframe_*`, `promote_iframe`, `shadow_dom_query`, `upload_file`, `execute_webmcp_tool`, `solve_captcha`, `generate_image`, `schedule_*`, `download_*`, `scratchpad_write`, `progress_update` | Full Stage-2 LLM turn. |
| `llm_clarify_or_guard` | `clarify`, sensitive credential/payment/OTP pages (`hasSensitiveControls`), or hard-guard confirmations | Full Stage-2 LLM turn or direct WebBrain hard-guard confirmation card. |
| `llm_low_confidence` | Decision model confidence `< threshold`, malformed/timeout error, or unsupported snapshot | Single-step Stage-2 fallback; **context-scoped cooldown** only (re-arms automatically as soon as URL, DOM structure, or screen changes). |
| `llm_coordinate_target` | A visual target lacks a usable numbered candidate or viewport | The active model handles visual targeting. |

---

### 4.5 Reusing a plan after a scheduled pause

In Try mode, a task that pauses before making a change can keep its approved plan. The extension stores a bounded checkpoint in session storage for the tab. It binds the scheduler job to the original user turn, conversation, pinned plan and document. The check includes the URL, page title, heading, account and revision when available. The first scheduled run checks these values again. A changed target, missing checkpoint, interrupted run, previous mutation or specialized workflow keeps the usual planner. The `resume_plan` trace event records the choice.

A reused plan starts with fresh execution and submission records. WebBrain reads the current page and gives the full model the first decision. The user’s original request still controls what the agent can do. On eligible single-action vision tasks, compact completion requires a separate visible prerequisite before and after the click and a newly visible result. If either is missing or the model cannot quote both, the ordinary completion path remains available.

### 4.6 Repeated vision requests

On repeated full-tier Vision Act calls with native tools, WebBrain Cloud, WebBrain Companion and Gemini can send shorter descriptions for standard tools. Both streaming and ordinary requests preserve the argument schemas, tool list and any custom descriptions. A repeated read can refer to the latest identical result within the same turn. Complete earlier JSON responses can lose formatting whitespace when they round-trip exactly. These changes apply only to the outgoing request. Recovery and incomplete batches retain the full context. The `vision_request_reduction` event records counts and characters saved without recording page text.

### 4.7 Short follow-ups and control readings

When the decision model is off, the active full-tier model can answer one
page-free `run_mode` question while the new turn gathers context. This is
limited to short requests after a completed Act task. The question includes
the user's earlier task and corrections. Attachments, selection prompts,
clarification-dependent answers, Strict Secret mode and interrupted tasks
take the regular route. The probe has a 2.5 second budget. Its verdict is
local to that turn, even when another tab repeats the same request. Unclear
answers leave the turn in Ask. Act still checks the target and permissions afresh.

Foreground caption checks share outstanding reads for matching labels on the
same observation. After a speculative decision times out, a matching check
within ten seconds can go directly to the active model. No timeout supplies
a verdict. In `predispatch_timing`, `submitCaptionDecisionMs` includes the
decision queue time. `submitCaptionQueueMs` sums potentially overlapping
slot waits, and `submitCaptionMainMs` covers the fallback calls. All three
are diagnostic details within the total caption reading time.

## 5. Parallel Execution Architecture

The dispatcher groups contiguous built-in `fetch_url` GET/HEAD calls without replay IDs and `research_url` calls. It admits up to six reads at once, including at most four rendered research tabs. A fifth tab waits while a plain fetch can use a free slot. Grants are checked before dispatch, and results return in the original tool-call order. Navigation, mutations, custom skills and other tools form serial barriers. Callers that require a single active-operation checkpoint keep serial dispatch.

Parallel runs record pending calls before browser work begins. Stop preserves completed results and accounts for omitted or cancelled calls. Hidden research tabs close and release their pool slots after cancellation, including a Stop that arrives during tab creation.

The scheduler saves one pending operation for a group of independent reads, including on a scheduled resume. It dispatches concurrent reads only for distinct targets that already have the required permission. Repeated targets and new permission prompts keep individual checkpoints. The scheduler clears the group's checkpoint after all outcomes are known and the conversation has been saved. A restart with a pending checkpoint requires reconciliation before any retry.

In interactive runs with classifications enabled, one optional request labels each eligible source as relevant, duplicate, irrelevant or blocked/paywalled. The result's `triage.verdict` accompanies the source content. Failed or unavailable triage leaves that content available for synthesis. Scheduled runs use the original results immediately.

Semantic classification chunks can run up to three at a time. Metered foreground workers reserve budget before starting a request. When the remaining budget can cover only one estimate, later chunks wait for actual usage before trying again.

---

## 6. Safety, Guards, Privacy & Chrome/Firefox Parity

- **Hard Guards Untouched:** Every Stage-1 tool call enters `_executeToolBatch` and runs full pre-dispatch probes (`_detectLikelySubmitAction`, `credential-not-provided`, `deletion_request`, `recipient`, `social-publication-authorization-guard`, `visionDomProbe`, `_visionStabilityBlock`).
- **Decision inputs.** AX takes the existing fallback on sensitive task patterns and snapshots flagged with sensitive controls. Vision uses the existing task and password checks. Eligible Vision decisions send screenshot pixels to the configured image-capable decision provider, subject to the user's screenshot-redaction settings. Visible content can include personal data.
- **Untrusted evidence.** Browser state and research excerpts are bounded. Remote AX evidence applies text redaction and removes URL queries and fragments from links, including link text in the page excerpt.
- **Privacy-Safe Trace Telemetry (`trace/privacy.js`):** Only allowlisted enum strings (`decision`, `reason`, `model`, `phase`, `engine`, `modality`, `outcome`, `stage2`, `protocol`), bounded numbers (`boxConfidence`), booleans (`autoZoomed`), and `parallel_batch` counts (`toolCount`, `concurrency`, `wallMs`, `triageUsed`, `tools`) are retained—never raw URLs, page text, or prompts.
- **Chrome / Firefox Parity:** `systemone-judge.js`, `systemone-fast.js`, `systemone-evidence.js`, `semantic-decisions.js`, `parallel-tools.js`, `decision-router.js`, `decision-vision.js`, `completion-verifier.js`, `completion-runtime.js`, `vision-runtime.js`, and `accessibility-tree.js` remain **byte-identical** across `src/chrome/` and `src/firefox/`. Platform-specific `decision-config.js` preserves Chrome's `fetchWithFallback` offscreen proxy and `webgpu_chat`.

---

## 7. Phased Delivery & Stacked PR Plan

| Phase | Branch (Parent) | Scope | Primary Verification Gate |
| --- | --- | --- | --- |
| **Phase 0** | `feat/v50` (`main`) | Live Jev 1.14 smoke check + `docs/v50-decision-first-architecture.md` + cross-links | `git diff --check` |
| **Phase 1** | `feat/v50-phase1` (`feat/v50`) | `jev-1.14.0` client, `box` + `assets` + `Long-Context`, provider capabilities, `completion-runtime` vision, parallel semantic chunks, `research_intent` | `test/v50-decision-capabilities.mjs`, `npm run test:systemone`, `test/auto-mode*.mjs` |
| **Phase 2** | `feat/v50-phase2` (`feat/v50-phase1`) | `parallel-tools.js`, `_executeToolBatchInner` parallel span runner, `researchUrl` 4-tab pool, decision research triage, `tools.js` guidance | `test/v50-parallel-tools.mjs`, `npm run test:browser-batch`, `test/network-lifecycle.mjs` |
| **Phase 3** | `feat/v50-phase3` (`feat/v50-phase2`) | 64-control AX snapshot + links/scroll/excerpt, `decision-router.js`, 8 typed `stage2` escalations, `_v50PrepareResearchPlan`, auto-pagination | `test/v50-ax-router.mjs`, `npm run test:systemone:fast` |
| **Phase 4** | `feat/v50-phase4` (`feat/v50-phase3`) | `decision-vision.js`, `VisionSession` decision frame + WebP→JPEG re-encode, initial `box` prototype, subsequently replaced in production by numbered viewport targets (section 4.1) | `test/v50-vision-router.mjs`, `test/vision-mode*.mjs` |
| **Phase 5** | `feat/v50-phase5` (`feat/v50-phase4`) | `trace/privacy.js` V50 scalar telemetry, `test/jev/benchmark.mjs`, Chrome/Firefox parity assertions, full regression run | `test/v50-trace-telemetry.mjs`, `npm run test:shard:quick`, `npm run test:shard:runtime-unit` |
