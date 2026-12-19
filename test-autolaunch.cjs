const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

const source=fs.readFileSync('auto-launch.js','utf8')
const defaults={enabled:false,closeWithGame:false,startMinimized:false,openBattleLens:false,preventDuplicates:true}
const fields=Object.keys(defaults)
const nonce='a'.repeat(32)
const settle=()=>new Promise(resolve=>setImmediate(resolve))

function fixture({launcherRoute='pokepulse',hash='',historyState=null,language='en',responseStatus=200}={}){
 const requests=[],routes=[],replacements=[],timers=[]
 const browserFields=Object.fromEntries(['status','retryRow',...fields].map(key=>['autoLaunch-'+key,{dataset:{autoLaunch:key}}]))
 const documentEvents={},windowEvents={}
 const add=(events,type,listener)=>(events[type]??=[]).push(listener)
 const dispatch=(events,type,event)=>{for(const listener of events[type]||[])listener(event)}
 const preferences={...defaults}
 const document={title:'PokePulse',addEventListener:(type,listener)=>add(documentEvents,type,listener)}
 const window={addEventListener:(type,listener)=>add(windowEvents,type,listener)}
 const location={pathname:`/${launcherRoute}/${nonce}/`,search:'',hash}
 const battle={dirty:false,sample:false,saved:false}
 const profile=Object.freeze({enabled:true,openBattleLens:true,language,team:[25]})
 const context=vm.createContext({
  launcherRoute,document,window,location,AbortController,
  history:{state:historyState,replaceState(next,title,path){replacements.push({next,title,path})}},
  state:profile,
  localStorage:{getItem(){throw Error('must not read backup flags')},setItem(){throw Error('must not alter browser data')}},
  helpText:(en,es)=>language==='es'?es:en,
  card:html=>`<section>${html}</section>`,heading:(_icon,text)=>`<h2>${text}</h2>`,
  $:id=>browserFields[id],
  setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},clearTimeout(){},
  BL:{current:battle,restoreTab:tab=>routes.push(tab)},go:page=>routes.push(page),
  BCapture:{start(){throw Error('opening the view must never start OCR')}},
  async fetch(url,options){
   assert.equal(url,'./auto-launch')
   assert.equal(options.mode,'same-origin')
   assert.equal(options.credentials,'omit')
   assert.equal(options.redirect,'error')
   const update=options.headers?.['X-PokePulse-Startup']
   requests.push([options.method,update])
   if(responseStatus===0)throw Error('unreachable')
   if(responseStatus!==200)return {ok:false,status:responseStatus}
   if(update){
    const [key,value]=update.split('=')
    assert(fields.includes(key)&&/^[01]$/.test(value))
    preferences[key]=value==='1'
   }
   return {ok:true,json:async()=>({supported:true,...preferences})}
  }
 })
 vm.runInContext(source,context)
 const ui=vm.runInContext('AutoLaunch',context)
 const input=key=>browserFields['autoLaunch-'+key]
 const change=(key,checked,isTrusted=true)=>{
  const target=input(key)
  target.checked=checked
  dispatch(documentEvents,'change',{isTrusted,target})
 }
 const focus=()=>dispatch(windowEvents,'focus',{})
 const retry=()=>dispatch(documentEvents,'click',{target:{id:'autoLaunch-retry'}})
 const edit=target=>dispatch(documentEvents,'input',{isTrusted:true,target})
 const close=()=>{
  let blocked=false
  dispatch(windowEvents,'beforeunload',{preventDefault(){blocked=true}})
  return blocked
 }
 return {ui,input,change,focus,retry,edit,close,requests,routes,replacements,timers,preferences,document,battle,location,
  setStatus(value){responseStatus=value}}
}

function checkPageLifecycle(){
 const code=fs.readFileSync('launch-session.js','utf8')
 const events={},requests=[]
 let callback
 const context={
  location:{protocol:'http:',hostname:'127.0.0.1',pathname:'/pokepulse/'+nonce+'/'},
  crypto:{getRandomValues:array=>array.fill(17)},
  document:{addEventListener(k,f){events[k]=f}},
  addEventListener(k,f){events[k]=f},
  setInterval(f){callback=f;return 1},clearInterval(){callback=null},
  fetch(url,options){
   assert.equal(url,'./startup-page')
   assert.equal(options.method,'POST')
   assert.equal(options.keepalive,true)
   requests.push(options.headers['X-PokePulse-Startup-Page'])
   return Promise.resolve()
  }
 }
 for(const override of [{protocol:'file:'},{hostname:'other.example'},{pathname:'/preview/'}])
  vm.runInNewContext(code,{...context,location:{...context.location,...override}})
 assert.deepEqual(requests,[])
 vm.runInNewContext(code,context)
 assert.equal(requests.length,1)
 events.pageshow()
 callback()
 events.pagehide()
 assert.equal(callback,null)
 events.pagehide()
 events.pageshow()
 context.document.hidden=true
 events.visibilitychange()
 context.document.hidden=false
 events.visibilitychange()
 assert.deepEqual(requests,[1,2,3,4,5].map(seq=>'1'.repeat(32)+'/'+seq+'/'+(seq===3?'0':'1')))
}

