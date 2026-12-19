const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function fixture(){
 const events={},timer=new Map(),requests=[],prefs=new Map()
 let session=0
 const ctx=vm.createContext({
  viaLauncher:true,page:'Settings',state:{v2:{}},document:{hidden:false},
  window:{addEventListener:(name,handler)=>events[name]=handler},
  localStorage:{getItem:key=>prefs.get(key),setItem:(key,value)=>prefs.set(key,value)},
  crypto:{getRandomValues:bytes=>bytes.fill(++session)},
  setInterval:(callback,delay)=>timer.set(delay,callback),
  $:()=>null,
  fetch:(url,options)=>new Promise((resolve,reject)=>requests.push({url,options,resolve,reject}))
 })
 vm.runInContext(fs.readFileSync(path.join(__dirname,'discord.js'),'utf8'),ctx,{filename:'discord.js'})
 const run=code=>vm.runInContext(code,ctx)
 const request=code=>{
  const current=requests.shift()
  assert(current,`expected ${code} request`)
  assert(current.url.endsWith('/'+code),`expected ${code}, got ${current.url}`)
  return current
 }
 const reply=(current,text)=>current.resolve({ok:true,text:async()=>text})
 const settled=()=>new Promise(resolve=>setImmediate(resolve))
 run('startDiscord();syncDiscord()')
 return {ctx,events,timer,requests,run,request,reply,settled}
}

async function check(){
 const {ctx,events,timer,requests,run,request,reply,settled}=fixture()
 reply(request('status'),'off')
 await settled()
 run('toggleDiscord(true)')
 const active=request('settings')
 run('toggleDiscord(false)')
 assert.equal(requests.length,0,'Off must arrive after the earlier presence request')
 reply(active,'active')
 await settled()
 const off=request('off')
 off.reject(new Error('temporary launcher failure'))
 await settled()
 assert.equal(run('discordStatus'),'offline')
 timer.get(15000)()
 reply(request('off'),'off')
 await settled()
 assert.equal(run('discordStatus'),'off')

 run('toggleDiscord(true)')
 reply(request('settings'),'active')
 await settled()
 const before=run('discordSession')
 events.pagehide()
 reply(request('close'),'off')
 events.pageshow({persisted:true})
 assert.notEqual(run('discordSession'),before,'a restored page must register again under a fresh session')
 ctx.state.v2.privatePresence=true
 const restored=request('settings')
 run('syncDiscord(true)')
 reply(restored,'active')
 await settled()
 reply(request('general'),'active')
 await settled()
 assert.equal(run('discordStatus'),'active')

 const hidden=fixture()
 hidden.ctx.document.hidden=true
 reply(hidden.request('status'),'off')
 await settled()
 hidden.run('toggleDiscord(true)')
 hidden.request('settings').reject(new Error('early connection failure'))
 await settled()
 hidden.timer.get(15000)()
 reply(hidden.request('settings'),'active')
 await settled()
 hidden.timer.get(15000)()
 reply(hidden.request('keep'),'active')
 await settled()
 console.log('Discord activity ordering, Off retry, page restore, privacy and hidden recovery passed')
}

check().catch(error=>{console.error(error);process.exitCode=1})
