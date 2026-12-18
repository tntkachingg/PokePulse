// Run the same updater code with a test-only browser and GitHub fixture.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('updates.js','utf8')
const host='http://127.0.0.1:50665', session='0'.repeat(32)
const latest='https://api.github.com/repos/tntkachingg/PokePulse/releases/latest'
async function scenario(edition,options={}){
 const tag='V4.12.3', posts=[],files=['PokePulse.html','PokePulse-Portable.zip','PokePulse-Windows.zip']
 const result={tag_name:tag,draft:false,prerelease:false,assets:files.map((name,i)=>({
  name,size:100,state:'uploaded',digest:'sha256:'+String(i+1).repeat(64),
  browser_download_url:'https://github.com/tntkachingg/PokePulse/releases/download/'+tag+'/'+name
 }))}
 let reads=0,releaseReads=0,packageReads=0,dialogs=0,reloads=0,offline=!!options.offline,scheduled
 let saved={team:[25,65],notes:{p:'private'},timers:[{name:'A'}],language:'es'}
 const state={updateChecked:Date.now(),updateAlerts:options.alerts!==false,autoInstall:options.auto!==false}
 if(offline)state.availableTag=tag
 const path=`/${edition==='legacy-route'?'project065':'pokepulse'}/${session}/`
 const furret={id:162},fields={updateNotice:{},sidebarUpdate:{},settingsUpdate:{},tutorial:{open:!!options.tutorial}}
 const c=vm.createContext({
  location:{origin:edition==='web'?'file://':host,pathname:path,reload(){reloads++}},
  state,icons:{},canSave:true,AbortController,clearTimeout(){},setInterval(fn){scheduled=fn},setTimeout(fn,ms){if(ms===2000)queueMicrotask(fn)},
  D:{162:furret},pic(species,css){assert.equal(species,furret);return `<img class="${css}" alt="">`},
  $:id=>fields[id]||null,dialog(){dialogs++},toast(){},esc:String,ic:()=>'',sq:()=>'',btn:n=>n,helpText:a=>a,
  save(){throw Error('must not overwrite another tab')},
  localStorage:{getItem(k){assert.equal(k,'project065-v1');return JSON.stringify(saved)},setItem(k,v){assert.equal(k,'project065-v1');saved=JSON.parse(v)}},
  fetch:async(url,opt)=>{
   assert.equal(opt.credentials,'omit')
   assert.equal(opt.redirect,'error')
   if(url===latest){
    releaseReads++
    if(offline)throw Error('offline')
    return {ok:true,json:async()=>result}
   }
   assert.notEqual(edition,'web')
   if(url==='./package'){
    packageReads++
    if(edition==='legacy')return {status:404}
    if(!posts.length||options.status===502)return {ok:true,json:async()=>({edition,version:run('appVersion'),status:'idle'})}
    if(options.locked)return {ok:true,json:async()=>({edition,version:run('appVersion'),status:'locked'})}
    if(!reads++)throw Error('handoff in progress')
    return {ok:true,json:async()=>({edition,version:tag,status:'idle'})}
   }
   assert.equal(url,'./install/'+tag)
   assert.equal(opt.method,'POST')
   posts.push(opt.headers['X-PokePulse-Update'])
   saved.team=[286]
   return {status:options.status||202}
  }
 })
 const run=code=>vm.runInContext(code,c)
 function assertPrompts(visible){
  for(const id of ['sidebarUpdate','settingsUpdate']){
   const button=fields[id]
   assert.equal(button.hidden,!visible,id)
   if(visible)assert.match(button.innerHTML,/class="updateFurret"/)
  }
 }
 run(source)
 await run('startUpdateChecks()')
 if(options.tutorial){
  assert.equal(releaseReads,0)
  assert.equal(packageReads,0)
  fields.tutorial.open=false
  await run('checkUpdates()')
 }
 await new Promise(resolve=>setImmediate(resolve))
 if(options.alerts===false){
  assert.equal(releaseReads,0);assert.equal(packageReads,0);assert.equal(posts.length,0)
  assertPrompts(false)
  await run('checkUpdates(true)')
  assert.equal(releaseReads,1);assert.equal(posts.length,0);assertPrompts(false)
  return
 }
 assert.equal(releaseReads,1)
 if(options.offline){
  assert.equal(posts.length,0);assert.equal(state.availableTag,tag)
  assert.match(run('updateContent()'),/Try again/)
  assertPrompts(true)
  return
 }
 if(edition.startsWith('legacy')||edition==='web'){
  assert.equal(posts.length,0)
  assertPrompts(true)
  assert.match(run('updateContent()'),edition==='web'?/Download updated HTML/:/Upgrade your Windows launcher/)
  if(edition==='legacy-route')assert.equal(packageReads,0)
  if(edition==='web'){
   await scheduled();assert.equal(releaseReads,1)
   state.updateChecked=Date.now()-run('oneDay')
   await scheduled();assert.equal(releaseReads,2)
   assertPrompts(true)
  }
  return
 }
 if(options.auto===false){
  assert.equal(posts.length,0)
  assertPrompts(true)
  await run('installUpdate(false)')
 }else assert.equal(dialogs,0)
 assert.deepEqual(posts,[(edition==='windows'?'3':'2').repeat(64)])
 assert.deepEqual(saved.team,[286])
 assert.equal(saved.notes.p,'private')
 assert.equal(saved.timers[0].name,'A')
 assert.equal(saved.language,'es')
 assert.equal(reloads,0)
 if(options.locked||options.status===502){
  assert.match(run('updateContent()'),options.locked?/holding a package file/:/Could not confirm/)
  assertPrompts(true)
  offline=true
  await run('checkUpdates(true)')
  assert.match(run('updateContent()'),/Try again/)
  assertPrompts(true)
  assert.equal(saved.availableTag,tag)
  offline=false
  await run('checkUpdates(true)')
  assert.equal(posts.length,1)
  assertPrompts(true)
 }else{
  assert.match(run('updateContent()'),/is installed/)
  assertPrompts(false)
  assert.equal(saved.availableTag,'')
  run('reloadUpdate()')
  assert.equal(reloads,1)
 }
}
;(async()=>{
 for(const ed of ['windows','portable','legacy','legacy-route','web'])await scenario(ed)
 await scenario('windows',{tutorial:true})
 await scenario('windows',{alerts:false})
 await scenario('windows',{offline:true})
 await scenario('windows',{auto:false})
 await scenario('portable',{locked:true})
 await scenario('portable',{status:409})
 await scenario('windows',{status:502})
 console.log('Updater UI passed launch and daily checks, tutorial deferral, edition selection, opt-out, legacy, handoff, reload, failure notices and browser data preservation')
})().catch(e=>{console.error(e);process.exitCode=1})
