import {mountGlobe} from './testuz-geo448-globe.mjs';
const BASE=new URL('.',import.meta.url);
const SAFE=/^(?:darslik-geo-[\d-]+|xarita-(?:dunyo|amerika|afrika)|soat-mintaqalari)\.pdf$/;
const NASA='https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/';
const PDF='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el};
const btn=(text)=>{const e=node('button',text);e.type='button';return e;};
function srcFor(book,p){
 let n=p;for(const [file,total] of book.parts){if(n<=total)return {file,page:n};n-=total}return null;
}
function link(target,t){
 if(!target||!SAFE.test(target.file))return null;
 const a=node('a',t);a.href=new URL(target.file,BASE).href+'#page='+Math.max(1,target.page|0);a.target='_blank';a.rel='noopener';return a;
}
let pdfMod;
function pdfJS(){
 if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 if(pdfMod)return pdfMod;
 pdfMod=new Promise((ok,no)=>{
  const s=document.createElement('script');s.src=PDF+'pdf.min.js';s.referrerPolicy='no-referrer';
  const stop=()=>{s.remove();pdfMod=null;no(Error('pdf'));};
  const t=setTimeout(stop,11500);
  s.onerror=()=>{clearTimeout(t);stop()};
  s.onload=()=>{clearTimeout(t);if(!window.pdfjsLib){stop();return;}window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDF+'pdf.worker.min.js';ok(window.pdfjsLib)};
  document.head.append(s);
 });
 return pdfMod;
}
const docs=new Map();
async function sheet({file,page,box},size){
 if(!SAFE.test(file)||!Number.isSafeInteger(page)||page<1)throw Error('source');
 const lib=await pdfJS();
 const url=new URL(file,BASE).href;
 let item=docs.get(url);
 if(!item){
  item={task:lib.getDocument({url,isEvalSupported:false,disableFontFace:false}),time:Date.now(),busy:0};
  docs.set(url,item);
 }
 item.time=Date.now();item.busy++;
 try{
  const d=await item.task.promise;
  const pg=await d.getPage(page);
  const base=pg.getViewport({scale:1});
  let p=Array.isArray(box)&&box.length===4&&box.every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&box[2]-box[0]>.13&&box[3]-box[1]>.10?box:[0,0,1,1];
  const w=p[2]-p[0],h=p[3]-p[1],ratio=Math.min(2.6,size/Math.max(base.width*w,base.height*h*.74));
  const view=pg.getViewport({scale:ratio});
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.ceil(view.width*w));canvas.height=Math.max(1,Math.ceil(view.height*h));
  await pg.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport:view,transform:[1,0,0,1,-view.width*p[0],-view.height*p[1]]}).promise;
  canvas.setAttribute('aria-label','Asl PDF sahifasidan tasvir');canvas.setAttribute('role','img');return canvas;
 }catch(e){docs.delete(url);item.task.destroy().catch(()=>{});throw e;}
 finally{
  item.busy--;
  if(docs.size>3){
   const old=[...docs.entries()].filter(([,x])=>!x.busy&&x!==item).sort((a,b)=>a[1].time-b[1].time)[0];
   if(old){docs.delete(old[0]);old[1].task.destroy().catch(()=>{})}
  }
 }
}
export async function pdfPageText({file,page}){
 if(!SAFE.test(file)||!Number.isSafeInteger(page)||page<1)throw Error('source');
 const lib=await pdfJS(), url=new URL(file,BASE).href;
 let item=docs.get(url);
 if(!item){
  item={task:lib.getDocument({url,isEvalSupported:false,disableFontFace:false}),time:Date.now(),busy:0};
  docs.set(url,item);
 }
 item.time=Date.now();item.busy++;
 try{
  const doc=await item.task.promise, pg=await doc.getPage(page);
  const content=await pg.getTextContent();return content.items;
 }catch(e){docs.delete(url);item.task.destroy().catch(()=>{});throw e;}
 finally{
  item.busy--;
  if(docs.size>3){
   const old=[...docs.entries()].filter(([,x])=>!x.busy&&x!==item).sort((a,b)=>a[1].time-b[1].time)[0];
   if(old){docs.delete(old[0]);old[1].task.destroy().catch(()=>{});}
  }
 }
}
const starLabels={earth:'Yer globusi',equator:'Ekvator · 0° kenglik',meridian:'Boshlang‘ich meridian · 0° uzunlik',poles:'Shimoliy qutb va janubiy qutb'};
function fillNotice(box,target,text){
 const p=node('p',text,'geo448-empty'),a=link(target,'Asl PDFni ochish');
 if(a)p.append(' ',a);box.replaceChildren(p);
}
export function mountLessonMedia({board,materials,terms,bookGetter}){
 let data={maps:{},topicMaps:{},figures:{},terms:{}},current=null,selectedPage=1,active='',stopGlobe=null,gen=0,genMaterial=0;
 let allowVisual=false,activePage=0,activeMap=null,mapCue=null,mapMark=null;
 const mediaURL=new URL('./testuz-geo448-materials.json',BASE);
 const loading=fetch(mediaURL).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(x=>{data=x;return true}).catch(()=>false);
 function maps(){return (data.topicMaps?.[current?.bookId]?.[current?.topic.id]||[]).map(k=>data.maps?.[k]).filter(x=>x&&SAFE.test(x.file));}
 function figure(){return data.figures?.[current?.bookId]?.[current?.topic.id]||null;}
 function stop(){
  ++gen;if(stopGlobe){stopGlobe();stopGlobe=null}
  board.replaceChildren();board.hidden=true;mapMark=null;
  board.parentElement.classList.remove('geo448-has-figure','geo448-has-globe','geo448-has-map','geo448-has-book','geo451-has-crop');
 }
 function show(tag){
  stop();
  if(!current||!allowVisual)return;
  const now=gen;
  const parent=board.parentElement;
  function decorate(css){board.hidden=false;parent.classList.add('geo448-has-figure',css)}
  if(tag in starLabels){
   decorate('geo448-has-globe');
   const wrap=node('div',null,'geo448-frame'),info=node('div',starLabels[tag],'geo448-plate');
   board.append(wrap,info);
   mountGlobe(wrap,{mode:tag}).then(clean=>{if(now!==gen)clean();else stopGlobe=clean}).catch(()=>{if(now===gen)wrap.textContent='Globus hozircha ochilmadi'});
   return;
  }
  if(tag==='textbook-map'&&activeMap&&activePage>=current.topic.page&&activePage<=current.topic.through+1){
   const src=srcFor(current.book,activePage);
   if(!src)return;
   const info=activeMap;
   const target={...src,box:info.box};
   decorate('geo448-has-map');parent.classList.add('geo451-has-crop');
   const wrap=node('div',null,'geo448-frame geo451-crop');
   const stage=node('div',null,'geo451-map-stage');
   const plate=node('div',(Number.isInteger(info.figure)?info.figure+'-rasm':info.figure)+' · '+activePage+'-bet','geo448-plate');
   const zoom=btn('Kattalashtirish');zoom.className='geo451-zoom';plate.append(' ',zoom);
   const original=link(src,'Asl bet ↗');if(original)plate.append(' ',original);
   wrap.append(stage);board.append(wrap,plate);
   stage.textContent='Darslik rasmi yuklanmoqda…';
   let cropPromise=sheet(target,1080);
   cropPromise.then(c=>{
    if(now!==gen)return;
    c.setAttribute('aria-label',info.label||'Darslikdagi '+info.figure+'-rasm');
    c.dataset.figure=String(info.figure);
    mapMark=node('span',null,'geo451-map-mark');mapMark.hidden=true;mapMark.setAttribute('aria-hidden','true');
    stage.replaceChildren(c,mapMark);placeCue();
   }).catch(()=>{if(now===gen)fillNotice(stage,src,'Rasm ochilmadi.');});
   zoom.onclick=()=>{
    const dialog=node('dialog',null,'geo451-map-dialog');dialog.setAttribute('aria-label',info.label||'Darslik rasmi');
    let host=document.fullscreenElement||document.body;
    const header=node('header'),close=btn('Yopish ×');close.onclick=()=>dialog.close();
    header.append(node('strong',info.label||'Darslik rasmi'),close);
    const image=node('div','Rasm yuklanmoqda…','geo451-big-map');dialog.append(header,image);
    host.append(dialog);
    dialog.addEventListener('close',()=>{dialog.remove();if(zoom.isConnected)zoom.focus();},{once:true});
    dialog.showModal();
    cropPromise.then(c=>{
     if(!dialog.isConnected)return;
     const copy=node('canvas');copy.width=c.width;copy.height=c.height;
     copy.getContext('2d').drawImage(c,0,0);copy.setAttribute('role','img');copy.setAttribute('aria-label',c.getAttribute('aria-label'));
     image.replaceChildren(copy);
    }).catch(()=>{if(dialog.isConnected)fillNotice(image,src,'Rasm ochilmadi.');});
   };
   return;
  }
  if(tag==='book'&&activePage>=current.topic.page&&activePage<=(current.topic.through??current.topic.page)+1){
   const target=srcFor(current.book,activePage);
   if(!target)return;
   decorate('geo448-has-book');
   const frame=node('div',null,'geo448-frame'),plate=node('div','Darslik · '+activePage+'-bet ','geo448-plate');
   const zoom=link(target,'Kattalashtirish ↗');if(zoom)plate.append(zoom);
   board.append(frame,plate);
   frame.textContent='Darslik beti yuklanmoqda…';
   sheet(target,520).then(c=>{if(now===gen)frame.replaceChildren(c)}).catch(()=>{if(now===gen)fillNotice(frame,target,'Bet ochilmadi.')});
   return;
  }
  const m=maps();
  const image=figure();
  const map=m[0]??null;
  const useMap=map;
  const useImage=!useMap&&image&&srcFor(current.book,image.page);
  // Only show imagery linked to this exact topic, never a generic map on a mismatch.
  const target=useMap||useImage;
  if(!target)return;
  decorate(useMap?'geo448-has-map':'geo448-has-book');
  const wrap=node('div',null,'geo448-frame'),info=node('div',useMap?target.label:'Darslik rasmi · '+image.page+'-bet','geo448-plate');
  const zoom=link(target,'PDF');
  if(zoom)info.append(' ',zoom);
  board.append(wrap,info);
  wrap.textContent='Rasm yuklanmoqda…';
  sheet(useMap?target:{...target,box:image.box},465).then(canvas=>{if(now===gen)wrap.replaceChildren(canvas)}).catch(()=>{if(now===gen)fillNotice(wrap,target,'Tasvir ochilmadi.')});
 }
 function placeCue(){
  if(!mapMark)return;
  mapMark.hidden=!mapCue;
  if(!mapCue)return;
  mapMark.style.left=(Math.max(0,Math.min(1,mapCue.x))*100)+'%';
  mapMark.style.top=(Math.max(0,Math.min(1,mapCue.y))*100)+'%';
  const label=node('strong',mapCue.label);
  mapMark.classList.toggle('far-right',mapCue.x>.63);
  mapMark.classList.toggle('near-top',mapCue.y<.28);
  mapMark.replaceChildren(label);
 }
 function renderTerms(){
  const list=data.terms?.[current.bookId]?.[current.topic.id]??[];
  const title=node('h2','Asosiy atamalar'), explanation=node('p',
   list.length?'Mavzuda uchraydigan tushunchalarning qisqa izohi. Barcha asl atamalar darslik sahifalarida ham saqlangan.':'Bu mavzu atamalari asl darslik sahifalarida.','geo448-foot');
  const dl=node('dl');
  for(const x of list){if(typeof x.term==='string'&&typeof x.definition==='string'){dl.append(node('dt',x.term),node('dd',x.definition));}}
  terms.replaceChildren(title,explanation,dl);
 }
 function renderMaterials(){
  const t=current.topic,b=current.book,last=Math.max(t.page,t.through??t.page);
  const heading=node('h2','Darslik rasmlari va xaritalar');
  const message=node('p','Asl darslikning '+t.page+(last>t.page?'–'+last:'')+'-betlari. Matn, chizmalar va rasmlar asl joyida.','geo448-foot');
  const controls=node('div',null,'geo448-mbuttons');
  const old=btn('‹ Avvalgi bet'),next=btn('Keyingi bet ›');
  const track=node('span');const linked=node('span');
  controls.append(old,track,next,linked);
  const region=node('div',null,'geo448-pdf-preview');
  const display=()=>{
   let token=++genMaterial;const tgt=srcFor(b,selectedPage);
   track.textContent=selectedPage+' / '+last;
   old.disabled=selectedPage<=t.page;next.disabled=selectedPage>=last;
   const source=link(tgt,'Asl betni ochish ↗');linked.replaceChildren(...(source?[source]:[]));
   if(!tgt)return;
   region.replaceChildren(node('p','Darslik beti yuklanmoqda…','geo448-empty'));
   sheet(tgt,800).then(c=>{if(token===genMaterial)region.replaceChildren(c);}).catch(()=>{if(token===genMaterial)fillNotice(region,tgt,'Betni bu yerda ko‘rsatib bo‘lmadi.');});
  };
  old.onclick=()=>{selectedPage=Math.max(t.page,selectedPage-1);display()};
  next.onclick=()=>{selectedPage=Math.min(last,selectedPage+1);display()};
  const bookPane=node('details',null,'geo448-book-pane');
  bookPane.open=!!materials.querySelector('.geo448-book-pane[open]');
  bookPane.append(node('summary','Kitob sahifalarini varaqlash'),controls,region);
  bookPane.ontoggle=()=>{if(bookPane.open)display();else ++genMaterial;};
  const mapPanel=node('div',null,'geo448-map-list');
  const ms=maps();
  if(ms.length){mapPanel.append(node('h3','Mavzuga mos TestUz xaritalari'));for(const m of ms){const a=link(m,m.label+' ↗');if(a)mapPanel.append(a);}}
  const globeNote=node('div',null,'geo448-foot');
  if(current.bookId==='g5'&&t.id==='t4'){
   const a=link(srcFor(b,17),'Darslikdagi Toshkent globusi · 11-rasm (17-bet) ↗');
   if(a){
    const show=btn('Darslikdagi globus rasmini ko‘rish');
    const original=node('div',null,'geo448-pdf-preview');
    let globeRequest=0;
    show.onclick=()=>{
     const target=srcFor(b,17), token=++globeRequest;
     original.replaceChildren(node('p','Toshkent globusi yuklanmoqda…','geo448-empty'));
     sheet({...target,box:[.52,.077,.86,.406]},650).then(c=>{if(token===globeRequest)original.replaceChildren(c);}).catch(()=>{if(token===globeRequest)fillNotice(original,target,'Rasm ochilmadi.')});
    };
    globeNote.append(a,' ',show,original);
   }
  }
  const cr=node('a','Yer tasviri: NASA Blue Marble');cr.href=NASA;cr.target='_blank';cr.rel='noopener';
  if((current.bookId==='g5'&&['t1','t4','t11'].includes(t.id))||(current.bookId==='g6'&&t.id==='t2'))globeNote.append(' ',cr);
  materials.replaceChildren(heading,message,...(globeNote.childNodes.length?[globeNote]:[]),bookPane,...(ms.length?[mapPanel]:[]));
 }
 return {
  topic(x){
   stop();++genMaterial;current=x;selectedPage=x.topic.page;active='';activePage=0;activeMap=null;mapCue=null;materials.replaceChildren();
   renderTerms();renderMaterials();
   loading.then(ok=>{if(ok&&current===x){renderTerms();renderMaterials();show(active)}});
  },
  scene(scene,enabled=true){active=String(scene?.visual||'');activePage=scene?.page||0;activeMap=scene?.map||null;mapCue=null;allowVisual=enabled;show(active);},
  cue(c){mapCue=c;placeCue();},
  stop,
  getCatalog(){return data;}
 };
}
