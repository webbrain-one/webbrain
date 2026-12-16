'use strict';

const api = window.murshidUI;
const i18n = api.i18n || { locale: 'en', dir: 'ltr', strings: {} };
document.documentElement.lang = i18n.locale;
document.documentElement.dir = i18n.dir;
const t = (key, vars) => {
  const text = i18n.strings[key] ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (w, k) => (k in vars ? String(vars[k]) : w)) : text;
};

const msg = document.getElementById('msg');
const stopBtn = document.getElementById('stop');
stopBtn.textContent = t('agent.stop');

api.on('murshid:toast', (payload) => {
  const agent = payload?.agentName || 'WebBrain';
  msg.textContent = t('agent.using', { agent });
});

stopBtn.addEventListener('click', () => api.invoke('stopAgents'));
