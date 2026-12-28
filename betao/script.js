const FREE_GROUP_CONFIG = {
  trackingParams: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'tintim_fbid', 'fbclid']
};

function blackVitorNewId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  if (!crypto.getRandomValues) return null;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}

// O clique pode sair antes da confirmação da página. O servidor grava o par uma única vez.
const PROFILE='betao';
const ENDPOINT='https://vip.centraldevoos.com/api/black-vitor/event';
function measure(){
 const key='cdv_black_'+PROFILE+'_session';
 const medium=new URLSearchParams(window.location.search).get('utm_medium');
 const source=['reels','facebook'].includes(medium)?medium:'other';
 const pending=key+'_'+source+'_pending';
 const valid=s=>/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s);
 let sessionId;
 try{sessionId=sessionStorage.getItem(key)}catch{}
 if(!valid(sessionId)){
  sessionId=blackVitorNewId();
  if(!valid(sessionId))return ()=>{};
  try{sessionStorage.setItem(key,sessionId)}catch{}
 }
 const waiting=new Set();
 try{
  const saved=JSON.parse(sessionStorage.getItem(pending)||'null');
  if(saved?.sessionId===sessionId && Date.now()-saved.at<900000 && saved.click)waiting.add('group_click');
 }catch{}
 function persist(){
  try{
   if(!waiting.size)sessionStorage.removeItem(pending);
   else sessionStorage.setItem(pending,JSON.stringify({sessionId,at:Date.now(),click:waiting.has('group_click')}));
  }catch{}
 }
 function payload(event){return JSON.stringify({sessionId,profile:PROFILE,source,event,viewObserved:true})}
 function beacon(event){
  try{navigator.sendBeacon?.(ENDPOINT,payload(event))}catch{}
 }
 async function send(event,retry=0){
  if(!waiting.has(event))return;
  try{
   const result=await fetch(ENDPOINT,{method:'POST',mode:'cors',credentials:'omit',keepalive:true,
    headers:{'Content-Type':'text/plain'},body:payload(event)});
   if(result.status===204){
    waiting.delete(event);
    if(event==='group_click')waiting.delete('page_view');
    persist();return;
   }
   if(result.status>=400&&result.status<500&&result.status!==429)return;
  }catch{}
  if(retry<2)setTimeout(()=>send(event,retry+1),[1000,4000][retry]);
  else beacon(event);
 }
 function track(event){waiting.add(event);persist();void send(event)}
 window.addEventListener('pagehide',()=>{for(const event of waiting)beacon(event)});
 window.addEventListener('online',()=>{for(const event of waiting)void send(event)});
 if(waiting.has('group_click'))void send('group_click');
 track('page_view');
 return ()=>track('group_click');
}
let recordClick=()=>{};
try{recordClick=measure()}catch{}

// Sem evento Lead aqui (decisÃ£o do dono, 27/12/2026): estas pÃ¡ginas sÃ£o de
// embaixador, trÃ¡fego orgÃ¢nico. O Instagram acrescenta "fbclid" a todo link
// da bio, do direct e dos stories, entÃ£o a regra antiga marcava como Lead do
// trÃ¡fego pago quem nunca viu anÃºncio e ensinava o Meta com pÃºblico errado.
function dispararLeadSeElegivel() {}

function buildTrackedUrl(baseUrl) {
  const urlParams = new URLSearchParams(window.location.search);
  const trackedParams = new URLSearchParams();
  FREE_GROUP_CONFIG.trackingParams.forEach((param) => {
    const value = urlParams.get(param);
    if (value) trackedParams.set(param, value);
  });
  const query = trackedParams.toString();
  return query ? `${baseUrl}?${query}` : baseUrl;
}

function setupFreeGroupCtas() {
  document.querySelectorAll('[data-free-group-cta]').forEach((button) => {
    const baseUrl = button.getAttribute('href');
    if (!baseUrl) return;

    const finalUrl = buildTrackedUrl(baseUrl);
    button.setAttribute('href', finalUrl);

    button.addEventListener('click', () => {
      dispararLeadSeElegivel();
      recordClick();
    });
  });
}

setupFreeGroupCtas();