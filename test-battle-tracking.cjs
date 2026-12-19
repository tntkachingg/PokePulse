// Drive the bundled buttons and polling loop with synthetic OCR and timers.
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/PokePulse.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0].replace('const viaLauncher=!!launcherRoute','let viaLauncher=false')
const fields={payload:{textContent:html.split('id="payload">')[1].split('</script>')[0],remove(){}}}
for(const id of ['view','side','bar','modal','moves','species','search','suggest','toast']){
 fields[id]={value:'',innerHTML:'',open:false,showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return []}}
}
const document={body:{},documentElement:{style:{setProperty(){}}},addEventListener(){},getElementById:id=>fields[id]||null}
const prefs=new Map(),queue=[],sent=[],timers=new Map()
const localStorage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)}
const window={scrollTo(){},URL},setInterval=()=>0,confirm=()=>true
let token=0
const setTimeout=(fn,ms)=>{timers.set(++token,{fn,ms});return token},clearTimeout=id=>timers.delete(id)
const fetch=async(url,options)=>{
 if(url!=='./battle/poll')throw Error('Unexpected URL')
 sent.push(options.headers['X-PokePulse-Battle'])
 const response=queue.shift()
 if(response==='offline')throw Error('Local connection interrupted')
 return {ok:true,json:async()=>typeof response==='string'?{status:'ok',texts:[response]}:response}
}
const settle=()=>new Promise(resolve=>setImmediate(resolve))
async function poll(value,ms=1000){
 const job=[...timers.entries()].find(([,v])=>v.ms===ms)
 assert(job,'No reader timer at '+ms+' ms')
 timers.delete(job[0]);queue.push(value)
 await job[1].fn()
 await settle()
}
async function check(){
 await start()
 state.ignoreHelp=true
 act('go:BattleLens');act('blTrack')
 assert(!BCapture.running)
 assert.equal(sent.length,0)
 viaLauncher=true
 act('blDemo');act('blTrack')
 assert.match(fields.modal.innerHTML,/blCreate:track/)
 fields.blMode={value:'PvE'};fields.blFormat={value:'1'};fields.blTeamImport={checked:false}
 act('blCreate:track')
 assert.match(fields.modal.innerHTML,/blConfirmTrack/)
 assert(!BCapture.running)
 assert.equal(sent.length,0)
 const stale='Turn 15\nYou won the battle!'
 queue.push(stale)
 act('blConfirmTrack');await settle()
 assert(BCapture.running&&!BL.current.ended)
 assert.equal(BL.current.turn,1)
 assert.match(BCapture.label(),/Previous result ignored/)
 await poll(stale)
 assert(BCapture.running)
 const log='Battle started!\nGo! Garchomp!\nThe opposing Gyarados used Dragon Dance!\nTurn 2'
 await poll(stale+'\n'+log)
 assert.equal(BL.current.turn,2)
 assert.equal(BL.current.teams[1][0].moves[0].uses,1)
 await poll('offline')
 assert.match(BCapture.label(),/1\/3/)
 await poll(log,750)
 assert.equal(BL.current.teams[1][0].moves[0].uses,1)
 await poll('[Global] private content')
 assert.match(BCapture.label(),/Check log area/)
 assert(!BCapture.label().includes('private'))
 await poll('')
 assert.match(BCapture.label(),/Waiting for battle text/)
 await poll(log+'\nBattle ended!')
 assert(BL.current.ended&&!BCapture.running)
 act('blTrack');assert.match(fields.modal.innerHTML,/blCreate:track/)
 act('blCreate:track')
 assert(!BCapture.running)
 PokeWindowReader.acquire('vision');act('blConfirmTrack')
 assert.match(BCapture.label(),/Stop PulseVision/)
 assert(!BCapture.running);PokeWindowReader.release('vision')
 act('blTab:settings')
 assert.match(fields.view.innerHTML,/blSaveTrack/)
 Object.assign(fields,{blPeriod:{value:'1000'},blLanguage:{value:'en'},blMap:{},blReadHp:{checked:false}})
 for(const [i,valueAsNumber] of [3,68,43,0].entries())fields['blR0'+i]={valueAsNumber}
 for(const i of [1,2])fields['blR'+i+'0']={closest:()=>({})}
 act('blSaveTrack')
 assert(!fields.modal.open&&!BCapture.running)
 fields.blR03.valueAsNumber=27
 act('blSaveTrack')
 assert(fields.modal.open&&!BCapture.running)
 assert.match(fields.modal.innerHTML,/blConfirmTrack/)
 queue.push(stale+'\n'+log);act('blConfirmTrack');await settle()
 assert.equal(sent.at(-1),'en|300,6800,4300,2700')
 assert.equal(BL.current.turn,2)
 await poll('offline');await poll('offline',750);await poll('offline',1500)
 assert.match(BCapture.label(),/3\/3/)
 await poll('offline',3000)
 assert(!BCapture.running&&PokeWindowReader.available)
 assert.match(BCapture.label(),/Connection lost/)
 let done
 queue.push(new Promise(resolve=>{done=resolve}))
 act('blTrack');act('blConfirmTrack');await settle()
 assert(BCapture.running)
 act('blTrack')
 done({status:'ok',texts:['Turn 6']});await settle()
 assert(!BCapture.running&&PokeWindowReader.available)
 assert.equal(BL.current.turn,2)
 act('blNew');act('blCreate')
 assert(!fields.modal.open&&!BCapture.running)
 assert(!JSON.stringify([...prefs]).includes('private content'))
 console.log('BattleLens tracking passed practice and ended-state consent, saved calibration, stale results, active reader conflict, retries, duplicate protection and late responses')
}
eval(script.slice(0,script.lastIndexOf('start().then'))+';('+check.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
