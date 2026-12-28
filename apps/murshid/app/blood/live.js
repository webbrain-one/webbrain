'use strict';

const { lookup } = require('node:dns/promises');
const { publicUrl, publicAddress } = require('./index');
const { BloodPipe } = require('./pipe');
const { LiveStorage } = require('./live-storage');
const { startSiteStorage, storageDocument } = require('./site-storage');
const { resolveInput, looksLikeHost } = require('../url');
const HISTORY_LIMIT = 100;

// Queries and fragments are allowed for intentional, interactive navigation.
// Research and automatic loads from Chromium keep their stricter URL rules.
function destination(value) {
  if (typeof value !== 'string' || value.length > 8192 || !/^https:\/\//i.test(value)
      || /[\\\x00-\x20]/.test(value)) return null;
  try {
    const url = new URL(value);
    if (!url.username && !url.password && publicUrl(url.origin)) return url;
  } catch {}
  return null;
}

function address(text, search) {
  if (typeof text !== 'string' || !text.trim() || text.length > 8192) return null;
  text = text.trim();
  // Don't send disallowed URLs to a search provider as search terms.
  if (/^[a-z][\w+.-]*:/i.test(text) && !looksLikeHost(text)) return destination(text);
  return destination(resolveInput(text, search));
}

async function allowedDocument(raw, resolve = lookup) {
  const url = destination(raw);
  if (!url) return false;
  try {
    const answers = await resolve(url.hostname, { all: true });
    return answers.length > 0 && answers.every(a => publicAddress(a.address));
  } catch { return false; }
}

function bounds(width, height) {
  const clamp = (n, max) => Number.isFinite(n) ? Math.max(1, Math.min(Math.round(n), max)) : 1;
  const w = clamp(width, 16384), h = clamp(height, 16384);
  const scale = Math.min(1, 2048 / w, 1440 / h);
  return { width: clamp(w * scale, 2048), height: clamp(h * scale, 1440) };
}

function frameBytes(data) {
  if (typeof data !== 'string' || data.length > 18 * 1024 * 1024 || !data.startsWith('iVBORw0KGgo')) return null;
  const png = Buffer.from(data, 'base64');
  if (png.length < 33 || png.toString('ascii', 12, 16) !== 'IHDR') return null;
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  return width && width <= 2048 && height && height <= 1440 ? png : null;
}

// Whitelist the input surface. Neither the renderer nor the page can send
// protocol commands or choose an evaluation expression.
function inputCommand(event, viewport) {
  if (!event) return null;
  const modifiers = event.modifiers & 15;
  if (event.type === 'insert') {
    return typeof event.text === 'string' && event.text.length <= 65536
      ? ['Input.insertText', { text: event.text }] : null;
  }
  if (event.type === 'keyDown' || event.type === 'keyUp') {
    if (typeof event.key !== 'string' || event.key.length > 50 || typeof event.code !== 'string'
        || event.code.length > 50) return null;
    return ['Input.dispatchKeyEvent', {
      type: event.type, key: event.key, code: event.code, modifiers,
      windowsVirtualKeyCode: event.keyCode & 65535, autoRepeat: !!event.repeat,
      text: event.type === 'keyDown' && !(modifiers & 6) && [...event.key].length === 1 ? event.key : '',
    }];
  }
  if (!['mousePressed', 'mouseReleased', 'mouseMoved', 'mouseWheel'].includes(event.type)
      || ![event.x, event.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)) return null;
  const params = {
    type: event.type, modifiers, x: Math.floor(event.x * (viewport.width - 1)), y: Math.floor(event.y * (viewport.height - 1)),
    buttons: event.buttons & 1,
  };
  if (event.type === 'mouseWheel') {
    if (![event.deltaX, event.deltaY].every(Number.isFinite)) return null;
    params.deltaX = Math.min(5000, Math.max(-5000, event.deltaX));
    params.deltaY = Math.min(5000, Math.max(-5000, event.deltaY));
  } else if (event.type !== 'mouseMoved') {
    params.button = 'left';
    params.clickCount = event.detail === 2 ? 2 : 1;
  }
  return ['Input.dispatchMouseEvent', params];
}

