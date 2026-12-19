const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const {gunzipSync}=require('node:zlib')

const [dex,,,sprites]=JSON.parse(gunzipSync(fs.readFileSync('data.gz')))
const modal={
 innerHTML:'',open:false,
 showModal(){this.open=true},
 close(){this.open=false}
}
const results={innerHTML:''}
const fields={modal,plannerPartnerResults:results,suggest:{},toast:{}}
const listeners={}
const context=vm.createContext({
 assert,dex,sprites,fields,results,Pulse:{scheduleBackup(){}},
 document:{
  getElementById:id=>fields[id],
  addEventListener:(name,handler)=>(listeners[name]??=[]).push(handler)
 },
 localStorage:{getItem(){return null},setItem(){}},
 window:{},
 setTimeout:()=>0,
 clearTimeout(){},
 changeMember:n=>listeners.change.forEach(handler=>handler({target:{id:'plannerPartnerMember',value:String(n),dataset:{}}}))
})
const source=['base','locale','strat-partners','planner','events'].map(name=>{
 const js=fs.readFileSync(name+'.js','utf8')
 return name==='events'?js.slice(0,js.lastIndexOf('start().then')):js
}).join('\n')
vm.runInContext(source+`
const helpText=(en,es)=>state.language==='es'?es:en
D=dex
P=Object.values(D)
pics=sprites
render=()=>{}

state.team=[445,1]
dispatchAction('teammates')
assert.match(fields.modal.innerHTML,/garchomp\\/ou/)
assert.match(fields.modal.innerHTML,/dragonite\\/ou/)
assert.match(fields.modal.innerHTML,/33\\.4% teammate usage/)
assert.match(fields.modal.innerHTML,/Data tier OU/)
assert.match(fields.modal.innerHTML,/Protects against/)
assert.match(fields.modal.innerHTML,/data-act="pickMember:658"/)
assert.doesNotMatch(fields.modal.innerHTML,/data-act="pickMember:445"/)
assert.doesNotMatch(plannerPartnerResults([D[445],D[479]],445),/data-act="pickMember:658"/)

changeMember(1)
assert.match(results.innerHTML,/No verified StratDex teammate data/)
assert.match(results.innerHTML,/Local type coverage picks/)
assert.doesNotMatch(results.innerHTML,/teammate usage/)
state.language='es'
changeMember(445)
assert.match(results.innerHTML,/Uso de compañeros en PokeMMO Showdown/)
assert.match(results.innerHTML,/33,4.*de uso como compañero/)

dispatchAction('pickMember:149')
dispatchAction('pickMember:149')
assert.equal(JSON.stringify(state.team),'[149,445,1]')
state.team=[445,1,25,197,205,212]
dispatchAction('teammates')
assert.match(fields.modal.innerHTML,/Equipo completo/)
assert.doesNotMatch(fields.modal.innerHTML,/data-act="pickMember:/)
dispatchAction('pickMember:149')
assert.equal(state.team.length,6)
`,context)
console.log('Team planner teammate usage, local fallback, bilingual selection and add flow passed')
