import {world} from './testuz-car-race-v2-world.mjs';
import {drivingSound} from './testuz-car-race-v2-drive-audio.mjs';
import {CAP,LAP,LAPS,TOTAL,LANES,CARS,newCar,advance,quiz,gateD,answer,pictureFor,SUBJECTS,QUESTION_COUNT,PROTOCOL,subjectName} from './testuz-car-race-v2-rules.mjs';
import * as voice from './testuz-car-race-v2-speech.mjs';
const $=x=>document.getElementById(x), dom=document.body,error=$('error'), ui=world($('stage'));
const modelNames={'tracker':'Chevrolet Tracker','tahoe':'Chevrolet Tahoe','gelik':'Gelik','gentra':'Gentra','gentra-tuning':'Gentra Tuning','malibu':'Malibu 2','damas':'Damas YPX','lacetti':'Lacetti YPX'};
const fx=drivingSound();let cabin=false,braking=false,serviceBrake=false,soundOn=true;try{cabin=localStorage.tzRaceCamera==='cabin';soundOn=localStorage.tzRaceSound!=='off'}catch{}
let model=CARS[0],nick='',subject='geo',showroom=false,pendingModel=null;for(const [value,label] of Object.entries(SUBJECTS))$('subject').append(new Option(label,value));try{subject=subjectName(localStorage.tzRaceSubject)}catch{}$('subject').value=subject;$('subject').onchange=()=>{subject=subjectName($('subject').value);try{localStorage.tzRaceSubject=subject}catch{}};try{model=localStorage.tzRace20Model||model;nick=localStorage.tzRace20Name||''}catch{}if(!CARS.includes(model))model=CARS[0];$('name').value=nick;
const privatePreview=document.documentElement.dataset.preview==='1';if(privatePreview){$('online').hidden=true;$('lobby').querySelector('details').hidden=true;$('count').textContent='Mashq rejimi';$('rank').querySelector('strong').firstChild.textContent='Mashq poygasi ';}
let mode='lobby',ws=null,id='preview',s=null,hold=0,prev=performance.now(),lastTx=0,seed=0,soloStart=0,finish=false,eventIndex=-1,flash=0,activeRound=null,clearError=0,shownRank='';
const preview=[{id:'preview',name:'Siz',model,x:0,d:-3,s:0},...Array.from({length:19},(_,j)=>({id:'v'+j,x:LANES[j%4],d:Math.floor(j/4)*7+3,s:0,model:(j<4?CARS[(j+1)%CARS.length]:undefined)}))];
function name(){let n=$('name').value.trim()||'Poygachi';try{localStorage.tzRace20Name=n}catch{}return n;}
function tell(text){error.hidden=false;error.textContent=text;clearTimeout(clearError);clearError=setTimeout(()=>{error.hidden=true},6500)}
if(!ui){tell('Bu qurilmada 3D tasvir ochilmadi. Chrome brauzerini yangilang va qayta urinib ko‘ring.');$('solo').disabled=true;$('online').disabled=true;$('join').disabled=true;$('create').disabled=true;}
function rank(list,count){const subset=list.slice(0,5),signature=JSON.stringify([subset.map(p=>[p.name,p.id]),count]);if(signature===shownRank)return;shownRank=signature;$('count').textContent=privatePreview?'Mashq rejimi':count+' / '+CAP;const ol=$('names');ol.replaceChildren();for(const p of subset){const li=document.createElement('li');li.textContent=p.name+(p.id===id?' · Siz':'');ol.append(li)}}
function switchView(racing){if(racing&&!dom.classList.contains('race'))$('speed').querySelector('b').textContent='20';dom.classList.toggle('race',racing);$('lobby').hidden=racing;$('hud').hidden=!racing;$('controls').hidden=!racing||finish;}
function reset(){hold=0;braking=false;serviceBrake=false;fx.stop();stopRound();closePanel();$('brake').setAttribute('aria-pressed','false');$('service-brake').setAttribute('aria-pressed','false');finish=false;eventIndex=-1;flash=0;activeRound=null;$('result').hidden=true;$('signal').textContent='';$('panel').hidden=true;}
function exit(){openEpoch++;if(ws){let w=ws;ws=null;w.close()}mode='lobby';id='preview';s=null;reset();dom.classList.remove('inroom');$('begin').hidden=true;$('leave').hidden=true;$('room').textContent='';switchView(false);rank([],0);}
function solo(){if(!ui)return;fx.unlock();exit();voice.unlockQuestion?.();subject=subjectName($('subject').value);mode='solo';id='local';seed=Math.floor(Math.random()*QUESTION_COUNT);soloStart=performance.now()+4000;s={cars:[newCar(id,name(),model,2),...Array.from({length:9},(_,n)=>newCar('bot'+n,'Bot '+(n+1),CARS[(n+2)%CARS.length],n<2?n:n+1))],start:soloStart,now:performance.now()};switchView(true);}
let openEpoch=0;
async function openOnline(opts={}){
 if(privatePreview)return;
 if(!ui)return;fx.unlock();exit();voice.unlockQuestion?.();subject=subjectName($('subject').value);mode='online';$('room').textContent='Xonaga ulanmoqda…';let link=new URL(document.documentElement.dataset.socket||'./race-socket',location.href);if(link.protocol==='https:')link.protocol='wss:';if(link.protocol==='http:')link.protocol='ws:';
 const attempt=++openEpoch;
 if(link.host!==location.host&&link.protocol==='wss:'){
  $('room').textContent='Server uyg‘onmoqda. Birinchi ulanish bir daqiqagacha cho‘zilishi mumkin.';
  $('leave').hidden=false;
  try{await fetch(new URL('/health','https://'+link.host),{mode:'no-cors',cache:'no-store',signal:AbortSignal.timeout(65000)})}catch{}
  if(attempt!==openEpoch||mode!=='online')return;
  $('room').textContent='Xonaga ulanmoqda…';
 }
 let w;try{w=new WebSocket(link)}catch{exit();tell('Onlayn serverga ulanib bo‘lmadi.');return}ws=w;
 w.onopen=()=>{if(w===ws)w.send(JSON.stringify({t:'join',v:PROTOCOL,name:name(),model,subject,...opts}))};
 w.onmessage=e=>{if(w!==ws)return;let m;try{m=JSON.parse(e.data)}catch{return}
 if(m.t==='error'){exit();tell(m.message);return}
 if(m.t==='joined'){if(m.v!==PROTOCOL){exit();tell('Bu onlayn server eski qoidalardan foydalanmoqda.');return}id=m.id;subject=subjectName(m.subject);dom.classList.add('inroom');$('leave').hidden=false;$('room').textContent=SUBJECTS[subject]+' · Xona kodi: '+m.code;return}
 if(m.t==='state'){s=m;s.received=performance.now();if(m.start&&m.now>=m.start){switchView(true)}else if(m.start){$('signal').textContent=Math.max(1,Math.ceil((m.start-m.now)/1000));}
  $('begin').hidden=!!m.start||m.owner!==id||m.cars.length<2;$('leave').hidden=false;rank(m.cars,m.cars.length);}
 };
 w.onclose=()=>{if(ws!==w)return;exit();tell('Onlayn aloqa uzildi. Yana urinib ko‘ring.')};
 w.onerror=()=>{if(ws===w)tell('Onlayn aloqa ochilmadi.')};
}
$('solo').onclick=solo;$('online').onclick=()=>openOnline();$('create').onclick=()=>openOnline({private:true});$('join').onclick=()=>{const code=$('code').value.trim().toUpperCase();if(!/^[0-9A-F]{6}$/.test(code)){tell('Olti belgili xona kodini kiriting.');return}openOnline({code})};$('begin').onclick=()=>ws?.readyState===1&&ws.send('{"t":"start"}');$('leave').onclick=exit;$('quit').onclick=exit;$('again').onclick=exit;
function displayAudio(){const b=$('sound');b.textContent=soundOn?'Ovoz: yoqilgan':'Ovoz: o‘chiq';b.setAttribute('aria-label',soundOn?'Mashina ovozini o‘chirish':'Mashina ovozini yoqish');b.setAttribute('aria-pressed',String(soundOn));fx.setMute(!soundOn);}
function displayCamera(){const b=$('camera');b.textContent=cabin?'Tashqi kamera':'Salon';b.setAttribute('aria-pressed',String(cabin));}
displayAudio();displayCamera();
$('camera').onclick=()=>{cabin=!cabin;try{localStorage.tzRaceCamera=cabin?'cabin':'outside'}catch{}displayCamera()};
$('sound').onclick=()=>{soundOn=!soundOn;try{localStorage.tzRaceSound=soundOn?'on':'off'}catch{}displayAudio();if(soundOn)fx.unlock()};
const p=$('panel'),content=$('content');
function closePanel(){
 if(showroom)preview[0].model=model;
 p.hidden=true;showroom=false;pendingModel=null;p.classList.remove('showroom');
}
$('close').onclick=closePanel;
function para(t){const el=document.createElement('p');el.textContent=t;content.append(el);}
for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{closePanel();p.hidden=false;showroom=b.dataset.panel==='car';p.classList.toggle('showroom',showroom);content.replaceChildren();let h=document.createElement('h2');h.textContent={car:'Mashina tanlash',map:'Marshrut',score:'Joriy poyga reytingi',rules:'Poyga qoidalari'}[b.dataset.panel];content.append(h);
 if(b.dataset.panel==='car'){
  const grid=document.createElement('div');grid.className='car-grid';pendingModel=model;
  for(const key of CARS){
   const q=document.createElement('button');q.type='button';q.textContent=modelNames[key];q.dataset.model=key;q.classList.toggle('active',model===key);q.setAttribute('aria-pressed',String(model===key));
   q.onclick=()=>{pendingModel=key;preview[0].model=key;for(const k of grid.children){const active=k.dataset.model===key;k.classList.toggle('active',active);k.setAttribute('aria-pressed',String(active));}};
   grid.append(q);
  }
  const apply=document.createElement('button');apply.type='button';apply.className='go garage-select';apply.textContent='Tanlangan mashinani saqlash';
  apply.onclick=()=>{if(dom.classList.contains('inroom')){tell('Mashinani o‘zgartirish uchun avval xonadan chiqing.');return;}model=pendingModel;try{localStorage.tzRace20Model=model}catch{}closePanel();};
  content.append(grid,apply);
 }
 if(b.dataset.panel==='map'){const clone=$('route').querySelector('svg').cloneNode(true);clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));clone.style.width='100%';clone.style.maxHeight='210px';content.append(clone);para('3 doira · 900 metr · 10 ta savol darvozasi.');}
 if(b.dataset.panel==='score')para(s?.cars?.length?s.cars.map((a,i)=>i+1+'. '+a.name+' ('+a.correct+' ta)').join(' · '):'Reyting poyga boshlanganda ko‘rinadi.');
 if(b.dataset.panel==='rules'){para('Mashinani boshqarish uchun chap yoki o‘ng tugmani bosib turing. Klaviaturada ← va → tugmalari ishlaydi.');para('Salon tugmasi ichki kamerani yoqadi. Tezlikni pasaytirish uchun qo‘l tormozini yoki klaviaturadagi bo‘sh joy tugmasini bosib turing.');para('Har bir mashina 20 km/soatdan boshlaydi. To‘g‘ri javob poyga tezligini 2 km/soat oshiradi, xato javob 2 km/soat kamaytiradi.');para('AI 10 ta savol va variantlarni o‘qiydi. Ovoz tugagach A, B, C yoki D ni tanlang. Rasmli savolda rasm ko‘rinadi.');para('Mashq rejimida botlar bor. Onlayn xonada faqat haqiqiy o‘yinchilar, bir xonada 20 nafargacha. Xona egasi ikki yoki ko‘proq o‘yinchi bo‘lsa boshlay oladi.');}
};
function sendInput(){if(ws?.readyState===1)ws.send(JSON.stringify({t:'steer',v:hold,b:braking,sb:serviceBrake}));}
function steer(x){if(hold===x)return;hold=x;sendInput();}
function setBrake(b){if(braking===b)return;braking=b;$('brake').setAttribute('aria-pressed',String(b));if(b){fx.unlock();fx.brakePressed()}sendInput();}
for(const [key,x] of [['left',-1],['right',1]]){const b=$(key);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);steer(x)};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{if(hold===x)steer(0)}}
function setService(b){if(serviceBrake===b)return;serviceBrake=b;$('service-brake').setAttribute('aria-pressed',String(b));if(b){fx.unlock();fx.brakePressed('service')}sendInput();}
const br=$('brake'),service=$('service-brake');
function holdBrake(button,set){
 let ptr=null;button.onpointerdown=e=>{if(finish||ptr!==null)return;e.preventDefault();ptr=e.pointerId;button.setPointerCapture(ptr);set(true)};
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{if(e.pointerId===ptr){ptr=null;set(false)}};
 button.onkeydown=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();e.stopPropagation();set(true)}};
 button.onkeyup=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();e.stopPropagation();set(false)}};
 return()=>{ptr=null;set(false)};
}
const releaseHand=holdBrake(br,setBrake),releaseService=holdBrake(service,setService);
const gateButtons=[...$('quizGates').querySelectorAll('[data-choice]')];
let voiceEpoch=0;
function stopRound(){
 voiceEpoch++;activeRound=null;voice.stopQuestion?.();fx.setDucked?.(false);$('quizDock').hidden=true;$('quizGates').hidden=true;$('quizRetry').hidden=true;
}
function playRound(r){
 const ticket=++voiceEpoch;
 r.ready=false;r.selected=false;$('quizGates').hidden=true;$('quizRetry').hidden=true;
 $('roundStatus').textContent='Savol '+(r.q.i+1)+' / '+QUESTION_COUNT+' · Tinglang';
 fx.setDucked?.(true);
 Promise.resolve().then(()=>voice.speakQuestion(r.q)).then(ok=>{
  if(ticket!==voiceEpoch||activeRound!==r)return;
  if(ok===false)throw Error('TTS did not play');
  r.ready=true;$('quizGates').hidden=false;gateButtons.forEach(b=>b.disabled=false);
  $('roundStatus').textContent='Savol '+(r.q.i+1)+' / '+QUESTION_COUNT+' · Javobni tanlang';
 }).catch(()=>{
  if(ticket!==voiceEpoch||activeRound!==r)return;
  $('roundStatus').textContent='Savol ovozi ijro etilmadi.';
  $('quizRetry').hidden=false;
 }).finally(()=>{if(ticket===voiceEpoch)fx.setDucked?.(false);});
}
$('quizRetry').onclick=()=>{if(activeRound){voice.unlockQuestion?.();playRound(activeRound)}};
function showRound(q){
 if(!q){if(activeRound)stopRound();return;}
 if(activeRound?.q.i===q.i)return;
 if(activeRound)stopRound();
 let r={q,ready:false,selected:false};activeRound=r;$('quizDock').hidden=false;
 const picture=q.picture||pictureFor(q.id),image=$('roundPicture');image.hidden=!picture;
 if(picture){image.src=picture.src;image.alt=picture.alt}else{image.removeAttribute('src');image.alt=''}
 playRound(r);
}
function choose(slot){
 const r=activeRound;if(!r?.ready||r.selected||finish)return;
 if(mode==='solo'){
  if(!answer(s.cars[0],slot,(performance.now()-soloStart)/1000,seed,subject))return;
 }else if(mode==='online'&&ws?.readyState===1){ws.send(JSON.stringify({t:'answer',i:r.q.i,slot}));}
 else return;
 r.selected=true;gateButtons.forEach(b=>b.disabled=true);$('roundStatus').textContent='Javob qabul qilinmoqda…';
}
for(const b of gateButtons)b.onclick=()=>choose(Number(b.dataset.choice));
window.addEventListener('keydown',e=>{if(!dom.classList.contains('race')||finish||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 const k=e.key.toLowerCase();
 if(activeRound?.ready&&!activeRound.selected&&['a','b','c','d'].includes(k)){e.preventDefault();choose(k.charCodeAt(0)-97);return;}
 if(e.code==='Space'&&(e.target.tagName!=='BUTTON'||e.target===br)){e.preventDefault();setBrake(true);}
 if(e.key==='ArrowDown'){e.preventDefault();setService(true);}
 if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();steer(e.key==='ArrowLeft'||e.key==='a'?-1:1);}
});
window.addEventListener('keyup',e=>{if(e.code==='Space')setBrake(false);if(e.key==='ArrowDown')setService(false);if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))steer(0);if(e.key==='Escape'){if(!p.hidden){closePanel();}else if(mode!=='lobby')exit();}});
let swipe=null;$('stage').addEventListener('pointerdown',e=>{if(!dom.classList.contains('race')||e.pointerType==='mouse')return;swipe={id:e.pointerId,x:e.clientX};$('stage').setPointerCapture(e.pointerId)});$('stage').addEventListener('pointermove',e=>{if(swipe?.id!==e.pointerId)return;let delta=e.clientX-swipe.x;steer(Math.abs(delta)>13?Math.sign(delta):0)});for(const type of ['pointerup','pointercancel','lostpointercapture'])$('stage').addEventListener(type,e=>{if(swipe?.id===e.pointerId){swipe=null;steer(0)}});
function releaseDriving(){steer(0);releaseHand();releaseService();}
window.addEventListener('blur',releaseDriving);document.addEventListener('visibilitychange',()=>{fx.setVisible(!document.hidden);if(document.hidden)releaseDriving();});
let lastResult=null;
const path=$('routePath'), pathLen=path.getTotalLength();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.max(.001,Math.min(.12,(now-prev)/1000));prev=now;if(!ui)return;
 let list=preview,next=null,nextD=null,timed=mode==='solo'?now:s?s.now+now-s.received:0;
 if(mode==='online'&&s){list=s.cars;next=s.next;nextD=s.nextD;if(now-lastTx>250&&(hold||braking||serviceBrake)&&ws?.readyState===1){lastTx=now;sendInput();}}
 if(mode==='solo'&&s){
  list=s.cars;const me=list[0],elapsed=(now-soloStart)/1000;
  if(elapsed>=0&&!finish){
   me.steer=hold;me.brake=braking;me.serviceBrake=serviceBrake;
   for(const car of list){
    if(car.id!==id){
     const j=Number(car.id.slice(3)),lane=(car.next+j)%4,target=LANES[lane];
     car.steer=Math.abs(target-car.x)>.85?Math.sign(target-car.x):0;
     if(car.round&&elapsed>car.round.readyAt+1.35+j*.52){
      const q=quiz(car.next,seed,subject);
      answer(car,(car.next*3+j)%5<2?(q.slot+1+j%3)%4:q.slot,elapsed,seed,subject);
     }
    }
    advance(car,dt,elapsed,seed,subject);
   }
   list=[...list].sort((a,b)=>a.finished&&b.finished?a.finished-b.finished:a.finished?-1:b.finished?1:b.d-a.d);
  }
  if(me.next<QUESTION_COUNT){nextD=gateD(me.next);if(me.round)next=quiz(me.next,seed,subject);}
 }
 const me=list.find(a=>a.id===id);const driving=mode==='solo'||mode==='online'&&s?.start&&timed>=s.start;
 if(me&&driving){
  const raceStarted=mode!=='solo'||now>=soloStart;
  $('speed').querySelector('b').textContent=Math.round(me.s*3.6);const pace=$('pace');pace.hidden=!next||!me.kph||Math.round(me.s*3.6)===me.kph;if(!pace.hidden)pace.textContent='Sur’at: '+me.kph;
  $('lap').textContent=Math.min(LAPS,Math.floor(Math.max(0,me.d)/LAP)+1)+' / '+LAPS;
  $('distance').textContent=next&&!finish?'Savol '+(next.i+1)+' / '+QUESTION_COUNT:nextD!==null&&nextD<TOTAL&&!finish?'Savolgacha '+Math.max(0,Math.ceil(nextD-me.d))+' m':Math.max(0,Math.ceil(TOTAL-me.d))+' m qoldi';
  const pt=path.getPointAtLength(((Math.max(0,me.d)%LAP)/LAP)*pathLen);$('marker').setAttribute('cx',pt.x);$('marker').setAttribute('cy',pt.y);
  const evt=mode==='solo'?me.event:s.event;
  if(evt&&evt.i!==eventIndex){eventIndex=evt.i;flash=now+1850;$('signal').textContent=evt.ok?'To‘g‘ri! +2 km/soat':'−2 km/soat';}
  if(now>flash)$('signal').textContent=raceStarted?'':String(Math.ceil((soloStart-now)/1000));
  if(me.finished&&!finish){
   finish=true;lastResult=me;releaseDriving();$('controls').hidden=true;
   $('resultText').textContent=me.correct+' / '+QUESTION_COUNT+' to‘g‘ri javob · '+me.finished.toFixed(1)+' soniya';
   setTimeout(()=>{if(finish&&(lastResult===me||mode==='online'))$('result').hidden=false;},1200);
  }
 }else if(mode==='online'&&!s?.start)$('signal').textContent='';
 showRound(driving&&!finish?next:null);
 const mark=activeRound?.ready&&!activeRound.selected?{i:activeRound.q.i,text:'',opts:['A','B','C','D']}:null;
 fx.tick(me,list,!!driving&&!finish,braking,serviceBrake);
 const visibleList=driving?list.map(a=>a.id===id||a.d>=35||!a.gridIndex?a:{...a,d:a.d-Math.floor(a.gridIndex/4)*4*(1-Math.max(0,a.d)/35)}):list;
 ui.draw(visibleList.length?visibleList:preview,visibleList.length?id:'preview',mark,mark?nextD:null,dt,!driving,{cabin:!!driving&&cabin,speed:me?.s||0,brake:braking,serviceBrake,steer:hold,slip:me?.slip||0,showroom:!driving&&showroom&&!p.hidden});
}
requestAnimationFrame(animate);