async function check(){
 checkPageLifecycle()
 const browser=fixture({launcherRoute:null,hash:'#battle'})
 assert.equal(browser.ui.start(),false)
 assert.equal(browser.ui.start(),false)
 assert.match(browser.ui.card(),/Open PokePulse\.exe from the current Windows package/)
 assert.equal((browser.ui.card().match(/disabled/g)||[]).length,5)
 assert.deepEqual(browser.requests,[])
 assert.deepEqual(browser.routes,[])

 const old=fixture({responseStatus:404,language:'es'})
 old.ui.start()
 await settle()
 assert.match(old.ui.card(),/Abre PokePulse\.exe del paquete actual de Windows/)
 assert.match(old.ui.card(),/Iniciar con PokeMMO/)
 assert.match(old.ui.card(),/lectura de pantalla de BattleLens solo comienza al pulsar Iniciar lectura/)
 assert.equal(old.input('enabled').disabled,true)
 old.change('enabled',true)
 old.focus()
 assert.deepEqual(old.requests,[['GET',undefined]])

 const current=fixture()
 assert.equal(current.ui.start(),false)
 assert.equal(current.ui.start(),false)
 await settle()
 assert.deepEqual(current.requests,[['GET',undefined]])
 assert.deepEqual(current.routes,[])
 for(const key of fields){
  assert.equal(current.input(key).disabled,false)
  assert.equal(current.input(key).checked,defaults[key])
 }
 assert.match(current.ui.card(),/Automatic launch is off/)
 current.change('enabled',true,false)
 assert.deepEqual(current.requests,[['GET',undefined]])
 current.change('enabled',true)
 assert.equal(current.input('enabled').disabled,true)
 current.change('preventDuplicates',false)
 await settle()
 assert.deepEqual(current.requests,[['GET',undefined],['POST','enabled=1']])
 assert.match(current.ui.card(),/Automatic launch is on/)
 for(const key of ['closeWithGame','startMinimized','openBattleLens','preventDuplicates']){
  current.change(key,!defaults[key])
  await settle()
  assert.equal(current.requests.at(-1)[1],key+'='+Number(!defaults[key]))
 }
 current.preferences.enabled=false // A second PokePulse window turned launch off.
 current.change('openBattleLens',false)
 await settle()
 assert.equal(current.requests.at(-1)[1],'openBattleLens=0')
 assert.equal(current.input('enabled').checked,false)
 current.preferences.openBattleLens=true
 current.focus()
 await settle()
 assert.equal(current.input('openBattleLens').checked,true)
 current.setStatus(409)
 current.change('enabled',true)
 await settle()
 assert.equal(current.input('enabled').checked,false)
 assert.match(current.ui.card(),/Windows could not confirm the change/)
 current.setStatus(200)
 current.retry()
 await settle()
 assert.deepEqual(current.requests.at(-1),['GET',undefined])
 assert.equal(current.input('enabled').disabled,false)

 const offline=fixture({responseStatus:0})
 offline.ui.start()
 await settle()
 assert.match(offline.ui.card(),/Launcher unavailable/)
 assert.equal(offline.input('enabled').disabled,true)

 for(const view of [0,1]){
  const automatic=fixture({hash:`#startup=${nonce}&battle=${view}`,historyState:{other:'state'}})
  assert.equal(automatic.document.title,'PokePulse Startup '+nonce)
  assert.equal(automatic.replacements[0].path,automatic.location.pathname)
  assert.equal(automatic.replacements[0].next.pokePulseAutoWindow,true)
  assert.equal(automatic.replacements[0].next.other,'state')
  automatic.timers.find(timer=>timer.ms===20000).fn()
  assert.equal(automatic.document.title,'PokePulse')
  assert.equal(automatic.ui.start(),true)
  assert.deepEqual(automatic.routes,view?['live','BattleLens']:[])
  assert.equal(automatic.close(),false)
  const dialog={open:true}
  const field={isConnected:true,matches:()=>true,closest:()=>dialog.open?null:dialog}
  automatic.edit(field)
  assert.equal(automatic.close(),true)
  dialog.open=false
  assert.equal(automatic.close(),false)
  automatic.battle.dirty=true
  assert.equal(automatic.close(),true)
  automatic.battle.saved=true
  assert.equal(automatic.close(),false)
 }
 const fallback=fixture({hash:'#battle'})
 assert.equal(fallback.ui.start(),true)
 assert.deepEqual(fallback.routes,['live','BattleLens'])
 assert.equal(fallback.replacements[0].next.pokePulseAutoWindow,undefined)
 fallback.battle.dirty=true
 assert.equal(fallback.close(),false)
 const reload=fixture({historyState:{pokePulseAutoWindow:true}})
 assert.equal(reload.ui.start(),true)
 assert.deepEqual(reload.routes,[])
 reload.battle.dirty=true
 assert.equal(reload.close(),true)
 const malformed=fixture({hash:'#startup=bad&battle=1'})
 assert.equal(malformed.ui.start(),false)
 assert.deepEqual(malformed.replacements,[])
 assert.deepEqual(malformed.routes,[])
 const legacy=fixture({launcherRoute:'project065',hash:'#battle'})
 assert.equal(legacy.ui.start(),false)
 assert.deepEqual(legacy.requests,[])
 assert.deepEqual(legacy.routes,[])
 console.log('Auto-launch settings, locale, launcher consent, and window protection passed')
}

check().catch(error=>{console.error(error);process.exitCode=1})
