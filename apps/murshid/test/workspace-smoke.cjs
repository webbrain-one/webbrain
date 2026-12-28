'use strict';

// Run under Electron with MURSHID_PROFILE pointing to a fresh temporary directory.
const assert = require('node:assert/strict');
const http = require('node:http');
const { app } = require('electron');
const { spawn } = require('node:child_process');
const path = require('node:path');

app.commandLine.appendSwitch('host-resolver-rules', 'MAP public.example 127.0.0.1');

const held = new Map();
const server = http.createServer((_req, res) => {
  if (_req.url.startsWith('/hold-')) {
    held.set(_req.url, res);
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><title>Fixture</title><h1>Fixture</h1><input id="field" value="old">`);
});

const waitFor = async (condition, label = 'state', timeoutMs = 15000) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await condition()) return;
    await new Promise((r) => setTimeout(r, 80));
  }
  throw new Error(`Timed out waiting for: ${label}`);
};

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  const publicBase = `http://public.example:${port}`;
  const { ctx } = require('../app/main');

  (async () => {
    try {
      await waitFor(() => ctx.windows.length >= 1 && ctx.windows[0].uiReady, 'initial window ready');
      const w = ctx.windows[0];

      // 1. First-launch arrangement picker & Classic Chrome <-> Arc Sidebar switcher
      await waitFor(
        () => w.ui.executeJavaScript("!document.getElementById('layout-banner').hidden"),
        'first-run layout banner visible',
      );
      const chromeX = await w.ui.executeJavaScript("document.getElementById('sidebar').hidden");
      assert.equal(chromeX, true, 'sidebar should start hidden in classic mode');

      const beforeImport = w.activeTab;
      await w.ui.executeJavaScript("document.getElementById('from-chrome').click()");
      await waitFor(() => w.activeTab !== beforeImport && !w.activeTab.wc.isLoading()
        && w.activeTab.wc.getURL().startsWith(`chrome-extension://${ctx.webBrainId}/src/ui/murshid.html?receive=`),
      'first-run WebBrain site import');
      const importer = w.activeTab;
      const inspect = code => importer.wc.executeJavaScript(code);
      await waitFor(() => inspect('!!document.querySelector("main:not([hidden]) #drop:not([hidden])")'), 'import ready');
      const countBefore = w.tabs.length;
      await inspect(`(() => {
        const dataTransfer = new DataTransfer();
        dataTransfer.setData('text/plain', JSON.stringify({ format: 'webbrain-sites/1', sites: ['https://public.example/'] }));
        document.querySelector('#drop').dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer }));
      })()`);
      await waitFor(() => inspect('document.querySelector("#sites bdi")?.textContent === "public.example"'), 'site preview');
      assert.equal(w.tabs.length, countBefore, 'a drop cannot open sites without confirmation');
      await w.closeTab(importer);
      assert.equal(ctx.settings.get('layoutChosen'), false);

      await w.ui.executeJavaScript("document.getElementById('choose-arc').click()");
      await waitFor(
        () => w.ui.executeJavaScript("document.getElementById('layout-banner').hidden && !document.getElementById('sidebar').hidden"),
        'Arc sidebar visible after choosing Arc',
      );
      await waitFor(() => w.activeTab && w.activeTab.view.getBounds().x > 100, 'Arc sidebar shifts content bounds');

      await require('./pages-smoke.cjs')({ ctx, w, base, waitFor });

      const original = w.addTab({ url: base + '/original', active: true });
      await waitFor(() => original.url === base + '/original' && !original.wc.isLoading(), 'original loaded');
      const submitAddress = async (url) => {
        await waitFor(() => w.ui.executeJavaScript("document.activeElement.id === 'address'"), 'address focus');
        await w.ui.executeJavaScript(`(() => {
          const input = document.getElementById('address');
          input.value = ${JSON.stringify(url)};
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        })()`);
      };
      const enterAddress = async (url) => {
        await submitAddress(url);
        await waitFor(() => w.activeTab.url === url && !w.activeTab.wc.isLoading(), 'address loaded');
      };
      const beforeNew = w.tabs.length;
      ctx.commands.run.newTab(w);
      await enterAddress(base + '/new');
      assert.equal(w.tabs.length, beforeNew + 1);
      assert.equal(original.url, base + '/original');
      const opened = w.activeTab;
      ctx.commands.run.focusOmnibox(w);
      await enterAddress(base + '/edit');
      assert.equal(w.activeTab, opened);
      assert.equal(w.tabs.length, beforeNew + 1);

      // Keep the response pending until we have inspected the toolbar. Capture
      // every write, including any flash in the same frame as Enter or blur.
      const readAddress = () => w.ui.executeJavaScript("document.getElementById('address').value");
      const startPending = async (path) => {
        ctx.commands.run.focusOmnibox(w);
        await submitAddress(base + path);
        await waitFor(() => held.has(path), 'pending address request');
        w.pushState();
        await w.ui.executeJavaScript('new Promise(resolve => requestAnimationFrame(() => resolve()))');
        return held.get(path);
      };
      await w.ui.executeJavaScript(`(() => {
        const input = document.getElementById('address');
        const { get, set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
        window.addressWrites = [];
        Object.defineProperty(input, 'value', {
          configurable: true, get,
          set(value) { window.addressWrites.push(value); set.call(this, value); },
        });
      })()`);
      // The invoke reply can beat the first state message. Hold that message
      // back so the toolbar must survive the reply and blur with old state.
      const pushState = w.pushState;
      const delayed = [];
      w.pushState = function (...args) {
        if (opened.pendingAddress) delayed.push(args);
        else pushState.apply(this, args);
      };
      const slow = await startPending('/hold-next');
      w.pushState = pushState;
      assert.ok(delayed.length);
      assert.equal(await readAddress(), base + '/hold-next', 'destination before state arrives');
      ctx.commands.run.focusOmnibox(w);
      await waitFor(() => w.ui.executeJavaScript("document.hasFocus() && document.activeElement.id === 'address'"), 'refocus before state');
      assert.equal(await readAddress(), base + '/hold-next', 'refocusing keeps the submitted address');
      await w.ui.executeJavaScript("document.getElementById('address').blur()");
      for (const args of delayed) w.pushState(...args);
      assert.equal(opened.url, base + '/edit', 'the existing page is still committed');
      const writes = await w.ui.executeJavaScript(`(() => {
        delete document.getElementById('address').value;
        const writes = window.addressWrites;
        delete window.addressWrites;
        return writes;
      })()`);
      assert.equal(await readAddress(), base + '/hold-next', JSON.stringify(writes));
      const first = writes.indexOf(base + '/hold-next');
      assert.ok(first >= 0 && writes.slice(first).every(value => value === base + '/hold-next'), JSON.stringify(writes));
      w.selectTab(original);
      await waitFor(async () => await readAddress() === base + '/original', 'switch away during load');
      w.selectTab(opened);
      await waitFor(async () => await readAddress() === base + '/hold-next', 'return to pending address');
      slow.writeHead(302, { Location: '/landed' }).end();
      await waitFor(async () => await readAddress() === base + '/landed', 'redirect destination');

      await startPending('/hold-stop');
      assert.equal(await readAddress(), base + '/hold-stop');
      ctx.commands.run.stop(w);
      await waitFor(async () => await readAddress() === base + '/landed', 'Stop restores committed page');
      held.get('/hold-stop').end();
      ctx.commands.run.focusOmnibox(w);
      await enterAddress(base + '/edit');
      console.log('Submitted address survives blur, slow loads, tab switches, redirects and Stop');

      // A new Space must not inherit the old page or overwrite it on navigation.
      await w.ui.executeJavaScript("document.getElementById('pin-add').click()");
      await waitFor(() => opened.sleepSnapshot().pinned, 'current URL pinned');
      await w.ui.executeJavaScript("document.getElementById('lib-archive').click()");
      assert.equal(await w.ui.executeJavaScript('document.activeElement.id'), 'archive-filter');
      await w.ui.executeJavaScript("document.getElementById('lib-archive').click()");
      await w.ui.executeJavaScript("document.getElementById('folder-add').click()");
      await waitFor(() => w.ui.executeJavaScript("!!document.querySelector('.sb-folder-pin:enabled')"), 'folder pin action');
      await w.ui.executeJavaScript("document.querySelector('.sb-folder-pin').click()");
      await waitFor(() => w.ui.executeJavaScript("!!document.querySelector('.sb-folder-body .sb-row')"), 'existing pin moved into folder');
      assert.equal(ctx.spaces.data.pinned.length, 1);
      await w.ui.executeJavaScript("document.querySelector('.sb-folder-remove').click()");
      await waitFor(() => w.ui.executeJavaScript("!document.querySelector('.sb-folder-head') && !!document.querySelector('#pinned-list > .sb-row')"), 'removing folder keeps its pins');
      await w.ui.executeJavaScript("document.getElementById('space-add').click()");
      await waitFor(() => w.activeTab.spaceId !== opened.spaceId && w.activeTab.isNewTabPage(), 'fresh Space tab');
      const work = w.activeTab;
      await waitFor(() => w.ui.executeJavaScript("document.querySelectorAll('#today-list .sb-row').length === 1"), 'only the new Space visible');
      ctx.commands.run.focusOmnibox(w);
      await enterAddress(base + '/work');
      assert.equal(w.activeTab, work);
      assert.equal(opened.url, base + '/edit');
      await waitFor(() => w.ui.executeJavaScript("!document.getElementById('fav-add').disabled"), 'favorite available');
      await w.ui.executeJavaScript("document.getElementById('fav-add').click()");
      await waitFor(() => work.sleepSnapshot().favorite, 'current URL favorited');
      w.selectTabIndex(1);
      assert.equal(w.activeTab, work);
      await w.ui.executeJavaScript("document.querySelector('.space-pill').click()");
      await waitFor(() => w.activeTab === opened, 'return to the last used tab in Personal');
      ctx.commands.run.switchLayout(w);
      w.selectTab(work);
      ctx.commands.run.switchLayout(w);
      await waitFor(() => w.ui.executeJavaScript("document.querySelector('.space-pill:last-child.active') && !!document.querySelector('#today-list .sb-row.active')"), 'Arc follows the active Classic tab');
      assert.equal(w.activeSpaceId, work.spaceId);

      const spacesBefore = ctx.spaces.snapshot();
      const privateArc = ctx.createWindow({ incognito: true, url: base + '/private-arc' });
      await waitFor(() => privateArc.uiReady && !privateArc.activeTab.wc.isLoading(), 'private Arc window');
      await waitFor(() => privateArc.ui.executeJavaScript("!!document.querySelector('#today-list .sb-row.active')"), 'private tab visible');
      assert.equal(privateArc.ui.session.isPersistent(), false);
      assert.equal(privateArc.omniPopup.ensure().webContents.session.isPersistent(), false);
      assert.equal(await privateArc.ui.executeJavaScript("['space-add', 'pin-add', 'fav-add', 'lib-easel'].some(id => document.getElementById(id).checkVisibility())"), false);
      await privateArc.ui.executeJavaScript("Promise.all(['addFavorite', 'pinActiveTab', 'createFolder', 'createSpace'].map(cmd => window.murshidUI.invoke(cmd)))");
      assert.deepEqual(ctx.spaces.snapshot(), spacesBefore, 'private actions must not modify the shared profile');
      privateArc.win.close();
      await waitFor(() => !ctx.windows.includes(privateArc), 'private Arc window closed');
      console.log('Arc Spaces, saved URLs and private sidebar isolation passed');

      // Switch back to Classic Chrome via Settings API (one-click switch behavior)
      ctx.commands.run.switchLayout(w);
      await waitFor(
        () => w.ui.executeJavaScript("document.getElementById('sidebar').hidden") && w.activeTab?.view.getBounds().x === 0,
        'Classic Chrome restores full-width bounds',
      );
      console.log('Arrangement picker and Chrome <-> Arc switch passed');

      // Check the focused view after the extension renderer commits. The
      // address stays activeElement even when another view stole the keyboard.
      w.win.focus();
      ctx.commands.run.newTab(w);
      const fresh = w.activeTab;
      await waitFor(() => fresh.wc.getURL() === ctx.newTabUrl() && !fresh.wc.isLoading(), 'new tab committed');
      await waitFor(() => w.ui.executeJavaScript("document.hasFocus() && document.activeElement.id === 'address'"), 'new tab keyboard focus');
      await fresh.wc.executeJavaScript('chrome.storage.local.set({ newTabEnabled: false })');
      const fallback = w.addTab({});
      await waitFor(() => fallback.wc.getURL() === 'murshid://newtab/' && !fallback.wc.isLoading(), 'WebBrain new tab opt-out');
      // Step 7 checks the native dock's geometry. Opt out of the default overlay
      // while the extension page is still available in this temporary profile.
      await fresh.wc.executeJavaScript('chrome.storage.local.set({ newTabEnabled: true, inPageOverlayEnabled: false })');
      await w.closeTab(fallback);
      assert.equal(w.activeTab, fresh);
      await enterAddress(base + '/classic');
      const ask = ctx.crx.askWebBrainPrompt;
      const prompts = [];
      try {
        ctx.crx.askWebBrainPrompt = (win, prompt, { mode }) => {
          prompts.push([win.activeTab.id, prompt, mode]);
          return true;
        };
        ctx.commands.run.focusOmnibox(w);
        await waitFor(() => w.ui.executeJavaScript("document.activeElement.id === 'address'"), 'prompt focus');
        // Paste and submit before the asynchronous suggestions are available.
        await w.ui.executeJavaScript(`(() => {
          const input = document.getElementById('address');
          input.value = '@summarize this fixture';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        })()`);
        await waitFor(() => prompts.length, 'WebBrain prompt received');
        assert.deepEqual(prompts, [[fresh.id, 'summarize this fixture', 'ask']]);
        assert.equal(fresh.url, base + '/classic');
      } finally {
        ctx.crx.askWebBrainPrompt = ask;
      }
      console.log('Classic New Tab focus and immediate prompt submission passed');

      // 2. Tab Groups via chrome.tabGroups bridge
      const t1 = w.addTab({ url: `${base}/group-a`, active: false });
      assert.equal(w.activeTab, fresh, 'a background tab must not change the selected page');
      const t2 = w.addTab({ url: `${base}/group-b`, active: true });
      await waitFor(() => !t1.wc.isLoading() && !t2.wc.isLoading(), 'group tabs loaded');
      const groupId = ctx.crx.handlers['tabs.group'].call(ctx.crx, {}, { tabIds: [t1.id, t2.id] });
      assert.ok(groupId > 0);
      ctx.crx.updateGroup(groupId, { title: 'Research', color: 'blue' });
      const groups = ctx.crx.groupsForWindow(w.id);
      assert.equal(groups.length, 1);
      assert.equal(groups[0].title, 'Research');
      await waitFor(
        () => w.ui.executeJavaScript("document.querySelectorAll('.tab.grouped').length >= 2"),
        'grouped tab styling rendered',
      );
      const oldContents = t1.wc;
      assert.equal(t1.discard(), true);
      await waitFor(() => oldContents.isDestroyed(), 'discarded renderer closed');
      assert.ok(w.tabs.includes(t1));
      assert.equal(t1.state().discarded, true);
      w.pushState();
      w.selectTab(t1);
      await waitFor(() => !t1.wc.isLoading() && t1.url === base + '/group-a', 'discarded tab woke');
      assert.equal(t1.state().groupId, groupId);
      assert.equal(t1.discarded, false);
      console.log('Tab groups and discard/wake passed');

      // 3. Peek overlay preview + promote to tab
      w.openPeek(`${base}/peek-target`);
      await waitFor(() => Boolean(w.peek.pageView) && w.peek.url === `${base}/peek-target`, 'peek overlay opened');
      const countBeforePromote = w.tabs.length;
      w.peek.promoteToTab();
      await waitFor(() => w.tabs.length === countBeforePromote + 1 && !w.peek.pageView, 'peek promoted to tab');
      assert.equal(w.activeTab.url, `${base}/peek-target`);
      console.log('Peek overlay preview and promote passed');

      // 4. Incognito isolated non-persistent session (no history leaked)
      const incogUrl = `${base}/incognito-secret-path`;
      const incogWin = ctx.commands.run.newIncognito();
      await waitFor(() => incogWin.uiReady && incogWin.activeTab.wc.getURL() === 'murshid://newtab/' && !incogWin.activeTab.wc.isLoading(), 'private new tab');
      assert.equal(await incogWin.activeTab.wc.executeJavaScript("!!document.getElementById('q')"), true);
      incogWin.activeTab.load(incogUrl);
      await waitFor(() => incogWin.uiReady && incogWin.activeTab && !incogWin.activeTab.wc.isLoading(), 'incognito tab loaded');
      assert.equal(incogWin.incognito, true);
      assert.equal(incogWin.sesIsPersistent(), false);
      const historyHasIncog = [...ctx.history.entries.values()].some((e) => e.url.includes('incognito-secret-path'));
      assert.equal(historyHasIncog, false, 'incognito navigation must not write history');
      const privateSettings = incogWin.addTab({ url: 'murshid://settings' });
      await waitFor(() => privateSettings.wc.getURL() === 'murshid://settings/' && !privateSettings.wc.isLoading(), 'private settings');
      const historyCount = ctx.history.count();
      assert.equal(await privateSettings.wc.executeJavaScript("document.getElementById('history-row').hidden"), true);
      assert.equal(await privateSettings.wc.executeJavaScript('window.murshid.settings().then(s => s.historyCount)'), null);
      assert.equal(await privateSettings.wc.executeJavaScript('window.murshid.clearHistory()'), null);
      assert.equal(ctx.history.count(), historyCount, 'private settings cannot clear regular browsing history');
      incogWin.win.close();
      await waitFor(() => !ctx.windows.includes(incogWin), 'incognito window closed');
      console.log('Incognito isolation passed');

      // 5. Inline non-blocking permission bar
      const permPromise = w.showPermissionPrompt({
        id: 7001,
        tabId: w.activeTab.id,
        origin: base,
        host: `127.0.0.1:${port}`,
        permission: 'notifications',
        message: 'Allow notifications from fixture?',
        detail: 'Smoke test prompt',
        canRemember: true,
      });
      await waitFor(
        () => w.ui.executeJavaScript("!document.getElementById('permission-bar').hidden"),
        'inline permission bar visible',
      );
      await w.ui.executeJavaScript("document.getElementById('perm-allow').click()");
      const permDecision = await permPromise;
      assert.equal(permDecision, 'allow');
      await waitFor(
        () => w.ui.executeJavaScript("document.getElementById('permission-bar').hidden"),
        'inline permission bar closed after decision',
      );
      console.log('Inline non-blocking permission bar passed');

      // 6. HTTPS-Only upgrade interstitial & explicit Continue to HTTP site
      ctx.settings.set('httpsOnly', true);
      const httpTab = w.addTab({ url: `${publicBase}/http-only-check`, active: true });
      await waitFor(
        () => httpTab.wc.getURL().startsWith('murshid://error') && httpTab.wc.getURL().includes('mode=https') && !httpTab.wc.isLoading(),
        'HTTPS-Only interstitial shown on failed upgrade',
      );
      const canContinue = await httpTab.wc.executeJavaScript("!document.getElementById('continue-http').hidden");
      assert.equal(canContinue, true, 'Continue to HTTP site button should be visible');
      await httpTab.wc.executeJavaScript("document.getElementById('continue-http').click()");
      await waitFor(
        () => ctx.httpsOnly.isHostAllowed('public.example') && httpTab.wc.getURL() === `${publicBase}/http-only-check` && !httpTab.wc.isLoading(),
        'explicit Continue loads HTTP site',
      );
      console.log('HTTPS-Only interstitial and HTTP exception passed');

      // 7. WebBrain Ask handoff & Agent Toast + Stop
      assert.equal(await ctx.crx.askWebBrainPrompt(w, 'summarize this fixture page', { mode: 'ask' }), true);
      const originalSize = w.win.getContentSize();
      ctx.commands.run.switchLayout(w);
      for (const width of [560, 960]) {
        w.win.setContentSize(width, 620);
        await waitFor(async () => {
          const [header, sidebar] = await w.ui.executeJavaScript(
            "['panel-header', 'sidebar'].map(id => document.getElementById(id).offsetWidth)",
          );
          return header === w.panelGeometry?.width && sidebar === (w.sidebarGeometry?.width || 0)
            && (width < 600 ? sidebar === 0 : sidebar > 0);
        }, 'resized Arc sidebar and WebBrain header match native views');
        assert.ok(w.activeTab.view.getBounds().width >= 190, 'the page is still visible beside WebBrain');
      }
      w.win.setContentSize(...originalSize);
      ctx.commands.run.switchLayout(w);
      ctx.markAgentActivity(w, w.activeTab, { agentName: 'WebBrain', mutating: true });
      await waitFor(
        () => w.agentToast.open && Boolean(w.agentToast.view) && !w.agentToast.view.webContents.isLoading() && w.activeTab.agentAttached,
        'agent toast visible',
      );
      await w.agentToast.view.webContents.executeJavaScript("document.getElementById('stop').click()");
      await waitFor(() => !w.agentToast.open && !w.activeTab.agentAttached, 'Stop button cleared agent activity');
      console.log('WebBrain ask handoff and Agent Toast stop passed');

      const fieldTab = w.addTab({ url: base + '/field', active: true });
      await waitFor(() => !fieldTab.wc.isLoading() && fieldTab.url === base + '/field', 'form loaded');
      w.win.focus();
      fieldTab.wc.focus();
      await waitFor(() => w.win.isFocused() && fieldTab.wc.executeJavaScript('document.hasFocus()'),
        'page focused for native keyboard input');
      await fieldTab.wc.executeJavaScript("document.querySelector('#field').addEventListener('input', e => { window.trustedEdit = e.isTrusted; })");
      await ctx.mcp.callTool('page_type', {
        tabId: fieldTab.id, selector: 'input[id="field"]', clear: true, text: 'new · İstanbul 🌍',
      });
      assert.equal(await fieldTab.wc.executeJavaScript("document.querySelector('#field').value"), 'new · İstanbul 🌍');
      assert.equal(await fieldTab.wc.executeJavaScript('window.trustedEdit'), true);
      await fieldTab.wc.executeJavaScript("document.querySelector('#field').insertAdjacentHTML('afterend', '<input id=other>')");
      await ctx.mcp.callTool('page_type', { tabId: fieldTab.id, selector: '#other', text: 'second' });
      assert.equal(await fieldTab.wc.executeJavaScript("document.querySelector('#other').value"), 'second');
      assert.equal(await fieldTab.wc.executeJavaScript("document.querySelector('#field').value"), 'new · İstanbul 🌍');
      // Exercise the documented command with a real client pipe. A bridge
      // which connects and then immediately sends EOF cannot initialize.
      ctx.settings.set('mcpEnabled', true);
      await waitFor(() => ctx.mcp.server?.listening, 'local MCP ready');
      const bridge = spawn(process.execPath, [path.resolve(__dirname, '..'), '--mcp'], {
        stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true,
      });
      try {
        let output = '';
        bridge.stdout.on('data', (data) => { output += data; });
        bridge.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' }) + '\n');
        await waitFor(() => output.includes('murshid-mcp') || bridge.exitCode !== null, 'local MCP handshake');
        assert.equal(JSON.parse(output.trim()).result.serverInfo.name, 'murshid-mcp');
      } finally {
        bridge.stdin.end();
        if (bridge.exitCode == null) bridge.kill();
        ctx.settings.set('mcpEnabled', false);
      }
      console.log('Workspace integration smoke passed');
    } catch (error) {
      console.error(error);
      process.exitCode = 1;
    } finally {
      server.close();
      setTimeout(() => app.exit(process.exitCode || 0), 50);
    }
  })();
});
