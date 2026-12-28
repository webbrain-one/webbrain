'use strict';

// Isolated capability experiment, never install over Murshid's listeners.
// This scratch non-persistent session belongs only to the hidden probe window.
const { lab } = require('./lab.cjs');

async function run() {
  const l = await lab();
  try {
    const p = await l.launch(l.profile(), { mode: 'off' });
    const result = await p.main(async ({ session, BrowserWindow }, { widget, a }) => {
      const ses = session.fromPartition('scratch-privacy');
      const win = new BrowserWindow({ show: false, webPreferences: { session: ses, sandbox: true } });
      const wc = win.webContents;
      const events = [];
      ses.webRequest.onBeforeSendHeaders((d, cb) => {
        const headers = d.requestHeaders;
        if (d.url.startsWith(widget) && d.resourceType !== 'mainFrame') {
          events.push({ type: d.resourceType, top: d.frame?.top?.url.startsWith(a),
            cookieInRequest: !!headers.Cookie, referrerInRequest: !!headers.Referer });
          for (const key of Object.keys(headers)) if (/^(cookie|referer)$/i.test(key)) delete headers[key];
        }
        cb({ requestHeaders: headers });
      });
      ses.webRequest.onHeadersReceived((d, cb) => {
        if (d.url.endsWith('/frame/a')) {
          const headers = d.responseHeaders;
          const key = Object.keys(headers).find(k => k.toLowerCase() === 'set-cookie');
          events.push({ cookieInResponse: !!key, top: d.frame?.top?.url.startsWith(a) });
          delete headers[key];
          cb({ responseHeaders: headers });
        } else cb({});
      });
      await wc.loadURL(widget + '/seed');
      await wc.loadURL(a + '/probe');
      await wc.executeJavaScript('new Promise(r=>{window.onmessage=r;const f=document.createElement("iframe");' +
        'f.src=' + JSON.stringify(widget + '/frame/a') + ';document.body.append(f)}).then(()=>true)');
      await wc.executeJavaScript('fetch(' + JSON.stringify(widget + '/echo') +
        ',{mode:"no-cors",credentials:"include"}).then(()=>true)');
      await wc.loadURL(widget + '/return');
      const policies = [];
      if (wc.setWebRTCIPHandlingPolicy && wc.getWebRTCIPHandlingPolicy) {
        for (const name of ['default_public_interface_only', 'disable_non_proxied_udp', 'default']) {
          wc.setWebRTCIPHandlingPolicy(name);
          policies.push(wc.getWebRTCIPHandlingPolicy());
        }
      }
      win.destroy();
      return { events, policies };
    }, l.sites);
    const wire = l.requests.filter(x => ['/frame/a', '/echo', '/return'].includes(x.url)).map(({ url, headers }) => ({
      url, account: Boolean(headers.cookie?.includes('account')), embed: Boolean(headers.cookie?.includes('embed')),
      referrer: Boolean(headers.referer),
    }));
    console.log(JSON.stringify({ ...p.info, ...result, wire }, null, 2));
  } finally { await l.finish(); }
}

run().catch(e => { console.error(e); process.exitCode = 1; });
