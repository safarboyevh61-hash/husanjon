import {world} from './testuz-car-race-world.mjs';
import {drivingSound} from './testuz-car-race-drive-audio.mjs';
import {CAP,LAP,LAPS,TOTAL,LANES,CARS,newCar,advance,quiz,gateD,clamp} from './testuz-car-race-rules.mjs';
const $=x=>document.getElementById(x), dom=document.body,error=$('error'), ui=world($('stage'));
const modelNames={'tracker':'Chevrolet Tracker','tahoe':'Chevrolet Tahoe','gelik':'Gelik','gentra':'Gentra','gentra-tuning':'Gentra Tuning','malibu':'Malibu 2','damas':'Damas YPX','lacetti':'Lacetti YPX'};
const fx=drivingSound();let cabin=false,braking=false,soundOn=true;try{cabin=localStorage.tzRaceCamera==='cabin';soundOn=localStorage.tzRaceSound!=='off'}catch{}
let model=CARS[0],nick='';try{model=localStorage.tzRace20Model||model;nick=localStorage.tzRace20Name||''}catch{}if(!CARS.includes(model))model=CARS[0];$('name').value=nick;
const privatePreview=document.documentElement.dataset.preview==='1';if(privatePreview){$('online').hidden=true;$('lobby').querySelector('details').hidden=true;$('count').textContent='Mashq rejimi';$('rank').querySelector('strong').firstChild.textContent='Shaxsiy sinov ';}
let mode='lobby',ws=null,id='preview',s=null,hold=0,prev=performance.now(),lastTx=0,seed=0,soloStart=0,finish=false,eventIndex=-1,flash=0,activeRound=null,clearError=0,shownRank='';
const preview=[{id:'preview',name:'Siz',model,x:0,d:-3,s:0},...Array.from({length:19},(_,j)=>({id:'v'+j,x:LANES[j%4],d:Math.floor(j/4)*7+3,s:0,model:(j<4?CARS[(j+1)%CARS.length]:undefined)}))];
function name(){let n=$('name').value.trim()||'Poygachi';try{localStorage.tzRace20Name=n}catch{}return n;}
function tell(text){error.hidden=false;error.textContent=text;clearTimeout(clearError);clearError=setTimeout(()=>{error.hidden=true},6500)}
if(!ui){tell('Bu qurilmada 3D tasvir ochilmadi. Chrome brauzerini yangilang va qayta urinib ko‘ring.');$('solo').disabled=true;$('online').disabled=true;$('join').disabled=true;$('create').disabled=true;}
function rank(list,count){const subset=list.slice(0,5),signature=JSON.stringify([subset.map(p=>[p.name,p.id]),count]);if(signature===shownRank)return;shownRank=signature;$('count').textContent=privatePreview?'Mashq rejimi':count+' / '+CAP;const ol=$('names');ol.replaceChildren();for(const p of subset){const li=document.createElement('li');li.textContent=p.name+(p.id===id?' · Siz':'');ol.append(li)}}
function switchView(racing){dom.classList.toggle('race',racing);$('lobby').hidden=racing;$('hud').hidden=!racing;$('controls').hidden=!racing||finish;}
function reset(){hold=0;braking=false;fx.stop();$('brake').setAttribute('aria-pressed','false');finish=false;eventIndex=-1;flash=0;activeRound=null;$('result').hidden=true;$('signal').textContent='';$('panel').hidden=true;}
function exit(){if(ws){let w=ws;ws=null;w.close()}mode='lobby';id='preview';s=null;reset();dom.classList.remove('inroom');$('begin').hidden=true;$('leave').hidden=true;$('room').textContent='';switchView(false);rank([],0);}
function solo(){if(!ui)return;fx.unlock();exit();mode='solo';id='local';seed=Math.floor(Math.random()*18);soloStart=performance.now()+4000;s={cars:[newCar(id,name(),model,2),...Array.from({length:9},(_,n)=>newCar('bot'+n,'Bot '+(n+1),CARS[(n+2)%CARS.length],n<2?n:n+1))],start:soloStart,now:performance.now()};switchView(true);}
function openOnline(opts={}){
 if(privatePreview)return;
 if(!ui)return;fx.unlock();exit();mode='online';$('room').textContent='Xonaga ulanmoqda…';let link=new URL('./race-socket',location.href);link.protocol=link.protocol==='https:'?'wss:':'ws:';
 let w;try{w=new WebSocket(link)}catch{exit();tell('Onlayn serverga ulanib bo‘lmadi.');return}ws=w;
 w.onopen=()=>{if(w===ws)w.send(JSON.stringify({t:'join',name:name(),model,...opts}))};
 w.onmessage=e=>{if(w!==ws)return;let m;try{m=JSON.parse(e.data)}catch{return}
 if(m.t==='error'){exit();tell(m.message);return}
 if(m.t==='joined'){id=m.id;dom.classList.add('inroom');$('leave').hidden=false;$('room').textContent='Xona kodi: '+m.code;return}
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
const p=$('panel'),content=$('content');$('close').onclick=()=>p.hidden=true;
function para(t){const el=document.createElement('p');el.textContent=t;content.append(el);}
for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{p.hidden=false;content.replaceChildren();let h=document.createElement('h2');h.textContent={car:'Mashina tanlash',map:'Marshrut',score:'Joriy poyga reytingi',rules:'Poyga qoidalari'}[b.dataset.panel];content.append(h);
 if(b.dataset.panel==='car'){const grid=document.createElement('div');grid.className='car-grid';for(const key of CARS){let q=document.createElement('button');q.type='button';q.textContent=modelNames[key];q.classList.toggle('active',model===key);q.onclick=()=>{if(dom.classList.contains('inroom')){tell('Mashinani o‘zgartirish uchun avval xonadan chiqing.');return}model=key;preview[0].model=model;try{localStorage.tzRace20Model=key}catch{}p.hidden=true};grid.append(q)}content.append(grid);}
 if(b.dataset.panel==='map'){const clone=$('route').querySelector('svg').cloneNode(true);clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));clone.style.width='100%';clone.style.maxHeight='210px';content.append(clone);para('3 doira · 12,6 km · 18 ta savol darvozasi.');}
 if(b.dataset.panel==='score')para(s?.cars?.length?s.cars.map((a,i)=>i+1+'. '+a.name+' ('+a.correct+' ta)').join(' · '):'Reyting poyga boshlanganda ko‘rinadi.');
 if(b.dataset.panel==='rules'){para('Mashinani boshqarish uchun chap yoki o‘ng tugmani bosib turing. Klaviaturada ← va → tugmalari ishlaydi.');para('Salon tugmasi ichki kamerani yoqadi. Tezlikni pasaytirish uchun qo‘l tormozini yoki klaviaturadagi bo‘sh joy tugmasini bosib turing.');para('Yo‘l ustidagi TestUz TV savolini o‘qing va javob yozilgan yo‘lakdan o‘ting. To‘g‘ri javob vaqtincha tezlik beradi, noto‘g‘ri javob mashinani sekinlashtiradi.');para('Mashq rejimida botlar bor. Onlayn xonada faqat haqiqiy o‘yinchilar, bir xonada 20 nafargacha. Xona egasi ikki yoki ko‘proq o‘yinchi bo‘lsa boshlay oladi.');}
};
function sendInput(){if(ws?.readyState===1)ws.send(JSON.stringify({t:'steer',v:hold,b:braking}));}
function steer(x){if(hold===x)return;hold=x;sendInput();}
function setBrake(b){if(braking===b)return;braking=b;$('brake').setAttribute('aria-pressed',String(b));if(b){fx.unlock();fx.brakePressed()}sendInput();}
for(const [key,x] of [['left',-1],['right',1]]){const b=$(key);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);steer(x)};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>{if(hold===x)steer(0)}}
const br=$('brake');let brakePtr=null;
br.onpointerdown=e=>{if(finish||brakePtr!==null)return;e.preventDefault();brakePtr=e.pointerId;br.setPointerCapture(e.pointerId);setBrake(true)};
const releaseBrake=e=>{if(e.pointerId!==brakePtr)return;brakePtr=null;setBrake(false)};
br.onpointerup=br.onpointercancel=br.onlostpointercapture=releaseBrake;
br.onkeydown=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();setBrake(true)}};
br.onkeyup=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();setBrake(false)}};
window.addEventListener('keydown',e=>{if(!dom.classList.contains('race')||finish||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 if(e.code==='Space'&&(e.target.tagName!=='BUTTON'||e.target===br)){e.preventDefault();setBrake(true);}
 if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();steer(e.key==='ArrowLeft'||e.key==='a'?-1:1);}
});
window.addEventListener('keyup',e=>{if(e.code==='Space')setBrake(false);if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))steer(0);if(e.key==='Escape'){if(!p.hidden)p.hidden=true;else if(mode!=='lobby')exit();}});
let swipe=null;$('stage').addEventListener('pointerdown',e=>{if(!dom.classList.contains('race')||e.pointerType==='mouse')return;swipe={id:e.pointerId,x:e.clientX};$('stage').setPointerCapture(e.pointerId)});$('stage').addEventListener('pointermove',e=>{if(swipe?.id!==e.pointerId)return;let delta=e.clientX-swipe.x;steer(Math.abs(delta)>13?Math.sign(delta):0)});for(const type of ['pointerup','pointercancel','lostpointercapture'])$('stage').addEventListener(type,e=>{if(swipe?.id===e.pointerId){swipe=null;steer(0)}});
window.addEventListener('blur',()=>{steer(0);setBrake(false);brakePtr=null});document.addEventListener('visibilitychange',()=>{fx.setVisible(!document.hidden);if(document.hidden){steer(0);setBrake(false);brakePtr=null}});
let lastResult=null;
const path=$('routePath'), pathLen=path.getTotalLength();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.max(.001,Math.min(.12,(now-prev)/1000));prev=now;if(!ui)return;
 let list=preview,next=null,nextD=null,timed=mode==='solo'?now:s?s.now+now-s.received:0;
 if(mode==='online'&&s){list=s.cars;next=s.next;nextD=s.nextD;if(now-lastTx>250&&(hold||braking)&&ws?.readyState===1){lastTx=now;sendInput();}}
 if(mode==='solo'&&s){list=s.cars;let me=list[0];const elapsed=(now-soloStart)/1000;if(elapsed>=0&&!finish){me.steer=hold;me.brake=braking;for(const car of list){if(car.id!==id){const j=Number(car.id.slice(3));const q=quiz(car.next,seed);const lane=car.next%4===j%4?(q.slot+j+1)%4:q.slot;car.steer=Math.sign(LANES[lane]-car.x)*(Math.abs(car.x-LANES[lane])>.6?1:0)}advance(car,dt,elapsed,seed)}}
    if(me.next<18){next=quiz(me.next,seed);nextD=gateD(me.next)}
 }
 const me=list.find(a=>a.id===id);const driving=mode==='solo'||mode==='online'&&s?.start&&timed>=s.start;
 if(me&&driving){$('speed').querySelector('b').textContent=Math.round(me.s*3.6);$('lap').textContent=Math.min(LAPS,Math.floor(Math.max(0,me.d)/LAP)+1)+' / '+LAPS;$('distance').textContent=nextD!==null&&!finish?'Savolgacha '+Math.max(0,Math.ceil(nextD-me.d))+' m':Math.max(0,Math.ceil(TOTAL-me.d))+' m qoldi';
 const pt=path.getPointAtLength(((Math.max(0,me.d)%LAP)/LAP)*pathLen);$('marker').setAttribute('cx',pt.x);$('marker').setAttribute('cy',pt.y);
 const evt=mode==='solo'?me.event:s.event;if(evt&&evt.i!==eventIndex){eventIndex=evt.i;flash=now+1850;$('signal').textContent=evt.ok?'To‘g‘ri! Tezlik oshdi ⚡':'To‘g‘ri javob: '+evt.answer}
 if(now>flash)$('signal').textContent='';
 if(me.finished&&!finish){finish=true;lastResult=me;steer(0);setBrake(false);$('controls').hidden=true;$('resultText').textContent=me.correct+' / 18 to‘g‘ri javob · '+me.finished.toFixed(1)+' soniya';setTimeout(()=>{if(finish&&lastResult===me)$('result').hidden=false;if(finish&&mode==='online'){$('result').hidden=false}},1300)}
 }else if(mode==='solo')$('signal').textContent=String(Math.ceil((soloStart-now)/1000));else if(mode==='online'&&!s?.start)$('signal').textContent='';
 fx.tick(me,list,!!driving&&!finish,braking);
 ui.draw(list.length?list:preview,list.length?id:'preview',driving?next:null,nextD,dt,!driving,{cabin:!!driving&&cabin,speed:me?.s||0,brake:braking,steer:hold,slip:me?.slip||0});
}
requestAnimationFrame(animate);
