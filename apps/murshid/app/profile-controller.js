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
    this.current = DEFAULT_PROFILE;
    this.root = root;
    try {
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
    if (this.id !== 'default') throw error;
    console.warn('[murshid] profile management unavailable:', error.message);
  }

  async start(hasDestinations, pendingUrls = []) {
    if (!this.store) return true;
    try {
      const mode = !this.explicit && !hasDestinations ? this.store.startup : 'default';
      if (mode === 'picker') {
        const id = await pickProfile(this.store.list().filter(p => !p.archived));
        if (id !== 'default') {
          // An OS link may have arrived while the picker was visible.
          if (id) {
            try { await this.launch(id, pendingUrls); } catch (err) { this.showError(err); }
          }
          return false;
        }
      } else if (mode === 'restore') {
        const ids = this.store.reopenIds();
        for (const id of ids) {
          if (id !== 'default') {
            try { await this.launch(id); } catch (err) { this.showError(err); }
          }
        }
        // The launcher holds the original profile lock, but that profile
        // might have been closed deliberately during the previous session.
        if (ids.length && !ids.includes('default')) return false;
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

  launch(id, destinations = []) {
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
    const items = (this.store?.list() || []).filter(p => !p.archived).map(p => ({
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
    const store = this.store;
    if (!store) return { error: 'Profile management is unavailable.', profiles: [], currentId: this.id };
    let error;
    try {
      switch (action) {
        case 'list': break;
        case 'create': store.create(payload); break;
        case 'edit': store.edit(payload); break;
        case 'archive': store.archive(payload.id, true); break;
        case 'restore': store.archive(payload.id, false); break;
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
    const profiles = store.list();
    ctx.profile = this.current = profiles.find(p => p.id === this.id);
    ctx.refreshAllWindows();
    return { profiles, currentId: this.id, startup: store.startup, error };
  }
}

module.exports = { ProfileController, focusProfile };
