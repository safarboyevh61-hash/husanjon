// Local archive only. Pages read lightweight metadata without loading MP4 blobs.
export const OFFLINE_ARCHIVE_SHELL_CACHE = 'testuz-video-offline-shell-455';
const DB = 'testuz-video-arsiv', VERSION = 1;
const FILES = 'files', META = 'metadata';
const ROOT = new URL('./', import.meta.url);
const safeKey = key => {
  if (typeof key !== 'string' || !key || key.length > 180 || /[\u0000-\u001f\u007f]/u.test(key)) throw new TypeError('offline-key');
  return key;
};
let opening = null;
function openDb() {
  if (!globalThis.indexedDB) return Promise.reject(new Error('offline-storage-unavailable'));
  if (opening) return opening;
  opening = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(FILES)) db.createObjectStore(FILES);
      if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, {keyPath: 'key'});
    };
    req.onerror = () => reject(req.error || new Error('offline-storage-open'));
    req.onblocked = () => reject(new Error('offline-storage-blocked'));
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); opening = null; };
      db.onclose = () => { opening = null; };
      resolve(db);
    };
  }).catch(e => { opening = null; throw e; });
  return opening;
}
async function transact(stores, mode, action) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    tx.onabort = tx.onerror = () => reject(tx.error || new Error('offline-storage-write'));
    let getResult;
    tx.oncomplete = () => resolve(getResult?.());
    try { getResult = action(tx); }
    catch (e) { try { tx.abort(); } catch (_) {} reject(e); }
  });
}
function userMetadata(metadata) {
  if (metadata == null) return {};
  const str = JSON.stringify(metadata);
  if (!str || str.length > 20000) throw new TypeError('offline-metadata');
  const result = JSON.parse(str);
  if (!result || typeof result !== 'object' || Array.isArray(result)) throw new TypeError('offline-metadata');
  return result;
}
export async function putOfflineVideo(key, blob, {expectedBytes, expectedSha256, metadata}={}) {
  safeKey(key);
  if (!(blob instanceof Blob) || !blob.size) throw new TypeError('offline-video-blob');
  if (expectedBytes !== undefined && (!Number.isSafeInteger(expectedBytes) || expectedBytes !== blob.size)) throw new Error('offline-video-size-mismatch');
  if (expectedSha256 !== undefined) {
    if (!/^[a-f0-9]{64}$/i.test(expectedSha256) || !globalThis.crypto?.subtle) throw new Error('offline-video-checksum-unavailable');
    const digest = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', await blob.arrayBuffer()));
    const got = [...digest].map(x => x.toString(16).padStart(2, '0')).join('');
    if (got !== expectedSha256.toLowerCase()) throw new Error('offline-video-checksum-mismatch');
  }
  const record = {key, size: blob.size, mimeType: blob.type || 'video/mp4', savedAt: Date.now(), metadata: userMetadata(metadata)};
  await transact([FILES, META], 'readwrite', tx => {
    tx.objectStore(FILES).put(blob, key);
    tx.objectStore(META).put(record);
  });
  return record;
}
export async function getOfflineVideo(key) {
  safeKey(key);
  return transact([FILES, META], 'readonly', tx => {
    const data = tx.objectStore(FILES).get(key), meta = tx.objectStore(META).get(key);
    return () => {
      const blob = data.result, record = meta.result;
      if (!record || !(blob instanceof Blob) || record.size !== blob.size || !blob.size) return null;
      return {...record, blob};
    };
  });
}
export function listOfflineVideos() {
  return transact([META], 'readonly', tx => {
    const req = tx.objectStore(META).getAll();
    return () => req.result;
  });
}
export async function removeOfflineVideo(key) {
  safeKey(key);
  await transact([FILES, META], 'readwrite', tx => {
    tx.objectStore(FILES).delete(key);
    tx.objectStore(META).delete(key);
  });
}
export async function requestOfflinePersistence() {
  try {
    const s = globalThis.navigator?.storage;
    if (!s) return false;
    if (typeof s.persisted === 'function' && await s.persisted()) return true;
    return typeof s.persist === 'function' ? Boolean(await s.persist()) : false;
  } catch (_) { return false; }
}

