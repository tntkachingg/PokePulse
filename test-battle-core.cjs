const assert=require('node:assert/strict')
const {loadBattle}=require('./test-battle-read.cjs')
const {BRead,BCore,BPP,BMath,BPredict}=loadBattle()

const pp=(mon,id)=>BPP.moves(mon).find(move=>move.id===id)
function feed(battle,...lines){
 const events=lines.flatMap(line=>BRead.parse(line))
 assert(events.length,lines.join('\n'))
 for(const e of events)assert.equal(BCore.apply(battle,e),true,JSON.stringify(e))
}

const battle=BCore.create()
const first=[
 '[Battle] Battle started!',
 '[Battle] Go, Pikachu! (Lv. 50)',
 '[Battle] The opponent sent out Garchomp!',
 '[Battle] The foe’s Garchomp is at 100% HP',
 '[Battle] Pikachu used Thunderbolt!',
 '[Battle] The foe’s Garchomp used Earthquake!'
].join('\n')
const second=[
 '[Battle] Pikachu used Thunderbolt!',
 '[Battle] The foe’s Garchomp used Earthquake!',
 '[Combate] Turno: 2',
 '¡Garchomp rival perdió un turno!' // ignored
].join('\n')
feed(battle,...BRead.fresh('',first))
feed(battle,...BRead.fresh(first,second))
const [pikachu]=battle.teams[0], [garchomp]=battle.teams[1]
assert.equal(battle.turn,2)
assert.equal(pikachu.level,50)
assert.equal(pp(pikachu,85).uses,1)
assert.equal(pp(garchomp,89).uses,1)
assert.equal(pp(garchomp,89).pp,15)
feed(battle,'Los PP de Terremoto de Garchomp rival se redujeron en 4')
assert.equal(pp(garchomp,89).pp,11)
feed(battle,'¡Garchomp rival se comió su Baya Zanama!',
 'Garchomp rival recuperó PP de Terremoto con su Baya Zanama')
assert.equal(pp(garchomp,89).pp,10)
assert.equal(pp(garchomp,89).minPP,10)
assert.equal(garchomp.item,'')
assert.equal(garchomp.known.item,true)
const restoration=BRead.parse('Garchomp rival recuperó PP de Terremoto con su Baya Zanama')[0]
assert.equal(BCore.apply(battle,restoration),false)
assert.equal(pp(garchomp,89).pp,10)
feed(battle,'Garchomp rival perdió 12,5% de su salud','¡Garchomp rival se quemó!',
 'The foe’s Garchomp’s Attack rose sharply!', 'Pointed stones float in the air around the opposing team!',
 '¡Empezó a llover!', '¡Garchomp rival ha usado Terremoto!')
assert.equal(garchomp.hp,87.5)
assert.equal(garchomp.hpKnown,true)
assert.equal(garchomp.status,'burn')
assert.equal(garchomp.boosts[1],2)
assert.equal(battle.field.sides[1].rocks,1)
assert.equal(battle.field.weather,'Rain')
assert.equal(pp(garchomp,89).uses,2)
assert.equal(pp(garchomp,89).pp,9)
feed(battle,'¡El rival retiró a Garchomp!', '¡El rival envió a Raichu Nv. 55!')
assert.equal(BCore.active(battle,1)[0].id,26)
assert.equal(garchomp.boosts[1],0)
assert.equal(garchomp.status,'burn')
feed(battle,'Raichu rival se debilitó!', '¡Has ganado el combate!')
assert.equal(battle.outcome,'win')
assert.equal(battle.ended,true)
assert.equal(BCore.active(battle,1).length,0)
assert(battle.log.every(entry=>!/\[Battle\]|\[Combate\]|perdió un turno/.test(entry.text)))

const double=BCore.create('PvP',true)
feed(double,'Battle started!', 'Go Garchomp!', 'Go Pikachu!', 'The opponent sent out Deoxys!',
 'The opponent sent out Gyarados!', 'The foe’s Deoxys is exerting its Pressure!',
 'The foe’s Gyarados’s Intimidate activated!', 'Garchomp used Dragon Claw!')
const user=BCore.active(double,0)[0], dragonClaw=pp(user,337)
assert.deepEqual([dragonClaw.minPP,dragonClaw.pp],[13,23])
feed(double,'Garchomp used Earthquake!')
assert.deepEqual([pp(user,89).minPP,pp(user,89).pp],[8,14])
feed(double,'The opponent withdrew Deoxys!', 'The opponent sent out Gengar!')
assert.deepEqual(BCore.active(double,1).map(m=>m.id),[94,130])
assert.equal(BCore.apply(double,{kind:'move',side:0,id:445,move:99999}),false)
assert.equal(BCore.apply(double,{kind:'move',side:0,id:445,move:165}),true)
assert.equal(pp(user,165),undefined)

