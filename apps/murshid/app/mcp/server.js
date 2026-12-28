'use strict';

// Local-only MCP server (Unix domain socket on macOS/Linux, named pipe on
// Windows; no TCP port opened). Implements JSON-RPC 2.0 MCP over newline-delimited
// frames, with per-client user approval and strict page/session guardrails.

const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { defaultSocketPath, checkSocketDir } = require('./stdio');
const { TOOL_DEFINITIONS, MUTATING_TOOLS, isAllowedAgentUrl, redactHeaders } = require('./tools');

const PROTOCOL_VERSION = '2024-11-05';
const MAX_BUFFER = 4 * 1024 * 1024;

class McpServer {
  /**
   * @param {object} ctx Murshid app context
   * @param {{socketPath?: string, requestApproval?: (clientName: string) => Promise<boolean>}} [options]
   */
  constructor(ctx, { socketPath, requestApproval } = {}) {
    this.ctx = ctx;
    this.socketPath = socketPath || defaultSocketPath(ctx.userData);
    this.requestApproval = requestApproval || null;
    this.server = null;
    this.sockets = new Set();
    this.pendingApprovals = new Map(); // clientName -> Promise<boolean>
    this.tabLogs = new Map(); // tabId -> { console: [], network: [], refs: Map<refId, selector>, navGen: number }
    this.activeClients = new Map(); // clientName -> { count, lastTabId }
    this.aborted = false;
  }

  get enabled() {
    return Boolean(this.ctx.settings?.get?.('mcpEnabled'));
  }

  sync() {
    if (this.enabled) this.start();
    else this.stop();
  }

  start() {
    if (this.server || !this.socketPath) return;
    if (process.platform !== 'win32') {
      try {
        fs.mkdirSync(path.dirname(this.socketPath), { recursive: true, mode: 0o700 });
        checkSocketDir(this.socketPath);
        // Only remove a stale socket, never a file or symlink at the same path.
        const stale = fs.lstatSync(this.socketPath, { throwIfNoEntry: false });
        if (stale?.isSocket() && stale.uid === process.getuid()) fs.unlinkSync(this.socketPath);
        else if (stale) throw new Error('MCP socket path is occupied.');
      } catch (error) {
        console.warn('[murshid] Could not prepare MCP socket:', error.message);
        return;
      }
    }
    this.aborted = false;
    const server = net.createServer((socket) => this.handleConnection(socket));
    server.on('error', (error) => {
      console.warn('[murshid] MCP server error:', error.message);
    });
    server.listen(this.socketPath, () => {
      if (process.platform !== 'win32') {
        try { fs.chmodSync(this.socketPath, 0o600); } catch {}
      }
    });
    this.server = server;
  }

  cancelResearch(clientName) {
    this.ctx.blood?.stop(({ owner }) => owner?.server === this &&
      (clientName === undefined || owner.clientName === clientName));
  }

  stop() {
    this.cancelResearch();
    this.aborted = true;
    for (const socket of [...this.sockets]) {
      try { socket.destroy(); } catch {}
    }
    this.sockets.clear();
    this.activeClients.clear();
    if (this.server) {
      // Node removes its own Unix socket on close. An inactive profile must
      // never unlink another listener's path.
      try { this.server.close(); } catch {}
      this.server = null;
    }
  }

  abortActive() {
    this.cancelResearch();
    this.aborted = true;
    for (const socket of [...this.sockets]) {
      try { socket.destroy(); } catch {}
    }
    this.sockets.clear();
    this.activeClients.clear();
    this.ctx.refreshAllWindows?.();
  }

  recordConsole(tabId, entry) {
    const state = this.ensureTabLog(tabId);
    state.console.push(entry);
    if (state.console.length > 100) state.console.shift();
  }

  recordNetwork(tabId, entry) {
    const state = this.ensureTabLog(tabId);
    state.network.push({ ...entry, headers: redactHeaders(entry.headers) });
    if (state.network.length > 150) state.network.shift();
  }

