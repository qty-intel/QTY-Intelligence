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
function openText(){showPost(current)}
function showPost(post){
 text('title',post.title);$('pre').textContent=post.body;dialog.showModal();dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close();
const archive=document.body.hasAttribute('data-archive');
const pageSize=archive?20:4;
const calendarBase=new URL('../workspace/',url);
function offset(d,n){const t=new Date(d+'T00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
const calendarURL=d=>new URL('calendar.html?date='+encodeURIComponent(d),calendarBase).href;
if(archive) $('.read').onclick=openText;
else {
$('#f87').setAttribute('role','button');$('#f87').tabIndex=0;
$('#f87').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openText()}};
document.querySelectorAll('.read,#f87').forEach(x=>x.onclick=openText);
for(const [key,n] of [['back',-1],['forward',1],['yesterday',-1],['today',0],['week',-7]]){
 $('#'+key).onclick=()=>location.hash=offset(['back','forward'].includes(key)?day.value||today():today(),n)
}
day.onchange=()=>{if(day.value)location.hash=day.value};
$('#reload').onclick=()=>location.reload();
$('#calendar').onclick=()=>location.assign(calendarURL(day.value||today()));
$('#pdf').onclick=()=>{openText();window.print()};
}
function showCalendar(d){
 const grid=$('.weekgrid');grid.replaceChildren();
 for(let i=0;i<7;i++){
 const date=offset(d,i),a=add(grid,'a','일월화수목금토'[new Date(date+'T00:00Z').getUTCDay()]);
 a.href=calendarURL(date);a.setAttribute('aria-label',date+' 증시 캘린더');add(a,'b',date.slice(5).replace('-','/'))
 }
 QTYInsightEconomic.panel($('#economic'),d);
}
function choose(c){filter=c;page=0;feed()}
$('#filter').onchange=e=>choose(e.target.value);
$('#prior').onclick=()=>{page--;feed()};$('#next').onclick=()=>{page++;feed()};
function feed(){
 const visible=list.filter(p=>filter==='전체'||filter===p.category);
 text('count',list.length+'건');
 $('#tabs').replaceChildren();$('#filter').replaceChildren();
 for(const c of new Set(['전체','장전','장중','섹터 모멘텀',...list.map(p=>p.category)])){
 const b=add($('#tabs'),'button',c);b.setAttribute('aria-pressed',c===filter);b.onclick=()=>choose(c);add($('#filter'),'option',c)}
 if(!archive){
 const link=add($('#tabs'),'a','전체 브리핑 ↗');
 link.href=new URL('all.html',url).href;
 link.style.cssText='padding:3px 6px;border:1px solid #d6dee6;border-radius:4px;color:#314355;font-size:12px;white-space:nowrap;background:#f8fafc';
 $('#tabs').style.flexWrap='wrap';
 }
 $('#filter').value=filter;
 const start=page*pageSize,box=$('#list');box.replaceChildren();
 if(archive){
  current=visible[start];$('.read').disabled=!current;
  const params=new URLSearchParams({filter,page:String(page+1)});
  history.replaceState(null,'','?'+params)
 }
 let lastDay='';
 for(const p of visible.slice(start,start+pageSize)){
 if(archive&&lastDay!==date(p)){
  lastDay=date(p);const heading=add(box,'h3',lastDay);heading.className='muted';heading.style.marginTop='12px'
 }
 const a=add(box,'a','');a.href=(archive?'./index.html':'')+'#'+p.id;a.setAttribute('aria-current',p===current);
 a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const y=a.getBoundingClientRect().top;
  if(archive){
   current=p;for(const el of box.querySelectorAll('a'))el.setAttribute('aria-current',el===a)
  }else{
   history.replaceState(null,'','#'+p.id);
   render(true);
  }
  const row=$('#list a[aria-current=true]');
  if(row){row.focus({preventScroll:true});window.scrollBy(0,row.getBoundingClientRect().top-y)}
  showPost(p)
 };
 const when=add(a,'span',time(p));add(when,'small',p.category);
 const info=add(a,'div','');add(info,'b',time(p)+' '+p.category+' · '+headline(p)).className='cut';
 add(info,'small',headline(p)).className='cut';add(a,'span','❯')
 }
 if(!visible.length)box.textContent='해당 회차가 없습니다.';
 $('#prior').disabled=!page;$('#next').disabled=start+pageSize>=visible.length;
 text('page',visible.length?(start+1)+'–'+Math.min(start+pageSize,visible.length)+' / '+visible.length+'건':'0건')
}
function render(keep=false){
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
 showCalendar(day.value);const parts=current.body.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 const sector=showTrends(parts);
 const excerpts=[parts[0],...(sector.length>=2?sector:parts.slice(1))];
 const fields=[current.category,'QTY 원문',time(current)+' KST','원문 보기',date(current)+' '+time(current)+' '+current.category+' · '+headline(current),'관찰 기록입니다. 매매 신호로 사용하지 않습니다.'];
 for(let i=0;i<3;i++){
   const raw=(excerpts[i]||'').trim();
   const split=raw.match(/^([^\n]{1,65}?)(?:\n+| — |  ·  )([\s\S]+)$/);
   const sentence=raw.match(/^(.+?[.!?])\s+([\s\S]+)$/);
   const match=split||sentence;
   fields.push((match?match[1]:raw).replace(/^#+\s*/,'').trim(),match?match[2].trim():'');
   const label=$('#f'+(90+i*2)).parentElement;
   label.classList.remove('truncate');label.style.whiteSpace='normal';
   label.parentElement.parentElement.hidden=!raw;
 }
 fields.forEach((v,i)=>text('f'+(84+i),v));
 charts();
 const prev=rows.filter(p=>date(p)<day.value);
 text('prevdate',prev.length?date(prev[0]):'');$('#prev').replaceChildren();
 for(const p of prev.slice(0,2)){const a=add($('#prev'),'a',p.category+' '+time(p));a.className='note';a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();showPost(p)}};a.href=(archive?'./index.html':'')+'#'+p.id;add(a,'p',headline(p))}
 if(!prev.length)text('prev','이전 공개 브리핑이 없습니다.');
 if(keep!==true){filter='전체';page=Math.floor(list.indexOf(current)/pageSize)}feed();if(keep!==true)window.scrollTo(0,0)
}
fetch(url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
 rows=data.filter(r=>types.includes(r.category)).sort((a,b)=>b.title.slice(0,16).localeCompare(a.title.slice(0,16)));
 if(archive){
  list=rows;msg.hidden=true;
  const q=new URLSearchParams(location.search);
  if(types.includes(q.get('filter')))filter=q.get('filter');
  const count=list.filter(p=>filter==='전체'||filter===p.category).length;
  const n=Number(q.get('page'));page=Number.isInteger(n)&&n>0&&n<=Math.ceil(count/pageSize)?n-1:0;
  feed()
 }else{onhashchange=render;render()}
}).catch(e=>{console.error(e);msg.hidden=false;msg.textContent='브리핑을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.'});

