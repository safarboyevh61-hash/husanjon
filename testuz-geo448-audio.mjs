const BASE=new URL('.',import.meta.url);
const IDs=new Set(['g5','g6','g7','g7y','g8','g9','g9y','g10','g10y']);
let index=null,current=null;
async function getIndex(){
 if(index)return index;
 index=fetch(new URL('testuz-geo448-audio.json',BASE),{signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw Error('audio');return r.json()}).catch(e=>{index=null;throw e;});
 return index;
}
export async function lessonAudio(ctx,id){
 if(!IDs.has(id))throw Error('edition');
 const all=await getIndex(),table=all[id];if(!table)throw Error('audio table');
 if(!current||current.id!==id){
  const record={id,promise:null};current=record;
  record.promise=fetch(new URL('testuz-geo448-'+id+'.mp3',BASE),{signal:AbortSignal.timeout(45000)})
    .then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()})
    .then(x=>ctx.decodeAudioData(x))
    .catch(e=>{if(current===record)current=null;throw e;});
 }
 const audio=await current.promise;
 return t=>{
  if(!Object.hasOwn(table,t))return null;
  const [a,n]=table[t];
  if(!(Number.isFinite(a)&&Number.isFinite(n)&&a>=0&&n>0&&a+n<=audio.duration+.12))return null;
  const lo=Math.floor(a*audio.sampleRate),hi=Math.min(audio.length,Math.floor((a+n)*audio.sampleRate));
  if(hi<=lo)return null;
  return {sampleRate:audio.sampleRate,data:audio.getChannelData(0).slice(lo,hi)};
 };
}

export function makeLessonWav(clips){
 if(!clips.length)throw Error('empty');
 const rate=clips[0].sampleRate,gap=Math.round(rate*.13);
 if(!Number.isSafeInteger(rate)||rate<8000||rate>96000||clips.some(c=>c.sampleRate!==rate))throw Error('rate');
 const samples=clips.reduce((sum,c)=>sum+c.data.length+gap,0)-gap;
 if(!Number.isSafeInteger(samples)||samples<=0||samples>rate*600)throw Error('size');
 const bytes=new ArrayBuffer(44+samples*2),d=new DataView(bytes);
 const word=(p,s)=>{for(let i=0;i<s.length;i++)d.setUint8(p+i,s.charCodeAt(i))};
 word(0,'RIFF');d.setUint32(4,36+samples*2,true);word(8,'WAVE');word(12,'fmt ');
 d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);
 d.setUint16(32,2,true);d.setUint16(34,16,true);word(36,'data');d.setUint32(40,samples*2,true);
 let n=44;for(const c of clips){for(const x of c.data){d.setInt16(n,Math.round(Math.min(1,Math.max(-1,x))*32767),true);n+=2} n+=gap*2;}
 return new Blob([bytes],{type:'audio/wav'});
}
