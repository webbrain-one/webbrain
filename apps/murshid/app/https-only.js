'use strict';

// HTTPS-Only mode policy.
// Upgrades top-level http:// navigations to https:// (excluding local, private,
// and user-allowed hosts) and tracks failed upgrades so Tab can show an
// interstitial warning with an explicit "Continue to HTTP site" option.

const UPGRADE_TTL_MS = 15_000;

function isLocalOrPrivateHost(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (host === 'localhost' || host === '::1' || host === '0.0.0.0') return true;
  if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return true;
  if (/^[a-z0-9-]+$/.test(host)) return true; // single-label intranet host
  if (/\.(local|localhost|test|internal|lan|home|corp|intranet)$/i.test(host)) return true;
  return false;
}

class HttpsOnlyPolicy {
  /**
   * @param {{settings?: {get?: (k: string) => any, on?: (ev: string, fn: Function) => void}, now?: () => number}} [options]
   */
  constructor({ settings = null, now = () => Date.now() } = {}) {
    this.settings = settings;
    this.now = now;
    this.allowedHosts = new Set(); // lowercase hostnames allowed over plain HTTP for this session
    this.upgrading = new Map(); // webContentsId -> { httpUrl, httpsUrl, host, at, downgraded?: boolean }
  }

  get enabled() {
    return Boolean(this.settings?.get?.('httpsOnly'));
  }

  allowHost(urlOrHost) {
    let host = String(urlOrHost || '').trim().toLowerCase();
    try {
      if (host.includes('://')) host = new URL(host).hostname.toLowerCase();
    } catch {}
    if (host) this.allowedHosts.add(host);
    return host;
  }

  isHostAllowed(host) {
    return this.allowedHosts.has(String(host || '').toLowerCase());
  }

  /**
   * For session.webRequest.onBeforeRequest: returns { redirectURL } or { cancel: true } or null.
   * @param {object} details
   */
  onBeforeRequest(details) {
    if (!this.enabled) return null;
    if (details.resourceType !== 'mainFrame') return null;
    if (typeof details.url !== 'string' || !/^http:\/\//i.test(details.url)) return null;

    let parsed;
    try { parsed = new URL(details.url); } catch { return null; }
    const host = parsed.hostname.toLowerCase();
    if (isLocalOrPrivateHost(host) || this.allowedHosts.has(host)) return null;

    const wcId = details.webContentsId;
    const prev = typeof wcId === 'number' ? this.upgrading.get(wcId) : null;
    // Detect immediate downgrade redirect loop (https:// -> http://) within TTL.
    if (prev && prev.host === host && (this.now() - prev.at) < UPGRADE_TTL_MS && prev.httpsUrl !== details.url) {
      prev.downgraded = true;
      return { cancel: true };
    }

    parsed.protocol = 'https:';
    const httpsUrl = parsed.href;
    if (typeof wcId === 'number') {
      this.upgrading.set(wcId, { httpUrl: details.url, httpsUrl, host, at: this.now(), downgraded: false });
    }
    return { redirectURL: httpsUrl };
  }

  /**
   * Called when a main-frame load fails or certificate check fails.
   * Returns `{ httpUrl, httpsUrl, downgraded }` if this load was an HTTPS-Only upgrade.
   */
  consumeUpgradeFailure(wcId, failedUrl = '') {
    const entry = this.upgrading.get(wcId);
    if (!entry) return null;
    if ((this.now() - entry.at) > UPGRADE_TTL_MS * 2) {
      this.upgrading.delete(wcId);
      return null;
    }
    if (failedUrl && !failedUrl.startsWith(`https://${entry.host}`) && !failedUrl.startsWith(`http://${entry.host}`) && !entry.downgraded) {
      return null;
    }
    this.upgrading.delete(wcId);
    return entry;
  }

  clearUpgrade(wcId, committedUrl = '') {
    const entry = this.upgrading.get(wcId);
    if (!entry) return;
    if (!committedUrl || committedUrl.startsWith('https://') || committedUrl.startsWith('murshid://')) {
      this.upgrading.delete(wcId);
    }
  }
}

module.exports = { HttpsOnlyPolicy, isLocalOrPrivateHost, UPGRADE_TTL_MS };
