const assert=require('node:assert/strict')
const test=require('node:test')
const {loadBattle}=require('./test-battle-read.cjs')
const {BMath,BPredict,BRead,BCore,D,V}=loadBattle()

const ZERO=[0,0,0,0,0,0]
const [HP,ATK,DEF,SPA,SPD]=[0,1,2,3,4]
const VAPOREON=134, SNORLAX=143, GARCHOMP=445
const BODY_SLAM=34, FLAMETHROWER=53, SURF=57, EARTHQUAKE=89, WATERFALL=127, DRAGON_CLAW=337

function apply(battle,event){
 assert.equal(BCore.apply(battle,event),true,JSON.stringify(event))
}

function feed(battle,line){
 const events=BRead.parse(line)
 assert(events.length,line)
 for(const event of events)apply(battle,event)
}

function matchup(playerId=VAPOREON,foeId=GARCHOMP){
 const battle=BCore.create()
 apply(battle,{kind:'start'})
 apply(battle,{kind:'switch',side:0,id:playerId})
 apply(battle,{kind:'switch',side:1,id:foeId})
 const [player]=BCore.active(battle,0)
 const [foe]=BCore.active(battle,1)
 return {battle,player,foe}
}

function hiddenSpread(foe,stats,nature='Hardy'){
 const ev=ZERO.map((_,index)=>stats.includes(index)?252:0)
 return {...foe,ev,iv:Array(6).fill(31),nature}
}

function nonlethalRoll(battle,attacker,defender,move,{high=false,crit=false}={}){
 const rolls=BMath.damage(attacker,defender,move,battle.field,crit).rolls
 const loss=high?rolls.at(-1):rolls[0]
 assert(loss>0&&loss<BMath.currentHP(defender),'fixture needs a positive, nonlethal damage roll')
 return loss
}

function expectRange(foe,stat,expected){
 const range=foe.prediction?.ranges[stat]
 assert(range,`expected a learned range for stat ${stat}`)
 const [min,max]=range
 assert(min<=expected&&expected<=max,`stat ${stat}: ${expected} is outside [${min}, ${max}]`)
 const selected=foe.prediction.values[stat]
 assert(Number.isInteger(selected)&&min<=selected&&selected<=max)
 return range
}

function expectUnlearned(mon){
 assert.equal(mon.prediction?.count??0,0)
 assert(mon.prediction?.values?.every(value=>value==null)??true)
}

test('new foes begin with six zero EVs and IVs at the observed level',()=>{
 const {battle,player,foe}=matchup()
 assert.deepEqual(foe.ev,ZERO)
 assert.deepEqual(foe.iv,ZERO)
 assert.deepEqual(player.iv,Array(6).fill(31))
 assert.deepEqual(BMath.stats(foe),D[foe.id].s.map((base,stat)=>base+(stat===HP?60:5)))
 expectUnlearned(foe)

 apply(battle,{kind:'switch',side:1,id:SNORLAX,level:80})
 const [replacement]=BCore.active(battle,1)
 assert.deepEqual(replacement.ev,ZERO)
 assert.deepEqual(replacement.iv,ZERO)
 assert.deepEqual(BMath.stats(replacement),D[replacement.id].s.map((base,stat)=>Math.floor(2*base*80/100)+(stat===HP?90:5)))
 expectUnlearned(replacement)
})

for(const [name,playerId,move,stat,nature,foeAttacks] of [
 ['Attack',VAPOREON,EARTHQUAKE,ATK,'Adamant',true],
 ['Special Attack',SNORLAX,FLAMETHROWER,SPA,'Modest',true],
 ['Defense',SNORLAX,BODY_SLAM,DEF,'Impish',false],
 ['Special Defense',VAPOREON,SURF,SPD,'Calm',false]
]){
 test(`exact nonlethal damage estimates only the foe's ${name}`,()=>{
  const {battle,player,foe}=matchup(playerId)
  const actual=hiddenSpread(foe,[stat],nature)
  const [attacker,defender]=foeAttacks?[foe,player]:[player,foe]
  const initial=BMath.damage(attacker,defender,move,battle.field)
  const loss=foeAttacks
   ?nonlethalRoll(battle,actual,player,move,{high:true})
   :nonlethalRoll(battle,player,actual,move)
  assert(!initial.rolls.includes(loss),'fixture must exceed the zero-spread estimate')
  assert.equal(BPredict.observe(battle,attacker,defender,move,{loss}),true)
  assert.equal(foe.prediction.count,1)
  const raw=BMath.stats(actual)[stat]
  expectRange(foe,stat,raw)
  assert.equal(BMath.stats(foe)[stat],foe.prediction.values[stat])
  for(const [index,value] of foe.prediction.values.entries()){
   if(index!==stat)assert.equal(value,null)
  }
  expectUnlearned(player)
  assert.deepEqual(foe.ev,ZERO)
  assert.deepEqual(foe.iv,ZERO)
  assert.equal(foe.nature,'Hardy')
 })
}

