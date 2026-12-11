const sprite='url("'+new URL('./testuz-ustoz447.webp',import.meta.url).href+'")';
const percent=n=>(100*n).toFixed(5)+'%';
export function mountTeacher(root){
 const cfg=[
  {view:0,x:321,y:226,w:52,h:24},
  {view:768,x:1056,y:233,w:53,h:24}
 ];
 return cfg.map((m,i)=>{
  const p=document.createElement('span');p.className='pose'+(i===0?' on':'');
  const props={
   '--ratio':'768 / 1024','--pic':sprite,'--pose-position':i?'100% 0%':'0% 0%',
   '--mx':percent((m.x-m.view)/768),'--my':percent(m.y/1024),
   '--mw':percent(m.w/768),'--mh':percent(m.h/1024),
   '--mbg':percent(1536/m.w)+' '+percent(1024/m.h),
   '--mpos':percent(m.x/(1536-m.w))+' '+percent(m.y/(1024-m.h))
  };
  for(const [k,v] of Object.entries(props))p.style.setProperty(k,v);
  const mouth=document.createElement('i');mouth.className='mouth';
  p.append(mouth);root.append(p);return p;
 });
}
