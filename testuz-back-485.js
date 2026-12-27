/* TestUz: return to the section that opened a page, never an arbitrary URL. */
(()=>{
'use strict';
const STORE='testuz-return-485', BASE=new URL('./',location.href);
const allowed=new Set(['home','game','games','test','fans','topic','profile','org','books','more','aud','ms','at']);
const normal=name=>name==='games'?'game':name;
const read=()=>{try{return JSON.parse(sessionStorage.getItem(STORE)||'null')}catch{return null}};
const save=v=>{try{sessionStorage.setItem(STORE,JSON.stringify(v))}catch{}};
const clear=()=>{try{sessionStorage.removeItem(STORE)}catch{}};
const rootPath=BASE.pathname, mainPath=path=>path===rootPath||path===rootPath+'index.html';
const pageNames=new Set(['testuz-darslik-videolari.html','testuz-geografiya-darslik.html','testuz-geografiya-video-arxiv.html','testuz-geografiya-video-oflayn.html','testuz-fan-duel.html','testuz-race.html','milliy-sertifikat-tayyorgarlik.html']);
const ownedGames=new Set(['https://testuz-bilim-bellashuvi.safarboyevh61.workers.dev','https://testuz-qorli-dovon.safarboyevh61.workers.dev','https://testuz-poyga.safarboyevh61.workers.dev']);
const params=new URLSearchParams(location.search);
const ref=(()=>{try{return new URL(document.referrer)}catch{return null}})();
const approvedRef=ref&&ref.origin===location.origin&&(mainPath(ref.pathname)||pageNames.has(ref.pathname.slice(rootPath.length))&&ref.pathname.startsWith(rootPath));
function backTo(fallback){
  // Browser back preserves the previous page's exact menu, scroll, and state.
  if(approvedRef&&history.length>1){history.back();return}
  location.assign(new URL(fallback,BASE).href);
}
if(!mainPath(location.pathname)){
  window.TestUzBack485=Object.freeze({go:backTo});
  // Only controls explicitly marked by TestUz. Keep existing click/leave logic.
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-tz-return]');
    if(!a||e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(!approvedRef||history.length<=1)return; // use original fallback link
    e.preventDefault();
    // Existing listeners may need to finish stopping a game before leaving.
    queueMicrotask(()=>history.back());
  },false);
  return;
}
const shown=id=>{const el=document.getElementById(id);return el&&!el.classList.contains('hid')&&!el.hidden&&el.getClientRects().length};
function route(){
  if(document.querySelector('.or-pg.or-qol'))return 'books';
  if(document.getElementById('tzMt')?.classList.contains('on'))return 'topic';
  if(document.getElementById('tzHub')?.classList.contains('on')){
    const h=window.tzHub?.holat?.();
    return h?.v==='b'?'fans':'test';
  }
  if(shown('tzGames'))return 'game';
  if(shown('tzProf')||shown('tzCab'))return 'profile';
  if(shown('tzAud'))return 'aud';
  if(shown('cover')||shown('tzFan'))return 'test';
  if(shown('fanlar')){
    return ['org','more'].includes(document.getElementById('fanlar').dataset.v)?document.getElementById('fanlar').dataset.v:'home';
  }
  return null;
}
function snapshot(){
 const r=route();
 if(!r)return null;
 return {route:r,y:Math.max(0,scrollY),hub:document.getElementById('tzHub')?.classList.contains('on')?(window.tzHub?.holat?.()||null):null,t:Date.now()};
}
function trigger(sel){const el=document.querySelector(sel);if(!el)return false;el.click();return true}
function restore(s,scroll=true){
 const r=normal(s?.route);
 if(!allowed.has(r)||!document.documentElement.classList.contains('tz-tayyor')||!document.getElementById('tzNav')||!shown('fanlar')&&!shown('tzGames')&&!shown('cover')&&!shown('tzProf')&&!shown('tzCab')&&!shown('tzAud')&&!shown('tzFan'))return false;
 if(r==='game')trigger('#tzNav [data-nv="game"]');
 else if(r==='profile')trigger('#tzNav [data-nv="prof"]');
 else if(r==='topic'){trigger('#tzNav [data-mtn]')||window.tzMt?.och('fan')}
 else if(['test','fans','ms','at'].includes(r)){
   trigger('#tzNav [data-nv="test"]');
   if(s.hub&&window.tzHub?.restore485)window.tzHub.restore485(s.hub);
   else if(r==='fans')window.tzHub?.och('b');
   else if(r==='ms'||r==='at')trigger('#tzHub [data-a="tur"][data-t="'+r+'"]');
 }
 else if(r==='aud'){trigger('#tzNav [data-nv="aud"]')||trigger('#tzIntroAud')}
 else if(r==='org'||r==='more'){trigger('#tzNav [data-nv="home"]');trigger('#tzHm [data-hm="'+r+'"]')}
 else if(r==='books'){trigger('#tzNav [data-nv="home"]');if(window.tzEslab?.kitoblar)window.tzEslab.kitoblar();else trigger('#tzHm [data-hm="org"]')}
 else trigger('#tzNav [data-nv="home"]');
 if(scroll&&s.y>0){[80,250,600].forEach(ms=>setTimeout(()=>scrollTo(0,s.y),ms))}
 return true;
}
const last=read();const fresh=last&&Date.now()-last.t<12*60*60*1000;
const incoming=normal(params.get('tzback'));
let pending=allowed.has(incoming)?(fresh&&normal(last.route)===incoming?last:{route:incoming,y:0}):null;
// Native Back/X or browser Back may restore from cache. Restore on a cold back navigation.
if(!pending&&performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&fresh)pending=last;
// Legacy external game headers still link to the bare home page.
if(!pending&&ref&&ownedGames.has(ref.origin))pending=fresh&&normal(last.route)==='game'?last:{route:'game',y:0};
if(pending){
 let tries=0;const wait=setInterval(()=>{
  if(restore(pending)){clearInterval(wait);clear();pending=null}
  else if(++tries>360)clearInterval(wait);
 },80);
}
addEventListener('pageshow',e=>{if(e.persisted){pending=null;clear()}});
let parentBySection={};
const major=()=>['tzFan','tzCab','tzAud','tzDev'].find(shown)||null;
function trackClick(e){
 const b=e.target.closest('button,a,[role=button]');if(!b)return;
 // Do not intercept lesson/quiz answer or other nested back controls.
 const before=snapshot();
 const section=major();
 const genericBack=b.matches('#fzBk,#tzCabBack,#tzAudBack,#tzDevBack');
 if(genericBack){
   const prior=parentBySection[section];
   if(prior&&prior.route!=='home'){
     delete parentBySection[section];
     setTimeout(()=>restore(prior),70);
   }
   return;
 }
 if(before){
   // For links leaving the app retain exact originating menu, but not answers or personal data.
   const a=b.closest('a[href]');
   if(a){
      let url;try{url=new URL(a.href,location.href)}catch{}
      if(url&&(url.origin===location.origin&&url.pathname.startsWith(rootPath)&&pageNames.has(url.pathname.slice(rootPath.length))||ownedGames.has(url.origin))){
        save(before);
        if(url.origin===location.origin&&url.pathname.endsWith('testuz-geografiya-darslik.html')){
          url.searchParams.set('from',before.route==='books'?'books':before.route==='org'?'org':'home');
          a.href=url.href;
        }
      }
   }
   // Record the real preceding menu for older section-level "Fanlar menyusi" buttons.
   [0,160,650].forEach(ms=>setTimeout(()=>{
     const now=major();if(now&&now!==section&&!parentBySection[now])parentBySection[now]=before;
   },ms));
 }
}
document.addEventListener('click',trackClick,true);
// In particular the old ski card is a button, rather than a hyperlink.
document.addEventListener('click',e=>{
 if(e.target.closest('#tzGames')&&route()==='game')save(snapshot());
},true);
addEventListener('pagehide',()=>{const s=snapshot();if(s)save(s)});
// A direct explicit return must not leave stale routes when the user changes menus.
document.addEventListener('click',e=>{
 if(!e.isTrusted)return;
 if(e.target.closest('#tzNav button,#tzHm [data-hm],#tzHub [data-a]')){
   const u=new URL(location.href);if(u.searchParams.has('tzback')){u.searchParams.delete('tzback');history.replaceState(history.state,'',u)}
 }
},true);
window.TestUzBack485=Object.freeze({restore,route});
})();
