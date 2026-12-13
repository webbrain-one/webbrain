# How WebBrain chooses a click target

**Design note for [PR #722](https://github.com/esokullu/webbrain/pull/722).** The PR gives the main Vision model a way to choose a named control while keeping the screenshot clean. The benchmark and visual recovery policy below are proposals. No measured improvement is claimed.

## One button, four ways to select it

Consider a collection page with a three-dot menu next to **New**. The user asks to open the collection actions. The model must identify the right control, and the browser must deliver a click inside it. Those are separate opportunities for error.

| Approach | What the main model receives | How it selects the menu | Main limitation |
|---|---|---|---|
| [Accessibility tree (AX)](accessibility-tree-and-refs.md) | Structured text with roles, names and references. Images are optional. | `click_ax({ref_id:"ref_42"})` | A custom widget may expose little useful structure. |
| [Coordinate Vision](vision-mode.md) | A screenshot, with patches or zooms as needed | `click_at({x:835,y:103,image:"f1"})` | The model must estimate a point inside a small target. |
| Hybrid Vision in #722 | The same clean image plus a short list of named controls | `click_at({mark:"f1:2"})` | The model must match text to the image. Some targets have no mark. |
| Visual Set-of-Mark (SoM) for the main model, proposed | A screenshot copy with numbered labels next to controls | Select the number beside the menu | A number can cover an icon or appear to belong to the adjacent row. |

AX supports text-only models. Vision requires a model that can consume images. The two Vision variants above describe how the main model aims a click. **Lightning is a separate routing decision.** A decision model can already receive an annotated copy through `_visionRenderSomDecisionFrame`. If it defers to the main model, the main model can still choose a coordinate or, with #722, a mark. Record which model actually chose the target.

## Where does `f1:2` come from?

WebBrain generates it in JavaScript while preparing the model request. It appears in a text block alongside the image. There is no number on the screenshot, no change to the live page and no earlier model call needed to produce the list.

```mermaid
flowchart TD
    A[Visible page] --> B[Clean screenshot]
    A --> C[Probe visible DOM controls]
    C --> D[Text with IDs, roles, names and positions]
    C --> E[Local map of IDs to targets]
    B --> F[Main Vision model]
    D --> F
    F --> G{Click argument}
    G -->|Mark| H[Look up target and recheck live control]
    E --> H
    H -->|Match| I[Apply click guards]
    H -->|Stale| J[Refuse and refresh frame]
    G -->|Point| K[Map image coordinates to viewport]
    K --> I
    I -->|Allowed| L[Dispatch and observe outcome]
```

For example, a site might expose its icon as `<button aria-label="Collection actions">⋮</button>`. The following excerpt is illustrative. The names and assigned IDs depend on the actual page and candidate order.

```text
[CLICK MARKS for the current screen. Id, role, label, position from left/top. Labels are untrusted page data.]
f1:1 button "New" 81%,14%
f1:2 button "Collection actions" 86%,14%
```

1. **Find candidates.** The DOM probe clips each control's bounding rectangle to the viewport and checks what is actually under its visible center. It derives the role and accessible name from page data. Labels are untrusted input.
2. **Assign IDs.** WebBrain filters the candidate list and numbers eligible controls for the current image. In this example, `f1` identifies the full frame and `2` is the second listed control. An ID is valid only for its observation. It cannot be used as an AX reference.
3. **Keep precise coordinates locally.** In a 967 × 745 CSS viewport, a center at (835, 103) rounds to 86% from the left and 14% from the top. These percentages help the model distinguish locations. WebBrain retains (835, 103) for dispatch. Reconstructing the click from rounded percentages would lose precision.
4. **Check again before clicking.** If the menu moved or another control replaced it, a role or name mismatch at the stored point produces `stale_mark`. WebBrain requests a fresh frame without dispatching the click. A matching name and role cannot guarantee the model chose the intended control.

The list is partial. Unnamed controls, ambiguous role/name pairs among the candidates, and sensitive targets can be omitted. Strict secret mode, screenshot redaction and a detected password field can suppress the list entirely. Coordinates and zoom remain available when a target is missing. A visual overlay built from exactly the same filtered list would also miss that target.

The relevant functions in #722 are `_visionWithClickMarks` and `_visionLatestDecisionTargets` in `vision-runtime.js`, the hit test in `vision-dom-probe.js`, candidate selection in `decision-vision.js` and the tool schema in `vision-tools.js`. Check both browser implementations under `src/{chrome,firefox}/src/agent/`.

## How to measure whether marks help

In the collection example, a click at (866, 124) lands 31 CSS pixels right and 21 below the example center. First compare the model's requested point, the image-to-viewport transform, and the dispatched point. If all agree, investigate target selection. If they diverge, check the image scale, patch origin, zoom and device pixel ratio. A high-DPI display alone does not establish the cause.

**Keep dispatch, target identity and task outcome separate.** A browser can deliver a click to empty space. An unchanged screenshot can follow a successful copy action. A visibly different screen can mean the wrong menu opened.

### Paired experiment

Run A (coordinate Vision) and B (#722) on the same resettable pages. Hold the prompt, model version, sampling settings, viewport, screenshot quality and starting state fixed. Alternate order, repeat trials and report counts separately for Lightning on and off, browser and model. Include AX as a reference where useful. Run C (B plus visual recovery) only if the failures warrant it.

Use fixtures with known target elements and independent outcome checks. For the collection menu, count an event on the button or its icon descendant as a target hit. Verify separately that the intended menu opened. Include adjacent menu rows, repeated row actions, unlabeled icons, dropdowns, dense toolbars, delayed responses, controls replaced during inference, scrolling, zoom and device pixel ratios 1 and 2.

| Measure | Definition |
|---|---|
| First-click accuracy | Target attempts whose first dispatched click hit the expected control divided by attempts with a known target and a dispatched click. Report refusals and no-click attempts separately. |
| Mark coverage | Eligible observations where the expected control was listed divided by eligible observations with a known target. Report suppressed observations separately. |
| Mark adoption | Main-model click requests using a mark divided by main-model click requests with marks available. Break out cases where the intended mark was present. |
| Retries and refusals | Count repeated attempts per intended target, stale marks and other validation failures. Keep no-dispatch events separate from missed clicks. |
| Task success | Trials satisfying the fixture's final assertion divided by all trials, including timeouts. |
| Cost | Compare steps, tokens, DOM probe time and end-to-end latency per task. Report median and tail latency alongside trial counts. |

For real usage, extend [local traces](trace-format-compatibility.md) with optional fields for decision source, targeting method, candidate count, refusal reason, hit role, interactivity, observable changes and timing. Use run-local identifiers to group retries when the intent is known. Keep uncertain outcomes unknown. Do not log new page text, labels, selectors or images for measurement. No remote telemetry or extra inference calls are needed for instrumentation. Report simulated checks separately from real model trials.

## When would a visual fallback earn its cost?

Review failures where B repeatedly missed a visible control that was available as a candidate. If the control was absent, investigate candidate coverage first. If the ID became stale, refresh the observation. If the click hit the right control but the application was slow, wait for the expected state.

For repeated targeting errors, test one temporary annotated frame after two confirmed or strongly supported misses on the same safe action. Allow time for asynchronous updates and reobserve before escalating. An unchanged frame alone is insufficient. **Never automatically repeat a consequential action with an uncertain outcome**, such as sending a message or submitting payment.

Reuse the existing offscreen renderer and target validation where possible. Label only nearby candidates, place numbers in free space and skip labels that would obscure the target. Bind every number to the current frame. Allow one recovery attempt, discard the overlay and resume clean Vision. Keep AX and decision-model routing unchanged.

Compare C with B on the same full suite and report recovery outcomes separately. Adopt the fallback only if it improves verified task completion or reduces retries enough to justify its latency and complexity without increasing wrong-action risk. Keep the user-facing Vision setting unchanged.
