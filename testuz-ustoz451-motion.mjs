import {mountTeacher as stillTeacher} from './testuz-ustoz447-avatar.mjs';
const sprite=new URL('./testuz-ustoz447.webp',import.meta.url);
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const TAU=2*Math.PI;

// Expected mouth profiles from the caption, gated by the actual PCM. The text
// supplies the shape, not false timing during pauses or unvoiced consonants.
const profiles={a:[1,.89],o:[.82,.56],u:[.42,.63],e:[.62,1.18],i:[.41,1.22],
  m:[0,.89],b:[.08,.84],p:[.10,.86],v:[.28,1.07],f:[.24,1.07],
  s:[.24,1.06],z:[.25,1.1],sh:[.21,.88],ch:[.27,.91],j:[.35,.91],
  r:[.47,1],l:[.39,1.02],t:[.35,1],d:[.38,1],n:[.34,1.02]};
export function pronunciation(text){
 const units=String(text||'').toLocaleLowerCase('uz').normalize('NFKC').match(/o[‘ʻʼ’'`]|g[‘ʻʼ’'`]|sh|ch|ng|[a-z]|[,;:.!?]+/gu)||[];
 let mass=0;
 const keyframes=units.map(u=>{
  const shape=u.startsWith('o')&&u.length>1?[.65,.52]:profiles[u]||(/^[a-z]/.test(u)?[.50,.98]:[0,1]);
  const duration=/^[aeiou]/.test(u)?1.64:/^[,;:.!?]/.test(u)?2.10:.78;
  mass+=duration;
  return {end:mass,shape};
 });
 return {mass,keyframes};
}
function shapeAt(guide,progress){
 const p=clamp(progress)*guide.mass,keys=guide.keyframes;
 if(!keys.length)return [.65,1];
 let n=0;while(n<keys.length-1&&keys[n].end<p)n++;
 const start=n?keys[n-1].end:0,end=keys[n].end,x=clamp((p-start)/Math.max(.01,end-start));
 const curr=keys[n].shape,prev=n?keys[n-1].shape:[.12,1],next=keys[n+1]?.shape||[.12,1];
 const other=x<.5?prev:next,f=.43*(1-ease(2*Math.min(x,1-x)));
 return [curr[0]+(other[0]-curr[0])*f,curr[1]+(other[1]-curr[1])*f];
}
export function energyAt(pcm,position,rate,reference){
 if(!pcm||!rate)return [0,0];
 const lo=Math.max(0,Math.floor((position-.006)*rate)), hi=Math.min(pcm.length,lo+Math.round(.025*rate)), stride=3;
 let sum=0,diff=0,count=0,prev=pcm[lo]||0;
 for(let k=lo;k<hi;k+=stride){const z=pcm[k];sum+=z*z;diff+=(z-prev)**2;prev=z;count++;}
 const rms=Math.sqrt(sum/Math.max(1,count));
 return [clamp((rms/Math.max(.006,reference)-.17)*.81),clamp(Math.sqrt(diff/Math.max(1e-7,sum)))];
}
const V='attribute vec2 xy; varying vec2 uv; void main(){uv=vec2((xy.x+1.)*.5,(1.-xy.y)*.5);gl_Position=vec4(xy,0.,1.);}';
const F=`
 precision mediump float;
 uniform sampler2D img;
 uniform vec4 expression; // aperture, lip width, hand anticipation, hand lift
 uniform vec4 body; // wrist rotation, sway, head tilt, pose blend
 varying vec2 uv;
 float bell(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.05,1.,length((p-c)/r));}
 vec2 turn(vec2 p,float a){float s=sin(a),c=cos(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
 float nearLine(vec2 p, vec2 a, vec2 b){vec2 v=b-a;return length(p-(a+v*clamp(dot(p-a,v)/dot(v,v),0.,1.)));}
 vec4 actor(vec2 pos,float second){
   vec2 p=pos;
   p.x-=second*20.0;
   // Keep every finger inside the original avatar frame at the top of a gesture.
   p.x+=second*28.*smoothstep(630.,749.,p.x);
   p.x-=body.y*(1.-smoothstep(240.,980.,p.y));
   vec2 head=vec2(mix(344.,316.,second),282.);
   float headZone=1.-smoothstep(142.,240.,length(p-head));
   p=mix(p,head+turn(p-head,body.z),headZone*(1.-smoothstep(267.,373.,p.y)));

   if(second>.5){
     vec2 elbow=vec2(462.,642.),wr=vec2(588.,566.),tip=vec2(707.,532.);
     float arm=(1.-smoothstep(30.,119.,nearLine(p,elbow,tip)))*smoothstep(421.,557.,p.x);
     float wrist=bell(p,vec2(674.,537.),vec2(159.,112.))*smoothstep(558.,650.,p.x);
     vec2 armCoords=elbow+turn(p-elbow,-expression.w*.004);
     p=mix(p,armCoords,arm);
     p=mix(p,wr+turn(p-wr,-body.x),wrist);
     p.x-=expression.z*18.*arm;
     p.y+=expression.w*11.*arm;
     p.y+=body.x*48.*wrist;
     float rest=bell(p,vec2(264.,744.),vec2(160.,105.));
     p+=rest*vec2(expression.z*9.,expression.w*13.);
   }else{
     float meet=bell(p,vec2(348.,747.),vec2(247.,139.));
     p-=vec2(expression.z*24.,expression.w*27.)*meet;
     float wristL=bell(p,vec2(245.,728.),vec2(106.,75.));
     float wristR=bell(p,vec2(450.,734.),vec2(103.,75.));
     p.y+=body.x*31.*(wristL-wristR);
   }

   vec2 m=vec2(mix(344.,314.,second),mix(234.,238.,second));
   vec2 d=p-m;
   float zone=bell(p,m,vec2(53.,53.));
   float gap=(expression.x-.25)*17.*exp(-((d.x/24.)*(d.x/24.)));
   // Mouth texture moves coherently, including the lower lip and chin.
   // A dark inner fold fills the new gap rather than stretching the teeth.
   float mixX=1./max(.74,expression.y);
   p.x+=d.x*(mixX-1.)*zone*1.23;
   float hinge=smoothstep(-2.,13.,d.y)*(1.-smoothstep(29.,55.,d.y));
   p.y-=gap*hinge*zone;
   float cavity=0.;
   if(gap>1.){
     float cx=abs(d.x)/(25.*expression.y);
     float line=second*1.4+(1.-min(1.,cx))*1.3;
     cavity=smoothstep(line,line+1.5,d.y)* (1.-smoothstep(line+gap*.47,line+gap*.74,d.y))* (1.-smoothstep(.70,1.,cx));
   }
   if(p.x<1.||p.x>767.||p.y<1.||p.y>1023.)return vec4(0.);
   vec4 c=texture2D(img,vec2((p.x+second*768.)/1536.,p.y/1024.));
   c.rgb=mix(c.rgb,vec3(.185,.047,.043),cavity*.93);
   return c;
 }
 void main(){
   vec2 p=uv*vec2(768.,1024.);
   if(body.w<.002){gl_FragColor=actor(p,0.);return;}
   if(body.w>.998){gl_FragColor=actor(p,1.);return;}
   vec4 a=actor(p,0.),b=actor(p,1.);
   float alpha=mix(a.a,b.a,body.w);
   gl_FragColor=vec4(mix(a.rgb*a.a,b.rgb*b.a,body.w)/max(.0001,alpha),alpha);
 }`;
function compile(gl,type,code){
 const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);
 if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'shader');
 return shader;
}
function renderer(root){
 const canvas=document.createElement('canvas');canvas.className='ustoz450-avatar';canvas.setAttribute('aria-hidden','true');
 if(new URLSearchParams(location.search).get('grafika')==='sodda')throw Error('lite');
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)throw Error('graphics');
 const program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,V],[gl.FRAGMENT_SHADER,F]])gl.attachShader(program,compile(gl,type,src));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');
 gl.useProgram(program);
 const attr=gl.getAttribLocation(program,'xy'),buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 const exp=gl.getUniformLocation(program,'expression'),body=gl.getUniformLocation(program,'body'),texture=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,texture);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
 let ready=false,previous=[.17,1,0,0,0,0,0,0];
 const draw=params=>{
  previous=params;
  if(!ready||gl.isContextLost())return;
  const width=clamp(Math.round(root.clientWidth*Math.min(devicePixelRatio||1,2)),144,500);
  if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*4/3)}
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.uniform4f(exp,...params.slice(0,4));gl.uniform4f(body,...params.slice(4));
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 };
 const img=new Image();
 img.onload=()=>{
  if(gl.isContextLost())return;
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  ready=true;draw(previous);root.classList.add('ustoz450-live');
 };
 img.src=sprite.href;
 root.append(canvas);
 canvas.addEventListener('webglcontextlost',()=>{ready=false;root.classList.remove('ustoz450-live');canvas.remove();},{once:true});
 new ResizeObserver(()=>draw(previous)).observe(root);
 return draw;
}
export function createTeacherMotion(root,{reduced}){
 const old=stillTeacher(root);
 let draw=()=>{};try{draw=renderer(root)}catch{}
 let guide=pronunciation(''),phraseNumber=0,sceneNumber=0,showVisual=false,sceneAt=0;
 let targetPose=0,blend=0,aperture=.17,width=1,lift=0,sway=0,turn=0;
 let last=0,active=false,poseSince=0,beat=0;
 function renderIdle(){
  active=false;root.classList.remove('ustoz450-moving');
  root.style.setProperty('--m','1');
  draw([.16,1,0,0,0,0,0,blend]);
 }
 function pick(n){old.forEach((e,j)=>e.classList.toggle('on',n===j));}
 return {
  scene(n,visual){sceneNumber=n;showVisual=Boolean(visual);phraseNumber=0;sceneAt=performance.now();targetPose=n>0&&n%2?1:0;blend=targetPose;pick(targetPose);renderIdle();},
  phrase(text,point=false){
   guide=pronunciation(text);phraseNumber++;
   const now=performance.now(),age=now-sceneAt;
   // Pointing is motivated by the visual and pauses between phrases, never
   // triggered every syllable. Adjacent phrases can use the same open pose.
   if(point){if(!targetPose){targetPose=1;poseSince=now;pick(1);}}
   else if(age>4100&&now-poseSince>4650&&phraseNumber>1){
    const pointing=/globus|xarita|qarang|ko‘ring|ko‘ramiz|chiziq|rasm|jadval|masalan|tasavvur/iu.test(text);
    const next=targetPose?(now-poseSince<11300&&phraseNumber%4!==0?1:0):(pointing||(showVisual&&phraseNumber%3!==0)||phraseNumber%5===0?1:0);
    if(next!==targetPose){targetPose=next;poseSince=now;pick(next);}
   }
  },
  frame({now,pos,pcm,rate,rms,duration}){
   if(reduced?.matches){if(active)renderIdle();return;}
   if(!active){active=true;last=now-33;root.classList.add('ustoz450-moving');}
   const dt=clamp((now-last)/1000,.010,.074);last=now;
   const [e,s]=energyAt(pcm,pos,rate,rms),[a,w]=shapeAt(guide,pos/Math.max(.04,duration));
   const settle=ease((duration-pos)/.14),silent=pos>duration||pos<.005;
   const jaw=silent?.13:.12+e*(.32+.59*a)*settle*(1-.37*clamp((s-.48)*2));
   const round=1+(w-1)*e*settle;
   const smooth=(val,to,hz)=>val+(to-val)*(1-Math.exp(-dt*hz));
   aperture=smooth(aperture,jaw,jaw>aperture?31:24);
   width=smooth(width,round,23);
   beat=smooth(beat,e,5);
   const age=Math.max(0,(now-sceneAt)/1000);
   const pattern=Math.sin(TAU*age/3.16+sceneNumber*.31);
   const lead=Math.sin(TAU*age/4.30+.8);
   lift=smooth(lift,.24+.48*pattern+.30*beat*(.35+.65*Math.max(0,lead)),6);
   sway=smooth(sway,Math.sin(TAU*age/6.3)*6+beat*2.3,4);
   turn=smooth(turn,Math.sin(TAU*age/4.9+.3)*.022,4);
   blend=smooth(blend,targetPose,12);
   root.style.setProperty('--m',(1+aperture*.78).toFixed(3));
   root.style.setProperty('--ustoz-set',(lift*1.2).toFixed(3)+'deg');
   draw([aperture,width,lead*.46,lift,(pattern*.064+beat*.04),sway,turn,blend]);
  },
  stop:renderIdle
 };
}
