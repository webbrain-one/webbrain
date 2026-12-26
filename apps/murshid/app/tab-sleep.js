'use strict';

// Pure tab-sleeping policy and timer manager.
// Background tabs idle for 30 minutes freeze (aggressive background throttling);
// background tabs idle for 4 hours can be discarded (renderer unloaded, metadata
// kept) and reloaded on selection. Active, audible, capturing, agent-controlled,
// loading, dirty, or pinned/favorite tabs stay awake.

const FREEZE_AFTER_MS = 30 * 60 * 1000;
const DISCARD_AFTER_MS = 4 * 60 * 60 * 1000;
const DEFAULT_SWEEP_MS = 60 * 1000;

/**
 * Decide whether a tab should stay awake, freeze, or discard at `now`.
 * @param {{
 *   id: number,
 *   lastActiveAt?: number,
 *   audible?: boolean,
 *   recording?: boolean,
 *   agentAttached?: boolean,
 *   loading?: boolean,
 *   hasDirtyInput?: boolean,
 *   pinned?: boolean,
 *   favorite?: boolean,
 *   isNewTab?: boolean,
 *   discarded?: boolean,
 *   sleeping?: boolean,
 *   url?: string,
 * }} tab
 * @param {{now?: number, activeTabId?: number|null, freezeAfterMs?: number, discardAfterMs?: number}} [options]
 * @returns {'awake'|'freeze'|'discard'}
 */
function classifyTabSleep(tab, {
  now = Date.now(),
  activeTabId = null,
  freezeAfterMs = FREEZE_AFTER_MS,
  discardAfterMs = DISCARD_AFTER_MS,
} = {}) {
  if (!tab || tab.id === activeTabId) return 'awake';
  if (tab.audible || tab.recording || tab.agentAttached || tab.loading || tab.hasDirtyInput) return 'awake';
  if (tab.isNewTab) return 'awake';
  if (!tab.url || /^(murshid|chrome-extension):/i.test(tab.url)) return 'awake';
  if (tab.discarded) return 'discard';

  const lastActive = Number(tab.lastActiveAt) || 0;
  if (!lastActive) return 'awake';
  const idle = Math.max(0, now - lastActive);

  if (idle >= discardAfterMs && !tab.pinned && !tab.favorite) return 'discard';
  if (idle >= freezeAfterMs) return 'freeze';
  return 'awake';
}

class TabSleepManager {
  /**
   * @param {{
   *   enabled?: () => boolean,
   *   now?: () => number,
   *   getWindows?: () => Array<object>,
   *   onFreeze?: (tab: object, win: object) => void,
   *   onDiscard?: (tab: object, win: object) => void,
   *   freezeAfterMs?: number,
   *   discardAfterMs?: number,
   *   sweepMs?: number,
   * }} [options]
   */
  constructor({
    enabled = () => true,
    now = () => Date.now(),
    getWindows = () => [],
    onFreeze = () => {},
    onDiscard = () => {},
    freezeAfterMs = FREEZE_AFTER_MS,
    discardAfterMs = DISCARD_AFTER_MS,
    sweepMs = DEFAULT_SWEEP_MS,
  } = {}) {
    this.enabled = enabled;
    this.now = now;
    this.getWindows = getWindows;
    this.onFreeze = onFreeze;
    this.onDiscard = onDiscard;
    this.freezeAfterMs = freezeAfterMs;
    this.discardAfterMs = discardAfterMs;
    this.sweepMs = sweepMs;
    this.timer = null;
  }

  start() {
    this.stop();
    this.timer = setInterval(() => this.sweep(), this.sweepMs);
    this.timer.unref?.();
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }

  sweep() {
    if (!this.enabled()) return { frozen: 0, discarded: 0 };
    const now = this.now();
    let frozen = 0;
    let discarded = 0;
    for (const win of this.getWindows()) {
      if (!win || win.appMode) continue;
      const activeId = win.activeTab?.id ?? null;
      for (const tab of [...(win.tabs || [])]) {
        const snapshot = typeof tab.sleepSnapshot === 'function' ? tab.sleepSnapshot() : tab;
        const action = classifyTabSleep(snapshot, {
          now,
          activeTabId: activeId,
          freezeAfterMs: this.freezeAfterMs,
          discardAfterMs: this.discardAfterMs,
        });
        if (action === 'discard' && !tab.discarded) {
          this.onDiscard(tab, win);
          discarded += 1;
        } else if (action === 'freeze' && !tab.sleeping && !tab.discarded) {
          this.onFreeze(tab, win);
          frozen += 1;
        }
      }
    }
    return { frozen, discarded };
  }
}

module.exports = {
  FREEZE_AFTER_MS,
  DISCARD_AFTER_MS,
  DEFAULT_SWEEP_MS,
  classifyTabSleep,
  TabSleepManager,
};