test('a second physical move refines Attack without changing the prior role or starting spread',()=>{
 const {battle,player,foe}=matchup()
 const actual=hiddenSpread(foe,[ATK])
 const earthquake=nonlethalRoll(battle,actual,player,EARTHQUAKE)
 const dragonClaw=nonlethalRoll(battle,actual,player,DRAGON_CLAW,{high:true})
 assert.equal(BPredict.observe(battle,foe,player,EARTHQUAKE,{loss:earthquake}),true)
 const raw=BMath.stats(actual)[ATK]
 const [firstMin,firstMax]=expectRange(foe,ATK,raw)
 assert.equal(BPredict.observe(battle,foe,player,DRAGON_CLAW,{loss:dragonClaw}),true)
 const [min,max]=expectRange(foe,ATK,raw)
 assert(min>=firstMin&&max<=firstMax)
 assert(max-min<firstMax-firstMin,'different move should narrow the range for this fixture')

 assert.equal(BPredict.observe(battle,foe,player,EARTHQUAKE,{
  loss:nonlethalRoll(battle,actual,player,EARTHQUAKE,{high:true})
 }),true)
 assert.equal(foe.prediction.count,3)
 assert.equal(foe.prediction.ranges[DEF],null)
 assert.deepEqual(foe.iv,ZERO)
})

test('percentage evidence preserves HP uncertainty and exact HP loss can narrow it',()=>{
 const {battle,player,foe}=matchup()
 const actual=hiddenSpread(foe,[HP,DEF],'Impish')
 const [maxHP,,defense]=BMath.stats(actual)
 const loss=nonlethalRoll(battle,player,actual,WATERFALL)
 const percent=Number((100*loss/maxHP).toFixed(2))
 assert.equal(BPredict.observe(battle,player,foe,WATERFALL,{percent,tolerance:1}),true)
 const [firstMin,firstMax]=expectRange(foe,HP,maxHP)
 assert(firstMin<firstMax)
 expectRange(foe,DEF,defense)

 const secondLoss=nonlethalRoll(battle,player,actual,WATERFALL,{high:true})
 const secondPercent=Number((100*secondLoss/maxHP).toFixed(2))
 assert.equal(BPredict.observe(battle,player,foe,WATERFALL,{loss:secondLoss,percent:secondPercent,tolerance:1}),true)
 const [min,max]=expectRange(foe,HP,maxHP)
 assert(min>=firstMin&&max<=firstMax)
 assert(max-min<firstMax-firstMin)
 expectRange(foe,DEF,defense)
})

test('a hit uses current stages, burn and Reflect and learns the pre-stage Attack',()=>{
 const {battle,player,foe}=matchup()
 const raw=BMath.stats(hiddenSpread(foe,[ATK]))[ATK]
 apply(battle,{kind:'boost',side:1,id:foe.id,stat:ATK,value:2})
 apply(battle,{kind:'status',side:1,id:foe.id,value:'burn'})
 apply(battle,{kind:'field',side:0,name:'reflect',value:'start'})
 const actual=hiddenSpread(foe,[ATK])
 const loss=nonlethalRoll(battle,actual,player,DRAGON_CLAW,{high:true})
 assert(!BMath.damage(actual,player,DRAGON_CLAW,BCore.field()).rolls.includes(loss))
 assert.equal(BPredict.observe(battle,foe,player,DRAGON_CLAW,{loss}),true)
 expectRange(foe,ATK,raw)
 assert.equal(BMath.stats(foe)[ATK],2*foe.prediction.values[ATK])
})

