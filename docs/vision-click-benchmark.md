# Vision click benchmark

The question is whether frame-scoped DOM marks improve pointer grounding, especially on small or adjacent targets. A uses the Chrome extension from `6dec25524d7ddecbb22839f32513db3074773001`, the base of #722. B loads the checkout with #722 and local instrumentation. Run from a clean checkout with the baseline Git object, Node, Playwright Chromium and a local OpenAI-compatible vision model with tool calls.

```sh
VISION_MODEL=my-local-vlm VISION_URL=http://127.0.0.1:1234/v1 TRIALS=6 \
  node test/quality/vision-click-bench.mjs > clicks.jsonl
```

Set `DECISION_URL=http://127.0.0.1:8009` and `DECISION_MODEL=kev-latest` for a second stratum with Lightning requested. The server must implement the vision decision protocol at `/v1/systemone`. Check `decisionUsed` before attributing gains to Lightning. A configured router can still escalate to the LLM. The existing decision path can already use annotated images. It is separate from any proposed LLM recovery.

Each trial uses an empty Chromium profile and the same synthetic workspace, window size, initial scroll, zoom and DPR in both arms. Order alternates by repeat. The loopback proxy fixes LLM temperature at zero and seed at 42. Keep model weights, quantization and server settings fixed, record the checkout and browser versions, and use even trial counts to balance warm-cache effects. Some servers ignore seeds. Keep the JSONL rows to inspect paired differences by task and Lightning setting. Latency includes extension overhead. A lacks the additional trace writes and candidate timing. The runner emits aggregate counts and categories, never screenshots or response bodies.

## Measuring local observation time

Run `node test/quality/vision-observation-bench.mjs 3fa56a961 20` from
the repository root with the baseline Git object and Playwright Chromium
and Firefox installed. The two arms alternate order after warm-up. Both
must bind 24 controls and return 24 candidates on a synthetic PR form above
a 114-file diff. The report gives the median and p95 for model-state
capture, the Vision candidate probe, and their combined duration. This
measures browser observation only. It makes no model calls and runs no
actions on GitHub.

On a local Windows run against `3fa56a961` with 20 pairs per engine,
the two arms retained all 24 targets and candidates in every observation.
Other test processes shared the machine, so use paired results from the
same run when comparing changes.

| Synthetic form | Baseline median | Updated median | Baseline p95 | Updated p95 |
| --- | ---: | ---: | ---: | ---: |
| Chromium | 507.7 ms | 213.5 ms | 573.4 ms | 238.7 ms |
| Firefox | 346 ms | 124.5 ms | 397 ms | 142 ms |

## Scoring

- The oracle scores trusted pointer clicks against an ordered list of fixture control IDs. Wrong targets and background hits are verified misses for these tasks. An invalid or stale mark refused before dispatch is a rejection and does not count as a pointer hit.
- First-click accuracy uses tasks with a dispatched pointer click as its denominator. No click is reported separately. Target first-hit rate also covers later actions such as choosing Add to collection beside Generate DOI. Only attempted targets enter that denominator.
- Completion requires the full click sequence, opened panels and the expected settled selection. A retry is another click while the same target is outstanding. A final miss without another attempt incurs no retry. The oracle does not rely on the agent's completion claim or screenshot change.
- The runner reads trace steps, elapsed time and reported input plus output tokens, including recorded decision usage. Missing totals are null. Partial provider usage can undercount. Inspect status and rejected marks alongside results.
- The fixture suite covers a dense icon strip, an unlabeled icon, duplicate row menus, a dropdown, a synthetic collection menu, a scrolled Retina page at 125% zoom, and controls reordered after capture. The installed-extension runner is Chromium-only. Shared runtime and privacy tests exercise both builds.

## Reading local traces

`vision_candidates` measures the probe and candidate selection. `vision_marks` counts marks attached before any provider-side request reduction. `vision_hit` describes preflight, which may still be vetoed. Tool events carry `click` with source, validation, role, interactivity, dispatch, observed effects and a consecutive-attempt proxy. Matching refs or points within five units can conflate adjacent actions or miss moved targets. Unknown role and missing interactivity stay unknown. A menu-background hit can be intentional, so it is only suspected. `afterClicks` on the next settled frame covers the batch. An unchanged frame cannot establish failure, and a changed frame cannot establish success.

## Evidence and recovery decision

No paired model/browser results were collected in the development sandbox. Loopback listen was denied and Playwright browser processes aborted. The unit tests exercise controlled inputs and scoring only. Historical traces motivated the collection fixture but do not establish an A/B effect.

Keep clean frames and DOM marks. Reconsider temporary annotations only if repeated verified grounding misses remain in B across paired trials. Separate missing labels and ambiguous adjacent controls from guard refusals, stale screens, unsupported actions and planning mistakes. Compare the added tokens, latency and risk of occlusion against recovered tasks before shipping. No C arm was implemented.
