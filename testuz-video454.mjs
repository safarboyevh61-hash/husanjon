import {course451} from './testuz-geo451-content.mjs';
import {grade5Assessments} from './testuz-geo452-grade5.mjs';
import {createLessonGate} from './testuz-dars451-gate.mjs';
import {videos} from './testuz-video454-index.mjs';
const by=id=>document.getElementById(id);
const player=by('lesson-video'),panel=by('video-panel'),title=by('video-title'),search=by('lesson-search'),list=by('lesson-index');
const data={...course451,...grade5Assessments};
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const key=v=>'g5:'+v.id;
const rangesKey=v=>'testuz.video454.seen.'+v.id;
let current=null,lastSaved=0,seen=[],selecting=false;
const gate=createLessonGate({container:by('video-assessment'),canNext:()=>videos.indexOf(current)<videos.length-1,onNext:()=>{const n=videos.indexOf(current);if(n<videos.length-1)select(videos[n+1],true);}});
function merge(rows,max){
 const safe=rows.filter(r=>Array.isArray(r)&&r.length===2&&r.every(Number.isFinite)&&r[0]>=0&&r[1]>r[0]&&r[1]<=max+1).sort((a,b)=>a[0]-b[0]);
 const out=[];
 for(const [a,b] of safe){const last=out.at(-1);if(last&&a-last[1]<=.18)last[1]=Math.max(last[1],b);else out.push([a,b]);}
 return out;
}
function record(force=false){
 if(!current||selecting||!Number.isFinite(player.duration))return;
 if(!force&&Date.now()-lastSaved<4500)return;
 lastSaved=Date.now();
 const real=player.played,r=Array.from({length:real.length},(_,i)=>[real.start(i),real.end(i)]);
 seen=merge([...seen,...r],player.duration);
 try{localStorage.setItem(rangesKey(current),JSON.stringify(seen));}catch{}
}
function finish(){
 record(true);if(!current||!Number.isFinite(player.duration))return;
 const watched=seen.reduce((sum,[a,b])=>sum+b-a,0);
 if(watched>=player.duration-Math.min(1.4,player.duration*.02)){
  gate.finish(key(current));
  gate.open('quiz');
 }
}
function select(v,focus=false){
 if(!v)return;
 record(true);
 selecting=true;player.pause();current=v;lastSaved=0;
 try{seen=merge(JSON.parse(localStorage.getItem(rangesKey(v))||'[]'),v.seconds+2);}catch{seen=[];}
 by('video-error').hidden=true;
 title.textContent=v.number+'. '+v.title;
 player.setAttribute('aria-label',title.textContent);
 const href='./testuz-g5-'+v.id+'-video.mp4';
 player.src=href;player.load();
 by('download-video').href=href;by('download-video').download='TestUz-5-sinf-'+v.number+'-mavzu.mp4';
 by('interactive-lesson').href='./testuz-geografiya-darslik.html?v=452&mavzu='+encodeURIComponent(v.id);
 gate.show({...data[key(v)],id:key(v),title:v.title});
 panel.hidden=false;
 for(const button of list.querySelectorAll('button'))button.setAttribute('aria-current',String(button.dataset.id===v.id));
 selecting=false;
 if(focus){title.focus({preventScroll:true});panel.scrollIntoView({block:'start'});const u=new URL(location.href);u.searchParams.set('mavzu',v.id);history.replaceState(history.state,'',u);}
}
player.addEventListener('timeupdate',()=>record());
player.addEventListener('pause',()=>record(true));
player.addEventListener('ended',finish);
player.addEventListener('error',()=>{by('video-error').hidden=false;by('video-error').textContent='Video hozir ochilmadi. MP4 nusxasini yuklab oling yoki interaktiv darsni oching.';});
window.addEventListener('pagehide',()=>record(true));
const simplify=s=>s.toLowerCase().replace(/[’‘ʻʼ'`]/g,'').trim();
for(const v of videos){
 const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.id=v.id;
 const a=document.createElement('span');a.textContent=v.number+'. '+v.title;
 const sec=document.createElement('span');sec.textContent=stamp(v.seconds);
 b.append(a,sec);b.addEventListener('click',()=>select(v,true));
 li.append(b);list.append(li);
}
search.addEventListener('input',()=>{
 const q=simplify(search.value);let matches=0;
 for(const li of list.children){li.hidden=!simplify(li.querySelector('span').textContent).includes(q);if(!li.hidden)matches++;}
 by('not-found').hidden=matches>0;
});
select(videos.find(v=>v.id===new URLSearchParams(location.search).get('mavzu'))||videos[0]);
