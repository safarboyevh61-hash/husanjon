/* Original synthesized cues. No game recording or player audio is bundled. */
export function arenaCues(storageRead,storageWrite){
 let ac,master,enabled=storageRead('testuz-arena-sound')!=='off';
 const unlock=()=>{
  if(!enabled)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try{if(!ac){ac=new Audio();master=ac.createGain();master.gain.value=.21;master.connect(ac.destination)}
   if(ac.state==='suspended')void ac.resume().catch(()=>{});
  }catch{}
 };
 function sound(kind,step=0){
  if(!enabled||ac?.state!=='running'||document.hidden)return;
  const tones={search:[[350+step%3*46,660+step%3*39,0,.10,.25]],found:[[392,480,0,.19,.35],[523,660,.08,.23,.35],[660,880,.18,.27,.4],[1046,1320,.27,.28,.35]],count:[[605,595,0,.14,.44]],start:[[590,870,0,.18,.5],[880,1175,.10,.25,.46]]};
  for(const [f0,f1,delay,length,vol] of tones[kind]||[]){
   const osc=ac.createOscillator(),gain=ac.createGain(),at=ac.currentTime+delay+.008;
   osc.type=kind==='search'?'sine':'triangle';osc.frequency.setValueAtTime(f0,at);osc.frequency.exponentialRampToValueAtTime(f1,at+length);
   gain.gain.setValueAtTime(.001,at);gain.gain.exponentialRampToValueAtTime(vol,at+.018);gain.gain.exponentialRampToValueAtTime(.001,at+length);
   osc.connect(gain);gain.connect(master);osc.start(at);osc.stop(at+length+.01);osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
 }
 return {sound,unlock,get enabled(){return enabled},toggle(){enabled=!enabled;storageWrite('testuz-arena-sound',enabled?'on':'off');if(enabled)unlock();if(master)master.gain.value=enabled ? .21 : 0;}};
}
