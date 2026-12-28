'use strict';

// One user-opened, same-origin Blood window. Both the target and its
// storage sibling are new and have never loaded remote code. No renderer,
// extension or agent can choose a source, a destination or a script.
const { siteOrigin } = require('./index');

// An unresponsive source tab or blocked IDB transaction must not prevent
// ordinary cookie and localStorage sites from opening. Time out only reads.
async function optionalRead(read) {
  let timer;
  try {
    return await Promise.race([read(), new Promise(resolve => { timer = setTimeout(resolve, 1800); })]);
  } catch { return undefined; }
  finally { clearTimeout(timer); }
}

async function startTab(page, wc, current) {
  const { origin } = page.profile;
  // The hidden Chromium document has a different tab namespace. Use only
  // the original top frame and a fresh JS world, leaving DevTools alone.
  const code = `(() => {
    if (self !== top || self.origin !== ${JSON.stringify(origin)}) return null;
    const values = [];
    if (sessionStorage.length > 4096) return null;
    for (let i = 0; i < sessionStorage.length; ++i) {
      const key = sessionStorage.key(i);
      values.push([key, sessionStorage.getItem(key)]);
    }
    return values;
  })()`;
  const entries = await optionalRead(() => wc.executeJavaScriptInIsolatedWorld(983, [{ code }]));
  if (!current() || !Array.isArray(entries)) return;
  const storageId = { securityOrigin: origin, isLocalStorage: false };
  // Session storage belongs to the visible target, unlike localStorage.
  for (let i = 0; i < entries.length; i += 16) {
    await Promise.all(entries.slice(i, i + 16).map(([key, value]) =>
      page.call('DOMStorage.setDOMStorageItem', { storageId, key, value })));
  }
}

// Runs only in Chromium's inert, script-disabled storage document. Keep
// transactions read-only. A disappearing database must never be recreated.
// Skip an entire database if any part cannot round-trip through JSON.
async function readSite(origin) {
  if (self !== top || self.origin !== origin) return [];
  const encoder = new TextEncoder();
  const until = performance.now() + 1500;
  let remaining = 2 * 1024 * 1024;
  let records = 1024;
  function measure(row) {
    const seen = new WeakSet();
    const text = JSON.stringify(row, function (key, value) {
      const original = this[key];
      if (original && typeof original === 'object') {
        if (seen.has(original) || (Array.isArray(original)
          ? Object.keys(original).length !== original.length
          : Object.getPrototypeOf(original) !== Object.prototype)) throw Error();
        seen.add(original);
      }
      if (original === undefined || (typeof original === 'number' &&
          (!Number.isFinite(original) || Object.is(original, -0)))) throw Error();
      return value;
    });
    return encoder.encode(text).length;
  }

  function oneDatabase({ name, version }) {
    return new Promise(resolve => {
      const request = indexedDB.open(name);
      request.onupgradeneeded = () => request.transaction.abort();
      request.onerror = () => resolve(null);
      request.onsuccess = () => {
        const db = request.result;
        try {
          const names = Array.from(db.objectStoreNames);
          if (db.version !== version || !names.length || names.length > 32 || performance.now() > until) {
            return resolve(null);
          }
          const tx = db.transaction(names, 'readonly');
          const stores = [];
          let bytes = 0, count = 0;
          tx.onabort = () => resolve(null);
          tx.oncomplete = () => {
            try {
              const data = JSON.stringify({ name, version, stores });
              const size = encoder.encode(data).length;
              if (size > remaining) return resolve(null);
              remaining -= size;
              records -= count;
              const generated = stores.filter(store => store.autoIncrement).map(({ name, rows }) => ({
                name, count: rows.length,
                highest: rows.reduce((max, [key]) => typeof key === 'number' ? Math.max(max, key) : max, 0),
              }));
              resolve({ name, data, generated });
            } catch { resolve(null); }
          };
          for (const storeName of names) {
            const store = tx.objectStore(storeName);
            const { keyPath, autoIncrement } = store;
            if (store.indexNames.length > 64) return tx.abort();
            const indexes = Array.from(store.indexNames, name => {
              const { keyPath, unique, multiEntry } = store.index(name);
              return { name, keyPath, unique, multiEntry };
            });
            const rows = [];
            const descriptor = { name: storeName, keyPath, autoIncrement, indexes, rows };
            bytes += measure(descriptor);
            if (bytes > remaining) return tx.abort();
            stores.push(descriptor);
            // Count first so a large cache cannot consume the budget for
            // other databases by making us walk thousands of entries.
            const size = store.count();
            size.onsuccess = () => {
              count += size.result;
              if (count > records || performance.now() > until) return tx.abort();
              if (size.result) readRows(store, rows);
            };
          }
          function readRows(store, rows) {
            const cursor = store.openCursor();
            cursor.onsuccess = () => {
              if (!cursor.result) return;
              try {
                if (performance.now() > until) return tx.abort();
                const row = [cursor.result.primaryKey, cursor.result.value];
                bytes += measure(row);
                if (bytes > remaining) return tx.abort();
                rows.push(row);
                cursor.result.continue();
              } catch { tx.abort(); }
            };
          }
        } catch { resolve(null); }
        finally { db.close(); }
      };
    });
  }

  const result = [];
  for (const db of (await indexedDB.databases()).slice(0, 16)) {
    if (!records || remaining <= 0 || performance.now() > until) break;
    const data = await oneDatabase(db);
    if (data) result.push(data);
  }
  return result;
}

