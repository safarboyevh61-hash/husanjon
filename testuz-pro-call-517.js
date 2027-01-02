(() => {
'use strict';
const live='https://testuz-voice-pilot.onrender.com';
const handset='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 2.1c.6-.3 1.3 0 1.6.6l2.3 4.4c.3.5.2 1.1-.2 1.5l-2 2.1c1 2.1 3 4.1 5.1 5.1l2.1-2c.4-.4 1-.5 1.5-.2l4.4 2.3c.6.3.9 1 .6 1.6l-1.3 3c-.3.7-1 1.2-1.8 1.2C9.3 21.7 2.3 14.7 2.3 5.1c0-.8.5-1.5 1.2-1.8z"/></svg>';
const endIcon='<svg viewBox="0 0 32 24" aria-hidden="true"><path fill="currentColor" d="M1 12c0-2.3 1.3-4.5 3.5-5.6C11.8 2.4 20.2 2.4 27.5 6.4 29.7 7.5 31 9.7 31 12v4c0 1.6-1.6 2.7-3.1 2.2l-5.1-1.7c-.9-.3-1.5-1.1-1.5-2.1v-3.1c-3.4-1.2-7.2-1.2-10.6 0v3.1c0 1-.6 1.8-1.5 2.1l-5.1 1.7C2.6 18.7 1 17.6 1 16z"/></svg>';
const signal='<svg viewBox="0 0 64 44" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="5"><path d="M4 15Q32 -9 60 15"/><path d="M13 26Q32 9 51 26"/><path d="M22 37Q32 27 42 37"/></g></svg>';
let previous=-1;
function pick(){let n;try{previous=Number(sessionStorage.getItem('tz517-last')??previous)}catch{};const options=[0,1,2,3].filter(x=>x!==previous);n=options[Math.floor(Math.random()*options.length)];previous=n;try{sessionStorage.setItem('tz517-last',String(n))}catch{}return n;}
window.TestUzProCall517={mount(root){
 const call=root.querySelector('.tzpa-call'),view=root.querySelector('.tzpa'),wave=root.querySelector('.tzpa-wave');
 if(!call||!view||!wave)return ()=>{};
 view.dataset.proCall='517';view.querySelector('.tzpa-head small').textContent='Ovozli dars';
 call.querySelector('.tzpa-consent')?.remove();call.querySelector('.tzpa-status')?.remove();
 const panel=document.createElement('div');panel.className='tz517-panel';
 panel.innerHTML='<div class="tz517-state">'+signal+'<p role="status" aria-live="polite">Qo‘ng‘iroqqa tayyor</p><small>TestUz AI · virtual yordamchi</small></div><div class="tz517-actions"><div><button type="button" class="tz517-dial" aria-label="Qo‘ng‘iroq qilish">'+handset+'</button><span>Qo‘ng‘iroq qilish</span></div><div><button type="button" class="tz517-hang" aria-label="Yakunlash">'+endIcon+'</button><span>Yakunlash</span></div></div><button type="button" class="tz517-live" hidden>Jonli AI darsiga o‘tish</button><p class="tz517-note" hidden>Jonli ovozli dars — alohida yopiq sinov; mikrofon uchun rozilik talab etiladi.</p>';
 call.append(panel);
 const status=panel.querySelector('[role=status]'),dial=panel.querySelector('.tz517-dial'),hang=panel.querySelector('.tz517-hang'),next=panel.querySelector('.tz517-live'),note=panel.querySelector('.tz517-note');
 const audio=new Audio();audio.preload='none';audio.setAttribute('playsinline','');let frame=null,phase='idle',closed=false;
 const update=(mode,words)=>{phase=mode;view.dataset.callPhase=mode;wave.dataset.voiceState=mode==='speaking'?'speaking':mode==='ringing'?'listening':'idle';status.textContent=words;dial.disabled=['ringing','speaking','live'].includes(mode);};
 function stop(){audio.pause();audio.removeAttribute('src');audio.load();if(frame){frame.contentWindow?.postMessage({event:'testuz-voice-stop'},live);frame.remove();frame=null;}next.hidden=true;note.hidden=true;panel.hidden=false;panel.classList.remove('tz517-live-active');update('idle','Qo‘ng‘iroqqa tayyor');}
 function start(){
  if(closed||dial.disabled)return;
  stop();const id=pick();
  audio.src='./testuz-pro-call-517-'+id+'.mp3';update('ringing','Qo‘ng‘iroq qilinmoqda…');
  audio.play().catch(()=>{if(!closed&&phase==='ringing')update('idle','Ovoz ochilmadi. Qayta bosing.');});
 }
 function onTime(){if(phase==='ringing'&&audio.currentTime>=8)update('speaking','AI salomlashmoqda…');}
 function onEnd(){if(closed||!['ringing','speaking'].includes(phase))return;update('ready','Salomlashuv yakunlandi');next.hidden=false;note.hidden=false;}
 function onError(){if(!closed&&['ringing','speaking'].includes(phase))update('idle','Ovoz yuklanmadi. Qayta bosing.');}
 function onState(e){if(frame&&e.origin===live&&e.source===frame.contentWindow&&e.data?.event==='testuz-voice-state')wave.dataset.voiceState=['listening','speaking'].includes(e.data.mode)?e.data.mode:'idle';}
 function openLive(){
  if(closed||phase!=='ready')return;
  audio.pause();frame=document.createElement('iframe');frame.className='tz429-call-frame';frame.title='TestUz AI — jonli ovozli dars (yopiq sinov)';frame.allow="microphone "+live+"; autoplay "+live+"; fullscreen "+live+"; camera 'none'";frame.referrerPolicy='no-referrer';frame.src=live+'/phone-screen?v=429';call.append(frame);
  panel.hidden=false;panel.classList.add('tz517-live-active');next.hidden=true;note.hidden=true;update('live','Jonli ovozli dars');
 }
 function back(){stop();root.dispatchEvent(new CustomEvent('tz-phone-assistant-back',{bubbles:true}));}
 function visibility(){if(document.hidden)stop();}
 dial.addEventListener('click',start);hang.addEventListener('click',back);next.addEventListener('click',openLive);audio.addEventListener('timeupdate',onTime);audio.addEventListener('ended',onEnd);audio.addEventListener('error',onError);window.addEventListener('message',onState);document.addEventListener('visibilitychange',visibility);
 update('idle','Qo‘ng‘iroqqa tayyor');
 return ()=>{closed=true;stop();window.removeEventListener('message',onState);document.removeEventListener('visibilitychange',visibility);};
}};
})();
