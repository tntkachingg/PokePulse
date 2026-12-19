const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('battle-history.js','utf8')
const storage=new Map(),downloads=[],notices=[]
const storageKey='pokepulse-battle-history-v1'
const now=Date.now(),start=now-125000
let spanish=false,confirmDelete=true,renderCount=0,blocked=false
const escapeTable={'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}
const context=vm.createContext({
 D:{25:{n:'Pikachu'},445:{n:'Garchomp'},65:{n:'<untrusted species>'}},V:{85:{n:'Thunderbolt'}},
 esc:value=>String(value).replace(/[<>&"']/g,char=>escapeTable[char]),
 helpText:(en,es)=>spanish?es:en,
 btn:(label,action)=>`<button data-act="${action}">${label}</button>`,pic:()=>'<img alt="">',
 render:()=>renderCount++,confirm:()=>confirmDelete,toast:message=>notices.push(message),
 exportJSON:(name,data)=>downloads.push({name,data}),
 localStorage:{getItem:key=>{if(blocked)throw Error('unavailable');return storage.get(key)||null},
  setItem:(key,value)=>{if(blocked)throw Error('unavailable');storage.set(key,value)}}
})
const history=vm.runInContext(source+'\nBHistory',context)
function battle(started=start){
 return {started,mode:'PvP',turn:8,ended:true,doubles:false,
  teams:[[{id:25,side:0,hp:45,moves:[{id:85,pp:13,minPP:11,max:16,minMax:15,uses:2,raw:'discard'}]}],
   [{id:445,side:1,hp:100,assumed:true,moves:[]}]],
  log:[{text:'turn',turn:3,at:started+1000},{text:'private chat <script>',turn:8,at:Math.min(now,started+123000)}]}
}
const entries=()=>JSON.parse(storage.get(storageKey))

assert.match(history.view(),/Save a battle/)
assert.equal(storage.size,0)
assert.equal(history.store({}),false)
assert.equal(history.store({...battle(),sample:true}),false)
assert.equal(history.store(battle(),'win'),true)
assert.deepEqual(entries()[0],{
 started:start,ended:start+123000,turn:8,mode:'PvP',doubles:false,outcome:'win',
 teams:[[{id:25,side:0,hp:45,moves:[{id:85,uses:2,max:16,minMax:15,pp:13,minPP:11}]}],[{id:445,side:1,hp:null,moves:[]}]],
 activity:[[3,1],[8,1]]
})
assert.doesNotMatch(storage.get(storageKey),/private|chat|script|discard/)
assert.match(history.view(),/Wins · losses · draws/)
assert.match(history.view(),/Pikachu/)
assert.match(history.view(),/2 min 3 s/)
assert.equal(history.action('blHistView',String(start)),true)
assert.equal(renderCount,1)
assert.match(history.view(),/PP 11–13\/15–16/)
assert.match(history.view(),/Thunderbolt/)
assert.match(history.view(),/Turn 8 · 1 entry/)
spanish=true
assert.match(history.view(),/Resumen del combate/)
assert.match(history.view(),/Actividad registrada por turno/)
assert.match(history.view(),/45% PS/)
assert.doesNotMatch(history.view(),/100%/)
assert.equal(history.action('blHistExport'),true)
assert.equal(downloads[0].name,'PokePulse-battle-history.json')
assert.equal(downloads[0].data.battles[0].outcome,'win')
assert.doesNotMatch(JSON.stringify(downloads),/private chat/)
assert.equal(history.action('unknown'),false)

confirmDelete=false
history.action('blHistDelete',String(start))
assert.equal(entries().length,1)
confirmDelete=true
history.action('blHistDelete',String(start))
assert.equal(entries().length,0)
assert.match(history.view(),/Guarda un combate/)

const oversized=battle()
oversized.mode='PvE';oversized.doubles=true;oversized.turn=500
oversized.teams[0]=Array(10).fill({id:65,hp:120,moves:Array(8).fill({id:85,pp:99,max:16})})
oversized.log=Array.from({length:600},(_,i)=>({turn:i%400+1,text:'private <script>',at:start+i}))
assert.equal(history.store(oversized,{toString:null}),true)
const [bounded]=entries()
assert.equal(bounded.teams[0].length,6)
assert.equal(bounded.teams[0][0].moves.length,4)
assert.equal(bounded.teams[0][0].hp,null)
assert.equal(bounded.teams[0][0].moves[0].pp,null)
assert.equal(bounded.outcome,'unknown')
assert.equal(bounded.activity.reduce((count,row)=>count+row[1],0),500)
assert.match(history.view(),/&lt;untrusted species&gt;/)
assert.match(history.view(),/JcE · Dobles/)

assert.equal(history.store(oversized,'draw'),true)
assert.equal(entries().length,1)
assert.equal(entries()[0].outcome,'draw')
for(let i=1;i<=55;i++)assert.equal(history.store(battle(start+i),'loss'),true)
assert.equal(entries().length,50)
assert.equal(entries()[0].started,start+55)
assert.equal(entries()[49].started,start+6)

storage.set(storageKey,JSON.stringify([{started:0,ended:-1,turn:1,mode:'PvE'},entries()[0]]))
assert.match(history.view(),/Derrota/)
storage.set(storageKey,'corrupt data')
assert.match(history.view(),/Guarda un combate/)
assert.equal(history.store(battle(),'win'),true)
assert.equal(entries().length,1)
const closeBattle=battle(start+1)
closeBattle.teams[0][0].hp=0.004
closeBattle.log.push({turn:8,at:now,event:{kind:'hp',side:0,id:25,hp:0.004}})
assert.equal(history.store(closeBattle),true)
assert.equal(entries()[0].teams[0][0].hp,0.004)
assert.equal(entries()[0].events[0][5],0.004)
assert.equal(history.coaching(entries()[0]).firstLoss,undefined)

const boosted=[1,1,445,'boost',0,[1,2]],attack=[3,1,445,'move',85]
const switched=[boosted,[2,1,445,'switchOut',0],[2,1,65,'switch',0],[3,1,445,'switch',0],attack]
assert.equal(history.coaching({events:switched}).attackAfter,null)
assert.equal(history.coaching({events:[boosted,attack]}).attackAfter,attack)
blocked=true
assert.match(history.view(),/no está disponible/)
assert.equal(history.store(battle(),'win'),false)
assert.equal(history.action('blHistExport'),true)
assert.equal(notices.length,1)
console.log('Battle history passed local opt-in saves, bounds, privacy, analytics, bilingual review, PP ranges, export, deletion, and storage failures')
