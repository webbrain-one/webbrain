'use strict';

const { ipcRenderer } = require('electron');
ipcRenderer.once('profile-list', (_event, { profiles, dir, title, cancel }) => {
  document.documentElement.dir = dir;
  document.title = document.querySelector('h1').textContent = title;
  const dismiss = document.getElementById('cancel');
  dismiss.textContent = cancel;
  dismiss.onclick = () => window.close();
  document.addEventListener('keydown', e => { if (e.key === 'Escape') window.close(); });
  for (const profile of profiles) {
    const row = document.createElement('button');
    const avatar = document.createElement('b');
    avatar.style.backgroundColor = profile.color;
    avatar.textContent = profile.icon || Array.from(profile.name)[0].toUpperCase();
    const label = document.createElement('span');
    label.textContent = profile.name;
    label.dir = 'auto';
    row.append(avatar, label);
    row.onclick = () => ipcRenderer.send('select-profile', profile.id);
    document.querySelector('main').append(row);
  }
  document.querySelector('main button')?.focus();
});
