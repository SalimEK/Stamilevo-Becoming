'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8'),memory=new Map();
let prompts=[],alerts=[],permit=true;
function open(query=''){
 const app={innerHTML:'',className:'',insertAdjacentHTML(){}};
 const c={console,TextEncoder,URL,URLSearchParams,Response,confirm:m=>(prompts.push(m),permit),alert:m=>alerts.push(m),
 FileReader:class {readAsText(file){this.result=file.text;this.onload()}},window:{scrollTo(){}},document:{addEventListener(){},getElementById:id=>id==='app'?app:null,querySelector:()=>null,querySelectorAll:()=>[]},navigator:{},
 location:{search:query,href:'http://localhost/Becoming/'+query},localStorage:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}};
 vm.runInNewContext(source,c);return {c,app}
}
let {c,app}=open();
assert.equal(c.view,'Becoming');assert.equal(c.SK,'becoming_v1');assert(app.innerHTML.includes('b-dashboard'));assert(!memory.has('daywell_v4'));
const original=c.freshStore(),date='2026-12-20';
original.becoming=c.bDemoPresentationData(c.bNow());
original.habits=[{...c.newDraft(),id:'connected',name:'Meditation',type:'daily'},{...c.newDraft(),id:'unrelated',name:'Unrelated',type:'daily'}];
original.becoming.habitLinks.meditation='connected';
original.lists['To-do']=[{id:'other',name:'Private task'},{id:'growthtask',name:'Growth task'}];
original.lists.Notes=[{id:'private-note',name:'Private note',body:'not transferred'}];
original.lists.Events=[{id:'private-event',name:'Private event',date,time:'09:00'}];
original.becoming.journeys.push({id:'migration-journey',title:'Migration fixture',why:'Testing',start:date,end:'2027-12-20',archived:false,objectives:[{id:'objective',title:'Growth task',source:'task',link:'growthtask',metric:'count',target:1,period:'total',done:false}]});
original.log={connected:{[date]:['x']},unrelated:{[date]:['x']}};
c.validState(original,true);
const originalRaw=JSON.stringify(original);memory.set('daywell_v4',originalRaw);
({c,app}=open());assert(!c.HS.becoming);assert.equal(memory.get('daywell_v4'),originalRaw);
let projection=c.projectBecoming(original);
assert.equal(JSON.stringify(original),originalRaw);
assert.equal(projection.habits.length,1);assert.equal(projection.habits[0].id,'connected');
assert.equal(projection.lists['To-do'].length,1);assert.equal(projection.lists['To-do'][0].id,'growthtask');assert.equal(projection.lists.Notes.length,0);assert.equal(projection.lists.Events.length,0);
assert.equal(Object.keys(projection.log).length,1);
permit=false;c.copyPraxis();assert(!memory.has('becoming_v1'));assert.equal(memory.get('daywell_v4'),originalRaw);
permit=true;c.copyPraxis();assert(memory.has('becoming_v1'));assert.equal(memory.get('daywell_v4'),originalRaw);
assert.equal(JSON.stringify(c.HS.becoming),JSON.stringify(projection.becoming));
const before=memory.get('becoming_v1');
let promptBefore=prompts.length;c.importPraxisFile({size:40,text:'{}'});assert.equal(prompts.length,promptBefore);assert.equal(memory.get('becoming_v1'),before);
c.importPraxisFile({size:originalRaw.length,text:JSON.stringify({app:'Daywell',schemaVersion:4,data:original})});assert.equal(memory.get('daywell_v4'),originalRaw);assert.equal(memory.get('becoming_v1'),before);
c.copyPraxis();assert.equal(JSON.parse(memory.get('becoming_v1_pre_restore')).raw,before);
({c,app}=open());assert(!c.hbad);assert.equal(JSON.stringify(c.HS),before);
for(const k of c.B_KEYS){
 c.bPage=k;c.render();assert(app.innerHTML.includes('b-page'));assert(!app.innerHTML.includes('NaN'));assert(!app.innerHTML.includes('<script'));
}
c.bPage='dashboard';c.view='Settings';c.render();assert(app.innerHTML.includes('Transfer from Praxis'));assert(app.innerHTML.includes('Edit custom lists'));assert(app.innerHTML.includes('Backup &amp; restore'));
assert.equal(c.lookupWrite('Meal names','add','','Brunch'),'');assert(c.growthChoices('Meal names').includes('Brunch'));
let meal=c.HS.becoming.records.nutrition.find(r=>r.kind==='intake');assert(meal);meal.meal='Brunch';assert(c.hsave());
assert.equal(c.lookupWrite('Meal names','rename','Brunch','Late breakfast'),'');assert.equal(meal.meal,'Late breakfast');
assert.equal(c.lookupWrite('Meal names','remove','Late breakfast',''),'');assert.equal(meal.meal,'Other');assert(c.HS.becoming.records.nutrition.includes(meal));
assert(c.lookupWrite('Meal names','remove','Breakfast','').includes('Built-in'));
assert.throws(()=>c.prepareBackup({app:'Daywell',schemaVersion:4,data:original}));
assert(c.prepareBackup({app:'Becoming',schemaVersion:4,data:c.HS}));
c.settingsAct('privacy-private');assert(c.privacyHidden);assert(!app.innerHTML.includes('Transfer from Praxis'));
c.settingsAct('privacy-reveal-session');assert(!c.privacyHidden);assert(app.innerHTML.includes('Transfer from Praxis'));assert.equal(memory.get('becoming_launch_view'),'private');
({c,app}=open());assert(c.privacyHidden);assert(app.innerHTML.includes('personal records are concealed'));
const personal=memory.get('becoming_v1');({c,app}=open('?demo=1'));assert(c.demoMode);assert(c.HS.becoming);assert.equal(memory.get('becoming_v1'),personal);
assert.equal(memory.get('daywell_v4'),originalRaw);
console.log('PASS full app JS boot, all seven pillar renders, explicit narrow transfer/cancellation/rollback, custom list rename/removal/preset protections, own backups, persistent private launch/session reveal, demo isolation.');

