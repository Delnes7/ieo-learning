const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {test} = require('node:test');
const vm = require('node:vm');
const source = readFileSync(join(__dirname,'../docs/assets/presence.js'),'utf8');

function fixture() {
  const window = new EventTarget(), document = new EventTarget(), root = new EventTarget();
  const navigator = {onLine:true}, timers = new Map(), calls = [];
  const badge = {dataset:{}}, seen = {}, responses = [];
  root.dataset = {};
  root.querySelectorAll = selector => selector !== "[data-presence]" ? [] : [{dataset:{presence:'s'},querySelector:key=>key==='[data-online]'?badge:seen}];
  const create = vm.runInNewContext(source+'\ncreatePresence',{
    window,document,navigator,AbortController,setTimeout,clearTimeout,
    crypto:{randomUUID:()=> 'tab'},setInterval:(f,ms)=>timers.set(ms,f),
    fetch:async (url,options)=>{
      calls.push({url,body:JSON.parse(options.body),keepalive:options.keepalive});
      return {ok:true,json:()=>responses.shift() ?? []};
    }
  });
  let auth;
  const presence = create({auth:{onAuthStateChange:f=>{auth=f;}}},{url:'https://example.org',key:'test'},root);
  const login = id=>{
    auth('SIGNED_IN',{access_token:'test',user:{id}});
    presence.update({user:{id},isStudent:id==='s',isTeacher:id==='t'});
  };
  return {window,document,root,navigator,timers,calls,badge,seen,responses,login,logout:()=>auth('SIGNED_OUT',null)};
}

test('Only visible student tabs send heartbeats, including on resume, and logout ends the lease',()=>{
  const {login,logout,document,timers,calls,window} = fixture();
  const tick = timers.get(20000);
  login('s');
  tick();
  document.hidden=true;
  document.dispatchEvent(new Event('visibilitychange'));
  window.dispatchEvent(new Event('pagehide'));
  tick();
  assert.equal(calls.length,3);
  assert.equal(calls[2].keepalive,true);
  document.hidden=false;
  window.dispatchEvent(new Event('pageshow'));
  logout();
  tick();
  assert.deepEqual(calls.map(c=>c.body.p_visible),[true,true,false,true,false]);
  assert.deepEqual(calls.map(c=>c.body.p_revision),[1,2,3,4,5]);
});

test('Teacher polls only the progress page and keeps last seen on network loss',async ()=>{
  const {login,root,navigator,window,badge,seen,responses,timers,calls} = fixture();
  root.dataset.view='teacher';
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  login('t');
  await flush();
  assert.equal(badge.dataset.online,'empty');
  responses.push([{student_id:'s',online:true,last_seen:'2026-12-01T12:00:00Z'}]);
  await timers.get(10000)();
  await flush();
  assert.equal(badge.dataset.online,'online');
  const previous=seen.textContent;
  navigator.onLine=false;
  window.dispatchEvent(new Event('offline'));
  assert.equal(badge.dataset.online,'error');
  assert.equal(seen.textContent,previous);
  root.dataset.view='teacher-materials';
  navigator.onLine=true;
  window.dispatchEvent(new Event('online'));
  timers.get(10000)();
  assert.equal(calls.length,2);
});