test('conflicting evidence leaves a compatible estimate in place',()=>{
 const {battle,player,foe}=matchup()
 assert.equal(BPredict.observe(battle,foe,player,EARTHQUAKE,{loss:3}),false)
 expectUnlearned(foe)
 const actual=hiddenSpread(foe,[ATK])
 const high=nonlethalRoll(battle,actual,player,EARTHQUAKE,{high:true})
 assert.equal(BPredict.observe(battle,foe,player,EARTHQUAKE,{loss:high}),true)
 const before=structuredClone(foe.prediction)
 const low=nonlethalRoll(battle,foe,player,EARTHQUAKE)
 const weak={...foe,prediction:undefined}
 const incompatible=nonlethalRoll(battle,weak,player,EARTHQUAKE)
 assert(incompatible<low)
 assert.equal(BPredict.observe(battle,foe,player,EARTHQUAKE,{loss:incompatible}),false)
 assert.deepEqual(foe.prediction.ranges,before.ranges)
 assert.deepEqual(foe.prediction.values,before.values)
 assert.equal(foe.prediction.count,before.count)
 assert.equal(foe.prediction.conflicts,before.conflicts+1)
})

test('estimates for different stats still need a common nature',()=>{
 const {battle,player,foe}=matchup()
 const attacker=hiddenSpread(foe,[ATK],'Adamant')
 const defender=hiddenSpread(foe,[DEF],'Impish')
 const incoming=nonlethalRoll(battle,attacker,player,EARTHQUAKE,{high:true})
 const outgoing=nonlethalRoll(battle,player,defender,WATERFALL)
 const control=matchup()
 assert.equal(BPredict.observe(control.battle,control.player,control.foe,WATERFALL,{loss:outgoing}),true)
 expectRange(control.foe,DEF,BMath.stats(defender)[DEF])

 assert.equal(BPredict.observe(battle,foe,player,EARTHQUAKE,{loss:incoming}),true)
 assert.equal(BPredict.observe(battle,player,foe,WATERFALL,{loss:outgoing}),false)
 expectRange(foe,ATK,BMath.stats(attacker)[ATK])
 assert.equal(foe.prediction.ranges[DEF],null)
})

test('a locked stat keeps its manual EVs and IVs while another stat learns',()=>{
 const {battle,player,foe}=matchup()
 foe.ev[ATK]=180
 foe.iv[ATK]=20
 foe.statLocks=ZERO.map((_,index)=>index===ATK)
 const configured=BMath.stats(foe)[ATK]
 const loss=nonlethalRoll(battle,foe,player,DRAGON_CLAW,{high:true})
 assert.equal(BPredict.observe(battle,foe,player,DRAGON_CLAW,{loss}),false)
 expectUnlearned(foe)

 const actual=hiddenSpread(foe,[DEF])
 const outgoing=nonlethalRoll(battle,player,actual,WATERFALL)
 assert.equal(BPredict.observe(battle,player,foe,WATERFALL,{loss:outgoing}),true)
 expectRange(foe,DEF,BMath.stats(actual)[DEF])
 assert.equal(BMath.stats(foe)[ATK],configured)
 assert.equal(foe.ev[ATK],180)
 assert.equal(foe.iv[ATK],20)
})

test('fixed damage, status, multiple hits and immunity do not provide spread evidence',()=>{
 const {battle,player,foe}=matchup()
 for(const [move,loss] of [[69,50],[14,10],[331,42]]){
  assert.equal(BPredict.observe(battle,foe,player,move,{loss}),false,V[move].n)
 }
 const {battle:airBattle,player:flying,foe:ground}=matchup(130)
 assert.equal(BPredict.observe(airBattle,ground,flying,EARTHQUAKE,{loss:20}),false)
 expectUnlearned(foe)
 expectUnlearned(ground)
})

