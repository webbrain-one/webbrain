# Slash Commands

WebBrain accepts slash commands as the first thing on a line in the input box.
Type `/help` in the panel to see complete usage signatures and flag
descriptions. Typing a canonical command followed by a space opens autocomplete
for its available flags.

## Floating chat

Open WebBrain with **Alt+Shift+W** on a supported webpage. Type `/` or click
the **/** button in the command bar or the follow-up box. Use the arrow keys
to browse, Tab to complete, and Enter to submit a complete command. Escape
closes the suggestions. Type `/help` for a clickable list or try
`/workflow --help` for one command. Start an option with `--` to see matches.

Both inputs support the [research commands](#research-commands) in Ask mode.
On an arXiv paper, try `/paper --verify` with a highlighted citation or type
`/paper --verify Table 2, ConvS2S Ensemble [9], EN-DE` on the
[example paper](https://arxiv.org/abs/1706.03762v7). You can leave out the
page number. Expand **Public sources opened** under the reply to jump to
the matching PDF pages when WebBrain finds them.

Use `/lit vision transformers` to search from either input without sharing
the active page with the search. Remove attachments before running a
research command. In a selection-only chat, start a new chat first.

During a task, **View chat** opens the conversation in the side panel and
keeps the page visible. If Firefox asks, click WebBrain in the toolbar to
open the sidebar. Closing the panel while the task runs brings back the
floating status and Stop button. After a task, **Last answer** reopens the
conversation on the page so you can ask a follow-up.

You can use
`/progress`, `/scratchpad`, `/memory`, `/schedule --list`, `/workflow`,
`/teach` or `/help` without interrupting the task. A pending question stays
open. Answer it in the card, review or edit a proposed plan, or choose a
permission there. Errors appear alongside the reply. Use **Edit** to revise
a request or **Retry** when WebBrain offers recovery.

In floating chat, `/prompts` inserts a saved prompt for review, `/screenshot`
attaches an image to the next draft and `/export` downloads this chat as
Markdown. The schedule form targets the current tab. Run a saved workflow
with `/workflow --run <id>`, fill in its inputs and select **Run workflow**.
Use the side panel for managing saved prompts and run-capture suffixes.

### Models and quick settings

Click the model name or type `/model`. Search by model or provider, then
select an entry to change WebBrain's active provider. Each configured
provider uses its saved model. You can change that configuration under
**Manage providers**. The Auto, Ask and Act controls keep their own selection.
Finish the current task before switching models.

Use the gear or `/settings` to open **Quick settings**. Change the theme,
background blur, vision, verbose replies or profile without losing your draft.
**All settings** opens the extension Settings page. Escape closes the picker
or settings view first.

### Confirmations and file transfers

- `/allow-api` asks for confirmation in the chat. The grant ends on `/reset`.
- In Chromium, confirm `/record` in the chat. If Chrome needs a capture grant,
  open WebBrain from the toolbar or use `/record --full-screen` and choose the
  tab. Use **Stop recording** or `/record --stop` to finish.
- Settings and workflow transfers, trace exports, workflows with sensitive
  inputs and `/dangerously-skip-permissions` open a WebBrain review window.
  Check the site and details before confirming. Closing the window cancels
  a pending choice. **Permissions off** restores permission prompts.
- For private settings, type `/import` and paste JSON in the review window,
  or use `/import --file`. A webpage can observe text typed or pasted into
  the floating composer. Settings exports can contain plaintext API keys.

The side panel is still available from its button and on restricted pages
where WebBrain cannot show a floating chat.

## Reference

| Command | What it does |
|---------|--------------|
| `/help` | Show the list of available commands |
| `/model` | Choose a configured model or manage providers |
| `/settings` | Open quick settings in floating chat or the Settings page from the side panel |
| `/prompts [search]` | Search, insert and manage saved prompts on this device |
| `/paper [--option]` | [Read or check the paper in the current tab](#research-commands) |
| `/lit <topic>` | [Search the literature](#research-commands) by topic or author |
| `/ask` | Switch to Ask mode before sending |
| `/act` | Switch to Act mode before sending |
| `/dev` | Switch to Dev mode before sending |
| `/plan` | Switch to Ask mode with planning intent |
| `/schedule [prompt]` | Create a scheduled task, optionally prefilling its prompt; a prompt that names one http(s) address targets that page instead of the open tab |
| `/schedule --list` | Show scheduled tasks |
| `/watch [--keep] [--secs <30-120>] [--long \| --short] <condition and action> [/beep]` | Poll the current page for a condition; stop after the first match unless `--keep` is set, and optionally play a background alert |
| `/progress` | Show the current progress ledger |
| `/btw [prompt]` | Open a quick side conversation |
| `/scratchpad` | Show the current scratchpad |
| `/scratchpad --append <text>` | Append text to the current scratchpad |
| `/scratchpad --clear` | Clear the current scratchpad |
| `/memory` | Show saved user memory |
| `/memory --add <text>` | Save a user preference to memory |
| `/memory --forget <id>` | Forget a saved memory by ID |
| `/workflow` | Open the saved-workflow manager with Run, Rename, Export, and guarded Delete actions |
| `/workflow --save <name>` | Compile the latest successful traced run into a reusable, value-free workflow |
| `/workflow --run <id>` | Run a saved workflow in Act mode, collecting any runtime parameters locally |
| `/workflow --delete <id>` | Delete a saved workflow |
| `/workflow --export <id>` | Download a sanitized portable `webbrain-workflow/1` JSON file |
| `/workflow --import --file` | Import a portable workflow file as a new local saved workflow |
| `/teach` | Show the current tab's Teacher mode status and captured action count |
| `/teach --start <name>` | Start learning a saved workflow from your demonstrated clicks and field edits |
| `/teach --end` | Stop teaching and compile the captured actions into a value-free saved workflow |
| `/allow-api` | **Per-conversation API mutation override.** See [below](#allow-api). |
| `/foreground [prompt]` | Run one local task in the foreground for visual compatibility |
| `/dangerously-skip-permissions` | **Global permission-prompt bypass.** Turns off `Ask before consequential actions` without opening Settings. WebBrain will act without per-site prompts until you re-enable the setting (Settings → Permissions & privacy, or the warning button next to the microphone in the side panel composer). A permission card's **Dangerously skip permissions** button does the same, or turns prompts off only until the browser closes. |
| `/compact` | Force context compaction for the current conversation |
| `/verbose` | Toggle verbose/compact tool display |
| `/reset` | Clear the conversation and all per-conversation flags |
| `/print` | Open the current page's native print dialog |
| `/screenshot [--full-page]` | Capture the visible tab. Use `--full-page` or `--full-screen` for the whole page, including scrollable panels. Firefox requires the optional trusted-automation companion for full-page capture. |
| `/record [--full-screen] [--hide-recording-indicator] [--transcribe]` | Record the current tab, or a selected screen/window with `--full-screen` (Chrome only); add `--hide-recording-indicator` to hide the banner or `--transcribe` to save a transcript after stop |
| `/export [--traces [--full] \| --config]` | Download version-stamped conversation Markdown, export the version-stamped tool chain with `--traces`, add `--full` for the complete stored session JSON including screenshots, or export a Settings snapshot with `--config` |
| `/import [--replace] <json>` | Merge a Settings snapshot pasted inline into your current Settings: only the settings in the snapshot change. Add `--replace` to restore it as a full snapshot instead |
| `/import --file [--replace]` | Choose a Settings snapshot JSON file and import it the same way |
| `/profile` | Toggle profile auto-fill on/off without opening Settings |
| `/vision` | Toggle vision mode (screenshot understanding) on the active provider |

## Research commands

Both commands run in read-only Ask mode. Use one option per message. Type
`/paper --help` or `/lit --help` to see the options in the side panel.

### Read an open paper

Open the article or PDF in the tab you want WebBrain to read. You can use
`/paper` even when a journal has no suggested paper actions.

| Command | What to look for in the answer |
|---------|--------------------------------|
| `/paper` | Research question, method, headline results and limitations |
| `/paper --review [focus]` | Main claim, numbers cross-checked against tables, and up to three concerns ranked by severity. Try `/paper --review sample size`. |
| `/paper --verify [claim]` | Up to three claims checked against the cited versions, with a short quote and location where available |
| `/paper --compare <URL>` | A comparison with a second paper, including which results share the same evaluation conditions |
| `/paper --audit [URL]` | A check of the paper against a public repository you supply or the authors link. It covers the README and up to four source or configuration files. |
| `/paper --replicate` | A reproduction checklist with missing settings and blockers. Neither this command nor `--audit` runs code or experiments. |
| `/paper --baselines` | Reported results alongside the strongest comparable baselines, with units and differences |
| `/paper --followups` | Later studies grouped by whether they tested the claim and what they found |
| `/paper --reading-path` | Up to five other papers in reading order |
| `/paper --related` | Related work and papers that cite this one |
| `/paper --authors` | Author affiliations, profiles and publication metrics, including possible namesakes |
| `/paper --code` | Links to code, datasets and demos |
| `/paper --status` | Retractions, corrections and editorial notices. Check the publisher too, as index coverage varies. |
| `/paper --cite` | A citation and BibTeX entry to check against the version you read |

For headline numbers, `/paper` asks the model to compare the results text,
table and abstract under the same conditions. If the values differ, the
summary should give each value and its page so you can check the source.

When WebBrain extracts sections from an arXiv PDF, **PDF excerpts** links
each section to its physical PDF page in floating chat and the side panel.
Sections on the same page share a link. These links come from the PDF
reader and remain available when the model omits page numbers. The list
shows the excerpts supplied to the model. Only the listed pages contributed
those excerpts. Use the links to check the model’s interpretation.

For `--compare` and `--audit`, use a public HTTP or HTTPS link. Remove
credentials, tracking parameters and temporary access tokens. Keep identifiers
that select the paper, such as an OpenReview forum ID.

To compare just the text you saved, open **Page actions → Saved selections**,
select two to six passages, and choose **Compare**. When every passage comes
from a recognized paper or has a DOI, WebBrain requests a table of methods,
populations or datasets, outcomes and limitations using only those excerpts.

Without a typed claim, `/paper --verify` first looks for highlighted text,
then falls back to a cited claim in the paper. No page number is needed.
On arXiv, WebBrain looks for matching numbered citations in the PDF and
checks the bibliography for an arXiv identifier. When it finds one clear
match, it can request the cited PDF, preserving the version in the reference.
For a citation in prose, WebBrain highlights the sentence containing the
citation for the model when it can isolate that sentence. It also provides
the surrounding text and page numbers. These are candidate passages,
and a verdict still requires comparing the conditions and results.
Scanned documents, missing references and ambiguous versions can leave the
check inconclusive. You can also select a
passage and choose **Verify this claim**. Both paths can read the surrounding
page and consult public sources. If your chat is restricted to selected text,
start a new conversation before using research commands.

### Try a version-sensitive citation check

1. Open [*Attention Is All You Need* v7](https://arxiv.org/abs/1706.03762v7).
2. Send `/paper --verify Table 2, ConvS2S Ensemble [9], EN-DE`
3. Compare the [reported row](https://arxiv.org/pdf/1706.03762v7#page=8)
   to [reference 9](https://arxiv.org/pdf/1706.03762v7#page=11). It specifies
   [Gehring et al. v2, Table 2](https://arxiv.org/pdf/1705.03122v2#page=7),
   which reports **26.36** for the eight-model ensemble.
4. With that v2 PDF open, send `/paper --compare https://arxiv.org/pdf/1705.03122v3`.
   [Table 2 in v3](https://arxiv.org/pdf/1705.03122v3#page=7) reports **26.43**
   for the same benchmark. The earlier citation matches the version it names.

The model can mark a claim **supported**, **partly supported**,
**contradicted** or **unverified**. A matching title alone cannot establish
the score. If the model cannot read the cited table, treat the figure as
unverified and check the versioned PDF yourself.

### Search by topic or author

Start with a question such as `/lit How does beam width affect translation quality?`
Floating chat and the side panel use WebBrain's web-only chat for this search.
It uses your terms without including the current tab or previous turns. Choose a
model that supports web tools. For PDF-only results, open the PDF and run
`/paper` to check the full text.

For OpenAlex searches, WebBrain keeps the first author, title, year and
DOI together. It labels records with a short abstract excerpt as
**abstract-only**. Records without a usable abstract are **metadata-only**.
In floating chat, expand **OpenAlex references** below the reply to find
links missing from the answer. WebBrain uses the DOI returned by OpenAlex
or links to the OpenAlex record when a usable DOI is unavailable.
A link to an open-access PDF does not mean the model has read it.

If OpenAlex is unavailable, `/lit` can search Crossref. These records are
**metadata-only**. In an author search, the matching byline author appears as
`matched_author` when they are not among the first two authors. Expand
**Crossref references** in floating chat to find DOI links that the answer
omitted.

| Command | What the prompt asks for |
|---------|--------------------------|
| `/lit <topic>` | Up to five works, their main contributions, where they agree or disagree, and open questions |
| `/lit --author <name>` | Up to five works by one author. Affiliation, coauthors or an ORCID can help distinguish namesakes. |
| `/lit --deep <topic>` | Up to three searches and eight works, with search terms, inclusion criteria, contrary findings and evidence gaps |
| `/lit --draft <topic>` | A review draft of up to 300 words based on up to five works, with inline citations and linked references |

These are targets for the model. Rate limits, paywalls, scanned pages and
missing records can leave gaps. Look for the access level for each source,
especially when only an abstract or metadata was available. Where shown,
**Public sources opened** lists up to 40 distinct shareable links from
successful reads. It leaves out local files and search URLs that include
private query parameters. Copy the list as Markdown or as BibTeX URL entries.
These entries do not infer missing authors or dates. For a full citation,
use `/paper --cite` on the paper itself. Check each claim before citing it.

Your [configured model provider](privacy-and-data-flow.md) can receive your
prompt, selections and document text. Even with a local model, searches can
send topics, author names, published titles or identifiers to public services
such as OpenAlex and Semantic Scholar. Keep private drafts and confidential
details out of search terms.

## Mark up a screenshot

On a screenshot result, choose **Mark up**. Select **Arrow**, **Highlight** or
**Cover**, then drag across the preview. You can also move the cursor with the
arrow keys, hold Shift for single-pixel steps, and press Enter at the start and
end. Undo the last mark with Ctrl+Z or Cmd+Z.

**Save PNG copy** downloads a flat image with your marks. Only the downloaded
copy changes. The original in chat and any attachment queued for your next
message still contain the original pixels. To share the covered copy, remove
the original attachment and select the saved PNG.

For large captures, the editor shows the original and output dimensions.
The copy is limited to 16 million pixels and 16,384 pixels per side.

## Full-page screenshots

`/screenshot --full-screen` and `/screenshot --full-page` produce one PNG. WebBrain scrolls independent vertical panels such as chat histories, combines their contents with the surrounding page, and restores the scroll positions. Leave the tab unchanged during capture. A warning appears if the content keeps growing or the capture reaches its limit. Very long conversations may be scaled down to fit one image.

### Firefox

Install the [local companion](../src/firefox-companion/README.md) and enable Firefox trusted automation in Settings → Bridge before using either full-page option. Firefox captures the loaded document, including content outside the viewport. WebBrain then scrolls the panels inside it. Very large documents can exceed the companion's size limit.

The capture stays local until you attach it to a message. If the privacy scan cannot verify sensitive-field positions, you can still save the PNG locally. Ordinary `/screenshot` needs no companion.

## Saved prompts

Type `/prompts` to create or manage reusable prompts. Add a search term, such
as `/prompts meeting`, to filter by name or text. **Insert** puts a copy in
the current conversation's empty composer. Edit the draft and send it when
you are ready. Inserting a prompt leaves the saved version unchanged.

WebBrain keeps up to 50 prompts in local extension storage. A name can contain
up to 80 characters and a prompt up to 8,000. Keep secrets out of saved text.
The library is unavailable in private windows. It accepts plain prompts and
rejects slash commands and trailing recording or screenshot instructions.

## `/watch`

`/watch` performs its first check immediately and then polls every 60 seconds by
default. `--secs` accepts 30–120 seconds.

Relative conditions such as "when a new commit appears" establish a baseline on
the first check; absolute conditions such as "when CI is green" can match
immediately.

A trailing `/beep` enables the watch-only alert tool; `--short` and `--long`
select its tone. Alerts play only after a verified successful action, and
`--keep` suppresses repeated alerts for the same stable event key. If a model
verifies the action but omits the optional alert tool, the watch records the
warning and completes or continues without sound.

Polls run in dedicated inactive tabs, so leaving the initiating page does not
navigate it back to the watched URL, and the helper tab is closed when the watch
ends. Transient poll failures are tolerated; three consecutive failures stop the
watch.

## `/foreground`

Regular local runs stay pinned to their original tab and operate without
activating that tab or focusing its window. Chrome captures through CDP with
focus emulation scoped to the run; Firefox captures the target tab directly
with `tabs.captureTab`. If Chrome repeatedly returns a blank background frame,
WebBrain discards it and continues from DOM and accessibility data.

Use `/foreground <prompt>` as a one-run compatibility escape hatch for a site
whose visual state does not render correctly in the background. It restores tab
activation and window focus for that run. The setting is not persistent, and
managed cloud runs retain their existing foreground behavior because their
browser is dedicated to the task.

## `/allow-api`

`/allow-api` lifts the UI-first restriction for the current conversation so the
agent may use POST/PUT/PATCH/DELETE via `fetch_url` or `research_url` when the UI
is failing. A badge appears while it is active, and it clears on `/reset`.

To keep the same policy active across conversations and browser restarts, turn
on **Always allow API mutations** under **Settings → Advanced**. The
setting is on by default and remains active until you turn it off. On a new
install the setting does not skip site permissions: a write request to a site
you have not granted still asks (Allow once / Always / Deny), while `/allow-api`
skips that prompt for its conversation. `/reset` still clears the conversation-only
`/allow-api` override, but does not change the persistent setting.

The default UI-first rule exists because API actions are invisible (you don't
see what's being sent), often require separate auth tokens you may not have
configured, and can have a much larger blast radius than a visible mis-click.
Only use `/allow-api` when you've decided you want that tradeoff for a specific
job. See [security model](security-model.md#allow-api-flag).

## Run-capture suffixes

These are intentionally omitted from `/help` and autocomplete.

Append `/record [--save-as <filename>]` to the end of a normal prompt to start
recording the current tab immediately before the run, then stop and save the
WebM when that run settles (Chrome only).

Append `/screenshot [--save-as <filename>]` to save viewport screenshots
immediately before and after the run (Chrome and Firefox). For example,
`Test the checkout /screenshot --save-as checkout.png` saves
`checkout-before.png` and `checkout-after.png`; without `--save-as`, WebBrain
uses timestamped filenames.

For the Chrome diagnostic suffix, WebBrain may reactivate the originating run
tab before saving the after screenshot. Firefox captures that tab directly
without activating it. If the recording or initial screenshot cannot be
started and saved, the run is not sent. Standalone `/record` and `/screenshot`
keep their existing behavior.

## Exports, snapshots, and workflows

Full schemas and privacy properties for every export live in
[export and workflow formats](export-and-workflow-formats.md). The short
version:

- **Settings snapshots** use `webbrain-config/1` and include all portable
  Settings values, including provider, vision, transcription, and CapSolver API
  keys, profile data, user memory, custom skills, and permission choices. **The
  JSON is plaintext and should be stored securely.** Device-bound Cloud Sync
  sessions/device IDs, conversations, traces, scheduled jobs, usage counters,
  and accumulated spend are not exported.
- **`/import` merges.** Only the settings that appear in the file change, and
  providers merge by ID, so a file that carries a single model or provider
  leaves everything else alone. `/import --replace` restores a full snapshot
  instead: settings missing from the file return to their defaults and
  providers it does not name are removed.
- **Saved workflows** use a separate `webbrain-workflow/1` schema; they are not
  raw trace replays. Historical `ref_id` values, action CSS selectors,
  coordinates, query strings, fragments, and typed field values are excluded.
  Typed values become runtime parameters, and each action is bound to the
  recorded origin and URL family. At run time WebBrain resolves a fresh
  accessibility-tree target and executes through the normal Act permission,
  submit-confirmation, and verification gates. Ambiguous targets fail closed. If
  an action may already have happened but its result is unknown, replay stops
  instead of retrying it. Runtime parameter values are not saved to the
  workflow, conversation, user memory, replay trace, or Agent fallback prompt;
  they are still delivered to the target page by the requested browser action.
  The original opt-in source trace remains separate and can contain raw tool
  arguments until the user deletes that trace.
- If replay starts outside the saved origin or URL family, deterministic replay
  hands control to the Agent with the sanitized start scope so normal
  navigation, permission, and verification rules can recover the workflow
  instead of ending it immediately.
- **Portable workflow files** contain the raw sanitized `webbrain-workflow/1`
  definition and are limited to 1 MiB. Export re-normalizes the definition
  before download. Import normalizes it again, assigns a fresh local ID and
  timestamps, and never overwrites an existing workflow, so the same file can
  safely move between Chrome, Firefox, and WebBrain Cloud.

`/export --traces --full` uses the same versioned JSON format as the Traces page, without Markdown preview truncation or the 500-turn Markdown limit. It exports recorded data only: earlier recording omissions remain marked, and the panel reports when they exist. Content and screenshots follow the recording privacy setting; the command does not enable lossless recording retroactively. Essential solver outcomes remain available even when the lossless content budget fills.