// Clearing records does not reset IndexedDB's key generator. Read its
// actual next value from Chromium without writing to the source. Reject a
// database as a unit if metadata is unavailable or inconsistent with its rows.
async function withGenerators(call, origin, databases, current) {
  const ready = [];
  for (const { name, data, generated } of databases) {
    if (!current()) return [];
    try {
      const generators = await Promise.all(generated.map(async store => {
        const { entriesCount, keyGeneratorValue } = await call('IndexedDB.getMetadata', {
          securityOrigin: origin, databaseName: name, objectStoreName: store.name,
        });
        if (entriesCount !== store.count || !Number.isSafeInteger(keyGeneratorValue) ||
            keyGeneratorValue <= store.highest) return null;
        return [store.name, keyGeneratorValue];
      }));
      if (!generators.includes(null)) ready.push({ data, generators });
    } catch { /* Leave this database out and continue with the others. */ }
  }
  return ready;
}

// Runs in Blood's storage sibling. Each new database and all of its rows
// commit in a single native version-change transaction. Never change an
// existing database, even if a target is accidentally reused.
async function initializeSite(origin, databases) {
  if (self !== top || self.origin !== origin || (await indexedDB.databases()).length) return false;
  for (const { data, generators } of databases) {
    const { name, version, stores } = JSON.parse(data);
    const nextKeys = new Map(generators);
    await new Promise(resolve => {
      const request = indexedDB.open(name, version);
      request.onupgradeneeded = event => {
        const tx = request.transaction;
        if (event.oldVersion !== 0) return tx.abort();
        try {
          for (const { name, keyPath, autoIncrement, indexes, rows } of stores) {
            const store = request.result.createObjectStore(name, { keyPath, autoIncrement });
            if (autoIncrement) {
              const next = nextKeys.get(name);
              if (!Number.isSafeInteger(next) || next < 1) return tx.abort();
              // Advance the empty store before creating indexes or adding
              // real records. The temporary key never leaves this transaction.
              if (next > 1) {
                const key = next - 1;
                if (keyPath === null) store.add({}, key);
                else store.add(keyPath.split('.').reduceRight((value, part) => ({ [part]: value }), key));
                store.delete(key);
              }
            }
            for (const index of indexes) store.createIndex(index.name, index.keyPath, index);
            for (const [key, value] of rows) {
              if (keyPath === null) store.add(value, key);
              else store.add(value);
            }
          }
        } catch { tx.abort(); }
      };
      request.onerror = () => resolve();
      request.onsuccess = () => { request.result.close(); resolve(); };
    });
  }
  return true;
}

// Blood needs a same-origin document for its native IndexedDB factory.
// Fulfill the single navigation locally. Block every other request, even
// a favicon. No site data enters HTML, executable source or a network URL.
async function storageDocument(page, { requestId, frameId, request, resourceType }) {
  const call = page.storage.blood.call;
  if (!page.openingStorage || resourceType !== 'Document' || frameId !== page.storageTarget ||
      request.method !== 'GET' || request.url !== page.storageURL) {
    return call('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
  }
  page.openingStorage = false;
  await call('Fetch.fulfillRequest', {
    requestId, responseCode: 200, responseHeaders: [
      { name: 'Content-Type', value: 'text/html' },
      { name: 'Content-Security-Policy', value: "default-src 'none'" },
      { name: 'Cache-Control', value: 'no-store' },
    ],
    body: Buffer.from('<!doctype html><title></title>').toString('base64'),
  });
}

async function isolated(call, frameId, fn, args) {
  const { executionContextId } = await call('Page.createIsolatedWorld', { frameId, worldName: 'murshid-site-storage' });
  const { result, exceptionDetails } = await call('Runtime.callFunctionOn', {
    executionContextId, functionDeclaration: fn.toString(), arguments: args.map(value => ({ value })),
    awaitPromise: true, returnByValue: true,
  });
  if (!exceptionDetails) return result?.value;
}

async function startDatabases(page, current) {
  const { origin } = page.profile;
  const { chromium, blood } = page.storage;
  const data = await optionalRead(async () => {
    const { frameTree } = await chromium.call('Page.getFrameTree');
    if (frameTree.frame.securityOrigin !== origin || !current()) return;
    const databases = await isolated(chromium.call, frameTree.frame.id, readSite, [origin]);
    if (databases?.length) return withGenerators(chromium.call, origin, databases, current);
  });
  if (!Array.isArray(data) || !data.length || !current()) return;
  await blood.call('Page.enable');
  await blood.call('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  page.storageURL = origin + '/';
  page.openingStorage = true;
  const { frameId, errorText } = await blood.call('Page.navigate', { url: page.storageURL });
  if (errorText || page.openingStorage || frameId !== page.storageTarget) throw Error('Storage unavailable');
  if (current() && !await isolated(blood.call, frameId, initializeSite, [origin, data])) {
    throw Error('Storage unavailable');
  }
  await blood.call('Page.navigate', { url: 'about:blank' });
  page.storageURL = null;
}

async function startSiteStorage(page, source) {
  const { origin, session } = page.profile;
  if (!session?.isPersistent() || siteOrigin(origin) !== origin || page.storage.origin !== origin) {
    throw Error('Regular site session required');
  }
  const wc = source?.();
  const current = () => wc && !wc.isDestroyed() && wc.session === session &&
    wc.mainFrame.origin === origin && source() === wc && !page.pipe.closed;
  if (!current()) return;
  await Promise.all([startTab(page, wc, current), startDatabases(page, current)]);
}

module.exports = { startSiteStorage, storageDocument };
