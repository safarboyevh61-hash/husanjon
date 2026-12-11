import * as T from 'three';
import {RoundedBoxGeometry} from './testuz-car-race-RoundedBoxGeometry.js';
const makeV=(x,y,z)=>new T.Vector3(x,y,z), smooth=(n)=>n*n*(3-2*n);
const Z=makeV(0,0,1);
function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return {t,ctx};}
function grainMap(){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),data=ctx.createImageData(64,64);let s=74;
 for(let z=0;z<4096;z++){s=(s*1664525+1013904223)|0;const x=105+(s>>>26);data.data.set([x,x,x,255],z*4)}ctx.putImageData(data,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7,7);return t;}
function mat(color,roughness=.59,metalness=.03){return new T.MeshStandardMaterial({color,roughness,metalness});}
function box(w,h,d,r,m){return new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),m);}
function bush(w,h,d,m){const n=new T.Mesh(new T.SphereGeometry(1,22,14),m);n.scale.set(w,h,d);return n;}
function disk(r,d,m){const n=new T.Mesh(new T.CylinderGeometry(r,r,d,48),m);n.rotation.x=Math.PI/2;return n;}
function curveTube(pts,r,m,segments=24){return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),segments,r,10,false),m);}
function softDigit(pts,radii,m){
 const c=new T.CatmullRomCurve3(pts.map(p=>makeV(...p)));const N=22,S=12,f=c.computeFrenetFrames(N,false),data=[],idx=[];
 for(let i=0;i<=N;i++){
  let t=i/N,pos=c.getPointAt(t),k=t*(radii.length-1),lo=Math.min(radii.length-2,Math.floor(k));let r=T.MathUtils.lerp(radii[lo],radii[lo+1],k-lo);
  for(let j=0;j<S;j++){const a=j/S*Math.PI*2;const p=pos.clone().addScaledVector(f.normals[i],Math.cos(a)*r).addScaledVector(f.binormals[i],Math.sin(a)*r*.91);data.push(p.x,p.y,p.z);if(i<N){const v=i*S+j,b=i*S+(j+1)%S;idx.push(v,b,v+S,b,b+S,v+S);}}
 }
 const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals();return new T.Mesh(g,m);
}
function hand(left,skin,nail,highlight){
 const g=new T.Group();const palm=bush(.052,.075,.030,skin);palm.position.set(.005,-.060,.022);palm.rotation.z=-.21;g.add(palm);
 const pad=bush(.024,.043,.022,skin);pad.position.set(-.031,-.062,.035);pad.rotation.z=.44;g.add(pad);
 for(let i=0;i<4;i++){
  const x=-.032+i*.022,r=[.013,.014,.0135,.012][i];
  g.add(softDigit([[x,-.035,.027],[x-.003,.010,.046],[x+.001,.032,-.002],[x+.007,.018,-.037],[x+.010,.007,-.043]],[r,r*1.16,r*.87,r*.73,.001],skin));
  const k=bush(r*1.06,.019,.0115,highlight);k.position.set(x-.001,.004,.044);k.rotation.x=-.3;g.add(k);
  if(i<3){const n=bush(.006,.015,.0039,nail);n.position.set(x+.009,.018,-.034);n.rotation.x=-.56;g.add(n)}
 }
 g.add(softDigit([[-.031,-.090,.024],[-.059,-.043,.050],[-.071,-.008,.038],[-.059,.015,.014],[-.050,.023,.005]],[.020,.019,.016,.012,.001],skin));
 const tn=bush(.009,.015,.0037,nail);tn.position.set(-.055,.014,.025);tn.rotation.z=-.30;g.add(tn);
 const wrist=bush(.041,.044,.027,skin);wrist.position.set(.008,-.112,.027);g.add(wrist);
 if(left)g.scale.x=-1;return g;
}
function arm(skin,sleeve){
 const group=new T.Group(),fore=new T.Mesh(new T.CylinderGeometry(.038,.070,1,18),skin),cuff=new T.Mesh(new T.CylinderGeometry(.078,.087,.16,18),sleeve);
 group.add(fore,cuff);
 const up=makeV(0,1,0),dn=makeV(0,0,0);
 function put(start,end){
  dn.subVectors(end,start);const length=dn.length();if(!length)return;
  fore.position.copy(start).lerp(end,.5);fore.scale.set(1,length,1);fore.quaternion.setFromUnitVectors(up,dn.normalize());
  cuff.position.copy(start).lerp(end,.13);cuff.quaternion.copy(fore.quaternion);cuff.scale.y=Math.min(1,length*.60/.16);
 }
 return {group,put};
}
export function createCockpit(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.06,12);
 const root=new T.Group();scene.add(root);
 const sky=new T.HemisphereLight(0xe3edff,0x5c253b,2.35),key=new T.DirectionalLight(0xffdec5,2.05),blue=new T.DirectionalLight(0x9da4ff,.85);
 key.position.set(-1.5,3.2,1.6);blue.position.set(2.3,.22,-1.5);scene.add(sky,key,blue);
 const leather=mat(0x161b23,.69),side=mat(0x242732,.61),black=mat(0x0b0d13,.75), satin=mat(0x57616b,.32,.65), metal=mat(0x9aa7b7,.34,.73), fabric=mat(0x212730,.85), grip=mat(0x1b2029,.67), edge=mat(0x0e121a,.65), screen=mat(0x040915,.29), soft=mat(0x4f535d,.7);
 const suede=grainMap();leather.bumpMap=suede;leather.bumpScale=.007;grip.bumpMap=suede;grip.bumpScale=.006;fabric.bumpMap=suede;fabric.bumpScale=.009;
 const trim=new T.MeshBasicMaterial({color:0xb34dff});const red=new T.MeshBasicMaterial({color:0xf4475b});const blueLed=new T.MeshBasicMaterial({color:0x83cbff});
 function b(parent,w,h,d,r,m,x,y,z){const n=box(w,h,d,r,m);n.position.set(x,y,z);parent.add(n);return n}
 const fascia=b(root,4.80,.41,.38,.14,leather,0,-.61,-1.74);fascia.rotation.x=-.083;
 b(root,5,.20,.43,.075,side,0,-.457,-1.91);
 b(root,4.78,.027,.025,.009,trim,0,-.579,-1.524);
 b(root,4.9,.36,.22,.08,black,0,-.77,-1.62);
 b(root,.82,.28,.17,.070,leather,-.235,-.246,-1.925);
 const hud=canvasTexture(640,245,(c,w,h)=>{c.fillStyle='#050a17';c.fillRect(0,0,w,h);});
 const panel=b(root,.79,.28,.075,.028,edge,-.235,-.217,-1.818);
 const hudQuad=new T.Mesh(new T.PlaneGeometry(.741,.239),new T.MeshBasicMaterial({map:hud.t}));panel.add(hudQuad);hudQuad.position.z=.042;
 const info=canvasTexture(768,360,(c,w,h)=>{c.fillStyle='#061322';c.fillRect(0,0,w,h);});
 const infotainment=b(root,.498,.244,.060,.034,edge,.366,-.326,-1.739);
 infotainment.rotation.y=-.115;
 const infoQuad=new T.Mesh(new T.PlaneGeometry(.461,.207),new T.MeshBasicMaterial({map:info.t}));infotainment.add(infoQuad);infoQuad.position.z=.034;
 b(root,1.28,.012,.023,.005,blueLed,-.086,-.486,-1.649);
 const hazard=b(root,.054,.025,.028,.007,screen,.369,-.477,-1.646);
 const hazardIcon=new T.Mesh(new T.CircleGeometry(.012,3),red);hazardIcon.position.z=.016;hazard.add(hazardIcon);
 for(const x of [.63,.91]){
  b(root,.243,.092,.029,.014,satin,x,-.52,-1.499);
  b(root,.221,.071,.030,.010,black,x,-.52,-1.477);
  for(let j=-2;j<=2;j++)b(root,.184,.006,.012,.002,soft,x,-.52+j*.012,-1.455);
  b(root,.041,.038,.014,.005,metal,x,-.522,-1.438);
 }
 const console=b(root,.407,.32,.90,.08,leather,.54,-.701,-1.29);console.rotation.x=-.41;
 const consoleTop=b(root,.284,.095,.55,.04,screen,.54,-.594,-1.25);consoleTop.rotation.x=-.23;
 const lever=new T.Group();lever.position.set(.49,-.526,-1.223);root.add(lever);
 b(lever,.082,.074,.265,.030,black,0,.107,-.057);
 b(lever,.06,.025,.162,.01,satin,0,.145,-.064);
 b(lever,.039,.045,.043,.014,metal,0,.113,-.20);
 for(const sign of [-1,1]){
  const pillar=b(root,.105,1.55,.095,.040,edge,1.48*sign,-.092,-1.60);pillar.rotation.z=-sign*.405;
  const top=b(root,4,.125,.30,.045,edge,0,.851,-1.67);if(sign===1)top.visible=false;
  b(root,.34,.11,.074,.03,screen,1.25*sign,-.39,-1.56);
 }
 const mirror=b(root,.37,.105,.075,.027,leather,.36,.575,-1.48);
 const mir=canvasTexture(396,105,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#333e68');sky.addColorStop(.48,'#0d172b');sky.addColorStop(1,'#535262');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.strokeStyle='#a6aec5';c.lineWidth=2;for(const s of [-1,1]){c.beginPath();c.moveTo(w/2+s*6,h*.48);c.lineTo(w/2+s*82,h);c.stroke()}
  c.fillStyle='#fc4252';for(const s of [-1,1])c.fillRect(w*.55+s*9,h*.66,6,2);
 });
 const glassQuad=new T.Mesh(new T.PlaneGeometry(.332,.073),new T.MeshBasicMaterial({map:mir.t}));glassQuad.position.z=.041;mirror.add(glassQuad);
 const wheel=new T.Group();root.add(wheel);const pivot=makeV(-.23,-.363,-1.490);wheel.position.copy(pivot);
 const torus=new T.Mesh(new T.TorusGeometry(.372,.044,22,104),grip);torus.scale.y=.925;wheel.add(torus);
 for(const x of [-1,1]){
  const spoke=b(wheel,.218,.091,.066,.033,satin,x*.217,-.020,.005);spoke.rotation.z=x*.155;
  const spokeInner=b(wheel,.167,.069,.071,.026,black,x*.211,-.020,.017);spokeInner.rotation.z=x*.15;
  for(let j=0;j<4;j++){
   const tab=b(wheel,.034,.016,.012,.006,j===1?blueLed:soft,x*(.175+j*.027),-.011+(j%2)*.020,.060);tab.rotation.z=x*.14;
  }
 }
 const under=b(wheel,.097,.227,.054,.020,satin,0,-.229,.006);under.rotation.z=.01;
 const under2=b(wheel,.057,.19,.060,.017,black,0,-.230,.015);under2.rotation.z=.012;
 const centre=b(wheel,.266,.231,.114,.098,leather,0,-.015,.044);
 const badg=disk(.065,.010,metal);badg.position.set(0,-.002,.106);wheel.add(badg);
 const badge=canvasTexture(256,256,(c,w,h)=>{c.fillStyle='#121828';c.fillRect(0,0,w,h);c.strokeStyle='#cba4ff';c.lineWidth=8;c.beginPath();c.arc(128,128,118,0,7);c.stroke();c.textBaseline='middle';c.textAlign='center';c.font='italic 900 66px system-ui';c.fillStyle='#fff';c.fillText('Test',111,109);c.fillStyle='#ffe293';c.fillText('Uz',150,175);});
 const badgeMesh=new T.Mesh(new T.CircleGeometry(.060,48),new T.MeshBasicMaterial({map:badge.t}));badgeMesh.position.set(0,-.002,.114);wheel.add(badgeMesh);
 b(wheel,.030,.066,.024,.010,red,0,.346,.037);
 const stitchM=new T.MeshBasicMaterial({color:0xab7282});
 const stitch=new T.InstancedMesh(new T.BoxGeometry(.006,.016,.003),stitchM,120),dum=new T.Object3D();
 for(let j=0;j<120;j++){const t=j/120*Math.PI*2;dum.position.set(Math.cos(t)*.346,Math.sin(t)*.320,.032);dum.rotation.set(0,0,t+Math.PI*.50);dum.updateMatrix();stitch.setMatrixAt(j,dum.matrix)}wheel.add(stitch);
 const skin=mat(0xce9276,.66);skin.bumpMap=suede;skin.bumpScale=.002;const nail=mat(0xe9b49d,.41),high=mat(0xd2977d,.63);
 const hands=[hand(true,skin,nail,high),hand(false,skin,nail,high)],arms=[arm(skin,fabric),arm(skin,fabric)];
 for(let i=0;i<2;i++)root.add(arms[i].group,hands[i]);
 const lf=makeV(0,0,0),rf=makeV(0,0,0),rear=makeV(0,0,0),wristEnd=makeV(0,0,0);
 const wristSocket=makeV(.008,-.119,.027);
 let steer=0,brake=0,last=-1,lastBrake=-1,lastGear=-1,w=0,h=0;
 function display(v,held,pedal){
  const mph=Math.round(v*3.6),gear=Math.max(1,Math.min(5,Math.floor(mph/17)+1)),status=held?2:pedal?1:0;if(last===mph&&lastBrake===status&&gear===lastGear)return;last=mph;lastBrake=status;lastGear=gear;const c=hud.ctx;
  c.fillStyle='#050b19';c.fillRect(0,0,640,245);const gr=c.createLinearGradient(0,0,640,245);gr.addColorStop(0,'#0d2450');gr.addColorStop(.56,'#080d24');gr.addColorStop(1,'#291142');c.fillStyle=gr;c.fillRect(0,0,640,245);
  c.lineCap='round';c.lineWidth=13;
  for(const x of [149,492]){const full=Math.PI*1.45;c.beginPath();c.arc(x,138,96,.78*Math.PI,.78*Math.PI+full);c.strokeStyle='#5b6794';c.stroke();
  c.beginPath();c.arc(x,138,96,.78*Math.PI,.78*Math.PI+full*Math.min(1,x<200?mph/65:.20+((mph%17)/17)*.64));c.strokeStyle=x<200?'#62dafa':'#ed527d';c.stroke();
  for(let j=0;j<16;j++){const a=.78*Math.PI+j*full/15;c.beginPath();c.moveTo(x+Math.cos(a)*76,138+Math.sin(a)*76);c.lineTo(x+Math.cos(a)*(j%4===0?89:83),138+Math.sin(a)*(j%4===0?89:83));c.lineWidth=j%4===0?3:1;c.strokeStyle='#c0d0ea';c.stroke();}c.lineWidth=13;}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e5f3ff';c.font='800 69px system-ui';c.fillText(String(mph),148,133);
  c.font='700 22px system-ui';c.fillText('km/soat',148,186);c.font='800 54px system-ui';c.fillText(String(gear),491,132);c.font='600 20px system-ui';c.fillText('UZATMA',491,183);
  c.font='850 34px system-ui';c.fillStyle='#ffe18c';c.fillText('TestUz',322,109);
  if(status){c.fillStyle='#ff7e74';c.font='800 18px system-ui';c.fillText(held?'Ⓟ QO‘L TORMOZI':'● TORMOZ',322,156);}
  hud.t.needsUpdate=true;
  const u=info.ctx;
  const bg=u.createLinearGradient(0,0,768,360);bg.addColorStop(0,'#081827');bg.addColorStop(1,'#10253e');u.fillStyle=bg;u.fillRect(0,0,768,360);
  u.fillStyle='#416175';u.lineWidth=3;u.strokeStyle='#34546c';
  for(let i=0;i<11;i++){u.beginPath();u.moveTo(i*59,50);u.lineTo(i*59-83,307);u.stroke()}
  for(let i=1;i<8;i++){u.beginPath();u.moveTo(0,i*39+32);u.lineTo(518,i*39+32);u.stroke()}
  u.strokeStyle='#7ff5f4';u.lineWidth=18;u.lineCap='round';u.lineJoin='round';u.shadowBlur=15;u.shadowColor='#46d9f3';
  u.beginPath();u.moveTo(122,278);u.bezierCurveTo(212,246,127,184,285,161);u.bezierCurveTo(390,147,322,117,428,87);u.stroke();u.shadowBlur=0;
  u.fillStyle='#f4fcff';u.beginPath();u.moveTo(250,135);u.lineTo(291,159);u.lineTo(251,190);u.lineTo(262,160);u.closePath();u.fill();
  u.fillStyle='#081321';u.fillRect(515,0,253,360);u.fillStyle='#14293b';u.fillRect(0,0,768,56);u.fillRect(0,303,768,57);
  u.textAlign='left';u.font='800 24px system-ui';u.fillStyle='#eff9ff';u.fillText('TestUz  ·  POYGA',24,38);u.fillText('NAVIGATSIYA',24,342);
  u.fillStyle='#79e5f2';u.font='800 31px system-ui';u.fillText('D'+gear,552,117);u.fillStyle='#fff';u.font='850 67px system-ui';u.fillText(String(mph),550,207);
  u.font='650 23px system-ui';u.fillStyle='#afc5d9';u.fillText('km/soat',555,245);
  u.fillStyle=status?'#ff8c81':'#94ead2';u.font='700 19px system-ui';u.fillText(status?'TORMOZ':'HARAKAT',550,286);
  info.t.needsUpdate=true;
 }
 return {
  draw(renderer,viewW,viewH,dt,state){
   if(w!==viewW||h!==viewH){w=viewW;h=viewH;camera.aspect=w/h;camera.fov=w/h<.86?65:51;camera.updateProjectionMatrix()}
   const portrait=w/h<.86,ratio=Math.min(1.97,w/h),s=Math.min(1,dt*10),steerGoal=-(state.steer||0)*.68;
   steer+=(steerGoal-steer)*s;brake+=((state.brake?1:0)-brake)*Math.min(1,dt*(state.brake?8.8:7.0));
   root.position.x=portrait?.205:.055;root.position.y=portrait?.05:0;root.rotation.z=(state.slip||0)*-.006;
   infotainment.position.x=portrait?.172:.366;infotainment.position.y=portrait?-.293:-.296;infotainment.scale.setScalar(portrait?.54:1);
   hazard.visible=!portrait;
   mirror.position.x=portrait?.19:.36;
   // Keep pillar ends at the edges of the camera, never over the driving view.
   for(const n of root.children)if(n.geometry?.parameters?.height===1.55){n.position.x=Math.sign(n.position.x)*Math.max(.57,ratio*.73);}
   wheel.rotation.z=steer;lever.rotation.x=-.16-brake*.54;const leverX=portrait?.135:.49;lever.position.x=leverX;console.position.x=leverX+.04;consoleTop.position.x=leverX+.04;
   wheel.updateMatrixWorld(true);
   const hr=smooth(brake),getGrip=(side,out)=>{out.set(side*.354,.106,.022);out.applyAxisAngle(Z,steer).add(pivot)};
   getGrip(-1,lf);getGrip(1,rf);
   rear.set(0,.128,-.114).applyEuler(lever.rotation).add(lever.position);
   rf.lerp(rear,hr);rf.z+=Math.sin(hr*Math.PI)*.108;rf.y+=Math.sin(hr*Math.PI)*.058;
   hands[0].position.copy(lf);hands[0].rotation.set(-.08,.23,steer-.27);
   hands[1].position.copy(rf);hands[1].rotation.set(-.08+hr*.82,-.23+hr*.48,steer*(1-hr)+.27+hr*.75);
   for(let i=0;i<2;i++){
    const hand=hands[i];wristEnd.copy(wristSocket);wristEnd.x*=hand.scale.x;wristEnd.applyQuaternion(hand.quaternion).add(hand.position);
    arms[i].put(makeV(pivot.x+(i===0?-.38:.43),-.98,-.75),wristEnd);
   }
   display(state.speed||0,!!state.brake,!!state.serviceBrake);
   renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true;
  }
 };
}
