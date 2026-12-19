const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const app = read('app.js'), html = read('index.html');
const slice = (a, b) => app.slice(app.indexOf(a), app.indexOf(b, app.indexOf(a)));
const nodes = {}, listeners = {}, watched = [];
class El {
  constructor(tag = 'div', id = '') { this.tagName = tag; this.id = id; this.children = []; this.listeners = {}; this.dataset = {}; this.hidden = false; this.checked = false; this.disabled = false; this.validity = {}; this._value = ''; this._text = ''; this.open = false; }
  set textContent(text) { this._text = String(text); this.children = []; }
  get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
  set value(v) { this._value = String(v); }
  get value() { return this._value; }
  get options() { return this.children; }
  get selectedIndex() { return this.options.findIndex(o => o.value === this.value); }
  replaceChildren(...children) { this.children = children; this._text = ''; if (this.tagName === 'select') this._value = children[0]?.value || ''; }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.append(child); return child; }
  addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
  fire(name) { (this.listeners[name] || []).forEach(fn => fn({ target: this })); }
  click() { if (!this.disabled) this.fire('click'); }
  showModal() { this.open = true; }
  close() { this.open = false; this.fire('close'); }
  focus() {}
  reportValidity() { return false; }
  setCustomValidity() {}
}
for (const match of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"/g)) nodes[match[2]] = new El(match[1], match[2]);
const document = {
  documentElement: new El('html'), createElement: tag => new El(tag), getElementById: id => nodes[id],
  querySelectorAll: () => [],
  addEventListener: (n, f) => (listeners[n] ||= []).push(f), dispatchEvent: e => (listeners[e.type] || []).forEach(f=>f(e))
};
const context = vm.createContext({ document, console, localStorage: { getItem: () => 'en' },
  window:{}, MutationObserver: class { constructor(fn){watched.push(fn)} observe(){} }, syncClientInfoForPrint(){} });
const prefix = slice('const STORAGE_KEYS','// --- Master Bundles Array ---') +
  slice('const I18N =','function applyLanguage') +
  slice('function getConfiguredCap','function historyNumber') +
  slice('function getBundlesForSelectedPackage','const DEVICE_IMAGE_CATALOG');
vm.runInContext("const DEFAULT_BUNDLES = {'Regular phone': 450, 'Other phone': 630, 'One Plan Plus phone': 800, 'One Plan Max phone': 900, 'Staff phone': 200};\n" + prefix, context);
vm.runInContext("PKG_CAPS.push({key:'66',label:'One Plan Plus Package',new:800,mid:800,existing:800})", context);
function set(id, value, label = value) {
  const n = nodes[id];
  if (n.tagName === 'select') { const opt = new El('option'); opt.value = value; opt.textContent = label; n.replaceChildren(opt); }
  n.value = value;
}
function fill(type, data) {
  const p = type === 'standalone' ? 'sa_' : '';
  for (const [k,v] of Object.entries({ customer:'existing', package:p?'16':'11', term:'12', risk:p?'2':'4', insurance:'applecare', device:'450', ...data })) set(p+k, v);
  if (!p) set('segment','mass');
  vm.runInContext(p ? 'calculateStandaloneTotal()' : 'calculateTotal()', context);
}
const run = code => vm.runInContext(code,context);
vm.runInContext(read('quote-comparison.js'), context);
(listeners.DOMContentLoaded || []).forEach(f => f());
let checks = 0;
function check(fn){ fn(); checks++; }
function tableRows() {
  const table = nodes.comparisonResults.children[0];
  assert(table, 'table missing');
  return Object.fromEntries(table.children[1].children.map(r=>[r.children[0].textContent,[r.children[1].textContent,r.children[2].textContent]]));
}
function costColors(label) {
  const row = nodes.comparisonResults.children[0].children[1].children.find(r => r.children[0].textContent === label);
  return row.children.slice(1).map(c => c.className);
}
const get = id => nodes[id];
const close = () => get('comparisonClose').click();

fill('postpaid', {});
set('deviceBundle','Regular phone');
const original = ['device','package','total','monthly','monthlyWithRental'].map(id=>[id,get(id).value,get(id).textContent]);
get('compareQuotesBtn').click();
check(()=>assert(get('quoteComparisonDialog').open));
check(()=>assert.equal(tableRows()['Total Upfront'][0],get('total').textContent));
check(()=>assert.deepEqual(costColors('Total Upfront'), ['comparison-cost-equal','comparison-cost-equal']));
check(()=>assert.equal(tableRows()['Total Monthly'][0],get('monthly').textContent));
check(()=>assert(tableRows()['Monthly including package rental'][1].startsWith(get('monthlyWithRental').textContent)));
check(()=>assert.equal(get('comparisonBundle').value,'Regular phone'));
check(()=>assert(get('comparisonBundle').options.some(o=>o.value==='Other phone')&&!get('comparisonBundle').options.some(o=>o.value==='One Plan Plus phone')));
get('comparisonBundleSearch').value='Other'; get('comparisonBundleSearch').fire('input');
check(()=>assert(get('comparisonBundle').options.some(o=>o.value==='Other phone')&&get('comparisonBundle').options.some(o=>o.value==='Regular phone')));
get('comparisonBundle').value='Other phone';get('comparisonBundle').fire('change');
check(()=>assert.equal(get('comparisonDevice').value,'630'));
check(()=>assert.equal(tableRows()['Device amount'][1],'BD 630.000'));
check(()=>assert.deepEqual(costColors('Total Upfront'), ['comparison-cost-lower','comparison-cost-higher']));
get('comparisonPackage').value='66';get('comparisonPackage').fire('change');
check(()=>assert.equal(get('comparisonDevice').value,''));
check(()=>assert(get('comparisonNotice').textContent.includes('not available')));
check(()=>assert.equal(get('comparisonResults').children.length,0));
check(()=>assert.deepEqual(get('comparisonBundle').options.map(o=>o.value),['','One Plan Plus phone']));
get('comparisonBundle').value='One Plan Plus phone';get('comparisonBundle').fire('change');
check(()=>assert.equal(tableRows()['Device amount'][1],'BD 800.000'));
check(()=>assert.equal(tableRows().Package[1],'One Plan Plus Package'));
get('comparisonDevice').value='-1';get('comparisonDevice').fire('input');
check(()=>assert.equal(get('comparisonResults').children.length,0));
get('comparisonDevice').value='500';get('comparisonDevice').fire('input');
check(()=>assert.equal(get('comparisonBundle').value,''));
check(()=>assert.equal(tableRows()['Device amount'][1],'BD 500.000'));
check(()=>assert.deepEqual(original,['device','package','total','monthly','monthlyWithRental'].map(id=>[id,get(id).value,get(id).textContent])));
close();
check(()=>assert(!get('quoteComparisonDialog').open));
get('compareInsuranceBtn').click();
check(()=>assert.equal(get('comparisonPlan').value,'applecare'));
check(()=>assert.equal(tableRows()['Insurance VAT'][1],'BD 0.00'));
check(()=>assert.equal(tableRows()['Insurance Monthly'][1],'BD 10.120'));
check(()=>assert(tableRows()['Total Monthly'][1].includes('+BD 10.12')));
check(()=>assert.deepEqual(costColors('Total Monthly'), ['comparison-cost-lower','comparison-cost-higher']));
check(()=>assert.deepEqual(costColors('Total Upfront'), ['comparison-cost-equal','comparison-cost-equal']));
check(()=>assert(tableRows()['Total Upfront'][1].includes('Difference: BD 0.00')));
get('comparisonPlan').value='vip';get('comparisonPlan').fire('change');
check(()=>assert.equal(tableRows()['Insurance VAT'][1],'BD 6.30'));
check(()=>assert(tableRows()['Total Upfront'][1].includes('+BD 6.30')));
check(()=>assert(tableRows()['Total Monthly'][1].includes('+BD 5.25')));
check(()=>assert(!get('comparisonAlternativeFields').hidden===false));
close();
fill('standalone',{package:'110',term:'24',risk:'3',device:'1200',insurance:'0'});
get('sa_compareQuotesBtn').click();
check(()=>assert(get('comparisonBundleField').hidden));
check(()=>assert.equal(tableRows()['Device Cap'][0],'No Cap'));
check(()=>assert.equal(tableRows()['Total Upfront'][0],get('sa_total').textContent));
get('comparisonPackage').value='16';get('comparisonPackage').fire('change');
check(()=>assert.equal(tableRows()['Device Cap'][1],'BD 800.00'));
check(()=>assert.equal(tableRows()['More Than Cap'][1],'BD 400.00'));
check(()=>assert.deepEqual(costColors('Total Monthly'), ['comparison-cost-higher','comparison-cost-lower']));
check(()=>assert.equal(get('sa_device').value,'1200'));
close();
get('sa_compareInsuranceBtn').click();
check(()=>assert.equal(get('comparisonPlan').value,'device'));
get('comparisonPlan').value='applecare';get('comparisonPlan').fire('change');
check(()=>assert.equal(tableRows()['Insurance Monthly'][1],'BD 5.060'));
check(()=>assert.equal(tableRows()['Insurance VAT'][1],'BD 0.00'));
check(()=>assert(tableRows()['Total Monthly'][1].includes('+BD 5.06')));
document.dispatchEvent({type:'calculator:settings-refreshed'});
check(()=>assert(!get('quoteComparisonDialog').open));
fill('postpaid',{device:'0'});
check(()=>assert(get('compareQuotesBtn').disabled&&get('compareInsuranceBtn').disabled));
fill('postpaid',{device:'450',package:'child',customer:'new'});
check(()=>assert.equal(get('cap').textContent,'BD 400.00'));
get('compareQuotesBtn').click();
check(()=>assert.equal(tableRows()['Device Cap'][0],'BD 400.00'));
close();
run("currentLang='ar'");
watched.forEach(f=>f());
get('compareInsuranceBtn').click();
check(()=>assert(get('comparisonTitle').textContent.includes('التأمين')));
check(()=>assert.equal(tableRows()['القيمة المضافة للتأمين'][1],'BD 0.00'));
close();
console.log('PASS: '+checks+' comparison checks (DOM simulation; shared calculation engine, bundle filtering, both modes, insurance, validation, Arabic, settings refresh, no original quote mutation).');