/* Website-first display transport. QTY owns the API response; the website consumes only approved published projections.
 * No QTY host address, new data collector, API server or persistence. */
(function(){
'use strict';
const FILE='publication-calendar.json',TYPE=new Set(['ECONOMIC_INDICATOR','CENTRAL_BANK','MARKET_HOLIDAY','EARNINGS']);
const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const kst=d=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;};
function eventDay(s){if(validDay(s))return s;if(typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/.test(s)&&validDay(s.slice(0,10))&&Number.isFinite(Date.parse(s)))return kst(new Date(s));throw Error('일정 날짜·시간대 계약 불일치');}
// V3 date-only, all-day meetings carry inclusive source-local dates. A missing,
// malformed or differently qualified end cannot establish another event day.
function eventRange(event){
 const start=eventDay(event.start_at);
 const end=event.all_day===true&&validDay(event.start_at)&&validDay(event.end_at)&&event.end_at>=start
  ? event.end_at : start;
 return {start,end};
}
function overlaps(range,start,end){return range.start<=end&&start<=range.end;}
function validateEnvelope(e){
 if(!e||e.schema!=='QTY_INSIGHT_PUBLIC_CALENDAR_V1'||e.publication_approved!==true||e.source_contract!=='CALENDAR_OBSERVATION_STREAM_V3'||typeof e.published_at!=='string'||!Number.isFinite(Date.parse(e.published_at)))throw Error('공개 승인 일정 계약 미확인');
 if(!validDay(e.coverage?.start)||!validDay(e.coverage?.end)||e.coverage.start>e.coverage.end)throw Error('공개 일정 조회 범위 미확인');
 const p=e.payload,c=p?.canonical;
 if(!p||p.automatic_action!==false||p.order_execution!==false||!Array.isArray(p.items)||p.count!==p.items.length||c?.contract_id!==e.source_contract||typeof c.publish_id!=='string'||!/^[a-f0-9]{64}$/i.test(c.publish_id)||typeof c.manifest_sha256!=='string'||!/^[a-f0-9]{64}$/i.test(c.manifest_sha256)||typeof c.freshness!=='string'||typeof c.as_of!=='string'||!Number.isFinite(Date.parse(c.as_of)))throw Error('QTY 정본 응답 계약 불일치');
 const ids=new Set();
 for(const x of p.items){
  if(!x||typeof x.event_id!=='string'||!x.event_id||ids.has(x.event_id)||!TYPE.has(x.event_type)||typeof x.title!=='string'||!x.title.trim()||typeof x.source_id!=='string'||!x.source_id)throw Error('일정 식별자·유형 계약 불일치');
  ids.add(x.event_id);
  const range=eventRange(x);
  // The producer queries the source start date. A zoned event may land on
  // another KST date; keep validating the rest of that approved feed.
  const sourceDay=x.start_at.slice(0,10);
  if((sourceDay<e.coverage.start||sourceDay>e.coverage.end)&&!overlaps(range,e.coverage.start,e.coverage.end))throw Error('공개 일정 범위 불일치');
 }
 return e;
}
function project(e,start,end){validateEnvelope(e);if(!validDay(start)||!validDay(end)||start>end||start<e.coverage.start||end>e.coverage.end)throw Error('선택 기간의 공개 승인 자료 미제공');const p=e.payload,items=p.items.filter(x=>overlaps(eventRange(x),start,end));return {...p,items,count:items.length};}
let inFlight=null;
async function load(){if(inFlight)return inFlight;const url=new URL(FILE,calendarBase);inFlight=(async()=>{const r=await fetch(url.href,{method:'GET',credentials:'same-origin',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error(r.status===404?'공개 승인 일정 미연결':'공개 일정 조회 실패');const obj=await r.json();if(obj.publication_approved===false)throw Error('공개 승인 일정 미연결');return validateEnvelope(obj);})();try{return await inFlight;}finally{inFlight=null;}}
const keys=Object.freeze({c01:'c01',c02c03:'c02c03',c07:'c07',c04c05:'c04c05',shock_history:'shock_history',shock_context:'shock_context',corporate:'corporate'});
async function readReference(key,query){if(!Object.hasOwn(keys,key))throw Error('미승인 참고자료 연결 금지');const e=await load(),r=e.references?.[key];if(!r||r.publication_approved!==true)throw Error('공개 승인 참고자료 미제공');if(key==='corporate'){const page=r.pages?.[query];if(!page||page.publication_approved!==true||!page.payload)throw Error('선택 기간의 공개 승인 참고자료 미제공');return page.payload;}if(!r.payload)throw Error('공개 승인 참고자료 미제공');return r.payload;}
function officialScheduleEvents(p){
 if(!p||p.schema!=='QTY_C01_OFFICIAL_SCHEDULE_REFERENCE_V1'||p.canonical_authority!==false||
    p.auto_update!==false||!validDay(p.verified_as_of_kst_date)||!Array.isArray(p.events))
  throw Error('공식기관 참고 일정 형식 미확인');
 // Archived C01 publications carry five source records and have no count field.
 const count=Object.hasOwn(p,'event_count')?p.event_count:5;
 if(!Number.isSafeInteger(count)||count!==p.events.length)throw Error('공식기관 참고 일정 건수 불일치');
 const ids=new Set();
 for(const r of p.events){
  if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||typeof r.title!=='string'||!r.title.trim()||
     !validDay(r.date_start)||!validDay(r.date_end)||r.date_end<r.date_start||
     r.source_tier!=='OFFICIAL_PRIMARY'||r.event_status!=='PENDING'||
     typeof r.source_url!=='string'||!/^https:\/\//.test(r.source_url)||
     !['EXACT_KST','SOURCE_LOCAL_DATE_ONLY'].includes(r.time_precision))
   throw Error('공식기관 참고 일정 항목 미확인');
  if(r.time_precision==='EXACT_KST'&&
     (typeof r.kst_datetime!=='string'||!/^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:00\+09:00$/.test(r.kst_datetime)||
     r.date_start!==r.kst_datetime.slice(0,10)))throw Error('공식기관 일정 시각 미확인');
  ids.add(r.id);
 }
 return p.events;
}
function scheduleReferences(envelope){
 const ref=envelope.references?.c01;
 const matched=new Map(), events=[];
 if(ref?.publication_approved!==true)return {matched,events};
 const byId=new Map(envelope.payload.items.map(event=>[event.event_id,event]));
 for(const item of officialScheduleEvents(ref.payload)){
  if(!Object.hasOwn(item,'canonical_event_id')){events.push(item);continue;}
  const id=item.canonical_event_id,event=byId.get(id);
  if(!event||matched.has(id)||event.source_id!==item.source_id||event.source_url!==item.source_url||
     event.event_type!==item.event_type||event.market!==item.market||event.all_day!==false||
     item.time_precision!=='EXACT_KST'||Date.parse(event.start_at)!==Date.parse(item.kst_datetime))
   throw Error('QTY 일정과 공식기관 근거 불일치');
  matched.set(id,item);
 }
 return {matched,events};
}
async function readOfficialReferences(start,end){
 const envelope=await load();
 if(envelope.references?.c01?.publication_approved!==true)throw Error('공개 승인 참고자료 미제공');
 const refs=scheduleReferences(envelope);
 return {events:refs.events.filter(r=>overlaps({start:r.date_start,end:r.date_end},start,end)),
         verifiedOn:envelope.references.c01.payload.verified_as_of_kst_date};
}
async function readScheduleWindow(start,end){
 const envelope=await load(),calendar=project(envelope,start,end);
 try{
  const refs=scheduleReferences(envelope);
  const events=refs.events.filter(r=>overlaps({start:r.date_start,end:r.date_end},start,end));
  return {calendar,events,matched:refs.matched,verifiedOn:envelope.references?.c01?.payload?.verified_as_of_kst_date};
 }catch(error){return {calendar,events:[],matched:new Map(),referenceError:error.message};}
}
window.QTYInsightCalendarSource=Object.freeze({validDay,eventDay,eventRange,overlaps,project,scheduleReferences,readScheduleWindow,readOfficialReferences,readCalendar:async(start,end)=>project(await load(),start,end),readReference});
})();
/* QTY Insight display-only projection of the existing Calendar V3 GET.
   Source IDs and type pairs are based on existing R436 registry / R4.6 audit.
   No text extraction, schedule inference, calculation of indicators or storage. */
