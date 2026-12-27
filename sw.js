/* TESTUZ — avval yangi tarmoq nusxasi, internet bo‘lmasa shu versiyaning nusxasi. */
const RELEASE = 485;
const CACHE = 'testuz-build-' + RELEASE;
const BASE = new URL(self.registration.scope);
const SHELL = new URL('index.html', BASE);
const JS_FILES = ['savollar.js', 'config.js', 'tz-1.js', 'tz-2.js', 'testuz-entry-guides.js', 'tz-3.js', 'tz-4.js',
  'tz-d1.js', 'tz-d2.js', 'tz-d3.js', 'tz-d4.js', 'testuz-dars.js'];
const CORE = [SHELL.href, new URL('testuz-back-485.js', BASE).href, new URL('testuz-launch-first-484.webp', BASE).href, new URL('testuz-launch-second-484.webp', BASE).href, ...['eslab-premium-408.css','eslab-brain-408.webp','eslab-horizon-408.webp'].map(path => new URL(path, BASE).href), new URL('testuz-pufakcha-banner-406.webp', BASE).href, new URL('testuz-direct-aurora-398.webp', BASE).href, new URL('testuz-fan-duel.html', BASE).href, new URL('testuz-fan-duel-art-401.webp', BASE).href, new URL('tz-duel-premium-405.svg', BASE).href, new URL('tz-duel-voice-407.mp3', BASE).href, new URL('testuz-race.html', BASE).href, new URL('testuz-race-banner-393.webp', BASE).href, new URL('testuz-bilim-bellashuvi-banner-480.webp', BASE).href, new URL('testuz-poyga-muqova-460.webp', BASE).href, new URL('testuz-salom-89.mp3', BASE).href, ...JS_FILES.map(name => new URL(name + '?v=' + (name === 'tz-1.js' ? 472 : name === 'tz-2.js' ? 473 : name === 'testuz-dars.js' ? 463 : name === 'testuz-entry-guides.js' ? 377 : 375), BASE).href)];
const isLocal = u => u.origin === BASE.origin && u.pathname.startsWith(BASE.pathname);
const isRemovedRace = u => isLocal(u) && /^testuz-car-race(?:[.-]|$)/i.test(u.pathname.slice(BASE.pathname.length));
const isShell = u => u.pathname === BASE.pathname || u.pathname === SHELL.pathname;
const VIDEO_OFFLINE_CACHE = 'testuz-video-offline-shell-455';
const VIDEO_OFFLINE_NAME = /^(?:index\.html|testuz-darslik-videolari\.html|testuz-geografiya-video-oflayn\.html|testuz-video455-(?:app|index)\.mjs|testuz-offline455\.mjs|testuz-video455\.css)$/;
function videoOfflineKey(u) {
  const name = u.pathname.slice(BASE.pathname.length) || 'index.html';
  if (!isLocal(u) || !VIDEO_OFFLINE_NAME.test(name) || (u.search && !name.endsWith('.html'))) return null;
  return new URL(name, BASE).href;
}
const isFresh = u => isShell(u) || /\.(?:html?|js|json)$/i.test(u.pathname);
function keyFor(u) {
  if (!isLocal(u) || isRemovedRace(u)) return null;
  if (isShell(u)) return SHELL.href;
  // Do not mix cache keys across releases or persist arbitrary query strings.
  return !u.search || /^\?v=\d+$/.test(u.search) ? u.href : null;
}
function cacheable(res) {
  return res.status === 200 && res.type === 'basic' && !res.redirected;
}
async function preload(values) {
  const c = await caches.open(CACHE);
  await Promise.all(values.map(async value => {
    try {
      const u = new URL(value, BASE);
      const key = keyFor(u);
      if (!key || (u.search && (isShell(u) || !/^\?v=\d+$/.test(u.search)))) return;
      const response = await fetch(u.href, {cache: 'no-store'});
      if (cacheable(response)) await c.put(key, response);
    } catch (_) { /* Individual offline resources are optional. */ }
  }));
}
self.addEventListener('install', e => {
  e.waitUntil(preload(CORE).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE && /^testuz-(?:v\d+|build-\d+)$/.test(k)).map(k => caches.delete(k)));
    const current = await caches.open(CACHE);
    const entries = await current.keys();
    await Promise.all(entries.filter(r => isRemovedRace(new URL(r.url))).map(r => current.delete(r)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => {
  if (e.data?.t === 'testuz-video-offline-ready' && e.ports[0]) {
    e.ports[0].postMessage(VIDEO_OFFLINE_CACHE);
    return;
  }
  if (e.data && e.data.t === 'yukla' && Array.isArray(e.data.u)) {
    e.waitUntil(preload(e.data.u.filter(x => typeof x === 'string').slice(0, 60)));
  }
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (!isLocal(u) || (r.method !== 'GET' && r.method !== 'HEAD') || r.headers.has('Range')) return;
  if (isRemovedRace(u)) {
    e.respondWith(Promise.resolve(new Response(null, {status: 410})));
    return;
  }
  const key = keyFor(u);
  if (r.method === 'GET' && key && u.search && CORE.includes(key) &&
      JS_FILES.includes(u.pathname.slice(BASE.pathname.length)) &&
      /^\?v=\d+$/.test(u.search) && !/\/config\.js$/.test(u.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(key);
      if (hit) return hit;
      const res = await fetch(r, {cache:'no-cache'});
      if (cacheable(res)) try { await c.put(key,res.clone()); } catch (_) {}
      return res;
    })());
    return;
  }
  const network = isFresh(u) ? fetch(r, {cache: 'no-store'}) : fetch(r);
  if (r.method === 'GET' && key && (!isShell(u) || !u.search)) {
    e.waitUntil(network.then(res => {
      if (!cacheable(res)) return;
      const copy = res.clone();
      return caches.open(CACHE).then(c => c.put(key, copy));
    }).catch(() => {}));
  }
  const cached = async () => {
    if (!key) return null;
    try {
      const c = await caches.open(CACHE);
      const hit = await c.match(key);
      // Offline downloads save these learning content files without a query
      // while the app opens them with ?v=. Never relax the JS release keys.
      if (!hit && /^\?v=\d+$/.test(u.search) &&
          /(?:\.txt|\/(?:xaritadan-topish|tabiat-zonalari)\.html)$/i.test(u.pathname)) {
        return await c.match(u.origin + u.pathname);
      }
      if (hit) return hit;
      const videoKey = videoOfflineKey(u);
      return videoKey ? await caches.match(videoKey, {cacheName: VIDEO_OFFLINE_CACHE}) : null;
    } catch (_) { return null; }
  };
  e.respondWith(network.then(async res => {
    if (res.status < 500) return res;
    const hit = await cached();
    return hit ? (r.method === 'HEAD' ? new Response(null, {status: 200, headers: hit.headers}) : hit) : res;
  }).catch(async () => {
    const hit = await cached();
    return hit ? (r.method === 'HEAD' ? new Response(null, {status: 200, headers: hit.headers}) : hit) : Response.error();
  }));
});

self.addEventListener('notificationclick', e => {
  if (e.notification.tag !== 'testuz-lesson-cloud') return;
  e.notification.close();
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    const client = list.find(c => {const u=new URL(c.url);return isLocal(u)&&isShell(u);});
    if (client && client.focus) {
      try {await client.focus();client.postMessage({t:'testuz-lesson-notification'});return;}catch(_){}
    }
    await self.clients.openWindow(new URL('?dars=1',BASE).href);
  })());
});
