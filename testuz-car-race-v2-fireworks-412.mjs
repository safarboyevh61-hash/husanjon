import * as T from 'three';

// Small world-space aerial light show. Two dynamic draw calls; no per-frame mesh allocation.
const MAX_HEADS=720, MAX_SEGMENTS=MAX_HEADS*3;
const range=(a,b,r)=>a+(b-a)*r;
function pseudo(seed){
 let s=seed|0;
 return ()=>{s=(s+0x6D2B79F5)|0;let r=Math.imul(s^(s>>>15),s|1);r^=r+Math.imul(r^(r>>>7),r|61);return ((r^(r>>>14))>>>0)/4294967296;};
}
const palette=[0xffb947,0x54c7ff,0xff70ad,0x68ffb6,0xd28cff].map(n=>new T.Color(n).multiplyScalar(1.15));
const glint=new T.Color(0xfff3c3);
const pointVertex=`
 attribute vec3 sparkColor; attribute float intensity; attribute float size;
 uniform float pixels;
 varying vec3 tint; varying float live;
 void main(){
  vec4 view=modelViewMatrix*vec4(position,1.0);
  tint=sparkColor; live=intensity;
  gl_Position=projectionMatrix*view;
  gl_PointSize=clamp(size*180.0/max(12.0,-view.z)*pixels,1.1,80.0);
 }
`;
const pointFragment=`
 varying vec3 tint; varying float live;
 void main(){
  vec2 p=gl_PointCoord*2.0-1.0; float d=dot(p,p);
  float hot=exp(-d*18.0), glow=exp(-d*4.0)*(1.0-smoothstep(.62,1.0,d));
  float light=min(1.,(hot*.99+glow*.42)*live*1.4);
  if(light<.011)discard;
  gl_FragColor=vec4(mix(tint,vec3(1.0,.91,.78),hot*.46),light);
  #include <colorspace_fragment>
 }
`;
const lineVertex=`
 attribute vec3 sparkColor; attribute float intensity;
 varying vec3 tint; varying float live;
 void main(){tint=sparkColor; live=intensity; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
`;
const lineFragment=`
 varying vec3 tint; varying float live;
 void main(){ if(live<.015)discard; gl_FragColor=vec4(tint,live); #include <colorspace_fragment> }
`.replace('; #include',';\n #include').replace('fragment> }','fragment>\n }');
function makeGeometry(count,point){
 const geom=new T.BufferGeometry();
 const attr=(name,stride)=>{
  const a=new T.BufferAttribute(new Float32Array(count*stride),stride).setUsage(T.DynamicDrawUsage);geom.setAttribute(name,a);return a.array;
 };
 const pos=attr('position',3),rgb=attr('sparkColor',3),intensity=attr('intensity',1);
 const size=point?attr('size',1):null;
 geom.setDrawRange(0,0);
 return {geom,pos,rgb,intensity,size};
}
function fillVertex(target,i,x,y,z,col,a){
 const j=i*3;
 target.pos[j]=x;target.pos[j+1]=y;target.pos[j+2]=z;
 target.rgb[j]=col.r;target.rgb[j+1]=col.g;target.rgb[j+2]=col.b;
 target.intensity[i]=a;
}
function dirty(target,count){
 target.geom.setDrawRange(0,count);
 for(const attr of Object.values(target.geom.attributes))attr.needsUpdate=true;
}
export function createCityFireworks(scene,{centerX,roadHeight}){
 const root=new T.Group();root.name='TestUz aerial fireworks';root.visible=false;scene.add(root);
 const heads=makeGeometry(MAX_HEADS,true), trails=makeGeometry(MAX_SEGMENTS*2,false);
 const pixels={value:1};
 const common={depthWrite:false,depthTest:true,transparent:true,blending:T.AdditiveBlending,toneMapped:false};
 const pointsM=new T.ShaderMaterial({...common,uniforms:{pixels},vertexShader:pointVertex,fragmentShader:pointFragment});
 const linesM=new T.ShaderMaterial({...common,vertexShader:lineVertex,fragmentShader:lineFragment});
 for(const o of [new T.Points(heads.geom,pointsM),new T.LineSegments(trails.geom,linesM)]){
  o.frustumCulled=false;o.renderOrder=18;root.add(o);
 }
 root.children[0].onBeforeRender=renderer=>{pixels.value=Math.min(1.65,renderer.getPixelRatio());};
 let show=null,headN=0,trailN=0;
 function point(x,y,z,col,a,size){
  if(headN>=MAX_HEADS)return;
  fillVertex(heads,headN,x,y,z,col,a);heads.size[headN++]=size;
 }
 function line(x,y,z,px,py,pz,col,a,b){
  if(trailN+1>=MAX_SEGMENTS*2)return;
  fillVertex(trails,trailN++,x,y,z,col,a);
  fillVertex(trails,trailN++,px,py,pz,col,b);
 }
 function stop(){
  show=null;root.visible=false;heads.geom.setDrawRange(0,0);trails.geom.setDrawRange(0,0);
 }
 function start(finishZ,{low=false,onBurst}={}){
  stop();
  if(!Number.isFinite(finishZ))return 0;
  const data=[
   [-11,62,26.5,.57,0,.9, 1],
   [11,70,29,.80,1,1.04, 1],
   [0,82,34.4,1.13,2,1.25, 0],
   [-13,86,29.5,1.49,3,1.02, 0],
   [14,89,31,1.65,4,1.00, 1],
   [-4,92,35,1.76,0,1.19, 0],
   [7,94,33.5,1.88,1,1.13, 1]
  ];
  const ids=low?[0,1,2,4,5]:data.map((_,i)=>i);
  const origin=roadHeight(finishZ),rand=pseudo((finishZ*887+5027)|0);
  const shots=ids.map(i=>{
   const [offset,deep,height,at,hue,power,ring]=data[i];
   const meters=finishZ+deep,x=centerX(meters)+offset, z=-meters,y=origin+height;
   const launchY=origin+4+rand()*3,launchX=x+range(-3,3,rand()),phase=range(0,Math.PI*2,rand());
   const startTime=Math.max(0,at-.49);
   const base=low?46:76, core=low?8:14, lines=low?2:3;
   const sparks=[];
   for(let n=0;n<base+core;n++){
    const inner=n>=base, tmp=inner?n-base:n, cnt=inner?core:base;
    const az=phase+Math.PI*(3-Math.sqrt(5))*tmp;
    const el=ring&&!inner?range(-.16,.16,rand()):1-2*(tmp+.5)/cnt;
    const lng=ring&&!inner?phase+Math.PI*2*tmp/cnt:az;
    const v=(inner?range(5,9,rand()):range(12,18.8,rand()))*power;
    const axis=Math.sqrt(Math.max(0,1-el*el));
    const along=Math.cos(lng)*axis*v,up=Math.sin(lng)*axis*v, depth=el*v;
    const tint=(inner||rand()<.09)?glint:palette[hue];
    sparks.push({
     vx:along+depth*.19,vy:up+depth*.13,vz:depth-along*.15,
     tint,dur:range(.69,1.63,rand())*(inner?.86:1),twinkle:range(7,17,rand()),phase:rand()*Math.PI*2,
     start:range(0,.043,rand()),size:range(.66,1.6,rand())*(inner?.84:1),
     links:lines,wind:range(.5,1.4,rand()),gravity:range(3.2,5.4,rand())
    });
   }
   return {x,y,z,launchX,launchY,at,startTime,hue,power,sparks,hit:false,pan:Math.max(-.8,Math.min(.8,offset/20))};
  });
  show={shots,onBurst,started:performance.now(),duration:3600};root.visible=true;
  return show.duration;
 }
 const drag=t=>(1-Math.exp(-1.55*t))/1.55;
 function paintRocket(s,t){
  const r=Math.max(0,Math.min(1,(t-s.startTime)/(s.at-s.startTime)));
  const ease=f=>f*(1.24-.24*f);
  const col=palette[s.hue], a=ease(r),x=range(s.launchX,s.x,r),y=range(s.launchY,s.y,a);
  point(x,y,s.z,col,1,2.8);
  for(let k=0;k<8;k++){
   const u=Math.max(0,r-k*.035), v=Math.max(0,r-(k+1)*.035);
   line(range(s.launchX,s.x,u),range(s.launchY,s.y,ease(u)),s.z,range(s.launchX,s.x,v),range(s.launchY,s.y,ease(v)),s.z,col,.9*(1-k/8),.9*(1-(k+1)/8));
  }
 }
 function paintSpark(s,p,t){
  t-=p.start;
  if(t<0||t>p.dur)return;
  const e=drag(t), tx=s.x+p.vx*e+p.wind*t*t, ty=s.y+p.vy*e-p.gravity*t*t,tz=s.z+p.vz*e;
  const fade=Math.pow(Math.max(0,1-t/p.dur),1.04), a=fade*(.78+.22*Math.sin(t*p.twinkle+p.phase)**2);
  point(tx,ty,tz,p.tint,a,p.size*(.61+.39*fade)*2.2);
  let px=tx,py=ty,pz=tz;
  for(let k=1;k<=p.links;k++){
   const tail=Math.min(t,k*.048), q=t-tail,d=drag(q), c=p.links+1;
   const x=s.x+p.vx*d+p.wind*q*q,y=s.y+p.vy*d-p.gravity*q*q,z=s.z+p.vz*d;
   line(px,py,pz,x,y,z,p.tint,a*.95*(1-(k-1)/c),a*.95*(1-k/c));px=x;py=y;pz=z;
  }
 }
 function update(now=performance.now()){
  if(!show)return false;
  const t=(now-show.started)*.001;
  if(t>=show.duration*.001){stop();return false;}
  headN=trailN=0;
  for(const s of show.shots){
   if(t<s.startTime)continue;
   if(t<s.at){paintRocket(s,t);continue;}
   if(!s.hit){s.hit=true;try{show.onBurst?.(s.pan,s.power)}catch{}}
   const age=t-s.at;
   if(age<.18)point(s.x,s.y,s.z,palette[s.hue],(1-age/.18)*.52,12+age*55);
   for(const spark of s.sparks)paintSpark(s,spark,age);
  }
  dirty(heads,headN);dirty(trails,trailN);
  return true;
 }
 function dispose(){
  stop();root.removeFromParent();heads.geom.dispose();trails.geom.dispose();pointsM.dispose();linesM.dispose();
 }
 return {start,update,stop,dispose};
}
