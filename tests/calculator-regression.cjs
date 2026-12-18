const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8');
const segment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const ids=[...src.matchAll(/([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*document\.getElementById\('([^']+)'\)/g)];
const els={}, idEls={};
function element(id){return{id,value:'',checked:false,textContent:'',disabled:false,style:{},validity:{badInput:false},listeners:{},setCustomValidity(v){this.invalidMessage=v},checkValidity(){return !this.invalidMessage},reportValidity(){return this.checkValidity()},addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);},click(){if(!this.disabled)for(const f of this.listeners.click||[])f({currentTarget:this,target:this});},trim(){return this.value.trim();}}}
for(const [,key,id] of ids){els[key]=element(id);idEls[id]=els[key];}
for(const n of ['printClientDetailsBox','deviceImagePreview'])idEls[n]=element(n);
let prints=0;const context=vm.createContext({elements:els,currentLang:'en',console,document:{querySelectorAll:()=>[],getElementById:id=>idEls[id]},window:{print:()=>prints++},syncClientInfoForPrint:()=>{},updateDevicePreview:()=>{},updateBundleFilter:()=>{},applyLanguage:()=>{},updateAdminRemovePackageDropdown:()=>{},initTomSelect:()=>{},populateRemoveBundleDropdown:()=>{},saveToLocalStorage:()=>{}});
const extra='\nlet PKG_CAPS=[...DEFAULT_PKG_CAPS.filter(x=>x.key!=="child"),{key:"One Plan Child Package",label:"One Plan Child Package",new:999,mid:998,existing:997},{key:"Test BD40",new:100,mid:200,existing:300},{key:"Special 0",new:100,mid:0,existing:null},{key:"33",new:725,mid:750,existing:800}]; let SA_PKG_CAPS=DEFAULT_SA_PKG_CAPS; let BUNDLES_DATA={};\n';
vm.runInContext(segment('const DEFAULT_PKG_CAPS','// --- Master Bundles Array ---')+extra+segment('function isChildPackage','function saveToLocalStorage')+segment('const INSURANCE_VAT_PLANS','const elements =')+segment('function getConfiguredCap','function historyNumber')+segment('function printQuotation','// Use delegated handlers'),context);
vm.runInContext('setupEventListeners()',context);
const fields=['cap','gap','riskDP','total','monthly','monthlyWithRental'];const results=[];
function fill(type,{device,pkg,tenure='existing',risk='0',term='24',insurance='0',apple=false,fee=false,segment='mass'}){
 const p=type==='standalone'?'sa_':'';
 for(const [k,v] of Object.entries({deviceInput:device,package:pkg,customer:tenure,risk,term,insurance}))els[p+k].value=String(v);
 if(!p)els.segment.value=segment;
 els[p+'regFeeCheck'].checked=fee;els.appleCharges.checked=apple;
 vm.runInContext(p?'calculateStandaloneTotal()':'calculateTotal()',context);
}
function values(type,list=fields){const p=type==='standalone'?'sa_':'';return list.map(k=>els[p+k].textContent)}
function test(id,type,opts,expected){fill(type,opts);let actual=values(type).map(s=>s.replace('BD ',''));assert.deepStrictEqual(actual,expected,id);results.push({id,status:'PASS',actual,expected});}
test('T01','postpaid',{device:450,pkg:'11',tenure:'new',risk:4,term:12},['200.00','250.00','66.67','361.67','16.67','27.67']);
test('T02','postpaid',{device:635,pkg:'12.5',risk:2,apple:true},['550.00','85.00','45.83','194.33','24.02','36.52']);
test('T03','postpaid',{device:200,pkg:'11',tenure:'new'},['200.00','0.00','0.00','20.00','8.33','19.33']);
test('T04','postpaid',{device:180,pkg:'11',tenure:'new',risk:8,term:18,insurance:'device'},['200.00','0.00','80.00','103.85','13.25','24.25']);
test('T05','postpaid',{device:550,pkg:'22',risk:2,segment:'youth'},['600.00','0.00','45.83','100.83','22.92','44.92']);
test('T06','postpaid',{device:600,pkg:'12.5',term:12,insurance:'applecare',fee:true},['550.00','50.00','0.00','110.00','61.45','73.95']);
test('T07','standalone',{device:900,pkg:'16',tenure:'new',risk:3},['800.00','100.00','100.00','290.00','33.33','49.33']);
test('T08','standalone',{device:1200,pkg:'110',risk:1},['No Cap','0.00','50.00','170.00','50.00','160.00']);
test('T09','standalone',{device:480,pkg:'16',risk:2,insurance:'applecare'},['800.00','0.00','40.00','88.00','25.06','41.06']);
test('T10','postpaid',{device:550,pkg:'One Plan Child Package'},['500.00','50.00','0.00','105.00','20.83','20.83']);
test('T11','postpaid',{device:150,pkg:'Test BD40',tenure:'new',term:12},['100.00','50.00','0.00','65.00','8.33','48.33']);
for(const type of ['postpaid','standalone']){
 const p=type==='standalone'?'sa_':'';
 fill(type,{device:-100,pkg:p?'16':'11',risk:2,term:12});
 assert.equal(els[p+'total'].textContent,'Invalid device amount');assert(els[p+'printQuoteBtn'].disabled);assert(els[p+'saveHistoryBtn'].disabled);assert(!els[p+'deviceInput'].checkValidity());
 els[p+'deviceInput'].value='200';vm.runInContext(p?'calculateStandaloneTotal()':'calculateTotal()',context);assert(!els[p+'printQuoteBtn'].disabled);
 results.push({id:'T12 '+type,status:'PASS',actual:'Invalid device amount; Print and Save disabled, recover on valid input'});
}
test('Child 0–6','postpaid',{device:550,pkg:'One Plan Child Package',tenure:'new'},['400.00','150.00','0.00','205.00','16.67','16.67']);
test('Child 6–12','postpaid',{device:550,pkg:'One Plan Child Package',tenure:'mid'},['400.00','150.00','0.00','205.00','16.67','16.67']);
test('Custom 0 cap','postpaid',{device:150,pkg:'Special 0',tenure:'mid'},['0.00','150.00','0.00','165.00','0.00','0.00']);
test('Custom unlimited cap','postpaid',{device:150,pkg:'Special 0'},['No Cap','0.00','0.00','15.00','6.25','6.25']);
test('Configured numeric cap','postpaid',{device:800,pkg:'33',tenure:'new'},['725.00','75.00','0.00','155.00','30.21','63.21']);
const insurance=[['0',0,0],['device',3.25,.325],['international',4.25,.425],['vip',5.25,.525],['applecare',null,0]];
for(const term of [12,18,24]) for(const [plan,rate,vatRate] of insurance){
 const r=rate??(121.44/term),vat=vatRate*term;
 for(const type of ['postpaid','standalone']){
  fill(type,{device:120,pkg:type==='postpaid'?'11':'16',term,insurance:plan});
  let actual=values(type,['insuranceAmount','insuranceVat','total','monthly']);const exp=[r.toFixed(3),vat.toFixed(2),(12+vat).toFixed(2),(120/term+r).toFixed(2)].map(x=>'BD '+x);
  assert.deepStrictEqual(actual,exp,term+' '+type+' '+plan);results.push({id:'Insurance '+type+' '+term+' '+plan,status:'PASS',actual,expected:exp});
 }
}
fill('postpaid',{device:600,pkg:'11',tenure:'new',segment:'youth',risk:8,term:12,insurance:'applecare',fee:true,apple:true});els.clientName.value='Test Customer';els.clientMobile.value='1234';els.clientCpr.value='test';
els.resetBtn.click();assert.deepStrictEqual(values('postpaid'),Array(6).fill('BD 0.00'));
for(const [k,v] of [['customer','existing'],['segment','mass'],['package',''],['term','24'],['risk','0'],['insurance','0'],['deviceInput',''],['clientName',''],['clientMobile',''],['clientCpr','']])assert.equal(els[k].value,v);
assert(!els.appleCharges.checked&&!els.regFeeCheck.checked);results.push({id:'Postpaid reset click',status:'PASS'});
fill('standalone',{device:750,pkg:'16',tenure:'new',risk:3,term:12,insurance:'vip',fee:true});els.sa_resetBtn.click();assert.deepStrictEqual(values('standalone'),Array(6).fill('BD 0.00'));
for(const [k,v] of [['sa_customer','existing'],['sa_package',''],['sa_term','24'],['sa_risk','0'],['sa_insurance','0'],['sa_deviceInput','']])assert.equal(els[k].value,v);
assert(!els.sa_regFeeCheck.checked);results.push({id:'Standalone reset click',status:'PASS'});
fill('standalone',{device:120,pkg:'16',insurance:'applecare'});els.sa_printQuoteBtn.click();assert.equal(prints,1);results.push({id:'Standalone print click',status:'PASS'});
fill('postpaid',{device:120,pkg:'11'});els.printQuoteBtn.click();assert.equal(prints,2);results.push({id:'Postpaid print click',status:'PASS'});
console.log(JSON.stringify({status:'PASS',checks:results.length,results},null,2));
