# Side-Panel-Free Overlay UI Prototype

Interactive aesthetic exploration for replacing/complementing WebBrain's side panel in Chrome (MV3) and Firefox (MV2) with an in-page flow:

1. **Bottom Floating Command Bar** (`1 · Bottom Bar`): Lightweight frosted-glass prompt bar anchored at the bottom center of the active tab when triggered (`Alt+Shift+W` or toolbar click), with Ask/Act toggle, starter chips, and a Side Panel fallback button.
2. **Retracted Ambient Thinking Mode** (`2 · Thinking`): Submitting collapses the command bar out of the way, activates a soft `#6c63ff` viewport edge aura, and keeps only a compact status capsule with WebBrain's neural mark (`WBLoaders.synapse`, `brain` variant) and a `Stop · Esc` pill.
3. **Page-Top Overlay Card** (`3 · Overlay`): Once complete, the result opens in a centered translucent overlay over the softly dimmed webpage, with structured summary/tables, clickable page-source citations, inline follow-ups, and `Pin to Side Panel` fallback.

## Preview

Open `assets/overlay-ui-candidates/index.html` in any browser to test:
- Interactive transitions (`Enter` or starter chips, or `▶ Play Flow`)
- `Dark Glass` vs `Warm Cream` WebBrain themes
- `Light Site` vs `Dark Site` host page backgrounds
- Keyboard shortcuts (`Alt+Shift+W`, `Esc`)

## Previews

- `preview-1-bar.png` — Bottom floating command bar over light host site (`Dark Glass`)
- `preview-2-thinking.png` — Retracted ambient thinking capsule + edge aura
- `preview-3-overlay-dark.png` — Centered page-top overlay result (`Dark Glass`)
- `preview-4-overlay-cream.png` — Centered page-top overlay result (`Warm Cream` over dark host site)
