// Real MV3 extension pages in two disposable browser profiles. The first-party
// approval UI below is a fixture. No third-party account or service is used.
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:https';
import { createHash, X509Certificate } from 'node:crypto';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const extension = resolve('src/chrome');
const site = 'https://movies.example.test';
const contexts = [];
let approved = false;

// A tab opened with tabs.create can navigate before Playwright attaches
// routing to it. Serve a real local fixture with a per-run certificate.
const folder = await mkdtemp(resolve(tmpdir(), 'murshid-sites-'));
let cert, key;
try {
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
    '-subj', '/CN=movies.example.test', '-keyout', 'key.pem', '-out', 'cert.pem'], { cwd: folder, stdio: 'ignore' });
  cert = await readFile(resolve(folder, 'cert.pem'));
  key = await readFile(resolve(folder, 'key.pem'));
} finally { await rm(folder, { recursive: true, force: true }); }
const spki = new X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' });
const pin = createHash('sha256').update(spki).digest('base64');
const server = createServer({ cert, key }, (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.host !== 'movies.example.test') return res.end('<title>Article</title>');
  const signedIn = req.headers.cookie === 'fixture=approved';
  if (req.url === '/approve' && signedIn && req.method === 'POST') {
    approved = true;
    return res.end('Done');
  }
  if (req.url === '/check') {
    if (approved) res.setHeader('Set-Cookie', 'fixture=new; Secure; HttpOnly; Path=/');
    return res.end(approved ? 'OK' : 'Waiting');
  }
  res.setHeader('Content-Type', 'text/html');
  res.end(`
      <title>Jellyfin</title><h1>Waiting</h1>
      <script>
        if (${signedIn} && location.hash === '#/quickconnect') {
          const button = document.createElement('button');
          button.textContent = 'Approve test session';
          button.onclick = () => fetch('/approve', { method: 'POST' });
          document.body.append(button);
        } else if (!${signedIn}) {
          const timer = setInterval(async () => {
            const state = await (await fetch('/check')).text();
            if (state === 'OK') {
              clearInterval(timer);
              document.querySelector('h1').textContent = 'Member';
            }
          }, 100);
        }
      </script>`);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

async function browser() {
  const ctx = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true, locale: 'en-US',
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`,
      `--host-resolver-rules=MAP *.example.test 127.0.0.1:${server.address().port},MAP * ~NOTFOUND`,
      `--ignore-certificate-errors-spki-list=${pin}`, '--no-proxy-server'],
  });
  contexts.push(ctx);
  ctx.setDefaultTimeout(10000);
  const worker = ctx.serviceWorkers()[0] || await ctx.waitForEvent('serviceworker');
  const url = new URL('/src/ui/murshid.html', worker.url()).href;
  const visit = async target => {
    const page = await ctx.newPage();
    await page.goto(target);
    return page;
  };
  return { ctx, visit, url };
}

try {
  const source = await browser();
  const dest = await browser();
  await source.ctx.addCookies([{ url: site, name: 'fixture', value: 'approved', httpOnly: true, secure: true }]);
  const original = await source.visit(site + '/web/index.html#!/home');
  await source.visit('https://news.example.test/article?invite=private');
  const sender = await source.visit(source.url);
  await sender.locator('#all').check();
  const data = await sender.locator('#drag').evaluate(el => {
    const dataTransfer = new DataTransfer();
    el.dispatchEvent(new DragEvent('dragstart', { dataTransfer }));
    return dataTransfer.getData('text/plain');
  });
  const [file] = await Promise.all([sender.waitForEvent('download'), sender.locator('#save').click()]);
  assert.equal(await readFile(await file.path(), 'utf8'), data);
  assert.deepEqual(JSON.parse(data).sites.sort(), [site + '/web/', 'https://news.example.test/']);
  const receiver = await dest.visit(dest.url + '?receive=tr');
  await receiver.locator('#drop').waitFor();
  assert.equal(await receiver.title(), 'Chrome’dan devam et');
  await receiver.locator('#file').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await receiver.locator('#status').waitFor();
  const before = dest.ctx.pages().length;
  await receiver.locator('#file').setInputFiles(await file.path());
  await receiver.locator('#review').waitFor();
  assert.equal(dest.ctx.pages().length, before);
  await receiver.locator('label').filter({ hasText: 'news.example.test' }).click();
  const [member] = await Promise.all([dest.ctx.waitForEvent('page'), receiver.locator('#open').click()]);
  await member.waitForURL(site + '/web/');
  assert.equal(dest.ctx.pages().length, before + 1);
  assert.equal((await dest.ctx.cookies(site)).length, 0);
  const [approval] = await Promise.all([source.ctx.waitForEvent('page'), sender.locator('#sites button').click()]);
  await approval.waitForURL(site + '/web/#/quickconnect');
  assert.equal(approved, false);
  await approval.getByRole('button', { name: 'Approve test session' }).click();
  await member.getByText('Member').waitFor();
  assert.equal((await dest.ctx.cookies(site))[0]?.value, 'new');
  assert.equal((await source.ctx.cookies(site))[0]?.value, 'approved');
  assert.equal(original.url(), site + '/web/index.html#!/home');
  await original.goto('https://other.example.test/');
  await sender.locator('#sites button').click();
  await sender.locator('#status').waitFor();
  assert.match(await sender.locator('#status').innerText(), /tab changed/);
  console.log('MV3 selection, file review, explicit site approval, separate sessions and stale source passed');
} finally {
  server.close();
  await Promise.all(contexts.map(ctx => ctx.close()));
}
