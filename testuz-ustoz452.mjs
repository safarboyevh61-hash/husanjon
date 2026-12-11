import {setupVoice,splitSentences} from './testuz-geo446-voice.mjs';
import {createTeacherMotion} from './testuz-ustoz451-motion.mjs';
import {customs} from './testuz-geo448-lessons.mjs';
import {mountLessonMedia,pdfPageText} from './testuz-geo452-media.mjs';
import {expanded as earlier} from './testuz-geo449-intro.mjs';
import {course451, improvement} from './testuz-geo451-content.mjs';
import {createLessonGate} from './testuz-dars451-gate.mjs';
import {grade5Lessons,grade5Assessments} from './testuz-geo452-grade5.mjs';
const expanded={...earlier,...improvement,...grade5Lessons};
const course={...course451,...grade5Assessments};
import {estimate,sections,textbookScenes} from './testuz-geo451-reader.mjs';
import {installLessonSaves} from './testuz-geo449-save.mjs';
import {lessonAudio,makeLessonWav} from './testuz-geo448-audio.mjs';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search), ROOT=new URL('.',import.meta.url);
const bookIds=['g5','g6','g7','g7y','g8','g9','g9y','g10','g10y'];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const player=$('monitor'),teacher=$('teacher');
const motion=createTeacherMotion(teacher,{reduced});
let books={},book=null,bookId='',topic=null,scenes=[],i=0,subtitles=false,muted=false;
let mode='full',sets=[],partIndex=0,bookStatus=[],readingRequest=0,readyLesson=false,estimated=0,replyCache=null;
const activeKey=()=>bookId+':'+topic?.id;
const longLesson=()=>expanded[activeKey()];
const gate=createLessonGate({container:$('lesson-assessment'),onNext:()=>openCourseNext(),onReady:()=>syncCourse(),onChange:()=>syncCourse(),canNext:()=>courseRows().indexOf(topic)<courseRows().length-1});
const coverage=new Set();
const coverageKey=()=> 'testuz.covered451.'+activeKey();
function hydrateCoverage(){
 coverage.clear();
 const lesson=longLesson();
 if(!lesson||!course[activeKey()])return;
 try{
  const rec=JSON.parse(localStorage.getItem(coverageKey())||'null');
  if(rec?.id===lesson.id&&Array.isArray(rec.indices))rec.indices.forEach(n=>{if(Number.isInteger(n)&&lesson.scenes[n])coverage.add(lesson.scenes[n]);});
 }catch{}
}
function saveCoverage(){
 const lesson=longLesson();if(!lesson||!course[activeKey()])return;
 try{localStorage.setItem(coverageKey(),JSON.stringify({id:lesson.id,indices:lesson.scenes.flatMap((s,n)=>coverage.has(s)?[n]:[])}))}catch{}
}