const counts=Object.fromEntries(Object.entries(c.HS.becoming.records).map(([k,v])=>[k,v.length]));
assert.equal(Object.values(counts).reduce((n,x)=>n+x,0),720);
assert.equal(Object.values(counts).filter(n=>n>0).length,7);
assert.equal(c.HS.becoming.journeys.length,5);
const samplePersonal=memory.get('becoming_v1');
const sampleMeal=c.HS.becoming.records.nutrition.find(r=>r.kind==='intake');
sampleMeal.title='Changed demo-only title';assert(c.hsave());assert.equal(memory.get('becoming_v1'),samplePersonal);
({c,app}=open());c.settingsAct('privacy-standard');let exported;c.downloadFile=(data,name)=>{exported={data:JSON.parse(JSON.stringify(data)),name}};
c.exportBackup();assert(exported.name.startsWith('becoming-backup-'));assert.equal(exported.data.app,'Becoming');assert.equal(exported.data.schemaVersion,4);
const backupBefore=memory.get('becoming_v1');const altered=JSON.parse(JSON.stringify(exported.data));altered.data.becoming.records.nutrition[0].title='Backup test';
permit=false;c.restoreBackup({size:JSON.stringify(altered).length,text:JSON.stringify(altered)});assert.equal(memory.get('becoming_v1'),backupBefore);
assert(prompts.at(-1).includes('Becoming will keep a local copy'));permit=true;
c.restoreBackup({size:JSON.stringify(altered).length,text:JSON.stringify(altered)});
assert.equal(JSON.parse(memory.get('becoming_v1_pre_restore')).raw,backupBefore);
assert.equal(JSON.parse(memory.get('becoming_v1')).becoming.records.nutrition[0].title,'Backup test');
assert.equal(memory.get('daywell_v4'),originalRaw);
console.log('PASS: complete 720-record demo fixture; sample edits isolated, native Becoming export/restore/rollback verified.');
