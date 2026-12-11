const KEY='testuz.geo.lessons.saved.v1';
const base=new URL('.',import.meta.url);
const all=x=>Object.entries(x??{});
const partName=/^[\w-]+\.pdf$/i;
function source(book,page){
  let n=Number(page);
  if(!Number.isSafeInteger(n)||n<1)return '';
  for(const [file,length] of book?.parts??[]){
    if(!Number.isSafeInteger(length)||length<1)return '';
    if(n<=length)return partName.test(file)?new URL(file,base).href+'#page='+n:'';
    n-=length;
  }
  return '';
}
function node(tag,txt){
  const el=document.createElement(tag);
  if(txt)el.textContent=txt;
  return el;
}
function button(txt){
  const el=node('button',txt);el.type='button';return el;
}
export function installLessonSaves({getBooks,getCurrent,open,transcript}){
  const root=document.getElementById('lesson-saves');
  if(!root)return {refresh(){}};
  const saved=new Map();
  const key=(b,t)=>JSON.stringify([b,t]);
  const valid=v=>typeof v==='string'&&/^[\w-]{1,80}$/.test(v);
  let storage=true;
  try{
    const data=JSON.parse(localStorage.getItem(KEY)??'[]');
    if(Array.isArray(data))for(const {b,t} of data.slice(0,10000).filter(x=>x&&typeof x==='object')){
      if(valid(b)&&valid(t))saved.set(key(b,t),{b,t});
    }
  }catch{storage=false;}
  const controls=node('div');
  const save=button('Saqlash'), list=button('Saqlangan darslar'), archive=button('Barcha darslar nusxasi');
  const message=node('p');message.setAttribute('role','status');
  const panel=node('div');panel.id='geo448-saved-list';panel.hidden=true;
  list.setAttribute('aria-controls',panel.id);list.setAttribute('aria-expanded','false');
  controls.append(save,list,archive);
  const css=node('style',`
#lesson-saves{margin:1rem 0;padding:.8rem;border:1px solid #8f66b080;border-radius:1rem}
#lesson-saves button{font:inherit;color:inherit;background:#63328842;border:1px solid #ac7bdc95;border-radius:.75rem;padding:.5rem .7rem;min-height:44px;white-space:normal;text-align:left}
#lesson-saves button[aria-pressed="true"]{background:#763cc99d}
#lesson-saves > div:first-of-type{display:flex;flex-wrap:wrap;gap:.45rem}
#lesson-saves button:disabled{opacity:.6}
#lesson-saves p{font-size:.9em;margin:.55rem 0 0}
#lesson-saves ul{padding-inline-start:1.2rem;max-height:18rem;overflow:auto}
#lesson-saves li+li{margin-top:.35rem}
`);
  root.replaceChildren(controls,message,panel,css);
  const getEntries=()=>all(getBooks()).flatMap(([b,book])=>(book?.topics??[]).map(topic=>({b,book,topic,k:key(b,topic.id)})));
  function refresh(){
    const current=getCurrent();const b=current?.bookId,t=current?.topic?.id;
    const has=saved.has(key(b,t));
    save.disabled=!valid(b)||!valid(t);
    save.setAttribute('aria-pressed',String(has));
    save.textContent=has?'Saqlangan ✓':'Saqlash';
    archive.disabled=!all(getBooks()).some(([,book])=>book?.topics?.length);
    if(panel.hidden)return;
    panel.replaceChildren();
    const records=getEntries().filter(e=>saved.has(e.k))
      .sort((a,b)=>[...saved.keys()].indexOf(b.k)-[...saved.keys()].indexOf(a.k));
    if(!records.length){panel.append(node('p','Hali dars saqlanmagan.'));return;}
    const ul=node('ul');
    for(const {b,book,topic} of records){
      const li=node('li'), link=button(`${book.grade}-sinf · ${book.year} · ${topic.title}`);
      link.onclick=()=>{open(b,topic.id);panel.hidden=true;list.setAttribute('aria-expanded','false');list.focus();};
      li.append(link);ul.append(li);
    }
    panel.append(ul);
  }
  function describe(action=''){
    message.textContent=(action?action+' ':'')+(storage
      ?'Belgilangan darslar shu brauzerda saqlanadi. Brauzer ma’lumotlari tozalansa, ro‘yxat o‘chishi mumkin. Dars matnlarini TXT fayl qilib ham yuklab olishingiz mumkin.'
      :'Brauzerda saqlash ishlamadi. Belgilar sahifa yopilguncha turadi; dars matnlarini TXT fayl qilib oling.');
  }
  save.onclick=()=>{
    const current=getCurrent(),b=current?.bookId,t=current?.topic?.id;
    if(!valid(b)||!valid(t))return;
    const k=key(b,t),had=saved.has(k);
    if(had)saved.delete(k);else saved.set(k,{b,t});
    try{localStorage.setItem(KEY,JSON.stringify([...saved.values()]));storage=true;}catch{storage=false;}
    describe(had?'Belgi olib tashlandi.':storage?'Dars saqlandi.':'Dars vaqtincha belgilandi.');
    refresh();
  };
  list.onclick=()=>{panel.hidden=!panel.hidden;list.setAttribute('aria-expanded',String(!panel.hidden));refresh();};
  archive.onclick=()=>{
    const records=getEntries();
    if(!records.length)return;
    const lines=['TestUz · Geografiya darslari','Dars matnlari · '+records.length+' mavzu','PDF manzillarini ochish uchun internet kerak.',''];
    let last;
    for(const {b,book,topic} of records){
      if(last!==b){
        lines.push('════════════════════════════════════════',`${book.grade}-sinf · ${book.year} · ${book.title}`,book.by??'','');
        last=b;
      }
      lines.push(`${topic.number??''} ${topic.title??''}`.trim(),transcript?.(b,topic)??topic.text??'');
      const url=source(book,topic.page);
      if(url)lines.push('Darslik beti: '+url);
      lines.push('');
    }
    const url=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
    const link=node('a');link.href=url;link.download='TestUz-Geografiya-darslari.txt';link.hidden=true;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  describe();refresh();
  return {refresh};
}