let mapCue=null;
function courseRows(){return (book?.topics||[]).filter(t=>course[bookId+':'+t.id]);}
function getProgress(key){
 try{return gate.getState?.(key)||{}}catch{return {}}
}
function openCourseTopic(t,area){
 setTopic(t,true);
 if(area==='quiz'||area==='homework'){requestAnimationFrame(()=>gate.open(area));}
}
function openCourseNext(){
 const a=courseRows(),n=a.indexOf(topic);
 if(n<0||!a[n+1]){catalog(true);return}
 openCourseTopic(a[n+1]);
}
function pendingHomework(){
 const root=$('lesson-due');
 const pending=Object.keys(course).filter(k=>{const p=getProgress(k);return p.homeworkReady&&!p.homeworkDone;});
 root.hidden=!pending.length;root.replaceChildren();
 if(!pending.length)return;
 const h=document.createElement('h2');h.textContent='Uy vazifasini topshirish vaqti';root.append(h);
 for(const k of pending){
  const [bid,tid]=k.split(':'),target=books[bid]?.topics.find(t=>t.id===tid);if(!target)continue;
  const btn=document.createElement('button');btn.type='button';btn.textContent=target.title+' ›';
  btn.onclick=()=>{if(bookId!==bid){$('grade').value=String(books[bid].grade);chooseGrade(books[bid].grade,bid);}openCourseTopic(target,'homework');};root.append(btn);
 }
}
function syncCourse(){
 pendingHomework();
 const root=$('course-rows'),rows=courseRows();
 const available=rows.length,passed=rows.filter(t=>getProgress(bookId+':'+t.id).quizDone).length;
 $('course-summary').textContent=bookId==='g5'?'5-sinf · '+passed+' / '+available+' test yakunlandi':'Geografiya · Dars, test va uy vazifasi';
 root.replaceChildren();
 if(!rows.length){root.textContent='Bu nashrda testli darslar hali qo‘shilmagan.';return;}
 const label=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;return el;};
 rows.forEach((t,j)=>{
  const key=bookId+':'+t.id,progress=getProgress(key),prev=j===0||getProgress(bookId+':'+rows[j-1].id).quizDone;
  const row=document.createElement('article');
  const lesson=label('button','▶ '+t.number+'. '+t.title);lesson.type='button';
  lesson.disabled=!prev&&t!==topic&&!progress.completedAt;lesson.onclick=()=>openCourseTopic(t);
  const quiz=label('button',progress.quizDone?'✓ Test yakunlandi':'10 ta test');quiz.type='button';quiz.disabled=!progress.completedAt;quiz.onclick=()=>openCourseTopic(t,'quiz');
  const hw=label('button',progress.homeworkDone?'✓ Uy vazifasi':'Uy vazifasi');hw.type='button';hw.disabled=!progress.completedAt;hw.onclick=()=>openCourseTopic(t,'homework');
  if(t===topic)lesson.setAttribute('aria-current','true');
  row.append(lesson,quiz,hw);root.append(row);
 });
}

