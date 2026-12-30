'use strict';
const $=s=>document.querySelector(s),day=$('#day'),slots=$('#slots'),msg=$('#msg'),view=$('#view');
const url=new URL('posts.json',document.currentScript.src);
const types=['장전','장중','섹터 모멘텀','장마감','야간'];
const today=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
const date=r=>r.id.slice(0,10),time=r=>r.title.slice(11,16),headline=r=>r.title.slice(17).trim()||r.title;
function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
let rows=[],current,filter='전체',page=0,list=[];
const text=(k,v)=>$('#'+k).textContent=v;
const dialog=$('dialog');
function openText(){
 text('title',current.title);$('pre').textContent=current.body;dialog.showModal();dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close();
$('#f87').setAttribute('role','button');$('#f87').tabIndex=0;
$('#f87').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openText()}};
document.querySelectorAll('.read,#f87').forEach(x=>x.onclick=openText);
function offset(d,n){const t=new Date(d+'T00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
for(const [key,n] of [['back',-1],['forward',1],['yesterday',-1],['today',0],['week',-7]]){
 $('#'+key).onclick=()=>location.hash=offset(['back','forward'].includes(key)?day.value||today():today(),n)
}
day.onchange=()=>{if(day.value)location.hash=day.value};
$('#reload').onclick=()=>location.reload();
$('#calendar').onclick=()=>{
 text('title','브리핑 달력');const box=$('pre');box.replaceChildren();
 for(const d of new Set(rows.map(date))){
 const b=add(box,'button',d+' · '+rows.filter(p=>date(p)===d).length+'건');b.onclick=()=>{dialog.close();location.hash=d};box.append('\n')}
 dialog.showModal()
};
$('#pdf').onclick=()=>{openText();window.print()};
function choose(c){filter=c;page=0;feed()}
$('#filter').onchange=e=>choose(e.target.value);
$('#prior').onclick=()=>{page--;feed()};$('#next').onclick=()=>{page++;feed()};
function feed(){
 const visible=list.filter(p=>filter==='전체'||filter===p.category);
 text('count',list.length+'건');
 $('#tabs').replaceChildren();$('#filter').replaceChildren();
 for(const c of new Set(['전체','장전','장중','섹터 모멘텀',...list.map(p=>p.category)])){
 const b=add($('#tabs'),'button',c);b.setAttribute('aria-pressed',c===filter);b.onclick=()=>choose(c);add($('#filter'),'option',c)}
 $('#filter').value=filter;
 const start=page*4,box=$('#list');box.replaceChildren();
 for(const p of visible.slice(start,start+4)){
 const a=add(box,'a','');a.href='#'+p.id;a.setAttribute('aria-current',p===current);
 const when=add(a,'span',time(p));add(when,'small',p.category);
 const info=add(a,'div','');add(info,'b',time(p)+' '+p.category+' · '+headline(p)).className='cut';
 add(info,'small',headline(p)).className='cut';add(a,'span','❯')
 }
 if(!visible.length)box.textContent='해당 회차가 없습니다.';
 $('#prior').disabled=!page;$('#next').disabled=start+4>=visible.length;
 text('page',visible.length?(start+1)+'–'+Math.min(start+4,visible.length)+' / '+visible.length+'건':'0건')
}
function render(){
 const q=location.hash.slice(1).replace(/^post=/,''),picked=rows.find(r=>r.id===q);
 day.value=picked?date(picked):/^\d{4}-\d\d-\d\d$/.test(q)?q:rows.length?date(rows[0]):today();
 list=rows.filter(p=>date(p)===day.value);current=picked||list[0];
 slots.replaceChildren();msg.hidden=!!current;$('#board').hidden=!current;$('#pdf').disabled=!current;
 for(const [j,c] of types.entries()){
 const p=list.find(x=>x.category===c),b=add(slots,'button','');b.disabled=!p;b.setAttribute('aria-pressed',!!p&&current?.category===c);
 const meta=add(b,'div','');meta.className='row';add(meta,'small',p?time(p):'—');add(meta,'small',p?['✓','●','MOMENTUM','◷','☾'][j]:'◷');
 const line=add(b,'div','');line.className='row';add(line,'b',c+(j===2?' ⚡':''));add(line,'em',p?'발행':'대기');
 add(b,'span',p?headline(p):'발행 전').className='cut';if(p)b.onclick=()=>location.hash=p.id
 }
 if(!current){msg.textContent=rows.length?'선택한 날짜에 게시된 브리핑이 없습니다.':'아직 게시된 시장 브리핑이 없습니다.';return}
 const parts=current.body.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 const sector=parts.filter(x=>/^[^\n]{1,30} — .+/.test(x));
 const clip=(x,n)=>x.length>n?x.slice(0,n)+'…':x;
 const excerpts=[parts[0],...(sector.length>=2?sector:parts.slice(1))];
 const fields=[current.category,'QTY 원문',time(current)+' KST','원문 보기',date(current)+' '+time(current)+' '+current.category+' · '+headline(current),'관찰 기록입니다. 매매 신호로 사용하지 않습니다.'];
 for(let i=0;i<3;i++)fields.push('본문 발췌 '+(i+1),clip(excerpts[i]||'',105));
 fields.forEach((v,i)=>text('f'+(84+i),v));
 text('flow',clip(parts.find(x=>/^수급\n/.test(x))?.slice(3)||'이 회차에 별도 수급 문단이 없습니다.',180));
 const box=$('#sectors');box.replaceChildren();
 for(const x of sector){const k=x.indexOf(' — '),d=add(box,'details','');add(d,'summary',x.slice(0,k));add(d,'p',x.slice(k+3))}
 if(!sector.length)box.textContent='이 회차에 별도 업종별 자료가 없습니다.';
 const prev=rows.filter(p=>date(p)<day.value);
 text('prevdate',prev.length?date(prev[0]):'');$('#prev').replaceChildren();
 for(const p of prev.slice(0,2)){const a=add($('#prev'),'a',p.category+' '+time(p));a.className='note';a.href='#'+p.id;add(a,'p',headline(p))}
 if(!prev.length)text('prev','이전 공개 브리핑이 없습니다.');
 filter='전체';page=Math.floor(list.indexOf(current)/4);feed();window.scrollTo(0,0)
}
fetch(url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
 rows=data.filter(r=>types.includes(r.category)).sort((a,b)=>b.title.slice(0,16).localeCompare(a.title.slice(0,16)));
 onhashchange=render;render()
}).catch(e=>{console.error(e);msg.hidden=false;msg.textContent='브리핑을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.'});