(function(){
'use strict';
const sources=Object.freeze({BEA_RELEASES:['ECONOMIC_INDICATOR','미국 · BEA'],BLS_RELEASES:['ECONOMIC_INDICATOR','미국 · BLS'],BOK_MPC:['CENTRAL_BANK','한국 · 한국은행'],BOJ_MPM:['CENTRAL_BANK','일본 · 일본은행'],ECB_GC:['CENTRAL_BANK','유로존 · ECB'],FED_FOMC:['CENTRAL_BANK','미국 · 연준']});
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const kst=d=>{const m=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return {day:m.year+'-'+m.month+'-'+m.day,clock:m.hour+':'+m.minute};};
function dateInfo(e){const s=e.start_at;if(validDay(s))return {day:s,clock:null,precision:'원천 날짜 · 시각 미제공',sort:null};if(typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/.test(s)&&validDay(s.slice(0,10))&&Number.isFinite(Date.parse(s))){const d=kst(new Date(s));return {...d,precision:'KST',sort:Date.parse(s)};}return null;}
function project(p,start,end){
 const calendar=window.QTYInsightCalendarSource;
 if(!validDay(start)||!validDay(end)||end<start||!p||!Array.isArray(p.items)||!p.canonical||typeof p.canonical.publish_id!=='string'||!p.canonical.publish_id.trim()||typeof p.canonical.manifest_sha256!=='string'||!/^[a-f0-9]{64}$/i.test(p.canonical.manifest_sha256))throw Error('INVALID_CALENDAR_V3_RESPONSE');
 const ids=new Set(),rows=[];let excluded=0,unverified=0;
 for(const e of p.items){
  if(!e||typeof e!=='object'||!Object.hasOwn(sources,e.source_id)||e.event_type!==sources[e.source_id][0]){excluded++;continue;}
  if(typeof e.event_id!=='string'||!e.event_id||ids.has(e.event_id))throw Error('INVALID_ECONOMIC_EVENT_ID');ids.add(e.event_id);
  const date=dateInfo(e);if(!date||typeof e.title!=='string'||!e.title.trim()){unverified++;continue;}
  const range=calendar.eventRange(e);
  if(!calendar.overlaps(range,start,end)){excluded++;continue;}
  const url=typeof e.source_url==='string'&&/^https:\/\//.test(e.source_url)?e.source_url:null;
  rows.push({id:e.event_id,title:e.title,source:e.source_id,region:sources[e.source_id][1],type:e.event_type,date,range,status:typeof e.status==='string'&&e.status?e.status:'미확인',url,rawStart:e.start_at});
 }
 rows.sort(compareDates);
 return {rows,excluded,unverified,received:p.items.length,publishId:p.canonical.publish_id,manifest:p.canonical.manifest_sha256,freshness:typeof p.canonical.freshness==='string'?p.canonical.freshness:'UNVERIFIED',asOf:typeof p.canonical.as_of==='string'?p.canonical.as_of:null};
}
function compareDates(a,b){return a.date.day.localeCompare(b.date.day)||(a.date.sort??Infinity)-(b.date.sort??Infinity)||a.id.localeCompare(b.id);}
function referenceRows(events){
 return events.filter(r=>Object.hasOwn(sources,r.source_id)&&sources[r.source_id][0]===r.event_type).map(r=>{
  const date=dateInfo({start_at:r.time_precision==='EXACT_KST'?r.kst_datetime:r.date_start});
  return {id:'C01:'+r.id,title:r.title,region:sources[r.source_id][1],date,
          range:{start:r.date_start,end:r.date_end},status:'공식기관 참고 일정',url:r.source_url};
 });
}
const active=new WeakMap();
function panel(host,day){
 if(!host||!validDay(day))return;
 let ui=host.querySelector('[data-qtyi-economic-panel]');
 if(!ui){ui=el('div',undefined,'qtyi-economic-panel');ui.dataset.qtyiEconomicPanel='1';host.append(ui);}
 const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+6);const end=d.toISOString().slice(0,10);
 const n=(active.get(host)||0)+1;active.set(host,n);ui.replaceChildren();ui.dataset.state='LOADING';
 const head=el('div',undefined,'qtyi-economic-head');head.append(el('span',day+' ~ '+end+' · 7일'));const a=el('a','증시 캘린더 전체 보기 →');a.href=calendarURL(day);head.append(a);ui.append(head);
 const status=el('p','QTY 일정 원천 확인 중','qtyi-economic-note');status.setAttribute('role','status');ui.append(status);
 const list=el('div',undefined,'qtyi-economic-list');ui.append(list);
 const note=el('p','경제지표·중앙은행 정책만 표시합니다. 과거 당시 관측 일정의 재현은 아니며, 조회 시작일 전부터 이어진 일정은 발행 자료에 포함된 경우만 표시합니다.','qtyi-economic-note');ui.append(note);
 (async()=>{try{
 const result=await window.QTYInsightCalendarSource.readScheduleWindow(day,end);
 if(active.get(host)!==n)return;
 const m=project(result.calendar,day,end),references=referenceRows(result.events);
 const official=m.rows.map(row=>{
  const evidence=result.matched.get(row.id);
  return {...row,title:evidence?.title||row.title,status:'QTY 수록 일정'+(evidence?' · 공식기관 교차확인':'')+' · '+row.status};
 });
 const rows=official.concat(references).sort(compareDates);
 ui.dataset.state='READY';ui.dataset.publishId=m.publishId;
 status.textContent='QTY 수록 일정 '+m.rows.length+'건'+(references.length?' · 공식기관 참고 '+references.length+'건':'')+
                    (result.referenceError?' · 공식기관 참고 일정 확인 불가':'');
 if(!rows.length)list.append(el('p','공개된 조회 범위에서 표시할 경제·정책 일정이 없습니다. 실제 전체 일정이 없다는 뜻은 아닙니다.','qtyi-economic-note'));
 for(const row of rows){const x=el('article',undefined,'qtyi-economic-row');x.dataset.eventId=row.id;x.append(el('div',(row.range.start===row.range.end?row.range.start:row.range.start+' ~ '+row.range.end)+' · '+(row.date.clock?row.date.clock+' KST':row.date.precision),'qtyi-economic-note'),el('strong',row.title),el('div',row.region+' · '+row.status,'qtyi-economic-note'));if(row.url){const l=el('a','원천 보기');l.href=row.url;l.target='_blank';l.rel='noopener noreferrer';x.append(l);}list.append(x);}
 ui.append(el('p','정본 최신성 '+m.freshness+' · 기준 '+(m.asOf||'미확인')+' · 발행 ID '+m.publishId,'qtyi-economic-note'));
 }catch(e){if(active.get(host)!==n)return;ui.dataset.state='UNAVAILABLE';delete ui.dataset.publishId;status.textContent=String(e.message||e)+' · 브리핑 문장으로 대체하지 않습니다.';list.replaceChildren();}})();
}
window.QTYInsightEconomic=Object.freeze({project,panel});
})();

