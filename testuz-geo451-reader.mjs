// Long-form mode reads the existing, same-origin PDF locally. No textbook text is copied into the release.
const SAFE=/^darslik-geo-(?:[5-9]|10)(?:-(?:2022|2026)-[123])?\.pdf$/;
const wordCount=s=>s.trim().match(/[\p{L}\p{N}]+(?:[’‘ʻʼ'-][\p{L}\p{N}]+)*/gu)?.length||0;
// Each listening part targets under 25 minutes even at a deliberate reading pace.
// Material beyond the limit belongs in a further part, never a truncated final scene.
export const estimate=s=>Math.ceil(wordCount(s)*60/108);
export function sections(items,limit=1160){
 const out=[];let part=[],used=0;
 for(const s of items){
  const d=estimate(s.spoken)+2;
  if(part.length&&used+d>limit){out.push(part);part=[];used=0;}
  part.push(s);used+=d;
 }
 if(part.length)out.push(part);
 return out;
}
export function textFromItems(items){
 let lines=[],line='',last=null;
 for(const x of items){
  if(typeof x.str!=='string')continue;
  const st=x.str.replace(/[\u200b\ufeff]/g,'');
  const tr=x.transform||[],y=tr[5],px=tr[4],angle=Math.abs(tr[1]||0),size=Math.max(1,Math.abs(tr[3]||x.height||10));
  // Ignore vertical running labels; the page image itself remains available.
  if(angle>size*.5)continue;
  if(last&&Number.isFinite(y)&&Math.abs(y-last.y)>Math.max(3,size*.52)&&line.trim()){lines.push(line.trim());line='';}
  if(st){
   const same=last&&Math.abs(y-last.y)<3&&px>=last.x;
   const gap=same?px-(last.x+last.w):Infinity;
   if(line&&gap>size*.11&&!/\s$/u.test(line)&&!/^\s/u.test(st))line+=' ';
   line+=st;last={x:px,y,w:x.width||0};
  }
  if(x.hasEOL){if(line.trim())lines.push(line.trim());line='';last=null;}
 }
 if(line.trim())lines.push(line.trim());
 return lines.filter(x=>!/^(?:\d{1,3}|[Q©]?\s*e\s*d\s*u\s*r\s*t\s*m[ _]*u\s*z)$/iu.test(x))
  .join('\n');
}
const known=['geografiya','geografiyaning','geografiyani','geografika','rivojlanishi','geograflar','tabiiy','ijtimoiy','iqtisodiy','tarmoqlari','tushuncha','o‘rganadi','o‘rganiladi','o‘rganishning','boshlang‘ich','boshlang‘ich','nimani','nimalar','kursi','kirish','masalan','xo‘jaligi','ma’no','ma’noni','barobar','muhofaza','yog‘ingarchilik','globus','parallel','meridian','sharsimon','ekvator','geografik','o‘lchamlari','shakli','toshkent','aylanasi','hodisalari','juda','ko‘p','bo‘lgan','bo‘yicha','tushuntirib','hamma','tabiat','sayyoramiz','bog‘liq','bo‘lgani','bo‘lganiga','aristotel','eratosfen','ptolemey','xorazmiy','beruniy','nosir','xisrav','mahmud','koshg‘ariy','magellan','kolumb','kashfiyot','kashfiyotlar','tinch','okeani','janubiy','shimoliy','yevropa','afrika','o‘rta','sharq','ancha','qismi','zamonaviy'];
const canon=s=>s.replace(/[‘’ʻʼ´`']/gu,'‘');
export function cleanLetterSpacing(raw,topicTitle=''){
 const anchor=[...new Set([...known,...canon(topicTitle).toLocaleLowerCase('uz').match(/[\p{L}‘-]{4,}/gu)||[]])].sort((a,b)=>b.length-a.length);
 // Rejoin spaced glyphs for verified vocabulary while leaving uncertain names intact.
 for(const word of anchor){
  const exp=word.split('').map(c=>c==='‘'?'[‘’ʻʼ]':c).join(' *');
  const re=new RegExp('(^|[^\\p{L}‘])('+exp+')(?=$|[^\\p{L}‘])','giu');
  raw=raw.replace(re,(full,pre,found)=>pre+found.replace(/ /gu,''));
 }
 return raw.replace(/\b([mM])\s+(?=a[‘’ʻʼ]no)/gu,'$1');
}
export function blocksFromText(raw,title=''){
 const clean=cleanLetterSpacing(raw,title)
  .replace(/\u00ad\s*\n\s*/gu,'').replace(/\u00ad/gu,'')
  .replace(/([^\s\d])-\s*\n\s*(?=[a-zа-я‘])/gu,'$1')
  .replace(/\b([ogOG])\s+([‘’ʻʼ])/gu,'$1$2').replace(/([‘’ʻʼ])\s+(?=\p{L})/gu,'$1')
  .replace(/\s+/gu,' ').trim();
 if(wordCount(clean)<12||(clean.match(/\p{L}/gu)||[]).length<26)return [];
 const chunks=[];
 const sentences=clean.match(/[^.!?…]+(?:[.!?…]+|$)|[.!?…]+/gu)||[clean];
 let pile='';
 for(let sentence of sentences){
  sentence=sentence.trim();
  if(!sentence)continue;
  if(wordCount(pile)+wordCount(sentence)>105&&pile){chunks.push(pile);pile='';}
  while(wordCount(sentence)>105){
   const words=sentence.split(/\s+/u);chunks.push(words.slice(0,85).join(' '));sentence=words.slice(85).join(' ');
  }
  pile+=(pile?' ':'')+sentence;
 }
 if(pile)chunks.push(pile);return chunks;
}
export async function textbookScenes(book,topic,{getPage,valid=()=>true,progress=()=>{}}){
 const rows=[],warning=[];
 for(let number=topic.page;number<=topic.through;number++){
  if(!valid())return null;
  let page=number, file=null;
  for(const [f,length] of book.parts){if(page<=length){file=f;break;}page-=length;}
  if(!file||!SAFE.test(file))throw Error('kitob');
  progress(number);
  let fragments=[];
  try{
   const pdf=await getPage({file,page});
   fragments=blocksFromText(textFromItems(pdf),topic.title);
  }catch{}
  if(!fragments.length){
   warning.push(number);
   rows.push({title:number+'-bet · Asl sahifa',screen:'Rasm, jadval va matnni asl sahifada ko‘ring.',note:number+'-bet: asl sahifani ko‘ring.',spoken:number+'-betdagi matnni avtomatik o‘qib bo‘lmadi. Asl sahifani ochib ko‘ring.',visual:'book',page:number,reading:true});
   continue;
  }
  fragments.forEach((spoken,i)=>rows.push({title:number+'-bet · '+(i+1)+'-bo‘lak',screen:'Darslik matni bilan tanishamiz',note:number+'-bet · '+spoken,spoken,visual:'book',page:number,reading:true}));
 }
 return valid()?{rows,warning}:null;
}