class LivePage {
  constructor(engine, notify, { profile, resolve = lookup, openGuest, previous = [] } = {}) {
    this.profile = profile;
    this.openGuest = openGuest;
    if (previous.length) {
      this.visits = previous.map(url => ({ url }));
      this.position = this.visits.length - 1;
    }
    this.resolve = resolve;
    this.pipe = new BloodPipe(engine);
    this.notify = notify;
    this.popups = new Set();
    this.state = { shared: !!profile, url: '', title: '', loading: false, back: false, forward: false };
    this.viewport = bounds(1024, 720);
    this.pipe.on('event', (method, params, session) => {
      this.event(method, params, session).catch(() => this.close());
    });
    this.pipe.on('close', () => {
      this.storage?.close();
      this.profile?.close();
      notify('closed');
    });
  }

  update(change) {
    Object.assign(this.state, change);
    this.notify('state', this.state);
  }

  call(method, data) { return this.pipe.send(method, data, this.session); }

  async start(size, source) {
    this.target = (await this.pipe.send('Target.createTarget', { url: 'about:blank' })).targetId;
    this.frame = this.target;
    this.session = (await this.pipe.send('Target.attachToTarget', { targetId: this.target, flatten: true })).sessionId;
    if (this.profile) {
      // Write from a blank sibling so Blood delivers native storage events
      // to the document, just as it does for changes from another tab.
      this.storageTarget = (await this.pipe.send('Target.createTarget', { url: 'about:blank' })).targetId;
      this.storageSession = (await this.pipe.send('Target.attachToTarget', {
        targetId: this.storageTarget, flatten: true,
      })).sessionId;
    }
    await this.pipe.send('Target.setDiscoverTargets', { discover: true });
    await this.call('Page.enable');
    const patterns = [{ urlPattern: '*', resourceType: 'Document' }];
    if (this.profile) {
      patterns.push({ urlPattern: this.profile.origin + '/*' });
      await this.call('DOMStorage.enable');
      this.storage = new LiveStorage(this.profile.origin,
        (method, data) => this.pipe.send(method, data, this.storageSession), () => this.close());
      await this.storage.start(this.profile.session);
      await startSiteStorage(this, source);
    }
    await this.call('Fetch.enable', { patterns });
    await this.resize(size);
    await this.call('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  }

  async resize(size) {
    this.viewport = bounds(size?.width, size?.height);
    await this.call('Emulation.setDeviceMetricsOverride', { ...this.viewport, mobile: false, deviceScaleFactor: 1 });
  }

  async event(method, params, session) {
    if (method === 'Target.targetDestroyed') {
      if (params.targetId === this.target || params.targetId === this.storageTarget) this.close();
      this.popups.delete(params.targetId);
      return;
    }
    if (method === 'Target.targetInfoChanged' || method === 'Target.targetCreated') {
      const t = params.targetInfo;
      if (t.targetId === this.storageTarget) {
        if (t.url && t.url !== 'about:blank' && t.url !== this.storageURL) this.close();
      } else if (t.targetId === this.target) {
        const title = typeof t.title === 'string' ? t.title.slice(0, 256) : '';
        if (title !== this.state.title) this.update({ title });
      } else if (t.type === 'page' && t.url && !this.popups.has(t.targetId)) {
        // Keep a user-clicked target=_blank link in this window. Never
        // create an Electron window for a site or follow unsolicited popups.
        this.popups.add(t.targetId);
        await this.pipe.send('Target.closeTarget', { targetId: t.targetId }).catch(() => {});
        if (t.openerId === this.target && Date.now() < this.gestureUntil && destination(t.url)) {
          this.gestureUntil = 0;
          await this.navigate(t.url);
        }
      }
      return;
    }
    if (this.storageSession && session === this.storageSession) {
      if (method === 'Fetch.requestPaused') await storageDocument(this, params);
      return;
    }
    if (session !== this.session) return;
    if (method.startsWith('DOMStorage.')) {
      if (this.storage && destination(this.state.url)?.origin === this.profile.origin) {
        this.storage.fromPage(method, params);
      }
    } else if (method === 'Fetch.requestPaused') {
      await this.intercept(params);
    } else if (method === 'Page.screencastFrame') {
      // Keep only the latest update while the previous frame is being
      // painted. Dropping the final update can leave the viewport blank.
      const bytes = frameBytes(params.data);
      if (!bytes) return this.close();
      const sessionId = params.sessionId;
      if (this.pendingFrame == null) {
        this.pendingFrame = sessionId;
        this.notify('frame', bytes);
      } else {
        const stale = this.queuedFrame;
        this.queuedFrame = { sessionId, bytes };
        if (stale) await this.call('Page.screencastFrameAck', { sessionId: stale.sessionId });
      }
    } else if (method === 'Page.frameNavigated' && !params.frame.parentId) {
      this.frame = params.frame.id;
      await this.commit(params.frame.url);
    } else if (method === 'Page.navigatedWithinDocument' && params.frameId === this.frame) {
      await this.commit(params.url);
    } else if (method === 'Page.frameStartedLoading' && params.frameId === this.frame) {
      this.update({ loading: true, error: false });
    } else if (method === 'Page.frameStoppedLoading' && params.frameId === this.frame) {
      this.update({ loading: false });
      await this.history();
    } else if (method === 'Page.javascriptDialogOpening') {
      await this.call('Page.handleJavaScriptDialog', { accept: false });
    } else if (method === 'Inspector.targetCrashed' || method === 'Inspector.detached') {
      this.close();
    }
  }

  // The first navigation away from the source origin ends the grant.
  // A page on another site cannot re-enable it by navigating back.
  disconnect(url) {
    // Clearing localStorage alone would leave JS state and cached pages
    // accessible via Back. Only carry addresses into a fresh guest engine.
    const previous = this.previous || (this.state.url ? [this.state.url] : []);
    if (this.openGuest) this.openGuest(url, this.viewport, previous);
    else this.close();
  }

  async intercept({ requestId, frameId, request, resourceType }) {
    const document = resourceType === 'Document';
    const top = frameId === this.frame;
    const url = destination(request.url);
    const profile = this.profile;
    try {
      if (document && !await allowedDocument(request.url, this.resolve)) throw Error('Not a public document');
      if (document && top && profile && url?.origin !== profile.origin) {
        if (request.method !== 'GET') throw Error('Cannot transfer a submission to a guest');
        return this.disconnect(url);
      }
      // Only the main frame and its first-party resources may use the
      // profile. Iframes and external assets keep Blood's own credentials.
      if (profile && top && url?.origin === profile.origin
          && (document || destination(this.state.url)?.origin === profile.origin)) {
        if (document) await this.storage?.flush();
        const response = await profile.request(request, resourceType);
        if (profile !== this.profile) throw Error('Session ended');
        await this.call('Fetch.fulfillRequest', { requestId, ...response });
      } else {
        await this.call('Fetch.continueRequest', { requestId });
      }
    } catch {
      // No silent guest retry of an authenticated request, especially POST.
      await this.call('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }).catch(() => {});
      if (document && top && this.profile === profile) this.update({ loading: false, error: true });
    }
  }

  async painted() {
    if (this.pendingFrame == null) return;
    const sessionId = this.pendingFrame;
    this.pendingFrame = this.queuedFrame?.sessionId;
    if (this.queuedFrame) {
      this.notify('frame', this.queuedFrame.bytes);
      this.queuedFrame = null;
    }
    await this.call('Page.screencastFrameAck', { sessionId });
  }

  async commit(value) {
    if (value === 'about:blank' && !this.state.url) return;
    const url = destination(value);
    if (!url) return this.close();
    if (this.profile && url.origin !== this.profile.origin) return this.disconnect(url);
    this.update({ url: url.href, pending: '', error: false });
    await this.history();
  }

  async history() {
    const { currentIndex, entries } = await this.call('Page.getNavigationHistory');
    if (this.profile) {
      this.previous = entries.slice(Math.max(0, currentIndex + 1 - HISTORY_LIMIT), currentIndex + 1).map(e => e.url)
        .filter(url => destination(url)?.origin === this.profile.origin);
    }
    // Native history IDs do not survive isolation. Keep using them where
    // possible, loading a URL as guest only when its old entry is gone.
    const current = entries[currentIndex];
    if (this.visits && destination(current?.url)) {
      const known = this.visits.findIndex(v => v.id === current.id);
      if (known >= 0) this.position = known;
      else if (this.restoring != null) this.position = this.restoring;
      else {
        this.position++;
        this.visits.length = this.position;
      }
      this.visits[this.position] = { id: current.id, url: current.url };
      if (this.visits.length > HISTORY_LIMIT) {
        this.visits.shift();
        this.position--;
      }
      this.restoring = null;
      this.ids = new Set(entries.map(e => e.id));
      return this.update({ back: this.position > 0, forward: this.position < this.visits.length - 1 });
    }
    const entry = n => destination(entries[n]?.url) ? entries[n].id : null;
    this.back = entry(currentIndex - 1);
    this.forward = entry(currentIndex + 1);
    this.update({ back: this.back != null, forward: this.forward != null });
  }

  async navigate(raw) {
    const url = destination(raw);
    if (!url) return this.update({ error: true, loading: false });
    if (this.profile && url.origin !== this.profile.origin) return this.disconnect(url);
    this.update({ pending: url.href, loading: true, error: false });
    const result = await this.call('Page.navigate', { url: url.href });
    if (result?.errorText && this.state.pending === url.href) this.update({ loading: false, error: true });
  }

  async action(name) {
    if (name === 'stop') {
      this.profile?.stop();
      await this.call('Page.stopLoading');
      this.update({ pending: '', loading: false, error: false });
    } else if (name === 'reload') {
      if (this.state.error && this.state.pending) return this.navigate(this.state.pending);
      if (this.state.url) await this.call('Page.reload');
    } else if (name === 'back' || name === 'forward') {
      if (this.visits) {
        const index = this.position + (name === 'back' ? -1 : 1);
        const next = this.visits[index];
        if (!next) return;
        if (next.id == null || !this.ids?.has(next.id)) {
          this.restoring = index;
          return this.navigate(next.url);
        }
        return this.call('Page.navigateToHistoryEntry', { entryId: next.id });
      }
      const entryId = name === 'back' ? this.back : this.forward;
      if (entryId != null) await this.call('Page.navigateToHistoryEntry', { entryId });
    }
  }

  async input(event) {
    const command = inputCommand(event, this.viewport);
    if (!command || !this.state.url) return;
    const data = command[1];
    if (data.type === 'mouseReleased' || data.key === 'Enter') this.gestureUntil = Date.now() + 800;
    await this.call(...command);
    if (data.type === 'mouseMoved' && !this.hovering) {
      this.hovering = true;
      try {
        // Coordinates were derived from bounded numbers, never source text.
        const { result } = await this.call('Runtime.evaluate', {
          expression: `(() => { const el = document.elementFromPoint(${data.x},${data.y});
            return el ? [getComputedStyle(el).cursor, el.closest("a[href]")?.href] : []; })()`,
          returnByValue: true,
        });
        const [cursor, href] = Array.isArray(result.value) ? result.value : [];
        this.notify('hover', { cursor: ['pointer', 'text', 'help', 'crosshair', 'grab'].includes(cursor) ? cursor : '',
          href: destination(href)?.href || '' });
      } catch { /* The pointer may move while the document is being replaced. */ }
      finally { this.hovering = false; }
    }
  }

  close() { this.pipe.close(); }
}

module.exports = { LivePage, destination, address, allowedDocument, bounds, frameBytes, inputCommand };
