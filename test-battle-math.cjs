const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const zlib=require('node:zlib');

const read=file=>fs.readFileSync(path.join(__dirname,file));
const [species,moves]=JSON.parse(zlib.gunzipSync(read('data.gz')));
const context=vm.createContext({species,moves,assert,localStorage:{getItem(){return null;}},document:{getElementById(){return null;}}});
vm.runInContext(['base.js','builds.js','battle-math.js'].map(file=>read(file).toString()).join('\n'),context);
vm.runInContext('const helpText=(en,es)=>state.language===\'es\'?es:en, translate=value=>value; render=()=>{};',context);
vm.runInContext(read('battle-calcs.js').toString(),context);

vm.runInContext(`
D=species;
V=moves;
M=Object.entries(V).map(([id,move])=>Object.assign(move,{id:+id}));
byMove=Object.fromEntries(M.map(move=>[key(move.n),move]));
{
const blank=()=>[0,0,0,0,0,0];
const mon=(id,changes={})=>({id,side:0,level:50,hp:100,ev:blank(),iv:blank().map(()=>31),nature:'Hardy',item:'',ability:'',status:'',boosts:blank(),moves:[],...changes});
const field=(changes={})=>({weather:'',sides:[{},{}],...changes});
const plain=field();
const a=mon(445,{nature:'Jolly',ev:[4,252,0,0,0,252]});
const d=mon(448,{side:1});
const eq=(actual,expected)=>assert.equal(JSON.stringify(actual),JSON.stringify(expected));

eq(BMath.stats(a),[184,182,115,90,105,169]);
eq(BMath.stats(mon(292,{level:100,ev:[252,0,0,0,0,0],boosts:[6,6,-6,0,0,0]})).slice(0,3),[1,864,31]);
eq(BMath.speed({...a,item:'Choice Scarf'},plain),253);
eq(BMath.speed({...a,status:'Paralyzed'},field({sides:[{tailwind:3},{}]})),168);

eq(BMath.stats({...d,iv:undefined}),BMath.stats({...d,iv:blank()}));
eq(BMath.stats({...a,iv:undefined}),BMath.stats(a));
const learned={...d,boosts:[6,0,2,0,0,0],prediction:{values:[165,150,120,0,98.5,'200']}};
eq(BMath.stats(learned),[165,150,240,135,90,110]);
assert.equal(BMath.rawStat(learned,2),120);
assert.equal(BMath.currentHP({...learned,hp:50}),83);
assert.equal(BMath.entry(learned,{sides:[{},{rocks:1}]}).damage,5);
assert.equal(BMath.stats({...learned,statLocks:{2:true}})[2],180);
eq(BMath.stats({...learned,assumed:false}),BMath.stats({...d,boosts:learned.boosts}));
eq(BMath.stats({...learned,side:0}),BMath.stats({...d,boosts:learned.boosts}));
assert.equal(BMath.rawStat({...learned,id:292},0),1);

const hardy=natureNames.indexOf('Hardy'), adamant=natureNames.indexOf('Adamant');
const attackDomain=BMath.statDomain(learned,1);
assert(attackDomain.every((row,index)=>row.costs.length===natureNames.length&&(!index||row.value>attackDomain[index-1].value)));
assert.equal(attackDomain.find(row=>row.value===130).costs[hardy],0);
assert.equal(attackDomain.find(row=>row.value===131).costs[hardy],4);
assert.equal(attackDomain.find(row=>row.value===162).costs[hardy],252);
assert.equal(attackDomain.find(row=>row.value===163).costs[hardy],null);
assert.equal(attackDomain.at(-1).value,178);
assert.equal(attackDomain.at(-1).costs[adamant],252);
const natureDomain=BMath.statDomain({...d,level:100,nature:'Adamant',natureLocked:true},1);
eq([natureDomain[0].value,natureDomain.at(-1).value],[247,350]);
assert(natureDomain.every(row=>row.costs[adamant]!=null&&row.costs.filter(cost=>cost!=null).length===1));
const statLock={...d,statLocks:{1:true},ev:[0,7,0,0,0,0],iv:[0,21,0,0,0,0]};
const lockedDomain=BMath.statDomain(statLock,1);
assert.equal(lockedDomain.length,1);
assert.equal(lockedDomain[0].value,BMath.rawStat(statLock,1));
assert.equal(lockedDomain[0].costs[hardy],7);
assert.equal(lockedDomain[0].costs[adamant],null);
eq(BMath.statDomain(mon(292,{side:1}),0),[{value:1,costs:natureNames.map(()=>0)}]);
eq(BMath.statDomain(d,6),[]);

for(const [move,attack,defense] of [
 ['Earthquake',1,2],['Dragon Claw',1,2],['Surf',3,4],['Psychic',3,4],
 ['Waterfall',1,2],['Psyshock',3,2],['Flamethrower',3,4],['Body Slam',1,2]
])eq([BMath.learnStat(move,true),BMath.learnStat(move,false)],[attack,defense]);
for(const move of ['Seismic Toss','False Swipe','Bullet Seed','Double Hit','Triple Kick','Foul Play','Hidden Power',
 'Weather Ball','Low Kick','Swords Dance','Gyro Ball','Brine','Water Spout','Future Sight','Flail','Acrobatics',9999]){
 assert.equal(BMath.learnStat(move,true),null,move);
 assert.equal(BMath.learnStat(move,false),null,move);
}

const normal=BMath.damage(a,d,89,plain);
eq([normal.min,normal.max,normal.ko],[228,270,1]);
assert(Math.abs(normal.weights.reduce((total,weight)=>total+weight,0)-1)<1e-12);
eq(BMath.damage(a,d,'Earthquake',plain).rolls,normal.rolls);
eq(BMath.damage(a,{...d,prediction:{values:{2:120}}},89,plain).rolls,BMath.damage(a,{...d,ev:[0,0,236,0,0,0]},89,plain).rolls);
assert.equal(BMath.damage(a,mon(130),89,plain).max,0);
assert.equal(BMath.damage(a,mon(479,{ability:'Levitate'}),89,plain).max,0);
assert(BMath.damage({...a,ability:'Mold Breaker'},mon(479,{ability:'Levitate'}),89,plain).min>0);
assert(BMath.damage(a,mon(130,{item:'Iron Ball'}),89,plain).min>0);
assert.equal(BMath.damage(a,d,14,plain).min,null);
assert.equal(BMath.damage(a,d,67,plain).min,null);
assert.equal(BMath.damage(a,d,237,plain).min,null);
assert.equal(BMath.damage({...a,hiddenPowerType:'Ice'},d,237,plain).type,'Ice');

const screens=field({sides:[{},{reflect:3,lightScreen:3}]});
const critical=BMath.damage(a,d,89,plain,true);
eq(BMath.damage({...a,boosts:[0,-3,0,0,0,0]},{...d,boosts:[0,0,6,0,0,0]},89,screens,true).rolls,critical.rolls);
eq(BMath.damage(a,{...d,ability:'Shell Armor'},89,plain,true).rolls,normal.rolls);
assert.equal(BMath.damage(a,d,89,screens).max,normal.max/2);
assert(BMath.damage({...a,status:'Burned'},d,89,plain).max<normal.max);
assert(BMath.damage({...a,status:'Burned',ability:'Guts'},d,89,plain).max>normal.max);
assert(BMath.damage({...a,item:'Choice Band'},d,89,plain).max>normal.max);
assert(BMath.damage({...a,item:'Life Orb'},d,89,plain).max>normal.max);
assert(BMath.damage(a,{...d,item:'Shuca Berry'},89,plain).max<normal.max);
assert.equal(BMath.damage(a,{...d,item:'Focus Sash'},89,plain).ko,0);
assert.equal(BMath.currentHP({...d,hp:99.99}),BMath.stats(d)[0]-1);
assert.equal(BMath.currentHP({...d,hp:99.99,hpValue:BMath.stats(d)[0]}),BMath.stats(d)[0]);
assert.equal(BMath.currentHP(mon(292,{hp:99.99})),1);
assert.equal(BMath.damage(a,{...d,item:'Focus Sash',hp:99.99},89,plain).ko,1);

const blastoise=mon(9), charizard=mon(6,{side:1});
const trumpUser={...blastoise,moves:[{id:376,pp:5}],transformedMoves:[{id:376,pp:1}]};
const trump=BMath.damage(trumpUser,charizard,376,plain);
eq(trump.rolls,BMath.damage({...trumpUser,transformedMoves:undefined,moves:[{id:376,pp:1}]},charizard,376,plain).rolls);
assert(trump.max>BMath.damage({...trumpUser,transformedMoves:undefined},charizard,376,plain).max);
const surf=BMath.damage(blastoise,charizard,57,plain);
assert(BMath.damage(blastoise,charizard,57,field({weather:'Rain'})).max>surf.max);
assert(BMath.damage(blastoise,charizard,57,field({weather:'Sun'})).max<surf.max);
eq(BMath.damage({...blastoise,ability:'Cloud Nine'},charizard,57,field({weather:'Sun'})).rolls,surf.rolls);
assert(BMath.damage(blastoise,mon(248),57,field({weather:'Sand'})).max<BMath.damage(blastoise,mon(248),57,plain).max);

const breloom=mon(286), blissey=mon(242);
const two=BMath.damage(breloom,blissey,331,plain,false,{hits:2});
const multi=BMath.damage(breloom,blissey,331,plain), skill=BMath.damage({...breloom,ability:'Skill Link'},blissey,331,plain);
assert(two.min>0&&multi.max>two.max&&skill.min>multi.min);
assert.equal(BMath.damage({...breloom,item:'Loaded Dice'},blissey,331,plain,false,{hits:2}).min,null);
assert(Math.abs(multi.weights.reduce((sum,weight)=>sum+weight,0)-1)<1e-12);
eq(BMath.damage(blastoise,mon(6),69,plain).rolls,[50]);
eq(BMath.damage(blastoise,mon(94),69,plain).rolls,[0]);
assert(BMath.damage(blastoise,mon(6),149,plain).rolls.includes(25));

const hazards=field({sides:[{rocks:1,spikes:3,toxicSpikes:2},{}]});
eq(BMath.entry(charizard,{sides:[{},{rocks:1,spikes:3,toxicSpikes:2}]}).damage,76);
eq(BMath.entry(blastoise,hazards).status,'toxic');
assert(BMath.entry(mon(94),hazards).absorbToxicSpikes);
eq(BMath.entry({...blastoise,item:'Heavy-Duty Boots'},hazards).damage,0);
eq(BMath.entry({...blastoise,ability:'Magic Guard'},hazards).status,'toxic');

const observation=normal.rolls[3];
const inference=BMath.infer(a,d,89,plain,[observation],'attack');
assert.equal(inference.stat,1);
const actual=inference.candidates.find(row=>row.stat===182);
assert(actual.combinations.some(({ev,iv,nature})=>ev===252&&iv===31&&nature==='Jolly'));
assert.equal(inference.candidates.length,new Set(inference.candidates.map(row=>row.stat)).size);
assert(BMath.infer(a,d,89,plain,[observation,999],0).candidates.length===0);
assert(BMath.infer(a,d,89,plain,[normal.max],{side:0,ivMin:31,ivMax:31}).candidates.every(row=>row.ivMin===31&&row.ivMax===31));
const budget=BMath.infer({...a,ev:[252,0,252,0,0,0]},d,89,plain,[BMath.damage({...a,ev:[252,0,252,0,0,0]},d,89,plain).min],0);
assert(budget.candidates.length&&budget.candidates.every(row=>row.evMax<=6));
const defensive=BMath.infer(a,d,89,plain,[normal.min,normal.max],1);
assert(defensive.candidates.some(row=>row.stat===BMath.stats(d)[2]&&row.combinations.some(({ev,iv})=>ev===0&&iv===31)));
const priorDefense={...d,prediction:{values:{2:120}}};
eq(BMath.infer(a,priorDefense,89,plain,[normal.min,normal.max],1),defensive);
assert.equal(priorDefense.prediction.values[2],120);
const mixed=BMath.infer(breloom,blissey,331,plain,[{damage:two.max,hits:2},{damage:multi.max,hits:5}],0);
assert(mixed.candidates.some(row=>row.stat===BMath.stats(breloom)[1]));

const pair=[0,0], battle={teams:[[{...a,moves:[{id:89}]}],[{...d,moves:[{id:396}]}]],field:plain};
let view=BCalcs.view(battle,pair);
assert(view.includes('Earthquake')&&view.includes('228–270')&&view.includes('KO at current HP'));
assert(view.includes('Aura Sphere')&&view.includes('Infer EVs and IVs'));
const copied={teams:[[{...a,moves:[{id:89,pp:10}],transformedMoves:[{id:85,pp:1}]}],[{...d,moves:[{id:396}]}]],field:plain};
assert.doesNotMatch(BCalcs.view(copied,pair).split('Infer EVs and IVs')[0],/KO by hit/);
BCalcs.action('blCalcCrit','0',battle,pair);
assert(BCalcs.view(battle,pair).includes('aria-pressed="true"'));
assert(BCalcs.view(battle,pair,true).includes('228–270'));
BCalcs.action('blCalcCrit','0',battle,pair);
BCalcs.action('blCalcObservations',String(normal.min),battle,pair);
BCalcs.action('blCalcRun',undefined,battle,pair);
assert(BCalcs.view(battle,pair).includes('possible Def values'));
state.language='es';
assert(BCalcs.view(battle,pair).includes('Inferir EV e IV'));
assert(BCalcs.view({teams:[[],[]],field:plain},pair).includes('Sin Pokémon seleccionado'));
}
`,context);

console.log('Battle math checks passed.');
