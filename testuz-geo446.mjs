import {setupVoice,splitSentences} from './testuz-geo446-voice.mjs';
const $=id=>document.getElementById(id);
const query=new URL(location.href).searchParams;
const scriptBase=new URL('.',import.meta.url);
const ids=['g5','g6','g7','g7y','g8','g9','g9y','g10','g10y'];
const safePdf=/^darslik-geo-(?:[5-9]|10)(?:-(?:2022|2026)-[123])?\.pdf$/;
const CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let books={},b=null,theme=null,mode='expl',page=1,content=[],sound=null,ac=null,voiceToken=0,dataToken=0;
let pdfLibrary=null,activeDoc=null,activeUrl='';
const compact=x=>String(x||'').replace(/\s+/gu,' ').trim();
const key=x=>compact(x).normalize('NFKC').toLocaleLowerCase('uz').replace(/[ʻʼ‘’'`]/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ');
const words=x=>key(x).split(/\s+/).filter(x=>x.length>=4).map(x=>x.slice(0,6));
function option(value,text){return new Option(text,value)}
function message(s){$('status').textContent=s}
function report(s){$('tocState').textContent=s}
function stop(){
 voiceToken++;
 if(sound){try{sound.stop()}catch{}sound=null}
 $('stop').disabled=true;
 $('cards').querySelectorAll('.on').forEach(x=>x.classList.remove('on'));
}
function highlighted(i){
 const ps=[...$('cards').children];
 ps.forEach((p,j)=>p.classList.toggle('on',i===j));
}
function board(title,lines){
 stop();$('boardTitle').textContent=title;
 content=lines.filter(x=>typeof x==='string'&&x.trim());
 $('cards').replaceChildren(...content.map(t=>{const p=document.createElement('p');p.textContent=t;return p;}));
 $('speak').disabled=!content.length;
}
function total(){return b.parts.reduce((sum,x)=>sum+x[1],0)}
function pointer(n){
 let i=0;for(const [name,length] of b.parts){
  if(!safePdf.test(name))throw Error('source');
  if(n<=i+length){const url=new URL(name,scriptBase);return [url.href,n-i];}
  i+=length;
 }
 throw Error('page');
}
function pageLabels(){
 const [file,n]=pointer(page);
 $('pdf').href=file+'#page='+n;
 $('page').textContent=page+' / '+total()+' PDF bet';
 $('prev').disabled=page<=1;$('next').disabled=page>=total();
}
async function pdf(){
 if(window.pdfjsLib)return window.pdfjsLib;
 if(pdfLibrary)return pdfLibrary;
 pdfLibrary=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=CDN+'pdf.min.js';
  s.referrerPolicy='no-referrer';
  const fail=()=>{s.remove();pdfLibrary=null;reject(Error('PDF'));};
  const t=setTimeout(fail,12000);
  s.onload=()=>{clearTimeout(t);if(!window.pdfjsLib){fail();return}window.pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.worker.min.js';resolve(window.pdfjsLib)};
  s.onerror=()=>{clearTimeout(t);fail()};document.head.append(s);
 });
 return pdfLibrary;
}
async function pageText(file,index,token){
 const lib=await pdf();if(token!==dataToken)return '';
 if(activeUrl!==file){const old=activeDoc;activeUrl=file;activeDoc=lib.getDocument({url:file,isEvalSupported:false,useSystemFonts:false,disableFontFace:true});old?.destroy().catch(()=>{});}
 const d=activeDoc;const page=await (await d.promise).getPage(index);
 const txt=await page.getTextContent({includeMarkedContent:false});
 let line='',lines=[];
 for(const x of txt.items){if(typeof x.str!=='string')continue;line+=' '+x.str;if(x.hasEOL){lines.push(compact(line));line=''}}
 if(line)lines.push(compact(line));
 return lines.filter(l=>l.length>10&&!/^\s*(https?:|www[.]|MUNDARIJA|Savol va topshiriq)/iu.test(l)).join(' ').replace(/[൴ı]/gu,'i').replace(/(?<=\p{L})\s*-\s+(?=\p{Ll})/gu,'');
}
function selectSentences(raw,subject){
 const stems=[...new Set(words(subject))];
 const candidates=compact(raw.normalize('NFC')).split(/(?<=[.!?])\s+(?=[\p{Lu}0-9«])/u);
 const noise=/(?:©|https?:|www\.|mualliflik|nashriyot|ISBN|mashq va topshiriq|noorganik shakl)/iu;
 const out=candidates.map((text,i)=>{
  const tokens=words(text),hit=new Set(tokens.filter(w=>stems.includes(w))).size;
  const score=hit*7+(/deyiladi|deb ataladi|tarkib|hosil|ta’sir|sabab|natijada|bog‘liq|farq/iu.test(text)?1:0)+(i<6?1:0);
  return {text,i,score};
 }).filter(({text})=>text.length>=48&&text.length<=315&&!/[?]$/.test(text)&&!noise.test(text)&&
    (text.match(/\p{L}/gu)?.length||0)>text.length*.55&&/^\p{Lu}/u.test(text));
 const seen=new Set();
 return out.sort((a,b)=>b.score-a.score||a.i-b.i).filter(x=>{const k=key(x.text).slice(0,80);if(seen.has(k))return false;seen.add(k);return true}).slice(0,3).sort((a,b)=>a.i-b.i).map(x=>x.text);
}
async function readPage(){
 const token=++dataToken;const [file,n]=pointer(page);
 board('Darslikdan o‘qish',[]);message('Kitob beti ochilmoqda…');
 try{
  const raw=await pageText(file,n,token);if(token!==dataToken)return;
  const sentences=selectSentences(raw,theme?.title||b.title);
  if(!sentences.length){message('Bu betdan yetarli matn ajratilmadi. Keyingi betni yoki asl PDFni oching.');return}
  board('Darslikdan tanlangan gaplar',sentences);message('Bu tayyor AI izohi emas. Gaplar tanlangan betdan olingan.');
 }catch{
  if(token!==dataToken)return;
  activeDoc?.destroy().catch(()=>{});activeDoc=null;activeUrl='';
  message('Bu betni ajratib o‘qib bo‘lmadi. Asl PDFni ochib ko‘ring yoki yana urinib ko‘ring.');
 }
}
function explain(){
 ++dataToken;const text=theme?.text;
 if(!text){board('Tayyor tushuntirish',[]);message('Bu mavzu uchun alohida izoh hali tayyor emas. «Darslikdan o‘qish»ni tanlang.');return}
 board('Sodda tushuntirish',splitSentences(text));message('Izoh darslikdagi mavzuga asoslangan. To‘liq matn uchun PDFni oching.');
}
function renderMode(newMode){
 mode=newMode;
 $('expl').setAttribute('aria-pressed',String(mode==='expl'));$('reading').setAttribute('aria-pressed',String(mode==='read'));
 pageLabels();
 if(mode==='read')readPage();else explain();
}
$('expl').onclick=()=>renderMode('expl');$('reading').onclick=()=>renderMode('read');
function step(delta){
 page=Math.max(1,Math.min(total(),page+delta));
 const found=b.topics.findLast(t=>page>=t.page&&page<=t.through);
 if(found){theme=found;$('title').textContent=found.title;topics();}
 renderMode('read');
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
const fs=$('focus-board');
fs.onclick=()=>{
 const on=!document.body.classList.contains('board-mode');
 document.body.classList.toggle('board-mode',on);
 fs.setAttribute('aria-pressed',String(on));
 fs.textContent=on?'Doska rejimidan chiqish':'⛶ Katta doska';
 if(on)window.scrollTo(0,0);
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('board-mode'))fs.click()});

