// CC0 vehicle recordings with original mechanical synth fallback. No video soundtrack.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const exp=(x)=>Math.exp(x);
function rng(){let n=872331;return ()=>{n=(Math.imul(n,1664525)+1013904223)|0;return(n>>>0)/4294967296}}
const tones={tracker:[1,0.98,4],tahoe:[.88,1.28,8],gelik:[.89,1.18,8],gentra:[1.03,.87,4],'gentra-tuning':[1.1,1.14,4],malibu:[.98,1.02,4],damas:[1.14,.83,3],lacetti:[1.02,.92,4]};
function clips(ctx){
 const sr=ctx.sampleRate,r=rng();
 const engine=ctx.createBuffer(1,Math.round(sr*1.6),sr),x=engine.getChannelData(0);
 // Combustion impulses at 50 Hz plus short exhaust resonances.
 for(let i=0;i<x.length;i++){
  const t=i/sr,cycle=Math.floor(t*50),f=(t*50)%1,pulse=exp(-f*7.7)*(Math.sin(f*20)+.61*Math.sin(f*42)),
   body=.42*Math.sin(t*100*Math.PI)+.15*Math.sin(t*200*Math.PI),flick=.72+.22*Math.sin(cycle*.69)+.07*Math.sin(cycle*1.61);
  const wrap=Math.min(1,i/62,(x.length-i-1)/62);x[i]=wrap*(body*.30+pulse*.39*flick+(r()-.5)*.016);
 }
 const chirp=ctx.createBuffer(1,Math.round(.90*sr),sr),y=chirp.getChannelData(0);
 let phase=0,noise=0;
 for(let i=0;i<y.length;i++){
  const t=i/sr,n=r()*2-1;noise+=.2*(n-noise);phase+=2*Math.PI*(1090-490*t+115*Math.sin(t*34)+69*Math.sin(t*86))/sr;
  const roll=Math.min(1,t/.022)*exp(-t*3.9)*Math.min(1,(.90-t)/.12),
   chatter=(.78+.21*Math.sin(t*82)+.12*Math.sin(t*151)),
   rubber=(.47*Math.sin(phase)+.15*Math.sin(phase*1.4)+.07*Math.sin(phase*2.0))*(.65+.35*Math.sin(t*29));
  y[i]=(rubber+noise*.56+n*.09)*roll*chatter*.59;
 }
 const ratchet=ctx.createBuffer(1,Math.round(.21*sr),sr),z=ratchet.getChannelData(0);
 for(let i=0;i<z.length;i++){
  const t=i/sr,p=[.004,.041,.073].reduce((s,x)=>{const d=t-x;return d<0?s:s+(Math.sin(5000*d)*.13+Math.sin(1880*d)*.09+(r()-.5)*.26)*exp(-95*d)},0);
  z[i]=p*Math.min(1,(.21-t)/.04);
 }
 const road=ctx.createBuffer(1,sr*2,sr),v=road.getChannelData(0);
 let brown=0;
 for(let i=0;i<v.length;i++){brown=.91*brown+.09*(r()*2-1);v[i]=(brown*.78+(r()-.5)*.22)*Math.min(1,i/65,(v.length-i-1)/65);}
 return {engine,chirp,ratchet,road}
}
export function drivingSound(){
 let ctx=null,buffers=null,master=null,road=null,roadGain=null,roadFilter=null,active=false,muted=false,forceBrake=false,prevBrake=false,lastSkid=-999,visible=true;
 const engines=new Map();
 async function download(){
  await Promise.all(Object.entries({engine:'./testuz-car-race-engine.wav',chirp:'./testuz-car-race-skid.wav'}).map(async ([k,path])=>{
   try{const response=await fetch(path);if(!response.ok)return;const data=await ctx.decodeAudioData(await response.arrayBuffer());if(data.length)buffers[k]=data;}catch{}
  }));
 }
 function fade(p,v,rate=.09){p.setTargetAtTime(v,ctx.currentTime,rate);}
 function makeEngine(){const src=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),lo=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();src.buffer=buffers.engine;src.loop=true;src.playbackRate.value=.61;eq.type='lowpass';eq.frequency.value=440;eq.Q.value=.7;lo.type='peaking';lo.frequency.value=145;lo.Q.value=.8;lo.gain.value=4;gain.gain.value=0;src.connect(eq);eq.connect(lo);lo.connect(gain);if(pan){gain.connect(pan);pan.connect(master)}else gain.connect(master);src.start();return {src,eq,lo,gain,pan}}
 function oneShot(buffer,vol,pitch){
  const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buffer;n.playbackRate.value=pitch;g.gain.value=vol;n.connect(g);g.connect(master);n.onended=()=>{n.disconnect();g.disconnect()};n.start();
 }
 return {
  async unlock(){
   try{if(!ctx){const A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return;
    ctx=new A();master=ctx.createGain();master.gain.value=muted?0:.68;
    const lim=ctx.createDynamicsCompressor();lim.threshold.value=-14;lim.knee.value=8;lim.ratio.value=7;master.connect(lim);lim.connect(ctx.destination);
    buffers=clips(ctx);void download();road=ctx.createBufferSource();road.buffer=buffers.road;road.loop=true;
    roadGain=ctx.createGain();roadGain.gain.value=0;roadFilter=ctx.createBiquadFilter();roadFilter.type='lowpass';roadFilter.frequency.value=420;
    road.connect(roadFilter);roadFilter.connect(roadGain);roadGain.connect(master);road.start();
   } if(ctx.state!=='running')await ctx.resume();return ctx.state==='running';}catch{return false}
  },
  setMute(m){muted=m;if(ctx)fade(master.gain,muted||!visible?0:.68,.036);},
  setVisible(v){visible=v;if(ctx)fade(master.gain,muted||!visible?0:.68,.036);},
  brakePressed(){forceBrake=true;},
  tick(me,players,enabled,localBrake){
   if(!ctx||!buffers)return;active=!!(enabled&&me&&!me.finished&&visible);
   const speed=active?Math.max(0,me.s):0;
   const near=active?[me,...players.filter(x=>x.id!==me.id&&Math.abs(x.d-me.d)<46).sort((a,b)=>Math.abs(a.d-me.d)-Math.abs(b.d-me.d)).slice(0,3)]:[],using=new Set(near.map(p=>p.id));
   for(const p of near){
    const own=p.id===me.id,[pitch,power,cyl]=tones[p.model]||[1,1,4];let n=engines.get(p.id);
    if(!n){n=makeEngine();engines.set(p.id,n)}
    const d=p.d-me.d,side=p.x-me.x,range=Math.hypot(d,side*1.6),b=own?localBrake:p.brake;
    const z=Math.max(0,p.s),gear=Math.min(4,Math.floor(z/22)),rev=(z-gear*22)/22;
    const rate=(.61+rev*.64+gear*.08+(b?-.14:0))*pitch*(cyl===8?1.13:cyl===3?.92:1);
    fade(n.src.playbackRate,clamp(rate,.43,2.10),.075);fade(n.eq.frequency,250+Math.min(z,100)*9+(own?90:0),.10);
    fade(n.lo.frequency,cyl===8?105:145,.10);fade(n.gain.gain,own?(.20+Math.min(z,100)*.00175)*power:(.14*Math.max(0,1-range/50)**2)*power,.09);
    if(n.pan)fade(n.pan.pan,own?0:clamp(side/9,-.86,.86),.1);
   }
   for(const [id,n] of engines)if(!using.has(id)){
    n.gain.gain.setTargetAtTime(0,ctx.currentTime,.045);try{n.src.stop(ctx.currentTime+.17)}catch{}
    n.src.onended=()=>{n.src.disconnect();n.eq.disconnect();n.lo.disconnect();n.gain.disconnect();n.pan?.disconnect()};engines.delete(id);
   }
   fade(roadGain.gain,active?Math.pow(Math.min(1,speed/89),.8)*.38:0,.07);
   fade(roadFilter.frequency,250+speed*8,.12);
   if(active&&localBrake&&(forceBrake||!prevBrake)){
    oneShot(buffers.ratchet,.25,1);if(speed>8){oneShot(buffers.chirp,clamp(speed/120,.24,.83),clamp(.84+speed/150,.91,1.36));lastSkid=ctx.currentTime;}
   }else if(active&&localBrake&&speed>26&&ctx.currentTime-lastSkid>.64&&Math.abs(me.slip||0)>.31){
    oneShot(buffers.chirp,.25+speed*.004,clamp(.84+speed/150,.91,1.36));lastSkid=ctx.currentTime;
   }
   prevBrake=active&&localBrake;forceBrake=false;
  },
  stop(){this.tick(null,[],false,false);forceBrake=false;prevBrake=false;}
 };
}