  bumpNavigation(tabId) {
    const state = this.ensureTabLog(tabId);
    state.navGen += 1;
    state.refs.clear();
  }

  ensureTabLog(tabId) {
    let entry = this.tabLogs.get(tabId);
    if (!entry) {
      entry = { console: [], network: [], refs: new Map(), navGen: 1 };
      this.tabLogs.set(tabId, entry);
    }
    return entry;
  }

  forgetTab(tabId) {
    this.tabLogs.delete(tabId);
  }

  handleConnection(socket) {
    this.sockets.add(socket);
    const session = { clientName: 'Local Agent', initialized: false, buffer: '', socket };
    const send = (msg) => {
      if (socket.destroyed) return;
      socket.write(`${JSON.stringify(msg)}\n`);
    };

    socket.on('data', (chunk) => {
      session.buffer += chunk.toString('utf8');
      if (session.buffer.length > MAX_BUFFER) {
        socket.destroy();
        return;
      }
      while (true) {
        if (session.buffer.startsWith('Content-Length:')) {
          const sep = session.buffer.indexOf('\r\n\r\n');
          if (sep === -1) break;
          const m = /Content-Length:\s*(\d+)/i.exec(session.buffer.slice(0, sep));
          const len = m ? Number(m[1]) : 0;
          const bodyStart = sep + 4;
          if (session.buffer.length < bodyStart + len) break;
          const body = session.buffer.slice(bodyStart, bodyStart + len);
          session.buffer = session.buffer.slice(bodyStart + len);
          this.onRawMessage(body, session, send);
          continue;
        }
        const nl = session.buffer.indexOf('\n');
        if (nl === -1) break;
        const line = session.buffer.slice(0, nl).trim();
        session.buffer = session.buffer.slice(nl + 1);
        if (line) this.onRawMessage(line, session, send);
      }
    });

    socket.on('close', () => {
      this.ctx.blood?.stop(job => job.owner?.socket === socket);
      this.sockets.delete(socket);
    });
    socket.on('error', () => this.sockets.delete(socket));
  }

  onRawMessage(raw, session, send) {
    let req;
    try {
      req = JSON.parse(raw);
    } catch {
      send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
      return;
    }
    this.handleRpc(req, session).then((res) => {
      if (res && req.id !== undefined) send(res);
    }).catch((error) => {
      if (req.id !== undefined) {
        send({ jsonrpc: '2.0', id: req.id, error: { code: -32603, message: String(error?.message || error) } });
      }
    });
  }

  async ensureApproved(clientName) {
    if (!this.enabled) {
      throw new Error('Local MCP control is off. Enable it in murshid://settings under External Agents (MCP).');
    }
    const clean = String(clientName || 'Local Agent').trim().slice(0, 80) || 'Local Agent';
    const approved = this.ctx.settings?.get?.('mcpApprovedClients') || {};
    if (approved[clean]?.decision === 'allow') return true;
    if (approved[clean]?.decision === 'deny') return false;

    if (!this.pendingApprovals.has(clean)) {
      const p = this.promptForApproval(clean).then((allowed) => {
        const next = { ...(this.ctx.settings?.get?.('mcpApprovedClients') || {}) };
        next[clean] = { decision: allowed ? 'allow' : 'deny', decidedAt: Date.now() };
        this.ctx.settings?.set?.('mcpApprovedClients', next);
        this.ctx.settings?.flush?.();
        return allowed;
      }).finally(() => {
        this.pendingApprovals.delete(clean);
      });
      this.pendingApprovals.set(clean, p);
    }
    return this.pendingApprovals.get(clean);
  }

