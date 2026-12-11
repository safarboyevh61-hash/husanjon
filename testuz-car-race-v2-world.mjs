import * as T from 'three';
import {GLTFLoader} from './testuz-car-race-GLTFLoader.js';
import {MeshoptDecoder} from './testuz-car-race-meshopt_decoder.mjs';
import {LANES,LAP,TOTAL,gateD,clamp} from './testuz-car-race-v2-rules.mjs';
import {createCityFireworks} from './testuz-car-race-v2-fireworks-412.mjs';
import {createCockpit} from './testuz-car-race-v2-cockpit.mjs';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),assets=new Map(),seed=n=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const curveScale=Math.min(1,Math.max(.40,LAP/740));
export const bend=d=>curveScale*(14*Math.sin(d*Math.PI*2/LAP)+10*Math.sin(d*Math.PI*6/LAP));
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function basic(color){return new T.MeshBasicMaterial({color})}
function box(w,h,d,mat){return new T.Mesh(new T.BoxGeometry(w,h,d),mat)}
function label(title,w=512,h=128,sub=''){return texture(w,h,(c)=>{const l=c.createLinearGradient(0,0,w,h);l.addColorStop(0,'#180f56');l.addColorStop(.6,'#163e9b');l.addColorStop(1,'#520e66');c.fillStyle=l;c.fillRect(0,0,w,h);c.strokeStyle='#c2a7ff';c.lineWidth=7;c.strokeRect(6,6,w-12,h-12);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='900 '+(title.length>21?42:62)+'px system-ui';c.fillText(title,w/2,sub?h*.38:h*.5,w-38);if(sub){c.fillStyle='#ffe67b';c.font='bold 29px system-ui';c.fillText(sub,w/2,h*.77,w-36)}})}
const flagTex=()=>texture(192,96,(c)=>{c.fillStyle='#14a8d0';c.fillRect(0,0,192,32);c.fillStyle='#fff';c.fillRect(0,32,192,33);c.fillStyle='#18a75a';c.fillRect(0,65,192,31);c.fillStyle='#df2647';c.fillRect(0,30,192,3);c.fillRect(0,64,192,3);c.fillStyle='#fff';c.beginPath();c.arc(22,15,10,0,7);c.fill();c.fillStyle='#14a8d0';c.beginPath();c.arc(26,12.8,8,0,7);c.fill();c.fillStyle='#fff';for(let row=0;row<3;row++)for(let col=0;col<row+3;col++){let x=48+col*7,y=7+row*7;c.beginPath();for(let n=0;n<10;n++){let a=n*Math.PI/5-Math.PI/2,r=n%2?.9:2;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fill()}});
function model(name){if(!assets.has(name))assets.set(name,loader.loadAsync('./testuz-car-race-'+name+'.glb?v=2').then(x=>x.scene).catch(()=>null));return assets.get(name)}
function applyModel(src,want){const o=src.clone(true),bounds=new T.Box3().setFromObject(o),sz=bounds.getSize(new T.Vector3()),ct=bounds.getCenter(new T.Vector3()),s=want/Math.max(sz.x,sz.y,sz.z);const g=new T.Group();g.add(o);o.scale.multiplyScalar(s);o.position.set(-ct.x*s,-bounds.min.y*s,-ct.z*s);return g}
export function world(el){const scene=new T.Scene(),cam=new T.PerspectiveCamera(59,1,.2,780);let renderer;
 try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})}catch{return null}
 el.append(renderer.domElement);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 scene.background=new T.Color(0x203f83);scene.fog=new T.FogExp2(0x334c80,.0032);
 const hemi=new T.HemisphereLight(0xb9d4ff,0x43405f,2.2),key=new T.DirectionalLight(0xffe3bc,2.65),fill=new T.DirectionalLight(0x8dafff,1.6);
 key.position.set(-14,25,8);fill.position.set(15,6,-12);scene.add(hemi,key,fill);
 const sky=new T.Mesh(new T.SphereGeometry(500,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;void main(){vec3 n=normalize(p);float h=max(0.,n.y);vec3 col=mix(vec3(.24,.27,.61),vec3(.008,.035,.148),smoothstep(0.,.35,h));float m=sin(n.x*22.+sin(n.z*16.)*2.)*sin(n.z*29.+n.y*12.)*.55+sin(n.x*43.+n.y*25.)*.17;float band=smoothstep(.23,.62,m)*smoothstep(.04,.16,h)*(1.-smoothstep(.2,.52,h));col+=band*vec3(.19,.21,.36);gl_FragColor=vec4(col,1.);#include <colorspace_fragment>}`.replace(';#include',';\n#include').replace('fragment>}','fragment>\n}')}));scene.add(sky);
 const roadMat=new T.ShaderMaterial({uniforms:{origin:{value:0},playerX:{value:0},braking:{value:0}},vertexShader:'attribute vec2 track; varying vec2 uvw; void main(){uvw=track; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 uvw;uniform float origin,playerX,braking;
 float hash(vec2 x){return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453);}
 void main(){float x=uvw.x,d=uvw.y;float grain=hash(floor(vec2(x*84.,d*107.)));float sm=(hash(floor(vec2(x*55.,d*8.)))-.5)*.014;
 vec3 c=vec3(.056,.071,.112)+(grain*.038+sm);float r=pow(max(0.,sin(d*.258+(x>0.?1.:0.))),3.);float p=exp(-abs(abs(x)-9.)*1.2);float f=exp(-abs(abs(x)-4.)*.75);c+=p*(r*vec3(.64,.16,.02)+(1.-r)*vec3(.03,.17,.62))*(.5+grain*.85);c+=f*vec3(.10,.028,.23)*pow(max(0.,sin(d*.091+x)),4.)*(.3+grain);
 float lane=min(min(abs(x+5.2),abs(x)),abs(x-5.2));float edge=1.-smoothstep(.072,.115,abs(abs(x)-10.68));float dash=(1.-smoothstep(.066,.094,lane))*step(.55,fract(d/10.));float behind=origin-d; float tails=(exp(-abs(x-playerX-.65)*5.)+exp(-abs(x-playerX+.65)*5.))*max(0.,1.-abs(behind-4.)/6.5); c+=tails*vec3(.75,.028,.13)*(.25+.75*grain)*mix(.27,1.2,braking);
 float ahead=max(0.,d-origin);float beams=(exp(-abs(x-playerX-1.)/(.42+ahead*.043))+exp(-abs(x-playerX+1.)/(.42+ahead*.043)))*smoothstep(.6,3.,ahead)*(1.-smoothstep(12.,36.,ahead));
 c+=beams*vec3(.11,.17,.28)*(.50+grain*.42);
 float scone=pow(max(0.,cos(d*.174+.69)),10.)*exp(-pow((abs(x)-7.4)*.45,2.));c+=scone*vec3(.32,.21,.07)*(.57+grain*.21); c=mix(c,vec3(.72,.80,.97),max(edge,dash)*.87);c=mix(c,vec3(.18,.22,.36),smoothstep(110.,480.,max(0.,d-origin)));gl_FragColor=vec4(c,1.);#include <colorspace_fragment>}`.replace(';#include',';\n#include').replace('fragment>}','fragment>\n}')});
 const segments=100,rows=(segments+1)*2,verts=new Float32Array(rows*3),uv=new Float32Array(rows*2),idx=[];
 for(let i=0;i<segments;i++)idx.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.setAttribute('track',new T.BufferAttribute(uv,2));geo.setIndex(idx);roadMat.side=T.DoubleSide;
 const road=new T.Mesh(geo,roadMat);road.frustumCulled=false;scene.add(road);
 const floor=new T.Mesh(new T.PlaneGeometry(1300,1700),new T.MeshLambertMaterial({color:0x24263a}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-.11,-240);scene.add(floor);
 const railWhite=new T.MeshStandardMaterial({color:0xd9ddf5,roughness:.5}),railRed=new T.MeshStandardMaterial({color:0xe52950,roughness:.43}),steel=new T.MeshStandardMaterial({color:0x242a51,metalness:.5,roughness:.5}),pink=basic(0xd75fff),blue=basic(0x438aff),light=basic(0xffd085),dark=basic(0x101b48),treeSkin=basic(0x243520);
 const signTex=label('▸ TestUz TV'),brand=label('▸ TestUz'),flags=flagTex();
 const signMat=new T.MeshBasicMaterial({map:signTex}),brandM=new T.MeshBasicMaterial({map:brand,side:T.DoubleSide}),flagM=new T.MeshLambertMaterial({map:flags,side:T.DoubleSide,emissive:0x454a55,emissiveIntensity:.34});
 const glowT=texture(128,128,c=>{const grd=c.createRadialGradient(64,64,0,64,64,64);grd.addColorStop(0,'rgba(255,255,255,.92)');grd.addColorStop(.13,'rgba(255,255,255,.57)');grd.addColorStop(.46,'rgba(255,255,255,.16)');grd.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=grd;c.fillRect(0,0,128,128)});
 const makeGlow=(color,opacity)=>new T.Sprite(new T.SpriteMaterial({color,map:glowT,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 const lampGlow=new T.SpriteMaterial({color:0xffcb83,map:glowT,opacity:.61,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const wavingFlags=[];
 function waveFlags(now){
  for(const {f,a,s} of wavingFlags){if(!f.parent.visible)continue;
   for(let i=0;i<a.count;i++){const x=a.getX(i),t=(x*s+1.5)/3;
    a.setZ(i,t*(.25*Math.sin(t*7.2+now*2.2+f.position.z*.10)+.09*Math.sin(t*14.-now*3.6)));
   }
   a.needsUpdate=true;
  }
 }

 const window=texture(128,256,(c,w,h)=>{c.fillStyle='#152548';c.fillRect(0,0,w,h);for(let y=8;y<h;y+=12)for(let x=4;x<w;x+=11){c.fillStyle=seed(x+y*71)>.58?'#ffd184':'#43558e';c.fillRect(x,y,4,6)}});window.wrapS=window.wrapT=T.RepeatWrapping;const windows=new T.MeshBasicMaterial({map:window,color:0xe8f0ff});
 const foliage=[0x214b29,0x4b6725,0x365525,0x52652c].map(x=>new T.MeshLambertMaterial({color:x}));
 const Leaf=new T.IcosahedronGeometry(1,1),Trunk=new T.CylinderGeometry(.13,.18,2.4,7),railGeo=new T.BoxGeometry(3,.68,.34);
 function plane(w,h,mat){return new T.Mesh(new T.PlaneGeometry(w,h),mat)}
 function sign(g,x,h,w,mat){const p=plane(w,h,mat);p.position.set(x,7,0);g.add(p);const k=box(.26,7,.28,steel);k.position.set(x,2.5,.15);g.add(k);return p}
 function flag(g,x,z){const pole=box(.14,7.5,.14,steel);pole.position.set(x,3.75,z);g.add(pole);const f=new T.Mesh(new T.PlaneGeometry(3,1.5,14,4),flagM),s=Math.sign(x);f.position.set(x+s*1.54,6.62,z);f.rotation.y=-s*.17;g.add(f);wavingFlags.push({f,a:f.geometry.attributes.position,s});}
 const props=[];
 for(let i=0;i<31;i++){const g=new T.Group();scene.add(g);props.push(g);
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){const b=new T.Mesh(railGeo,j%2?railRed:railWhite);b.rotation.y=Math.PI/2;b.position.set(11*s,.34,-j*3);g.add(b)}
  if(i%2===0){const b=box(.9,.08,2.2,s===1?pink:blue);b.position.set(s*10.4,.08,-6);g.add(b)}
  if(i%3===0){const p=box(.12,6.5,.12,steel);p.position.set(s*13,3.25,-4);const arm=box(1.3,.15,.12,steel);arm.position.set(s*12.55,6.45,-4);const l=box(.60,.15,.30,light);l.position.set(s*12,6.4,-4);const halo=new T.Sprite(lampGlow);halo.position.copy(l.position);halo.scale.set(2.55,1.32,1);g.add(p,arm,l,halo);}
  if(i%3===1){const x=s*(17+seed(i+s)*5),t=new T.Mesh(Trunk,treeSkin);t.position.set(x,1.2,-5);g.add(t);for(let k=0;k<3;k++){const b=new T.Mesh(Leaf,foliage[(i+k)%4]);b.scale.set(1.8,1.85,1.9);b.position.set(x+(k-1)*.82,2.85+k*.38,-5+seed(i*k+1));g.add(b)}}
  if(i%3===0){flag(g,s*14,-1);const p=plane(2.6,.64,brandM);p.rotation.y=-s*Math.PI/2.5;p.position.set(s*10.82,.72,-4);g.add(p)}
  if(i%7===2){const p=sign(g,s*17,3.8,8.8,signMat);p.rotation.y=-s*.20;}
  if(i%5===2){for(let j=0;j<2;j++){const h=12+seed(i*s*64+j)*22,b=box(8,h,9,windows);b.position.set(s*(52+j*16),h*.5,-7+j*6);g.add(b)}}
 }}
 const venue=new T.Group();scene.add(venue);
 const crowd=texture(256,80,(c,w,h)=>{c.fillStyle='#16142f';c.fillRect(0,0,w,h);for(let y=4;y<h;y+=8)for(let x=1;x<w;x+=5){c.fillStyle=['#f44692','#ffb066','#5379f4','#cad7ec','#695999'][Math.floor(seed(x+y*118)*5)];c.fillRect(x+seed(x*y)*2,y,3,5)}}), crowdM=new T.MeshBasicMaterial({map:crowd,side:T.DoubleSide});
 for(const s of [-1,1]){const x=s*23;for(let j=0;j<6;j++){const seat=box(1.3,.65,43,steel);seat.position.set(x+s*j*1.15,j*.61,-10);venue.add(seat);const m=plane(43,.56,crowdM);m.rotation.y=Math.PI*.5;m.position.set(x+s*(j*1.15-.66),(j+.8)*.63,-10);venue.add(m)}
 const roof=box(10,.45,47,steel);roof.position.set(x+s*2,8.3,-10);roof.rotation.z=s*.09;venue.add(roof);
 for(let j=0;j<6;j++){const p=box(.15,8.3,.15,steel);p.position.set(x+s*6.8,4.15,10-j*8);venue.add(p);const neon=box(3,.09,.23,light);neon.position.set(x,8.17,10-j*8);venue.add(neon)}
 const banner=plane(42,1.2,brandM);banner.position.set(x-s*1,1.3,-10);banner.rotation.y=Math.PI*.5;venue.add(banner);}
 const arch=new T.Group();scene.add(arch);
 for(const s of [-1,1]){const b=box(.75,7,.75,steel);b.position.set(s*11.55,3.5,0);arch.add(b);const line=box(.16,7,.08,pink);line.position.set(s*11.55,3.5,.42);arch.add(line);flag(arch,s*14,0)}
 const signP=plane(24,2.45,new T.MeshBasicMaterial({map:label('MARRA',1024,128),side:T.DoubleSide}));signP.position.y=7.15;arch.add(signP);
 const startArch=arch.clone();startArch.children[arch.children.indexOf(signP)].material=new T.MeshBasicMaterial({map:label('🏁  MASHINALAR POYGASI  🏁',1024,128),side:T.DoubleSide});scene.add(startArch);
 const landmark=new T.Group();scene.add(landmark);
 const tower=new T.Group();tower.position.set(-22,0,-151);landmark.add(tower);
 const tm=new T.MeshStandardMaterial({color:0xc0c0ee,metalness:.3,roughness:.4});
 const shaft=new T.Mesh(new T.CylinderGeometry(.45,1.15,53,14),tm);shaft.position.y=29;tower.add(shaft);
 for(const s of [-1,1]){const b=box(.47,33,.47,tm);b.position.set(s*3.2,17,0);b.rotation.z=s*.19;tower.add(b)}
 for(const [y,a,b] of [[32,3.4,blue],[34,3.65,pink],[36,3.4,tm],[43,1.15,blue],[57,.50,pink]]){const m=new T.Mesh(new T.CylinderGeometry(a,a*.88,.9,22),b);m.position.y=y;tower.add(m)}
 const monument=new T.Group();monument.position.set(16,0,-104);landmark.add(monument);const plinth=box(7,1.2,6,steel);plinth.position.y=.6;monument.add(plinth);const title=plane(6.7,.8,new T.MeshBasicMaterial({map:label('AMIR TEMUR'),side:T.DoubleSide}));title.position.set(0,.68,3.02);monument.add(title);
 const stone=new T.MeshStandardMaterial({color:0xcf986d,roughness:.7}),doors=basic(0x291f36),decor=basic(0x86dabc);
 const buildings=new T.Group();landmark.add(buildings);
 for(const s of [-1,1])for(let j=0;j<3;j++){const g=new T.Group();g.position.set(s*(53+j*22),0,-119-j*11);buildings.add(g);const main=box(16,11,8,stone);main.position.y=5.5;g.add(main);const opening=plane(5.2,7.3,doors);opening.position.set(0,4.25,4.03);g.add(opening);for(const a of [-1,1]){const min=new T.Mesh(new T.CylinderGeometry(.58,.9,15,12),stone);min.position.set(a*7,7.5,4.1);g.add(min);const cl=box(.89,.39,.9,decor);cl.position.set(a*7,14.95,4.1);g.add(cl)}const dome=new T.Mesh(new T.SphereGeometry(3.1,22,10,0,Math.PI*2,0,Math.PI/2),decor);dome.position.y=11;g.add(dome)}
 model('tower').then(s=>{if(!s)return;tower.clear();tower.add(applyModel(s,58));const rings=new T.Group();for(const [y,r,mat] of [[34,3.2,pink],[44,1.1,blue]]){const t=new T.Mesh(new T.TorusGeometry(r,.07,6,36),mat);t.rotation.x=-Math.PI/2;t.position.y=y;rings.add(t)}tower.add(rings)});
 model('temur').then(s=>{if(s){const g=applyModel(s,7);g.position.y=1.16;g.rotation.y=.48;monument.add(g);const h=makeGlow(0xffdf9c,.42);h.position.set(0,2.5,2.8);h.scale.set(7,2,1);monument.add(h)}});
 const gates=new T.Group();scene.add(gates);let gateKey='';
 function makeQuestion(text,sub,width,height){return plane(width,height,new T.MeshBasicMaterial({map:label(text,1024,sub?196:128,sub),side:T.DoubleSide}))}
 function setGate(q){
  const id=q?String(q.i):'';
  if(id===gateKey)return;
  for(const c of [...gates.children]){
   gates.remove(c);c.geometry?.dispose();
   if(c.userData.dynamic){c.material.map?.dispose();c.material.dispose()}
  }
  gateKey=id;if(!q)return;
  LANES.forEach((x,j)=>{
   const p=makeQuestion('ABCD'[j],'',4.55,1.95);
   p.position.set(x,3.25,.08);p.userData.dynamic=true;gates.add(p);
   const strip=box(4.78,.06,.35,j%2?pink:blue);strip.position.set(x,.02,.13);gates.add(strip);
   for(const offset of [-2.2,2.2]){const pole=box(.09,2.7,.15,steel);pole.position.set(x+offset,1.35,0);gates.add(pole)}
  });
 }
 const plateT=texture(512,128,(c)=>{c.fillStyle='#101522';c.fillRect(0,0,512,128);c.strokeStyle='#eee';c.lineWidth=8;c.strokeRect(7,7,498,114);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='bold 80px system-ui';c.fillText('TestUz',256,62)});
 const plateM=new T.MeshBasicMaterial({map:plateT}),tires=new T.MeshStandardMaterial({color:0x11131a,roughness:.75}),glass=new T.MeshStandardMaterial({color:0x161c3e,metalness:.3,roughness:.22}),redTail=basic(0xff3866),headlight=basic(0xd7f2ff),white=basic(0xf5c9ff);
 const wheelG=new T.CylinderGeometry(.39,.39,.23,12);wheelG.rotateZ(Math.PI/2);
 function shell(i){const g=new T.Group(),paint=new T.MeshStandardMaterial({color:[0x8622b4,0x226cff,0xffa82b,0xdf2a55,0x12b864,0xededf1][i%6],metalness:.25,roughness:.26});
 function part(w,h,d,m,x,y,z){const a=box(w,h,d,m);a.position.set(x,y,z);g.add(a);return a}
 part(1.94,.57,4.27,paint,0,.57,0);part(1.57,.55,1.88,glass,0,1.03,.01);part(1.49,.08,1.05,paint,0,1.35,.06);part(1.9,.11,.64,paint,0,1.04,1.58);part(1.99,.16,.26,glass,0,.38,2.04);
 for(const s of [-1,1]){for(const z of [-1.35,1.37]){const wh=new T.Mesh(wheelG,tires);wh.position.set(s*.96,.4,z);g.add(wh)}
 part(.52,.12,.06,redTail,s*.59,.73,2.155);part(.54,.13,.06,headlight,s*.59,.62,-2.155);part(.65,.05,.06,white,s*.56,.77,2.183);}
 const p=plane(.67,.17,plateM);p.position.set(0,.54,2.19);g.add(p);const front=p.clone();front.rotation.y=Math.PI;front.position.z=-2.19;g.add(front);return g;}
 const mesh=new Map();let disposed=false;
 // Position lens overlays relative to the supplied lamp housings, not the tyre axle.
 // Measured in the uploaded GLB shell, preserving each model’s original lamp layout.
 const lenses={
  tracker:[.81,.35,-2.67,.82,.36,2.84,.41,.14],
  tahoe:[.78,.24,-2.44,.92,.38,2.86,.22,.42],
  gelik:[.73,.57,-2.54,.84,.40,2.33,.28,.13],
  gentra:[.69,-.11,-2.40,.70,.062,2.36,.37,.14],
  'gentra-tuning':[.68,-.12,-2.40,.71,.076,2.36,.36,.15],
  malibu:[.77,.17,-2.77,.82,.33,2.39,.44,.096],
  damas:[.67,-.020,-2.10,.74,.004,1.82,.105,.26],
  lacetti:[.68,-.12,-2.38,.71,.087,2.35,.32,.15]
 };
 function wheelPivots(view){
  const parts=new Map();view.updateMatrixWorld(true);
  view.traverse(n=>{
   const k=/^TestUzWheel_([rl][fb])_/.exec(n.name)?.[1]; if(!k)return;
   if(!parts.has(k))parts.set(k,[]);
   parts.get(k).push(n);
  });
  const a=[];
  for(const [k,list] of parts){
   const b=new T.Box3();for(const n of list)b.union(new T.Box3().setFromObject(n));
   if(b.isEmpty())continue;
   const at=view.worldToLocal(b.getCenter(new T.Vector3()));
   const steer=new T.Group(),roll=new T.Group();
   steer.position.copy(at);steer.add(roll);view.add(steer);
   steer.updateMatrixWorld(true);for(const n of list)roll.attach(n);
   a.push({steer,roll,r:Math.max(.2,b.getSize(new T.Vector3()).y*.5),front:k[1]==='f'});
  }
  return a;
 }
 function attachLights(view,key){
  const src=view.children[0];src.updateMatrix();
  const [hx,hy,hz,tx,ty,tz,tw,th]=lenses[key.replace(/-low$/,'')]||[.70,.20,-2.15,.70,.23,2.17,.38,.14];
  const tailM=new T.MeshBasicMaterial({color:0x801829,toneMapped:false}),headM=new T.MeshBasicMaterial({color:0xd8edff,toneMapped:false});
  const tails=[],heads=[];
  for(const sign of [-1,1]){
   const rear=new T.Vector3(sign*tx,ty,tz+.024).applyMatrix4(src.matrix);
   const r=box(tw,th,.017,tailM);r.position.copy(rear);view.add(r);
   const neon=makeGlow(0xff1339,.23);neon.position.copy(rear);neon.position.z+=.018;neon.scale.set(Math.max(.44,tw*2.55),Math.max(.42,th*3.1),1);view.add(neon);tails.push(neon);
   const front=new T.Vector3(sign*hx,hy,hz-.024).applyMatrix4(src.matrix);
   const f=box(key.startsWith('gelik')?.23:.32,.084,.018,headM);f.position.copy(front);view.add(f);
   const beam=makeGlow(0xa7d9ff,.48);beam.position.copy(front);beam.position.z-=.018;beam.scale.set(.92,.58,1);view.add(beam);heads.push(beam);
  }
  return {tailM,headM,tails,heads,h:0};
 }
 function updateLamps(rec,b,dt){
  if(!rec.lamps)return;
  const l=rec.lamps;l.h+=(Number(b)-l.h)*(1-Math.exp(-dt*34));
  l.tailM.color.setRGB(.35+.65*l.h,.008+.075*l.h,.023+.059*l.h);
  for(const q of l.tails)q.material.opacity=.14+.83*l.h;
 }

 const colors={tracker:0x236ded,tahoe:0x171d33,gelik:0x20273d,gentra:0xf1f3fd,'gentra-tuning':0x356fcb,malibu:0x68258c,damas:0xdfe6ec,lacetti:0xf0f3ff};
 function paintMarkers(o,key){
  const m=new Map();o.traverse(n=>{if(!n.isMesh)return;
   const paint=src=>{if(!/^(primary|secondary)(?:[._]|$)/i.test(src.name)||!src.color)return src;
    if(m.has(src))return m.get(src);
    const mat=src.clone(),main=/^primary/i.test(src.name);mat.color.setHex(main?colors[key.replace(/-low$/,'')]??0x4722ac:0x222639);mat.metalness=.43;mat.roughness=.27;m.set(src,mat);return mat};
   n.material=Array.isArray(n.material)?n.material.map(paint):paint(n.material);
  });
 }
 function car(p,isMe,i){let rec=mesh.get(p.id);if(!rec){const group=new T.Group();scene.add(group);rec={group,view:shell(i),selected:null,x:p.x,d:p.d};group.add(rec.view);mesh.set(p.id,rec)}const key=isMe?p.model:((!p.visual&&i<5&&p.model!==undefined)?p.model+"-low":null);
 if(key&&rec.selected!==key){rec.selected=key;model(key).then(s=>{if(disposed||!s||rec.selected!==key||!mesh.has(p.id))return;rec.group.remove(rec.view);rec.view=applyModel(s,4.62);paintMarkers(rec.view,key);rec.wheels=wheelPivots(rec.view);rec.lamps=attachLights(rec.view,key);rec.group.add(rec.view)})}return rec;}
 // Separate studio turntable, so selecting a car is not done against moving traffic.
 const studio=new T.Group();studio.visible=false;scene.add(studio);
 const studioFloor=new T.MeshStandardMaterial({color:0x30354c,roughness:.34,metalness:.37});
 const turntable=new T.MeshStandardMaterial({color:0x13192a,roughness:.31,metalness:.36});
 const rim=new T.MeshBasicMaterial({color:0xc06aff,toneMapped:false});
 const pad=new T.Mesh(new T.CylinderGeometry(3.55,3.55,.13,72),turntable);pad.position.y=-.064;studio.add(pad);
 const lip=new T.Mesh(new T.TorusGeometry(3.55,.027,8,80),rim);lip.rotation.x=Math.PI*.5;lip.position.y=.009;studio.add(lip);
 const room=new T.Mesh(new T.CylinderGeometry(13.6,13.6,8.4,28,1,true),new T.MeshStandardMaterial({color:0x596681,side:T.BackSide,roughness:.76}));room.position.y=4;studio.add(room);
 const ground=new T.Mesh(new T.CircleGeometry(13.5,56),studioFloor);ground.rotation.x=-Math.PI*.5;ground.position.y=-.132;studio.add(ground);
 const shade=new T.Mesh(new T.PlaneGeometry(5.3,6.6),new T.MeshBasicMaterial({map:glowT,color:0x000000,transparent:true,opacity:.72,depthWrite:false,toneMapped:false}));shade.rotation.x=-Math.PI*.5;shade.position.y=.012;studio.add(shade);
 const ceiling=new T.Mesh(new T.CircleGeometry(13.52,56),new T.MeshStandardMaterial({color:0x27354a,side:T.DoubleSide,roughness:.68}));ceiling.rotation.x=Math.PI*.5;ceiling.position.y=6;studio.add(ceiling);
 const stripM=new T.MeshBasicMaterial({color:0xe6f0ff,toneMapped:false});
 const wallM=new T.MeshStandardMaterial({color:0x111d35,roughness:.76,metalness:.12});
 for(let j=0;j<12;j++){const a=j*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
  const pillar=box(.3,7.5,.32,wallM);pillar.position.set(x*12.9,3.6,z*12.9);pillar.rotation.y=a;studio.add(pillar);
  const edge=box(.07,6.9,.04,j%3===0?rim:stripM);edge.position.set(x*12.65,3.55,z*12.65);edge.rotation.y=a;studio.add(edge);
 }
 for(const x of [-6.3,-2.1,2.1,6.3]){
  const bar=box(.14,.06,14,stripM);bar.position.set(x,5.8,0);studio.add(bar);
  const b=box(.26,.18,14.2,wallM);b.position.set(x,5.91,0);studio.add(b);
 }
 const showroomLogo=plane(5.9,1.28,new T.MeshBasicMaterial({map:label('TESTUZ GARAGE'),side:T.DoubleSide}));
 showroomLogo.position.set(0,3.62,-12.6);studio.add(showroomLogo);
 const fireworks=createCityFireworks(scene,{centerX:m=>bend(TOTAL+m),roadHeight:()=>0});
 let lastFinish=false,cockpit=null;
 function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.85?69:57;cam.updateProjectionMatrix()}const ro=new ResizeObserver(resize);ro.observe(el);resize();
 return {draw(players,own,next,nextD,dt,lobby,drive={}){
  const now=performance.now()/1000,me=players.find(p=>p.id===own)||players[0];if(!me)return;
  const d=lobby?0:Math.min(TOTAL,me.d),base=d,px=bend(d),visible=new Set();roadMat.uniforms.origin.value=base;roadMat.uniforms.playerX.value=me.x;roadMat.uniforms.braking.value=(drive.brake||drive.serviceBrake||me.brake||me.serviceBrake)?1:0;
  const st=Math.floor((base-28)/5)*5;
  for(let i=0;i<=segments;i++){const p=st+i*5,x=bend(p);for(let j=0;j<2;j++){const a=i*2+j,side=j?11:-11;verts[a*3]=x+side;verts[a*3+1]=0;verts[a*3+2]=base-p;uv[a*2]=side;uv[a*2+1]=p;}}geo.attributes.position.needsUpdate=true;geo.attributes.track.needsUpdate=true;
  for(let i=0;i<props.length;i++){const len=props.length*12;let abs=i*12+Math.floor((base-29)/len)*len;if(abs<base-29)abs+=len;const g=props[i];g.position.set(bend(abs),0,base-abs);g.rotation.y=-Math.atan2(bend(abs+1)-bend(abs),1)}
  const studioMode=lobby&&drive.showroom;
  road.visible=floor.visible=!studioMode;
  for(const g of props)g.visible=!studioMode;
  const cycle=lobby?0:Math.floor(d/LAP)*LAP;
  const venueD=(me.finished?TOTAL:cycle),venueNear=Math.abs(d-venueD)<250;venue.visible=venueNear&&!studioMode;venue.position.set(bend(venueD),0,base-venueD);
  
  arch.position.set(bend(TOTAL),0,base-TOTAL);arch.visible=!studioMode&&Math.abs(base-TOTAL)<450;
  startArch.position.set(bend(46),0,base-46);startArch.visible=!studioMode&&base<75;
  const lmark=Math.floor((d+70)/Math.max(180,Math.min(1100,LAP)))*Math.max(180,Math.min(1100,LAP));landmark.position.set(bend(lmark),0,base-lmark);landmark.visible=!studioMode&&base-lmark<145&&base-lmark>-400;
  setGate(next);gates.visible=!!next&&nextD>=d-3&&nextD-d<200;if(next){gates.position.set(bend(nextD),0,base-nextD);gates.rotation.y=-Math.atan2(bend(nextD+1)-bend(nextD),1)}
  players.forEach((p,i)=>{if(p.d<base-60||p.d>base+195||drive.cabin&&p.id!==own&&Math.abs(p.d-me.d)<4.2&&Math.abs(p.x-me.x)<1.65)return;visible.add(p.id);const rec=car(p,p.id===own,i);const w=1-Math.exp(-dt*16);rec.x+=(p.x-rec.x)*w;rec.d=p.id===own?p.d:rec.d+(p.d-rec.d)*w;
  rec.group.visible=!(drive.cabin&&p.id===own);rec.group.position.set(bend(rec.d)+rec.x,.012,base-rec.d);rec.group.rotation.y=-Math.atan2(bend(rec.d+1)-bend(rec.d),1)+(p.slip||0)*.17;
  const ownBrake=p.id===own&&(drive.brake||drive.serviceBrake);
  updateLamps(rec,Boolean(ownBrake||p.brake||p.serviceBrake),dt);
  for(const w of rec.wheels||[]){w.roll.rotation.x-=(Math.max(0,p.s||0)/3.6)*dt/w.r;if(w.front){const target=-.24*(p.id===own?drive.steer||0:p.steer||0);w.steer.rotation.y+=(target-w.steer.rotation.y)*Math.min(1,dt*11);}}
});
  for(const [id,m] of mesh){m.group.visible=visible.has(id)&&!(drive.cabin&&id===own)&&!(drive.showroom&&id!==own);if(!players.some(p=>p.id===id)){scene.remove(m.group);mesh.delete(id)}}
  const follow=mesh.get(me.id)?.x||me.x,wide=el.clientWidth/el.clientHeight>1.25;
  const zcam=lobby?14+(wide?6:1):9.9;
  cam.position.set(px+follow*.72+(lobby?0:.44),lobby?5.8:4.9,zcam+(lobby&&wide?1:0));cam.lookAt(px+(bend(d+18)-px)*(lobby?.72:.58)+follow*.39,lobby?2.22:1.50,lobby?-22:-19);
  studio.visible=studioMode;
  if(studioMode){
   const at=mesh.get(own)?.group.position||new T.Vector3(px,0,0),yaw=2.23+now*.33;
   studio.position.set(at.x,0,at.z);
   cam.position.set(at.x+Math.sin(yaw)*7.95,2.85,at.z+Math.cos(yaw)*7.95);
   cam.lookAt(at.x,.80,at.z);
  }
  if(drive.cabin){
   const shake=(me.s/100)*.018*Math.sin(now*33),lead=bend(d+16)-px;
   cam.position.set(px+follow-.29,1.57+shake,-.22);
   cam.lookAt(px+follow+lead*.65+(drive.slip||0)*.77,1.65+shake,-35);
  }
  sky.position.copy(cam.position);waveFlags(now);
  if(me.finished&&!lastFinish){lastFinish=true;fireworks.start(0);}if(!me.finished)lastFinish=false;
  fireworks.update();renderer.render(scene,cam);
  if(drive.cabin){if(!cockpit)cockpit=createCockpit();cockpit.draw(renderer,el.clientWidth,el.clientHeight,dt,drive);}
 }};
}
