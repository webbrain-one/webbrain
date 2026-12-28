'use strict';

const { getDomain } = require('tldts');

const LEVELS = ['standard', 'enhanced', 'strict'];
const RTC = {
  standard: 'default',
  enhanced: 'default_public_interface_only',
  strict: 'disable_non_proxied_udp',
};
const STORAGE = new Set(['storage-access', 'top-level-storage-access']);
const RESTRICTED = new Set(['geolocation', 'notifications', 'window-management', 'speaker-selection',
  'idle-detection', 'hid', 'serial', 'usb', 'midi', 'midiSysex']);
const EXTRA_HINT = /^sec-ch-ua-(?!mobile$|platform$)/i;

function levelOf(value) {
  return LEVELS.includes(value) ? value : 'standard';
}

function webURL(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return null;
  try { return new URL(value); } catch { return null; }
}

// Accept a whole HTTP(S) origin only. Check the input before URL normalizes
// credentials, dot segments, escaped separators, empty query strings etc.
function exceptionOrigin(value) {
  if (typeof value !== 'string' || value.length > 512) return null;
  const text = value.trim();
  if (!/^https?:\/\/[^/?#@\\*\s%\x00-\x1f\x7f]+\/?$/i.test(text)) return null;
  const url = webURL(text);
  return url?.hostname && !url.hostname.includes('*') ? url.origin : null;
}

function origins(value) {
  return Array.isArray(value) ? [...new Set(value.map(exceptionOrigin).filter(Boolean))] : [];
}

function site(url) {
  // Include private suffixes (e.g. github.io) and keep IP literals intact.
  return url.protocol + '//' + (getDomain(url.hostname, { allowPrivateDomains: true }) || url.hostname);
}

function topURL(details) {
  if (details.resourceType === 'mainFrame') return webURL(details.url);
  if (/^(chrome-extension|murshid|devtools):/i.test(details.initiatorOrigin || '')) return null;
  try {
    return webURL(details.frame?.top?.url || details.webContents?.getURL());
  } catch { return null; } // Detached frame. Don't guess a top site for a worker.
}

class ProfilePrivacy {
  constructor(settings, session) {
    this.settings = settings;
    this.session = session;
    this.level = levelOf(settings.get('privacyLevel'));
    this.saved = new Set(origins(settings.get('privacyExceptions')));
    this.temporary = new WeakMap();
    this.contents = new Map();
    this.rtcAvailable = true;
    settings.on('changed', (key, value) => {
      if (key === 'privacyExceptions') this.saved = new Set(origins(value));
      if (key === 'privacyLevel') {
        this.level = levelOf(value);
        for (const wc of this.contents.keys()) this.applyRTC(wc);
      }
    });
  }

  attach(wc) {
    if (this.contents.has(wc)) return;
    if (typeof wc.getWebRTCIPHandlingPolicy !== 'function' || typeof wc.setWebRTCIPHandlingPolicy !== 'function') {
      this.rtcAvailable = false;
      return;
    }
    try { this.contents.set(wc, wc.getWebRTCIPHandlingPolicy()); }
    catch { this.rtcAvailable = false; return; }
    wc.once('destroyed', () => this.contents.delete(wc));
    if (this.level !== 'standard') this.applyRTC(wc);
  }

  forgetSession(ses) {
    this.temporary.delete(ses);
  }

  // Set before navigation, never relax an entire WebContents because its
  // previous page had an exception. Existing peer connections may need reload.
  applyRTC(wc) {
    if (wc.isDestroyed()) return;
    try {
      const policy = this.level === 'standard' ? this.contents.get(wc) : RTC[this.level];
      if (wc.getWebRTCIPHandlingPolicy() !== policy) wc.setWebRTCIPHandlingPolicy(policy);
      if (wc.getWebRTCIPHandlingPolicy() === policy) return;
    } catch {}
    this.rtcAvailable = false;
  }

  canSave(ses) {
    return ses === this.session && ses.isPersistent();
  }

  scope(ses, origin) {
    if (this.canSave(ses) && this.saved.has(origin)) return 'saved';
    if (this.temporary.get(ses)?.has(origin)) return 'temporary';
    return null;
  }

  effective(ses, origin) {
    return this.scope(ses, origin) ? 'standard' : this.level;
  }

  indicator(ses, url) {
    const top = webURL(url);
    if (!top) return null;
    return this.scope(ses, top.origin) || this.level;
  }

  snapshot(ses) {
    return {
      level: this.level, rtcAvailable: this.rtcAvailable, editable: ses === this.session,
      canSave: this.canSave(ses), saved: this.canSave(ses) ? [...this.saved] : [],
      temporary: [...(this.temporary.get(ses) || [])],
    };
  }

  change(ses, action, value) {
    if (action === 'level') {
      if (ses !== this.session || !LEVELS.includes(value)) return null;
      this.settings.set('privacyLevel', value);
      this.settings.flush();
    } else {
      const origin = exceptionOrigin(value);
      if (!origin || !['temporary', 'saved', 'remove'].includes(action)) return null;
      if (action === 'saved' && !this.canSave(ses)) return null;
      const temp = this.temporary.get(ses) || new Set();
      if (action === 'temporary') temp.add(origin);
      else temp.delete(origin);
      this.temporary.set(ses, temp);
      if (this.canSave(ses) && this.saved.has(origin) !== (action === 'saved')) {
        const next = new Set(this.saved);
        if (action === 'saved') next.add(origin);
        else next.delete(origin);
        this.settings.set('privacyExceptions', [...next]);
        this.settings.flush();
      }
    }
    return this.snapshot(ses);
  }

  extraBlocking(ses, details) {
    if (this.level === 'standard' || details.resourceType === 'mainFrame') return false;
    const top = topURL(details);
    return !!top && !this.scope(ses, top.origin);
  }

  // Only apply cookie rules to HTTP(S) subrequests with an attributable
  // top-level document. A navigation to an identity provider stays first party.
  network(ses, details) {
    if (this.level === 'standard') return null;
    const target = webURL(details.url);
    const top = topURL(details);
    if (!top || !target) return null;
    const level = this.effective(ses, top.origin);
    const thirdParty = level !== 'standard' && top.origin !== target.origin && site(top) !== site(target);
    return { level, target, thirdParty };
  }

  requestHeaders(ses, details, headers) {
    const policy = this.network(ses, details);
    if (!policy) return;
    const { level, thirdParty, target } = policy;
    for (const name of Object.keys(headers)) {
      if (thirdParty && /^cookie$/i.test(name)) delete headers[name];
      if ((thirdParty || level === 'strict') && EXTRA_HINT.test(name)) delete headers[name];
      if (!/^referer$/i.test(name)) continue;
      const from = webURL(headers[name]);
      if (!from || from.origin === target.origin) continue;
      const sourceLevel = details.resourceType === 'mainFrame' ? this.effective(ses, from.origin) : level;
      if (sourceLevel === 'strict') delete headers[name];
      if (sourceLevel === 'enhanced') headers[name] = from.origin + '/';
    }
  }

  responseHeaders(ses, details, filtered) {
    const headers = filtered || details.responseHeaders;
    if (this.level === 'standard' || !headers) return filtered;
    const keys = Object.keys(headers).filter(name => /^set-cookie$/i.test(name));
    if (!keys.length || !this.network(ses, details)?.thirdParty) return filtered;
    const next = { ...headers };
    for (const key of keys) delete next[key];
    return next;
  }

  denies(ses, wc, permission, origin) {
    if (this.level === 'standard' || (!STORAGE.has(permission) && !RESTRICTED.has(permission))) return false;
    let top;
    try { top = webURL(wc?.getURL()); } catch {}
    // With no owning document we cannot apply a top-site exception.
    const level = top ? this.effective(ses, top.origin) : this.level;
    if (!top && !webURL(origin)) return false;
    return level === 'strict' || (level === 'enhanced' && STORAGE.has(permission));
  }
}

module.exports = { ProfilePrivacy, levelOf, exceptionOrigin, origins };