let state='ready',generation=0,ac=null,analyser=null,gain=null,source=null,frame=0,phrase='',startedAt=0,acc=0;
let pauseResolve=null,activePCM=null,activeRate=24000,voiceRms=.04;
function releasePause(){if(pauseResolve){const next=pauseResolve;pauseResolve=null;next();}}
const audioMemo=new Map();
const cacheAudio=(s,pcm)=>{if(audioMemo.size>=36)audioMemo.delete(audioMemo.keys().next().value);audioMemo.set(s,pcm);};
const titleText=t=>String(t||'').replace(/\s+/g,' ').trim();
const searchKey=t=>titleText(t).toLocaleLowerCase('uz').replace(/[‘’ʻʼ'`]/gu,'');
const say=s=>$('status').textContent=s;
const option=(value,label)=>new Option(label,value);
const safeBook=/^darslik-geo-(?:[5-9]|10)(?:-(?:2022|2026)-[123])?\.pdf$/;
const media=mountLessonMedia({board:$('lesson-visual'),materials:$('lesson-materials'),terms:$('lesson-terms'),bookGetter:()=>book});
const saved=installLessonSaves({getBooks:()=>books,transcript:(bid,t)=>expanded[bid+':'+t.id]?.scenes.map(s=>s.title+'\n'+s.spoken).join('\n\n')||t.text,getCurrent:()=>({bookId,book,topic}),open:(id,tid)=>{
 if(!books[id])return;
 $('grade').value=String(books[id].grade);
 chooseGrade($('grade').value,id);
 const found=book.topics.find(t=>t.id===tid);if(found)setTopic(found,true);
}});
function short(s){
 const val=titleText(s);
 if(val.length<=122)return val;
 const part=val.slice(0,119);return part.slice(0,part.lastIndexOf(' '))+'…';
}
function makeScenes(t){
 if(mode==='full'&&longLesson())return longLesson().scenes;
 const custom=customs[bookId+':'+t.id];if(custom)return custom;
 const parts=splitSentences(t.text||'').filter(x=>x.length>5);
 return parts.map((s,n)=>({title:n===0?t.title:n===parts.length-1?'Eslab qoling':'Mavzuni tushunamiz',screen:short(s),note:s,spoken:s}));
}
function pageLink(){
 let n=topic.page;
 for(const [file,len] of book.parts){
  if(!safeBook.test(file))return null;
  if(n<=len)return new URL(file,ROOT).href+'#page='+n;
  n-=len;
 }
 return null;
}
function timeText(sec){
 let n=Math.max(0,Math.floor(sec));
 return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
}
function counter(){
 const active=source&&ac?Math.max(0,ac.currentTime-startedAt):0;
 $('counter').textContent=timeText(acc+active)+(estimated?' / ~'+timeText(estimated):'')+' · '+(i+1)+'/'+Math.max(scenes.length,1);
}
function changePhase(next){
 state=next;player.dataset.phase=next;
 const label=next==='playing'?'Pauza':next==='loading'?'Yuklanmoqda…':next==='paused'?'Davom etish':next==='ended'?'Qayta ko‘rish':'Boshlash';
 $('play').textContent=(next==='playing'?'Ⅱ ':next==='loading'?'':'▶ ')+label;
 $('play').setAttribute('aria-label',label);
 $('play').disabled=!scenes.length;
 $('center').setAttribute('aria-label',label);
 $('center').disabled=!scenes.length||next==='loading';
 $('center').hidden=next==='playing'||next==='loading';
 if(next!=='playing')motion.stop();
}
function paintScene(n){
 i=n;const s=scenes[n];if(!s)return;
 $('step').textContent= 'DARS · '+(n+1)+' / '+scenes.length;
 $('slideTitle').textContent=s.title;
 $('slideText').textContent=s.screen;
 $('timeline').value=String(n+1);
 $('timeline').setAttribute('aria-valuetext',(n+1)+'-qism, jami '+scenes.length);
 $('notes').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',String(j===n)));
 player.classList.toggle('geo451-map-mode',s.visual==='textbook-map');
 motion.scene(n,s.visual);media.scene(s);mapCue=null;
 $('slide').classList.remove('swap');
 if(!reduced.matches)requestAnimationFrame(()=>{if(i===n)$('slide').classList.add('swap')});
 counter();
}
function showCaption(){
 $('caption').hidden=!subtitles||!phrase;
 $('caption').textContent=phrase;
}
function cancel(){
 generation++;releasePause();
 if(source){try{source.stop()}catch{}source=null}
 if(frame)cancelAnimationFrame(frame);frame=0;motion.stop();
 startedAt=0;acc=0;activePCM=null;phrase='';showCaption();counter();
}
function seek(n,auto){
 if(!readyLesson&&mode!=='short')return;
 if(n<0||n>=scenes.length)return;
 cancel();paintScene(n);changePhase('ready');say('Bu qismni tinglash uchun «Boshlash»ni bosing.');
 if(auto)go();
}
function animate(token){
 if(frame)cancelAnimationFrame(frame);
 if(state!=='playing'||token!==generation)return;
 let lastFrame=0;
 const tick=now=>{
  if(state!=='playing'||token!==generation){motion.stop();frame=0;return}
  if(now-lastFrame>=31){
   lastFrame=now;
   counter();
   if(!reduced.matches&&source&&activePCM){
    const pos=Math.max(0,ac.currentTime-startedAt);
    motion.frame({now,pos,pcm:activePCM,rate:activeRate,rms:voiceRms,duration:activePCM.length/activeRate});
   }
  }
 frame=requestAnimationFrame(tick);
 };
 frame=requestAnimationFrame(tick);
}
function unlock(){
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw Error('audio');
 if(!ac){
  ac=new Audio({sampleRate:24000});analyser=ac.createAnalyser();analyser.fftSize=256;gain=ac.createGain();gain.gain.value=muted?0:1;
  analyser.connect(gain);gain.connect(ac.destination);
 }
 return ac.resume();
}
const parts=s=>splitSentences(s).flatMap(r=>r.match(/.{1,155}(?:\s+|$)|\S+/gu)||[]).map(r=>r.trim()).filter(Boolean);
let introMemo=null;
const audioPrefix=id=>id.startsWith('g5-t')?'testuz-geo452-':id==='kashfiyot'?'testuz-geo451-':'testuz-geo449-';
function introVoice(id){
 if(introMemo?.id!==id){ const record={id,promise:null};introMemo=record;record.promise=(async()=>{
  const prefix=audioPrefix(id);
  const [table,mp3]=await Promise.all([
   fetch(new URL(prefix+(id.startsWith('g5-t')?id+'-audio.json':'audio.json'),ROOT)).then(r=>{if(!r.ok)throw Error('index');return r.json()}),
   fetch(new URL(prefix+id+'.mp3',ROOT)).then(r=>{if(!r.ok)throw Error('voice');return r.arrayBuffer()})
  ]);const wav=await ac.decodeAudioData(mp3),pcm=wav.getChannelData(0);
  return line=>{const clip=table[id]?.[line];if(!clip)return null;const [at,len]=clip;return {data:pcm.slice(Math.round(at*wav.sampleRate),Math.round((at+len)*wav.sampleRate)),sampleRate:wav.sampleRate};};
 })().catch(e=>{if(introMemo===record)introMemo=null;throw e;});}
 return introMemo.promise;
}
async function go(){
 if(!scenes.length||state==='loading')return;
 if(state==='paused'){
  try{await unlock();changePhase('playing');releasePause();animate(generation);say('AI ustoz tushuntiryapti.');}catch{say('Ovozni yoqish uchun qayta bosing.');}
  return;
 }
 if(state==='ended'){paintScene(0);acc=0;}
 const token=++generation,valid=()=>token===generation;
 try{
  const audioReady=unlock();
  changePhase('loading');say('Ustoz ovozi tayyorlanmoqda…');
  await audioReady;if(!valid())return;
  if(mode!=='short'&&!readyLesson){
   const result=await loadReading(valid);
   if(!result||!valid())return;
   pickPart(0,false);
  }
  let readyVoice=null,fallback=null;
  try{readyVoice=mode==='full'&&longLesson()?await introVoice(longLesson().id):await lessonAudio(ac,bookId)}catch(_){}
  if(!valid())return;
  for(let k=i;k<scenes.length;k++){
   if(!valid())return;
   const scene=scenes[k], p=parts(scene.spoken);let delivered=0;
   paintScene(k);
   for(const line of p){
    if(!valid())return;
    const voiceKey=bookId+' '+line;
    let clip=audioMemo.get(voiceKey);
    if(!clip){
     clip=readyVoice?.(line);
     if(!clip){fallback ||= await setupVoice();clip={data:await fallback(line),sampleRate:24000};}
     if(valid()&&clip?.data?.length)cacheAudio(voiceKey,clip);
    }
    const pcm=clip?.data;
    const rate=clip?.sampleRate||24000;
    if(!valid())return;
    if(state==='paused')await new Promise(resolve=>{pauseResolve=resolve});
    if(!valid())return;
    if(!pcm?.length)continue;
    const buffer=ac.createBuffer(1,pcm.length,rate);buffer.copyToChannel(pcm,0);
    const node=ac.createBufferSource();node.buffer=buffer;node.connect(analyser);
    source=node;activePCM=pcm;activeRate=rate;
    let energy=0, count=0;for(let j=0;j<pcm.length;j+=31){energy+=pcm[j]*pcm[j];count++}
    voiceRms=Math.max(.001,Math.sqrt(energy/Math.max(1,count)));
    startedAt=ac.currentTime;phrase=line;
    const cue=scene.cues?.find(c=>line.toLocaleLowerCase('uz').includes(c.match.toLocaleLowerCase('uz')));
    if(cue){mapCue=cue;media.cue(mapCue);}
    motion.phrase(line,!!cue);showCaption();changePhase('playing');animate(token);
    say(scenes[k].reading?'Ustoz darslik sahifasini o‘qiyapti.':'AI ustoz tushuntiryapti.');
    await new Promise(resolve=>{node.onended=resolve;node.start()});node.disconnect();
    if(!valid())return;
    acc+=buffer.duration;delivered++;source=null;activePCM=null;counter();
   }
   if(mode==='full'&&longLesson()&&p.length&&delivered===p.length){
    coverage.add(scene);saveCoverage();
    if(course[activeKey()]&&longLesson().scenes.every(s=>coverage.has(s))){
     gate.finish(activeKey());syncCourse();
    }
   }
  }
  if(valid()){phrase='';showCaption();changePhase('ended');say(partIndex+1<sets.length?'Qism tugadi. «Keyingi qism» orqali shu mavzuni davom ettiring.':course[activeKey()]&&mode==='full'&&longLesson().scenes.every(s=>coverage.has(s))?'Dars tugadi. Pastda test va uy vazifasi ochildi.':course[activeKey()]&&mode==='full'&&!getProgress(activeKey()).completedAt?'Testni ochish uchun o‘tkazib yuborilgan qismlarni ham ko‘ring.':'Dars tugadi. Qayta ko‘ring yoki keyingi mavzuga o‘ting.');}
 }catch{if(valid()){if(source){try{source.stop()}catch{}source=null}changePhase('ready');say('Ovoz yuklanmadi. Internetni tekshirib yana bosing. Izohlar pastda ko‘rinib turibdi.');}}
}
async function toggle(){
 if(state==='playing'){
  changePhase('paused');say('Dars pauzada.');
  try{await ac?.suspend()}catch{}
 }else if(state==='loading'){cancel();changePhase('ready');say('Ovoz tayyorlash to‘xtatildi.');}
 else go();
}
let audioSaving=false;
$('save-audio').onclick=async()=>{
 if(audioSaving||!scenes.length)return;
 if(mode==='full'&&longLesson()){
  const file=document.createElement('a');file.href=new URL(audioPrefix(longLesson().id)+longLesson().id+'.mp3',ROOT);
  file.download='TestUz-'+bookId+'-'+topic.id+'-geografiya.mp3';document.body.append(file);file.click();file.remove();return;
 }
 if(mode!=='short')return;
 audioSaving=true;$('save-audio').disabled=true;
 const label='TestUz-'+bookId+'-'+topic.id+'-dars.wav';
 const edition=bookId,script=scenes.flatMap(x=>parts(x.spoken));
 try{
  $('save-audio').textContent='Ovoz fayli tayyorlanmoqda…';
  if(!ac)await unlock();
  const get=await lessonAudio(ac,edition), clips=script.map(get);
  if(clips.some(x=>!x))throw Error('missing');
  const blob=makeLessonWav(clips),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=label;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  $('save-audio').textContent='Ovoz yuklab olindi';
 }catch{$('save-audio').textContent='Ovozni saqlab bo‘lmadi. Qayta urinib ko‘ring.'}
 finally{audioSaving=false;$('save-audio').disabled=!scenes.length}
};
$('play').onclick=toggle;$('center').onclick=toggle;
$('mute').onclick=()=>{muted=!muted;if(gain)gain.gain.value=muted?0:1;$('mute').textContent=muted?'🔇':'🔊';$('mute').setAttribute('aria-pressed',String(muted));$('mute').setAttribute('aria-label',muted?'Ovozni yoqish':'Ovozni o‘chirish')};
$('sub').onclick=()=>{subtitles=!subtitles;$('sub').setAttribute('aria-pressed',String(subtitles));$('sub').setAttribute('aria-label',subtitles?'Subtitrni o‘chirish':'Subtitrni yoqish');showCaption()};
$('timeline').onchange=()=>seek(+$('timeline').value-1,state==='playing');
function fullUI(on){$('full').setAttribute('aria-pressed',String(on));$('full').setAttribute('aria-label',on?'Katta ekrandan chiqish':'Katta ekran');document.body.classList.toggle('full-lock',on);}
async function full(){
 if(document.fullscreenElement===player){try{await document.exitFullscreen()}catch{}return}
 if(player.classList.contains('full-fallback')){player.classList.remove('full-fallback');fullUI(false);return}
 try{if(!player.requestFullscreen)throw Error('fallback');await player.requestFullscreen();fullUI(true)}
 catch{player.classList.add('full-fallback');fullUI(true)}
}
$('full').onclick=full;
document.addEventListener('fullscreenchange',()=>fullUI(document.fullscreenElement===player||player.classList.contains('full-fallback')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&player.classList.contains('full-fallback'))full()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')toggle();else if(!document.hidden)pendingHomework()});
setInterval(()=>{if(!document.hidden)pendingHomework()},60000);
function paintNotes(){
 $('timeline').max=String(Math.max(1,scenes.length));$('timeline').disabled=scenes.length<2||(mode!=='short'&&!readyLesson);
 $('save-audio').disabled=!scenes.length||mode==='book'||(mode==='full'&&!longLesson());
 $('save-audio').hidden=$('save-audio').disabled;
 $('notes').replaceChildren(...scenes.map((s,j)=>{
  const li=document.createElement('li'),btn=document.createElement('button');btn.type='button';btn.textContent=s.reading?short(s.note):s.note;btn.onclick=()=>seek(j,state==='playing');li.append(btn);return li;
 }));
 $('parts').hidden=sets.length<2;
 $('part-number').textContent=(partIndex+1)+' / '+sets.length;
 $('prev-part').disabled=partIndex===0;$('next-part').disabled=partIndex+1>=sets.length;
 $('book-warnings').textContent=bookStatus.length?'Ayrim sahifalarda ovozga aylantirib bo‘lmaydigan matn yoki rasm bor: '+bookStatus.join(', ')+'-bet. Asl betlari saqlangan.':'';
}
function pickPart(n,reset=true){
 if(reset)cancel();
 partIndex=n; scenes=sets[n]||[];acc=0;
 estimated=(mode==='full'&&sets.length===1?longLesson()?.actualSeconds:null)??scenes.reduce((sum,s)=>sum+estimate(s.spoken)+1,0);
 paintNotes();paintScene(0);
 if(reset){changePhase('ready');say('Tinglash uchun ▶ tugmasini bosing.');}
}
async function loadReading(valid){
 const token=++readingRequest;
 const still=()=>valid()&&token===readingRequest;
 const result=replyCache||await textbookScenes(book,topic,{getPage:pdfPageText,valid:still,progress:p=>{
  if(still())say('Asl darslikning '+p+'-beti tayyorlanmoqda…');
 }});
 if(!result||!still())return false;
 replyCache=result;bookStatus=result.warning;
 sets=sections(mode==='book'?result.rows:[...makeScenes(topic),...result.rows]);
 readyLesson=true;
 return true;
}
function loadMode(reset=true){
 if(reset)cancel();
 readingRequest++;readyLesson=mode==='short'||(mode==='full'&&longLesson());
 bookStatus=[];estimated=0;
 scenes=topic?makeScenes(topic):[];
 if(mode==='book'&&topic)scenes=[{title:'Darslikning asl matni',screen:'Matn sahifama-sahifa o‘qiladi',note:'Asl sahifalar, rasmlar va jadvallar',spoken:topic.title,visual:'book',page:topic.page}];
 sets=readyLesson?sections(scenes):[];
 if(readyLesson&&sets.length)pickPart(0,false);else {partIndex=0;paintNotes();paintScene(0);}
 if(mode==='short')$('notes-title').textContent='Qisqa sharh';
 else if(mode==='book')$('notes-title').textContent='Darslik sahifalari';
 else $('notes-title').textContent='Batafsil dars';
 $('mode-detail').hidden=!topic;
 $('mode-detail').textContent=mode==='short'?'Mavzuning asosiy fikrlari.':mode==='book'?'PDF matni avtomatik o‘qiladi. Jadval, chizma va ajralmaydigan so‘zlarni asl sahifada tekshiring.':longLesson()?'Ustoz darslikka tayanib tushuntiradi. Darsdan keyin mavzu testi va uyga vazifa ochiladi.':'Avval AI ustozning izohi, keyin mavzuning asl darslik sahifalari. Uzun mavzular qismlarga bo‘linadi.';
 const prompts=mode==='short'?'Qisqa sharhni tinglash uchun ▶ tugmasini bosing.':'Darsni boshlash uchun ▶ tugmasini bosing.';
 changePhase('ready');say(topic?prompts:'Bu mavzu topilmadi.');
}
$('mode').onchange=()=>{mode=$('mode').value;loadMode();};
$('start-first').onclick=()=>{
 if(bookId!=='g5'||!book?.topics[0])return;
 $('mode').value='full';mode='full';
 try{const url=new URL(location.href);url.searchParams.delete('mavzu');history.replaceState(history.state,'',url);}catch{}
 setTopic(book.topics[0],true);
};
$('prev-part').onclick=()=>{if(partIndex>0)pickPart(partIndex-1)};
$('next-part').onclick=()=>{if(partIndex+1<sets.length)pickPart(partIndex+1)};
function setTopic(t,scroll=false){
 cancel();topic=t;hydrateCoverage();replyCache=null;
 $('title').textContent=t?.title||'Geografiya darsliklari';
 $('book').textContent=book?book.grade+'-sinf · '+book.year+'-yil nashri · '+book.title:'';
 $('source').hidden=!t;
 const showOrder=bookId==='g5'&&Boolean(t);
 $('book-path').hidden=!showOrder;
 $('lesson-position').textContent=showOrder?'5-sinf · '+t.number+' / '+book.topics.length+'-mavzu':'';
 $('start-first').hidden=!showOrder||t===book?.topics[0];
 if(t){const url=pageLink();if(url)$('source').href=url;else $('source').hidden=true;}
 $('next').disabled=!t||book.topics.indexOf(t)===book.topics.length-1;
 $('mode').disabled=!t;
 if(t){media.topic({bookId,book,topic:t});saved.refresh();}
 loadMode(false);
 if(mode==='full'&&readyLesson&&coverage.size&&!getProgress(activeKey()).completedAt){
  const j=scenes.findIndex(s=>!coverage.has(s));if(j>0){paintScene(j);say('Qolgan joydan davom etish uchun «Boshlash»ni bosing.');}
 }
 const lesson=course[activeKey()];
 if(lesson)gate.show({...lesson,id:activeKey(),title:t.title});else gate.clear();
 syncCourse();
 list();
 if(scroll)window.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});
}
function list(){
 if(!book)return;
 const term=searchKey($('search').value);
 const rows=term?book.topics.filter(t=>searchKey(t.title).includes(term)):book.topics;
 $('count').textContent=rows.length+' ta mavzu · '+book.year+'-yil nashri';
 $('topics').replaceChildren(...rows.map(t=>{
  const btn=document.createElement('button');btn.type='button';btn.textContent=t.number+'. '+t.title;btn.dataset.id=t.id;
  btn.setAttribute('aria-current',String(t===topic));
  btn.onclick=()=>{catalog(false);setTopic(t,true);};return btn;
 }));
}
function catalog(show){$('catalog').hidden=!show;$('showCatalog').setAttribute('aria-expanded',String(show));if(show)$('catalog').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});}
$('showCatalog').onclick=()=>catalog($('catalog').hidden);
$('next').onclick=()=>{if(book&&topic){const t=book.topics[book.topics.indexOf(topic)+1];if(t)setTopic(t,true);}};
function chooseBook(id){bookId=id;book=books[id];$('search').value='';setTopic(book?.topics[0]||null);}
function chooseGrade(g,id){
 const choices=bookIds.filter(k=>books[k].grade===+g);
 $('edition').replaceChildren(...choices.map(k=>option(k,books[k].year+' · '+books[k].title)));
 $('edition').value=choices.includes(id)?id:choices[0];chooseBook($('edition').value);
}
$('grade').onchange=()=>chooseGrade($('grade').value);$('edition').onchange=()=>chooseBook($('edition').value);$('search').oninput=list;
$('back').onclick=e=>{try{const r=new URL(document.referrer);if(r.origin===location.origin&&r.pathname.endsWith('/husanjon/')){e.preventDefault();history.back()}}catch{}};
changePhase('ready');
try{
 const result=await fetch(new URL('testuz-geo446-books.json',ROOT));if(!result.ok)throw Error('load');
 books=await result.json();if(bookIds.some(k=>!books[k]?.topics?.length))throw Error('books');
 const open=bookIds.includes(query.get('kitob'))?query.get('kitob'):'g5';
 $('grade').replaceChildren(...[5,6,7,8,9,10].map(g=>option(g,g+'-sinf')));
 $('grade').value=books[open].grade;chooseGrade(books[open].grade,open);
 const match=book.topics.find(t=>t.id===query.get('mavzu'));if(match)setTopic(match);
 for(const id of ['grade','edition','search'])$(id).disabled=false;
}catch{say('Darsliklar yuklanmadi. Internetni tekshirib, sahifani yangilang.');}