  async promptForApproval(clientName) {
    if (this.requestApproval) return this.requestApproval(clientName);
    const win = this.ctx.lastFocusedWindow?.();
    if (typeof win?.showPermissionPrompt === 'function') {
      const res = await win.showPermissionPrompt({
        id: `mcp-${Date.now()}`,
        tabId: null,
        origin: '',
        host: clientName,
        permission: 'mcp',
        message: `Allow “${clientName}” to control Murshid?`,
        detail: 'While running, it can open tabs, read pages, and act in signed-in sessions. You can revoke this in murshid://settings.',
        canRemember: false,
        kind: 'mcp',
      });
      return res === 'allow' || res === true;
    }
    return false;
  }

  async handleRpc(req, session) {
    const { id, method, params = {} } = req;
    if (method === 'notifications/initialized' || method === 'initialized') return null;
    if (method === 'ping') return { jsonrpc: '2.0', id, result: {} };

    if (method === 'initialize') {
      if (params?.clientInfo?.name) session.clientName = String(params.clientInfo.name).slice(0, 80);
      session.initialized = true;
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: 'murshid-mcp', version: '1.0.0' },
        },
      };
    }

    if (method === 'tools/list') {
      return { jsonrpc: '2.0', id, result: { tools: TOOL_DEFINITIONS } };
    }

    if (method === 'tools/call') {
      const allowed = await this.ensureApproved(session.clientName);
      if (!allowed) {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32001, message: `Client "${session.clientName}" is not allowed to control Murshid.` },
        };
      }
      const name = String(params?.name || '');
      const args = params?.arguments || {};
      try {
        const data = await this.callTool(name, args, session.clientName, session.socket);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
          },
        };
      } catch (error) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [{ type: 'text', text: String(error?.message || error) }],
          },
        };
      }
    }

    return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } };
  }

  resolveTab(tabId) {
    const id = Number(tabId);
    const win = this.ctx.windowForTab?.(id);
    const tab = win?.getTab?.(id) || null;
    if (!win || !tab || win.incognito || !win.sesIsPersistent?.()) {
      throw new Error(`Tab ${tabId} was not found or is private.`);
    }
    if (!isAllowedAgentUrl(tab.url)) {
      throw new Error(`Refused: agents cannot inspect or control ${tab.url || 'this page'}.`);
    }
    return { win, tab };
  }

  async callTool(name, args = {}, clientName = 'Local Agent', socket) {
    const isMutating = MUTATING_TOOLS.has(name);
    let targetWin = null;
    let targetTab = null;

    if (args.tabId !== undefined && name !== 'tabs_list' && name !== 'tab_open' && name !== 'history_search' && name !== 'permissions_pending' && name !== 'page_batch') {
      ({ win: targetWin, tab: targetTab } = this.resolveTab(args.tabId));
    }
    if (isMutating && targetWin && targetTab) {
      this.ctx.markAgentActivity?.(targetWin, targetTab, { agentName: clientName, mutating: true });
    }

    try {
      switch (name) {
        case 'research_read': {
          // A batch or approval prompt may have outlived this connection or grant.
          const client = String(clientName).trim() || 'Local Agent';
          if (!this.enabled || socket?.destroyed || !this.ctx.ses?.isPersistent()
              || this.ctx.settings.get('mcpApprovedClients')?.[client]?.decision !== 'allow') {
            throw new Error('Research unavailable.');
          }
          const offset = args.offset ?? 0;
          if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Invalid offset.');
          const page = await this.ctx.blood?.read(args.url, { owner: { server: this, clientName: client, socket } });
          if (!page) throw new Error('Use a public HTTPS URL without query or fragment on a site approved for Blood Browser in Murshid Settings.');
          if (!page.text) throw new Error('Blood Browser could not finish this read.');
          const text = page.text.slice(offset, offset + 12000);
          return {
            engine: 'Blood Browser', untrusted: true, url: page.url, title: page.title, text,
            links: page.links.slice(0, 20), originalLength: page.text.length,
            nextOffset: offset + text.length < page.text.length ? offset + text.length : null,
          };
        }
        case 'tabs_list': {
          const tabs = [];
          for (const w of this.ctx.windows || []) {
            if (w.incognito || !w.sesIsPersistent?.()) continue;
            for (const t of w.tabs || []) {
              if (!isAllowedAgentUrl(t.url)) continue;
              tabs.push({
                tabId: t.id,
                windowId: w.id,
                active: w.activeTab === t,
                title: t.title || '',
                url: t.url,
                groupId: this.ctx.crx?.handlers['tabs.groupOf']?.call(this.ctx.crx, {}, t.id) ?? -1,
                spaceId: t.spaceId || null,
                pinned: Boolean(t.pinned),
                sleeping: Boolean(t.sleeping),
                discarded: Boolean(t.discarded),
                pendingPermissions: this.ctx.permissions?.pendingForTab?.(t.id) || [],
              });
            }
          }
          return { tabs };
        }
        case 'tab_open': {
          if (!isAllowedAgentUrl(args.url)) {
            throw new Error('Refused: tab_open only allows http:// or https:// URLs.');
          }
          const w = (this.ctx.windows || []).find((x) => !x.incognito && !x.appMode) || this.ctx.createWindow({ empty: true });
          const tab = w.addTab({ url: args.url, active: Boolean(args.active), spaceId: args.spaceId || undefined });
          this.ctx.markAgentActivity?.(w, tab, { agentName: clientName, mutating: true });
          return { tabId: tab.id, windowId: w.id, url: args.url };
        }
        case 'tab_focus': {
          const { win, tab } = this.resolveTab(args.tabId);
          win.selectTab(tab);
          win.win?.focus?.();
          return { ok: true, tabId: tab.id };
        }
        case 'tab_close': {
          const { win, tab } = this.resolveTab(args.tabId);
          const closed = await win.closeTab(tab);
          return { ok: Boolean(closed), tabId: tab.id };
        }
        case 'tab_move': {
          const { win, tab } = this.resolveTab(args.tabId);
          if (typeof args.index === 'number') win.moveTab(tab, args.index);
          if (typeof args.groupId === 'number' && this.ctx.crx) {
            this.ctx.crx.handlers['tabs.group'].call(this.ctx.crx, {}, { groupId: args.groupId, tabIds: [tab.id] });
          }
          if (typeof args.spaceId === 'string') tab.spaceId = args.spaceId;
          win.scheduleState();
          return { ok: true, tabId: tab.id };
        }
        case 'group_create': {
          const tabIds = Array.isArray(args.tabIds) ? args.tabIds.map(Number) : [];
          if (!tabIds.length) throw new Error('group_create requires at least one tabId.');
          for (const id of tabIds) this.resolveTab(id);
          const groupId = this.ctx.crx.handlers['tabs.group'].call(this.ctx.crx, {}, { tabIds });
          this.ctx.crx.handlers['tabGroups.update'].call(this.ctx.crx, {}, groupId, {
            ...(args.title ? { title: String(args.title) } : {}),
            ...(args.color ? { color: String(args.color) } : {}),
          });
          return { groupId };
        }
        case 'page_read': {
          const { tab } = this.resolveTab(args.tabId);
          if (tab.discarded) await tab.wake?.();
          const maxChars = Math.max(500, Math.min(80_000, Number(args.maxChars) || 20_000));
          const data = await tab.wc.executeJavaScript(`(() => {
            const text = (document.body?.innerText || '').slice(0, ${maxChars});
            const links = [...document.querySelectorAll('a[href]')].slice(0, 60).map(a => ({
              text: (a.innerText || a.getAttribute('aria-label') || '').trim().slice(0, 120),
              href: a.href,
            })).filter(l => l.href);
            return { title: document.title, url: location.href, text, links };
          })()`);
          return { ...data, pendingPermissions: this.ctx.permissions?.pendingForTab?.(tab.id) || [] };
        }
        case 'page_snapshot': {
          const { tab } = this.resolveTab(args.tabId);
          if (tab.discarded) await tab.wake?.();
          const log = this.ensureTabLog(tab.id);
          const rootSel = typeof args.selector === 'string' && args.selector.trim() ? JSON.stringify(args.selector.trim()) : 'null';
          const items = await tab.wc.executeJavaScript(`(() => {
            const root = ${rootSel} ? document.querySelector(${rootSel}) : document.body;
            if (!root) return [];
            const cssEscape = (s) => (window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g, '\\\\$&'));
            const selFor = (el) => {
              if (el.id) return '#' + cssEscape(el.id);
              const parts = [];
              let cur = el;
              while (cur && cur.nodeType === 1 && cur !== document.documentElement && parts.length < 6) {
                let part = cur.tagName.toLowerCase();
                if (cur.id) { parts.unshift('#' + cssEscape(cur.id)); break; }
                const parent = cur.parentElement;
                if (parent) {
                  const same = [...parent.children].filter(c => c.tagName === cur.tagName);
                  if (same.length > 1) part += ':nth-of-type(' + (same.indexOf(cur) + 1) + ')';
                }
                parts.unshift(part);
                cur = parent;
              }
              return parts.join(' > ');
            };
            const nodes = [...root.querySelectorAll('a, button, input, select, textarea, [role="button"], [role="link"], [role="textbox"], [contenteditable="true"]')];
            const out = [];
            for (const el of nodes) {
              if (out.length >= 120) break;
              const rect = el.getBoundingClientRect();
              if (rect.width <= 0 || rect.height <= 0) continue;
              const isPassword = el.tagName === 'INPUT' && String(el.type).toLowerCase() === 'password';
              out.push({
                tag: el.tagName.toLowerCase(),
                type: el.getAttribute('type') || el.getAttribute('role') || '',
                text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('name') || '').trim().slice(0, 120),
                value: isPassword ? '[REDACTED]' : (typeof el.value === 'string' ? el.value.slice(0, 120) : undefined),
                selector: selFor(el),
                x: Math.round(rect.left + rect.width / 2),
                y: Math.round(rect.top + rect.height / 2),
              });
            }
            return out;
          })()`);
          log.refs.clear();
          const elements = items.map((item, i) => {
            const ref = `g${log.navGen}e${i + 1}`;
            log.refs.set(ref, { selector: item.selector, x: item.x, y: item.y });
            return { ref, tag: item.tag, type: item.type, text: item.text, ...(item.value !== undefined ? { value: item.value } : {}), selector: item.selector };
          });
          return { url: tab.url, title: tab.title, elements, pendingPermissions: this.ctx.permissions?.pendingForTab?.(tab.id) || [] };
        }
        case 'page_click': {
          const { tab } = this.resolveTab(args.tabId);
          if (tab.discarded) await tab.wake?.();
          const beforeUrl = tab.url;
          const beforeTitle = tab.title;
          const point = await this.resolveTargetPoint(tab, args);
          tab.wc.focus();
          tab.wc.sendInputEvent({ type: 'mouseDown', x: point.x, y: point.y, button: 'left', clickCount: 1 });
          tab.wc.sendInputEvent({ type: 'mouseUp', x: point.x, y: point.y, button: 'left', clickCount: 1 });
          await new Promise((r) => setTimeout(r, 120));
          return {
            ok: true,
            x: point.x,
            y: point.y,
            urlChanged: tab.url !== beforeUrl,
            url: tab.url,
            titleChanged: tab.title !== beforeTitle,
            title: tab.title,
            pendingPermissions: this.ctx.permissions?.pendingForTab?.(tab.id) || [],
          };
        }
        case 'page_type': {
          const { tab } = this.resolveTab(args.tabId);
          if (tab.discarded) await tab.wake?.();
          const beforeUrl = tab.url;
          if (args.ref || args.selector) {
            const point = await this.resolveTargetPoint(tab, args);
            tab.wc.focus();
            tab.wc.sendInputEvent({ type: 'mouseDown', x: point.x, y: point.y, button: 'left', clickCount: 1 });
            tab.wc.sendInputEvent({ type: 'mouseUp', x: point.x, y: point.y, button: 'left', clickCount: 1 });
            // The click can still be in flight. Verify the requested editor
            // before sending any text, including when appending to a field.
            const selector = encodeURIComponent(this.resolveSelector(tab.id, args));
            const ready = await tab.wc.executeJavaScriptInIsolatedWorld(1001, [{ code: `(() => {
              const el = document.querySelector(decodeURIComponent("${selector}"));
              if (!el || el.readOnly || el.disabled) return false;
              el.focus();
              if (el !== document.activeElement) return false;
              if (${Boolean(args.clear)}) {
                if (!('value' in el)) return false;
                el.value = '';
                el.dispatchEvent(new Event('input', { bubbles: true }));
              }
              return el === document.activeElement;
            })()` }]);
            if (!ready) throw new Error('Could not focus the requested field safely.');
          }
          // Chromium can drop standalone char events after switching views.
          // Commit the full string through the focused editor, including IME text.
          if (args.text) await tab.wc.insertText(String(args.text));
          if (args.submit) {
            tab.wc.sendInputEvent({ type: 'keyDown', keyCode: 'Return' });
            tab.wc.sendInputEvent({ type: 'keyUp', keyCode: 'Return' });
          }
          await new Promise((r) => setTimeout(r, 80));
          return {
            ok: true,
            urlChanged: tab.url !== beforeUrl,
            url: tab.url,
            pendingPermissions: this.ctx.permissions?.pendingForTab?.(tab.id) || [],
          };
        }
        case 'page_select': {
          const { tab } = this.resolveTab(args.tabId);
          if (tab.discarded) await tab.wake?.();
          const sel = this.resolveSelector(tab.id, args);
          if (!sel) throw new Error('page_select requires a valid ref or selector.');
          const ok = await tab.wc.executeJavaScript(`(() => {
            const el = document.querySelector(${JSON.stringify(sel)});
            if (!el || el.tagName !== 'SELECT') return false;
            const wanted = ${JSON.stringify(String(args.value || ''))};
            const opt = [...el.options].find(o => o.value === wanted || o.text.trim() === wanted);
            if (!opt) return false;
            el.value = opt.value;
            el.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          })()`);
          if (!ok) throw new Error(`Option "${args.value}" not found on ${sel}.`);
          return { ok: true, url: tab.url };
        }
        case 'page_wait': {
          const { tab } = this.resolveTab(args.tabId);
          const timeoutMs = Math.max(100, Math.min(30_000, Number(args.timeoutMs) || 10_000));
          const deadline = Date.now() + timeoutMs;
          while (Date.now() < deadline) {
            if (this.aborted) throw new Error('Aborted by user');
            const matched = await tab.wc.executeJavaScript(`(() => {
              const bodyText = document.body?.innerText || '';
              if (${JSON.stringify(args.selector || null)} && !document.querySelector(${JSON.stringify(args.selector || '')})) return false;
              if (${JSON.stringify(args.text || null)} && !bodyText.includes(${JSON.stringify(args.text || '')})) return false;
              if (${JSON.stringify(args.goneText || null)} && bodyText.includes(${JSON.stringify(args.goneText || '')})) return false;
              if (${JSON.stringify(args.title || null)} && !document.title.includes(${JSON.stringify(args.title || '')})) return false;
              return true;
            })()`);
            if (matched) return { ok: true, url: tab.url, title: tab.title };
            await new Promise((r) => setTimeout(r, 150));
          }
          throw new Error('page_wait timed out');
        }
        case 'page_screenshot': {
          const { tab } = this.resolveTab(args.tabId);
          if (tab.discarded) await tab.wake?.();
          await tab.wc.executeJavaScript(`(() => {
            for (const el of document.querySelectorAll('input[type="password"]')) {
              el.dataset.__murshidMask = el.style.webkitTextSecurity || '';
              el.style.filter = 'blur(8px)';
            }
          })()`).catch(() => {});
          let image;
          try {
            image = await tab.wc.capturePage();
          } finally {
            await tab.wc.executeJavaScript(`(() => {
              for (const el of document.querySelectorAll('input[type="password"]')) {
                el.style.filter = '';
                delete el.dataset.__murshidMask;
              }
            })()`).catch(() => {});
          }
          return { mimeType: 'image/png', dataBase64: image.toPNG().toString('base64') };
        }
        case 'page_console': {
          const { tab } = this.resolveTab(args.tabId);
          return { messages: this.ensureTabLog(tab.id).console };
        }
        case 'page_network': {
          const { tab } = this.resolveTab(args.tabId);
          return { requests: this.ensureTabLog(tab.id).network };
        }
        case 'page_batch': {
          const calls = Array.isArray(args.calls) ? args.calls.slice(0, 50) : [];
          const results = [];
          for (const call of calls) {
            if (call.name === 'page_batch') throw new Error('Nested page_batch is not allowed.');
            results.push({ name: call.name, result: await this.callTool(call.name, call.arguments || {}, clientName, socket) });
          }
          return { results };
        }
        case 'permissions_pending':
          return { pending: this.ctx.permissions?.allPending?.() || [] };
        case 'page_eval': {
          if (!this.ctx.settings?.get?.('mcpAllowJs')) {
            throw new Error('Refused: Enable Settings > External Agents > Allow agents to run JavaScript first.');
          }
          const { tab } = this.resolveTab(args.tabId);
          const value = await tab.wc.executeJavaScript(String(args.expression || 'null'));
          return { value };
        }
        case 'history_search': {
          if (!this.ctx.settings?.get?.('mcpAllowHistory')) {
            throw new Error('Refused: Enable Settings > External Agents > Allow agents to read history first.');
          }
          const q = String(args.query || '').trim().toLowerCase();
          const limit = Math.max(1, Math.min(100, Number(args.limit) || 25));
          const entries = [...(this.ctx.history?.entries?.values?.() || [])]
            .filter((e) => !q || e.url.toLowerCase().includes(q) || (e.title || '').toLowerCase().includes(q))
            .slice(-limit)
            .reverse()
            .map((e) => ({ url: e.url, title: e.title, visits: e.visits, lastVisit: e.lastVisit }));
          return { entries };
        }
        default:
          throw new Error(`Unknown MCP tool: ${name}`);
      }
    } finally {
      if (isMutating && targetWin && targetTab) {
        this.ctx.scheduleAgentIdleClear?.(targetWin, targetTab);
      }
    }
  }

  resolveSelector(tabId, args) {
    if (args.ref) {
      const log = this.ensureTabLog(tabId);
      const refEntry = log.refs.get(String(args.ref));
      if (!refEntry) {
        throw new Error(`Stale or unknown ref "${args.ref}". Run page_snapshot again.`);
      }
      return refEntry.selector;
    }
    return typeof args.selector === 'string' && args.selector.trim() ? args.selector.trim() : null;
  }

  async resolveTargetPoint(tab, args) {
    if (typeof args.x === 'number' && typeof args.y === 'number') {
      return { x: Math.round(args.x), y: Math.round(args.y) };
    }
    const sel = this.resolveSelector(tab.id, args);
    if (!sel) throw new Error('Target ref, selector, or x/y coordinates are required.');
    const point = await tab.wc.executeJavaScript(`(() => {
      const el = document.querySelector(${JSON.stringify(sel)});
      if (!el) return null;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return null;
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    })()`);
    if (!point) throw new Error(`Element "${args.ref || sel}" is no longer visible on the page.`);
    return point;
  }
}

module.exports = { McpServer, defaultSocketPath, PROTOCOL_VERSION };
