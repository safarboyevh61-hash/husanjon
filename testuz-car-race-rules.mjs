export const CAP=20, LAP=4200, LAPS=3, TOTAL=LAP*LAPS, LANES=[-7.8,-2.6,2.6,7.8], GATES=[420,990,1590,2220,2870,3520], CARS=['tracker','tahoe','gelik','gentra','gentra-tuning','malibu','damas','lacetti'];
export const Q=[
 ['O‘zbekiston poytaxti qaysi shahar?','Toshkent','Samarqand','Buxoro','Nukus'],
 ['7 × 8 nechaga teng?','56','48','64','54'],
 ['Azimut qaysi yo‘nalishdan boshlab o‘lchanadi?','Shimol','Janub','Sharq','G‘arb'],
 ['Suvning kimyoviy formulasi qanday?','H₂O','O₂','CO₂','NaCl'],
 ['Mirzo Ulug‘bek rasadxonasi qaysi shaharda?','Samarqand','Xiva','Toshkent','Termiz'],
 ['Bir kilometr necha metr?','1000','100','10','10 000'],
 ['Yerning tabiiy yo‘ldoshi nima?','Oy','Mars','Quyosh','Venera'],
 ['Eng katta okean qaysi?','Tinch','Atlantika','Hind','Shimoliy Muz'],
 ['Bir sutka necha soat?','24','12','48','36'],
 ['Fotosintez uchun energiya manbai nima?','Yorug‘lik','Shamol','Tovush','Tuproq'],
 ['90° li burchak qanday ataladi?','To‘g‘ri','O‘tkir','O‘tmas','Yoyiq'],
 ['Ingliz tilida “north” nimani bildiradi?','Shimol','Sharq','Janub','G‘arb'],
 ['Orol dengiziga tarixan qaysi daryolar quyilgan?','Amudaryo va Sirdaryo','Zarafshon va Chirchiq','Ili va Irtish','Volga va Ural'],
 ['Yilning uchinchi oyi qaysi?','Mart','May','Iyun','Aprel'],
 ['Birlamchi ranglardan qaysi biri RGB tizimida bor?','Yashil','Jigarrang','Kulrang','Oq'],
 ['Yer ekvatori uni qanday qismlarga ajratadi?','Shimoliy va janubiy yarimshar','Sharqiy va g‘arbiy yarimshar','Materik va okean','Quruqlik va muzlik'],
 ['15 ning 20 foizi nechaga teng?','3','5','20','30'],
 ['O‘zbekistonda Mustaqillik kuni qachon?','1-sentabr','8-dekabr','21-mart','9-may'],
];
export const gateD=i=>GATES[i%GATES.length]+Math.floor(i/GATES.length)*LAP;
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export function quiz(i,seed=0){const q=Q[(i+seed)%Q.length],slot=((i*7+seed*3+Math.floor(i/4))%4),opts=q.slice(2);opts.splice(slot,0,q[1]);return {i,text:q[0],opts,slot}}
export function newCar(id,name,model,idx){return {id,name,model,x:LANES[idx%4],d:-Math.floor(idx/4)*6-4,s:0,steer:0,brake:false,slip:0,next:0,correct:0,wrong:0,boost:0,finished:0,event:null}}
export function advance(p,dt,elapsed,seed){
 if(p.finished)return;
 const brake=p.brake===true,slipTarget=brake&&p.s>12 ? p.steer : 0;
 p.slip+=(slipTarget-p.slip)*Math.min(1,dt*(brake?4.6:7.5));
 p.x=clamp(p.x+(p.steer*(7.2+Math.min(6,p.s*.17))+(brake?p.slip*3.5:0))*dt,-10,10);
 const top=p.boost>0?109:p.boost<0?60:84;
 if(brake)p.s=Math.max(0,p.s-(28+p.s*.23)*dt);
 else p.s+=(top-p.s)*Math.min(1,dt*(p.boost>0?1.75:1.05));
 p.d+=p.s*dt;
 if(p.boost>0)p.boost=Math.max(0,p.boost-dt);
 if(p.boost<0)p.boost=Math.min(0,p.boost+dt);
 while(p.next<Q.length&&p.d>=gateD(p.next)){
  const q=quiz(p.next,seed),slot=LANES.reduce((a,v,j)=>Math.abs(v-p.x)<Math.abs(LANES[a]-p.x)?j:a,0),ok=slot===q.slot;
  p.boost=ok?3.4:-1.8;
  p.s=ok?Math.min(109,p.s+16):p.s*.82;
  p[ok?'correct':'wrong']++;p.event={i:p.next,ok,answer:q.opts[q.slot]};p.next++;
 }
 if(p.d>=TOTAL){p.d=TOTAL;p.finished=Math.max(.001,elapsed);p.s=0;p.brake=false;p.slip=0;}
}
export const publicCar=p=>({id:p.id,name:p.name,model:p.model,x:+p.x.toFixed(2),d:+p.d.toFixed(2),s:+p.s.toFixed(2),brake:!!p.brake,slip:+p.slip.toFixed(2),finished:p.finished,correct:p.correct});
