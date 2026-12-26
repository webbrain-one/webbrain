'use strict';

const api = window.murshidUI;
const i18n = api.i18n || { locale: 'en', dir: 'ltr', strings: {} };
document.documentElement.lang = i18n.locale;
document.documentElement.dir = i18n.dir;
const t = (key) => i18n.strings[key] ?? key;

const card = document.getElementById('card');
const header = document.getElementById('header');
const urlEl = document.getElementById('url');
const openBtn = document.getElementById('open');
const closeBtn = document.getElementById('close');

openBtn.textContent = t('peek.openTab');
closeBtn.setAttribute('aria-label', t('peek.close'));

api.on('murshid:peek', (payload) => {
  if (!payload?.card) return;
  const c = payload.card;
  card.style.left = `${c.x}px`;
  card.style.top = `${c.y}px`;
  card.style.width = `${c.width}px`;
  card.style.height = `${c.height}px`;
  header.style.height = `${c.headerHeight}px`;
  urlEl.textContent = payload.title ? `${payload.title} — ${payload.url}` : (payload.url || '');
});

openBtn.addEventListener('click', () => api.invoke('peekPromote'));
closeBtn.addEventListener('click', () => api.invoke('peekClose'));
document.body.addEventListener('click', (event) => {
  if (event.target === document.body) api.invoke('peekClose');
});
