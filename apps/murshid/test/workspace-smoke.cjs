'use strict';

// Run under Electron with MURSHID_PROFILE pointing to a fresh temporary directory.
const assert = require('node:assert/strict');
const http = require('node:http');
const { app } = require('electron');

app.commandLine.appendSwitch('host-resolver-rules', 'MAP public.example 127.0.0.1');

const server = http.createServer((_req, res) => {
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

      await w.ui.executeJavaScript("document.getElementById('choose-arc').click()");
      await waitFor(
        () => w.ui.executeJavaScript("document.getElementById('layout-banner').hidden && !document.getElementById('sidebar').hidden"),
        'Arc sidebar visible after choosing Arc',
      );
      await waitFor(() => w.activeTab && w.activeTab.view.getBounds().x > 100, 'Arc sidebar shifts content bounds');

      const original = w.addTab({ url: base + '/original', active: true });
      await waitFor(() => original.url === base + '/original' && !original.wc.isLoading(), 'original loaded');
      const enterAddress = async (url) => {
        await waitFor(() => w.ui.executeJavaScript("document.activeElement.id === 'address'"), 'address focus');
        await w.ui.executeJavaScript(`(() => {
          const input = document.getElementById('address');
          input.value = ${JSON.stringify(url)};
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        })()`);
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

      // Switch back to Classic Chrome via Settings API (one-click switch behavior)
      ctx.commands.run.switchLayout(w);
      await waitFor(
        () => w.ui.executeJavaScript("document.getElementById('sidebar').hidden") && w.activeTab?.view.getBounds().x === 0,
        'Classic Chrome restores full-width bounds',
      );
      console.log('Arrangement picker and Chrome <-> Arc switch passed');

      // 2. Tab Groups via chrome.tabGroups bridge
      const t1 = w.addTab({ url: `${base}/group-a`, active: false });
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
      const incogWin = ctx.createWindow({ incognito: true, url: incogUrl });
      await waitFor(() => incogWin.uiReady && incogWin.activeTab && !incogWin.activeTab.wc.isLoading(), 'incognito tab loaded');
      assert.equal(incogWin.incognito, true);
      assert.equal(incogWin.sesIsPersistent(), false);
      const historyHasIncog = [...ctx.history.entries.values()].some((e) => e.url.includes('incognito-secret-path'));
      assert.equal(historyHasIncog, false, 'incognito navigation must not write history');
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
      await ctx.crx.askWebBrainPrompt(w, 'summarize this fixture page', { mode: 'ask' });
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
      await ctx.mcp.callTool('page_type', {
        tabId: fieldTab.id, selector: 'input[id="field"]', clear: true, text: 'new',
      });
      assert.equal(await fieldTab.wc.executeJavaScript("document.querySelector('#field').value"), 'new');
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