;
function fold(parent,label,body){
 if(parent.id==='sectors'||parent.id==='stocks'){
  const b=add(parent,'button',label);b.type='button';b.setAttribute('aria-haspopup','dialog');
  b.onclick=()=>showPost({title:label,body});return b
 }

 const d=add(parent,'details','');add(d,'summary',label);add(d,'p',body);return d
}
const number=s=>Number(s.replaceAll(',',''));
function breadth(s){
 const data={};
 for(const m of s.matchAll(/(코스피|코스닥)(?:(?!코스피|코스닥|[.]\s).){0,78}?상승\s*([\d,]+)(?![\d,.]%)(?:개)?(?:(?!코스피|코스닥).){0,29}?하락\s*([\d,]+)(?:개)?[·,\s]+보합\s*([\d,]+)개/g)){
  if(!data[m[1]])data[m[1]]=m.slice(2).map(x=>number(x.replace(/,$/,'')))
 }
 if(/코스피에서는 오른 종목이 내린 종목보다 [\d,]+개, 코스닥에서는 [\d,]+개 많았습니다/.test(s)){
 const m=s.match(/코스피에서는 오른 종목이 내린 종목보다 ([\d,]+)개, 코스닥에서는 ([\d,]+)개 많았습니다/);
 data.코스피=[number(m[1])];data.코스닥=[number(m[2])]
 }
 const diff=s.match(/코스피는 오른 종목이 내린 종목보다 ([\d,]+)개 많지만 코스닥은 내린 종목이 ([\d,]+)개 더 많/);
 if(diff){data.코스피=[number(diff[1])];data.코스닥=[-number(diff[2])]}
 for(const seg of s.split(/(?=코스피|코스닥)/)){
  const k=seg.slice(0,3);if(!['코스피','코스닥'].includes(k)||data[k])continue;
  const m=seg.match(/([\d,]+)개가 오르고 ([\d,]+)개가 내렸습니다\. 보합은 ([\d,]+)개/)||seg.match(/(?:상승|오른 종목) ([\d,]+)개, (?:하락|내린 종목) ([\d,]+)개, 보합 ([\d,]+)개/)||seg.match(/([\d,]+)개가 오르고 ([\d,]+)개가 내렸습니다\. ([\d,]+)개는 보합/);
  if(m)data[k]=m.slice(1).map(number)
 }
 return data
}
function cash(s){
 const data={};
 s=s.replace(/(외국인|기관|개인)(?:과|와)\s*(외국인|기관|개인)(?:은|는|이|가)?\s*각각\s*([\d,.]+억\s*원)(?:과|와|,)\s*([\d,.]+억\s*원)/g,'$1 $3, $2 $4')
 .replace(/(외국인|기관|개인)(?:은|는|이|가)?\s*(?:약\s*)?(\d+)조\s*([\d,]+)억\s*원/g,(_,k,a,b)=>k+' '+(number(a)*10000+number(b))+'억 원');
 for(const segment of s.split(/(?=코스피|코스닥)/)){
 const market=segment.slice(0,3);if(!['코스피','코스닥'].includes(market)||data[market])continue;
 const group={},pending=[];
 for(const x of segment.split(/직전|프로그램/)[0].matchAll(/(기관|외국인|개인)(?:은|는|이|가)?\s*([+-]?[\d,]+(?:\.\d+)?)억\s*원|순매(수|도)/g)){
  if(x[1]){
    if(/^[+-]/.test(x[2]))group[x[1]]=number(x[2]);
    else pending.push([x[1],number(x[2])])
  }else for(const [k,v] of pending.splice(0))group[k]=v*(x[3]==='도'?-1:1)
 }
 if(Object.keys(group).length===3)data[market]=['외국인','기관','개인'].map(k=>group[k])
 }
 return data
}
// Market breadth uses the briefing's own approved KST observations, independent of the index candles.
function validKST(s){return typeof s==='string'&&/^\d{4}-\d\d-\d\dT[0-2]\d:[0-5]\d:[0-5]\d$/.test(s)&&
   Number.isFinite(Date.parse(s+'Z'))&&new Date(s+'Z').toISOString().slice(0,19)===s}
