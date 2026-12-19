const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const zlib=require('node:zlib')

const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const data=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname,'data.gz'))))
const source=['base.js','builds.js','battle-math.js','battle-threat.js'].map(read).join('\n')
const {BThreat,state}=new Function('data','localStorage','window',`${source}
 ;[D,V,,pics]=data
 byMove=Object.fromEntries(Object.entries(V).map(([id,m])=>[key(m.n),{...m,id:+id}]))
 return {BThreat,state}
`)(data,{getItem:()=>null},{})

function mon(id,side,moveIds,extra={}){
 return {id,side,hp:100,level:50,item:'',ability:'',status:'',nature:'Hardy',ev:Array(6).fill(0),iv:Array(6).fill(31),
  boosts:Array(6).fill(0),known:{item:true,ability:true},moves:moveIds.map(id=>({id,pp:8,max:8,uses:0})),...extra}
}

function battle(allies,foes,field={}){
 return {teams:[allies,foes],active:[[0],[0]],field:{sides:[{},{}],weather:'',trickRoom:0,...field}}
}

const chomp=mon(445,1,[337,89,14],{preset:true,assumed:true,hp:55})
chomp.moves[0].observed=true
const skarmory=mon(227,0,[413])
const charizard=mon(6,0,[53],{hp:15})
const magikarp=mon(129,1,[150])
const fixture=battle([skarmory,charizard,mon(94,0,[247],{hp:0})],[chomp,magikarp],{sides:[{rocks:1},{}]})
const original=JSON.stringify(fixture)
const model=BThreat.analyze(fixture)
const lead=model.ranked[0]
assert.equal(lead.foe.species.n,'Garchomp')
assert(lead.score>model.ranked[1].score)
assert.equal(model.allies.length,2)
assert.equal(lead.pairs[0].covered,'answer')
assert.equal(lead.pairs[0].hit.slot.id,337)
assert.equal(model.allies[0].entry.damage,0)
assert.equal(model.allies[1].hp,0)
assert(model.allies[1].entry.damage>20)

let html=BThreat.view(fixture)
assert.match(html,/Teammates to preserve/)
assert.match(html,/Skarmory/)
assert.match(html,/1 observed · Possible preset · Estimated stats/)
assert.match(html,/Observed · Dragon Claw/)
assert.match(html,/Swords Dance/)
assert.match(html,/Entry KO risk/)
assert.match(html,/data-act="blPair:1:0"/)
assert.doesNotMatch(html,/Gengar|NaN|undefined/)
assert.equal(JSON.stringify(fixture),original)

const outrun=battle([mon(461,0,[8])],[mon(445,1,[337])])
const order=b=>BThreat.analyze(b).ranked[0].pairs[0].order
assert.equal(order(outrun),1)
outrun.field.trickRoom=3
assert.equal(order(outrun),-1)
outrun.teams[0][0].moves=[{id:420,pp:3}]
assert.equal(order(outrun),1)
outrun.field.trickRoom=0
outrun.teams[0][0].moves=[{id:8,pp:3}]
outrun.teams[1][0].item='Choice Scarf'
assert.equal(order(outrun),-1)

const pp=battle([mon(227,0,[413])],[mon(445,1,[337])])
const score=b=>BThreat.analyze(b).ranked[0].score
const baseline=score(pp)
pp.teams[1][0].boosts[1]=3
assert(score(pp)>baseline)
pp.teams[1][0].moves[0].pp=0
assert(score(pp)<baseline)
assert.match(BThreat.view(pp),/Move out of PP/)
assert.equal(BThreat.analyze(pp).ranked[0].pairs[0].hit,undefined)

const watch=battle([mon(6,0,[53]),mon(461,0,[8,420])],[mon(129,1,[150]),mon(445,1,[444],{hp:44})])
const threat=BThreat.plan(BThreat.analyze(watch))
assert.equal(threat.top.foe.mon.id,445)
assert.equal(threat.top.koRisks,2)
assert.equal(threat.exposed.ally.mon.id,6)
assert.equal(threat.response.p.ally.mon.id,461)
assert.equal(threat.response.canSwitch,false)
assert.match(BThreat.summary(watch),/Needs a free switch/)
assert.match(BThreat.summary(watch),/Stone Edge/)
assert.match(BThreat.summary(watch),/blInspect:1:1:/)
assert.match(BThreat.summary(battle([mon(6,0,[53])],[mon(129,1,[])])),/Watch by type/)
assert.equal(BThreat.summary(battle([],[mon(445,1,[89])])), '')
const slow=battle([mon(6,0,[53],{hp:5})],[mon(445,1,[444])])
assert.match(BThreat.summary(slow),/No clear attack response/)
const updated=battle([mon(143,0,[34])],[mon(445,1,[337],{assumed:true})])
const share=BThreat.plan(BThreat.analyze(updated)).top.damageShare
updated.teams[1][0].prediction={values:[null,198,null,null,null,null],count:1}
assert(BThreat.plan(BThreat.analyze(updated)).top.damageShare>share)
assert.match(BThreat.view(updated),/Stats from damage/)
state.language='es'
assert.match(BThreat.summary(watch),/Necesita entrada libre/)
html=BThreat.view({...fixture,doubles:true})
assert.match(html,/Tabla de cruces/)
assert.match(html,/Set posible/)
assert.match(html,/Riesgo al entrar/)
assert.match(html,/redirección/)
assert.match(BThreat.view(battle([],[])),/Añade al menos un Pokémon/)
assert.equal(JSON.stringify(fixture),original)

console.log('ThreatLens ranking, responses, hazards, turn order, PP, and localization passed')
