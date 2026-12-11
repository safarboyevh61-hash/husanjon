import {BANK,SUBJECTS} from './testuz-car-race-v2-questions.mjs';
import {speechRows} from './testuz-car-race-v2-speech-index.mjs';
export {SUBJECTS};
export const CAP=20,LAP=300,LAPS=3,TOTAL=LAP*LAPS,LANES=[-7.8,-2.6,2.6,7.8],
 GATES=[46,132,218,300,391,480,580,681,778,870],
 CARS=['tracker','tahoe','gelik','gentra','gentra-tuning','malibu','damas','lacetti'],
 QUESTION_COUNT=GATES.length,START_KPH=20,POINT_KPH=2,ROUND_SECONDS=48,APPROACH_METERS=60,PROTOCOL=2;
export const gateD=i=>GATES[i]??TOTAL;
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export const subjectName=s=>Object.hasOwn(SUBJECTS,s)?s:'geo';
export function quiz(i,seed=0,subject='geo'){
 if(!Number.isInteger(i)||i<0||i>=QUESTION_COUNT)return null;
 subject=subjectName(subject);
 const index=(i+Math.abs(Math.trunc(seed)||0))%QUESTION_COUNT, row=BANK[subject][index];
 return {i,id:subject+'-'+index,text:row[0],opts:[...row[1]],slot:row[2],picture:row[3]||null};
}
export function narrationSeconds(id){const parts=speechRows[id]?.slice(1);return parts?parts.reduce((sum,[,length])=>sum+length+.065,0):0;}
export function pictureFor(id){
 const m=/^(geo|math|history|physics)-([0-9])$/.exec(id);
 return m?BANK[m[1]][+m[2]][3]??null:null;
}
export function newCar(id,name,model,idx){
 return {id,name,model,x:LANES[idx%4],gridIndex:idx,d:0,s:START_KPH/3.6,kph:START_KPH,steer:0,brake:false,serviceBrake:false,slip:0,next:0,correct:0,wrong:0,finished:0,event:null,round:null};
}
function finish(p,elapsed){p.d=TOTAL;p.finished=Math.max(.001,elapsed);p.s=0;p.brake=false;p.serviceBrake=false;p.slip=0;}
export function answer(p,choice,elapsed,seed,subject,{expired=false}={}){
 if(!p.round||p.finished||(!expired&&(elapsed>p.round.until||elapsed<p.round.readyAt))||!Number.isInteger(choice)||choice< -1||choice>3)return false;
 const q=quiz(p.next,seed,subject),ok=choice===q.slot;
 p.kph=clamp(p.kph+(ok?POINT_KPH:-POINT_KPH),0,40);
 if(!p.brake&&!p.serviceBrake)p.s=p.kph/3.6;
 p[ok?'correct':'wrong']++;p.event={i:p.next,ok,kph:p.kph,change:ok?POINT_KPH:-POINT_KPH};
 p.next++;p.round=null;
 // A car that used all its speed still receives a match result after question 10.
 if(p.next===QUESTION_COUNT&&p.kph===0)finish(p,elapsed);
 return true;
}
export function advance(p,dt,elapsed,seed,subject='geo'){
 if(p.finished)return;
 const brake=p.brake===true,service=p.serviceBrake===true,slipTarget=brake&&p.s>2 ? p.steer : 0;
 p.slip+=(slipTarget-p.slip)*Math.min(1,dt*(brake?4.6:7.5));
 p.x=clamp(p.x+(p.steer*(7.2+Math.min(6,p.s*.17))+(brake?p.slip*3.5:0))*dt,-10,10);
 if(brake||service)p.s=Math.max(0,p.s-(brake?13:8)*dt);
 else {const target=p.kph/3.6;p.s=Math.min(target,p.s+dt*5);}
 p.d+=p.s*dt;
 if(p.next<QUESTION_COUNT&&p.d>=gateD(p.next)-APPROACH_METERS){
   if(!p.round)p.round={i:p.next,at:elapsed,readyAt:elapsed+narrationSeconds(quiz(p.next,seed,subject).id),until:elapsed+ROUND_SECONDS};
   // The car never goes beyond an unanswered gate. Park at the gate without
   // altering the persistent quiz pace; narration continues while parked.
   if(p.d>=gateD(p.next)){p.d=gateD(p.next);p.s=0}
   if(elapsed>=p.round.until)answer(p,-1,elapsed,seed,subject,{expired:true});
 }
 if(p.d>=TOTAL&&p.next===QUESTION_COUNT)finish(p,elapsed);
}
export const publicCar=p=>({id:p.id,name:p.name,model:p.model,gridIndex:p.gridIndex,x:+p.x.toFixed(2),d:+p.d.toFixed(2),s:+p.s.toFixed(2),kph:p.kph,brake:!!p.brake,serviceBrake:!!p.serviceBrake,slip:+p.slip.toFixed(2),finished:p.finished,correct:p.correct});