function validBreadth(p,m){
 const counts=a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isSafeInteger(n)&&n>=0)&&a.some(n=>n>0);
 const day=date(p),cut=day+'T'+time(p)+':59';
 if(!m||!counts(m.kospi)||!counts(m.kosdaq)||!validKST(m.checked)||m.checked>cut||
    (m.asof!==null&&(!validKST(m.asof)||m.asof>m.checked))||
    !Array.isArray(m.limits)||m.limits.length!==2||!m.limits.every(x=>['','별도','포함'].includes(x))||
    typeof m.source!=='string'||!m.source.trim()||m.source.length>40)return false;
 if(m.phase==='close'){
  if(!m.asof||m.asof.slice(11)!==(m.sessionClose||'15:30:00')||
     (m.sessionClose!==undefined&&m.sessionClose!=='16:30:00'))return false;
  if(m.asof.slice(0,10)<day)return p.category==='장전'||m.closedDay===true;
  return p.category==='장마감'||p.category==='야간';
 }
 return m.phase==='intraday'&&['장중','섹터 모멘텀'].includes(p.category)&&
  [m.asof||m.checked,m.checked].every(s=>s.slice(0,10)===day&&s.slice(11)>='09:00:00')&&
  (m.asof||m.checked).slice(11)<'15:30:00'
}
async function domesticBreadth(post){
 const refs=await references();
 const prior=rows.filter(p=>date(p)===date(post)&&time(p)<=time(post));
 const closing=prior.filter(p=>p.category==='장마감');
 // A verified regular-session close takes precedence over any later overseas bulletin.
 const after=post.category==='야간'||post.category==='장마감';
 const candidates=after?[...closing,post]:[post];
 if(post.category!=='장전')candidates.push(...prior.filter(p=>time(p)<time(post)&&['장중','섹터 모멘텀'].includes(p.category)));
 const options=[];
 for(const p of new Set(candidates)){
  const ref=refs[p.id],m=ref?.marketBreadth;
  if(!validBreadth(p,m))continue;
  if(m.asof?.slice(0,10)<date(post)&&prior.some(x=>refs[x.id]?.marketBreadth?.phase==='intraday'))continue;
  if(!(await matchesPost(p,ref)))continue;
  if(m.phase==='close')return {p,m};
  options.push({p,m})
 }
 // Before the next opening, preserve the last published domestic close with its trading date.
 if(post.category==='장전'){
  for(const p of rows){
   if(date(p)>=date(post)||p.category!=='장마감')continue;
   const ref=refs[p.id],m=ref?.marketBreadth;
   if(validBreadth(p,m)&&m.phase==='close'&&await matchesPost(p,ref))return {p,m}
  }
 }
 if(options.length)return options.sort((a,b)=>(b.m.asof||b.m.checked).localeCompare(a.m.asof||a.m.checked))[0];
 // Only older archived issues used prose for this chart.
 if(refs[post.id]&&!rows.some(p=>date(p)<=date(post)&&refs[p.id]?.marketBreadth)&&
    rows.some(p=>date(p)>date(post)&&refs[p.id]?.marketBreadth)&&await matchesPost(post,refs[post.id]))return {p:post,legacy:true};
}
async function drawBreadth(col,post){
 let info;
 try{info=await domesticBreadth(post)}catch{}
 if(!col.isConnected||current!==post)return;
 col.replaceChildren();
 const {p,m,legacy}=info||{};
 const raw=p?.body.split(/\n\s*\n/).find(x=>/^지수와 등락 종목 수\n/.test(x.trim()))?.trim().slice('지수와 등락 종목 수\n'.length)||'';
 if(!m){
  if(legacy)return drawColumn(col,'시장 너비',raw,breadth(raw));
  add(col,'b','시장 너비');add(col,'small','국내 등락 종목 수 미확인');return
 }
 const closed=m.phase==='close',d=(m.asof||m.checked).slice(5,10).replace('-','.');
 let label=closed?d+' '+m.asof.slice(11,16)+' 마감':m.asof?m.asof.slice(11)+' 기준':m.checked.slice(11,16)+' 확인 · 집계 시각 미표시';
 if(!closed&&p!==post)label+=['장마감','야간'].includes(post.category)?' · 마감 미확인':' · 직전 자료';
 const detail=m.source+' · '+label+(raw&&p.category!=='야간'&&p.category!=='장전'&&!m.closedDay?'\n\n'+raw:'');
 col.dataset.sourcePost=p.id;
 drawColumn(col,'시장 너비',detail,{코스피:m.kospi,코스닥:m.kosdaq},label,m.limits)
}
// KST observations for both cash markets. Values are signed net purchases in 억 원,
// always in the order foreign investors, institutions, individuals.
function validInvestorFlow(p,m){
 const amounts=a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER);
 const day=date(p),cut=day+'T'+time(p)+':59';
 if(!m||m.unit!=='억원'||(m.scope!==undefined&&m.scope!=='regular')||!amounts(m.kospi)||!amounts(m.kosdaq)||
    typeof m.source!=='string'||!m.source.trim()||m.source.length>40||
    !validKST(m.day+'T00:00:00')||m.day>day||!validKST(m.checked)||m.checked>cut||m.checked.slice(0,10)<m.day||
    (m.asof!==null&&(!validKST(m.asof)||m.asof.slice(0,10)!==m.day||m.asof>m.checked))||
    (m.approx!==undefined&&(!Array.isArray(m.approx)||m.approx.length!==6||!m.approx.every(v=>typeof v==='boolean'))))return false;
 const prior=m.day<day;
 if(prior&&p.category!=='장전'&&m.closedDay!==true)return false;
 if(m.phase==='previous')return prior&&m.asof===null&&m.status==='unverified';
 const end=m.sessionClose??'15:30:00';
 if(!['15:30:00','16:30:00'].includes(end))return false;
 if(m.phase==='intraday'){
  const clock=(m.asof||m.checked).slice(11);
  return !prior&&!m.closedDay&&['장중','섹터 모멘텀'].includes(p.category)&&m.status==='preliminary'&&
   clock>='09:00:00'&&clock<end
 }
 if(m.phase!=='close'||!m.asof||m.asof.slice(11)!==end||
    (!prior&&(m.closedDay||!['장마감','야간'].includes(p.category))))return false;
 if(m.status==='preliminary')return true;
 // Neither the time of retrieval nor a later bulletin establishes finality.
 return m.status==='final'&&m.scope==='regular'&&validKST(m.confirmedAt)&&
  m.asof<=m.confirmedAt&&m.confirmedAt<=m.checked&&!m.approx?.some(Boolean)
}
async function domesticFlow(post){
 const refs=await references(),day=date(post);
 const candidates=[];
 const beforeOpen=post.category==='장전';
 let holidayDay;
 // A carried close must identify the last trading day in an authenticated holiday bulletin.
 for(const p of rows){
  if(date(p)!==day||time(p)>time(post))continue;
  const ref=refs[p.id],m=ref?.investorFlow;
  if(m?.closedDay===true&&m.day<day&&validInvestorFlow(p,m)&&await matchesPost(p,ref)){
   holidayDay=m.day;break
  }
 }
 for(const p of rows){
  if(date(p)>day||p.title.slice(0,16)>post.title.slice(0,16))continue;
  if(date(p)<day&&(!(beforeOpen||holidayDay)||!['장마감','야간'].includes(p.category)))continue;
  const ref=refs[p.id],m=ref?.investorFlow;
  if(!validInvestorFlow(p,m))continue;
  if(m.day!==day&&!beforeOpen&&m.day!==holidayDay)continue;
  if(p!==post&&date(p)===day&&time(p)===time(post))continue;
  if(!await matchesPost(p,ref))continue;
  candidates.push({p,m});
 }
 // Only an approved final can replace a closing snapshot. Never import foreign-session data.
 const rank=m=>m.status==='final'?3:m.phase==='close'?2:m.phase==='intraday'?1:0;
 candidates.sort((a,b)=>{
  const order=b.m.day.localeCompare(a.m.day)||rank(b.m)-rank(a.m);
  if(order)return order;
  if(a.m.phase==='intraday')return (b.m.asof||'').localeCompare(a.m.asof||'')||b.m.checked.localeCompare(a.m.checked);
  if(a.m.status==='final'&&b.m.confirmedAt!==a.m.confirmedAt)return b.m.confirmedAt.localeCompare(a.m.confirmedAt);
  return a.p.title.slice(0,16).localeCompare(b.p.title.slice(0,16))
 });
 if(candidates.length)return candidates[0];
 // Preserve the display of older archives that predate structured references.
 if(refs[post.id]&&!rows.some(p=>date(p)<=day&&refs[p.id]?.investorFlow)&&
    rows.some(p=>date(p)>day&&refs[p.id]?.investorFlow)&&await matchesPost(post,refs[post.id]))return {p:post,legacy:true}
}
async function drawInvestorFlow(col,post){
 let info;
 try{info=await domesticFlow(post)}catch{}
 if(!col.isConnected||current!==post)return;
 col.replaceChildren();
 const {p,m,legacy}=info||{},title='투자자별 수급';
 if(legacy){
  const raw=p.body.split(/\n\s*\n/).map(s=>s.trim()).find(s=>s.startsWith('수급\n'))?.slice(3)||'';
  return drawColumn(col,title,raw,cash(raw))
 }
 if(!m){add(col,'b',title);add(col,'small','국내 투자자별 수급 미확인');return}
 const d=m.day.slice(5).replace('-','.');
 let label;
 if(m.phase==='close')label=d+' '+m.asof.slice(11,16)+' 마감 · '+(m.status==='final'?'확정':'잠정');
 else if(m.phase==='previous')label=d+' 집계 · 확정 미확인';
 else{
  label=m.asof?m.asof.slice(11)+' 기준':'집계 시각 미표시';
  label+=['장마감','야간'].includes(post.category)?' · 마감 미확인':p===post?' · 잠정':' · 직전 잠정'
 }
 const raw=p.body.match(/(?:^|\n)수급\n([\s\S]*?)(?=\n\s*\n(?:주요 뉴스|시장이 움직인 이유|업종별 흐름|주요 출처)\s*\n|$)/)?.[1]?.trim();
 const detail=m.source+' · '+m.checked.slice(5,10).replace('-','.')+' '+m.checked.slice(11)+' 확인'+
   (raw&&p.category!=='야간'&&!m.closedDay?'\n\n'+raw:'');
 col.dataset.sourcePost=p.id;
 col.dataset.status=m.status;
 drawColumn(col,title,detail,{코스피:m.kospi,코스닥:m.kosdaq},label,null,m.approx||[])
}
function charts(){
 const target=$('#flow');target.replaceChildren();
 const col=add(target,'div','');add(col,'b','시장 너비');
 drawBreadth(col,current);
 const f=add(target,'div','');add(f,'b','투자자별 수급');
 drawInvestorFlow(f,current)
}
function drawColumn(col,title,raw,values,label,limits,approximate){
  const isFlow=title==='투자자별 수급',diff=Object.values(values).some(v=>v.length===1);
  add(col,'b',title);add(col,'small',isFlow?'순매수 + / 순매도 − · 억 원':diff?'상승 − 하락 · 종목 수':'상승 / 하락 / 보합 · 종목 수');
  const stamp=raw.match(/\d+시 \d+분(?: \d+초)?/);
  add(col,'small',label||(current.category==='장전'&&raw.includes('어제')?'전 거래일':!isFlow&&raw.includes('네이버 화면')?'네이버 · 시각 미확인':(stamp?.[0]||'시각 미확인')+(raw.includes('잠정')?' 잠정':'')));
  for(const market of ['코스피','코스닥']){
   const v=values[market];if(!v)continue;
   const card=add(col,'div','');card.className='mini';card.dataset.market=market;card.dataset.values=v.join(',');
   const limit=limits?.[market==='코스피'?0:1];
   add(card,'strong',market+(limits?(limit?' · 상한가 '+limit:''):!isFlow&&raw.includes('상한가')&&market==='코스닥'?(raw.includes('포함해')?' · 상한가 포함':raw.includes('별도')?' · 상한가 별도':''):''));
   const labels=isFlow?['외국인','기관','개인']:diff?['차이']:['상승','하락','보합'];
   const max=Math.max(1,...v.map(Math.abs));
   v.forEach((n,i)=>{
    const line=add(card,'div','');line.className='barline';add(line,'span',labels[i]);
    const track=add(line,'span','');track.className='track';const bar=add(track,'i','');
    const signed=isFlow||diff;const sign=signed?Math.sign(n):[1,-1,0][i];
    const size=Math.abs(n)/max*(signed?50:100);
    if(signed)track.classList.add('signed');
    bar.style.cssText='background:'+ (sign>0?'#c43c41':sign<0?'#2860ac':'#8795a5')+';width:'+size+'%;left:'+(signed?(n<0?50-size:50):0)+'%';
    const approx=approximate?approximate[(market==='코스피'?0:3)+i]:isFlow&&raw.includes('약 '+Math.floor(Math.abs(n)/10000)+'조 '+(Math.abs(n)%10000).toLocaleString('ko-KR')+'억');
    add(line,'span',(approx?'약 ':'')+(signed&&n>0?'+':'')+n.toLocaleString('ko-KR'))
   })
  }
  if(!Object.keys(values).length)add(col,'small','공개 원문에서 수치를 확인할 수 없습니다.');
  if(raw)fold(col,approximate&&!raw.includes('\n')?'집계 근거 보기':'원문 전체 보기',raw)
}
function narrativeTrends(lines){
 const found=new Map();
 let active=false;
 for(const line of lines){
  if(line==='현재 진행 중인 테마'||line==='최근 관심이 잦아든 분야'){active=true;continue}
  if(/^(장전|장중).*관찰 종목|^(함께 봐야 할 변수|시장 전망|주요 출처)$/.test(line))break;
  if(!active)continue;
  let key='';
  for(const sentence of line.split(/(?<=다\.)\s+/)){
   const m=sentence.match(/^(이차전지|바이오|로봇|AI 사이버보안|반도체 장비)(?:주)?(?:에서는|에서|은|는|이|가|\s+일부)/);
   if(m)key=m[1];
   if(key)found.set(key,[...(found.get(key)||[]),sentence]);
  }
 }
 return found;
}
function showTrends(parts){
 const box=$('#sectors'),stocks=$('#stocks');box.replaceChildren();stocks.replaceChildren();
 const publicBody=current.body.split(/\n주요 출처\n/)[0];
 const lines=publicBody.split(/\n/).map(x=>x.trim()).filter(Boolean);
 const groups=[],themes=[];
 let within=false;
 for(const line of lines){
  if(line==='업종별 흐름'){within=true;continue}
  if(/^(함께 봐야 할 변수|시장 전망|주요 출처|한 줄 정리)$/.test(line))within=false;
  const m=line.match(/^(.{1,40}?)(?:\s+비교 종목\s*[:：]\s*|\s+—\s+|\s{2,}·\s{2,})(.+)$/);
  if(m&&(within||/%|보합|미확인/.test(m[2])))groups.push(m.slice(1));
  else if(within)themes.push(line)
 }
 if(themes.length)fold(box,'업종별 흐름 · 테마 동향',themes.join('\n\n'));
 for(const [name,body] of groups)fold(box,name,body);
 if(!groups.length)for(const [name,items] of narrativeTrends(themes))fold(box,name,items.join(' '));
 if(!box.children.length)add(box,'small','공개 원문에 구분된 업종별 문단이 없습니다.');
 const names=new Set((current.body.match(/(?:^|\n)관찰 대상 종목\n([^\n]+)/)?.[1]||'').split('#').map(x=>x.trim()).filter(Boolean));
 const sentences=lines.filter(x=>!x.startsWith('http')).flatMap(x=>x.split(/(?<=다\.)\s+/));
 const chips=add(stocks,'div','');chips.className='chips';

 const matches=(s,name)=>s.includes(name)&&![...names].some(other=>other!==name&&other.includes(name)&&s.split(other).join('').indexOf(name)<0);
 function insert(name){
  const facts=groups.flatMap(x=>x[1].split(/,\s+/)).filter(x=>x.startsWith(name+' '));
  const notes=sentences.filter(x=>!groups.some(g=>x.startsWith(g[0]+' '))&&matches(x,name));
  const button=add(chips,'button',name);button.type='button';button.setAttribute('aria-haspopup','dialog');
  button.onclick=()=>{
   for(const el of chips.children)el.setAttribute('aria-pressed',String(el===button));
   const entries=new Set([...facts,...notes]);
   showPost({title:name,body:entries.size?[...entries].join('\n\n'):'관찰 목록에만 기재된 종목입니다.'})
  }
 }
 for(const name of names)insert(name);
 verifiedDetails(current,parts,box,chips,names,insert);
 if(!names.size)for(const [name,body] of groups)fold(stocks,name,body);
 return groups.map(g=>g.join(' — '))
}
let referenceLoad;
function references(){
 return referenceLoad??=fetch(new URL('briefing-references.json',calendarBase),{cache:'no-cache'}).then(r=>r.ok?r.json():{});
}
async function matchesPost(post,ref){
 if(!ref||ref.title!==post.title)return false;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(post.body));
 return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===ref.sha256
}
async function verifiedDetails(post,parts,box,chips,names,insert){
 try{
  const ref=(await references())[post.id];
  if(!Array.isArray(ref?.sectors)||!Array.isArray(ref?.stocks)||!(await matchesPost(post,ref))||!chips.isConnected)return;
  const used=new Set([...box.querySelectorAll('button')].map(x=>x.textContent));
  for(const [pos,labels] of ref.sectors){
   if(!Number.isInteger(pos)||!parts[pos]||!Array.isArray(labels)||!labels.length||!labels.every(n=>typeof n==='string'&&n&&parts[pos].includes(n)))continue;
   const title=labels.join(' · ');if(!used.has(title)){box.querySelector('small')?.remove();fold(box,title,parts[pos]);used.add(title)}
  }
  for(const [code,name] of ref.stocks){
   if(!/^[0-9A-Z]{6}$/.test(code)||typeof name!=='string'||!name||!post.body.includes(name)||names.has(name))continue;
   names.add(name);insert(name)
  }

 }catch{/* The approved post remains readable without a reference file. */}
}
