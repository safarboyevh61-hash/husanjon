import {arenaCues} from './cues-v1.js';
const $=s=>document.getElementById(s);
const read=k=>{try{return localStorage.getItem(k)||''}catch{return ''}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let key=read('testuz-arena-key');
if(!/^[a-f0-9]{32}$/.test(key)){key=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');save('testuz-arena-key',key);}
$('alias').value=read('testuz-arena-first-name');
const regionNames=new Map(Array.from($('region').options,o=>[o.value,o.textContent]));
const pickedRegion=read('testuz-arena-region');
if(regionNames.has(pickedRegion))$('region').value=pickedRegion;
$('region').onchange=()=>save('testuz-arena-region',$('region').value);
const profile=$('profile-dialog');
function showProfile(other){
 const g=state.game;if(!g)return;
 const code=other?g.otherRegion:g.youRegion;
 const label=regionNames.get(code);
 $('profile-flag').hidden=!code||!label;
 $('profile-region').textContent=code&&label?label:'Hudud ko‘rsatilmagan';
 $('profile-name').textContent=other?g.other:g.you;
 if(!profile.open)profile.showModal();
}
$('you-profile').onclick=()=>showProfile(false);
$('other-profile').onclick=()=>showProfile(true);
profile.addEventListener('click',e=>{
 if(e.target!==profile)return;
 const box=profile.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)profile.close();
});
let state={}, delta=0, busy=false, built='', pollTimer, topTimer, lastEnded;
const cues=arenaCues(read,save);
let mode='', scanTimer, scanStep=0, shownMatch='', countMark='', started='';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const glyphs=['◈','◇','✦','○','⬡','✧'];
function scan(){
 if(mode!=='search')return;
 if(!reduced.matches){const glyph=document.createElement('span');glyph.textContent=glyphs[scanStep%glyphs.length];$('oa').replaceChildren(glyph)}
 if(scanStep%2===0)cues.sound('search',scanStep);
 scanStep++;
}
function setMode(next){
 if(next===mode)return;
 mode=next;$('arena').dataset.mode=next;
 clearInterval(scanTimer);scanTimer=undefined;
 if(next==='search'){scanStep=0;scan();scanTimer=setInterval(scan,440)}
}
function updateAudio(){
 const b=$('sound-toggle');b.textContent=cues.enabled?'Ovoz: yoqilgan':'Ovoz: o‘chirilgan';b.setAttribute('aria-pressed',String(cues.enabled));
}
$('sound-toggle').onclick=()=>{cues.toggle();updateAudio()};updateAudio();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='search')cues.unlock()});
const error=s=>{$('error').textContent=s;$('error').hidden=!s};
function update(next){
  if(next.serverTime)delta=next.serverTime-Date.now();
  state=next;
  const g=next.game;
  $('other-profile').disabled=$('you-profile').disabled=!g;
  if(!g&&profile.open)profile.close();
  $('total').textContent=next.xp||0;
  $('lobby').hidden=!!g&& !['found'].includes(g.phase);
  $('enter').hidden=next.waiting||!!g;
  $('waiting').hidden=!next.waiting||!!g;
  $('question').hidden=!g||!['question','reveal'].includes(g.phase);
  $('result').hidden=!g||g.phase!=='ended';
  $('you').textContent=g?.you||next.name||'Siz';$('other').textContent=g?.other||'Raqib';
  $('ya').textContent=Array.from($('you').textContent)[0].toUpperCase();if(g||!next.waiting)$('oa').textContent=g?Array.from(g.other)[0].toUpperCase():'?';
  $('ys').textContent=g?g.youScore+' ball':'Tayyor';$('os').textContent=g?g.otherScore+' ball':(next.waiting?'Qidirilmoqda':'Onlayn');
  $('phase').textContent=!g?(next.waiting?'QIDIRILMOQDA':'JONLI 1 × 1'):({found:'RAQIB TOPILDI',question:'BELLASHUV',reveal:'JAVOB TAHLILI',ended:'YAKUN'})[g.phase];
  const newMode=g?.phase==='found'?'found':next.waiting&&!g?'search':'';
  setMode(newMode);
  $('sound-toggle').hidden=!['search','found'].includes(newMode);
  $('match-status').hidden=newMode!=='found';
  if(newMode==='found'){
    if(shownMatch!==g.id){shownMatch=g.id;countMark='';$('match-status').textContent='Raqib topildi: '+g.other;cues.sound('found')}
  }
  if(g?.phase==='question'&&g.index===0&&shownMatch===g.id&&started!==g.id){started=g.id;cues.sound('start')}
  if(g&&['question','reveal'].includes(g.phase)){
    $('round').textContent=(g.index+1)+' / '+g.count+' savol';$('prompt').textContent=g.prompt;
    const signature=[g.id,g.index,g.phase,g.chosen].join('/');
    if(signature!==built){
      built=signature;
      const box=$('options');box.replaceChildren();
      g.choices.forEach((c,i)=>{
       const b=document.createElement('button');const letter=document.createElement('strong');
       b.className='answer';letter.textContent='ABCD'[i]+'.';b.append(letter,document.createTextNode(c));
       b.disabled=g.chosen!==null||g.phase==='reveal';if(g.chosen===i)b.classList.add('selected');
       if(g.phase==='reveal'&&g.correct===i)b.classList.add('good');
       if(g.phase==='reveal'&&g.chosen===i&&g.correct!==i)b.classList.add('bad');
       b.onclick=()=>act('answer',{match:g.id,index:g.index,choice:i},b);box.append(b);
      });
    }
    $('why').textContent=g.phase==='reveal'?g.why:g.chosen!==null?'Javob qabul qilindi. Raqibni kuting.':'';
  }
  if(g?.phase==='ended'){
   $('verdict').textContent=g.abandoned?'Bellashuv yakunlanmadi':g.youScore===g.otherScore?'Durang!':g.youScore>g.otherScore?'G‘alaba!':'Bu safar raqib ustun';
   $('earned').textContent=g.earned?'Bu o‘yindan +'+g.earned+' bilim balli qo‘shildi.':'Bu o‘yindan reytingga ball qo‘shilmadi.';
   if(lastEnded!==g.id){lastEnded=g.id;top();}
  }
  tick();
}
function tick(){
 const g=state.game,t=Date.now()+delta;
 if(g?.phase==='found'){
   const n=Math.max(0,Math.ceil((g.at-t)/1000));$('phase').textContent='BOSHLANISHIGA '+n;
   if(n>0&&countMark!==String(n)){const prior=countMark;countMark=String(n);if(prior)cues.sound('count')}
 }
 if(g?.phase==='question'||g?.phase==='reveal'){
   const left=Math.max(0,g.until-t);$('clock').textContent=Math.ceil(left/1000)+' soniya';
   $('bar').style.width=Math.min(100,100*left/(g.phase==='reveal'?4500:18000))+'%';
 }
}
async function act(op,more={},button){
 if(busy){if(op!=='state')setTimeout(()=>act(op,more,button),120);return;}
 busy=true;clearTimeout(pollTimer);if(button)button.disabled=true;
 try {
  const r=await fetch('/api/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,...more}),signal:AbortSignal.timeout(9500)});
  const j=await r.json();if(!r.ok||j.error)throw Error(j.error||'Server bilan aloqa uzildi.');
  error('');update(j);
 }catch(e){error(e.message==='Failed to fetch'?'Internetni tekshirib, yana urinib ko‘ring.':e.message);}
 finally{
  busy=false;
  if(button&&button.isConnected)button.disabled=button.classList.contains('answer')&&(state.game?.phase!=='question'||state.game?.chosen!==null);
  const g=state.game;
  if(state.waiting||(g&&g.phase!=='ended'))pollTimer=setTimeout(()=>act('state'),g?1400:1750);
 }
}
const months=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
async function top(){
 try{
  const r=await fetch('/api/top',{cache:'no-store',signal:AbortSignal.timeout(9500)});if(!r.ok)return;
  const j=await r.json(),[y,m]=j.month.split('-');$('period').textContent=y+'-yil · '+months[Number(m)-1];
  const ol=$('ranking');ol.replaceChildren();
  j.rows.forEach((a,i)=>{const row=document.createElement('li');for(const [tag,v] of [['span','#'+(i+1)],['span',a.name],['strong',a.xp+' ball']]){const node=document.createElement(tag);node.textContent=v;row.append(node)}ol.append(row)});
  if(!j.rows.length){const li=document.createElement('li');li.textContent='Bu oyda reyting hali boshlanmagan.';li.style.display='block';ol.append(li);}
 }catch{}finally{clearTimeout(topTimer);topTimer=setTimeout(top,30000);}
}
const join=btn=>{const name=$('alias').value.normalize('NFC').trim().replace(/ +/g,' ');if(name.length<2||name.length>20||!/^\p{L}[\p{L}\p{M} ’ʻ‘ʼ'-]*$/u.test(name)||(name.replace(/[ʻʼ]/g,'').match(/\p{L}/gu)||[]).length<2){error('Ismingizni yozing: kamida ikki harf, raqamlarsiz.');$('alias').focus();return}save('testuz-arena-first-name',name);cues.unlock();act('join',{name,region:$('region').value},btn)};
$('join').onclick=()=>join($('join'));$('alias').onkeydown=e=>{if(e.key==='Enter')join($('join'))};
$('cancel').onclick=()=>act('leave',{},$('cancel'));$('again').onclick=()=>join($('again'));$('back').onclick=()=>act('leave',{},$('back'));
setInterval(tick,300);act('state');top();