test('exact damage and rounded percent battle-log lines feed the same learner',()=>{
 const {battle,player,foe}=matchup()
 const actual=hiddenSpread(foe,[ATK,DEF],'Impish')
 const incoming=nonlethalRoll(battle,actual,player,DRAGON_CLAW,{high:true})
 feed(battle,"The foe's Garchomp used Dragon Claw!")
 feed(battle,`Vaporeon lost ${incoming} HP!`)
 expectRange(foe,ATK,BMath.stats(actual)[ATK])

 const outgoing=nonlethalRoll(battle,player,actual,WATERFALL)
 const percent=Number((100*outgoing/BMath.stats(actual)[HP]).toFixed(2))
 feed(battle,'Vaporeon used Waterfall!')
 feed(battle,`The foe's Garchomp lost ${percent}% of its health!`)
 assert.equal(foe.prediction.count,2)
 expectRange(foe,HP,BMath.stats(actual)[HP])
 expectRange(foe,DEF,BMath.stats(actual)[DEF])
 expectUnlearned(player)
})

test('an observed bar drop after an announced critical hit provides evidence',()=>{
 const {battle,player,foe}=matchup()
 const actual=hiddenSpread(foe,[HP,SPD],'Calm')
 const loss=nonlethalRoll(battle,player,actual,SURF,{high:true,crit:true})
 const remaining=Math.round(100*(1-loss/BMath.stats(actual)[HP]))
 apply(battle,{kind:'hp',side:1,value:100,source:'bar'})
 feed(battle,'Vaporeon used Surf!')
 feed(battle,'A critical hit!')
 apply(battle,{kind:'hp',side:1,value:remaining,source:'bar'})
 expectRange(foe,HP,BMath.stats(actual)[HP])
 expectRange(foe,SPD,BMath.stats(actual)[SPD])
})

test('an absolute reading with no previous HP baseline does not imply damage',()=>{
 const {battle,foe}=matchup()
 feed(battle,'Vaporeon used Waterfall!')
 apply(battle,{kind:'hp',side:1,value:86,source:'bar'})
 expectUnlearned(foe)
})

test('a numeric residual loss does not count as the announced move’s damage',()=>{
 const {battle,player,foe}=matchup()
 const actual=hiddenSpread(foe,[DEF],'Impish')
 const loss=nonlethalRoll(battle,player,actual,WATERFALL)
 feed(battle,'Vaporeon used Waterfall!')
 feed(battle,`The foe's Garchomp lost ${loss} HP from its burn!`)
 assert(foe.hp<100)
 expectUnlearned(foe)
})

test('switching cancels an unfinished hit and keeps each foe’s own evidence',()=>{
 const {battle,player,foe}=matchup()
 const actual=hiddenSpread(foe,[ATK])
 assert.equal(BPredict.observe(battle,foe,player,DRAGON_CLAW,{
  loss:nonlethalRoll(battle,actual,player,DRAGON_CLAW,{high:true})
 }),true)
 feed(battle,'Vaporeon used Waterfall!')
 feed(battle,'The opponent withdrew Garchomp!')
 feed(battle,'The opponent sent out Snorlax!')
 const [replacement]=BCore.active(battle,1)
 feed(battle,"The foe's Snorlax lost 20% of its health!")
 expectUnlearned(replacement)
 feed(battle,'The opponent withdrew Snorlax!')
 feed(battle,'The opponent sent out Garchomp!')
 assert.equal(BCore.active(battle,1)[0],foe)
 expectRange(foe,ATK,BMath.stats(actual)[ATK])
})

test('clearing and ending a battle discard ranges and any pending hit',()=>{
 const {battle,player,foe}=matchup()
 const actual=hiddenSpread(foe,[ATK])
 const loss=nonlethalRoll(battle,actual,player,DRAGON_CLAW,{high:true})
 assert.equal(BPredict.observe(battle,foe,player,DRAGON_CLAW,{loss}),true)
 feed(battle,'Vaporeon used Waterfall!')
 BPredict.clear(battle)
 expectUnlearned(foe)
 assert.equal(battle.pendingHit,undefined)
 feed(battle,"The foe's Garchomp lost 20% of its health!")
 expectUnlearned(foe)

 assert.equal(BPredict.observe(battle,foe,player,DRAGON_CLAW,{loss}),true)
 feed(battle,'Vaporeon used Waterfall!')
 apply(battle,{kind:'end',value:'win'})
 expectUnlearned(foe)
 assert.equal(battle.pendingHit,undefined)
 assert.equal(BCore.apply(battle,{kind:'loss',side:0,id:player.id,loss}),false)
 assert.equal(BPredict.observe(battle,foe,player,DRAGON_CLAW,{loss}),false)
 expectUnlearned(matchup().foe)
})