// Constrain cached resources to the same app, its static archive entry points,
// and exact shipped script/data dependencies. Media stays in IndexedDB.
const SHELL_NAME = /^(?:index\.html|testuz-darslik-videolari\.html|testuz-geografiya-video-oflayn\.html|testuz-video455-(?:app|index)\.mjs|testuz-offline455\.mjs|testuz-video455\.css)$/;
export function canonicalOfflineShellKey(value) {
  const u = new URL(value, ROOT);
  if (u.origin !== ROOT.origin || !u.pathname.startsWith(ROOT.pathname) || u.username || u.password) throw new Error('offline-shell-outside-app');
  const name = u.pathname.slice(ROOT.pathname.length) || 'index.html';
  if (!SHELL_NAME.test(name)) throw new Error('offline-shell-unsupported');
  if (u.search && !u.pathname.endsWith('.html') && name !== 'index.html') throw new Error('offline-shell-query-unsupported');
  return new URL(name, ROOT).href;
}
export async function cacheOfflineShell(urls) {
  if (!globalThis.caches || !Array.isArray(urls) || !urls.length || urls.length > 40) throw new Error('offline-shell-unavailable');
  const keys = [...new Set(urls.map(canonicalOfflineShellKey))];
  const c = await caches.open(OFFLINE_ARCHIVE_SHELL_CACHE);
  const cached = [], failed = [];
  await Promise.all(keys.map(async key => {
    try {
      const res = await fetch(key, {cache:'reload', redirect:'error'});
      const contentType = res.headers.get('Content-Type') || '';
      const ext = new URL(key).pathname.split('.').at(-1);
      const types = {html:/^text\/html\b/i, mjs:/(?:application|text)\/(?:x-)?javascript\b/i, js:/(?:application|text)\/(?:x-)?javascript\b/i, json:/(?:application|text)\/(?:[a-z.+-]*\+)?json\b/i, css:/^text\/css\b/i};
      if (!res.ok || res.status !== 200 || res.type === 'opaque' || !types[ext]?.test(contentType)) throw new Error('offline-shell-http');
      await c.put(key, res);
      cached.push(key);
    } catch (_) {
      if (await c.match(key)) cached.push(key);
      else failed.push(key);
    }
  }));
  return {ready: failed.length === 0, cached, failed};
}
export async function ensureOfflineWorker({timeout=12000}={}) {
  try {
    const sw = globalThis.navigator?.serviceWorker;
    if (!sw) return false;
    const existing = await sw.getRegistration(ROOT.href);
    const reg = existing || await sw.register(new URL('sw.js', ROOT), {scope:ROOT.pathname});
    // When opened from a direct link the previous app shell might not yet
    // have discovered this release's service worker. Avoid navigating away.
    if (existing?.active && !existing.installing && !existing.waiting) reg.update().catch(() => {});
    const deadline = Date.now() + timeout;
    const probe = worker => new Promise(resolve => {
      if (!worker) { resolve(false); return; }
      const {port1, port2} = new MessageChannel();
      const timer = setTimeout(() => { port1.close(); resolve(false); }, 300);
      port1.onmessage = e => { clearTimeout(timer); port1.close(); resolve(e.data === OFFLINE_ARCHIVE_SHELL_CACHE); };
      try { worker.postMessage({t:'testuz-video-offline-ready'}, [port2]); }
      catch (_) { clearTimeout(timer); port1.close(); port2.close(); resolve(false); }
    });
    do {
      const controller = sw.controller;
      if (await probe(controller) && sw.controller === controller) return true;
      await new Promise(resolve => setTimeout(resolve, 180));
    } while (Date.now() < deadline);
    return false;
  } catch (_) { return false; }
}
