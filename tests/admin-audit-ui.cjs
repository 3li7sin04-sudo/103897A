// Dependency-free test of admin-audit.js with simulated browser DOM and Supabase.
// Run from repository root: node tests/admin-audit-ui.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
class Element {
  constructor(tag = 'div') { this.tagName = tag; this.children = []; this.dataset = {}; this.events = {}; this.attributes = {}; this.hidden = false; this.disabled = false; this.value = ''; this.textContent = ''; }
  append(...els) { this.children.push(...els); }
  replaceChildren(...els) { this.children = els; }
  addEventListener(event, fn) { this.events[event] = fn; }
  setAttribute(key, val) { this.attributes[key] = val; }
  fire(event) { this.events[event]?.(); }
}
const ids = ['auditToggle','auditPanel','auditStatus','auditEntries','auditAction','auditType','auditRefresh','auditMore'];
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
ids.forEach(id=>assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1));
const elements=Object.fromEntries(ids.map(id=>[id,new Element()]));
elements.auditPanel.hidden=true; elements.auditMore.hidden=true;
const entryList=elements.auditEntries;
let role='admin',aal='aal2',readCount=0,authListener,langListener,lag=false,releaseQuery;
const records=Array.from({length:35},(_,i)=>({
 id:35-i,occurred_at:'2026-12-19T10:30:00Z',actor_id:'test',actor_email:'000000@example.test',
 action:i%2===0?'updated':'added',item_type:i%2===0?'device_bundle':'postpaid_package',
 item_name:i===0?'<img src=x onerror=alert(1)>':'Fixture '+i,
 before_value:i%2===0?125:null,after_value:i%2===0?150:{label:'Fixture',new:400,mid:400,existing:500}
}));
const client={ auth:{ getUser:async()=>({data:{user:{id:'test'}},error:null}),mfa:{getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:aal},error:null})},onAuthStateChange(fn){authListener=fn}},
 from(table){let filters=[],lim=100;const q={select(){return q},order(){return q},eq(k,v){filters.push(r=>r[k]===v);return q},lt(k,v){filters.push(r=>r[k]<v);return q},limit(n){lim=n;return q},maybeSingle(){return Promise.resolve({data:{role},error:null})},then(resolve,reject){readCount++;const value={data:records.filter(r=>filters.every(f=>f(r))).slice(0,lim),error:null};const p=lag?new Promise(r=>{releaseQuery=()=>r(value)}):Promise.resolve(value);return p.then(resolve,reject)}};return q;}
};
const document={documentElement:{lang:'en'},getElementById:id=>elements[id],createElement:tag=>new Element(tag),querySelectorAll:()=>[]};
const context={window:{BatelcoSupabase:client},document,MutationObserver:class{constructor(fn){langListener=fn}observe(){}},console,Intl,Date};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'admin-audit.js'),'utf8'),context);
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 elements.auditToggle.fire('click');await flush();
 assert.equal(entryList.children.length,30);
 assert.equal(entryList.children[0].children[0].children[0].children[0].textContent,'<img src=x onerror=alert(1)>');
 assert.equal(entryList.children[0].children[1].children[0].children[1].textContent,'BD 125.000');
 assert.equal(entryList.children[0].children[1].children[1].children[1].textContent,'BD 150.000');
 elements.auditMore.fire('click');await flush();assert.equal(entryList.children.length,35);assert.equal(elements.auditMore.hidden,true);
 elements.auditAction.value='added';elements.auditAction.fire('change');await flush();assert.equal(entryList.children.length,17);
 elements.auditType.value='device_bundle';elements.auditType.fire('change');await flush();assert.equal(entryList.children.length,0);assert.match(elements.auditStatus.textContent,/No matching/);
 elements.auditAction.value='updated';elements.auditAction.fire('change');await flush();assert.equal(entryList.children.length,18);
 document.documentElement.lang='ar';langListener();assert.match(elements.auditToggle.textContent,/إخفاء/);
 document.documentElement.lang='en';langListener();
 // A response sent for an old session cannot appear after logout.
 lag=true;elements.auditRefresh.fire('click');await flush();assert.ok(releaseQuery);
 authListener('SIGNED_OUT',null);releaseQuery();await flush();assert.equal(elements.auditPanel.hidden,true);assert.equal(entryList.children.length,0);
 lag=false;aal='aal1';const before=readCount;
 elements.auditToggle.fire('click');await flush();assert.match(elements.auditStatus.textContent,/Only an MFA-verified/);assert.equal(readCount,before);
 aal='aal2';role='staff';elements.auditRefresh.fire('click');await flush();assert.match(elements.auditStatus.textContent,/Only an MFA-verified/);assert.equal(readCount,before);
 console.log('PASS: admin audit frontend simulation — pagination, filters, before/after, text-safe rendering, Arabic, stale response clearing, staff/AAL1 denial.');
})().catch(e=>{console.error(e);process.exitCode=1});
