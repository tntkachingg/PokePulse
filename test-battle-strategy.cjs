const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const zlib=require('node:zlib')

const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const data=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'data.gz'))))
const source=['base.js','builds.js','grades.js','battle-pp.js','battle-math.js','battle-predict.js','battle-threat.js','battle-core.js','battle-strategy.js','battle-history.js'].map(read).join('\n')
const profileId='0000000000000001'
const storage=new Map([['pokepulse-characters-v2',JSON.stringify({ids:['',profileId],active:profileId})]])
let selectedLanguage='en'
const helpText=(en,es)=>selectedLanguage==='es'?es:en
const localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)}
const {BStrategy,BCore,BPP,BHistory}=new Function('data','localStorage','window','helpText',`${source}
 ;[D,V]=data
 pics=new Proxy({},{get:()=>''})
 render=()=>{}
 P=Object.values(D).filter(Boolean)
 M=Object.entries(V).map(([id,move])=>Object.assign(move,{id:+id}))
 byMove=Object.fromEntries(M.map(move=>[key(move.n),move]))
 return {BStrategy,BCore,BPP,BHistory}
`)(data,localStorage,{},helpText)

const battle=BCore.create()
const add=(side,id,moves,values={})=>{
 const mon=BCore.mon(id,side)
 Object.assign(mon,{moves:moves.map(move=>BPP.slot(move)),hpKnown:true},values)
 BCore.add(battle,mon)
 return mon
}
const lead=add(0,445,[337,89],{assumed:false})
const skarmory=add(0,227,[413,355],{assumed:false})
const charizard=add(0,6,[53],{hp:20})
const foe=add(1,130,[127],{hp:65})
foe.moves[0].observed=true
const opposingReserve=add(1,212,[418],{hp:45})
opposingReserve.moves[0].observed=true
battle.field.sides[0].rocks=1

let projected=BStrategy.project(battle)
const top=projected.foes.find(row=>row.mon.id===foe.id)
assert(projected.profiles.get(top.index).candidates.length)
assert.equal(projected.profiles.get(top.index).confirmed.length,1)
assert(top.attacks.some(slot=>slot.evidence==='observed'&&slot.id===127))
assert(top.moves.some(slot=>slot.evidence==='build'))
assert.equal(foe.moves.length,1)
const complete={...foe,moves:[127,349,89,242].map(id=>({...BPP.slot(id),observed:true}))}
assert.deepEqual(BStrategy.scouting(complete).candidates,[])
const fake={...foe,transformedMoves:[{...BPP.slot(89),observed:true}]}
assert.deepEqual(BStrategy.scouting(fake).candidates,[])

const original=JSON.stringify(battle)
const switches=BStrategy.switchList(projected.allies,[top],battle.field,false)
assert.equal(switches[0].ally.mon,skarmory)
assert.equal(switches.at(-1).ally.mon,charizard)
assert.equal(switches.at(-1).grade,0)
assert(BStrategy.winPaths(projected.allies,projected.foes,battle.field).every(path=>path.ally.hp>0))
const testSweep=BStrategy.sweeper(projected.allies[0],projected.foes,battle.field,{attack:2,special:0,speed:1})
assert(testSweep.after.speed>testSweep.before.speed)
assert.equal(testSweep.after.projected.boosts[1],2)
assert.equal(testSweep.rows.length,2)
assert.equal(JSON.stringify(battle),original)
const roles=BStrategy.bossPlan(projected.allies,top,battle.field).roles
assert(roles.some(role=>role.members.some(member=>member.ally.mon===skarmory&&member.moves.some(move=>move.id===355))))

let html=BStrategy.view(battle)
assert.match(html,/Win conditions/)
assert.match(html,/Switch assistant/)
assert.match(html,/Entry KO risk/)
assert.doesNotMatch(html,/NaN|undefined|Infinity/)
assert(!BStrategy.action('blStratStage','constructor:5'))
assert(!BStrategy.action('blStratStage','attack:9'))
for(const language of ['en','es']){
 selectedLanguage=language
 for(const pane of ['plan','evidence','sweep','boss']){
  assert(BStrategy.action('blStratPane',pane))
  html=BStrategy.view(battle)
  assert.doesNotMatch(html,/NaN|undefined|Infinity/)
 }
}
assert.match(html,/Preparación de jefes JcE/)
assert(BStrategy.action('blStratProfile','raid'))
assert.match(BStrategy.view(battle),/Notas oficiales de incursiones/)
BStrategy.reset()

const apply=(kind,side,fields={})=>assert(BCore.apply(battle,{kind,side,...fields}),`${kind} should apply`)
apply('turn',null,{value:2})
apply('move',1,{move:127})
apply('move',0,{move:337})
assert.equal(BStrategy.orderEvidence(battle)[0].first.id,130)
assert(BStrategy.orderEvidence(battle)[0].comparable)
apply('turn',null,{value:3})
apply('move',1,{move:127})
apply('boost',1,{stat:5,value:1})
apply('move',0,{move:337})
assert.equal(BStrategy.orderEvidence(battle)[0].comparable,false)
apply('turn',null,{value:4})
apply('move',1,{move:127})
apply('item',1,{name:'consumed',value:'Sitrus Berry'})
assert.equal(foe.item,'')
assert.equal(foe.itemEvidence.item,'Sitrus Berry')
assert.equal(foe.itemEvidence.kind,'consumed')
apply('hp',0,{value:36})
apply('faint',0)

selectedLanguage='en'
assert(BStrategy.action('blStratPane','evidence'))
html=BStrategy.view(battle)
assert.match(html,/Observed move order/)
assert.match(html,/Sitrus Berry · Consumed · Turn 4/)
assert.match(html,/Other effects can invalidate a Speed comparison/)

assert(BHistory.store(battle,'loss'))
const [entry]=JSON.parse(storage.get(`pokepulse-battle-history-v1-${profileId}`))
assert(!storage.has('pokepulse-battle-history-v1'))
assert.doesNotMatch(JSON.stringify(entry),/Sitrus Berry|prediction|modeledSpeed/)
assert.deepEqual(entry.events.find(row=>row[3]==='boost')?.[5],[5,1])
assert.equal(BHistory.replay(entry,2).teams[0][0].hp,null)
assert.equal(BHistory.replay(entry,4).teams[0][0].hp,0)
const coaching=BHistory.coaching(entry)
assert.equal(coaching.firstLoss[2],lead.id)
assert.equal(coaching.priorMove[4],127)
assert.equal(coaching.firstBoost[0],3)
assert.equal(coaching.scout[0],foe.id)
assert(BHistory.action('blHistView',String(entry.started)))
assert.match(BHistory.view(),/Battle replay/)
assert(BHistory.action('blHistReplay','4'))
assert.match(BHistory.view(),/value="4" selected/)
assert.match(BHistory.view(),/First recorded ally faint/)
assert.match(BHistory.view(),/Waterfall was recorded earlier that turn/)
assert.match(BHistory.view(),/HP change · 36% HP/)
console.log('Battle strategy passed evidence provenance, hazards, switch ranking, sweep scenarios, boss roles, observed order, replay, coaching, localization and profile privacy')
