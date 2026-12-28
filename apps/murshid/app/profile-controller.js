'use strict';

const { app, BrowserWindow, Menu, clipboard, dialog } = require('electron');
const { spawn } = require('node:child_process');
const path = require('node:path');
const i18n = require('./i18n');
const { ProfileStore, DEFAULT_PROFILE, profileArgument } = require('./profiles');
const { webBrainConfig, webBrainKey } = require('./profile-mcp');

function focusProfile(ctx) {
  const w = ctx.focusOrder.find(w => !w.incognito && !w.appMode && !w.win.isDestroyed()) || ctx.createWindow({});
  if (w.win.isMinimized()) w.win.restore();
  w.win.show();
  w.win.focus();
}

function pickProfile(profiles) {
  const win = new BrowserWindow({
    title: i18n.t('profiles.choose'), width: 420, height: 440, show: false,
    resizable: false, autoHideMenuBar: true,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false,
      partition: 'profile-picker', preload: path.join(__dirname, 'profile-picker.js') },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  return new Promise(resolve => {
    win.once('closed', () => resolve(null));
    win.webContents.ipc.once('select-profile', (event, id) => {
      if (event.senderFrame === win.webContents.mainFrame && profiles.some(p => p.id === id)) resolve(id);
      win.close();
    });
    win.loadFile(path.join(__dirname, 'profile-picker.html')).then(() => {
      win.webContents.send('profile-list', {
        profiles, dir: i18n.dir(), title: i18n.t('profiles.choose'), cancel: i18n.t('profiles.cancel'),
      });
      win.show();
    }).catch(() => win.destroy());
  });
}

class ProfileController {
  constructor(root = app.getPath('userData'), argv = process.argv) {
    this.explicit = profileArgument(argv);
    this.id = this.explicit || 'default';
    this.current = { ...DEFAULT_PROFILE, running: true, archived: false };
    this.root = root;
    this.store = null;
    this.disabled = false;
    try {
      // Preserve the legacy disk layout until the first profile change.
      if (!ProfileStore.exists(root)) {
        if (this.id !== 'default') throw new Error('Unknown profile');
        return;
      }
      this.store = new ProfileStore(this.root);
      if (this.id !== 'default') {
        const dir = this.store.directory(this.id);
        app.setPath('userData', dir);
        app.setPath('sessionData', dir);
      }
    } catch (error) {
      this.unavailable(error);
    }
  }

  unavailable(error) {
    // A damaged or locked index must never prevent opening the original data.
    // A named launch must never silently open another account.
    this.store?.close();
    this.store = null;
    this.disabled = true;
    if (this.id !== 'default') throw error;
    console.warn('[murshid] profile management unavailable:', error.message);
  }

  choose(profiles) {
    return pickProfile(profiles);
  }

  async start(hasDestinations, pendingUrls = []) {
    if (!this.store) return true;
    try {
      const mode = !this.explicit && !hasDestinations ? this.store.startup : 'default';
      const failed = new Set();
      let choose = mode === 'picker';
      if (mode === 'restore') {
        const ids = this.store.reopenIds();
        for (const id of ids) {
          if (id !== 'default') {
            try { await this.launch(id); } catch (err) {
              failed.add(id);
              this.showError(err);
            }
          }
        }
        // If all requested profiles are missing, offer recovery without
        // opening an unrequested account or exiting on every restart.
        if (ids.length && !ids.includes('default')) {
          if (failed.size < ids.length) return false;
          choose = true;
        }
      }
      while (choose) {
        const id = await this.choose(this.store.list().filter(p => !p.archived && !failed.has(p.id)));
        if (!id) return false;
        if (id === 'default') break;
        try {
          // An OS link may have arrived while the picker was visible.
          await this.launch(id, pendingUrls);
          return false;
        } catch (err) {
          failed.add(id);
          this.showError(err);
        }
      }
      this.current = this.store.claim(this.id);
    } catch (err) {
      this.unavailable(err);
    }
    return true;
  }

  finish(reopen) {
    if (!this.store) return;
    try {
      this.store.release(this.id, reopen);
    } catch (err) {
      console.warn('[murshid] could not save profile state:', err.message);
    } finally {
      this.store.close();
      this.store = null;
    }
  }

  async launch(id, destinations = []) {
    if (!this.store) throw new Error('Unknown profile');
    this.store.directory(id);
    const args = process.defaultApp ? [path.resolve(__dirname, '..')] : [];
    // Forward only the destinations queued during the picker. Never inherit
    // the parent's command line, debugging flags or activation arguments.
    args.push('--profile-id=' + id, ...destinations);
    return new Promise((resolve, reject) => {
      const child = spawn(process.execPath, args, {
        detached: true, stdio: 'ignore', env: { ...process.env, MURSHID_PROFILE: this.root },
      });
      child.once('error', reject);
      child.once('spawn', () => { child.unref(); resolve(); });
    });
  }

  showError(error) {
    dialog.showErrorBox(i18n.t('profiles.title'), error.message);
  }

  menu(ctx, w) {
    let profiles;
    try {
      profiles = this.store?.list() || [this.current];
    } catch (error) {
      this.showError(error);
      return;
    }
    const items = profiles.filter(p => !p.archived).map(p => ({
      label: (p.icon ? p.icon + ' ' : '') + p.name.replaceAll('&', '&&'),
      type: 'radio', checked: p.id === this.id,
      click: () => {
        if (p.id === this.id) focusProfile(ctx);
        else this.launch(p.id).catch(err => this.showError(err));
      },
    }));
    if (items.length) items.push({ type: 'separator' });
    items.push({ label: i18n.t('profiles.manage'), click: () => w.addTab({ url: 'murshid://settings/#profiles' }) });
    Menu.buildFromTemplate(items).popup({ window: w.win });
  }

  async handle(ctx, action, payload = {}) {
    if (this.disabled) return { error: 'Profile management is unavailable.', profiles: [], currentId: this.id };
    let error;
    try {
      if (!this.store && ['create', 'edit', 'startup'].includes(action)) {
        this.store = new ProfileStore(this.root);
        this.current = this.store.claim(this.id);
      }
      const store = this.store;
      switch (action) {
        case 'list': break;
        case 'create': store.create(payload); break;
        case 'edit': store.edit(payload); break;
        case 'archive':
        case 'restore':
          if (!store) throw new Error('Unknown profile');
          store.archive(payload.id, action === 'archive');
          break;
        case 'startup': store.setStartup(payload.mode); break;
        case 'open':
          if (payload.id === this.id) focusProfile(ctx);
          else await this.launch(payload.id);
          break;
        case 'copyWebBrainConfig': clipboard.writeText(webBrainConfig(ctx)); break;
        case 'copyWebBrainKey': clipboard.writeText(webBrainKey(ctx)); break;
        default: throw new Error('Invalid profile action');
      }
    } catch (err) {
      error = err.message;
    }
    try {
      const profiles = this.store?.list() || [this.current];
      const current = profiles.find(p => p.id === this.id);
      if (!current) throw new Error('Current profile is missing');
      ctx.profile = this.current = current;
      ctx.refreshAllWindows();
      return { profiles, currentId: this.id, startup: this.store?.startup || 'default', error };
    } catch (err) {
      return { profiles: [], currentId: this.id, error: err.message };
    }
  }
}

module.exports = { ProfileController, focusProfile };