$('stop').onclick=()=>{stop();message('Ovoz to‘xtatildi.')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
$('speak').onclick=async()=>{
 if(!content.length)return;
 stop();
 const token=voiceToken;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;ac ||= new Audio();
  const ready=ac.resume();
  $('stop').disabled=false;message('Ovoz tayyorlanmoqda…');
  const synth=await setupVoice();await ready;
  const lines=content.slice();
  for(let i=0;i<lines.length;i++){
   if(token!==voiceToken)return;
   highlighted(i);
   for(const phrase of splitSentences(lines[i]).flatMap(s=>s.match(/.{1,155}(?:\s+|$)|\S+/gu)||[])){
    if(token!==voiceToken)return;
    const data=await synth(phrase.trim());if(token!==voiceToken)return;
    if(!data.length)continue;
    const buffer=ac.createBuffer(1,data.length,24000);buffer.copyToChannel(data,0);
    const src=ac.createBufferSource();src.buffer=buffer;src.connect(ac.destination);sound=src;message('O‘qilmoqda…');
    await new Promise(resolve=>{src.onended=resolve;src.start()});
    if(sound===src)sound=null;src.disconnect();
   }
  }
  if(token===voiceToken){stop();message('Tinglash tugadi.');}
 }catch{if(token===voiceToken){stop();message('Ovoz yuklanmadi. Internetni tekshirib qayta bosing; matn doskada qoladi.')}}
};
function openTheme(t,scroll=false){
 theme=t;page=t.page; $('lesson').hidden=false;
 $('source').textContent=b.grade+'-sinf · '+b.year+'-yil nashri';
 $('title').textContent=t.title;
 $('topicmeta').textContent=b.title+' · '+b.by;
 renderMode(t.text?'expl':'read');
 $('topics').querySelectorAll('button').forEach(el=>el.setAttribute('aria-current',String(el.dataset.id===t.id)));
 if(scroll&&innerWidth<690)$('lesson').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
}
function topics(){
 const term=key($('search').value);
 const all=term?b.topics.filter(t=>key(t.title).includes(term)):b.topics;
 report(term?all.length+' ta mavzu topildi':b.topics.length+' ta mavzu · '+b.topics.filter(t=>t.text).length+' ta tayyor izoh');
 $('topics').replaceChildren(...all.map(t=>{
  const btn=document.createElement('button');btn.type='button';btn.className='topic';btn.dataset.id=t.id;btn.setAttribute('aria-current',String(theme?.id===t.id));
  const label=document.createElement('span');label.textContent=t.title;
  const sub=document.createElement('small');sub.textContent='§ '+t.number+' · '+t.page+'-bet';
  if(!t.text){const tag=document.createElement('span');tag.textContent=' · Darslikdan o‘qish';sub.append(tag)}
  btn.append(label,sub);btn.onclick=()=>openTheme(t,true);return btn;
 }));
}
function useBook(newId){
 b=books[newId];if(!b)return;
 if(document.body.classList.contains('board-mode'))fs.click();
 ++dataToken;stop();theme=null;
 $('lesson').hidden=true;$('search').value='';topics();
 const initial=b.topics.find(t=>t.text)||b.topics[0];
 if(initial)openTheme(initial);
}
function editions(g,entry){
 const available=ids.filter(x=>books[x].grade===+g);
 $('edition').replaceChildren(...available.map(x=>option(x,books[x].year+' · '+books[x].title)));
 $('edition').value=available.includes(entry)?entry:available[0];useBook($('edition').value);
}
$('grade').onchange=()=>editions($('grade').value);
$('edition').onchange=()=>useBook($('edition').value);
$('search').oninput=()=>{if(b)topics()};
$('back').onclick=e=>{try{const r=new URL(document.referrer);if(r.origin===location.origin&&r.pathname.endsWith('/husanjon/')){e.preventDefault();history.back()}}catch{}};
try{
 const r=await fetch(new URL('testuz-geo446-books.json',scriptBase));if(!r.ok)throw Error();
 books=await r.json();
 if(ids.some(x=>!books[x]?.topics?.length))throw Error();
 const entry=ids.includes(query.get('kitob'))?query.get('kitob'):'g5';
 $('grade').replaceChildren(...[5,6,7,8,9,10].map(x=>option(x,x+'-sinf')));
 $('grade').value=books[entry].grade;editions(books[entry].grade,entry);
 for(const id of ['grade','edition','search'])$(id).disabled=false;
}catch{report('Kutubxona ro‘yxati yuklanmadi. Internetni tekshirib sahifani yangilang.')}
