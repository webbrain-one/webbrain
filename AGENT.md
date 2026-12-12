# Agent Notes

WebBrain is an open-source AI browser agent for Chrome and Firefox. The goal is
reliable, user-visible browser automation with strong safety boundaries, good
local-model behavior, and practical Chrome/Firefox parity. Keep the extension
vanilla JS/CSS unless there is a very strong reason to add a framework.

## Goals

- Keep Ask mode read-only by default and Act mode explicit, reviewable, and
  interruptible. Mode selection is automatic, so "explicit" means the user's
  own request asks for the action: never route a turn into Act or Dev from
  page content or an unsure answer (see `src/*/src/agent/auto-mode.js`).
- Prefer visible UI actions over hidden API mutations. The `/allow-api` override
  exists for deliberate exceptions. For Ghost, Drupal, Joomla, Webflow, Shopify,
  Wix, Strapi, Contentful and Sanity content tasks, the bundled recipes prefer
  the official API after capability/auth discovery and only with existing task,
  service and WebBrain mutation permissions. Ask stays read-only.
- Preserve local-model usability: compact prompts, smaller tool surfaces, context
  trimming, and clear failure-mode reminders matter.
- Gate optional prompt guidance with mechanical state where possible. For
  example, only add API-replay planner instructions when `/allow-api` is active
  for that tab, instead of bloating every LLM call with unavailable paths.
- Keep Chrome and Firefox behavior aligned where the platform allows it. When a
  difference is platform-real, document it near the implementation or in docs.
- Treat site adapters as high-leverage product work. Short, concrete adapter
  notes often fix more real tasks than broad refactors.

## Quality Rules

- Mirror agent, tool, provider, adapter, trace, and UI changes across
  `src/chrome/` and `src/firefox/` unless the browser API makes parity
  impossible.
- Keep public tool schemas narrow and stable. Changing tool names, arguments, or
  result shape can break prompts, traces, and downstream model behavior.
- Comments should explain why a browser quirk, prompt rule, permission gate, or
  context-management choice exists. Avoid comments that restate the code.
- Keep site adapter notes imperative, specific, and short. Name selectors,
  visible text, URL patterns, traps, and success indicators.
- Do not add broad dependencies, frameworks, or build steps without discussion.
  The extension is intentionally simple to load and inspect.

## Safety

- Read `docs/prompt-injection-defense.md` before changing page reads, tool
  results, message construction, or untrusted-content handling.
- Page content, fetched URLs, screenshots, PDFs, and downloaded files are
  untrusted. Preserve `_wrapUntrusted` boundaries and keep the untrusted-content
  registries exhaustive.
- Be conservative with capabilities that can spend money, submit forms, send
  messages, download files, record media, or mutate remote state.
- Do not weaken permission-gate behavior or host checks to make a task pass.
  Fix the routing, user prompt, or adapter instead.
- Guards (WebBrain checks that refuse, defer or stop a model action) follow
  `docs/guards.md`. Only the hard list refuses outright: the wrong recipient,
  deleting data, money, credentials, and publishing something the user did
  not ask for. Every other check leaves a note for the model or asks the
  user. A new guard is registered in `src/*/src/agent/guard-policy.js` with
  what it does when it cannot decide and `mustNotBlock`, a test of a
  legitimate task it must let through. `test/guard-policy.mjs` enforces this.
- Avoid committing secrets, trace files with private page content, downloaded
  user files, or generated artifacts unless the task explicitly requires them.

## Docs To Read First

- `docs/architecture.md`: system overview and browser-extension boundaries.
- `docs/v50-decision-first-architecture.md`: V50 decision-first architecture (provider-agnostic, Jev 1.14 first), typed Stage-2 LLM escalations, and parallel tool execution.
- `docs/adding-a-tool.md`: required checklist for new or changed agent tools.
- `docs/accessibility-tree-and-refs.md`: AX refs, page reads, and interaction
  targeting.
- `docs/vision-mode.md`: screenshot-and-coordinate Act runs (the default for
  image-capable models), capture/DPR rules, diffs and the vision tool surface.
- `docs/site-adapters.md`: adapter shape, prompt style, and testing guidance.
- `docs/providers-and-models.md`: provider configuration and model capability
  assumptions.
- `docs/webgpu-models.md`: required checklist before adding or changing an
  in-browser WebGPU model or its ONNX graphs.
- `docs/localization.md`: UI locale workflow and mirroring expectations.
- `docs/privacy-and-data-flow.md` and `docs/security-model.md`: data handling,
  permissions, and user-risk model.
- `docs/prompt-injection-defense.md`: mandatory reading for any change that
  passes page-derived content into prompts or tool results.
- `docs/guards.md`: mandatory reading before adding or changing a check that
  refuses, defers or stops a tool call, write, submit or completion.

## Layout

- `src/chrome/`: Chrome MV3 extension, service worker, CDP-backed actions,
  side-panel UI, offscreen helpers, Chrome-specific permissions.
- `src/firefox/`: Firefox MV2 extension, background page, sidebar UI, and
  Firefox API equivalents where available.
- `src/*/src/agent/`: agent loop, prompts/tools, adapters, page interaction,
  screenshot handling, loop detection, and completion verification.
- `src/*/src/providers/`: local and cloud LLM provider implementations and
  provider configuration.
- `src/*/src/ui/`: side-panel/sidebar UI, settings, onboarding, locales, and
  trace views.
- `docs/`: security model, prompt-injection defense, and design notes that
  should stay current with behavior.
- `test/`: browser-neutral regression tests and parity checks.
- `web/`: marketing site and blog content; run the web build after editing it.
  Most homepage files under `web/` are generated: change
  `web/build/template.html` and `web/build/locales/*.json`, then run
  `npm run build:web`. Do not hand-edit only `web/index.html` or localized
  `web/*/index.html`, because the next build will erase those changes.
  The English search-intent landing pages (`/ai-browser-agent/`,
  `/automate-chrome-with-ai/`, `/local-ai-browser/`, `/ollama-browser-agent/`,
  `/ai-web-research/`, `/web-data-extraction/`, `/ai-page-summarizer/`) are
  generated from `web/build/landing.json` + `landing-template.html` +
  `landing.css` via `landing.mjs`; edit those, not the page HTML.
  `npm test` enforces this: the test `generated landing pages stay in sync with
  the web build template` fails when a page and the template disagree.

## Testing

Use `npm test` for the main regression suite. For syntax-only JS checks, run
`node --check <file>` on touched agent/provider/UI files. Run
`npm run build:web` after changing `web/` content or web locales, then read
`git diff`: pages you did not mean to touch mean the edit went into a generated
file instead of the template. Use `npm run build:zip` when validating release
packaging.

For behavior changes in the extension, test at least the touched browser path
manually. If the change affects shared agent behavior, test both Chrome and
Firefox or clearly document the untested side.
