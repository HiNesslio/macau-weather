import { WARNING_ICONS } from './warning-icons.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const time=v=>{
 if(!v||!Number.isFinite(Date.parse(v)))return '';
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Macau',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(v)).map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day+' '+p.hour+':'+p.minute;
};
const officialLink=v=>{try{const u=new URL(v);return u.protocol==='https:'&&/(^|\.)(?:d?smg)\.gov\.mo$/.test(u.hostname)&&!u.username&&!u.password?u.href:'https://www.dsmg.gov.mo/zh-hant';}catch{return 'https://www.dsmg.gov.mo/zh-hant';}};
const fallbackIcon='<svg class="warning-image-fallback" aria-hidden="true"><use href="#i-alert"/></svg>';
export function warningTone(e){
 const name=e.title||'';
 if(name.startsWith('黑色'))return 'black';
 if(name.startsWith('紅色'))return 'red';
 if(name.startsWith('橙色'))return 'orange';
 if(name.startsWith('黃色'))return 'yellow';
 if(name.startsWith('藍色'))return 'blue';
 return e.severity==='critical'?'black':e.severity==='severe'?'red':'yellow';
}
function icon(e){
 const known=WARNING_ICONS[e.title],src=e.iconUrl||known?.url;
 if(!src)return fallbackIcon.replace('warning-image-fallback','warning-plain-icon');
 // The XML/RSS supplied icon is authoritative when present. Use the verified
 // government catalogue icon as fallback, then the previous local original.
 const url=officialLink(src),secondary=known?.url===url?known?.path:known?.url||known?.path;
 return `<img src="${esc(url)}" ${secondary?`data-fallback="${esc(secondary)}"`:''} alt="${esc(e.title)}官方圖示" width="64" height="64" referrerpolicy="no-referrer">${fallbackIcon}`;
}
function card(e,stale,advisory=false){
 const uncertain=!!(e.unverified||stale),label=advisory?'特別提示':e.active?'天氣警告':'警告預告';
 const state=uncertain?'狀態待確認':advisory?'氣象局發布':e.active?'生效中':'預告';
 const date=advisory?e.publishedAt:e.issuedAt||e.publishedAt;
 return `<article class="warning-card official-warning-card" data-severity="${esc(e.severity||'warning')}" data-tone="${warningTone(e)}" data-kind="${advisory?'advisory':'signal'}"${!advisory&&e.active?' role="alert"':''}>
  <header class="official-warning-header"><span>${label}</span><span class="warning-badge">${state}</span></header>
  <div class="official-warning-body"><div class="warning-icon">${icon(e)}</div><div class="warning-copy"><div class="warning-title-line"><h2>${esc(e.title)}</h2></div>
  ${date?`<time class="official-warning-time" datetime="${esc(date)}">${esc(time(date))} ${advisory||!e.issuedAt?'更新':'發出'}</time>`:''}
  <p>${esc(e.description)}</p>
  ${uncertain?'<p class="warning-unverified">尚未確認是否取消，請以氣象局公告為準。</p>':''}
  <div class="warning-meta"><a href="${esc(officialLink(e.link))}" target="_blank" rel="noopener noreferrer">更多相關資訊 <span aria-hidden="true">›</span></a></div></div></div></article>`;
}
// Preserve previously active signals when a later fetch cannot confirm them.
export function mergeWarnings(previous,next){
 return {...next,entries:next.entries.map(entry=>{
  const old=previous?.entries?.find(e=>e.key===entry.key);
  return entry.active===null&&old?.active?{...old,unverified:true}:entry;
 })};
}
export function warningView(data,now=Date.now()){
 const stale=!data?.checkedAt||!Number.isFinite(Date.parse(data.checkedAt))||now-Date.parse(data.checkedAt)>120000;
 const entries=data?.entries||[],active=entries.filter(e=>e.active).sort((a,b)=>({critical:3,severe:2,warning:1}[b.severity]||0)-({critical:3,severe:2,warning:1}[a.severity]||0)),forecasts=entries.filter(e=>e.status===3);
 const uncertain=stale||!entries.length||entries.some(e=>e.active===null||e.unverified);
 const mode=active.length?'active':uncertain?'uncertain':forecasts.length?'forecast':'clear';
 const summary=active.length?(stale||active.some(e=>e.unverified)?'警告狀態待確認':`${active.length} 項警告生效`):uncertain?'警告狀態暫未能確認':forecasts.length?'天氣警告預告':'目前沒有生效警告';
 const advisories=(data?.advisories||[]).filter(a=>a.active);
 const advisoryCards=advisories.flatMap(a=>(a.bulletins?.length?a.bulletins:[a]).map(b=>({...a,...b,unverified:a.unverified||b.unverified}))).map(e=>card(e,stale,true)).join('');
 return {mode,summary,cards:[...active,...forecasts].map(e=>card(e,stale)).join(''),advisoryCards,advisoryUncertain:(data?.advisories||[]).some(a=>a.active===null||a.unverified),uncertain,checkedAt:time(data?.checkedAt)};
}
