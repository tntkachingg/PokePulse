// Exercise the same bundled HTML, globals and actions as the Windows page.
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/PokePulse.html','utf8')
const data=html.split('id="payload">')[1].split('</script>')[0]
const js=html.split('<script>')[1].split('</script>')[0]
const fields={payload:{textContent:data,remove(){}}},prefs=new Map()
const document={body:{},documentElement:{style:{setProperty(){}}},addEventListener(){},getElementById:id=>fields[id]||null}
const localStorage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)}
const window={scrollTo(){},URL},setInterval=()=>0,setTimeout=()=>0,confirm=()=>true
let requests=0
const fetch=async()=>{requests++;throw Error('Unexpected network request')}
for(const id of ['view','side','bar','modal','moves','species','search','suggest','toast']){
 fields[id]={value:'',innerHTML:'',open:false,showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return []}}
}
const check=async()=>{
 await start()
 state.team=[445,227]
 state.ivs[445]=[30,31,31,20,30,31]
 state.training={[445]:[4,252,0,0,0,252]}
 state.builds[445]=['Earthquake','Stone Edge']
 const saved=JSON.stringify(state.team)
 state.ignoreHelp=true
 act('go:BattleLens')
 assert(fields.view.innerHTML.includes('BattleLens'))
 assert(!fields.view.innerHTML.includes('blHelpHeading'))
 assert(!BCapture.running)
 assert.equal(BL.current.teams[0][0].iv[0],30)
 assert.deepEqual(BL.current.teams[0][0].moves.map(x=>x.id),[89,444])
 state.ignoreHelp=false
 render()
 assert(fields.view.innerHTML.includes('blHelpHeading'))
 assert.equal(state.battleTourSeen,true)
 for(let i=0;i<14;i++)act('blHelpNext')
 assert.equal(BL.tab,'history')
 act('blHelpClose')
 assert(!fields.view.innerHTML.includes('blHelpHeading'))
 act('blHelp');act('blHelpClose')
 act('blTab:live')
 act('blDemo')
 assert.equal(BL.current.turn,2)
 assert(!BCapture.running)
 assert.match(fields.view.innerHTML,/blForecast/)
 assert.match(fields.view.innerHTML,/Highest team damage/)
 const inspect=fields.view.innerHTML.match(/data-act="(blInspect:[0-9:]+)"/)[1]
 act(inspect)
 assert.equal(BL.tab,'damage')
 const [,,foeIndex,,hitId]=inspect.split(':')
 assert.match(fields.view.innerHTML,new RegExp('value="'+hitId+'" selected'))
 assert(fields.view.innerHTML.includes(D[BL.current.teams[1][foeIndex].id].n))
 act('blTab:live')
 const b=BL.current
 assert.equal(BHistory.store(b,'win'),false)
 for(const lang of ['en','es']){
  state.language=lang
  for(const k of ['live','threats','strategy','damage','sim','history','settings']){
   act('blTab:'+k)
   assert.equal(BL.tab,k)
   assert.doesNotMatch(fields.view.innerHTML.replace(/data:image\/[^" ]+/g,''),/undefined|NaN|\[object Object\]/)
  }
  act('blStrategy:evidence')
  assert.match(fields.view.innerHTML,lang==='es'?/Movimientos probables del rival/:/Likely opponent moves/)
  act('blStratPane:sweep')
  act('blStratBoost:dragon')
  assert.match(fields.view.innerHTML,lang==='es'?/Velocidad efectiva/:/Effective Speed/)
  act('blStratPane:boss')
  act('blStratProfile:raid')
  assert.match(fields.view.innerHTML,lang==='es'?/Notas oficiales de incursiones/:/Official raid notes/)
 }
 state.language='en'
 act('blTab:threats')
 act('blPair:1:0')
 assert.equal(BL.tab,'damage')
 assert.match(fields.view.innerHTML,/Skarmory/)
 act('blCalcAlly:0')
 act('blCalcMove:444')
 act('blSimulate')
 assert.notEqual(BL.simulated,BL.current)
 act('blClearField')
 BL.simulated.teams[0][0].ev[0]=0
 assert.equal(BL.current.teams[0][0].ev[0],4)
 act('blTab:live')
 act('blUse:0:0:89')
 assert.equal(BL.current.teams[0][0].moves[0].uses,1)
 act('blUndo')
 assert.equal(BL.current.teams[0][0].moves[0].uses,0)
 for(const [id,value] of Object.entries({blMode:'PvE',blFormat:'1',blOutcome:'win'}))fields[id]={value}
 fields.blTeamImport={checked:false}
 act('blCreate')
 const log='[Battle] Battle started!\nGo! Garchomp!\nThe opposing Gyarados used Dragon Dance!\nTurn 2'
 const events=BCapture.readFrame([log,'99%','74%'])
 BL.ingest(events)
 assert.equal(BL.current.teams[1][0].hp,74)
 assert.equal(BCapture.readFrame(['[Global] private chat']).length,0)
 assert.equal(BCapture.readFrame([log,'99%','74%']).length,0)
 assert.equal(BL.current.teams[1][0].moves[0].uses,1)
 assert.match(fields.view.innerHTML,/blWildRate/)
 const player=BL.current.teams[0][0],foe=BL.current.teams[1][0]
 const hidden={...foe,iv:Array(6).fill(31),ev:[252,0,252,0,0,0]}
 const raw=BMath.damage(player,hidden,337,BL.current.field).min
 const before=BMath.damage(player,foe,337,BL.current.field).min
 const report=log+'\nGarchomp used Dragon Claw!\nThe opposing Gyarados lost '+raw+' HP!'
 BL.ingest(BCapture.readFrame([report,'99%','49%']))
 assert.equal(foe.prediction.count,1)
 assert(BMath.damage(player,foe,337,BL.current.field).min<before)
 assert.match(fields.view.innerHTML,/Stat estimates/)
 act('blTab:damage')
 assert.match(fields.view.innerHTML,/Opponent stat estimates/)
 act('blResetEstimate:1:0')
 assert(!foe.prediction)
 assert.equal(BMath.damage(player,foe,337,BL.current.field).min,before)
 act('blCalcMove:337')
 act('blCalcObservations:'+raw)
 act('blCalcRun')
 assert(!foe.prediction)
 assert.match(fields.view.innerHTML,/Use for this battle/)
 act('blCalcApply')
 assert.equal(foe.prediction.count,1)
 act('blSimulate')
 const copy=BL.simulated.teams[1][0]
 assert.deepEqual(copy.prediction.values,foe.prediction.values)
 assert(!copy.prediction.tables)
 assert.doesNotMatch(fields.view.innerHTML,/blResetEstimate|blCalcApply/)
 act('blTab:live')
 act('blStore')
 assert(!foe.prediction&&!copy.prediction)
 act('blUndo')
 assert(!BL.current.teams[1][0].prediction)
 assert(!JSON.stringify([...prefs]).includes('prediction'))
 assert.equal(BL.tab,'history')
 const record=JSON.parse(prefs.get('pokepulse-battle-history-v1'))[0]
 assert.equal(record.outcome,'win')
 assert(record.events.some(e=>e[3]==='move'&&e[4]===349))
 assert(!JSON.stringify(record).includes('private chat'))
 act('blHistView:'+record.started)
 act('blHistReplay:2')
 assert.match(fields.view.innerHTML,/Battle replay/)
 assert.match(fields.view.innerHTML,/Post-battle coaching/)
 assert.match(fields.view.innerHTML,/value="2" selected/)
 act('blCreate')
 BL.ingest(['Go! Garchomp!','The opposing Gyarados used Dragon Dance!'].flatMap(BRead.parse))
 fields.blHitUnit={value:'hp'}
 fields.blHitAmount={value:String(raw),checkValidity:()=>true}
 act('blUse:0:0:337')
 assert.equal(BL.current.teams[1][0].prediction.count,1)
 act('blUndo')
 assert(!BL.current.teams[1][0].prediction)
 act('blUse:0:0:337')
 const replaced=BL.current.teams[1][0]
 assert.equal(replaced.prediction.count,1)
 delete fields.blHitAmount
 delete fields.blHitUnit
 act('blCreate')
 assert(!replaced.prediction)
 const initial='Battle started!\nGo! Garchomp!\nThe opposing Gyarados used Dragon Dance!'
 BL.ingest(BCapture.readFrame([initial,'100%','100%']))
 BL.ingest(BCapture.readFrame([initial+'\nGarchomp used Dragon Claw!','100%','75%']))
 const other=BL.current.teams[1][0]
 assert.equal(other.prediction.count,1)
 assert(other.prediction.ranges[0])
 act('blSimulate')
 BL.ingest(BRead.parse('You won the battle!'))
 assert(!other.prediction&&!BL.simulated.teams[1][0].prediction)
 assert.doesNotMatch(fields.view.innerHTML,/Opponent stat estimates/)
 act('blTab:live')
 act('blUndo')
 assert(BL.current.ended&&!other.prediction)
 assert(!BCapture.validate({regions:[[0,0,100,100]],language:'en',period:1000}))
 assert(!BCapture.validate({regions:[[80,80,21,5]],language:'es',period:500}))
 assert(BCapture.validate({regions:[[12,8,40,20]],language:'es',period:500}))
 assert.equal(JSON.stringify(state.team),saved)
 assert.equal(requests,0)
 console.log('BattleLens integration passed · tutorial, team import, both languages, simulator, OCR replay, capture bounds, PP, privacy and timeline')
}
eval(js.slice(0,js.lastIndexOf('start().then'))+';('+check.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