const fainted = BCore.create()
feed(fainted,'Go Pikachu!', 'Pikachu used Thunderbolt!', 'Pikachu fainted!')
const faintedRecord=BCore.clone(fainted)
assert.equal(BCore.apply(fainted,{kind:'move',side:0,id:25,move:85}),false)
assert.deepEqual(fainted,faintedRecord)

const invalidTarget=BCore.create('PvP',true)
feed(invalidTarget,'The opponent sent out Garchomp!')
const beforeInvalidTarget=BCore.clone(invalidTarget)
assert.equal(BCore.apply(invalidTarget,{kind:'move',side:0,id:25,move:85,target:1}),false)
assert.deepEqual(invalidTarget,beforeInvalidTarget)

const mid=BCore.create()
feed(mid,'Go Pikachu!', 'Pikachu lost 20% of its health!', 'Pikachu used Thunderbolt!')
const active=BCore.active(mid,0)[0]
assert.equal(active.hp,80)
assert.equal(active.hpKnown,false)
assert.equal(pp(active,85).minPP,0)
feed(mid,'Pikachu is at 77% HP')
assert.equal(active.hpKnown,true)
assert.equal(active.hp,77)
assert.equal(BCore.apply(mid,{kind:'move',side:null,id:26,move:85}),false)

const direct={kind:'move',side:0,move:58}
const loss={kind:'loss',side:1,loss:21}
const bar={kind:'hp',side:1,value:83,source:'bar'}
function knownMatch(preset=false){
 const b=BCore.create()
 BCore.add(b,BCore.mon(134,0))
 BCore.add(b,BCore.mon(445,1,preset))
 BCore.apply(b,{kind:'hp',side:1,value:100})
 return b
}

const observe=BPredict.observe
const recorded=[]
BPredict.observe=(b,atk,def,move,sample)=>{
 recorded.push({atk,def,move,sample,before:def.hp})
 return true
}
try{
 const b=knownMatch()
 const [[atk],[def]]=b.teams
 BCore.apply(b,{...direct,frame:25})
 BCore.apply(b,{kind:'critical',side:null,frame:26})
 BCore.apply(b,{...loss,frame:26})
 assert.equal(recorded.length,1)
 assert.equal(recorded[0].atk,atk)
 assert.equal(recorded[0].def,def)
 assert.equal(recorded[0].move,58)
 assert.deepEqual(recorded[0].sample,{loss:21,crit:true})
 assert.equal(recorded[0].before,100)
 assert.equal(def.hp,Math.round((100-2100/BMath.stats(def)[0])*100)/100)
 assert.equal(def.hpKnown,false)
 BCore.apply(b,{...bar,frame:26})
 assert.equal(recorded.length,1)
 assert.equal(def.hpKnown,true)

 for(const interruption of [
  {kind:'barrier',side:null},
  {kind:'status',side:1,value:'burn'},
  {kind:'turn',value:2},
  {kind:'hp',side:1,name:'delta',value:-101},
  {kind:'loss',side:1,loss:0},
  {kind:'move',side:1,move:99999},
  {kind:'hp',side:1,id:26,value:75}
 ]){
  const next=knownMatch()
  BCore.apply(next,direct)
  BCore.apply(next,interruption)
  BCore.apply(next,loss)
  assert.equal(recorded.length,1,JSON.stringify(interruption))
 }

 const censored=knownMatch()
 BCore.apply(censored,direct)
 BCore.apply(censored,{...bar,value:0})
 assert.equal(recorded.length,1)
 assert.equal(censored.teams[1][0].hp,0)

 const expired=knownMatch()
 BCore.apply(expired,{...direct,frame:25})
 BCore.apply(expired,{...bar,frame:27})
 assert.equal(recorded.length,1)
 assert.equal(expired.teams[1][0].hp,83)

 const preset=knownMatch(true)
 const foe=preset.teams[1][0]
 assert.equal(foe.predictionLocked,true)
 assert.deepEqual(foe.iv,[31,31,31,31,31,31])
 BCore.apply(preset,direct)
 BCore.apply(preset,loss)
 assert.equal(recorded.length,1)
}finally{
 BPredict.observe=observe
}
console.log('Battle state, bilingual observations, HP evidence and doubles PP integration passed')
