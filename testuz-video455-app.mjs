import {books} from './testuz-video455-index.mjs';
import {cacheOfflineShell,ensureOfflineWorker,getOfflineVideo,listOfflineVideos,putOfflineVideo,removeOfflineVideo,requestOfflinePersistence} from './testuz-offline455.mjs';
const el=id=>document.getElementById(id),book=el('book'),query=el('query'),video=el('video');
const ROOT=new URL('.',import.meta.url);
const SHELL=['testuz-geografiya-video-oflayn.html','testuz-video455-app.mjs','testuz-video455-index.mjs','testuz-offline455.mjs','testuz-video455.css','testuz-darslik-videolari.html'];
const booksBy=new Map(books.map(x=>[x.id,x]));
let active=null,saved={},savedOnly=false,serial=0,blob=null,url=null,controller=null,working=false,shellPromise=null;
const lsKey=(bid,t)=>'geo455:'+bid+':'+t.id;
const isSaved=(bid,t)=>saved[lsKey(bid,t)]?.metadata?.sha===t.sha;
const docParams=new URLSearchParams(location.search);
const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const mb=n=>(n/1048576).toLocaleString('uz',{minimumFractionDigits:1,maximumFractionDigits:1})+' MB';
const text=(id,s)=>{el(id).textContent=s};
const toggle=(id,on)=>{el(id).hidden=!on};
const say=s=>{text('video-status',s)};
function banner(s){text('global',s);toggle('global',!!s)}
function packHref(id){if(!/^testuz-geo455-(?:g6|g7|g7y|g8|g9|g9y|g10|g10y)-p\d+\.bin$/.test(id))throw Error('video-pack');return new URL(id,ROOT)}
const cachedPack={};
async function fetchClip(t,signal){
 const a=t.offset,b=a+t.bytes-1,h=packHref(t.pack);
 if(![a,b,t.bytes,t.packBytes].every(Number.isSafeInteger)||a<0||t.bytes<3000||b>=t.packBytes||t.packBytes>15_000_000)throw Error('video-range');
 let f;
 if(cachedPack.id===t.pack&&cachedPack.blob?.size===t.packBytes){
   f=cachedPack.blob.slice(a,b+1,'video/mp4');
 }else{
  const r=await fetch(h,{headers:{Range:'bytes='+a+'-'+b},signal});
  if(!r.ok)throw Error('video-http');
  const z=await r.blob();
  if(r.status===206) {
   if(r.headers.get('Content-Range')!=='bytes '+a+'-'+b+'/'+t.packBytes||z.size!==t.bytes)throw Error('video-range');
   f=z.slice(0,z.size,'video/mp4');
  }else if(r.status===200&&z.size===t.packBytes){
   cachedPack.id=t.pack;cachedPack.blob=z;
   f=z.slice(a,b+1,'video/mp4');
  }else throw Error('video-body');
 }
 const sig=new Uint8Array(await f.slice(4,8).arrayBuffer());
 if(f.size!==t.bytes||String.fromCharCode(...sig)!=='ftyp')throw Error('invalid-mp4');
 return f;
}
async function listSaved(){
 try{saved=Object.fromEntries((await listOfflineVideos()).map(x=>[x.key,x]));}catch{saved={};}
 text('saved-count',Object.keys(saved).filter(k=>k.startsWith('geo455:')).length);
}
function draw(){
 const q=query.value.trim().toLocaleLowerCase('uz').replace(/[’‘ʻʼ']/gu,'');
 const currentBook=booksBy.get(book.value);
 const pool=savedOnly?books.flatMap(b=>b.topics.filter(t=>isSaved(b.id,t)).map(t=>[b,t])):(currentBook?.topics||[]).map(t=>[currentBook,t]);
 const visible=pool.filter(([b,t])=>(t.number+' '+t.title+' '+b.grade+' '+b.year).toLocaleLowerCase('uz').replace(/[’‘ʻʼ']/gu,'').includes(q));
 text('book-details',currentBook?currentBook.title+' · '+currentBook.topics.length+' mavzu':'');
 el('book').disabled=savedOnly;
 text('match',visible.length?visible.length+' ta mavzu':savedOnly?'Hali shu qidiruv uchun saqlangan video yo‘q.':'Mos mavzu topilmadi.');
 el('topics').replaceChildren(...visible.map(([b,t])=>{
  const li=document.createElement('li'),btn=document.createElement('button'),name=document.createElement('span'),status=document.createElement('small');
  btn.type='button';btn.dataset.topic=t.id;btn.setAttribute('aria-current',String(active?.b.id===b.id&&active?.t.id===t.id));
  name.textContent=(savedOnly?b.grade+'-sinf '+b.year+' · ':'')+t.number+'. '+t.title;
  status.textContent=(isSaved(b.id,t)?'✓ ':'')+stamp(t.seconds);
  btn.append(name,status);btn.onclick=()=>select(b,t);
  li.append(btn);return li;
 }));
}
function setButtons(){
 const offline=active&&isSaved(active.b.id,active.t);
 el('save').disabled=!blob||working||Boolean(offline);
 text('save',offline?'✓ Oflayn saqlangan':'↓ Oflayn saqlash');
 toggle('remove',!!offline&&!working);
 toggle('export',!!url&&!working);
}
async function select(b,t,focus=true){
 const token=++serial;controller?.abort();
 controller=new AbortController();const sig=controller.signal;
 if(url)URL.revokeObjectURL(url);url=null;blob=null;
 video.pause();video.removeAttribute('src');video.load();
 active={b,t};toggle('viewer',true);
 text('video-title',t.number+'. '+t.title);
 text('video-source',b.grade+'-sinf · '+b.year+' · '+t.page+'–'+t.through+'-betlar · '+mb(t.bytes));
 say('Video tayyorlanmoqda…');setButtons();draw();
 if(focus){el('video-title').focus({preventScroll:true});el('viewer').scrollIntoView({block:'start'});const u=new URL(location.href);u.searchParams.set('kitob',b.id);u.searchParams.set('mavzu',t.id);history.replaceState(history.state,'',u);}
 try{
  const known=await getOfflineVideo(lsKey(b.id,t)).catch(()=>null);
  if(token!==serial)return;
  const local=known?.size===t.bytes&&known.metadata?.sha===t.sha;
  const result=local?known.blob:await fetchClip(t,sig);
  if(token!==serial)return;
  blob=result;url=URL.createObjectURL(blob);
  video.src=url;el('export').href=url;el('export').download='TestUz-'+b.grade+'sinf-'+b.year+'-'+t.number+'-mavzu.mp4';
  say(local?'Bu video shu qurilmaga saqlangan. Internetsiz ham ko‘riladi.':'Video tayyor. Internetsiz ko‘rish uchun «Oflayn saqlash»ni bosing.');
  setButtons();
 }catch(err){
  if(token!==serial)return;
  say(navigator.onLine?'Video yuklanmadi. Internetni tekshirib, mavzuni qayta bosing.':'Bu video hali qurilmaga saqlanmagan. «Saqlanganlar» bo‘limidan ko‘ring.');
  setButtons();
 }
}
function setupShell(){
 if(!shellPromise)shellPromise=Promise.all([ensureOfflineWorker(),cacheOfflineShell(SHELL)]).then(([sw,cache])=>sw&&cache.ready).catch(()=>false).then(ok=>{if(!ok)shellPromise=null;return ok;});
 return shellPromise;
}
el('save').onclick=async()=>{
 if(!blob||!active||working)return;
 const {b,t}=active,asset=blob,k=lsKey(b.id,t),token=serial;
 working=true;setButtons();say('Video qurilmaga yozilmoqda…');requestOfflinePersistence();
 const needsShell=setupShell();
 try{
  await putOfflineVideo(k,asset,{expectedBytes:t.bytes,expectedSha256:t.sha,metadata:{sha:t.sha,title:t.title,book:b.id}});
  const ok=await needsShell;await listSaved();draw();
  if(token===serial)say(ok?'Oflayn saqlandi. Keyin «Saqlanganlar»dan oching.':'Video saqlandi, lekin arxiv sahifasining internetsiz ochilishi tasdiqlanmadi. MP4 nusxasini ham oling.');
 }catch{if(token===serial)say('Oflayn saqlanmadi. Qurilma xotirasi va ruxsatini tekshiring yoki «MP4 nusxasini olish»ni bosing.');}
 finally{working=false;setButtons();}
};
el('remove').onclick=async()=>{
 if(!active||working)return;
 if(!confirm('Faqat shu qurilmadagi oflayn nusxasi o‘chirilsinmi?'))return;
 const {b,t}=active,token=serial;working=true;setButtons();
 try{await removeOfflineVideo(lsKey(b.id,t));await listSaved();draw();if(token===serial)say('Qurilmadagi nusxa olib tashlandi. TestUz’dagi video joyida.');}
 catch{if(token===serial)say('Saqlangan nusxani o‘chirib bo‘lmadi.');}
 finally{working=false;setButtons();}
};
el('saved-view').onclick=()=>{savedOnly=true;el('all-view').setAttribute('aria-pressed','false');el('saved-view').setAttribute('aria-pressed','true');query.value='';draw()};
el('all-view').onclick=()=>{savedOnly=false;el('all-view').setAttribute('aria-pressed','true');el('saved-view').setAttribute('aria-pressed','false');query.value='';draw()};
book.onchange=()=>{query.value='';draw()};query.oninput=draw;
window.addEventListener('offline',()=>banner('Internet yo‘q. Qurilmaga oldin saqlangan videolarni ochishingiz mumkin.'));
window.addEventListener('online',()=>banner(''));
for(const b of books)book.append(new Option(b.grade+'-sinf · '+b.year+'-yil',b.id));
const initial=booksBy.get(docParams.get('kitob'))||books[0];
book.value=initial.id;
await listSaved();
if(!navigator.onLine){banner('Internet yo‘q. Qurilmaga oldin saqlangan videolarni ochishingiz mumkin.');if(!docParams.has('mavzu'))el('saved-view').click();}
draw();
const topic=initial.topics.find(t=>t.id===docParams.get('mavzu'));
if(topic)select(initial,topic,false);
