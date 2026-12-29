'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8'),memory=new Map();
let prompts=[],alerts=[],permit=true,readKeys=[];
function open(query=''){
 const app={innerHTML:'',className:'',insertAdjacentHTML(){}};
 const c={console,TextEncoder,URL,URLSearchParams,Response,confirm:m=>(prompts.push(m),permit),alert:m=>alerts.push(m),
 FileReader:class {readAsText(file){this.result=file.text;this.onload()}},window:{scrollTo(){}},document:{addEventListener(){},getElementById:id=>id==='app'?app:null,querySelector:()=>null,querySelectorAll:()=>[]},navigator:{},
 location:{search:query,href:'http://localhost/Stamilevo-Becoming/'+query},localStorage:{getItem:k=>(readKeys.push(k),memory.get(k)??null),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}};
 vm.runInNewContext(source,c);return {c,app}
}
let {c,app}=open();
assert.equal(c.view,'Becoming');assert.equal(c.SK,'becoming_v1');assert(app.innerHTML.includes('b-dashboard'));assert(app.innerHTML.includes('Stamilevo:'));assert(app.innerHTML.includes('stamilevo-brand-lockup'));assert(app.innerHTML.includes('stamilevo-becoming-wordmark.svg'));assert(app.innerHTML.includes('width="40" height="40"'));assert(app.innerHTML.includes('becoming-header-tools'));assert(app.innerHTML.includes('Your potential, in motion.'));assert.equal(c.document.title,'Stamilevo: Becoming');assert(!memory.has('daywell_v4'));
const original=c.freshStore(),date='2026-12-20';
original.becoming=c.bDemoPresentationData(c.bNow());
const originalRaw=JSON.stringify(original);memory.set('daywell_v4',originalRaw);
({c,app}=open());assert(!c.HS.becoming);assert.equal(memory.get('daywell_v4'),originalRaw);
assert(!readKeys.includes('daywell_v4'));
assert.equal(typeof c.copyPraxis,'undefined');assert.equal(typeof c.importPraxisFile,'undefined');
assert(c.writeState(original,true));const before=memory.get('becoming_v1');
({c,app}=open());assert(!c.hbad);assert.equal(JSON.stringify(c.HS),before);
for(const k of c.B_KEYS){
 c.bPage=k;c.render();assert(app.innerHTML.includes('b-page'));assert(!app.innerHTML.includes('NaN'));assert(!app.innerHTML.includes('<script'));
}
c.bPage='dashboard';c.view='Settings';c.render();assert(!app.innerHTML.includes('Transfer from Praxis'));assert(app.innerHTML.includes('Edit custom lists'));assert(app.innerHTML.includes('Backup &amp; restore'));
assert.equal(c.lookupWrite('Meal names','add','','Brunch'),'');assert(c.growthChoices('Meal names').includes('Brunch'));
let meal=c.HS.becoming.records.nutrition.find(r=>r.kind==='intake');assert(meal);meal.meal='Brunch';assert(c.hsave());
assert.equal(c.lookupWrite('Meal names','rename','Brunch','Late breakfast'),'');assert.equal(meal.meal,'Late breakfast');
assert.equal(c.lookupWrite('Meal names','remove','Late breakfast',''),'');assert.equal(meal.meal,'Other');assert(c.HS.becoming.records.nutrition.includes(meal));
assert(c.lookupWrite('Meal names','remove','Breakfast','').includes('Built-in'));
assert.throws(()=>c.prepareBackup({app:'Daywell',schemaVersion:4,data:original}));
assert(c.prepareBackup({app:'Becoming',schemaVersion:4,data:c.HS}));
c.settingsAct('privacy-private');assert(c.privacyHidden);assert(!app.innerHTML.includes('Transfer from Praxis'));
c.settingsAct('privacy-reveal-session');assert(!c.privacyHidden);assert(!app.innerHTML.includes('Transfer from Praxis'));assert.equal(memory.get('becoming_launch_view'),'private');
({c,app}=open());assert(c.privacyHidden);assert(app.innerHTML.includes('personal records are concealed'));
const personal=memory.get('becoming_v1');({c,app}=open('?demo=1'));assert(c.demoMode);assert(c.HS.becoming);assert.equal(memory.get('becoming_v1'),personal);
assert.equal(memory.get('daywell_v4'),originalRaw);assert(!readKeys.includes('daywell_v4'));
console.log('PASS full app JS boot, all seven pillar renders, independent storage without cross-app reads, custom list rename/removal/preset protections, own backups, persistent private launch/session reveal, demo isolation.');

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
assert(prompts.at(-1).includes('Stamilevo: Becoming will keep a local copy'));permit=true;
c.restoreBackup({size:JSON.stringify(altered).length,text:JSON.stringify(altered)});
assert.equal(JSON.parse(memory.get('becoming_v1_pre_restore')).raw,backupBefore);
assert.equal(JSON.parse(memory.get('becoming_v1')).becoming.records.nutrition[0].title,'Backup test');
assert.equal(memory.get('daywell_v4'),originalRaw);assert(!readKeys.includes('daywell_v4'));
console.log('PASS: complete 720-record demo fixture; sample edits isolated, native Becoming export/restore/rollback verified.');

const gearSha='ed5c50a175ddba100d4766e21ae1e116ada54730ae4b0ca95c7598e20b0697e2';
const liveGear=()=>app.innerHTML.match(/<button type="button" class="section-home becoming-settings" data-go="Settings" aria-label="Settings" title="Settings">(<svg[\s\S]*?<\/svg>)<\/button>/)?.[1];
c.view='Becoming';c.bPage='dashboard';c.render();
assert.equal(require('node:crypto').createHash('sha256').update(liveGear()||'').digest('hex'),gearSha,'dashboard Settings wheel is exact Living prototype SVG');
assert(!app.innerHTML.includes('data-go="Home" aria-label="Home" title="Home"'),'dashboard has no redundant Home control');
c.bPage='meditation';c.render();
assert.equal(require('node:crypto').createHash('sha256').update(liveGear()||'').digest('hex'),gearSha,'pillar heading uses the same prototype Settings wheel');
assert(app.innerHTML.includes('data-go="Home" aria-label="Home" title="Home"><svg width="24" height="24"'),'Home control remains available from a pillar');
const css=fs.readFileSync(path.join(__dirname,'..','styles.css'),'utf8');
assert(css.includes('.becoming-header-tools .becoming-settings svg{width:28px;height:28px;transform:scale(1.16);overflow:visible;filter:drop-shadow(0 1.2px 1.3px rgba(28,49,78,.35))}'));
assert(css.includes('.becoming-header-tools .section-home{flex:none;width:42px;height:44px}'),'full tap targets kept');
assert(css.includes('.becoming-section-header .section-home{width:38px}'),'narrow header retains compact tap target');
assert(28*1.16<38,'prototype gear remains inside the narrow control');
console.log('PASS: Living prototype Settings SVG exact on dashboard and pillar headers; Home omitted on dashboard but available on pillars; existing phone tap targets preserved');
