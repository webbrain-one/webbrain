'use strict';

// Script for Murshid's own pages. window.murshid comes from app/pages/preload.js
// and exists only on murshid:// pages.

(() => {
  const api = window.murshid;
  const $ = (id) => document.getElementById(id);
  const page = document.body.dataset.page;
  // The page arrives translated (app/protocol.js); these are for what we fill in.
  const strings = api?.i18n?.strings || {};
  const t = (key, vars) => {
    const text = strings[key] ?? key;
    return vars ? text.replace(/\{(\w+)\}/g, (whole, name) => (name in vars ? String(vars[name]) : whole)) : text;
  };

  // New tab fallback ------------------------------------------------------------
  $('search')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = $('q').value.trim();
    if (text) api?.navigate(text);
  });
  if ($('webbrain') && api) {
    api.info().then(({ webBrain, incognito }) => {
      $('webbrain').hidden = incognito || !webBrain;
      if ($('private-hint')) $('private-hint').hidden = !incognito;
      if (incognito) {
        for (const link of document.querySelectorAll('a[href="murshid://boost"], a[href="murshid://easel"]')) link.hidden = true;
      } else if (page === 'settings') {
        $('mcp-heading').hidden = $('mcp-panel').hidden = false;
        if (webBrain) {
          $('from-chrome').onclick = () => api.fromChrome();
          $('from-chrome-row').hidden = false;
        }
        setupProfiles(webBrain);
      }
    });
    $('webbrain').addEventListener('click', () => api.openWebBrain());
  }

  // Settings ----------------------------------------------------------------------
  function message(id, text = '') {
    const box = $(id);
    box.textContent = text;
    box.hidden = !text;
  }

  async function copyMcp(copy) {
    message('mcp-result');
    try {
      const result = await copy();
      message('mcp-result', result?.error || t(result ? 'profiles.copied' : 'profiles.error'));
    } catch {
      message('mcp-result', t('profiles.error'));
    }
  }

  function setupPrivacy() {
    const input = $('privacy-origin');
    const duration = $('privacy-duration');
    const form = $('privacy-form');
    const levels = $('privacy-levels').querySelectorAll('input');
    const render = (state) => {
      if (!state) return;
      $('privacy-controls').hidden = false;
      $('privacy-unavailable').hidden = state.rtcAvailable;
      for (const radio of levels) {
        radio.checked = radio.value === state.level;
        radio.disabled = !state.editable;
      }
      duration.querySelector('[value="saved"]').disabled = !state.canSave;
      if (!state.canSave) duration.value = 'temporary';
      const rows = [];
      for (const key of ['temporary', 'saved']) {
        for (const origin of state[key]) {
          const row = document.createElement('div');
          row.className = 'sub-item';
          const site = document.createElement('bdi');
          site.dir = 'ltr';
          site.textContent = origin;
          const status = document.createElement('small');
          status.textContent = t(`privacy.${key}`);
          const remove = document.createElement('button');
          remove.className = 'button';
          remove.textContent = t('page.settings.mcpForget');
          remove.setAttribute('aria-label', remove.textContent + ' ' + origin);
          remove.onclick = () => api.privacy('remove', origin).then(render);
          row.append(site, status, remove);
          rows.push(row);
        }
      }
      $('privacy-sites').replaceChildren(...rows);
    };
    const refresh = () => api.privacy().then(render);
    for (const radio of levels) {
      radio.onchange = () => api.privacy('level', radio.value).then(state => state ? render(state) : refresh());
    }
    input.oninput = () => input.setCustomValidity('');
    form.onsubmit = async event => {
      event.preventDefault();
      const state = await api.privacy(duration.value, input.value);
      if (!state) {
        input.setCustomValidity(t('privacy.invalid'));
        input.reportValidity();
        return;
      }
      form.reset();
      render(state);
    };
    // A website menu or a different Settings tab can change these while away.
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
    refresh();
  }

  function setupProfiles(webBrain) {
    const dialog = $('profile-editor');
    const name = $('profile-name');
    const color = $('profile-color');
    const icon = $('profile-icon');
    let editingId;
    let lastState;
    let request = 0;

    function avatar(node, profile) {
      node.style.backgroundColor = profile.color;
      node.textContent = profile.icon || Array.from(profile.name.trim())[0]?.toLocaleUpperCase(api.i18n.locale) || 'M';
    }

    function preview() {
      avatar($('profile-preview'), { name: name.value, color: color.value, icon: icon.value });
      $('profile-save').disabled = !name.value.trim();
    }

    function edit(profile) {
      editingId = profile?.id;
      $('profile-title').textContent = t(profile ? 'profiles.edit' : 'profiles.add');
      message('profile-form-error');
      name.value = profile?.name || '';
      color.value = profile?.color || '#9e1b2b';
      if (profile?.icon && !Array.from(icon.options).some(option => option.value === profile.icon)) {
        icon.add(new Option(profile.icon));
      }
      icon.value = profile?.icon || '';
      preview();
      dialog.showModal();
      name.select();
    }

    function profileRow(profile, currentId) {
      const row = document.createElement('div');
      row.className = 'row profile-item';
      row.dataset.profileId = profile.id;
      const badge = document.createElement('span');
      badge.className = 'profile-avatar';
      badge.ariaHidden = 'true';
      avatar(badge, profile);
      const label = document.createElement('div');
      label.className = 'k';
      const title = document.createElement('bdi');
      title.textContent = profile.name;
      label.append(title);
      const current = profile.id === currentId;
      const status = profile.archived ? 'archived' : current ? 'current' : profile.running ? 'running' : '';
      if (status) {
        const small = document.createElement('small');
        small.textContent = t(`profiles.${status}`);
        label.append(small);
      }
      row.append(badge, label);
      const actions = document.createElement('div');
      actions.className = 'actions compact';
      const add = (action, caption, onClick) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'button';
        btn.dataset.action = action;
        btn.textContent = t(caption);
        btn.setAttribute('aria-label', btn.textContent + ' · ' + profile.name);
        btn.addEventListener('click', async () => {
          if (onClick) return onClick();
          if (action === 'archive' && !window.confirm(t('profiles.archiveConfirm', { name: profile.name }))) return;
          btn.disabled = true;
          await update(action, { id: profile.id });
          btn.disabled = false;
        });
        actions.append(btn);
        return btn;
      };
      if (profile.archived) {
        add('restore', 'profiles.restore');
      } else {
        if (!current) add('open', profile.running ? 'profiles.switch' : 'profiles.open');
        add('edit', 'profiles.edit', () => edit(profile));
        if (profile.id !== 'default' && !current) {
          const archive = add('archive', 'profiles.archive');
          archive.disabled = profile.running;
          if (profile.running) archive.title = t('profiles.closeFirst');
        }
      }
      row.append(actions);
      return row;
    }

    async function update(action = 'list', data) {
      const serial = ++request;
      const state = await api.profiles(action, data).catch(() => ({ error: t('profiles.error') }));
      if (!state || serial !== request) return false;
      const errorBox = dialog.open ? 'profile-form-error' : 'profile-error';
      message(errorBox, state.error);
      const current = state.profiles?.find(p => p.id === state.currentId);
      $('profile-add').disabled = $('profile-startup').disabled = !current;
      if (!current) {
        $('profiles').hidden = false;
        return false;
      }
      const { profiles, currentId, startup } = state;
      $('profile-startup').value = startup;
      if (lastState !== JSON.stringify(profiles)) {
        lastState = JSON.stringify(profiles);
        $('profile-list').replaceChildren(...profiles.map(p => profileRow(p, currentId)));
        $('mcp-profile').textContent = current.name;
        $('profile-bridge').hidden = !webBrain || !current.port;
        if (current.port) $('profile-bridge-url').textContent = `ws://127.0.0.1:${current.port}/extension`;
      }
      if ($('profiles').hidden) {
        $('profiles').hidden = false;
        if (location.hash === '#profiles') $('profiles').scrollIntoView();
      }
      return !state.error;
    }

    $('profile-add').addEventListener('click', () => edit());
    $('profile-cancel').addEventListener('click', () => dialog.close());
    $('profile-form').addEventListener('input', preview);
    $('profile-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!name.value.trim()) return;
      $('profile-save').disabled = true;
      const data = { name: name.value.trim(), color: color.value, icon: icon.value };
      if (editingId) data.id = editingId;
      if (await update(editingId ? 'edit' : 'create', data)) dialog.close();
      preview();
    });
    $('profile-startup').addEventListener('change', (event) => update('startup', { mode: event.target.value }));
    $('profile-mcp-copy').addEventListener('click', () => copyMcp(() => api.profiles('copyWebBrainConfig')));
    $('profile-key-copy').addEventListener('click', () => copyMcp(() => api.profiles('copyWebBrainKey')));
    // Another profile can rename a profile or close while this tab is in the background.
    window.addEventListener('focus', () => { if (!dialog.open) update(); });
    update();
  }

  if (page === 'settings' && api) {
    setupPrivacy();
    const count = new Intl.NumberFormat(api.i18n?.locale || 'en');
    const closed = $('recently-closed');
    const filter = $('archive-filter');
    let entries = [];
    let visitCount = 0;
    const renderClosed = () => {
      const query = filter.value.trim().toLowerCase();
      const matches = entries.filter(e => !query || e.title.toLowerCase().includes(query) || e.url.toLowerCase().includes(query));
      $('closed-count').textContent = '(' + count.format(matches.length) + ')';
      $('clear-history').disabled = !visitCount && !entries.length;
      $('archive-list').replaceChildren(...matches.map(entry => {
        const button = document.createElement('button');
        button.type = 'button';
        const title = document.createElement('span');
        title.dir = 'auto';
        title.textContent = entry.title || entry.url;
        const url = document.createElement('small');
        url.dir = 'ltr';
        url.textContent = entry.url;
        button.append(title, url);
        button.addEventListener('click', async () => {
          button.disabled = true;
          await api.restoreArchived(entry.id);
          await refreshClosed();
        });
        return button;
      }));
    };
    const refreshClosed = async () => {
      entries = await api.recentlyClosed() || [];
      renderClosed();
    };
    const showHistoryCount = (n) => {
      visitCount = n;
      $('history-count').textContent = n === 1
        ? t('page.settings.historyCountOne')
        : t('page.settings.historyCount', { count: count.format(n) });
      $('clear-history').disabled = !n && !entries.length;
    };

    const renderCustomLists = (list) => {
      const container = $('custom-lists-items');
      container.replaceChildren(...(list || []).map((entry) => {
        const row = document.createElement('div');
        row.className = 'sub-item';
        const toggle = document.createElement('input');
        toggle.type = 'checkbox';
        toggle.checked = entry.enabled !== false;
        toggle.addEventListener('change', () => api.adblockToggleList(entry.url, toggle.checked).then(renderCustomLists));
        const label = document.createElement('span');
        label.dir = 'ltr';
        label.textContent = entry.url;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'button';
        del.textContent = '×';
        del.addEventListener('click', () => api.adblockRemoveList(entry.url).then(renderCustomLists));
        row.append(toggle, label, del);
        return row;
      }));
    };

    const renderMcpClients = (clients) => {
      const container = $('mcp-clients-list');
      const entries = Object.entries(clients || {});
      container.replaceChildren(...entries.map(([name, info]) => {
        const row = document.createElement('div');
        row.className = 'sub-item';
        const label = document.createElement('span');
        label.textContent = `${name} (${info.decision === 'allow' ? t('permission.allow') : t('permission.block')})`;
        const forget = document.createElement('button');
        forget.type = 'button';
        forget.className = 'button';
        forget.textContent = t('page.settings.mcpForget');
        forget.addEventListener('click', () => api.mcpForgetClient(name).then(renderMcpClients));
        row.append(label, forget);
        return row;
      }));
    };

    const showResearch = (blood) => {
      if (!blood) return;
      $('research').hidden = false;
      $('blood-version').textContent = blood.version || t('page.settings.bloodUnavailable');
      const form = $('blood-form');
      form.hidden = !blood.version;
      const input = $('blood-origin');
      let sessionSites = blood.sessionSites;
      const renderSites = sites => {
        $('blood-sites').replaceChildren(...sites.map(origin => {
          const row = document.createElement('div');
          row.className = 'sub-item';
          const site = document.createElement('span');
          site.dir = 'ltr';
          site.textContent = origin;
          const receipt = document.createElement('small');
          receipt.setAttribute('role', 'status');
          receipt.dir = 'auto';
          site.append(receipt);
          const session = document.createElement('label');
          session.className = 'blood-session';
          const toggle = document.createElement('input');
          toggle.type = 'checkbox';
          toggle.checked = sessionSites.includes(origin);
          toggle.addEventListener('change', async () => {
            toggle.disabled = true;
            const updated = await api.bloodSession(origin, toggle.checked).catch(() => null);
            if (updated) sessionSites = updated;
            toggle.checked = sessionSites.includes(origin);
            receipt.textContent = '';
            toggle.disabled = false;
          });
          session.append(toggle, t('blood.session'));
          const preview = document.createElement('button');
          preview.className = 'button';
          preview.textContent = t('page.settings.bloodTest');
          preview.addEventListener('click', async () => {
            preview.disabled = true;
            receipt.textContent = '…';
            const page = await api.bloodPreview(origin).catch(() => null);
            receipt.textContent = page
              ? [page.title, t('page.settings.bloodRead', { count: count.format(page.length) })].filter(Boolean).join(' · ')
              : t('page.settings.bloodFailed');
            preview.disabled = false;
          });
          const remove = document.createElement('button');
          remove.className = 'button';
          remove.textContent = t('page.settings.mcpForget');
          remove.addEventListener('click', async () => {
            const updated = await api.bloodSite(origin, false);
            if (updated) {
              sessionSites = sessionSites.filter(site => updated.includes(site));
              renderSites(updated);
            }
          });
          row.append(site);
          if (blood.version) row.append(session, preview);
          row.append(remove);
          return row;
        }));
      };
      renderSites(blood.sites);
      if (!blood.version) return;
      input.addEventListener('input', () => input.setCustomValidity(''));
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const sites = await api.bloodSite(input.value.trim(), true);
        if (!sites) {
          input.setCustomValidity(t('page.settings.bloodInvalid'));
          input.reportValidity();
          return;
        }
        renderSites(sites);
        form.reset();
      });
    };

    api.settings().then(({ values, searchEngines, languages, historyCount, mcpSocketPath, blood }) => {
      showResearch(blood);
      $('auto-archive').checked = values.autoArchive;
      $('auto-archive').addEventListener('change', () => api.setSetting('autoArchive', $('auto-archive').checked));
      $('tab-sleep').checked = values.tabSleeping !== false;
      $('tab-sleep').addEventListener('change', () => api.setSetting('tabSleeping', $('tab-sleep').checked));
      $('restore-session').checked = Boolean(values.restoreLastSession);
      $('restore-session').addEventListener('change', () => api.setSetting('restoreLastSession', $('restore-session').checked));

      const language = $('language');
      for (const entry of languages || []) {
        const option = document.createElement('option');
        option.value = entry.id;
        option.lang = entry.lang;
        option.textContent = entry.name;
        language.append(option);
      }
      language.value = values.language || 'auto';
      language.addEventListener('change', () => api.setSetting('language', language.value));
      const suggest = $('suggest');
      suggest.checked = Boolean(values.searchSuggestions);
      suggest.addEventListener('change', () => api.setSetting('searchSuggestions', suggest.checked));
      if (historyCount != null) {
        $('history-row').hidden = false;
        showHistoryCount(historyCount);
        closed.hidden = false;
        filter.addEventListener('input', renderClosed);
        closed.addEventListener('toggle', () => {
          if (closed.open) {
            refreshClosed();
            filter.focus({ preventScroll: true });
          } else {
            filter.value = '';
          }
        });
        window.addEventListener('focus', () => { if (closed.open) refreshClosed(); });
        if (location.hash === '#recently-closed' || location.hash === '#history-row') {
          closed.open = location.hash === '#recently-closed';
          requestAnimationFrame(() => $('history-row').scrollIntoView({ block: 'center' }));
        }
        $('clear-history').addEventListener('click', () => {
          if (!window.confirm(t('page.settings.clearHistoryConfirm'))) return;
          api.clearHistory().then(n => {
            entries = [];
            showHistoryCount(n);
            renderClosed();
          });
        });
      }
      const select = $('engine');
      for (const engine of searchEngines) {
        const option = document.createElement('option');
        option.value = engine.id;
        option.textContent = engine.name;
        select.append(option);
      }
      select.value = values.searchEngine;
      select.addEventListener('change', () => api.setSetting('searchEngine', select.value));
      const updates = $('check-updates');
      updates.checked = values.checkUpdates !== false;
      updates.addEventListener('change', () => api.setSetting('checkUpdates', updates.checked));
      const companion = $('companion');
      companion.checked = Boolean(values.startCompanion);
      companion.addEventListener('change', () => api.setSetting('startCompanion', companion.checked));
      const asChrome = $('as-chrome');
      asChrome.checked = Boolean(values.identifyAsChrome);
      asChrome.addEventListener('change', () => api.setSetting('identifyAsChrome', asChrome.checked));
      const persistSession = $('persist-session');
      persistSession.checked = values.persistBrowserSession !== false;
      persistSession.addEventListener('change', () => api.setSetting('persistBrowserSession', persistSession.checked));

      $('https-only').checked = Boolean(values.httpsOnly);
      $('https-only').addEventListener('change', () => api.setSetting('httpsOnly', $('https-only').checked));
      const adblock = $('adblock');
      adblock.checked = values.adblock !== false;
      adblock.addEventListener('change', () => api.setSetting('adblock', adblock.checked));
      const adblockMode = $('adblock-mode');
      adblockMode.value = values.adblockMode || 'standard';
      adblockMode.addEventListener('change', () => api.setSetting('adblockMode', adblockMode.value));

      renderCustomLists(values.adblockCustomLists);
      $('custom-list-form').addEventListener('submit', (event) => {
        event.preventDefault();
        const url = $('custom-list-url').value.trim();
        if (!url) return;
        $('custom-list-add').disabled = true;
        api.adblockAddList(url).then((list) => {
          $('custom-list-url').value = '';
          renderCustomLists(list);
        }).catch(() => {}).finally(() => { $('custom-list-add').disabled = false; });
      });

      const customRules = $('custom-rules');
      customRules.value = values.adblockCustomRules || '';
      let rulesTimer = null;
      const saveRules = () => {
        if (!rulesTimer) return;
        clearTimeout(rulesTimer);
        rulesTimer = null;
        api.setSetting('adblockCustomRules', customRules.value);
      };
      customRules.addEventListener('input', () => {
        clearTimeout(rulesTimer);
        rulesTimer = setTimeout(saveRules, 400);
      });
      customRules.addEventListener('change', saveRules);
      window.addEventListener('pagehide', saveRules);

      $('mcp-enabled').checked = Boolean(values.mcpEnabled);
      $('mcp-enabled').addEventListener('change', () => api.setSetting('mcpEnabled', $('mcp-enabled').checked));
      $('mcp-js').checked = Boolean(values.mcpAllowJs);
      $('mcp-js').addEventListener('change', () => api.setSetting('mcpAllowJs', $('mcp-js').checked));
      $('mcp-history').checked = Boolean(values.mcpAllowHistory);
      $('mcp-history').addEventListener('change', () => api.setSetting('mcpAllowHistory', $('mcp-history').checked));
      $('mcp-socket').textContent = mcpSocketPath || '';
      renderMcpClients(values.mcpApprovedClients);
      $('mcp-copy-cli').addEventListener('click', () => copyMcp(() => api.mcpCopyConfig('cli')));
      $('mcp-copy-json').addEventListener('click', () => copyMcp(() => api.mcpCopyConfig('json')));
      $('mcp-clear-clients').addEventListener('click', () => api.mcpClearClients().then(renderMcpClients));
    });
    $('open-companion').addEventListener('click', () => api.companion());
  }

  // Updates --------------------------------------------------------------------------
  if (page === 'updates' && api) {
    const render = (state) => {
      if (!state) return;
      $('installed-version').textContent = state.installedVersion;
      const status = ['idle', 'checking', 'current', 'available', 'downloading', 'ready', 'installing', 'error', 'unsupported', 'opened'].includes(state.status) ? state.status : 'error';
      $('update-status').textContent = t(`page.updates.${status}`, { version: status === 'current' ? state.installedVersion : state.latestVersion || state.installedVersion });
      $('update-hint').textContent = t(state.native ? 'page.updates.native' : 'page.updates.manual');
      $('check-update').disabled = ['checking', 'downloading', 'ready', 'installing'].includes(status);
      $('download-update').hidden = status !== 'available';
      $('install-update').hidden = status !== 'ready';
    };
    const act = async (call) => {
      try { render(await call()); } catch { $('update-status').textContent = t('page.updates.error'); }
    };
    $('check-update').addEventListener('click', () => act(() => api.checkUpdates()));
    $('download-update').addEventListener('click', () => act(() => api.downloadUpdate()));
    $('install-update').addEventListener('click', () => act(() => api.installUpdate()));
    act(async () => {
      const state = await api.updateStatus();
      return ['idle', 'error', 'current', 'unsupported'].includes(state?.status) ? api.checkUpdates() : state;
    });
    const timer = setInterval(() => { if (!document.hidden) act(() => api.updateStatus()); }, 1000);
    window.addEventListener('pagehide', () => clearInterval(timer), { once: true });
  }

  // About ----------------------------------------------------------------------------
  if (page === 'about' && api) {
    api.info().then((info) => {
      const set = (key, value) => {
        const el = document.querySelector(`[data-k="${key}"]`);
        if (el) el.textContent = value;
      };
      set('version', info.version);
      set('chrome', info.chrome);
      set('blood', info.blood || t('page.settings.bloodUnavailable'));
      set('electron', info.electron);
      set('platform', info.platform);
      set('profile', info.profile);
      set('userAgent', info.userAgent);
      set('webBrain', info.webBrain ? `${info.webBrain.version} (${info.webBrain.id})` : t('page.about.notInBuild'));
      const c = info.companion;
      set('companion', c.running
        ? t('page.about.companionRunning', { address: `127.0.0.1:${c.port}` })
        : c.found ? t('page.about.companionStopped', { path: c.path }) : t('page.about.companionMissing'));
    });
  }

  // Load error & HTTPS-Only interstitial ---------------------------------------------
  if (page === 'error') {
    const params = new URLSearchParams(location.search);
    const url = params.get('url') || '';
    const mode = params.get('mode') || '';
    let host = url;
    try { host = new URL(url).host || url; } catch {}
    $('host').textContent = host || t('page.error.thePage');
    $('url').textContent = url;
    const description = params.get('description') || '';
    $('code').textContent = `${description} (${params.get('code') || '?'})`;
    if (mode === 'https') {
      const h1 = document.querySelector('h1');
      if (h1) h1.textContent = t('page.https.heading');
      const lede = document.querySelector('.lede');
      if (lede) lede.textContent = t('page.https.lede', { host: host || t('page.error.thePage') });
      $('continue-http').hidden = false;
      $('continue-http').addEventListener('click', () => {
        if (url) api?.allowHttpSite(url);
      });
    } else {
      // A plain-language reason for the common errors (page.error.ERR_* strings).
      const reason = /^ERR_[A-Z_]+$/.test(description) ? `page.error.${description}` : '';
      $('why').textContent = reason && strings[reason] ? strings[reason] : '';
    }
    $('retry').addEventListener('click', () => { if (url) api?.navigate(url); });
    // Go through the tab's new-page resolver, including the WebBrain override.
    $('new-tab').addEventListener('click', () => api?.navigate('murshid://newtab'));
  }

  // Boosts editor --------------------------------------------------------------------
  if (page === 'boost' && api) {
    const params = new URLSearchParams(location.search);
    let currentHost = params.get('host') || '';
    let zapped = [];

    const renderZapped = () => {
      const box = $('boost-zapped-list');
      box.replaceChildren(...zapped.map((sel, idx) => {
        const row = document.createElement('div');
        row.className = 'sub-item';
        const span = document.createElement('span');
        span.dir = 'ltr';
        span.textContent = sel;
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'button';
        del.textContent = '×';
        del.addEventListener('click', () => { zapped.splice(idx, 1); renderZapped(); });
        row.append(span, del);
        return row;
      }));
    };

    const loadHost = (host) => {
      currentHost = host;
      $('boost-host').value = host;
      if (!host) return;
      api.boostGet(host).then((b) => {
        $('boost-enabled').checked = b.enabled !== false;
        $('boost-css').value = b.css || '';
        $('boost-js').value = b.js || '';
        zapped = Array.isArray(b.zapped) ? [...b.zapped] : [];
        renderZapped();
      });
    };

    const refreshList = () => {
      api.boostList().then((list) => {
        const container = $('boost-saved-list');
        container.replaceChildren(...(list || []).map((b) => {
          const row = document.createElement('div');
          row.className = 'row';
          const label = document.createElement('span');
          label.className = 'k';
          label.dir = 'ltr';
          label.textContent = `${b.host}${b.enabled ? '' : ' (off)'}`;
          const edit = document.createElement('button');
          edit.type = 'button';
          edit.className = 'button';
          edit.textContent = t('page.boost.edit');
          edit.addEventListener('click', () => loadHost(b.host));
          row.append(label, edit);
          return row;
        }));
      });
    };

    $('boost-save').addEventListener('click', () => {
      const host = $('boost-host').value.trim();
      if (!host) return;
      api.boostSave({
        host,
        enabled: $('boost-enabled').checked,
        css: $('boost-css').value,
        js: $('boost-js').value,
        zapped,
      }).then(() => refreshList());
    });
    $('boost-delete').addEventListener('click', () => {
      const host = $('boost-host').value.trim();
      if (!host) return;
      api.boostRemove(host).then(() => {
        $('boost-css').value = '';
        $('boost-js').value = '';
        zapped = [];
        renderZapped();
        refreshList();
      });
    });

    if (currentHost) loadHost(currentHost);
    refreshList();
  }

  // Easels canvas --------------------------------------------------------------------
  if (page === 'easel' && api) {
    const params = new URLSearchParams(location.search);
    let activeEasel = null;
    let drawingMode = false;
    let activeStroke = null;
    const canvas = $('easel-canvas');
    const ctx2d = canvas.getContext('2d');
    const itemsRoot = $('easel-items');
    const save = $('easel-save');
    const title = $('easel-title');
    const dialog = $('easel-dialog');
    const name = $('easel-name');
    const create = $('easel-create');
    const notes = $('easel-notes');
    const notesText = $('easel-notes-text');
    const notesError = $('easel-notes-error');
    const notesDetails = notes.querySelector('details');
    const copyNotes = $('easel-copy-notes');
    let revision = 0;
    let unsaved = false;
    const showNotes = text => {
      if (unsaved || typeof text !== 'string') return;
      notes.hidden = false;
      if (!notesText.value.trim() && text.trim()) notesDetails.open = true;
      if (notesText.value !== text) notesText.value = text;
      copyNotes.hidden = !text.trim();
    };
    const writeNotes = async () => {
      const current = ++revision;
      unsaved = true;
      copyNotes.hidden = !notesText.value.trim();
      const saved = await api.easelWriteNotes(notesText.value).catch(() => false);
      if (revision !== current) return;
      unsaved = !saved;
      notesError.hidden = saved;
      if (!saved) notesDetails.open = true;
    };
    notesText.addEventListener('input', writeNotes);
    $('easel-notes-retry').addEventListener('click', writeNotes);
    const notesReady = api.easelWatchNotes?.(showNotes).then(showNotes).catch(() => {});
    const key = text => text.trim().normalize('NFKC').toLowerCase();
    const valid = (text, id) => key(text) && !/^(untitled|workspace)\s+easel$/.test(key(text)) &&
      !Array.from($('easel-select').options).some(o => o.value !== id && key(o.textContent) === key(text));
    let dirty = false;
    let timer;
    let pending;
    const checkTitle = () => {
      const ok = activeEasel && valid(title.value, activeEasel.id);
      $('easel-title-error').hidden = !activeEasel || Boolean(ok);
      save.disabled = !dirty || !ok;
      return ok;
    };
    const markChanged = () => {
      dirty = true;
      clearTimeout(timer);
      if (checkTitle()) timer = setTimeout(saveEasel, 700);
    };
    const saveEasel = async () => {
      clearTimeout(timer);
      if (pending && !await pending) return false;
      if (!activeEasel || !dirty) return true;
      if (!checkTitle()) return false;
      const board = activeEasel;
      dirty = false;
      save.disabled = true;
      pending = api.easelSave(board.id, { title: title.value.trim(), items: board.items, strokes: board.strokes })
        .then(saved => {
          if (!saved) {
            dirty = true;
            $('easel-title-error').hidden = false;
            return false;
          }
          const option = Array.from($('easel-select').options).find(o => o.value === board.id);
          board.title = saved.title;
          if (option) option.textContent = saved.title;
          if (!dirty) title.value = saved.title;
          return true;
        }).catch(() => {
          dirty = true;
          checkTitle();
          return false;
        }).finally(() => { pending = null; });
      return pending;
    };
    save.addEventListener('click', saveEasel);
    $('easel-title').addEventListener('input', markChanged);
    window.addEventListener('pagehide', saveEasel);

    const redrawStrokes = () => {
      // Ink and cards share CSS pixel coordinates, even in a narrow Arc tab.
      if (canvas.width !== canvas.clientWidth) canvas.width = canvas.clientWidth;
      if (canvas.height !== canvas.clientHeight) canvas.height = canvas.clientHeight;
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      ctx2d.strokeStyle = '#a87a22';
      ctx2d.lineWidth = 2.5;
      ctx2d.lineCap = 'round';
      ctx2d.lineJoin = 'round';
      for (const stroke of activeEasel?.strokes || []) {
        if (!Array.isArray(stroke) || stroke.length < 2) continue;
        ctx2d.beginPath();
        ctx2d.moveTo(stroke[0][0], stroke[0][1]);
        for (let i = 1; i < stroke.length; i += 1) ctx2d.lineTo(stroke[i][0], stroke[i][1]);
        ctx2d.stroke();
      }
    };
    new ResizeObserver(redrawStrokes).observe(canvas);

    const renderItems = () => {
      // The store keeps at most 250 cards. Don't offer to copy one it would drop.
      copyNotes.disabled = activeEasel.items.length >= 250;
      itemsRoot.replaceChildren(...(activeEasel?.items || []).map((item) => {
        const card = document.createElement('div');
        card.className = 'easel-card';
        card.style.left = `${item.x}px`;
        card.style.top = `${item.y}px`;
        card.style.width = `${item.width || 240}px`;
        const head = document.createElement('div');
        head.className = 'easel-card-head';
        const kindLabel = document.createElement('span');
        kindLabel.textContent = item.url ? item.url.replace(/^https?:\/\//, '').slice(0, 30) : item.kind;
        const del = document.createElement('button');
        del.type = 'button';
        del.textContent = '×';
        del.addEventListener('click', () => {
          activeEasel.items = activeEasel.items.filter((x) => x.id !== item.id);
          markChanged();
          renderItems();
        });
        head.append(kindLabel, del);
        head.addEventListener('pointerdown', (e) => {
          if (e.target === del) return;
          const startX = e.clientX;
          const startY = e.clientY;
          const origX = item.x;
          const origY = item.y;
          const move = (ev) => {
            item.x = Math.max(0, origX + ev.clientX - startX);
            item.y = Math.max(0, origY + ev.clientY - startY);
            markChanged();
            card.style.left = `${item.x}px`;
            card.style.top = `${item.y}px`;
          };
          const up = () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
          };
          window.addEventListener('pointermove', move);
          window.addEventListener('pointerup', up);
        });
        card.append(head);
        if (item.kind === 'image' && item.src) {
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.text || '';
          card.append(img);
        } else {
          const ta = document.createElement('textarea');
          ta.dir = 'auto';
          ta.value = item.text || '';
          ta.addEventListener('input', () => { item.text = ta.value; markChanged(); });
          card.append(ta);
        }
        return card;
      }));
    };

    const loadEasel = async (id) => {
      let easel = id ? await api.easelGet(id) : null;
      if (!easel) {
        const list = await api.easelList();
        if (!list.length) {
          await notesReady;
          if (!notesText.value.trim() && !dialog.open) showNew();
          return;
        }
        easel = await api.easelGet(list[0].id);
      }
      activeEasel = easel;
      title.disabled = false;
      dirty = false;
      $('easel-capture-error').hidden = true;
      history.replaceState(null, '', '?id=' + encodeURIComponent(easel.id));
      $('easel-title').value = easel.title;
      const list = await api.easelList();
      const sel = $('easel-select');
      sel.replaceChildren(...list.map((e) => {
        const opt = document.createElement('option');
        opt.value = e.id;
        opt.textContent = e.title;
        return opt;
      }));
      sel.value = easel.id;
      checkTitle();
      redrawStrokes();
      renderItems();
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (!drawingMode || !activeEasel) return;
      const rect = canvas.getBoundingClientRect();
      activeStroke = [[Math.round(e.clientX - rect.left), Math.round(e.clientY - rect.top)]];
      activeEasel.strokes.push(activeStroke);
      markChanged();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!activeStroke) return;
      const rect = canvas.getBoundingClientRect();
      activeStroke.push([Math.round(e.clientX - rect.left), Math.round(e.clientY - rect.top)]);
      markChanged();
      redrawStrokes();
    });
    window.addEventListener('pointerup', () => { activeStroke = null; });
    window.addEventListener('pointercancel', () => { activeStroke = null; });

    $('easel-select').addEventListener('change', async () => {
      const id = $('easel-select').value;
      if (await saveEasel()) await loadEasel(id);
      else $('easel-select').value = activeEasel.id;
    });
    let noteForNewBoard = '';
    const showNew = (text = '') => {
      noteForNewBoard = text;
      name.value = '';
      create.disabled = true;
      $('easel-name-error').hidden = true;
      dialog.showModal();
      name.focus();
    };
    $('easel-new').addEventListener('click', async () => {
      if (await saveEasel()) showNew();
    });
    $('easel-cancel').addEventListener('click', () => dialog.close());
    name.addEventListener('input', () => {
      create.disabled = !valid(name.value);
      $('easel-name-error').hidden = !name.value.trim() || !create.disabled;
    });
    $('easel-form').addEventListener('submit', async event => {
      event.preventDefault();
      if (create.disabled) return;
      create.disabled = true;
      const board = await api.easelCreate(name.value.trim());
      if (!board) {
        $('easel-name-error').hidden = false;
        return;
      }
      const text = noteForNewBoard;
      dialog.close();
      await loadEasel(board.id);
      if (text) addNote(text);
    });
    dialog.addEventListener('close', () => { noteForNewBoard = ''; });
    const addNote = (text) => {
      if (!activeEasel) return;
      const index = activeEasel.items.length;
      activeEasel.items.push({
        id: `n-${Date.now()}`, kind: 'note', width: 240, text,
        x: 40 + (index % 4) * 30, y: 40 + (index % 3) * 30,
      });
      markChanged();
      renderItems();
      itemsRoot.lastElementChild.querySelector('textarea').focus();
    };
    $('easel-add-note').addEventListener('click', () => addNote(''));
    copyNotes.addEventListener('click', () => {
      if (!notesText.value.trim()) return;
      if (activeEasel) addNote(notesText.value);
      else showNew(notesText.value);
    });
    $('easel-capture').addEventListener('click', async () => {
      if (!activeEasel) return;
      const board = activeEasel;
      $('easel-capture').disabled = true;
      $('easel-capture-error').hidden = true;
      try {
        if (!checkTitle() || !await saveEasel()) return;
        const result = await api.easelCaptureTab(board.id);
        if (board !== activeEasel) return;
        if (result?.item) {
          // Keep edits made while the capture was in progress.
          board.items.push(result.item);
          renderItems();
        } else {
          $('easel-capture-error').hidden = false;
        }
      } catch {
        if (board === activeEasel) $('easel-capture-error').hidden = false;
      } finally {
        $('easel-capture').disabled = false;
      }
    });
    $('easel-draw-toggle').addEventListener('click', () => {
      drawingMode = !drawingMode;
      canvas.classList.toggle('drawing', drawingMode);
      $('easel-draw-toggle').classList.toggle('primary', drawingMode);
    });
    $('easel-clear-draw').addEventListener('click', () => {
      if (!activeEasel) return;
      activeEasel.strokes = [];
      markChanged();
      redrawStrokes();
    });

    loadEasel(params.get('id') || '').then(() => {
      if (params.has('new') && !dialog.open) showNew();
    });
  }
})();
