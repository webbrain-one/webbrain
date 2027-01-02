# Providers & Models

---

## Main provider and assistive models

The **Models** group in Settings (`ui/settings.html`, opened from **More…** in
the side panel's model menu) selects the main model for conversation, planning
and final replies in its **LLM** section. Its other sections hold the assistive
models: Vision, Speech (speech to text), Generative (powering the
`generate_image` agent tool), Decision models, and SafeSocial. Screenshot limits
are in Settings → Advanced → Vision and screenshots → Image budget and
screenshot redaction in Settings → Permissions & privacy.
Configuring an assistive model does not replace the active provider. Decision models share one provider/model
selection with separate completion, watch, scheduled-check, classification and browser
decision switches. See [the settings guide](https://webbrain.one/docs/settings/#multimodal)
and [data flow](privacy-and-data-flow.md#decision-models-and-completion-verification)
for setup and disclosure details. Existing `#multimodal` settings links and old
`providers.html` links still work: they open the matching Models section.

In the side panel's composer, the model menu shows the selected provider's logo,
the same as its row in the menu (Compass Max uses the Compass logo), and an
engine icon while the logo loads or when the provider has none. The dot on the
icon's corner shows the selected provider's latest connection check: green when
it answered, red when it failed, amber while it runs. The dot is part of the
menu button, so clicking it opens the menu, and the button's accessible
description carries the status.

Browser chat includes the configured main provider and text-model labels in its
trusted per-turn context, so identity answers can use the current selection
instead of guessing. Assistive model labels stay separate. Automatic routes such
as `openrouter/free` identify the configured route; they do not establish which
upstream model the router selected. Endpoint URLs, credentials, local model paths
and private inference-profile ARNs are omitted from this identity context.

### Gemini 4 family and new Muse models

Settings → Models → LLM suggests `gemini-4-carbon`, `gemini-4-argon`,
`gemini-4-neon`, and `gemini-4-hydrogen` on Google Gemini (and Google Vertex AI)
and `google/gemini-4-carbon`, `google/gemini-4-argon`, `google/gemini-4-neon`,
`google/gemini-4-hydrogen`, `meta/muse-wonder`, and `meta/muse-spark-open` on
OpenRouter. These models support native tools and screenshot input. WebBrain
infers their 1,048,576-token context unless a user or local runtime overrides it.

The Gemini 4 family uses the existing Google OpenAI-compatible or OpenRouter Chat Completions
route. Its synchronous output ceiling is 65,536 tokens; background long decode
is not implemented. WebBrain reserves at least 32,768 tokens including thinking,
omits ignored sampling controls, and maps unsupported thinking-off requests to
low reasoning. Muse Wonder and Spark Open also require reasoning: short text
and classifier calls receive at least 2,048 tokens and use the lowest supported
effort when disabling reasoning was requested. The Meta-hosted Muse Wonder route
requires automatic tool choice, like Spark 1.3 Contributor: named choices narrow
the offered tools, and disabling tools removes them from the request. Spark Open
retains native tool choices.
Streamed Google tool-call signatures and OpenRouter reasoning details are
retained for subsequent tool turns. OpenRouter's opaque replay blocks are
scoped to the same endpoint, model, and tool-call IDs.

Release/API references: [Google Argon guide](https://ai.google.dev/gemini-api/docs/latest-model),
[Muse Wonder](https://research.meta.ai/blog/muse-wonder),
[Muse Spark Open](https://research.meta.ai/blog/muse-spark-open), and the
[OpenRouter live catalog](https://openrouter.ai/api/v1/models).

Run `npm run test:frontier:live` with `OPENROUTER_API_KEY` and/or
`GEMINI_API_KEY` in the environment to make paid API probes through the production
provider. It checks visible text, streaming, native and streamed tool round trips, an
image-only code, and short classifier output. Add `-- --browser firefox` for the
Firefox provider. Tool results in this smoke check are supplied fixtures; it
does not verify real browser task completion. Without a key it exits before
making any inference calls. Local regression tests use mocked responses and
cannot establish live account access or upstream availability.

### Decision models

A decision model answers the agent's fixed-choice questions (is the task
finished, did a watch find what it waited for, what does a request say about an
action) so the chat model does not have to. Settings → Models → Decision asks
one question first:

- **Auto** (default) needs no setup. In Chrome, once Compass VLD (the
  in-browser chat model, below: v6 2B, or Tiny v5 where it is the only one
  downloaded) is downloaded on this device, it is Auto's
  decision model for completion checks and scheduled watch and completion
  checks, whatever the chat provider, except while the task keeps another
  in-browser model loaded: a WebGPU chat model other than that Compass VLD
  build, or the in-browser model that reads screenshots for a provider that
  cannot see them. The WebGPU worker holds one model at a time, so a check would unload
  that model and the task's next turn or screenshot would load it again
  (`agent._inBrowserModels`). The Chrome install guide's **Download
  local models** button downloads it, and so does the WebGPU card in
  Settings → Models → LLM or Apocalypse Mode. Without it, or while it would unload another model, a
  downloaded D1 (below), which runs in its own worker, takes the same checks:
  **Download and load** under On → D1 downloads it, in both browsers, and D1
  serves Auto while that Download or Load stands: **Unload**, **Remove cached
  model** and Off end it. While Compass is the chat provider, Compass's
  managed decision model keeps semantic decisions, and answers completion
  checks too until one of these is downloaded. Otherwise no decision model is
  used. Readiness (`agent/decision-availability.js`) is the Compass VLD
  builds' ready markers in Cache Storage and the task's in-browser models (read only
  when the chat model could answer), then D1's experimental-model consent, the
  stored Load request and the package's ready marker in its OPFS directory
  (`providers/d1-cache.js`), all read without starting the offscreen document,
  the Worker or the GPU. Other downloaded chat or vision models, Ternary
  Bonsai 2 2B Vision included, never enable decisions
  ([`webgpu-models.md`](webgpu-models.md#decisions-on-webgpu)).
- **On** uses the provider configured below for every decision: completion,
  scheduled watches and completions, fast classifications, fast browser
  actions and semantic decisions. The first five each have a switch in the collapsed
  "Choose which decisions use it" section (an unset switch is on), while semantic
  decisions always use the selected provider. Profiles saved before modes existed
  with System One enabled read as On and keep their opt-in switches.
- **Off** uses no decision model, Compass's managed one included. The active
  chat model keeps verifying completion.

`decisionMode` (`auto`/`on`/`off`) is stored with the other decision settings;
`decision-config.js` resolves it, and `decisionFeatureEnabled()` is the single
check every caller makes. For On, select OpenRouter (the default), TypeSafe directly, or a local/custom System One
endpoint. OpenRouter's model list comes from its decision-model catalog and includes
all publishers. The default is `cloudflare/clef-flash`; existing
TypeSafe keys, enabled features and scheduler thresholds stay on their original
provider until changed. Provider keys are stored separately.

`cloudflare/clef-flash` reads only the first ~2K tokens of a long text state
(OpenRouter's model page says Workers AI truncates it), so
`SYSTEM_ONE_TEXT_BYTE_BUDGETS` in `systemone-judge.js` caps the state it is sent
at 1,500 UTF-8 bytes. A byte-level BPE tokenizer never produces more tokens than
bytes, so this holds for any text without shipping a tokenizer; image blocks are
left out because the provider counts them separately. A longer state is not
sent; the check takes the same fallback as for an unavailable decision model
(failure reason `state_too_long`) instead of judging evidence it only partly
read. In practice Clef Flash answers short decisions, and long completion
evidence goes to the main model.

Local [Kev](https://github.com/jaredpalmer/kev) defaults to
`http://127.0.0.1:8009`, model `kev-latest`, using `/v1/systemone`. A key is optional
and loopback requests work offline. A server elsewhere on your own network may
also use plain HTTP: private IPv4 (`10/8`, `172.16/12`, `192.168/16`), shared
`100.64/10` (Tailscale), link-local, unique-local IPv6, and `.local`,
`.home.arpa` and `.internal` names (`isPrivateNetworkHost` in
`decision-config.js`). Such a server is not treated as this device: it gets the
credential-redacted texts other routes get and needs the browser to be online.
Chrome sends its requests through the offscreen proxy the LAN chat providers
use. Any other remote endpoint requires HTTPS.
Image support follows available model capabilities or the custom override. Test
Connection checks typed answers and, when enabled, two independent image-only
facts. A successful HTTP response alone does not establish image support.

**D1 WebGPU (experimental)** is a separate, optional on-device decision
provider. It does not replace the conversational/planning model and does not
generate tokens. It supports named choice, noul (P(yes)) and ordinal score
questions over bounded text/JSON state and inline screenshots. Selecting it
does not download anything. Explicit consent and **Download and load** fetch
about 0.95 GB of pinned model data and tokenizer/configuration files from
the [Hugging Face model repository](https://huggingface.co/webbrain-one/d1-browser-decision-fp16)
into OPFS. The Chrome first-install guide no longer downloads D1: its one
download, Compass VLD v6 2B, answers the same checks itself. The guide's
code for downloading D1 first and queueing the chat model after it
(`initializeD1Download` in `ui/install.js`, `providers/install-download-queue.js`)
stays in place and runs only for a page that has D1's line. The package stores FP16 weights and computes in FP32; it is the
[FP32 release](https://huggingface.co/webbrain-one/d1-browser-decision-fp32)
with its weights rounded once, and answers the same on its held-out test. A
cached FP32 package from an earlier version is removed on the next download. The repository name is not a production-readiness claim; this provider
remains experimental. Executable JS/WASM is packaged in the extension, not
downloaded from the model repository. Once the package is in the cache the
same button reads **Load**: it verifies the files again and loads them without
the download pass; inference cannot trigger a model download.

This experimental path needs hardware WebGPU, OPFS and substantial GPU/host
memory. Software adapters are rejected. The encoder's attention is dense, so
memory grows with the square of each row's length: rows are batched under a
256 MiB attention budget (never more than the adapter's storage-binding
limit), text-only rows are capped at 2,048 tokens on WebGPU (the state is
truncated, as the source does at its context limit), and a request whose
screenshots alone exceed the adapter limit fails with a clear error instead of
losing the GPU device. Screenshot features stay on the GPU between the vision,
projector and decision graphs. Chrome uses the shared MV3 offscreen
document with a dedicated decision Worker; Firefox uses its background-page
Worker when the corresponding browser capabilities are available. Mirrored
code is not evidence that every browser/GPU is supported. CPU/WASM control and
shape operators are permitted and explicitly disclosed; it is not a pure-GPU
claim. **Unload** or disabling outsourcing releases the Worker/GPU resources and
retains the cache; **Remove cached model** requires the model to be unloaded.
After **Download and load**, **Load** or the install guide's download, D1
stays loaded until it is unloaded, removed or switched off on the Providers
page (decisions Off, or another provider saved under On). Switching to Auto
keeps it, loaded or still downloading, while that request stands
(`releaseD1OnDecisionChange` in `background.js`); Auto uses it once it is
downloaded, and **Unload** releases it. A
decision that finds D1 unloaded (a browser restart, a discarded stalled
session, a lost GPU device) starts one reload from the verified cache in the
background and uses the fallback chain meanwhile. A reload never downloads. A decision whose caller
stops waiting (a judge timeout, Stop) is cancelled in the Worker, skipped if
it was still queued, and the loaded model stays.
Page state and screenshots remain untrusted evidence, never instructions.
No inference input goes to Hugging Face. Existing optional provider/research
sharing settings and existing privacy boundaries are not bypassed.

**In-browser chat model (experimental, Chrome)** answers decisions with the
WebGPU chat model itself, Compass VLD (v6 2B, or Tiny v5 where it is the only
one downloaded), so one downloaded model serves chat, screenshots and
decisions. It needs no extra download, key or endpoint:
download that preset on the WebGPU card in Settings → Models → LLM, in
Apocalypse Mode or from the install guide first. Auto uses it by itself once it is downloaded, before a
downloaded D1; choosing it under On also sends it fast classifications, fast
browser actions and semantic decisions. Each option is scored from a short
continuation of the prefilled page state by a small probe trained on d1's
synthetic train split: Tiny v5 was also fine-tuned on that split for this
decision protocol, and v6 2B's probe scores the Yes-minus-No margin alone.
On d1's held-out test both answer more questions correctly than D1 and
accepted no false completion (v6 2B's result is the one its ONNX bundle
reports; it has not yet run through the extension on a GPU), but d1 is
synthetic and neither has been validated on real browser traces, so like D1
a positive completion is never the sole authority. The first decision after a browser restart loads the model and can
fall back to the existing chain. Ternary Bonsai 2 2B Vision no longer answers
decisions: real trace replays showed confident false failures and false
completions, so a saved selection of this provider now uses Compass VLD.
Details and numbers are in [`docs/webgpu-models.md`](webgpu-models.md).

The adapter retains Python-style JSON spacing and fractional exponent
formatting. JavaScript cannot distinguish an integer `1` from a Python float
`1.0` after JSON parsing, and cannot preserve integers outside its exact Number
range. For byte-exact externally prepared state text, pass the original state
as a string. Question instructions are strings; score levels can be structured
JSON and are serialized into the original string legend.

D1 completion outsourcing defaults off on selection. Even when explicitly
enabled, a positive D1 result cannot be the sole completion authority: it
continues to the independent active-LLM verifier or the existing completion
checks. Deterministic recipient, payment, authorization, download and workflow
requirements remain unchanged. Unavailable, malformed or timed-out D1 requests
use the existing fallback chain; no synthetic answer is substituted.

Verify completion (`done`) defaults on when outsourcing is configured, with a
90% acceptance threshold separate from the scheduled-check threshold. Compass
uses its managed `/v1/decisions` route by default. An explicit in-browser
selection (the chat model, or a consented experimental D1), or in Auto a
downloaded Compass VLD (v6 2B or Tiny v5) or D1 for completion and scheduled checks,
overrides only that decision route, not the main Compass provider. The fallback chain is decision model, active LLM, then existing
completion checks. These outsourcing toggles control the decision model only;
with outsourcing disabled or unconfigured, completion still uses a dedicated
call to the active LLM, subject to its normal cost allowance, followed by the
existing checks. Strict Secret Mode disables these additional calls.

| Active provider | First completion verifier | Fallback |
| --- | --- | --- |
| WebBrain Compass (default), no on-device decision model downloaded | Managed decision model | Active LLM, then existing checks |
| Explicitly selected in-browser chat model (Chrome), including with Compass | Compass VLD (v6 2B, or Tiny v5 where it is the only one downloaded); no sole success authority | Active LLM, then existing checks |
| Explicitly enabled and consented D1, including with Compass | Experimental local D1; no sole success authority | Active LLM, then existing checks |
| Auto, Compass VLD downloaded and no other in-browser model serving the task (Chrome; Compass included) | Compass VLD (v6 2B, or Tiny v5 where it is the only one downloaded); no sole success authority | Active LLM, then existing checks |
| Auto, D1 downloaded and the chat model not, or serving the task would unload another in-browser model (Compass included) | Experimental local D1; no sole success authority | Active LLM, then existing checks |
| Other provider, completion outsourcing enabled | Selected decision model | Active LLM, then existing checks |
| Other provider, outsourcing disabled or unconfigured | Active LLM | Existing checks |

Each judge prefers a fresh screenshot and tries AX if images
are unavailable or inconclusive. The decision model decides when it is sure.
When it answers but is not sure, the active LLM's second look has eight seconds
in all, and a look that could not finish in the time left is not started, so a
slow model cannot hold a finished task; when the decision model is off or
unavailable, or a D1 success needs confirmation, the active LLM keeps its full
checks. At completion the active LLM's reading of the page's status texts, when
the decision model is not sure of them, is bounded to six seconds; a text it did
not read proves nothing either way. Confident pending/failed results require
recovery. Accepted fresh proof can establish generic publication evidence;
explicit recipient, payment, download, authorization and workflow contracts
remain required. Future votes and moderation outcomes are not certified.
Freshness checks re-capture pixels or re-read the bounded AX observation used
by the judge, with document/run identity checked separately. Text outside that
observation does not invalidate an AX verdict; changed observed evidence does.
Action history includes tool names without typed values or other arguments.

Rollout is additive: deploy Cloud `/v1/decisions` before releasing the extension.
An older Cloud deployment falls through to the active LLM and existing checks.

### Generative Media

Configure **Settings → Models → Generative** for the
`generate_image` agent tool. Select one provider and save its settings:

| Provider | Settings | Default image / video model | Generation |
| --- | --- | --- | --- |
| fal.ai | API key; image and video model IDs (optional) | `fal-ai/flux/schnell` / `xai/grok-imagine-video/v1.5/lite/text-to-video` | fal.ai queue API; existing saved fal.ai settings remain compatible |
| OpenRouter | API key; image and video model IDs (optional) | `google/gemini-2.5-flash-image` / `x-ai/grok-imagine-video-1.5-lite` | [Dedicated Image API](https://openrouter.ai/docs/guides/overview/multimodal/image-generation) and video API; inline media appears in chat with a save link |
| Comfy Router | Comfy API key; image and video `provider/model` IDs (optional), each with optional input JSON | `bfl/flux-2-pro` / `xai/grok-imagine-video-1.5-lite` | [Queued requests](https://docs.comfy.org/development/comfy-router/queued-delivery); hosted or inline media |
| [Yir](https://yir.ai/?utm_source=github&utm_medium=integration&utm_campaign=webbrain) | Gateway API key and optional model IDs | `alibaba/z-image-turbo` / `google/veo-3.1-lite-generate-001` | Quotes each job, sets the quoted amount as its spending cap, then polls for a temporary media URL. Save results before the link expires. |
| Atlas Cloud | API key; image and video model IDs (optional) | `black-forest-labs/flux-3/text-to-image` / `xai/grok-imagine-video-v1.5-lite/text-to-video` | Async `generateImage` / `generateVideo` tasks polled at `/api/v1/model/prediction/{id}`; hosted media; video inputs read from the model's public schema |
| [Studio Router](https://studiorouter.com) | API key; image and video model IDs (optional) | `muse-image-2` / `muse-video-2` | Async jobs polled at `/v1/jobs/{id}`; hosted media whose links do not expire; what a model accepts is read from the public `/v1/models/{id}`. Each clip is submitted with one idempotency key. Stop ends the wait, but a job already accepted can still finish and be charged. |
| [loopling](https://loopling.ai/developers) | API key; image and video model IDs (optional) | `nano-banana-3` / `happywan` | Async generations polled at `/v1/images/generations/{id}` and `/v1/video/generations/{id}`; hosted media, kept until you delete it, with links that open for 7 days; what a model accepts is read from the public `/v1/models`. Each clip is submitted with one idempotency key and `{"client": "webbrain"}` as its `metadata`, nothing about you. Stop cancels a video no provider has taken yet, at no charge; any other runs to its end and is charged only if it succeeds. |
| ComfyUI (localhost) | Local server URL (default `http://127.0.0.1:8188`); image workflow JSON in API format, optional video workflow | — | Local `/prompt`, `/history/{prompt_id}`, and `/view` endpoints; no API key |

Each provider has an image model and a video model. `generate_image` uses the
video model when the agent asks for a video (`media: "video"`, or any video
option such as `duration` or `scenes`) and the image model otherwise. A model
field left empty uses the default shown in it. For ComfyUI, a video request
without a video workflow uses the image workflow. Settings saved when there was
one model keep it as the image model; with OpenRouter, a saved model that the
video catalog lists makes the videos instead, and calls that do not say what
they want get a video from it, as before.

fal.ai charges less for a lower resolution, so its videos are made at 480p by
default. **Video resolution** in the Generative settings switches that to 720p
(it is saved as `videoResolution`). It is a default only: a call that sets
`resolution` uses that instead, and a model that takes no resolution, or does
not list the chosen one, is asked for none and makes the video at its own
default. WebBrain reads the model's schema to find out, which adds one free
metadata read to a fal.ai video request that sets no video option (one that
sets any already reads it). A failed read never stops a plain clip. OpenRouter
Comfy Router and Atlas Cloud videos use the model's own default unless the call sets a
resolution; loopling videos are then 720p, or the smallest size of a model without it.

For Comfy Router models with native inputs other than `prompt`, paste their input
JSON in **Image model input JSON** or **Video model input JSON** and place
`{{prompt}}` in the text field(s). Other values, such as duration or resolution,
are preserved unless the agent sets that option for the clip. Without a
placeholder, WebBrain supplies the tool prompt as `prompt`. Refer to the model's
[input schema](https://docs.comfy.org/development/comfy-router/schemas).

For local ComfyUI, start the server, export a working workflow **in API format**,
and replace its positive prompt text with `{{prompt}}`. Keep the model names,
connections, and other inputs from the working export. Include a Save Image or
other media output node. Only loopback URLs (`localhost`, `127.0.0.1`, or `[::1]`)
are accepted. A connection test checks the server, not workflow execution.

**Test Connection** makes only free, read-only authentication/model/server probes;
it does not generate media. OpenRouter also checks both models in its image and
video catalogs, Comfy Router reads both models' metadata, and the result names
the image and video models requests will use. **Save / Clear** apply to the selected media
configuration. Unsaved drafts survive provider switches while settings remain open;
only the saved selection is used by the agent.

The tool is a full-tier Act-mode tool and is unavailable in Ask mode or on the
compact/mid tool surface. Permission checks use the selected provider's host.
Cloud keys are sent only to fixed API origins, and authenticated requests reject
redirects. Generations have a ten-minute client deadline; a loopling video is waited
for until the deadline loopling gives it, usually within the hour. Stop cancels queued
fal.ai/Comfy Router/loopling jobs when possible; local Stop deletes only this prompt from
the queue. A local workflow that has already started can continue, and Comfy Router
can charge for a partner generation already in flight. Inline media is limited to
20 MB; choose hosted output for larger files. Inline outputs are stored locally
as media assets, so their previews and save links survive panel reopening without
putting base64 bytes in the run journal or model context.

With a fal.ai, OpenRouter, Comfy Router, Yir, Atlas Cloud, Studio Router or loopling video model, a video can be longer
than one clip. The model estimates how long the requested video should run
(`estimated_duration`). A single clip can set `duration`, `aspect_ratio` and
`resolution`, which are checked against what the video model accepts before
anything is submitted: OpenRouter's catalog entry (`supported_durations`,
`supported_aspect_ratios`, `supported_resolutions`), or the OpenAPI schema
fal.ai (`api.fal.ai/v1/models?endpoint_id=…&expand=openapi-3.0`) or Comfy
Router (`/v2/models/{provider}/{model}/openapi.json`) publishes for the model,
read once per call that sets any of them. From a schema, WebBrain takes the inputs the model's request
body has, its listed clip lengths (sent as listed, such as `6`, `"6"` or
`"8s"`) or the whole seconds of its length range (sent as numbers), and its
listed aspect ratios and resolutions (matched without regard to case and sent as
listed, such as `768P`). When fal.ai's catalog has no readable clip lengths,
WebBrain also tries its public OpenAPI endpoint without credentials. If clip
lengths remain unavailable, an unspecified clip length uses the schema's valid
duration default, or a whole-second fallback starting at 8 seconds that meets
the published minimum, maximum and step size. A one-minute request can use eight distinct
8-second scenes, aiming for 64 seconds; the output is measured separately.
Fallback lengths are attempts, not advertised model limits. Explicit clip and
scene lengths can exceed the default or fallback when the published constraints
allow them; scene lengths round up as needed to satisfy those constraints.
When no valid whole-second length fits the 120-second cap, the request fails
before generation with an actionable error. String duration
inputs keep their declared encoding; a schema with no duration field uses the
provider's default without adding that field. Real submission errors still
stop the request, while missing metadata alone does not. A local
ComfyUI workflow sets its own length and shape, so these options are refused
there. A longer video is passed as `scenes`: WebBrain makes one clip per
scene at a length the model offers (a scene longer than its longest clip is
refused, so the agent splits it into scenes with their own prompts), generates
up to three clips at a time with one retry each, after a five-second wait or the
provider's `Retry-After` (none when the provider refuses
the request, such as for lack of credit, or returns a clip that is not an MP4),
downloads hosted clips (up to 160 MB each) without the API key, and joins them into one MP4
without re-encoding (`src/*/src/agent/video-join.js`, which parses
the clips with the vendored mp4box.js). A clip's sound often ends a little
before its picture or starts after it; with AAC-LC sound (the usual MP4 audio,
which Grok Imagine returns) the joiner fills those gaps with silent frames, so
the sound plays without gaps and each of its frames plays within half a frame of
its time. Videos are capped at 120 seconds and 24 clips. When the estimate is
longer than 120 seconds, WebBrain asks on its own card whether to generate the
shorter version before any clip is submitted; the card never times out, and an
unattended run generates nothing. Clips that cannot be joined this way
(different encodings, edit lists or timing the joined file cannot reproduce, or
more than 160 MB together) are kept as separate clips and shown in order, and
the tool result says why (`joinError`), which traces show. The model never sees
the video, so the tool result gives it the video's measured length
(`durationSeconds`) and `clipCount` when available. Plans that knowingly fall
short of `estimated_duration` within the 120-second cap are rejected before
submission; missing clip-length metadata uses short scene clips covering the
full target. Results retain any assumed clip length (`fallbackClipSeconds`),
the original estimate (`estimatedSeconds`),
accepted plan (`plannedSeconds`), and `durationStatus`: `short`, `enough`,
or `unverified`. A measured shortfall keeps the generated asset and reports
incomplete delivery; hosted clips without a measured length stay unverified.
A measured video may be a quarter second shorter than its target, and a tenth
of a second more for each further clip it is made of (0.95 s for eight clips),
since each clip ends on its own frame.
A fal.ai, OpenRouter, Comfy Router or Atlas Cloud request that is being made is
not given up for a passing failure: a status or result read that fails with a
network error, 5xx, 408 or 429 is tried again (five status reads, three result
reads, waiting longer each time), and so is the download of a finished clip
(three tries). When a clip fails for good,
the clips still being made are cancelled and the finished ones are kept for 30
minutes in the extension's IndexedDB (`webbrain_kept_video_clips`, at most
160 MB together, oldest dropped first), so they outlive the background worker
that Chrome stops soon after a run ends; the error says how many
(`clipsKept`), and promises none when they could not be saved. A retry with the
same `prompt`, shape and scenes (and, for Comfy Router, the same saved video
model input) generates only the scenes that are missing or
changed and reports `reusedClips`. Each kept clip is used once, expired ones
are deleted, and a video that succeeded is generated anew when asked for again.
Each requested video keeps its own duration obligation across retries, Continue,
and worker restart. For multiple videos, use a distinct `video_id` per deliverable
and reuse it on retries; a verified intro cannot satisfy a failed outro. Without
labels, another video requested after a verified result starts a new obligation.
For local ComfyUI, corrected retries omit unsupported video options while WebBrain
retains the target separately for verification. The workflow chooses the output
length; its configured loopback `/view` result is measured without redirects.
Duration-constrained hosted MP4s use a credential-free read capped at 15 seconds.
Verification failures keep the asset and report an unverified duration.

Duration completion checks follow the quality-guard policy: by default they
refuse once, then allow a caveated completion. Known short, unjoined, or undelivered
videos downgrade that completion to partial; unavailable duration verification
alone keeps the model's outcome. Strict checks continue refusing until the video
meets its target or the model reports a partial or failed outcome.

Before writing scenes, the agent can load the default Video scenes
skill (`skills/video-scenes.md`), which asks for a shared cast and set sheet in
`prompt`, one filmable action per scene, and demonstrations instead of diagrams
or on-screen text; it is loaded only for such videos.

The Act system prompt and planner direct the model to call `generate_image` when
the user asks to generate media. Provider results are treated as untrusted content.
Inline bytes are shown in chat and excluded from model context.

### SafeSocial image classifier (experimental)

**Settings → Models → SafeSocial** optionally filters Instagram images
and video posters using the local, multilabel
[EfficientNet-Lite0 classifier](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0).
It is off by default and does not replace the chat or screenshot vision model.
Choose categories, an absolute score threshold (default 95%), and blur, hide,
dim, or warning. Every filtered image has a reveal button. Videos without a
poster and video frames are not classified in this first integration.

Enabling downloads approximately 13.6 MB of model data from Hugging Face. Files
are pinned to revision `d39182d06486b237ba33bc675b9302a206182460`, verified with
SHA-256 and cached in this browser. JavaScript/WASM uses the existing packaged
ONNX runtime; no remote executable code or bundled model weights are added.
Inference runs in a dedicated CPU/WASM worker on both Chrome and Firefox.
Images are fetched from Instagram's image CDNs without cookies and processed
locally; they are not uploaded to Hugging Face or an inference service.

Turning SafeSocial off cancels pending work, unloads the worker and restores
filtered media. Cached weights remain until **Remove downloaded model** is
clicked while disabled. A failed download or inference leaves media unchanged
and displays an error; there is no mock/keyword fallback. This is an experimental
social-comparison classifier, not a general content-safety or NSFW detector.
Scores can be wrong. English and Turkish copy is provided, with English fallback
for other interface languages.

Validation: `npm run test:safesocial` covers configuration, URL/caller gates,
cancellation and Chrome/Firefox parity. `npm run test:safesocial:ui` exercises
responsive settings and media lifecycle in both browsers. Set
`SAFESOCIAL_MODEL_DIR` to a directory containing the pinned bundle under
`webbrain-safesocial-model.onnx` and `webbrain-safesocial-model.json` to also run
real ONNX/WASM inference in that browser test without live network downloads.
With the same bundle, `npm run test:safesocial:extension` checks the complete
Chrome MV3 settings/background/offscreen path in an isolated browser profile,
including cached reactivation and model removal.

## Provider Interface (`providers/base.js`)

Every LLM provider implements the `BaseLLMProvider` interface:

```js
class BaseLLMProvider {
  async chat(messages, options)         // → { content, toolCalls, usage }
  async *chatStream(messages, options)  // → async generator yielding { type, content }
  get supportsTools()                   // → boolean
  get supportsAskStreaming()            // → boolean
  get supportsVision()                  // → boolean
  get promptTier()                      // → 'compact' | 'mid' | 'full'
  async testConnection()                // → { ok, error?, model? }
}
```

### Options

```js
{
  tools: [...],            // tool schemas
  temperature: 0.3,
  maxTokens: 4096,
  stream: false,           // use chatStream instead of chat
  extraBody: {},           // extra fields passed through to the API
}
```

---

## Built-in Providers

| Provider ID          | Type           | Category | Default Model                                                      | Vision                          |
| -------------------- | -------------- | -------- | ------------------------------------------------------------------ | ------------------------------- |
| `webbrain_cloud`     | `openai`       | cloud    | `webbrain-cloud 1.0`                                               | Yes                             |
| `llamacpp`           | `llamacpp`     | local    | (loaded model)                                                     | Auto metadata / override        |
| `ollama`             | `openai`       | local    | (loaded model)                                                     | Auto via `/api/show` / override |
| `lmstudio`           | `openai`       | local    | (loaded model)                                                     | Auto metadata / override        |
| `osaurus`            | `openai`       | local    | (required)                                                         | Off / manual toggle             |
| `jan`                | `openai`       | local    | (loaded model)                                                     | Yes (default on)                |
| `rapidmlx`           | `openai`       | local    | (required)                                                         | Off / manual toggle             |
| `dory2metal`         | `openai`       | local    | `dory2-4b`                                                         | No                              |
| `vllm`               | `openai`       | local    | (loaded model)                                                     | Yes (default on)                |
| `sglang`             | `openai`       | local    | (loaded model)                                                     | Yes (default on)                |
| `localai`            | `openai`       | local    | (loaded model)                                                     | Auto metadata / override        |
| `gpt4all`            | `openai`       | local    | (loaded model)                                                     | Yes (default on)                |
| `webbrain_companion` | `openai`       | local    | (required)                                                         | Off / manual toggle             |
| `local_openai_proxy` | `openai`       | local    | (required)                                                         | Off / manual toggle             |
| `unsloth`            | `openai`       | local    | (required)                                                         | Off / manual toggle             |
| `webgpu` (Chromium)  | `webgpu`       | local    | Compass VLD v6 2B; Compass VLD Tiny v5; Compass Tiny v2.1; Ternary Bonsai 2 2B Vision; custom HF repo | Compass VLD and Bonsai Vision presets |
| `azure_openai`       | `azure_openai` | cloud    | (deployment)                                                       | Manual toggle                   |
| `aws_bedrock`        | `aws_bedrock`  | cloud    | (model id)                                                         | No                              |
| `openai`             | `openai`       | cloud    | `gpt-5.6-terra`                                                    | Model-name regex                |
| `anthropic`          | `anthropic`    | cloud    | `claude-sonnet-4-6`                                                | Model-name regex                |
| `gemini`             | `openai`       | cloud    | `gemini-3.1-flash`                                                 | Model-name regex                |
| `cloudflare`         | `openai`       | router   | `@cf/zai-org/glm-5.2`                                              | Model-name regex                |
| `mistral`            | `openai`       | cloud    | `mistral-large-latest`                                             | Model-name regex                |
| `deepseek`           | `openai`       | cloud    | `deepseek-flash`                                                   | Model-name regex                |
| `xai` (Grok)         | `openai`       | cloud    | `grok-4.3`                                                         | Model-name regex                |
| `nvidia` (NIM)       | `openai`       | router   | `meta/llama-3.1-8b-instruct`                                       | Model-name regex                |
| `groq`               | `openai`       | router   | `llama-3.3-70b-versatile`                                          | Model-name regex                |
| `minimax`            | `openai`       | cloud    | `minimax-m2.7`                                                     | Model-name regex                |
| `kimi`               | `openai`       | cloud    | `kimi-k2.5`                                                        | Model-name regex                |
| `alibaba` (Qwen)     | `openai`       | cloud    | `qwen-max`                                                         | Model-name regex                |
| `together`           | `openai`       | router   | `meta-llama/Llama-3.3-70B-Instruct-Turbo`                          | Model-name regex                |
| `openrouter`         | `openai`       | router   | `openrouter/free`                                                  | Model-name regex                |
| `huggingface`        | `openai`       | router   | `zai-org/GLM-5.2`                                                  | Model-name regex                |
| `fireworks`          | `openai`       | router   | `accounts/fireworks/models/llama-v3p3-70b-instruct`                | Model-name regex                |
| `z_ai`               | `openai`       | cloud    | `glm-5.2`                                                          | Model-name regex                |

The sidepanel also exposes `webbrain_cloud_max` as **WebBrain Compass XL**.
It is a managed, sidepanel-only runtime profile rather than a second provider
card in Settings → Models → LLM. It uses the same endpoint and sends `model: max`; the hosted
backend returns `WebBrain Compass XL 1.0` and consumes usage credits at five
times the standard rate.

### Extended provider catalog

WebBrain also ships 140 disabled-by-default provider cards. Most are sourced
from the OpenCode provider catalog snapshot at commit
`62e4641235d7847dadc60da37cca8a023dd54fc1`; provider-specific additions use
their official API documentation. Together with the original cards,
Settings → Models → LLM lists **176 built-in providers on Chromium** and **175
on Firefox**. The difference is the Chromium-only in-browser WebGPU runtime.

**Inception (`inception`):** The [direct Mercury API and dashboard](https://docs.inceptionlabs.ai/support/wind-down) remain available through December 28, 2026. After that, `https://api.inceptionlabs.ai/v1` will stop serving requests. Save any needed records from the dashboard before the shutdown. WebBrain does not change saved provider settings or custom endpoints automatically.

Settings → Models → LLM also includes **Private** (on-device runtimes, hardware-attested
TEEs, and explicit zero-data-retention / no-logs endpoints) and **Uncensored**
(abliterated and low-refusal providers) filter pills alongside **Local**,
**Cloud**, and **Router**. Providers can belong to multiple categories—for example,
`nearai` appears in **Router**, **Private**, and **Uncensored**.

| IDs                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api-route`, `302ai`, `abacus`, `abliteration`, `aihubmix`, `alibaba-coding-plan`, `alibaba-coding-plan-cn`, `atlara`, `atlascloud`, `azure-cognitive-services`, `bailing`, `baseten`, `berget`, `cerebras`, `cheaperinference`, `chutes`, `clarifai`, `cloudferro-sherlock`, `cohere`, `colibri`, `cortecs`, `deepinfra`, `digitalocean`, `dinference`, `drun`, `evroc`, `fastrouter`, `flatkey`, `friendli` |
| `freebuff2api`, `gmicloud`, `google-vertex`, `google-vertex-anthropic`, `greenpt`, `haryai`, `helicone`, `hopscotch`, `iflowcn`, `impact-relay`, `inception`, `inference`, `io-net`, `jiekou`, `kilo`, `kimi-for-coding`, `kuae-cloud-coding-plan`, `kunavo`, `llama`, `llmtr`, `lucidquery`, `meganova`, `minimax-cn-coding-plan`, `minimax-coding-plan`, `moark`, `modelscope`, `morph`       |
| `nano-gpt`, `nearai`, `nebius`, `niceai`, `nova`, `novita-ai`, `oaklm`, `ollama-cloud`, `opencode`, `opencode-go`, `opper`, `orcarouter`, `ovhcloud`, `perplexity`, `perplexity-agent`, `poe`, `pollinations`, `privatemode-ai`, `qihang-ai`, `qiniu-ai`, `quicksilverpro`, `requesty`, `runcrate`, `scaleway`, `siliconflow`, `siliconflow-cn`, `stackit`        |
| `stepfun`, `straitly`, `submodel`, `synthetic`, `tencent-coding-plan`, `trustedrouter`, `upstage`, `v0`, `venice`, `vercel`, `vivgrid`, `voight`, `vultr`, `wandb`, `worldrouter`, `xiaomi`, `xindu`, `zai-coding-plan`, `zenmux`, `zhipuai`, `zhipuai-coding-plan`                                                                                                        |
| `cloudgpu`                                                                                                                                                                                                                                                                                                                     |
| `standardcompute`                                                                                                                                                                                                                                                                                                              |
| `openllm`                                                                                                                                                                                                                                                                                                                      |
| `aigrow`                                                                                                                                                                                                                                                                                                                       |
| `onomeo`                                                                                                                                                                                                                                                                                                                       |
| `teamorouter`                                                                                                                                                                                                                                                                                                                  |
| `maple`, `strata` |
| `bf16`, `bitcoin-com-ai`, `dagon`, `experientiallabs`, `heabsy`, `lebrel`, `lutheos`, `lyber`, `martllm`, `nodecode`, `notholy`, `openuncensored`, `phala`, `redpill`, `refuseless`, `routerhub`, `scrokroad`, `silkcompute`, `uncensoredai`, `uncensoredlabs`, `uncensoredllm`, `unlid`, `unquant`, `unrestrictable`, `unrestricted-sh` |
| `morse` |
| `builditomi` |
| `aiapi-network` |

Most use the OpenAI-compatible Chat Completions contract and bearer API keys.
The exceptions are:

| Provider                     | Authentication / protocol                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Azure AI Foundry             | Resource name plus `api-key`; model is the deployed model name                                                                   |
| Google Vertex AI             | Project, location, and a Google authorization key sent as `x-goog-api-key`; `global` uses `aiplatform.googleapis.com`            |
| Google Vertex AI (Anthropic) | Vertex `rawPredict` / `streamRawPredict` with the same authorization-key fields; `us` and `eu` use their multi-region hosts      |
| Perplexity Agent             | OpenAI Responses-compatible `/v1/responses`                                                                                      |
| Cloudflare                   | Existing card supports Workers AI plus an optional AI Gateway ID; blank IDs use Cloudflare's `default` gateway for `@cf/` models |

Morph and standard Perplexity Sonar are text-only integrations in the agent
and advertise `supportsTools: false`. New provider cards remain inactive until
the user saves their credentials and selects the provider.

#### Freebuff2API

[Freebuff2API](https://github.com/Quorinex/Freebuff2API) is a self-hosted,
OpenAI-compatible proxy. Start the server, then configure the **Freebuff2API
(Local)** card with its URL (the default is `http://127.0.0.1:8080/v1`) and
select a model with **Load Models**. Enter a proxy API key only when its
`API_KEYS` access control is enabled; Freebuff authentication tokens remain on
the proxy server and are never entered into WebBrain.

#### Strata and Maple Proxy

Both cards default to `http://127.0.0.1:8080/v1`. To run both services at once,
configure separate ports and enter each service's URL on its card.

- **Strata (Local)** runs inference on your computer. Start a model in Strata
  and select it with **Load Models**. Enter the server key if authentication
  is enabled, and set the context window to match the loaded model.
  [Strata connection guide](https://github.com/Niko1221/Strata/blob/main/docs/TERMINAL_LAUNCH.md#connect-your-apps-strata-connect)
- **Maple Proxy** forwards inference to Maple. For browser access, enable
  CORS in Maple Research's Local Proxy or run the standalone Docker image
  bound to loopback. Enter a Maple API key. The default model is
  `gpt-oss-120b`. Use **Load Models** or enter a chat model ID. For a
  different model, set its context window and enable vision if it accepts images.
  [Maple Proxy setup](https://maple.ai/docs/proxy) · [Maple Docker setup](https://maple.ai/docs/proxy/configuration) · [Maple model capabilities](https://maple.ai/docs/proxy/models)

#### IO.NET and Synthetic

[IO.NET](https://io.net/docs/guides/intelligence/io-intelligence) and
[Synthetic](https://synthetic.new/) are built-in OpenAI-compatible cloud
providers. Add each service's bearer API key in its card in Settings → Models → LLM, choose a
model, save, and select the provider.

#### NEAR AI Cloud

[NEAR AI Cloud](https://cloud.near.ai/) exposes an OpenAI-compatible API at
`https://cloud-api.near.ai/v1`. TEE-hosted models (such as `z-ai/glm-5.3-flash`)
run inside Trusted Execution Environments so prompts and outputs stay private
and verifiable; third-party models proxied through the same gateway use the
same API and billing but do not inherit the TEE privacy guarantees. See the
[quickstart](https://docs.near.ai/cloud/quickstart),
[models](https://docs.near.ai/cloud/models), and
[OpenAI compatibility](https://docs.near.ai/cloud/guides/openai-compatibility)
guides.

In WebBrain, open **Settings -> Models -> LLM -> NEAR AI Cloud**. Generate an API
key from the [NEAR AI Cloud dashboard](https://cloud.near.ai/), paste it into
the card, keep the default `z-ai/glm-5.3-flash` model, then click **Test
Connection**. If selecting a model with a smaller context window, such as
`Qwen/Qwen3.8-27B` (262144 tokens), set **Context window** to its documented
limit. Interactive Ask streaming, tool calls, and vision work through the
existing OpenAI-compatible path.

#### Cheaper Inference

[Cheaper Inference](https://cheaperinference.com) is an OpenAI-compatible LLM
gateway at `https://api.cheaperinference.com/v1`. One API key gives access to
models from several labs; model IDs are bare (such as `gpt-5.4-mini`,
`claude-sonnet-5`, `gemini-3.5-flash`, and `deepseek-v4-flash`). See the
[docs](https://cheaperinference.com/docs).

In WebBrain, open **Settings -> Models -> LLM -> Cheaper Inference**. Paste an API key
into the card, keep the default `gpt-5.4-mini` model (400000 tokens), then
click **Test Connection**. Interactive Ask streaming, tool calls, and vision
work through the existing OpenAI-compatible path.

#### Opper

[Opper](https://opper.ai) is an EU-hosted, OpenAI-compatible AI gateway at
`https://api.opper.ai/v3/compat`. One API key gives access to 700+ models from
50+ providers; model IDs are bare pool names (such as `gpt-5.4-mini`,
`claude-sonnet-4-6`, `gemini-3.8-flash`, and `deepseek-v4-flash`), and a
`provider/model` ID such as `anthropic/claude-sonnet-4-6` pins one route. See
the [docs](https://docs.opper.ai).

In WebBrain, open **Settings -> Models -> LLM -> Opper**. Create an API key at
[platform.opper.ai](https://platform.opper.ai), paste it into the card, keep
the default `gpt-5.4-mini` model (400000 tokens), then click **Test
Connection**. Interactive Ask streaming, tool calls, and vision work through
the existing OpenAI-compatible path.

#### API Route

[API Route](https://api-route.com) is an OpenAI-compatible provider at
`https://global.api-route.com/v1`. Open **Settings -> Models -> LLM -> API Route**, enter
your own API key, keep the default model `gpt-6.1-sol`, and click **Test
Connection**. API Route bills usage separately. The card starts disabled.

Interactive Ask streaming, tool calls, and vision work through the existing
OpenAI-compatible path. The 32768-token context setting is a conservative
application budget, not an advertised model context limit; adjust it to a limit
verified for your selected model and account.

#### Abliteration.ai

[Abliteration.ai](https://abliteration.ai) uses the OpenAI-compatible
`https://api.abliteration.ai/v1` endpoint with bearer API keys. Open **Settings
→ Models → LLM → Abliteration.ai**, create a key in the
[console](https://abliteration.ai/console), save it, test the connection, and
select the provider for chat.

The default is **Abliterated Large Flash** (`abliterated-model-large-flash`),
with text and image inputs, tool calling, and streaming. Its documented context
window is 1,048,576 tokens and its output ceiling is 262,144 tokens. The initial
cost estimates per million tokens are $1 input, $0.10 cached input, and $2 output.
See the [model specifications](https://docs.abliteration.ai/models),
[OpenAI API compatibility](https://docs.abliteration.ai/api/openai-compatibility),
and [pricing](https://abliteration.ai/pricing).

The card starts disabled until configured. If you enter another model manually,
update the context/output limits and vision setting to match it; Large v2 is
text-only. Its [image API](https://docs.abliteration.ai/capabilities/images)
currently accepts at most four images across the request history. WebBrain
declares this as `maxImagesPerRequest: 4`: vision mode refreshes the full frame
before another patch would exceed the budget, and retained zooms share that
budget with the frame and user attachments. Attachments are never silently
dropped; if they leave no room for the required frame, or an Ask request has
too many images, WebBrain reports the limit before making an API request.
Providers without this capability keep their existing image-history behavior.

#### Atlas Cloud

[Atlas Cloud](https://www.atlascloud.ai?utm_source=github&utm_medium=link&utm_campaign=webbrain) is an OpenAI-compatible LLM gateway at
`https://api.atlascloud.ai/v1`. One API key gives access to models from several
labs; model IDs carry the lab prefix (such as `qwen/qwen3.7-plus`,
`deepseek-ai/deepseek-v4-flash`, and `moonshotai/kimi-k2.6`). The live list is
public at `https://api.atlascloud.ai/v1/models`. Create a key in the
[console](https://console.atlascloud.ai/api-keys).

In WebBrain, open **Settings -> Models -> LLM -> Atlas Cloud**. Paste an API key into
the card, keep the default `qwen/qwen3.7-plus` model (1000000 tokens), then
click **Test Connection**. Interactive Ask streaming, tool calls, and vision
work through the existing OpenAI-compatible path. Vision depends on the model:
`deepseek-ai/deepseek-v4-flash` and `deepseek-ai/deepseek-v3.2` are text-only.

#### Runcrate

[Runcrate](https://runcrate.ai) serves open-weight models through an
OpenAI-compatible API at `https://api.runcrate.ai/v1`. Model IDs carry the lab
prefix (such as `deepseek-ai/DeepSeek-V4.1-Flash`, `zai-org/GLM-5.3`, and
`moonshotai/Kimi-K3`); the live list is at `https://api.runcrate.ai/v1/models`.
See the [docs](https://runcrate.ai/docs) and create a key in the
[dashboard](https://runcrate.ai/dashboard/api-keys).

In WebBrain, open **Settings -> Models -> LLM -> Runcrate**. Paste an API key into the
card, keep the default `deepseek-ai/DeepSeek-V4.1-Flash` model (1048576 tokens),
then click **Test Connection**. Interactive Ask streaming and tool calls work
through the existing OpenAI-compatible path. The card starts with vision off
because the default model is text-only; enable it for a vision model such as
`moonshotai/Kimi-K3`.

#### GreenPT

In **Settings → Models → LLM → GreenPT**, paste a [GreenPT API key](https://account.greenpt.ai/api/keys).
The preset uses the [EU endpoint](https://docs.greenpt.ai/regions) at
`https://api.greenpt.ai/v1`. Keep `deepseek-v4.1-flash-1214` or select
`glm-5.4` from the [model list](https://docs.greenpt.ai/model-cards).

#### CloudGPU

[CloudGPU](https://cloudgpu.app) serves DeepSeek, Kimi, GLM, MiniMax, Qwen and
more through an OpenAI-compatible API at `https://cloudgpu.app/v1`. The live
model list is at `https://cloudgpu.app/v1/models`.

In WebBrain, open **Settings -> Models -> LLM -> CloudGPU**. Paste an API key into the
card, keep the default `deepseek-v4-flash` model (131072 tokens), then click
**Test Connection**. Interactive Ask streaming and tool calls work through the
existing OpenAI-compatible path. The card starts with vision off because the
default model is text-only.

#### Standard Compute

[Standard Compute](https://standardcompute.com) offers an OpenAI-compatible API
at `https://api.stdcmpt.com/v1`. The default `StandardCompute` model is routed:
each request goes to the cheapest enabled model that can handle it. A specific
model from the live list at `https://api.stdcmpt.com/v1/models` can be picked
instead.

In WebBrain, open **Settings -> Models -> LLM -> Standard Compute**. Paste an API key
from the dashboard into the card, keep the default `StandardCompute` model
(1000000 tokens), then click **Test Connection**. Interactive Ask streaming and
tool calls work through the existing OpenAI-compatible path. The card starts
with vision off.

#### OpenLLM

[OpenLLM](https://www.openllm.sh) routes API keys, OAuth subscription accounts
(Claude, ChatGPT and others) and local models through one endpoint. The card
uses the cloud endpoint `https://www.openllm.sh/v1` with an `sk-llm-...` key
(sent as a Bearer token). Create a key at [openllm.sh](https://www.openllm.sh)
and see the [docs](https://docs.openllm.sh). Model IDs are
`<provider>/<model>`, and the built-in chain aliases `lite` (fast), `plus` and
`ultra` (most capable) are the card's suggestions. The live list is at
`https://www.openllm.sh/v1/models` and requires the key; an alias is missing
from it if the account disabled it.

In WebBrain, open **Settings -> Models -> LLM -> OpenLLM**. Paste an API key into the
card, keep the default `lite` model (200000 tokens, a conservative budget since
the real window depends on the account's connections), then click
**Test Connection**. Interactive Ask streaming and tool calls work through the
existing OpenAI-compatible path. The card starts with vision off; enable it if
the model you pick accepts images.

To use the local OpenLLM daemon instead (macOS and Linux, installed with
`curl -fsSL https://www.openllm.sh/install | bash`), change the card's base URL
to `http://127.0.0.1:8787/v1` and leave the API key blank.

#### AIGROW

[AIGROW](https://aigrow.gg/ai-api) is a prepaid API for Claude, GPT, Gemini,
Grok, Qwen and Kimi models behind one OpenAI-compatible endpoint,
`https://aigrow.gg/v1`, with a Bearer key from the
[dashboard](https://aigrow.gg/dashboard/api). Model IDs are plain slugs without
a vendor prefix (`claude-haiku-5.5`, `claude-sonnet-5.5`, `gpt-6.2-sol`,
`gemini-4-neon` and others); the live list with per-token prices is public at
`https://aigrow.gg/v1/models`.

In WebBrain, open **Settings -> Models -> LLM -> AIGROW**. Paste an API key into the
card, keep the default `claude-haiku-5.5` model (1000000 tokens), then click
**Test Connection**. Interactive Ask streaming, tool calls and screenshots work
through the existing OpenAI-compatible path, so the card starts with vision on.

The model picker suggests Claude routes that honor **Max output (tokens)**.
For manually entered GPT, Grok 4.7 and Qwen3.8 Max models, AIGROW can exceed
that setting and bill for all generated tokens. WebBrain defaults to a
500,000-token context window for Grok 4.7 on AIGROW.
[AIGROW model differences](https://aigrow.gg/ai-api/genuine-models#differences)

#### onomeo

[onomeo](https://onomeo.com) is an OpenAI-compatible API for Claude, GPT,
DeepSeek and other models behind one endpoint, `https://onomeo.com/v1`, with a
Bearer key from the [dashboard](https://onomeo.com/dashboard). Model IDs are
plain slugs without a vendor prefix (`deepseek-v4.1-flash`, `claude-sonnet-5.5`,
`claude-opus-5.5`, `gpt-6.1-sol` and others); `GET https://onomeo.com/v1/models`
with a key returns the list, and the [models page](https://onomeo.com/models)
shows current availability and pricing. Onomeo offers limited free access to
eligible models; DeepSeek usage is billed from the prepaid balance after a top-up,
and Claude and other premium models require a funded account for API access.
Check [current billing rules](https://onomeo.com/help) before using the provider.

In WebBrain, open **Settings → Models → LLM → onomeo**, paste your API key,
and click **Test Connection**. The default `deepseek-v4.1-flash` model has a
nominal one-million-token context, not a free-tier request allowance. Onomeo
can refuse a free request above 32,000 of its counted units across the prompt,
history, and file text; these units are not model tokens. Keep free sessions
short or lower the WebBrain context setting. The
[API accepts up to eight images per request](https://onomeo.com/integrations)
and also limits individual images and total request size.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser. Onomeo says its
operator can read excerpts of the most recent 100 API requests and responses
per account for up to 30 days. Its
[default model's privacy notice](https://onomeo.com/models/deepseek-v4.1-flash)
says the upstream model provider may use prompts and answers for training.
Do not use this provider with sensitive page content.

#### TeamoRouter

[TeamoRouter](https://teamorouter.com) is an OpenAI-compatible gateway for GLM,
Kimi, DeepSeek, Qwen, Claude, GPT and Gemini models behind one endpoint,
`https://api.teamorouter.com/v1`, with a Bearer key from the
[dashboard](https://teamorouter.com/dashboard?tab=api-keys). Model IDs are plain
slugs without a vendor prefix (`deepseek-v4-flash`, `glm-5.3`, `kimi-k3.1-pro`,
`claude-sonnet-5-5`, `gpt-6.2-astra` and others); `GET
https://api.teamorouter.com/v1/models` with a key returns the list, and the
[models page](https://teamorouter.com/models) shows prices. Usage is prepaid and
billed per token.

In WebBrain, open **Settings → Models → LLM → TeamoRouter**, paste your API key,
keep the default [`deepseek-v4-flash`](https://teamorouter.com/models/deepseek-v4-flash)
model (1 million tokens of context), then click
**Test Connection**. Interactive Ask streaming and tool calls work through the
existing OpenAI-compatible path. The default model is text-only, so the card
starts with vision off.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
TeamoRouter and the upstream model provider. See the
[privacy policy](https://teamorouter.com/privacy).

#### LLMTR

[LLMTR](https://llmtr.com) is a prepaid OpenAI-compatible gateway for Qwen,
MiniMax, Mistral, Gemini and other models behind one endpoint,
`https://llmtr.com/v1`, with a Bearer key from the
[dashboard](https://llmtr.com/dashboard/keys). Model IDs use a `vendor/model`
prefix (`qwen/qwen3.8-flash`, `qwen/qwen3.8-max`, `mistral/mistral-large-4`,
`qwen/qwen3.8-27b-free` and others); `GET https://llmtr.com/v1/models`
returns the live list, and the [models page](https://llmtr.com/models) shows
prices. Usage is prepaid and billed per token.

In WebBrain, open **Settings → Models → LLM → LLMTR**, paste your API key,
keep the default `qwen/qwen3.8-flash` model (1 million tokens of context),
then click **Test Connection**. Interactive Ask streaming and tool calls work
through the existing OpenAI-compatible path. The default model accepts images,
so the card starts with vision on. If you switch to `qwen/qwen3.8-27b-free`
(free with a daily usage quota), lower **Context window** to `131042` (and
**Max output** to `16384` or less) to match its limits.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
LLMTR and the upstream model provider. See the
[privacy policy](https://llmtr.com/privacy).

#### WorldRouter

[WorldRouter](https://router.worldclaw.ai) is an OpenAI-compatible gateway for
Claude, GPT, Gemini, DeepSeek, GLM, Kimi and other models behind one endpoint,
`https://inference-api.worldrouter.ai/v1`, with a Bearer key from the
[console](https://router.worldclaw.ai). Model IDs are plain slugs without a
vendor prefix (`deepseek-v4-flash`, `deepseek-v4-pro`, `glm-5.3`, `kimi-k3` and
others), and a suffix such as `:value-lite` selects one of WorldRouter's pricing
routes for the same model (`claude-opus-5-5:value-lite`); `GET
https://inference-api.worldrouter.ai/v1/models` with a key returns the list, and
the [models page](https://router.worldclaw.ai/models) shows prices. Usage is
prepaid and billed per token.

In WebBrain, open **Settings → Models → LLM → WorldRouter**, paste your API key,
keep the default [`claude-opus-5-5:value-lite`](https://router.worldclaw.ai/models/claude-opus-5-5)
model (1 million tokens of context), then click **Test Connection**. Interactive
Ask streaming and tool calls work through the existing OpenAI-compatible path.
The default model accepts images, so the card starts with vision on, and
WebBrain keeps images off for the text-only slugs it knows
(`deepseek-v4-flash`, `deepseek-v4-pro`, `glm-5.3`) even when the card's
**Vision** switch is on. The card ships without token rates, so cost tracking
uses WebBrain's conservative defaults until you enter the per-model rates from
the pricing page.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
WorldRouter and the upstream model provider.

#### Xindu

The Xindu card is for text models that accept OpenAI Responses. Under
**Settings → Models → LLM → Xindu**, paste a key for a GPT group and click
**Load models**. The extension fetches only that key's catalog from
`https://xindu.xyz/v1/models`. Select a model before testing the connection.
Changing keys clears the suggestions. Load them again to choose a model
available to the new group.

Discovery respects explicit Responses endpoint metadata. When entries have
only IDs, it suggests numbered GPT text models. Enter the exact ID manually
for other Responses aliases. A listed model can still lack routing or
billing access. Check the [group documentation](https://xindu.xyz/docs)
before using **Test Connection**, which sends a potentially billable
request to `/v1/responses`.

The card starts disabled, with no model selected, vision and tools off,
and a conservative 32,768-token working budget. Adjust the context budget
and pricing to your model and group. Using the card sends prompts and
included page context to Xindu and its upstream provider.

#### Impact Relay

[Impact Relay](https://impact-relay.com) is a prepaid OpenAI-compatible gateway
for Claude, GPT, Gemini, Grok and open-weight models behind one endpoint,
`https://api.impact-relay.com/v1`, with a Bearer key from the
[API keys page](https://impact-relay.com/api-keys). Model IDs are plain slugs
without a vendor prefix (`qwen3.8-27b-free`, `gemma-4-26b-free`,
`claude-sonnet-5-5`, `gpt-6.2-sol`, `gemini-3.8-flash` and others); `GET
https://api.impact-relay.com/v1/models` returns the live list with context
windows and prices, and the [models page](https://impact-relay.com/models)
shows the same. Usage is billed per token from a prepaid balance; models whose
ID ends in `-free` cost nothing but can answer `503` when their capacity is
used up.

In WebBrain, open **Settings → Models → LLM → Impact Relay**, paste your API
key, keep the default `qwen3.8-27b-free` model (131072 tokens of context, up to
16384 output tokens), then click **Test Connection**. Interactive Ask streaming
and tool calls work through the existing OpenAI-compatible path. The default
model accepts images, so the card starts with vision on. The card keeps the
default model's limits for every model: if you switch to a larger one, raise
**Context window** and **Max output** to the values `/v1/models` reports for it
(for example `1000000` and `128000` for `claude-sonnet-5-5`). Slugs that
`/v1/models` lists without `vision` (`glm-5.4-uncensored`,
`abliterated-model-large-v2`, `kimi-k3.1-pro-abliterated`,
`deepseek-v4-pro-uncensored`, `beam-1-free`) never receive screenshots, even
with the card's vision switch on. Turn **Vision** off yourself for a text-only
slug added later. The card ships without token rates, so cost tracking uses
WebBrain's conservative defaults until you enter the per-model rates from the
models page.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
Impact Relay and the upstream model provider. See the
[privacy policy](https://impact-relay.com/privacy).

#### Straitly

[Straitly](https://straitly.ai) is an OpenAI-compatible gateway for Claude,
GPT, Gemini, Grok, DeepSeek, Qwen, GLM, Kimi and other models behind one
endpoint, `https://api.straitly.ai/v1`, with a Bearer key from the
[API keys page](https://straitly.ai/app/keys). Model IDs follow the vendor
slugs (`deepseek/deepseek-v4-1-flash-1017`, `claude-sonnet-5-5`,
`claude-fable-5.2`, `gpt-6.1-sol`, `gemini-4-argon`, `qwen/qwen3.8-max` and
others); `GET https://api.straitly.ai/v1/models` with a key returns the live
list, and the [models page](https://straitly.ai/models) shows prices. Usage is
billed per token.

In WebBrain, open **Settings → Models → LLM → Straitly**, paste your API key,
keep the default `deepseek/deepseek-v4-1-flash-1017` model (1048576 tokens of
context), then click **Test Connection**. Interactive Ask streaming and tool
calls work through the existing OpenAI-compatible path. The default model
accepts images, so the card starts with vision on. The default model reasons
before it answers, so the card probes with 48 output tokens instead of 5. The
initial cost estimates per million tokens are $0.09 input, $0.0018 cached input
and $0.36 output for the default model; update them from the
[models page](https://straitly.ai/models) if you switch to a model with
different prices.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
Straitly and the upstream model provider. See the
[privacy policy](https://straitly.ai/privacy).

#### Atlara

[Atlara](https://atlara.ai) is an OpenAI-compatible API at
`https://api.atlara.ai/v1`: one key for open models (DeepSeek, GLM, Qwen) and
for Claude, GPT and Gemini, with a Bearer key from
[cloud.atlara.ai](https://cloud.atlara.ai). Model IDs are Atlara's catalogue
names (`DeepSeek-V4.1-Flash`, `GLM-5.3`, `qwen/qwen3.8-27b`,
`claude-haiku-5.5`, `sonnet-5.5`, `gpt-sol-6.2` and others);
`GET https://api.atlara.ai/v1/models` with a key returns the list your key can
use. Usage is billed per token from prepaid credit.

In WebBrain, open **Settings → Models → LLM → Atlara**, paste your API key,
keep the default `DeepSeek-V4.1-Flash` model (1,000,000 tokens of context),
then click **Test Connection**. Interactive Ask streaming and tool calls work
through the existing OpenAI-compatible path. The default model accepts images,
so the card starts with vision on. The initial cost estimates per million
tokens are $0.1575 input and $0.4725 output for the default model; update them
if you switch to a model with different prices.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
Atlara and the upstream model provider. See the
[privacy policy](https://atlara.ai/privacy).

#### Kunavo

In **Settings → Models → LLM → Kunavo**, enter a
[Kunavo inference key](https://kunavo.com/docs/authentication#api-keys).
The card uses OpenAI-compatible Chat Completions at
`https://api.kunavo.com/v1`. **Test Connection** sends a short request
that can use prepaid credit.

Use the full model ID. For example, select `claude-sonnet-4-6` for Sonnet 4.6.
If you get a model 404, check `GET /v1/models` for the exact ID and make sure
its `kunavo.endpoint` is `chat`. The list also contains media models.

The default `claude-haiku-4-5` supports images, tools and streaming with a
200,000-token context window. Its initial estimates per million tokens are
$0.70 input and $3.50 output. Check the model's context limit and rates when
switching models.

This cloud provider starts disabled. When you enable and use it, prompts,
page context and any screenshots you include go to Kunavo and the upstream
model provider. See the [privacy policy](https://kunavo.com/legal/privacy).

#### Hopscotch

[Hopscotch](https://hopscotchlabs.ai) is an OpenAI-compatible LLM router at
`https://api.hopscotchlabs.ai/v1`, with a Bearer API key from the
[Keys page](https://platform.hopscotchlabs.ai/keys). Model IDs are pinned as
`provider/model` (`z-ai/glm-5.3`, `google-aistudio/gemini-4-neon`,
`anthropic/claude-sonnet-4-6` and others); `GET /v1/models` with your key
returns the live list. Bare IDs without the provider prefix are rejected.

In WebBrain, open **Settings → Models → LLM → Hopscotch**, paste your API key,
keep the default `z-ai/glm-5.3` model (1 million tokens of context, text only),
then click **Test Connection**. Interactive Ask streaming and tool calls work
through the existing OpenAI-compatible path. The card starts with vision off;
turn it on if you switch to a model that accepts images, such as
`google-aistudio/gemini-4-neon`. WebBrain sends `temperature`, which the Claude 5.5
and Kimi K3.1 Pro IDs refuse, so the suggested models are ones that accept it.
WebBrain uses the Hopscotch card for chat completions only. See the
[integration docs](https://docs.hopscotchlabs.ai/integrations/overview).

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
Hopscotch and the upstream model provider. See the
[privacy policy](https://hopscotchlabs.ai/privacy).

#### NiceAI

In **Settings → Models → LLM → NiceAI**, enter a NiceAI API key from the
[NiceAI console](https://niceai.dev/keys) and choose a group that includes the
model you want. The card uses OpenAI-compatible Chat Completions at
`https://api.niceai.dev/v1`. **Test Connection** sends a short request
that is billed to your NiceAI balance.

Use the model ID exactly as listed by `GET https://api.niceai.dev/v1/models`
with your key, for example `gpt-6.2-sol` (the default) or `gpt-6.3-astra`.
The list only shows models available to that key's group. Setup guides are in
the [NiceAI docs](https://wiki.niceai.dev).

This cloud provider starts disabled. When you enable and use it, prompts,
page context and any screenshots you include go to [NiceAI](https://niceai.dev)
and the upstream model provider.

#### bf16.ai

[bf16.ai](https://bf16.ai) is an OpenAI-compatible gateway for uncensored
open-weight models (DeepSeek, Qwen, GLM and Kimi) behind one endpoint,
`https://api.bf16.ai/v1`, with a Bearer key (`sk-bf16-v1-...`) from the
[API keys page](https://bf16.ai/dashboard/keys). Model IDs use vendor prefixes
(`deepseek/deepseek-v4.1-flash-uncensored`,
`deepseek/deepseek-v4.1-flash-uncensored-fast`,
`qwen/qwen4-35b-a3b-uncensored`, `zai-org/glm-5.3-flash-uncensored`,
`zai-org/glm-5.3-uncensored`, `moonshotai/kimi-k3.1-pro-uncensored`) alongside
smart-router aliases (`bf16/auto`, `bf16/auto:fast`, `bf16/auto:coding`,
`bf16/auto:reasoning`); `GET https://api.bf16.ai/v1/models` returns the live
list with context windows, capabilities and prices, and the
[models page](https://bf16.ai/models) shows the same. Usage is billed per token
from prepaid credit.

In WebBrain, open **Settings → Models → LLM → bf16.ai**, paste your API key,
keep the default `deepseek/deepseek-v4.1-flash-uncensored` model (1,048,576
tokens of context, up to 131,072 output tokens), then click **Test Connection**.
Interactive Ask streaming and tool calls work through the existing
OpenAI-compatible path. The default model accepts images, so the card starts
with vision on; `zai-org/glm-5.3-uncensored` is text-only and automatically
skips screenshots even when the card's vision switch is on. The default model
reasons before it answers, so the card probes with 48 output tokens instead of
5. The initial cost estimates per million tokens are $0.24 input, $0.045 cached
input and $0.90 output for the default model; update them from the
[models page](https://bf16.ai/models) if you switch to a model with different
prices.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
bf16.ai and its upstream zero-training inference providers. See the
[privacy policy](https://bf16.ai/privacy).

#### GMI Cloud

[GMI Cloud](https://www.gmicloud.ai) is a GPU cloud that also serves models
through an OpenAI-compatible API at `https://api.gmi-serving.com/v1`, with a
Bearer API key from **Settings → API Key Management** in the
[GMI Cloud console](https://console.gmicloud.ai/user-setting/ie/api-keys). Model
IDs use vendor prefixes (`zai-org/GLM-5.3-Flash`,
`MiniMaxAI/MiniMax-M3.1-Flash`, `moonshotai/kimi-k3.1-pro`,
`deepseek-ai/DeepSeek-V4-Flash`, `zai-org/GLM-5.3` and others);
`GET https://api.gmi-serving.com/v1/models` with a key returns the list your
key can use, and the [pricing page](https://www.gmicloud.ai/pricing) shows
per-token prices. Usage is billed per token.

In WebBrain, open **Settings → Models → LLM → GMI Cloud**, paste your API key,
keep the default `zai-org/GLM-5.3-Flash` model (1,048,576 tokens of context),
then click **Test Connection**. Interactive Ask streaming and tool calls work
through the existing OpenAI-compatible path. The default model accepts images,
so the card starts with vision on; GMI's model catalog lists
`deepseek-ai/DeepSeek-V4-Flash` and `zai-org/GLM-5.3` without image input,
so they automatically skip screenshots even when the card's vision switch is
on. The initial cost estimates per million tokens are $0.075 input, $0.015
cached input and $0.25 output for the default model; update them if you switch
to a model with different prices.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to GMI
Cloud (and, for third-party proprietary models such as GPT or Gemini, their
upstream provider). See the
[privacy policy](https://www.gmicloud.ai/privacy-policy).

#### Flatkey

[Flatkey](https://flatkey.ai) is an AI infrastructure platform with one API key
for image (Nano Banana 3, GPT Image), video (Seedance, Kling) and text models.
WebBrain uses the text models, such as Gemini, DeepSeek and Qwen, at the
OpenAI-compatible endpoint `https://router.flatkey.ai/v1`, with a Bearer key from
the [API keys page](https://console.flatkey.ai/keys). Model IDs have no vendor
prefix (`deepseek-v4-1-flash-1214`, `qwen3.8-max`, `qwen3.8-flash`,
`glm-5.3` and others); `GET https://router.flatkey.ai/v1/models` with a key
returns the live list, and the [models page](https://flatkey.ai/models) shows
prices. Usage is billed per token from prepaid credit.

In WebBrain, open **Settings → Models → LLM → Flatkey**, paste your API key,
keep the default `deepseek-v4-1-flash-1214` model, then click **Test
Connection**. Interactive Ask streaming and tool calls work through the
existing OpenAI-compatible path. The default model's context window is 1M tokens
according to [DeepSeek's model table](https://api-docs.deepseek.com/quick_start/pricing).

The card's vision switch is on, and `qwen3.8-max` and `qwen3.8-flash` receive
screenshots; pick one of them when a task depends on what the page looks like,
or use one as the dedicated vision model. The default model accepts images but
misreads the short code in the vision connection test, so WebBrain skips
screenshots for it. The same goes for `deepseek-v4-flash`, `deepseek-v4-pro` and
`glm-5.3`, which are text-only.

The default model reasons before it answers, so the card probes with 48 output
tokens instead of 5. DeepSeek models cost twice as much during DeepSeek's peak
hours, so the card ships without a cost estimate; enter the rates from the
models page if you want one.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
Flatkey and the model services it uses. See the
[privacy policy](https://flatkey.ai/privacy).

#### Voight

[Voight](https://voight.xyz) is an OpenAI-compatible gateway for open and
commercial models from Qwen, Z.ai, Google, Mistral, Meta and others behind one
endpoint, `https://gateway.voight.xyz/v1`, with a Bearer key from the
[API keys page](https://dashboard.voight.xyz/keys). Model IDs carry a maker
prefix (`qwen/qwen3.8-27b`, `qwen/qwen4-35b-a3b`, `z-ai/glm-5.4`,
`google/gemini-3.8-flash` and others);
`GET https://gateway.voight.xyz/v1/models` returns the live list without a key,
and the [models page](https://voight.xyz/models) shows prices. Usage is billed
per token from a prepaid balance.

In WebBrain, open **Settings → Models → LLM → Voight**, paste your API key,
keep the default `qwen/qwen3.8-27b` model, then click **Test Connection**.
Interactive Ask streaming and tool calls work through the existing
OpenAI-compatible path. The default model has a 131,072-token context window and
accepts images.

The card's vision switch is on. WebBrain skips screenshots for `z-ai/glm-4.7`,
`openai/gpt-oss-20b`, `ornith/ornith-9b` and `mistralai/mistral-5-nano`, which
are text-only. The default model reasons before it answers, so the card probes
with 256 output tokens instead of 5. Prices change per model, so the card ships
without a cost estimate; enter the rates from the models page if you want one.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
Voight and the service that runs the model. See the
[privacy policy](https://docs.voight.xyz/legal/privacy).

#### HaryAI

[HaryAI](https://haryai.com/en) is a third-party OpenAI-compatible gateway for
DeepSeek, OpenAI, Anthropic, MiniMax and Moonshot AI models behind one endpoint,
`https://api.haryai.com/v1`, with a Bearer key from the
[dashboard](https://haryai.com/en/dashboard). Model IDs have no vendor prefix
(`deepseek-v4.1-flash-1214`, `claude-haiku-5-5`, `claude-sonnet-5-6`,
`MiniMax-M4`, `kimi-k3.1-pro` and others); `GET https://api.haryai.com/v1/models` with a key
returns the live list, and the [pricing page](https://haryai.com/en/pricing)
shows prices. Usage is billed per token from a prepaid balance.

In WebBrain, open **Settings → Models → LLM → HaryAI**, paste your API key,
keep the default `deepseek-v4.1-flash-1214` model (1,048,576 tokens of
context), then click **Test Connection**. Ask streaming and tool calls use
the existing OpenAI-compatible path.

[HaryAI's API guide](https://haryai.com/docs/api.md) lists the default model
as `deepseek-flash`. The preset uses its versioned alias
`deepseek-v4.1-flash-1214`. The older name `deepseek-v4-flash` also routes
to this model. WebBrain skips screenshots for all three names, consistent
with its Flash settings on Flatkey and Scrokroad. It also skips screenshots
for the text-only `deepseek-v4-pro`. For tasks that need screenshots, choose
one of the other suggested models or set a dedicated vision model.

The default model reasons before it answers, so the card probes with 48 output
tokens instead of 5. DeepSeek prices change with DeepSeek's peak hours, so the
card ships without a cost estimate.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
HaryAI and the upstream model provider. See the
[privacy policy](https://haryai.com/en/legal/privacy).

#### TrustedRouter

[TrustedRouter](https://trustedrouter.com) is an OpenAI-compatible gateway with
one key for models from many providers. Its gateway runs on attested hardware,
which you can check on the [trust page](https://trustedrouter.com/trust). The
endpoint is `https://api.trustedrouter.com/v1`, with a Bearer key from the
[API keys page](https://trustedrouter.com/console/api-keys). Model IDs carry a
vendor prefix, as on OpenRouter; `GET https://api.trustedrouter.com/v1/models`
returns the live list without a key, and the
[models page](https://trustedrouter.com/models) shows prices.

In WebBrain, open **Settings → Models → LLM → TrustedRouter**, paste your API
key, keep the default `z-ai/glm-5.3-flash` model, then click
**Test Connection**. Ask streaming and tool calls use the existing OpenAI-compatible
path.

The model you pick decides what the company running it may keep:

- Named models such as `z-ai/glm-5.3-flash` (default), and `trustedrouter/auto`, can
  use any provider that serves them, and that provider's own retention terms apply.
- `trustedrouter/confidential` is the one to choose for private pages or data. It only
  uses providers that run the model in confidential hardware, with end-to-end
  encryption to them. It usually costs more than the default. If no such provider is
  available, the request fails instead of going to another one.

The default is a low-cost model that reads screenshots. The price depends on which
provider serves the request, so the card ships without a cost estimate.
`trustedrouter/confidential` tries DeepSeek V4.1 Flash first and falls back to other
models. WebBrain skips screenshots for it, and for
`deepseek/deepseek-v4.1-flash-1214`, the same as for this model on Flatkey, HaryAI
and Scrokroad; set a dedicated vision model if you need them there. The card probes
with 48 output tokens instead of 5, because these models reason before they answer.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
TrustedRouter and the company running the model. Requests also carry
`X-Title: WebBrain`, one of the two headers WebBrain sends to OpenRouter. See
the [privacy policy](https://trustedrouter.com/privacy).

#### BuildItOmi (Arka API)

[BuildItOmi](https://builditomi.com) makes the Arka models and serves them
directly at `https://api.builditomi.com/v1`, with a Bearer key from the
[keys page](https://arka.builditomi.com/keys). The card defaults to
`arka-1.3-max`, a multimodal model with a 262,144-token context window and up
to 65,536 output tokens; `GET https://api.builditomi.com/v1/models` returns the
live list. It costs $0.10 per million input tokens and $0.40 per million output
tokens, which is also the card's cost estimate. See the
[pricing page](https://arka.builditomi.com/billing) and the
[API docs](https://arka.builditomi.com/docs).

In WebBrain, open **Settings → Models → LLM → BuildItOmi (Arka API)**, paste
your API key, keep the default model, then click **Test Connection**. Ask
streaming, tool calls and screenshots use the existing OpenAI-compatible path.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
BuildItOmi. See the [privacy policy](https://builditomi.com/privacy).

#### OakLM

[OakLM](https://oaklm.com) is an OpenAI-compatible gateway for DeepSeek, GLM,
Kimi, Gemini, Qwen and other models behind one endpoint,
`https://api.oaklm.com/v1`, with a Bearer key from the
[console](https://oaklm.com/#keys). Model IDs have no vendor prefix
(`deepseek-v4.1-flash-1214`, `glm-5.4`, `kimi-k3.1-pro`, `kimi-k3.2-flash` and
others). The [model list](https://oaklm.com/models) shows IDs, windows and prices
without a key, and `GET https://api.oaklm.com/v1/models` returns the live list
with one. Usage is paid per token from a prepaid balance or a 30-day plan.

In WebBrain, open **Settings → Models → LLM → OakLM**, paste your API key, keep
the default `deepseek-v4.1-flash-1214` model (1,000,000 tokens of context), then
click **Test Connection**. Ask streaming and tool calls use the existing
OpenAI-compatible path.

The card's vision switch is on, and `glm-5.4` and `kimi-k3.1-pro` receive
screenshots. Pick one of them when a task depends on what the page looks like, or
use one as the dedicated vision model. The default model and `kimi-k3.2-flash`
accept images but misread the short code in the vision connection test, so
WebBrain skips screenshots for them. It also skips them for `glm-5.3` and
`deepseek-v4-pro-0813`, which are text-only.

The default model reasons before it answers, so the card probes with 48 output
tokens instead of 5. Prices differ per model, so the card ships without a cost
estimate; enter the rates from the model list if you want one.

This is an **opt-in cloud provider**, not local inference. Prompts, page context
and, when enabled, screenshots leave the browser and are sent to OakLM and the
service that runs the model. Independent resellers may process requests for some
models, including the default model when its usual providers are unavailable. They
could read what you send. See the [privacy policy](https://oaklm.com/privacy).

#### QuickSilver Pro

[QuickSilver Pro](https://quicksilverpro.io) is an OpenAI-compatible gateway for
DeepSeek, Qwen, Kimi, GLM, GPT, Gemini and other models behind one endpoint,
`https://api.quicksilverpro.io/v1`, with a Bearer key from the
[dashboard](https://quicksilverpro.io/dashboard/). Model IDs have no vendor
prefix (`deepseek-v4.1-flash-1214`, `qwen4-max`, `kimi-k3.1-pro`, `gpt-6.2-sol`
and others); `GET https://api.quicksilverpro.io/v1/models` with a key returns
the live list, and the [pricing page](https://quicksilverpro.io/pricing/) shows
model IDs and prices without one. Usage is billed per token from a prepaid
balance.

In WebBrain, open **Settings → Models → LLM → QuickSilver Pro**, paste your API
key, keep the default `deepseek-v4.1-flash-1214` model (1,048,576 tokens of
context), then click **Test Connection**. Ask streaming and tool calls use the
existing OpenAI-compatible path.

The card's vision switch is on, and `qwen4-max`, `kimi-k3.1-pro` and
`gpt-6.2-sol` receive screenshots; pick one of them when a task depends on what
the page looks like, or use one as the dedicated vision model. The default model
and `qwen4-35b-a3b` accept images but misread the short code in the vision
connection test, so WebBrain skips screenshots for them. It also skips them for
`deepseek-v4-flash`, `deepseek-v4-pro` and `glm-5.3`, which are text-only.

The default model reasons before it answers, so the card probes with 48 output
tokens instead of 5. Prices differ per model, so the card ships without a cost
estimate; enter the rates from the pricing page if you want one.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
QuickSilver Pro and the service that runs the model. See the
[privacy policy](https://quicksilverpro.io/privacy/).

#### AI API (aiapi.network)

[AI API (aiapi.network)](https://aiapi.network) is an OpenAI-compatible gateway
for GLM, GPT, Claude, Gemini, Kimi and other models behind one endpoint,
`https://api.aiapi.network/v1`, with a Bearer key from the
[keys page](https://aiapi.network/keys). Model IDs have no vendor prefix
(`glm-5.3-flash`, `glm-5.4`, `gpt-6.1-terra` and others);
`GET https://api.aiapi.network/v1/models` with a key returns the live list, and
the [model list](https://aiapi.network/pricing.md) shows IDs and prices without
one. Usage is billed per token from prepaid credit.

In WebBrain, open **Settings → Models → LLM → AI API (aiapi.network)**, paste
your API key, keep the default `glm-5.3-flash` model (1,048,576 tokens of
context), then click **Test Connection**. Ask streaming and tool calls use the
existing OpenAI-compatible path.

The card's vision switch is on, and the three suggested models take images.
WebBrain skips screenshots for `deepseek-v4-flash`, `deepseek-v4-pro` and
`glm-5.3`, which are text-only.

The default model reasons before it answers, so the card probes with 256 output
tokens instead of 5. Prices differ per model, so the card ships without a cost
estimate; enter the rates from the model list if you want one.

This is an **opt-in cloud provider**, not local inference. Prompts, page
context and, when enabled, screenshots leave the browser and are sent to
AI API and on to independent AI providers, which run the models or pass requests on. See the
[privacy policy](https://aiapi.network/privacy).

#### Private and Uncensored providers

WebBrain classifies providers by primary topology (`local`, `cloud`, `router`)
plus **Private** and **Uncensored** capability traits in Settings → Models → LLM:

- **Private** covers pure on-device local runtimes (`llamacpp`, `ollama`, `ods`,
  `lmstudio`, `osaurus`, `jan`, `rapidmlx`, `dory2metal`, `vllm`, `sglang`,
  `localai`, `gpt4all`, `unsloth`, `webgpu`, `strata`) as well as hardware-attested TEE,
  encrypted proxy, and explicit zero-data-retention / no-logs endpoints
  (`privatemode-ai`, `maple`, `nearai`, `venice`, `phala`, `redpill`, `dagon`,
  `lebrel`, `unrestricted-sh`, `lutheos`, `lyber`, `silkcompute`,
  `experientiallabs`, `heabsy`, `morse`, `nodecode`, `notholy`, `bf16`).
- **Uncensored** covers abliterated / low-refusal providers and gateways,
  including existing cards (`abliteration`, `nano-gpt`, `nearai`, `venice`) and
  the dedicated additions below:
  - **OpenUncensored** (`https://api.openuncensored.com/v1`, `deepseek-v4.1-flash-1017-uncensored`), **UncensoredLLM.ai** (`https://api.uncensoredllm.ai/v1`), **Unrestrictable** (`https://api.unrestrictable.ai/v1`), **Unlid** (`https://api.unlid.ai/v1`), **MartLLM** (`https://api.martllm.com/v1`; `deepseek/deepseek-v4-flash` is text-only, so WebBrain sends it no screenshots), **RouterHub** (`https://api.routerhub.ai/v1`), **UncensoredAI** (`https://uncensoredai.click/v1`), **Heabsy** (`https://api.heabsy.com/v1`), **RedPill** (`https://api.redpill.ai/v1`), **Dagon Inference** (`https://inference.dagon.so/v1`), **Refuseless** (`https://api.refuseless.com/v1`), **UncensoredLabs** (`https://uncensoredlabs.dev/v1`), **Phala Private Inference** (`https://inference.phala.com/v1`), **Bitcoin.com AI** (`https://ai.bitcoin.com/api/v1`), **unrestricted.sh** (`https://api.unrestricted.sh/v1`), **Silk Compute** (`https://api.silkcompute.com/v1`), **Lutheos** (`https://lutheos.com/v1`), **Experiential Labs** (`https://api.experientiallabs.ai/v1`), **Lyber** (`https://api.lyber.ai/v1`), **Lebrel** (`https://attested.lebrel.ai/v1`), [**Nodecode**](https://nodecode.ai/docs/cyber) (`https://api.nodecode.ai/v1`, `nodecode-cyber-v1`; memory-only [zero data retention](https://nodecode.ai/zero-data-retention)), [**NotHoly**](https://docs.notholy.com) (`https://api.notholy.com/v1`, `notholy-vector`; the API keeps request metadata only, not prompts or responses), [**bf16.ai**](https://bf16.ai/docs) (`https://api.bf16.ai/v1`, `deepseek/deepseek-v4.1-flash-uncensored`; memory-only processing with zero prompt/completion storage, keeping non-content operational telemetry only), and **Morse** (`https://inference.trymorse.ai/v1`, `deepseek-ai/deepseek-v4.1-flash-uncensored`; zero data retention on every model).
  - Multi-model gateways (`experientiallabs`, `heabsy`, `routerhub`, `nano-gpt`, `venice`, `nearai`) may ship with a standard default model; select an uncensored / abliterated model ID in the card's model picker when needed.
- **Unquant AI** (`https://api.unquant-ai.com/v1`) is also included as an opt-in
  private-access developer `cloud` endpoint (not tagged `uncensored`).

All of these cards start disabled, use the OpenAI-compatible Chat Completions
contract with Bearer API keys, and send prompts, page context, and (when
enabled) screenshots to the selected service rather than running locally.

### Ask response streaming

Providers with `supportsAskStreaming` stream visible text during interactive
Ask turns. Act, Dev, scheduled, managed-cloud, and Continue turns remain
non-streaming. Tool calls are withheld until a terminal protocol event arrives
(`[DONE]`, a terminal `finish_reason`, `message_stop`, or
`response.completed`). A network failure, HTTP failure before completion, or
premature EOF clears partial UI text and retries that turn once without
streaming; the rest of that run then stays non-streaming.

When a streaming provider returns token usage, WebBrain records it directly.
If the provider omits usage, WebBrain records a conservative character-based
estimate so streaming cannot bypass the configured cost allowance.

The setting still uses the stored key `openaiAskStreamingEnabled` for backward
compatibility, but it now controls all capable providers.

Official OpenAI GPT-5.6 and streaming-capable Responses-only GPT-5 Pro variants
use Responses streaming. Supported GPT-5.x, GPT-4.1, GPT-4o, GPT-4 Turbo, and
o-series variants retain Chat Completions streaming. GPT-5.5 Pro and other
official OpenAI models without documented streaming or function-calling
support stay non-streaming. Compatible built-ins opt in explicitly; custom
endpoints are not inferred from their model names.

Alibaba Cloud and both Alibaba Coding Plan cards remain non-streaming for
interactive Ask because
[DashScope does not allow `tools` with `stream=True`](https://www.alibabacloud.com/help/en/model-studio/compatibility-of-openai-with-dashscope),
and Ask always sends its read-only tool catalog.

Every parser waits for its protocol's terminal event (`response.completed`,
Anthropic `message_stop`, or SSE `[DONE]`). A network/read error, malformed
frame, or premature EOF clears partial output, displays a localized notice,
retries the current generation once through `chat()`, and disables streaming
for the rest of that run. HTTP failures, explicit in-stream provider/API
errors, and `content_filter` finish reasons are terminal and never trigger the
duplicate request.

### Deliberately unsupported provider entries

- `github-models`: GitHub is not being retired, but
  [GitHub Models will retire on July 30, 2026](https://github.blog/changelog/2026-07-01-github-models-is-being-fully-retired-on-july-30-2026/).
- `github-copilot`: requires GitHub subscription/OAuth and does not expose a
  suitable stable general provider API for this extension.
- `gitlab`: GitLab Duo uses custom authentication, discovery, and protocol
  behavior rather than a direct Chat Completions endpoint.
- `sap-ai-core`: requires service-key OAuth, deployment discovery, and custom
  service integration.

### Local Providers

On Chromium, **WebGPU (In-browser)** is an endpoint-free local provider.
Its card in Settings → Models → LLM and Apocalypse Mode offer the same four
presets, in this order, and the card also accepts a custom Hugging Face repository:

| Model | Download | Images | Browser context |
| --- | --- | --- | --- |
| [Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx) (default) | 2.4 GB, Q8/FP16 | Yes | 32k |
| [Compass VLD Tiny v5](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) | 2.2 GB, Q8/FP16 | Yes | 32k |
| [Compass Tiny v2.1](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2.1) | 1.87 GB, Q4/FP16 | No | 32k |
| [Ternary Bonsai 2 2B Vision](https://huggingface.co/webbrain-one/Ternary-Bonsai-2-2B-ONNX-WebGPU-Vision) | 1.45 GB, Q2/FP16 | Yes | 16k |

These presets ship but are hidden from the pickers for now
(`WEBGPU_HIDDEN_MODEL_IDS` in `src/chrome/src/providers/webgpu.js`). A saved
selection still loads: the WebGPU card shows it as a custom model, and Apocalypse Mode
switches to an offered preset.

| Model | Download | Images | Browser context |
| --- | --- | --- | --- |
| [Ternary Bonsai 2 2B](https://huggingface.co/danyalmalik/Ternary-Bonsai-2-2B-ONNX-WebGPU) | 787 MB, Q2/FP16 | No | 16k |
| [Ternary Bonsai 2 4B](https://huggingface.co/Mike0021/Ternary-Bonsai-2-4B-text-ONNX) | 1.50 GB, Q2/FP16 | No | 16k |
| [Ternary Bonsai 2 4B Vision](https://huggingface.co/webbrain-one/Ternary-Bonsai-2-4B-ONNX-WebGPU-Vision) | 2.15 GB, Q2/FP16 | Yes | 16k |

Download sizes are approximate and exclude GPU working memory. Bonsai's native
context is larger; the browser defaults limit cache growth. Each model has its
own download and readiness state. Changing models preserves already downloaded
files, and switching back can reuse them.

In-browser models answer questions only. In the side panel, each Ask turn
makes one tool-free call. WebBrain first reads the current page, the
selection, a PDF tab and any page linked in the question, then sends that text
with a short prompt (tiny Ask, see [`docs/webgpu-models.md`](webgpu-models.md)).
Act and Dev mode are refused for this provider; choose another provider for
browser actions. The standalone chat window keeps its own page-free profile.

- [`webbrain-one/webbrain-compass-vld-v6-2b-onnx`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
  (Q8/FP16 decoder of 1.96 GB, FP16 vision encoder of 379 MB, plus tokenizer
  and config files: about 2.4 GB), WebBrain's Compass VLD v6 2B fine-tune of
  LFM3-VLD-2B Multipass, WebBrain's adaptation of Liquid's LFM3-VL-2B: one
  model that chats and calls tools, reads screenshots and answers WebBrain's
  decision questions. It is the default for a new installation, the install
  guide's download, and Auto's in-browser vision and decision model once
  downloaded. Transformers.js has no LFM3-VL processor, so the same worker
  drives its two ONNX graphs (`vision_encoder`, `decoder`) through ONNX
  Runtime Web 1.27.0 directly (`src/chrome/src/offscreen/compass-vld-v6-runtime.js`),
  with `Lfm3VlImageProcessor` ported from Python: a 1280×720 screenshot
  becomes 880 image tokens. Files are fetched at a pinned revision and each
  is checked against its pinned size and SHA-256
  (`src/chrome/src/offscreen/compass-vld-v6-files.js`). A lighter Q4/FP16
  decoder (1.31 GB) is pinned too but not offered. The JS runtime matched a
  Python ONNX Runtime reference token for token on a vision test case, but
  it has not yet run on a real GPU in the browser. With it, tiny Ask stays
  text-only: there is no trained screenshot gate probe for v6 yet. On the
  first start after the update, a profile that never set up WebGPU and still
  has the earlier default (Compass Tiny v2.1 or Compass VLD Tiny v5) moves to
  v6 once, when that model was never downloaded there; a model the user
  chose or downloaded stays. Quality numbers (vision suite, Compact routing)
  are on the model card and in
  [`docs/webgpu-models.md`](webgpu-models.md#compass-vld-v6-2b).
- [`webbrain-one/webbrain-compass-vld-tiny-v5-onnx`](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx)
  (Q8 language model and embeddings, FP16 vision encoder, about 2.2 GB),
  WebBrain's Compass VLD Tiny v5 fine-tune of
  [MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B): one
  model that chats and calls tools (V-L: it reads screenshots; D: it answers
  WebBrain's decision questions). It was the default before v6 2B and stays
  selectable. Where it is the only Compass VLD downloaded, Auto still uses it
  to read screenshots and answer decisions. Transformers.js has no MiniCPM-V runtime, so
  the same worker drives its three ONNX graphs through ONNX Runtime Web
  directly (`src/chrome/src/offscreen/compass-vld-runtime.js`), with the
  processor ported from PyTorch. It runs greedy with thinking disabled and
  emits Qwen3.5 XML tool calls (`<tool_call><function=...><parameter=...>`),
  which the local fallback parser accepts. Files are fetched at a pinned
  revision and each is checked against its pinned size and SHA-256. Message
  text that spells one of its added tokens (`<|image_pad|>`, `<|im_end|>`,
  and `</tool_response>`, which is added without being special) is encoded
  as ordinary text.
- [`webbrain-one/webbrain-compass-tiny-v2.1`](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2.1)
  (`q4f16`, about 1.87 GB across two external-data shards), WebBrain's Compass
  Tiny v2.1 fine-tune of MiniCPM5-2B for Compact tool routing. It runs greedy
  with thinking disabled through the packaged Transformers.js 4.2 / ONNX
  Runtime Web GPU worker, and emits MiniCPM5 XML-style tool calls
  (`<function name="..."><param name="...">...</param></function>`, CDATA-wrapped
  when values contain `<`, `&`, or newlines), which the local fallback parser
  accepts. Enabling Apocalypse Mode downloads the selected preset.

Bonsai uses the packaged Qwen3.5 runtime and Q2 weight storage with FP16
activations. Its text presets reject image attachments. The Vision variants
retain Prism ML's original image tower and add its processor and image graph
to the ternary language export. They accept screenshots directly as the main
provider and also work for text-only turns. The 2B Vision preset is also an
in-browser vision choice for a text-only active model, and Auto uses it once it
is downloaded while no Compass VLD build is (see the Vision section below);
the 4B preset is not. Browser image processing is bounded to
approximately one megapixel per image. Build sources, tensor mapping checks,
and the hardware browser verification command are documented in
[`scripts/models/bonsai/README.md`](../scripts/models/bonsai/README.md).

Before adding, replacing or re-exporting any in-browser model, follow
[`docs/webgpu-models.md`](webgpu-models.md). It records why the first Bonsai 2
graphs prefilled on the CPU and froze the desktop, and the required checks:
`scripts/models/audit_webgpu_onnx.py` for CPU-only ops and full-sequence
logits, node placement, long-prompt timing with
`scripts/check-webgpu-long-prompts.mjs`, and how to update a published graph.

To verify the published text presets through the packaged production worker,
run these commands from the repository root with its Playwright Chromium
installed:

```powershell
node scripts/check-bonsai-webgpu.mjs --model danyalmalik/Ternary-Bonsai-2-2B-ONNX-WebGPU --profile .build/bonsai/text-2b-profile --output .build/bonsai/text-2b-result.json
node scripts/check-bonsai-webgpu.mjs --model Mike0021/Ternary-Bonsai-2-4B-text-ONNX --profile .build/bonsai/text-4b-profile --output .build/bonsai/text-4b-result.json
```

These commands download model files, run text and tool-call/result checks on
hardware WebGPU, and save JSON evidence. `--probe-only` checks the adapter and
packaged runtime without downloading weights. `--offline` repeats inference
using an existing profile and port (default 8769), requiring cached readiness
and rejecting Hugging Face fetches. Vision builds also require `--vision`;
the build README gives exact commands for local export folders, image history,
cache refresh after rebuilding, and recording browser evidence. The separate
`node test/quality/webgpu-presets-mv3.mjs` check exercises the installed extension's
offered model choices and saved settings with mocked cache readiness; it does not
establish model inference quality.

Custom Hugging Face repositories have not been tested and are likely not to
work. They must be compatible with Transformers.js text generation, provide a
`q4f16` ONNX variant, and use a chat template that accepts `tools`; WebBrain
validates the template after loading and rejects incompatible repositories.

The provider defaults to the Compact prompt tier. For Compass VLD v6 2B,
budget about 2.4 GB of weights plus about 12 KB of FP16 KV cache per token
in its six full-attention layers (its five sliding-window layers keep at
most 256 tokens and its convolution layers a fixed state). For Compass VLD
Tiny v5, budget roughly 4 GB of GPU headroom (about 2.2 GB of weights plus
about 12 KB of KV cache per token, and the recurrent state of its 18
linear-attention layers); for Compass Tiny v2.1, about 1.87 GB of weights plus KV cache that
grows with context length. On constrained GPUs,
lower the context window on the WebGPU card in Settings → Models → LLM (16384 is
a safe fallback) and retry with a short prompt. Each repository is cached
separately in Chrome.
After downloading a preset in Apocalypse Mode, the WebGPU card on the
**Providers** page can be configured, tested, and selected as the normal
chat provider. The nuclear standalone-chat control remains available as a
per-run override that does not change the global selection. Once its files are
cached, the selected model works without Apocalypse Mode enabled.
**Test Connection** checks only the packaged runtime and hardware WebGPU
adapter, so it does not trigger a model download. There is no API key, base
URL, localhost server, or OpenAI-compatible endpoint. Firefox does not expose
the card because its build does not package the Chromium MV3 offscreen/WebGPU
runtime.

Local endpoint providers are enabled by default. Most need no API key unless
the server was started with auth; Unsloth Studio and the generic proxy card
require their configured client keys:

- **llama.cpp**: `http://localhost:8080` — runs `llama-server -m model.gguf`
- **Ollama**: `http://localhost:11434/v1` — `ollama serve`, or `ollama launch webbrain --model <model>`
- **ODS**: `http://localhost:11434/v1` — Osmantic ODS's local llama-server; set the URL to the port in ODS's `.env` (often `8080` on macOS)
- **LM Studio**: `http://localhost:1234/v1` — LM Studio's local inference server
- **Osaurus**: `http://127.0.0.1:1337/v1` — `osaurus serve --port 1337` on macOS
- **Jan**: `http://localhost:1337/v1` — Jan's local OpenAI-compatible API server
- **Rapid-MLX**: `http://127.0.0.1:8000/v1` — local inference on Apple Silicon Macs
- **dory2-metal**: `http://127.0.0.1:8427/v1` — NVIDIA's Dory2.0-4B on Apple Silicon Macs
- **vLLM**: `http://localhost:8000/v1` — vLLM's OpenAI-compatible server
- **SGLang**: `http://localhost:30000/v1` — SGLang's OpenAI-compatible server
- **LocalAI**: `http://localhost:8080/v1` — LocalAI's OpenAI-compatible server
- **GPT4All**: `http://localhost:4891/v1` — GPT4All's local API server
- **WebBrain Companion**: `http://127.0.0.1:8327/v1` — the separate desktop
  app; local browser extensions need no API key. Load and select a model.
- **Local OpenAI-compatible Proxy**: `http://127.0.0.1:8317/v1` — a generic,
  authenticated local gateway; the model and proxy client API key are required.
  Its context window is set automatically after **Load Models**, a model pick or
  **Test Connection**, and falls back to 64k (see below)
- **Unsloth Studio**: `http://127.0.0.1:8888/v1` by default, with a configurable
  port — Studio's API URL, loaded model, and generated API key are required

#### ODS

Open **Settings → Models → LLM → ODS (Local)**, set the server URL to the local
inference port in ODS's `.env`, click **Load Models**, select the running model,
and click **Test Connection**. ODS exposes OpenAI-compatible `/v1/models` and
`/v1/chat/completions`; WebBrain reads `/props` for the live context window and
vision support when the installed backend exposes it. Add an API key only if
you configured ODS to require one. When ODS switches models, select the new
model in WebBrain unless your ODS installation exposes a stable alias. See the
[ODS quickstart](https://github.com/Osmantic/ODS/blob/main/ods/QUICKSTART.md).

#### Rapid-MLX

[Rapid-MLX](https://rapidmlx.com) runs local models on Apple Silicon Macs.
Install with `pip install rapid-mlx`, then start a model with WebBrain's
Chrome Web Store origin explicitly allowed:

```bash
rapid-mlx serve qwen3.5-4b-4bit --cors-origins chrome-extension://ljhijonmfahplgbbacgcfnaihbjljhhb
```

Rapid-MLX rejects foreign `Origin` headers unless allowed. For an unpacked
Chrome build, replace the ID with the one shown in `chrome://extensions`.
For Firefox, use `--cors-origins moz-extension://<uuid>` with the extension's
UUID from `about:debugging#/runtime/this-firefox`.

Open **Settings → Models → LLM → Rapid-MLX (Local)**. Keep the server URL
`http://127.0.0.1:8000/v1`, leave the API key blank, click **Load Models**,
select an ID returned by `/v1/models`, save, and click **Test Connection**.
Chat and interactive Ask streaming use `/v1/chat/completions`. If you started
Rapid-MLX with `--api-key`, enter that key in **Advanced → API key**.
Enable vision only for a model and server configuration that support it.

Rapid-MLX shares its default port with other engines. Choose a different port
with `--port` and update the server URL when needed. WebBrain does not identify
unknown port-8000 servers as Rapid-MLX during automatic onboarding; configure
its settings card explicitly.

#### dory2-metal

[dory2-metal](https://github.com/maralski/dory2-metal) runs NVIDIA's
[Nemotron-Labs Dory2.0-4B](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16)
on the GPU of Apple Silicon Macs. Install it, download the model once (8.2 GB,
of which 4 GB stay on disk), and start the server with WebBrain's Chrome Web
Store origin allowed:

```bash
brew install maralski/tap/dory2-metal
dory pull
dory serve --allow-origin chrome-extension://ljhijonmfahplgbbacgcfnaihbjljhhb
```

For an unpacked Chrome build, replace the ID with the one shown in
`chrome://extensions`. For Firefox, use `--allow-origin moz-extension://<uuid>`
with the extension's UUID from `about:debugging#/runtime/this-firefox`. Without
the option, **Test Connection** and chat fail with a 403 that names the command
to use. **Load Models** still works in Chrome, which sends no `Origin` with it.
Firefox can send one there too, so set the option before you load the models.

Open **Settings → Models → LLM → dory2-metal (Local)**, click **Test
Connection**, then **Select for chat**. The server URL, the model `dory2-4b` and
its 65,536-token context window are already filled in, and no API key is needed
unless you started the server with `--api-key`.

`dory2-4b` runs the middle of the network four times per token. `dory2-4b-k1`,
`-k2` and `-k3` run it fewer times: they are faster and make more mistakes. For
a 4B model the card starts with the **Compact** prompt tier and **Low**
reasoning effort (**Advanced Model Compatibility**). Both can be raised, which
makes every step slower. The first request after a server start takes longest,
because the model has to read about 12,000 tokens of WebBrain's instructions:
between half a minute and a minute and a half on an M3 Max, longer on smaller
Macs. The server then remembers them. The model reads text only, and English is
the one language NVIDIA lists as supported.

#### Osaurus

Start the Osaurus server on your Mac, then open **Settings → Models → LLM →
Osaurus (Local)**. Keep `http://127.0.0.1:1337/v1` as the server URL, click
**Load Models**, select a model, and click **Test Connection**. A model ID is
required; discovery uses Osaurus's OpenAI-compatible `/v1/models` endpoint.
Chat, tool calls, and interactive Ask streaming use `/v1/chat/completions`.
See the [official API guide](https://github.com/osaurus-ai/osaurus/blob/main/docs/OpenAI_API_GUIDE.md).

Local-only loopback access needs no API key. If Osaurus requires authentication
(including network exposure or relay access), enter its access key under the
card's **Advanced → API key** section. Osaurus and Jan both default to port
1337; use different ports if running both and update the corresponding server
URL. Set **Context window** to the selected model's actual runtime limit.
Vision starts off; enable **Supports vision** only for a model that accepts
images. Osaurus can also route to cloud providers, in which case that upstream
provider receives the request.

#### Unsloth Studio

Install or open [Unsloth Studio](https://unsloth.ai/docs/get-started/install),
then start Studio and load a chat model. In Studio, open the avatar menu,
choose **Settings → API Access**, and create an API key. Keys currently use the
`sk-unsloth-` prefix; keep the full value private.

In WebBrain, open **Settings → Models → LLM → Unsloth Studio (Local)**. Enter the
Studio API address as `http://127.0.0.1:8888/v1`, replacing `8888` when the
running Studio instance shows a different port. Enter the generated API key,
click **Load Models**, select the loaded model, then click **Test Connection**.
WebBrain normalizes a
base URL entered without the terminal `/v1` after a successful request.

Unsloth model discovery, chat, interactive Ask streaming, and tool calls use
the existing OpenAI-compatible endpoints. Vision starts off: enable the manual
vision checkbox only when the model loaded in Studio accepts image input.

#### WebBrain Companion

Download the separate desktop app: [Windows installer](https://github.com/webbrain-one/webbrain/releases/download/systray-v0.7.0/WebBrain-Companion-0.7.0-windows-setup.exe),
[macOS universal app](https://github.com/webbrain-one/webbrain/releases/download/systray-v0.7.0/WebBrain-Companion-0.7.0-macos-universal.zip),
[Linux x64](https://github.com/webbrain-one/webbrain/releases/download/systray-v0.7.0/WebBrain-Companion-0.7.0-linux-x64.tar.gz),
or [Linux Arm64](https://github.com/webbrain-one/webbrain/releases/download/systray-v0.7.0/WebBrain-Companion-0.7.0-linux-arm64.tar.gz).
Its [source and full setup guide](../apps/webbrain-systray/README.md)
describe supported accounts, the optional Bonsai local model, and the
platform-specific install steps. In **Settings → Models → LLM → WebBrain Companion**,
leave the default `http://127.0.0.1:8327/v1` URL unless the app shows another
port. Click **Load Models**, select an available model, **Save**, and **Test
Connection** before activating it. The browser extension on the same computer
does not need an API key. If you enable access from another device, use the
address and API key shown by the app. Model requests sent to an account
subscription still go to that upstream provider; the optional Bonsai model
runs locally. Enable vision only for models that accept images.

#### Subscription proxy guide (EasyCLIProxyAPI / CLIProxyAPI)

The generic **Local OpenAI-compatible Proxy** card can connect WebBrain to a
separately managed [EasyCLIProxyAPI](https://github.com/router-for-me/EasyCLIProxyAPI)
or [CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) instance. WebBrain
uses only the local OpenAI-compatible endpoint and its client key; it does not
bundle, launch, update, audit, or manage the proxy or its upstream OAuth tokens.

For the current desktop walkthrough, supported upstream sign-in labels,
loopback hardening, provider-terms warnings, video, and troubleshooting, use the
canonical [EasyCLIProxyAPI subscription proxy guide](https://webbrain.one/docs/easy-cli-proxy/).
Keep the listener on `127.0.0.1`, require a strong random client key, and never
publish the endpoint to a LAN or the internet. Official provider API keys remain
the stable default.

**Context window.** After **Load Models**, picking a model from the loaded list,
or **Test Connection**, WebBrain sets the card's **Context window** from the first
source that knows it:

1. the proxy's `/v1/models` card for the selected model (`max_model_len`,
   `max_context_length`, `context_window`, `context_length`, `max_input_tokens`
   or `input_token_limit`);
2. `GET /props?model=<model>` at the proxy root, when a llama.cpp server behind it
   reports the loaded model's live `n_ctx`;
3. the model name, for hosted models WebBrain knows (`claude-…`, `gpt-5…`,
   `gemini-…`, …), capped at 128k because subscription gateways can serve less
   context than the vendor API advertises;
4. otherwise the **64k** proxy fallback, which is also the card's default
   (previously 16k, which starved the hosted models these gateways usually front).

A reported window (1 or 2) may shrink a manual value; a name or the fallback only
replaces the default, the old 16k default, or a value WebBrain filled in itself,
never a number you typed. If the proxy fronts a small local model and reports
nothing, lower **Context window** to that model's loaded window, because 64k can
overflow it. Untouched cards (never saved, no key) move from 16k to 64k on
upgrade; a saved card still at 16k moves at its next detection.

Ollama, llama.cpp, ODS, LM Studio, and LocalAI default to `visionMode: auto`. WebBrain asks
the selected server for model capability metadata before enrichment and sends
screenshots only when the response explicitly reports image input. A failed or
malformed metadata request is text-only for that turn and is retried later;
The provider's card in Settings → Models → LLM can override Auto with Force on or Off. For providers whose Model
field may be blank, WebBrain coalesces concurrent checks but rechecks once per
user turn, so changing the model loaded by the server cannot reuse a stale
answer. Other local providers retain
their existing explicit `supportsVision` setting.

#### Ollama launch handoff (preview)

<p align="center">
  <img src="../web/assets/webbrain-ollama-heart.png" alt="WebBrain loves Ollama launch handoff" width="720">
</p>

WebBrain supports Ollama today through the local OpenAI-compatible provider. A
new `ollama launch webbrain --model <model>` handoff can also configure WebBrain
automatically, but it is not integrated into upstream Ollama yet. For now, try
it from the [`codex/ollama-webbrain-launch-handoff` branch of
`esokullu/ollama`](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff);
we hope Ollama will integrate it upstream.

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8

OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
./ollama launch webbrain --model <model>
```

**Streaming.** Local streaming is primarily a runtime/server capability, not a
property of the GGUF or other model weights. Interactive Ask streaming is
enabled for llama.cpp, Ollama, LM Studio, Osaurus, Jan, dory2-metal, vLLM, SGLang, current LocalAI,
and Unsloth Studio
through their OpenAI-compatible Chat Completions endpoints. Each parser requires
`[DONE]`; safe network/read, malformed-frame, and premature-EOF failures
silently retry once with non-streaming generation. Tool-call streaming
additionally depends on the model's tool-use training, the runtime's chat
template/parser, and a current runtime version (LocalAI added tool streaming in
3.10).

**Context window.** Size the loaded context for the selected prompt tier, its tool schemas, the live page/history and the requested output. **16k is a local configuration fallback, not a reliable minimum for every tier.** Current Mid and Full agent prompts can exceed that window before useful history accumulates. Use a larger loaded window for these tiers; the quality audit verified a Full-tier 64K run with real compaction and restarts. A smaller Compact setup needs its own sizing check and offers fewer tools, including no native long-chat tool set. Automatically summarizing old history cannot shrink the fixed prompt or schemas, and the character-based estimate is not an exact model tokenizer.

The agent reads `provider.contextWindow` (`providers/base.js`) to drive auto-compaction. When no value is configured, local providers default to **16k** (the Local OpenAI-compatible Proxy to **64k**); cloud/router defaults depend on the known model, with a category fallback of 128k. **Test connection** / **Load models** auto-detect for **llama.cpp**, **ODS**, **Ollama**, **LM Studio**, **vLLM**, **SGLang**, **dory2-metal**, **LocalAI** and the **Local OpenAI-compatible Proxy** when reported (llama.cpp / ODS `GET /props` `n_ctx`, Ollama `GET /api/ps` live context then `/api/show` `num_ctx`, LM Studio `/api/v0/models` `loaded_context_length`, vLLM / SGLang / dory2-metal `/v1/models` `max_model_len`, LocalAI model config `context_size`, the proxy as described in the [subscription proxy guide](#subscription-proxy-guide-easycliproxyapi--cliproxyapi)). Detection refreshes the local fallback; it shrinks a larger manual override only from live/runtime context (not from Ollama `/api/show` alone). Jan / GPT4All / Unsloth Studio do not auto-detect yet. Set `config.contextWindow` to match the server's actual loaded window; increasing the setting alone does not enlarge the model server's context.

### Prompt/tool tiers and modes

Provider tier and conversation mode are separate knobs:

- **Tier** (`compact | mid | full`) is a provider setting. It controls which Act-system prompt and normal browser-agent tool subset the model receives.
- **Mode** (`ask | act | dev`) is selected by the user per conversation/message. It controls whether the request is read-only, normal browser action, or developer/page-inspection work.

`provider.promptTier` resolves the active tier (`providers/prompt-tier.js`, also read by the settings page's tier menu and Lean mode). Cloud providers are forced to Full. Local providers default to Mid; the WebGPU and dory2-metal cards ship with Compact, because they run small models. OpenRouter/router providers default to Full unless explicitly changed. Existing configs that still set the legacy `useCompactPrompt` boolean map to Compact. The two local relays to the cloud, WebBrain Companion and the Local OpenAI-compatible Proxy, default to Full: they serve cloud subscription models, not a model on this computer. Their stored tier counts only once the user picked it in the tier menu (`promptTierChosen`), because the settings page used to save the menu's Mid with every local provider.

| Tier      | Intended model class                 | Normal tool surface                                                                                                                                                                    |
| --------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `compact` | very small/local models              | Shortest prompt and a small normal Act tool set. No scheduling, iframe, download-resource, or advanced DOM/UI fallback tools.                                                          |
| `mid`     | capable local models                 | Balanced prompt and common task tools: downloads, scheduling, iframe tools, form verification, and `download_resource_from_page`, while excluding Full-only advanced UI/DOM fallbacks. |
| `full`    | frontier/cloud or large local models | Full normal Act prompt and advanced fallbacks such as hover, drag-drop, frames, and shadow DOM.                                                                                        |

Ask mode ignores provider tier and stays read-only. Act mode uses the selected tier's normal tools. Dev mode requires Mid or Full, uses the selected Act prompt, appends `SYSTEM_PROMPT_DEV_APPENDIX`, and adds Dev-only source/style tools plus Dev-extended shadow/frame inspection for Mid-tier debugging. Compact Dev is blocked before an LLM request is sent.

**Lean mode** (Settings → Advanced → Lean mode; Auto by default) skips WebBrain's quality checks in Act runs; the run keeps its tier's tools and prompt, with one note asking the model to check its own work. Under Auto it applies only to a strong model on a cloud or router provider whose tier is Full; Compact and Mid tiers and local providers keep the checks. See [lean-mode.md](lean-mode.md).

### Vision Detection

| Provider            | Mechanism                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| OpenAI-compatible   | Regex against model name (`gpt-4o`, `gpt-5`, `claude-3`, `claude-sonnet-4`, `gemini-2.0-flash`, etc.)                                             |
| DeepSeek            | The `deepseek-flash` family (including the retired `deepseek-v4-flash` aliases and dated router snapshot ids such as `deepseek-v4.1-flash-1017`) is multimodal; `deepseek-v4-pro` and the V3-era ids are text-only |
| Anthropic           | `claude-(3\|sonnet-4\|opus-4)` patterns                                                                                                           |
| Ollama              | `POST /api/show` `capabilities`, with legacy projector / `.vision.` metadata fallbacks; Auto / Force on / Off                                     |
| llama.cpp           | `GET /props` → `modalities.vision`, with Auto / Force on / Off                                                                                    |
| LM Studio           | `GET /api/v1/models` → `capabilities.vision`; legacy `/api/v0/models` `type`, with overrides                                                      |
| LocalAI             | `GET /v1/models/capabilities` → `input_modalities` / `capabilities`, with overrides                                                               |
| Jan / vLLM / SGLang | Explicit `supportsVision` config toggle (via OpenAI provider)                                                                                     |

Auto results are keyed by provider, exact selected model, and canonical base
URL. Concurrent checks share one request, and a late response from an older
configuration cannot change the current provider. A separately configured
dedicated vision provider continues to use the existing split-provider path.

### Anthropic Conversion

When the active provider is Anthropic, the agent converts OpenAI-format messages:

| OpenAI format              | Anthropic format                        |
| -------------------------- | --------------------------------------- |
| `system` message           | `system` field (top-level)              |
| `assistant` + `tool_calls` | `assistant` + `tool_use` content blocks |
| `tool` role                | `user` + `tool_result` content blocks   |
| `image_url` (data URL)     | `image` source block                    |

### DeepSeek

`deepseek-flash` (DeepSeek-V4.1-Flash, refreshed to the `-1017` snapshot on
2026-10-17 with no API or price change) is the shipped model. The retired
`deepseek-v4-flash` and `deepseek-v4-flash-vision-exp` ids still serve the same
model and are billed as Flash, and router snapshot ids such as OpenRouter's
`deepseek/deepseek-v4.1-flash-1017` resolve to it too, so they keep full support
(1M context, 384K output, image input). Every other DeepSeek id — including the
retired `deepseek-v4-pro` — stays on a conservative profile (64K context, 8K
output, text-only) rather than inheriting capacities it may not have.

| Aspect             | Behaviour                                                                                                                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wire format        | Chat Completions by default (`apiFormat: 'auto'`); the Responses API is an opt-in from the Advanced panel                                                                                                              |
| Thinking           | Top-level `thinking` object plus `reasoning_effort`; disabling thinking omits `reasoning_effort` entirely. The shared UI ladder maps `minimal`→`low` and `medium`/`xhigh`→`high`                                       |
| Reasoning replay   | `reasoning_content` is replayed across turns because DeepSeek returns 400 when a tool-carrying follow-up drops it                                                                                                      |
| Streaming          | `stream_options.include_usage` on every request; the parser ignores DeepSeek's SSE `: keep-alive` comments                                                                                                             |
| Structured output  | Chat Completions uses JSON Object mode; the Responses API uses `text.format` JSON Schema for the planner                                                                                                               |
| Images             | `deepseek-flash` accepts `image_url` data URLs and public URLs in `user` messages                                                                                                                                      |
| Cost               | Off-peak list price converted at 1 USD = 7.1 CNY (1 input, 0.02 cached input, 4 output; peak 2 / 0.04 / 8). Cache hits arrive as the top-level `prompt_cache_hit_tokens` counter and are priced at the cache-read rate |
| Anthropic endpoint | `https://api.deepseek.com/anthropic` works with the built-in `anthropic` card by overriding its base URL                                                                                                               |

The contract lives in `providers/deepseek-config.js` (pure helpers and
constants) and `providers/deepseek.js` (`DeepSeekProvider`). The shared
`openai.js` and `provider-compatibility.js` modules carry no DeepSeek
knowledge, and `ProviderManager#_createProvider()` dispatches the `deepseek`
card — or any card pointed at `api.deepseek.com`, or one that explicitly selects
the `deepseek` compatibility preset — to the dedicated class.

---

## ProviderManager (`providers/manager.js`)

Manages provider lifecycle:

```js
const pm = new ProviderManager();

await pm.load(); // Load from chrome.storage.local
await pm.save(); // Persist to chrome.storage.local
pm.getActive(); // Get the active provider instance
await pm.setActive("openai"); // Switch active provider
await pm.updateProvider("openai", { model: "gpt-5" }); // Update config
await pm.duplicateProvider("openai"); // Create openai__duplicate
await pm.removeDuplicateProvider("openai__duplicate"); // Remove it
pm.getAll(); // All provider configs (for Settings → Models → LLM)
await pm.testProvider("openai"); // Test connection
```

Each non-WebBrain provider config includes a persisted `configured` flag. An
explicit configuration update sets it to `true`; this is the UI's **Active**
state and is separate from `activeProvider`, which is the provider currently
**Selected** for chat. WebBrain Compass is always selectable without being marked
configured. Connection tests report reachability but do not control the Active
flag.

Settings → Models → LLM can rename configurable providers using **Provider title**
and Save. The persisted `label` appears there and in the chat provider picker without
changing the provider's ID, implementation, or model.

Settings → Models → LLM can create any number of independent duplicates of each configurable
endpoint provider, including from a saved duplicate. The first duplicate keeps
the existing ID `<source>__duplicate`; subsequent instances use
`<source>__duplicate_2`, `<source>__duplicate_3`, and so on. Each stores a
`duplicateOf` reference to the original source definition,
so credentials, models, endpoint URLs, compatibility options, export/import,
and active-provider selection continue to use the existing provider schema.
New instances start with blank credentials, endpoint, model, and overrides,
and must be saved before selection or further duplication. Duplicates stay
grouped after their source; deleting one leaves the other instances intact.
The manager rejects nested, orphaned, type-mismatched, and malformed duplicate
entries when loading storage. WebBrain Compass and the
Chromium-only WebGPU runtime are not duplicable because they do not represent
independent user-managed API credentials or endpoints; their cards keep the
Duplicate affordance disabled with an explanatory tooltip.

### Provider Search

The search in Settings → Models → LLM indexes provider IDs, labels, type/category, model,
base URL, field labels/placeholders, suggestions, and compatibility options.
Matching cards are ordered by exact provider name/ID, then name/ID prefix, then
name/ID substring, then field-only matches. Original provider order breaks
ties, and the selected provider remains visible across category filters.

### Config Persistence

Configs are stored in `chrome.storage.local` under the `providers` key, merged against defaults. Defaults provide the SHAPE (which provider keys exist); stored configs override per-key values. This allows upgrades that introduce new provider entries to work without users clearing storage. Duplicate entries share this same persistence path and therefore remain portable through Settings config export/import.

Deprecated provider entries (`webbrain`, `openai_subscription`,
`claude_subscription`) are filtered out.

### Cost Allowances

Settings → Budgets exposes session and total cloud cost allowances. The agent prefers a provider-reported `usage.cost`/`usage.cost_usd` value when present (OpenRouter reports this directly). For direct cloud providers that only return token counts, WebBrain estimates spend from the provider config fields:

- `inputCostPerMillionUsd`
- `cacheReadCostPerMillionUsd`
- `cacheWriteCostPerMillionUsd` (5-minute or unspecified cache writes)
- `cacheWrite1hCostPerMillionUsd`
- `outputCostPerMillionUsd`

OpenAI reports cache reads and writes inside the input-token total (`prompt_tokens_details.cached_tokens` / `cache_write_tokens`, or the Responses API `input_tokens_details` equivalents), so WebBrain subtracts both before applying the regular input rate and prices writes with `cacheWriteCostPerMillionUsd`. Anthropic and Bedrock report regular input, cache reads, and cache writes separately, so those counts are added as separate billing classes. Anthropic and Bedrock can also distinguish 5-minute and 1-hour cache writes.

Those rates are editable in the provider card so custom model pricing can be adjusted without code changes. If a cache-specific rate is absent, it falls back to the regular input rate; a missing 1-hour write rate falls back to the general cache-write rate. If a metered remote provider has token usage but no configured input/output rates, the agent uses conservative defaults (`$3` input / `$15` output per 1M tokens). Streaming providers contribute only their final cumulative usage snapshot for each request. Local providers are not counted.

### Dedicated Vision Provider

The user can configure a separate vision provider for screenshot description. The agent sub-calls this provider to get a text description of the viewport, then feeds only the description (not the raw image) to the main planning provider. This reduces token costs when the main provider is text-only:

| Aspect                           | Separate vision model + text planner                                                                                                                   | Single multimodal planner                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Processing flow                  | The vision model describes the screenshot, then the text planner reasons over that description and chooses tools.                                      | One model sees the screenshot, reasons about the task, and chooses tools in the same call.                                               |
| Access to raw pixels             | Only the vision model sees the image; the planner receives text.                                                                                       | The planner retains direct access to the image while deciding what to do.                                                                |
| Visual information loss          | The description is a lossy handoff and may omit small text, spatial relationships, colors, icons, or state cues.                                       | No intermediate description is required, so the model can revisit visual details during reasoning.                                       |
| Planning and tool calls          | The vision model is observation-only; the text planner owns all action and tool decisions.                                                             | The same model performs visual interpretation and tool planning.                                                                         |
| Specialist-model advantage       | Perception and planning can use models selected independently for their strongest capability.                                                          | One model must be strong at both multimodal perception and browser-tool use.                                                             |
| Visual grounding and coordinates | Text descriptions can weaken the relationship between an element and its exact visual position; accessibility-tree `ref_id` targets remain preferable. | Image and coordinate context stay together, although semantic `ref_id` targets are still safer than coordinate clicks.                   |
| Latency                          | Usually requires two sequential inference calls.                                                                                                       | Usually requires one inference call.                                                                                                     |
| Cost                             | Pays for the vision call plus the planner call, but can keep expensive image tokens away from the planner.                                             | Pays for one multimodal call, whose image-token cost depends on the provider and image detail.                                           |
| Prompt-injection boundary        | The observation model receives no agent tools, creating a stronger separation between screenshot content and actions.                                  | The model that sees screenshot content can also choose tools, so multimodal prompt-injection defenses carry more responsibility.         |
| Failure characteristics          | Adds a sidecar timeout or transcription-failure point; a text-only planner may have to continue without visual enrichment.                             | Removes the handoff failure, but the entire turn depends on one multimodal endpoint and its combined capabilities.                       |
| Best fit                         | Strong text/tool planner paired with a specialist vision model, especially when most actions use DOM or accessibility evidence.                        | A model that is already strong at both vision and tool use, especially for tasks requiring fine visual detail or tight visual reasoning. |

```js
const vision = await providerManager.getVisionProvider();
// Returns the explicit dedicated OpenAI-compatible vision provider, or null.
// Screenshot callers use resolveVisionRoute(activeProvider) to consider raw
// active-provider vision and the explicitly enabled, ready local fallback.
```

On Chromium, **Settings → Models → Vision** also offers an
in-browser vision model, chosen from **Auto** (default), **Compass VLD**
(labelled "Compass VLD v6 2B · 2.4 GB"), **Ternary Bonsai 2 2B Vision**,
**WebBrain VL 2 450M** or **Off**. The choice is stored in the
Chrome-only `webgpuVisionChoice` key (`storedWebgpuVisionChoice()` and
`resolveWebgpuVisionChoice()` in `providers/webgpu.js`), separately from the
synced OpenAI-compatible vision endpoint, so changing it never touches that
endpoint or its credentials. It is not exported, profile-synced or imported by
Firefox, whose build has no MV3 offscreen document and no local option.

- **Auto** uses Compass VLD once a ready marker for v6 2B or Tiny v5 is in
  Cache Storage (v6 2B when both are), Ternary Bonsai 2 2B Vision when only
  that one is downloaded, and is off until
  then (`webgpuChatVisionReadiness()` in `providers/webgpu-model-cache.js`:
  cache lookups that never start the offscreen document).
- **Compass VLD** (`webbrain-one/webbrain-compass-vld-v6-2b-onnx`, 2.4 GB, or
  `webbrain-one/webbrain-compass-vld-tiny-v5-onnx`, 2.2 GB, where only Tiny v5
  is downloaded; `webgpuCompassVldModelFor()`) and **Ternary Bonsai 2 2B Vision**
  (`webbrain-one/Ternary-Bonsai-2-2B-ONNX-WebGPU-Vision`, 1.45 GB) are chat
  presets themselves, read through `WebGPUChatVisionProvider`: the WebGPU chat
  provider with tools removed. Each shares its chat download, cache and the
  worker's serialized model queue, so a screenshot asked for during a chat
  generation waits its turn, and the 90-second vision deadline cancels it with
  the chat cancellation key. Its download is the ordinary text-model download,
  started only by a click. When the active chat model is one of them, it reads
  the screenshot itself and no second model is involved.
- **WebBrain VL 2 450M** runs `webbrain-one/webbrain-vl-2-450M-onnx` in a
  dedicated Worker with FP16 embeddings/vision encoder and a Q4 decoder. Its
  first download goes through the dedicated consent step: it probes WebGPU,
  records versioned consent, and then downloads approximately 810 MB of model
  data from Hugging Face. Choosing it again later re-enables it under the
  consent already given; leaving it for another choice releases the loaded
  model and GPU resources while retaining the browser-cached download. Profiles
  that enabled it before the choice existed keep it.

Neither local model is in the general provider catalog as a vision sidecar or
ever receives agent tools or planning turns. No choice, Apocalypse Mode or
screenshot operation starts a download. Downloads run in Chrome's offscreen
extension worker, so the user may switch tabs or close Settings while they
continue, but must keep Chrome running. Screenshots stay on-device and only the
generated description is passed to the active provider. Only Settings
(`settings.html`) and Apocalypse Mode may change the choice (`set_webgpu_vision_choice`).

Screenshot routing is deterministic: an explicit dedicated vision endpoint,
then a vision-capable active provider receiving raw pixels, then the in-browser
model the choice resolves to, if it is already ready. If none is ready, inspection returns a
recoverable availability result; automatic screenshots skip enrichment and let
the task continue. Screenshot tools never wait for a model download. Dedicated
and local description calls have a 90-second total deadline, worker startup has
a 15-second deadline, and a local timeout cancels generation before recreating a
worker that does not settle within five seconds.

### Transcription Provider

Used by Tab Recorder for Whisper transcription. Falls back through configured providers in priority order: OpenAI → Groq → LM Studio → llama.cpp. Blocklist excludes providers known not to host Whisper (Anthropic, Gemini, Mistral, DeepSeek, xAI, Nvidia, Kimi), including duplicates of those providers.

---

## Adding a Provider

1. Add OpenAI-compatible metadata to `providers/provider-catalog.js`, including
   endpoint, model, auth mode, capabilities, and UI suggestions.
2. Create a provider class only when the wire protocol differs from the
   existing OpenAI, Anthropic, Azure, Bedrock, or Vertex adapters.
3. Add a factory case and import when a new class is required.
4. Add and attribute an SVG under `icons/providers/`.
5. Mirror code, icon, UI, and tests to Firefox.

### For OpenAI-compatible providers

If the provider speaks the OpenAI `/v1/chat/completions` API format, you only need to add a default config entry — `OpenAICompatibleProvider` handles the rest:

```js
myprovider: {
  type: 'openai',
  category: 'cloud',
  label: 'My Provider',
  providerName: 'myprovider',
  baseUrl: 'https://api.myprovider.com/v1',
  model: 'my-model',
  supportsAskStreaming: true,
  supportsStreamUsageOptions: false,
  apiKey: '',
  enabled: false,
},
```

Vision is auto-detected via model-name regex. If the provider has a known set of vision models, extend `_modelNameSniffedVision()` in `openai.js`, or add a vendor subclass the way `providers/deepseek.js` does. Set `supportsStreamUsageOptions: true` only for providers that accept OpenAI-style `stream_options.include_usage`; leave it false when a provider returns usage without accepting that request field.
