'use strict';
const box=document.querySelector('main');
function add(parent,tag,text,url){
 const el=document.createElement(tag);el.textContent=text;if(url)el.href=url;parent.append(el);return el;
}
function show(rows){
 const id=location.hash.slice(1);box.replaceChildren();
 if(id)add(box,'a','← 전체 목록','index.html');
 for(const row of rows){
  if(id&&id!==row.id)continue;
  const a=add(box,'article','');add(a,'small',row.category);
  const title=add(a,'h2','');add(title,'a',row.title,'#'+encodeURIComponent(row.id));
  if(id)add(a,'p',row.body);
 }
 if(!box.querySelector('article'))add(box,'p',id?'해당 글을 찾지 못했습니다.':'아직 게시된 브리핑이 없습니다.');
 window.scrollTo(0,0);
}
fetch('./posts.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{show(rows);onhashchange=()=>show(rows)}).catch(()=>box.textContent='브리핑을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.');
