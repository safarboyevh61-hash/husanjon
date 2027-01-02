/* TESTUZ — avval yangi tarmoq nusxasi, internet bo‘lmasa shu versiyaning nusxasi. */
const RELEASE = 518;
const CACHE = 'testuz-build-' + RELEASE;
const BASE = new URL(self.registration.scope);
const SHELL = new URL('index.html', BASE);
const JS_FILES = ['savollar.js', 'config.js', 'tz-1.js', 'tz-2.js', 'testuz-entry-guides.js', 'tz-3.js', 'tz-4.js',
  'tz-d1.js', 'tz-d2.js', 'tz-d3.js', 'tz-d4.js', 'testuz-dars.js', 'testuz-bulutcha-516.js'];
const ART = ["testuz-exam-menu-510.webp","testuz-yangi-yil-504.webp","testuz-premium-502.webp","tz486-art-02168ee9c073e8d1.webp", "tz486-art-06aeeda99eae1b01.webp", "tz486-art-08177039069b7650.webp", "tz486-art-1224af7b5b9b1a81.jpg", "tz486-art-21c01ce8b5918d1b.webp", "tz486-art-2a1bc3cb89d9d54c.webp", "tz486-art-2cf4f57134bef9c3.webp", "tz486-art-2f7f1b08b644cec6.webp", "tz486-art-3addabb9e9db18db.webp", "tz486-art-3b5d69c246a36eff.webp", "tz486-art-3d1be3740caf252b.webp", "tz486-art-3ecb07e7b45a59a8.webp", "tz486-art-41475a8e93216151.webp", "tz486-art-453a9266be76ceae.webp", "tz486-art-4dbe6bddb5895340.webp", "tz486-art-568f56f23e0e581a.webp", "tz486-art-57e2a6aa2b9a740e.webp", "tz486-art-5a0b4894746e07b3.webp", "tz486-art-639956b22def17ef.webp", "tz486-art-64547333a78e48fc.webp", "tz486-art-651301ee1fbe86c8.webp", "tz486-art-722dd0a74ba31150.webp", "tz486-art-745f945ca2c5b4a5.webp", "tz486-art-7ad648382d5823ee.webp", "tz486-art-8000d437a41bb295.webp", "tz486-art-8d920ad722a088ca.webp", "tz486-art-97309c6f9390c5b4.webp", "tz486-art-9bef8767baa8a546.webp", "tz486-art-9ef2c41891278f73.webp", "tz486-art-a3ea594757273cca.webp", "tz486-art-b27e9a36c3ca6406.webp", "tz486-art-b40b14da2f283d94.webp", "tz486-art-b41e9456e1f92c36.webp", "tz486-art-b79eeba28ddc67a1.webp", "tz486-art-c43c19410bf4c0cb.webp", "tz486-art-cd2ba48e91fa4016.webp", "tz486-art-d6903b531c5a1173.webp", "tz486-art-d844ac85597568da.webp", "tz486-art-d8de7b815e86b98e.webp", "tz486-art-da8bc703140830b1.webp", "tz486-art-dcdcb945fc9666df.webp", "tz486-art-ddb85fe29f3e0926.webp", "tz486-art-ddfa7ff58efbe9c5.webp", "tz486-art-e16c26f76485c2d3.webp", "tz486-art-e34e7524f42d6d11.webp", "tz486-art-e4aa18d53c2f3703.webp", "tz486-art-e74196ad4d1fb968.webp", "tz486-art-fb4b04e5f37bfbef.webp"].map(n=>new URL(n,BASE).href);
const CORE = [SHELL.href, ...['testuz-pro-call-517.js','testuz-pro-call-517.css',...Array.from({length:4},(_,i)=>'testuz-pro-call-517-'+i+'.mp3')].map(path=>new URL(path,BASE).href), new URL('testuz-back-485.js', BASE).href, new URL('testuz-launch-first-484.webp', BASE).href, new URL('testuz-launch-second-484.webp', BASE).href, ...['eslab-premium-408.css','eslab-brain-408.webp','eslab-horizon-408.webp'].map(path => new URL(path, BASE).href), new URL('testuz-pufakcha-banner-406.webp', BASE).href, new URL('testuz-direct-aurora-398.webp', BASE).href, new URL('testuz-fan-duel.html', BASE).href, new URL('testuz-fan-duel-art-401.webp', BASE).href, new URL('tz-duel-premium-405.svg', BASE).href, new URL('tz-duel-voice-407.mp3', BASE).href, new URL('testuz-race.html', BASE).href, new URL('testuz-race-banner-393.webp', BASE).href, new URL('testuz-bilim-bellashuvi-banner-480.webp', BASE).href, new URL('testuz-poyga-muqova-460.webp', BASE).href, new URL('testuz-salom-89.mp3', BASE).href, ...JS_FILES.map(name => new URL(name + '?v=' + (name === 'savollar.js' ? 501 : name === 'tz-1.js' ? 501 : name === 'tz-2.js' ? 496 : ['tz-4.js','tz-d1.js','tz-d2.js','tz-d3.js','tz-d4.js'].includes(name) ? 486 : ['testuz-dars.js','testuz-bulutcha-516.js'].includes(name) ? 516 : name === 'testuz-entry-guides.js' ? 377 : 375), BASE).href)];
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
const isFresh = u => isShell(u) || /\/mavzu-testlar\.txt$/i.test(u.pathname) || /\.(?:html?|js|json)$/i.test(u.pathname);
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
  e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE && k !== 'testuz-build-515' && k !== 'testuz-build-514' && k !== 'testuz-build-513' && k !== 'testuz-build-512' && k !== 'testuz-build-511' && k !== 'testuz-build-510' && k !== 'testuz-build-509' && k !== 'testuz-build-508' && k !== 'testuz-build-507' && k !== 'testuz-build-506' && k !== 'testuz-build-505' && k !== 'testuz-build-504' && k !== 'testuz-build-503' && k !== 'testuz-build-502' && k !== 'testuz-build-501' && k !== 'testuz-build-500' && k !== 'testuz-build-499' && k !== 'testuz-build-498' && k !== 'testuz-build-497' && k !== 'testuz-build-496' && k !== 'testuz-build-495' && k !== 'testuz-build-494' && k !== 'testuz-build-485' && k !== 'testuz-build-492' && k !== 'testuz-build-491' && k !== 'testuz-build-490' && k !== 'testuz-build-489' && k !== 'testuz-build-488' && k !== 'testuz-build-487' && k !== 'testuz-build-486' && /^testuz-(?:v\d+|build-\d+)$/.test(k)).map(k => caches.delete(k)));
    const current = await caches.open(CACHE);
    const entries = await current.keys();
    await Promise.all(entries.filter(r => isRemovedRace(new URL(r.url))).map(r => current.delete(r)));
    await self.clients.claim();
  })());
});
let warming;
async function warmStart(){
  const c=await caches.open(CACHE);
  // A warmed release needs no repeated bulk download.
  if(await c.match(new URL('tz486-warm',BASE).href))return;
  const critical=[SHELL.href,...CORE.filter(u=>JS_FILES.some(n=>new URL(u).pathname.endsWith('/'+n))),new URL('testuz-back-485.js',BASE).href,new URL('testuz-launch-first-484.webp',BASE).href,new URL('testuz-launch-second-484.webp',BASE).href,...['tz486-art-722dd0a74ba31150.webp','tz486-art-3ecb07e7b45a59a8.webp','tz486-art-41475a8e93216151.webp','tz486-art-cd2ba48e91fa4016.webp','tz486-art-e16c26f76485c2d3.webp','tz486-art-21c01ce8b5918d1b.webp','testuz-bilim-bellashuvi-banner-480.webp'].map(n=>new URL(n,BASE).href)];
  for(let i=0;i<critical.length;i+=2){
    await Promise.all(critical.slice(i,i+2).map(async u=>{try{if(await c.match(u))return;const res=await fetch(u);if(cacheable(res))await c.put(u,res)}catch(_){}}));
  }
  if((await Promise.all(critical.map(u=>c.match(u)))).every(Boolean))await c.put(new URL('tz486-warm',BASE).href,new Response('ok'));
}
self.addEventListener('message', e => {
  if(e.data?.t==='startup486'){e.waitUntil(warming||(warming=warmStart().finally(()=>warming=null)));return;}

  if (e.data?.t === 'testuz-video-offline-ready' && e.ports[0]) {
    e.ports[0].postMessage(VIDEO_OFFLINE_CACHE);
    return;
  }
  if (e.data && e.data.t === 'yukla' && Array.isArray(e.data.u)) {
    e.waitUntil((async()=>{await preload(e.data.u.filter(x => typeof x === 'string').slice(0, 60));for(let i=0;i<ART.length;i+=4)await preload(ART.slice(i,i+4));})());
  }
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (!isLocal(u) || (r.method !== 'GET' && r.method !== 'HEAD') || r.headers.has('Range')) return;
  if (isRemovedRace(u)) {
    e.respondWith(Promise.resolve(new Response(null, {status: 410})));
    return;
  }
  if(isLocal(u)&&/\/geo-obyekt-video-[123]\.mp4$/.test(u.pathname))return;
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
  if(r.method==='GET'&&key&&(ART.includes(key)||/\/(?:testuz-launch-(?:first|second)-484\.webp|testuz-back-485\.js)$/.test(u.pathname))){
    e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(key);if(hit)return hit;const res=await fetch(r);if(cacheable(res))try{await c.put(key,res.clone())}catch(_){}return res;})());return;
  }
  // The HTML is static for every query: keep the URL for navigation, cache the
  // canonical response. A quick network response wins; a slow link can open
  // the last complete release while revalidation runs in the background.
  if(r.method==='GET'&&isShell(u)){
    e.respondWith((async()=>{
      const c=await caches.open(CACHE),hit=await c.match(SHELL.href);
      if(hit)return hit;
      try{
        const res=await fetch(r,{cache:'no-cache'});
        if(cacheable(res))try{await c.put(SHELL.href,res.clone())}catch(_){}
        if(res.ok)return res;
        return (await caches.match(SHELL.href,{cacheName:'testuz-build-498'})||await caches.match(SHELL.href,{cacheName:'testuz-build-497'})||await caches.match(SHELL.href,{cacheName:'testuz-build-496'})||await caches.match(SHELL.href,{cacheName:'testuz-build-495'})||await caches.match(SHELL.href,{cacheName:'testuz-build-494'})||await caches.match(SHELL.href,{cacheName:'testuz-build-492'})||await caches.match(SHELL.href,{cacheName:'testuz-build-491'})||await caches.match(SHELL.href,{cacheName:'testuz-build-490'})||await caches.match(SHELL.href,{cacheName:'testuz-build-489'})||await caches.match(SHELL.href,{cacheName:'testuz-build-488'})||await caches.match(SHELL.href,{cacheName:'testuz-build-487'})||await caches.match(SHELL.href,{cacheName:'testuz-build-486'})||await caches.match(SHELL.href,{cacheName:'testuz-build-485'}))||res;
      }catch(err){const old=(await caches.match(SHELL.href,{cacheName:'testuz-build-498'})||await caches.match(SHELL.href,{cacheName:'testuz-build-497'})||await caches.match(SHELL.href,{cacheName:'testuz-build-496'})||await caches.match(SHELL.href,{cacheName:'testuz-build-495'})||await caches.match(SHELL.href,{cacheName:'testuz-build-494'})||await caches.match(SHELL.href,{cacheName:'testuz-build-492'})||await caches.match(SHELL.href,{cacheName:'testuz-build-491'})||await caches.match(SHELL.href,{cacheName:'testuz-build-490'})||await caches.match(SHELL.href,{cacheName:'testuz-build-489'})||await caches.match(SHELL.href,{cacheName:'testuz-build-488'})||await caches.match(SHELL.href,{cacheName:'testuz-build-487'})||await caches.match(SHELL.href,{cacheName:'testuz-build-486'})||await caches.match(SHELL.href,{cacheName:'testuz-build-485'}));if(old)return old;throw err}
    })());return;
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
      const hit = await c.match(key)||await caches.match(key,{cacheName:'testuz-build-498'})||await caches.match(key,{cacheName:'testuz-build-497'})||await caches.match(key,{cacheName:'testuz-build-496'})||await caches.match(key,{cacheName:'testuz-build-495'})||await caches.match(key,{cacheName:'testuz-build-494'})||await caches.match(key,{cacheName:'testuz-build-492'})||await caches.match(key,{cacheName:'testuz-build-491'})||await caches.match(key,{cacheName:'testuz-build-490'})||await caches.match(key,{cacheName:'testuz-build-489'})||await caches.match(key,{cacheName:'testuz-build-488'})||await caches.match(key,{cacheName:'testuz-build-487'})||await caches.match(key,{cacheName:'testuz-build-486'})||await caches.match(key,{cacheName:'testuz-build-485'});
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
