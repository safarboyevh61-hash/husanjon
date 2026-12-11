import {speechRows} from './testuz-car-race-v2-speech-index.mjs';

let ctx, active, speaking = 0;
const packs = new Map();
let duck;
export function isNarrating(){ return speaking > 0; }
export function unlockQuestion(){
  if(!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if(!Audio) return false;
    ctx = new Audio();
  }
  if(ctx.state==='suspended') return ctx.resume().catch(()=>false);
  return true;
}
export function stopQuestion(){
  if(active){
    const prior=active; active=null;
    try{prior.source?.stop()}catch{}
    prior.cancel?.();
  }
}
function getPack(path){
  if(!packs.has(path)){
    const job=fetch(new URL(path,import.meta.url)).then(r=>{
      if(!r.ok) throw new Error('Ovoz fayli yuklanmadi.');
      return r.arrayBuffer();
    }).then(b=>ctx.decodeAudioData(b)).catch(e=>{packs.delete(path);throw e});
    packs.set(path,job);
  }
  return packs.get(path);
}
export async function speakQuestion(q) {
  stopQuestion();
  await unlockQuestion();
  if(!ctx||ctx.state!=='running') throw new Error('Ovozni yoqish uchun bosing.');
  const row=speechRows[q?.id];
  if(!row) throw new Error('Bu savolning ovozi topilmadi.');
  const token={};active=token;speaking++;
  try{
    const [path,...segments]=row;
    const buffer=await getPack(path);
    if(active!==token) throw new DOMException('Cancelled','AbortError');
    const order = Array.isArray(q.optionOrder)?q.optionOrder:[0,1,2,3];
    const sequence = [segments[0],...order.flatMap((index,slot)=>[segments[5+slot],segments[1+index]])];
    for(let i=0;i<sequence.length;i++){
      if(active!==token) throw new DOMException('Cancelled','AbortError');
      const [offset,length]=sequence[i];
      await new Promise((resolve,reject)=>{
        const source = ctx.createBufferSource();
        token.source=source;
        token.cancel=()=>reject(new DOMException('Cancelled','AbortError'));
        source.buffer=buffer;
        source.connect(ctx.destination);
        source.onended=()=>{source.disconnect();resolve()};
        source.start(ctx.currentTime+.065,offset,length);
      });
    }
  } finally {
    if(active===token) active=null;
    speaking=Math.max(0,speaking-1);
  }
}
