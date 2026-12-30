'use strict';
const $=s=>document.querySelector(s),day=$('#day'),slots=$('#slots'),msg=$('#msg'),view=$('#view');
const url=new URL('posts.json',document.currentScript.src);
const types=['장전','장중','섹터 모멘텀','장마감','야간'];
const today=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
const date=r=>r.id.slice(0,10),time=r=>r.title.slice(11,16),headline=r=>r.title.slice(17).trim()||r.title;
function add(parent,tag,text){const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
let rows=[];
function select(r){location.hash=r.id;window.scrollTo(0,0)}
function render(){
 const q=location.hash.slice(1),picked=rows.find(r=>r.id===q);
 day.value=picked?date(picked):/^\d{4}-\d\d-\d\d$/.test(q)?q:rows.length?date(rows[0]):today();
 const list=rows.filter(r=>date(r)===day.value),current=picked||list[0];
 $('#latest').disabled=!rows.length;
 slots.hidden=false;slots.replaceChildren();
 for(const name of types){
  const group=list.filter(r=>r.category===name),b=add(slots,'button',name);
  b.disabled=!group.length;b.setAttribute('aria-pressed',String(current?.category===name));
  add(b,'small',group.length?time(group[0])+' · '+group.length+'건':'미게시');
  b.onclick=()=>select(group[0]);
 }
 msg.hidden=!!current;view.hidden=!current;
 if(!current){
  msg.replaceChildren();add(msg,'h2',rows.length?'이 날짜에는 게시된 브리핑이 없습니다.':'아직 게시된 시장 브리핑이 없습니다.');
  add(msg,'p',rows.length?'최근 발행일을 선택하면 마지막 브리핑을 볼 수 있습니다.':'첫 브리핑이 발행되면 이곳에 표시됩니다.');return
 }
 const a=$('article'),aside=$('aside');a.replaceChildren();aside.replaceChildren();
 add(a,'em',current.category+' · '+time(current)+' KST');add(a,'h2',headline(current));
 for(const para of current.body.split(/\n\n+/))add(a,'p',para);
 add(aside,'h3','회차별 브리핑 · '+list.length+'건');
 for(const r of list){
  const link=add(aside,'a','');link.href='#'+r.id;link.setAttribute('aria-current',String(r===current));
  add(link,'small',time(r)+'  '+r.category);add(link,'span',headline(r));link.onclick=()=>window.scrollTo(0,0)
 }
}
fetch(url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
 rows=data.filter(r=>types.includes(r.category)).sort((a,b)=>b.title.slice(0,16).localeCompare(a.title.slice(0,16)));
 day.onchange=()=>{if(day.value)location.hash=day.value};
 $('#today').onclick=()=>location.hash=today();$('#latest').onclick=()=>select(rows[0]);
 onhashchange=render;render()
}).catch(()=>{msg.hidden=false;msg.textContent='브리핑을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.'});
