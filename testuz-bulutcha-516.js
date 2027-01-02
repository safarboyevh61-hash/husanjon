/* Bulutcha call and opt-in voice mailbox. No microphone until explicit consent + Record. */
(()=>{
 'use strict';
 const BASE=new URL('.',document.currentScript.src);
 const API='https://testuz-bulutcha-voice-516.safarboyevh61.workers.dev'; // private administration requires separate server secret
 const GREETING='Hurmatli foydalanuvchi, aloqadaman. Murojaatingizni ovozli xabar qilib yuborishingiz mumkin. Men xabaringizni adminga albatta yetkazaman.';
 const RING=new URL('testuz-bulutcha-gudok-516.mp3',BASE).href, AUDIO=new URL('testuz-bulutcha-qongiroq-516.mp3',BASE).href;
 const state={open:null};
 const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 const uid=()=>crypto.randomUUID().replace(/-/g,'');
 const api=async(path,opts={})=>{
   if(!API)throw Error('offline');
   const res=await fetch(API+path,{cache:'no-store',credentials:'omit',...opts});
   if(!res.ok)throw Error(res.status===401?'auth':res.status===429?'limit':'server');
   return res;
 };
 function fullName(){try{const p=JSON.parse(localStorage.getItem('geo5_prof')||'null'),a=JSON.parse(localStorage.getItem('tz_acc')||'null');return (p&&p.fn&&p.ln?[p.ln,p.fn,p.pt].filter(Boolean).join(' '):a?.ism||'Foydalanuvchi').slice(0,80)}catch{return 'Foydalanuvchi'}}
 function dev(){try{return !!window.tzIsDev?.()}catch{return false}}
 const css=document.createElement('style');
 css.textContent=`
 .tzvm516[hidden],.tzvm516 [hidden]{display:none!important}.tzvm516{border:none;padding:0;margin:auto;width:min(100%,520px);height:min(100%,960px);max-width:100%;max-height:100%;background:radial-gradient(ellipse at 30% 0,#79c9e9a0 0,transparent 45%),linear-gradient(145deg,#005e95,#075083 55%,#002c55);color:#fff;border-radius:23px;box-shadow:0 18px 65px #031734b0;overflow:auto;z-index:2147483000;font:600 15px/1.4 system-ui,sans-serif;box-sizing:border-box;text-align:center}.tzvm516::backdrop{background:#001833c0}.tzvm516 *{box-sizing:border-box}.tzvm516 .vm-inner{min-height:100%;display:flex;flex-direction:column;align-items:center;gap:13px;padding:calc(20px + env(safe-area-inset-top,0px)) 18px calc(20px + env(safe-area-inset-bottom,0px));}.vm-head{width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px}.vm-head b{font-size:13px;color:#e3f4ff}.tzvm516 button{font:750 15px/1.25 system-ui;border:1px solid #b9d7f08c;border-radius:15px;background:#ffffff21;color:#fff;padding:11px 14px;cursor:pointer;min-height:44px}.tzvm516 button:disabled{opacity:.45;cursor:default}.tzvm516 .vm-head button{padding:8px 12px;min-height:38px;font-size:13px}.vm-avatar{display:block;width:clamp(68px,13vh,104px);aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 6px 15px #78c6ffa0);margin-top:clamp(4px,2vh,24px)}.vm-name{font-size:23px;margin:0}.vm-time{font-size:30px;font-variant-numeric:tabular-nums;font-weight:620;min-height:40px}.vm-status{min-height:20px;color:#e1f4ff;margin:0}.vm-wave{height:33px;display:flex;align-items:center;gap:4px;opacity:.9}.vm-wave i{display:block;width:4px;height:var(--h);background:#d2f3ff;border-radius:8px;transform:scaleY(.4)}.vm-phase-playing .vm-wave i,.vm-phase-recording .vm-wave i{animation:vmWave516 .8s ease-in-out infinite alternate;animation-delay:var(--d)}@keyframes vmWave516{to{transform:scaleY(1)}}.vm-card{width:100%;background:#00345c99;border:1px solid #a5d9f94f;border-radius:17px;padding:13px;text-align:left;line-height:1.45}.vm-card p{margin:4px 0 10px;font-size:14px}.vm-card label{display:flex;align-items:flex-start;gap:10px;text-align:left;font-size:13px}.vm-card input[type=checkbox]{width:20px;height:20px;flex:none;margin:1px}.vm-row{display:flex;align-items:center;justify-content:center;gap:9px;width:100%}.vm-row button{flex:1}.tzvm516 .vm-green{background:linear-gradient(140deg,#20a96f,#0e794f);border-color:#99ecc2}.tzvm516 .vm-red{background:linear-gradient(135deg,#ff5d6b,#d62940);border-color:#fbb4bd}.vm-foot{display:flex;justify-content:space-around;width:100%;margin-top:auto;gap:8px}.vm-foot button{border:0;background:transparent;display:grid;justify-items:center;gap:6px;min-width:62px;font-size:12px;padding:3px}.vm-foot button i{width:56px;height:56px;display:grid;place-items:center;font-style:normal;font-size:24px;border-radius:50%;background:#93b9db55}.vm-foot button[aria-pressed=true] i{background:white;color:#0b4567}.vm-foot .vm-end i{background:#ec3445;color:white}.vm-preview audio,.vm-admin audio{width:100%;max-width:100%;height:42px}.vm-preview p{font-size:13px;color:#e0f5ff}.vm-admin{width:100%;text-align:left}.vm-admin input{width:100%;font:16px system-ui;border-radius:12px;border:1px solid #b0d5ff;padding:12px;color:#123;background:white}.vm-admin h2{font-size:20px;margin:8px 0}.vm-admin label{display:block;font-size:13px;margin:4px 0}.vm-admin .vm-message{background:#ffffff16;border:1px solid #d2e9ff44;border-radius:12px;padding:10px;margin:8px 0}.vm-admin small{display:block;opacity:.88;margin:4px 0}.vm-admin .vm-controls{display:flex;gap:8px;margin:7px 0}.vm-note{color:#bfe5fa;font-size:12px;line-height:1.5}.vm-error{color:#ffe7b0;font-size:13px;min-height:18px}.vm-loading{font-size:12px;color:#ccf3ff}@media(max-width:600px){.tzvm516{border-radius:0;width:100%;height:100%;max-width:100vw;max-height:100dvh}}@media(prefers-reduced-motion:reduce){.vm-wave i{animation:none!important}}`;
 document.head.append(css);
 function open({lesson,admin:initialAdmin=false}={}){
   if(state.open?.open)return;
   const p=document.createElement('dialog');p.className='tzvm516 vm-phase-playing';
   p.innerHTML=`<div class="vm-inner"><div class="vm-head"><button data-vm-back>‹ Orqaga</button><b>TESTUZ · BULUTCHA</b><button data-vm-admin hidden>🔒 Admin</button></div>
    <img class="vm-avatar" src="${new URL('testuz-bulut.png',BASE).href}" alt="Bulutcha"><h2 class="vm-name">Bulutcha</h2>
    <div class="vm-time" data-vm-time>00:00</div><p class="vm-status" data-vm-status role="status">Chaqirilmoqda…</p>
    <div class="vm-wave" aria-hidden="true">${Array.from({length:13},(_,i)=>`<i style="--h:${8+Math.round(25*Math.sin(Math.PI*i/12))}px;--d:${i*.09}s"></i>`).join('')}</div>
    <div class="vm-card" data-vm-consent hidden><p data-vm-greeting></p><p><b>Faqat TestUz administratori eshita oladi.</b> Shaxsiy ma’lumot, parol yoki boshqa odamlarning ovozini yubormang. 18 yoshga to‘lmagan bo‘lsangiz, ota-ona yoki vasiy ruxsati bilan foydalaning.</p><label><input type="checkbox" data-vm-check> Ovozli xabarimni yozish va adminga yuborishga roziman.</label><p class="vm-loading" data-vm-ready></p></div>
    <div class="vm-preview" data-vm-preview hidden style="width:100%"><audio controls preload="metadata" data-vm-audio></audio><p>Yuborishdan oldin eshitishingiz yoki qayta yozishingiz mumkin.</p><div class="vm-row"><button data-vm-retake>Qayta yozish</button><button class="vm-green" data-vm-send>Adminga yuborish</button></div></div>
    <p class="vm-error" data-vm-error role="status"></p>
    <button data-vm-replay hidden>🔊 Salomlashuvni eshitish</button>
    <div class="vm-admin" data-vm-inbox hidden></div>
    <div class="vm-foot" data-vm-foot><button data-vm-speaker aria-pressed="true"><i>🔊</i><span>Ovoz</span></button><button class="vm-end" data-vm-end><i>☎</i><span>Yakunlash</span></button><button data-vm-record disabled aria-pressed="false"><i>🎙</i><span>Gapirish</span></button></div>
    <button data-vm-lesson>🎓 AI bilan dars suhbati</button></div>`;
   document.body.append(p);state.open=p;p.showModal();
   const $=s=>p.querySelector('[data-vm-'+s+']'), err=t=>{$('error').textContent=t||''}, note=t=>{$('status').textContent=t};
   const consent=$('consent'),check=$('check'),recBtn=$('record'),preview=$('preview'),player=$('audio'),ready=$('ready'),time=$('time'),inbox=$('inbox');
   let live=false,healthState='loading',closed=false,played=false,mode='ring',stream=null,rec=null,chunks=[],blob=null,clipDuration=0,clipURL='',start=0,timer=0,recording=false,starting=false,sending=false,requestId='',adminKey='',adminURLs=[];
   const audio=new Audio(API?AUDIO:RING);audio.preload='auto';audio.playsInline=true;
   function showReady(){if(closed)return;mode='ready';p.classList.remove('vm-phase-playing');played=true;time.textContent='00:00';consent.hidden=false;$('greeting').textContent=API?GREETING:'Bulutcha bilan bog‘landingiz.';ready.textContent=API?(live?'60 soniyagacha ovozli xabar yozing.':healthState==='error'?'Xabar xizmati vaqtincha ishlamayapti.':'Xabar xizmati tekshirilmoqda…'):'Ovozli xabarlar serveri hali ulanmagan. Hozircha AI bilan dars suhbatidan foydalanishingiz mumkin.';note('Bulutcha · xabar qoldirish');recBtn.disabled=!(live&&check.checked);}
   audio.ontimeupdate=()=>{if(closed||mode!=='ring')return;if(audio.currentTime>=6&&API){note('Bulutcha gapiryapti…');time.textContent=fmt(Math.max(0,Math.floor(audio.currentTime-6)));}};
   audio.onended=showReady;audio.onerror=()=>{showReady();$('replay').hidden=!API;err('Ovoz ochilmadi. Matnni o‘qing yoki qayta eshiting.');};
   function playIntro(){if(closed)return;audio.currentTime=0;mode='ring';note('Chaqirilmoqda…');p.classList.add('vm-phase-playing');recBtn.disabled=true;consent.hidden=true;$('replay').hidden=true;audio.play().catch(()=>{showReady();$('replay').hidden=!API;err('Ovozni eshitish uchun tugmani bosing.');});}
   if(!(initialAdmin&&dev()))playIntro();
   if(API)api('/health').then(r=>r.json()).then(v=>{if(closed)return;live=v.ok===true&&v.service==='testuz-voice-inbox';healthState=live?'ready':'error';if(played){ready.textContent=live?'60 soniyagacha ovozli xabar yozing.':'Ovozli xabar xizmati vaqtincha ishlamayapti.';recBtn.disabled=!(live&&check.checked)}}).catch(()=>{if(!closed){live=false;healthState='error';ready.textContent='Bulutcha xabarlarni yubora olmayapti. Keyinroq urinib ko‘ring.';}});
   $('replay').onclick=()=>{if(!recording&&!blob&&!sending)playIntro()};
   check.onchange=()=>{recBtn.disabled=!(live&&played&&check.checked&&!blob&&!starting&&!recording&&mode==='ready');if(!check.checked&&recording)stopRecord(true);};
   $('speaker').onclick=()=>{audio.muted=!audio.muted;$('speaker').setAttribute('aria-pressed',String(!audio.muted));$('speaker').querySelector('span').textContent=audio.muted?'Ovoz o‘chiq':'Ovoz';};
   function release(){for(const t of stream?.getTracks()||[])try{t.stop()}catch(_){}stream=null;}
   function clearClip(){try{player.pause()}catch(_){}if(clipURL)URL.revokeObjectURL(clipURL);clipURL='';player.removeAttribute('src');preview.hidden=true;blob=null;requestId='';clipDuration=0;}
   function recUI(on){p.classList.toggle('vm-phase-recording',on);recBtn.setAttribute('aria-pressed',String(on));recBtn.querySelector('span').textContent=on?'To‘xtatish':'Gapirish';recBtn.querySelector('i').textContent=on?'■':'🎙';check.disabled=on;recBtn.disabled=on?false:!(live&&check.checked&&!blob&&!starting);}
   function stopRecord(discard=false){
    const r=rec;if(!r){release();starting=false;return}
    rec=null;recording=false;starting=true;recBtn.disabled=true;clearInterval(timer);const parts=chunks;const duration=(Date.now()-start)/1000;
    mode='ready';
    r.onstop=()=>{starting=false;release();if(discard||closed||!check.checked){parts.length=0;recUI(false);return}
      const b=new Blob(parts,{type:r.mimeType||parts[0]?.type||'audio/webm'});parts.length=0;
      if(duration<1||b.size<300||b.size>260000){recUI(false);err(duration<1?'Kamida bir soniya gapiring.':'Yozuv hajmi oshib ketdi. Qisqaroq yozing.');note('Qayta urinib ko‘ring');return}
      blob=b;clipDuration=Math.min(60,Math.max(1,Math.round(duration)));requestId=uid();clipURL=URL.createObjectURL(b);player.src=clipURL;preview.hidden=false;recUI(false);recBtn.disabled=true;note('Xabarni eshiting va tasdiqlang');time.textContent=fmt(clipDuration);
    };
    try{if(r.state!=='inactive')r.stop();else r.onstop()}catch(_){starting=false;release();recUI(false)}
   }
   recBtn.onclick=async()=>{
     if(recording){stopRecord();return}if(!live||!check.checked||blob||starting||!played||closed||mode!=='ready')return;
     if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){err('Qurilmangiz ovoz yozishni qo‘llamaydi.');return}
     err('');starting=true;recBtn.disabled=true;note('Mikrofon ruxsati so‘ralmoqda…');
     let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false})}catch(e){starting=false;recUI(false);note('Mikrofon yoqilmadi');err('Ovoz yozish uchun mikrofon ruxsatini bering.');return}
     if(closed||!check.checked||!starting||document.hidden){st.getTracks().forEach(t=>t.stop());starting=false;return}
     stream=st;starting=false;chunks=[];let bytes=0;
     const mt=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t));
     try{rec=new MediaRecorder(st,{...(mt?{mimeType:mt}:{}),audioBitsPerSecond:24000});}catch(e){release();recUI(false);err('Ovozni yozib bo‘lmadi.');return}
     const r=rec;r.ondataavailable=e=>{if(e.data?.size){chunks.push(e.data);bytes+=e.data.size;if(bytes>240000&&rec===r)stopRecord()}};r.onerror=()=>{err('Ovoz yozish to‘xtadi.');stopRecord(true)};
     start=Date.now();recording=true;mode='recording';recUI(true);note('Ovoz yozilmoqda…');time.textContent='00:00';
     try{r.start(250)}catch(e){recording=false;rec=null;mode='ready';release();recUI(false);err('Ovoz yozilmadi');return}
     timer=setInterval(()=>{const sec=Math.floor((Date.now()-start)/1000);time.textContent=fmt(sec);if(sec>=60)stopRecord()},150);
   };
   $('retake').onclick=()=>{if(sending)return;clearClip();err('');note('Yangi xabar yozing');time.textContent='00:00';recUI(false);};
   $('send').onclick=async()=>{
     if(!blob||!live||!check.checked||sending||closed)return;
     sending=true;$('send').disabled=$('retake').disabled=true;err('');note('Xabar yuborilmoqda…');
     try{const buf=await blob.arrayBuffer(),u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));
      const r=await api('/submit',{method:'POST',body:JSON.stringify({id:requestId,consent:true,consentVersion:1,name:fullName(),duration:clipDuration,mime:blob.type,audio:btoa(s)})});
      const v=await r.json();if(!v.ok||v.id!==requestId)throw Error('server');if(!closed){clearClip();check.checked=false;recBtn.disabled=true;note('✓ Ovozli xabar adminga yuborildi');err('Xabaringiz uchun rahmat!');}
     }catch(e){if(!closed){err(e.message==='limit'?'Bugungi xabar yuborish limiti tugadi.':'Yuborilmadi. Internetni tekshirib, qayta yuboring.');note('Xabar qurilmada, hali yuborilmadi');}}
     finally{sending=false;if(!closed)$('send').disabled=$('retake').disabled=false;}
   };
   function adminClose(){adminKey='';for(const v of adminURLs)URL.revokeObjectURL(v);adminURLs=[];inbox.replaceChildren();inbox.hidden=true;}
   function adminOpen(){
     if(!dev()||!API)return;if(recording)stopRecord(true);clearClip();audio.pause();check.checked=false;recBtn.disabled=true;
     p.querySelectorAll('.vm-avatar,.vm-name,.vm-time,.vm-status,.vm-wave,[data-vm-consent],[data-vm-preview],[data-vm-foot],[data-vm-lesson],[data-vm-replay]').forEach(e=>e.hidden=true);inbox.hidden=false;err('');
     inbox.innerHTML='<h2>🔒 Admin · Ovozli murojaatlar</h2><p class="vm-note">Faqat maxsus admin kaliti bilan ochiladi. Kalit serverda tekshiriladi.</p><label>Admin kaliti <input type="password" autocomplete="off" maxlength="150"></label><button data-inbox-login class="vm-green">Kirish</button><p data-inbox-status role="status"></p><div data-inbox-list></div><button data-inbox-more hidden>Yana ko‘rsatish</button>';
     const k=inbox.querySelector('input'),s=inbox.querySelector('[data-inbox-status]'),list=inbox.querySelector('[data-inbox-list]'),more=inbox.querySelector('[data-inbox-more]');let cursor=null;
     async function load(next=false){try{const path='/admin/messages'+(next&&cursor?'?cursor='+encodeURIComponent(cursor):'');const r=await api(path,{headers:{Authorization:'Bearer '+adminKey}}),v=await r.json();if(!v.ok||closed)throw Error('server');if(!next)list.replaceChildren();cursor=v.cursor;more.hidden=!cursor;s.textContent=v.rows.length?'Ovozli murojaatlar':'Hali xabar yo‘q.';
       for(const row of v.rows){const art=document.createElement('div');art.className='vm-message';const b=document.createElement('b');b.textContent=row.name;const sm=document.createElement('small');sm.textContent=new Date(row.received).toLocaleString('uz-UZ',{timeZone:'Asia/Tashkent'})+' · '+row.duration+' s · profil nomi';const controls=document.createElement('div');controls.className='vm-controls';const play=document.createElement('button'),del=document.createElement('button');play.textContent='▶ Eshitish';del.textContent='🗑 O‘chirish';del.className='vm-red';const a=document.createElement('audio');a.hidden=true;a.controls=true;let local='';
        play.onclick=async()=>{if(local){a.play().catch(()=>{});return}play.disabled=true;try{const r=await api('/admin/messages/'+row.id,{headers:{Authorization:'Bearer '+adminKey}});if(closed)return;local=URL.createObjectURL(await r.blob());adminURLs.push(local);a.src=local;a.hidden=false;await a.play().catch(()=>{})}catch(e){s.textContent='Ovozni ochib bo‘lmadi.'}finally{play.disabled=false}};
        del.onclick=async()=>{if(!confirm('Ushbu ovozli xabarni butunlay o‘chirasizmi?'))return;del.disabled=true;try{const r=await api('/admin/messages/'+row.id,{method:'DELETE',headers:{Authorization:'Bearer '+adminKey}}),v=await r.json();if(!v.ok)throw Error('server');a.pause();if(local)URL.revokeObjectURL(local);art.remove();s.textContent='Xabar o‘chirildi.'}catch(e){s.textContent='O‘chirilmadi.';del.disabled=false}};
        controls.append(play,del);art.append(b,sm,controls,a);list.append(art)}
      }catch(e){adminKey='';list.replaceChildren();s.textContent=e.message==='auth'?'Admin kaliti noto‘g‘ri.':'Xabarlar yuklanmadi.';more.hidden=true;}}
     inbox.querySelector('[data-inbox-login]').onclick=()=>{adminKey=k.value.trim();k.value='';if(adminKey.length<24){s.textContent='Admin kalitini to‘liq kiriting.';adminKey='';return}load(false)};
     more.onclick=()=>load(true);
   }
   $('admin').hidden=!dev()||!API;$('admin').onclick=adminOpen;if(initialAdmin&&dev()&&API)adminOpen();
   function close(){if(closed)return;closed=true;clearInterval(timer);starting=false;audio.pause();audio.src='';if(recording)stopRecord(true);release();clearClip();adminClose();document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',close);try{if(p.open)p.close()}catch(_){}p.remove();if(state.open===p)state.open=null;}
   function finish(){if(sending){if(!confirm('Xabar yuborilmoqda. Oynani yopasizmi?'))return}else if((recording||blob)&&!confirm('Yuborilmagan ovoz tashlansinmi?'))return;close()}
   function hide(){if(document.hidden){if(!inbox.hidden){close();return}audio.pause();if(recording)stopRecord(true);starting=false;release();clearClip();if(!closed){showReady();err('Oyna yopilgani uchun mikrofon va yozuv to‘xtatildi.');}}}
   $('back').onclick=finish;$('end').onclick=finish;$('lesson').onclick=()=>{close();if(typeof lesson==='function')lesson()};p.addEventListener('cancel',e=>{e.preventDefault();finish()});p.addEventListener('close',close);document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',close);
 }
 window.TestUzVoiceMail516=Object.freeze({open,enabled:!!API});
 function adminEntry(){if(!API||!dev())return;const section=document.getElementById('tzDev');if(!section||section.classList.contains('hid')||section.querySelector('[data-vm-admin-entry]'))return;const h=section.querySelector('h2');if(!h)return;
 const btn=document.createElement('button');btn.type='button';btn.dataset.vmAdminEntry='';btn.className='tzbtn y';btn.textContent='🔒 Bulutcha · Ovozli murojaatlar';btn.style.cssText='width:100%;margin:10px 0';btn.onclick=()=>{if(dev())open({admin:true})};h.after(btn);}
 let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;adminEntry()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});adminEntry();
})();
