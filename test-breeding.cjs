const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zlib = require('node:zlib');

const [D,V] = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'data.gz'))));
const P = Object.values(D);
const normalize = value=>String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const escape = value=>String(value??'').replace(/[<>&"']/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[char]));
const state = {language:'en'};
let saved = 0;
const listeners = {};
const box = [];
const context = vm.createContext({state,D,V,P,norm:normalize,key:s=>normalize(s).replaceAll(' ',''),
 natureNames:'Hardy Lonely Brave Adamant Naughty Bold Docile Relaxed Impish Lax Timid Hasty Serious Jolly Naive Modest Mild Quiet Bashful Rash Calm Gentle Sassy Careful Quirky'.split(' '),
 save:()=>saved++,esc:escape,ic:()=>'',ext:(url,label)=>escape(label),BoxLens:{breeders:()=>box},
 document:{addEventListener:(kind,callback)=>listeners[kind]=callback}});
const code = fs.readFileSync(path.join(__dirname,'breeding.js'),'utf8')
 .replace('return {view,ingest,summary,fromPlan,sendCost};','return {view,ingest,summary,planner,settings,normalizeRow,fromOCR,parseLine};');
const lens = vm.runInContext(code+'\nBreedingLens',context);

function checkRoute(route){
 const fromRoute=[];
 function visit(node){
  if(node.kind!=='egg'){
   if(node.kind==='owned')fromRoute.push(node.row.id);
   return;
  }
  for(let i=0;i<6;i++){
   if(!(node.req.iv&(1<<i)))continue;
   assert.ok(node.parents.every(p=>p.req.iv&(1<<i))||node.held.includes(i));
   node.held.forEach((held,j)=>{
    if(held===i)assert.ok(node.parents[j].req.iv&(1<<i));
   });
  }
  if(node.req.n){
   const holder=node.held.indexOf(-1);
   assert.ok(holder>=0&&node.parents[holder].req.n);
  }
  if(node.req.h)assert.ok(node.parents.some(p=>p.req.h&&p.p.id!==132));
  assert.equal(node.req.m,node.req.m&(node.parents[0].req.m|node.parents[1].req.m));
  assert.equal(node.cost,node.parents[0].cost+node.parents[1].cost+node.ownCost);
  const expected=node.gender==='F'||node.gender==='M';
  if(node.p.id===443&&expected)assert.equal(node.genderCost,5000);
  if(node.p.id===443&&!expected)assert.equal(node.genderCost,0);
  node.parents.forEach(visit);
 }
 visit(route);
 assert.equal(new Set(fromRoute).size,fromRoute.length,'Owned breeder reused as two parents');
 return fromRoute;
}

const defaults = lens.settings();
const garchomp = lens.planner(defaults,[]);
assert.equal(garchomp.egg.n,'Gible');
assert.equal(garchomp.route.req.iv,63);
assert.equal(defaults.ivs[3],'low');
assert.equal(garchomp.route.req.n,true);
checkRoute(garchomp.route);
assert.equal(garchomp.route.eggs,30);

const config = {...defaults,nature:'',ivs:['31','31','','','',''],buy:15000};
const female = lens.normalizeRow({id:'f',species:'Gabite',gender:'F',ivs:[31,0,0,0,0,0]},'local');
const male = lens.normalizeRow({id:'m',species:'Magikarp',gender:'M',ivs:[0,31,0,0,0,0]},'local');
const unrelated = lens.normalizeRow({id:'bad',species:'Rattata',gender:'M',ivs:[0,31,0,0,0,0]},'local');
const affordable = lens.planner(config,[female,male,unrelated]);
assert.equal(affordable.route.cost,20000);
assert.deepEqual(Array.from(checkRoute(affordable.route)).sort(),['f','m']);
assert.ok(!lens.planner(config,[female,unrelated]).relevant.includes(unrelated));

const premium = lens.planner({...defaults,ha:true,moves:['Thrash'],gender:'F'},[female,male]);
assert.ok(premium.route);
assert.equal(premium.route.genderCost,5000);
assert.equal(premium.route.req.h,true);
assert.equal(premium.route.req.m,1);
checkRoute(premium.route);
assert.equal(lens.planner({...defaults,moves:['Dragon Rush']},[]).error,'moves');
assert.equal(lens.planner({...defaults,species:132},[]).error,'species');

const magnemite = lens.planner({...config,species:81},[]);
assert.equal(magnemite.route.gender,'X');
assert.equal(magnemite.route.genderCost,0);
assert.equal(lens.planner({...config,species:81,gender:'F'},[]).error,'gender');
assert.equal(lens.planner({...config,species:143},[]).egg.n,'Snorlax');

assert.equal(lens.ingest('Gible | F | Jolly | 31/31/20/14/31/31 | HA | Thrash','market'),false);
assert.equal(lens.ingest('Unmatched creature','breeding'),false);
assert.equal(lens.ingest('Gible Female\nNature Jolly\nHP IV: 31\nAtk: 31\nDef: 20\nSpA: 14\nSp. Def: 31\nSpeed: 31','breeding'),true);
assert.match(state.v2.breeding.draft,/^Gible \| F \| Jolly \| 31\/31\/20\/14\/31\/31/);
assert.equal(state.v2.breeding.inventory.length,0,'OCR must remain in review');
assert.equal(saved,1);
assert.equal(lens.parseLine('Gible | F | Alegre | 31/31/20/14/?/31 | HO | Thrash').nature,'Jolly');
assert.equal(lens.parseLine('Gible | F | Jolly | 31/31/32/14/31/31'),null);
assert.equal(lens.parseLine('Gible | F | Jolly | 31/31/20/14/31/31 | HA | Thrash, Sand Tomb, Iron Head, Outrage, Dragon Claw'),null);
assert.equal(lens.parseLine('Gible | F | Jolly | 31/31/20/14/31/31 | HA | Thrash | 5000 | 12000'),null);
assert.equal(lens.parseLine('Gible | F | Jolly | 31/31/20/14/31/31 | HA | Thrash, Sand Tomb, Iron Head, Outrage').moves.length,4);
assert.match(lens.view(),/Garchomp/);

state.language='es';
box.push({id:'box-gabite',species:444,gender:'F',ivs:[31,31,31,10,31,31]});
assert.equal(lens.summary().breeders,1);
assert.match(lens.view(),/Árbol de crianza/);
state.v2.breeding={config:{species:445,moves:[{toString:null}]},inventory:[null,{}],steps:'invalid',selected:[],draft:'<script>alert(1)'};
const sanitized=lens.view();
assert.match(sanitized,/&lt;script&gt;alert\(1\)/);
assert.equal(state.v2.breeding.inventory.length,0);
assert.equal(state.v2.breeding.steps.length,0);

const queued=[];
let clock=0;
Object.assign(context,{setTimeout:fn=>queued.push(fn),performance:{now:()=>++clock}});
context.document.getElementById=()=>null;
box.push({id:'bulb',species:1,gender:'F',ivs:[31,31,10,10,10,10],moves:['Petal Dance']});
state.v2.breeding={
 config:{...config,species:1,moves:['Petal Dance','Sludge']},
 selected:['box:bulb']
};
assert.match(lens.view(),/aria-busy="true"/);
while(queued.length)queued.shift()();
assert.doesNotMatch(lens.view(),/aria-busy/);
assert.match(lens.view(),/Árbol de crianza/);

console.log('BreedingLens cost, compatibility, inheritance, OCR review, BoxLens, imports, and incremental search tests passed.');
