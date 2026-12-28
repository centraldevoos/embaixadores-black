import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
function scenario(profile,medium,statuses=[],blocked=false){
 const code=readFileSync(new URL('../'+profile+'/script.js',import.meta.url),'utf8');
 const original='https://tintim.link/whatsapp/account/group';
 const events=[],fallback=[],timers=[],listeners={},storage=new Map();
 const button={href:original,getAttribute(){return this.href},setAttribute(k,v){this.href=v},
 addEventListener(k,fn){listeners[k]=fn}};
 const id='b4a03a26-91ea-4d2d-a50c-b2c73a8f3a98';
 const sandbox={URLSearchParams,window:{location:{search:'?utm_medium='+medium+'&utm_campaign=teste&privado=1'},
 addEventListener(k,fn){listeners[k]=fn}},document:{querySelectorAll:()=>[button]},
 sessionStorage:{getItem:k=>{if(blocked)throw Error();return storage.get(k)},setItem:(k,v)=>{if(blocked)throw Error();storage.set(k,v)},removeItem:k=>storage.delete(k)},
 crypto:{randomUUID:()=>id},navigator:{sendBeacon(url,body){fallback.push(JSON.parse(body));return true}},
 setTimeout:fn=>timers.push(fn),fetch:async(url,init)=>{
  assert.equal(url,'https://vip.centraldevoos.com/api/black-vitor/event');
  assert.equal(init.credentials,'omit');assert.equal(init.keepalive,true);
  events.push(JSON.parse(init.body));return {status:statuses.shift()??204};
 }};
 vm.runInNewContext(code,sandbox);
 assert.equal(button.href,original+'?utm_medium='+medium+'&utm_campaign=teste');
 return {events,fallback,timers,listeners,storage};
}
const wait=()=>new Promise(resolve=>setImmediate(resolve));
for(const slug of ['vitor','betao','maju']){
 for(const medium of ['reels','facebook','bio','tiktok'])test(slug+' / '+medium,async()=>{
  const {events,listeners,fallback}=scenario(slug,medium);
  listeners.click();await wait();listeners.pagehide();
  assert.equal(fallback.length,0);
  assert.deepEqual(events.map(x=>x.event),['page_view','group_click']);
  assert.equal(events[0].sessionId,events[1].sessionId);
  assert.ok(events.every(x=>x.viewObserved&&x.profile===slug&&x.source===(['reels','facebook'].includes(medium)?medium:'other')));
 });
 test(slug+' / 503, saída e recuperação',async()=>{
  const {events,listeners,fallback,timers,storage}=scenario(slug,'reels',[503,503]);
  listeners.click();await wait();listeners.pagehide();assert.equal(fallback.length,2);
  for(const fn of timers)fn();await wait();
  assert.equal(events.length,4);assert.equal(new Set(events.map(x=>x.sessionId)).size,1);
  assert.equal([...storage.keys()].some(k=>k.endsWith('_pending')),false);
 });
 test(slug+' / armazenamento negado',()=>{
  const {events,listeners}=scenario(slug,'reels',[],true);
  listeners.click();assert.equal(events.length,2);assert.equal(events[0].sessionId,events[1].sessionId);
 });
}
