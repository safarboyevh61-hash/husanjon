const size=212,rad=size*.415,centerX=size/2,centerY=size*.456;
const d=Math.PI/180, full=2*Math.PI;
const texture=new URL('./testuz-geo448-earth.webp',import.meta.url).href;
let tex;
function load(){
 if(tex)return tex;
 tex=new Promise((done,fail)=>{
  const img=new Image();img.onload=()=>{
   const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
   const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
   done({w:c.width,h:c.height,data:ctx.getImageData(0,0,c.width,c.height).data});
  };img.onerror=fail;img.src=texture;
 }).catch(e=>{tex=null;throw e});
 return tex;
}
const sphere=[];
for(let Y=0;Y<size;Y++)for(let X=0;X<size;X++){
 const x=(X+.5-centerX)/rad,y=(centerY-Y-.5)/rad;
 if(x*x+y*y>=1)continue;
 const z=Math.sqrt(1-x*x-y*y);
 sphere.push([4*(Y*size+X),x,y,z,Math.max(.44,Math.min(1.14,.60+.55*(-.29*x+.31*y+.87*z)))]);
}
export async function mountGlobe(place,{mode='earth'}={}){
 const img=await load();
 const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;canvas.className='geo448-globe';
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Aylantiriladigan Yer globusi');canvas.tabIndex=0;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
 const pix=ctx.createImageData(size,size);
 let lon=mode==='meridian'?17*d:28*d, lat=(mode==='poles'?23:13)*d, stride=0,id=0,disposed=false,press=null;
 const project=(la,lo)=>{
  const a=la*d,r=lo*d-lon,C=Math.cos(a),s=Math.sin(a),cx=Math.cos(lat),sx=Math.sin(lat);
  return [centerX+rad*C*Math.sin(r),centerY-rad*(cx*s-sx*C*Math.cos(r)),sx*s+cx*C*Math.cos(r)];
 };
 function arc(kind,v,col,w){
  ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=w;let pen=false;
  for(let j=-180;j<=180;j+=2){
   const [x,y,z]=kind?project(v,j):project(j/2,v);
   if(z<.013){pen=false;continue;}
   if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);pen=true;
  }
  ctx.stroke();
 }
 function paint(){
  if(disposed)return;
  const S=Math.sin(lat), C=Math.cos(lat), w=img.w,h=img.h, a=pix.data, tex=img.data;
  for(const [i,x,y,z,l] of sphere){
   const s=Math.asin(Math.max(-1,Math.min(1,y*C+z*S)));
   const ang=lon+Math.atan2(x,z*C-y*S);
   const xx=((Math.floor((ang/ full+.5)*w)%w)+w)%w,yy=Math.max(0,Math.min(h-1,Math.floor((.5-s/Math.PI)*h)));
   const off=4*(yy*w+xx);
   const rim=Math.pow(1-z,4)*32;
   a[i]=Math.min(255,tex[off]*l+rim*.3);a[i+1]=Math.min(255,tex[off+1]*l+rim*.55);a[i+2]=Math.min(255,tex[off+2]*l+rim);a[i+3]=255;
  }
  ctx.putImageData(pix,0,0);
  if(mode!=='earth'){
   for(let p=-60;p<=60;p+=30)arc(true,p,'#def0ff71',.53);
   for(let p=-180;p<180;p+=30)arc(false,p,'#def0ff6b',.50);
  }
  if(mode==='equator')arc(true,0,'#ffd665',2.5);
  if(mode==='meridian')arc(false,0,'#79edff',2.75);
  if(mode==='poles'){
   ctx.strokeStyle='#ffd665';ctx.lineWidth=1.35;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(centerX,4);ctx.lineTo(centerX,size-31);ctx.stroke();ctx.setLineDash([]);
   for(const n of [90,-90]){
    const [x,y]=project(n,0);ctx.beginPath();ctx.arc(x,y,3.7,0,full);ctx.fillStyle='#ffd665';ctx.fill();
   }
  }
  // Perimeter rim and physical desk-globe stand.
  ctx.beginPath();ctx.arc(centerX,centerY,rad,0,full);ctx.strokeStyle='#a5d9ff89';ctx.lineWidth=.8;ctx.stroke();
  ctx.lineWidth=4.3;const gloss=ctx.createLinearGradient(15,0,size-8,0);gloss.addColorStop(0,'#4d2819');gloss.addColorStop(.5,'#ffe6a2');gloss.addColorStop(1,'#976337');
  ctx.strokeStyle=gloss;ctx.beginPath();ctx.ellipse(centerX,centerY,rad+6,rad+6,0,-1.32,1.31);ctx.stroke();
  ctx.fillStyle='#956335';ctx.fillRect(centerX-2.7,centerY+rad-1,5.4,12);
  ctx.beginPath();ctx.ellipse(centerX,centerY+rad+11,27,4,0,0,full);ctx.fillStyle=gloss;ctx.fill();
 }
 function tick(now){
  if(disposed)return;
  if(now-stride>64){stride=now;if(!document.hidden&&!press){lon=(lon+.0045)%full;paint();}}
  id=requestAnimationFrame(tick);
 }
 canvas.onpointerdown=e=>{press=[e.clientX,e.clientY,lon,lat];canvas.setPointerCapture?.(e.pointerId)};
 canvas.onpointermove=e=>{if(!press)return;lon=press[2]-(e.clientX-press[0])*.017;lat=Math.min(1.12,Math.max(-1.12,press[3]+(e.clientY-press[1])*.011));paint();};
 canvas.onpointerup=canvas.onpointercancel=()=>{press=null};
 canvas.onkeydown=e=>{const by={ArrowLeft:-.08,ArrowRight:.08,ArrowUp:.08,ArrowDown:-.08}[e.key];if(by===undefined)return;e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')lon+=by;else lat=Math.max(-1.1,Math.min(1.1,lat+by));paint()};
 place.replaceChildren(canvas);paint();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)id=requestAnimationFrame(tick);
 return ()=>{disposed=true;if(id)cancelAnimationFrame(id);canvas.remove();};
}
