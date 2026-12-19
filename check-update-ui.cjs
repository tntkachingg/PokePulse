// Run the same updater code with a test-only browser and GitHub fixture.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('updates.js','utf8')
const host='http://127.0.0.1:50665', session='0'.repeat(32)
const latest='https://api.github.com/repos/tntkachingg/PokePulse/releases/latest'
const versionKey='pokepulse-last-running-version'
async function scenario(edition,options={}){
 const tag='V4.12.3', posts=[],files=['PokePulse.html','PokePulse-Portable.zip','PokePulse-Windows.zip']
 const result={tag_name:tag,draft:false,prerelease:false,assets:files.map((name,i)=>({
  name,size:100,state:'uploaded',digest:'sha256:'+String(i+1).repeat(64),
  browser_download_url:'https://github.com/tntkachingg/PokePulse/releases/download/'+tag+'/'+name
 }))}
 let reads=0,releaseReads=0,packageReads=0,dialogs=0,reloads=0,offline=!!options.offline,scheduled
 let saved={team:[25,65],notes:{p:'private'},timers:[{name:'A'}],language:'es'}
 const preferences=new Map()
 const state={updateChecked:Date.now(),updateAlerts:options.alerts!==false,autoInstall:options.auto!==false}
 if(offline)state.availableTag=tag
 const path=`/${edition==='legacy-route'?'project065':'pokepulse'}/${session}/`
 const fields={updateNotice:{},sidebarUpdate:{},settingsUpdate:{},tutorial:{open:!!options.tutorial}}
 const c=vm.createContext({
  location:{origin:edition==='web'?'file://':host,pathname:path,reload(){reloads++}},
  state,icons:{},canSave:true,AbortController,clearTimeout(){},setInterval(fn){scheduled=fn},setTimeout(fn,ms){if(ms===2000)queueMicrotask(fn)},
  $:id=>fields[id]||null,dialog(){dialogs++},toast(){},esc:String,ic:()=>'',sq:()=>'',btn:n=>n,helpText:a=>a,
  save(){throw Error('must not overwrite another tab')},
  localStorage:{getItem(k){return k==='project065-v1'?JSON.stringify(saved):preferences.get(k)||null},setItem(k,v){if(k==='project065-v1')saved=JSON.parse(v);else preferences.set(k,v)}},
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
   if(visible){
    assert.match(button.innerHTML,/<span class="furretPeek" aria-hidden="true">/)
    assert.match(button.innerHTML,/<svg class="updateFurret"/)
   }else assert.equal(button.innerHTML,'')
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
async function changelog({version='V1.3.0',previous,attempt,tag,launcherVersion,language='en',edition='windows',storage}={}){
 const saved=storage||new Map()
 if(previous)saved.set(versionKey,previous)
 let html='',dismiss,packageReads=0,releaseReads=0,focuses=0
 const view={
  insertAdjacentHTML(position,content){
   assert.equal(position,'afterbegin')
   html=content
   fields.releaseNotes={lang:content.match(/ lang="(en|es)"/)[1],remove(){delete fields.releaseNotes;html=''}}
  },
  querySelector(selector){assert.equal(selector,'h1');return {hasAttribute:()=>false,focus(){focuses++}}}
 }
 const fields={view,updateNotice:{},dismissReleaseNotes:{addEventListener(event,fn){assert.equal(event,'click');dismiss=fn}}}
 const state={language,updateAlerts:false,autoInstallAttempt:attempt,availableTag:tag}
 const c=vm.createContext({
  state,icons:{},canSave:true,AbortController,setInterval(){},setTimeout(){},clearTimeout(){},
  location:{origin:edition==='web'?'file://':host,pathname:`/pokepulse/${session}/`},
  $:id=>fields[id]||null,esc:String,ic:()=>'',btn:n=>n,helpText:(en,es)=>state.language==='es'?es:en,
  localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},
  fetch:async url=>{
   if(url===latest){releaseReads++;throw Error('network unavailable')}
   assert.equal(url,'./package');packageReads++
   return {ok:true,json:async()=>({edition,version:launcherVersion||version,status:'idle'})}
  }
 })
 const run=code=>vm.runInContext(code,c)
 run(source.replace(/^const appVersion=.*$/m,`const appVersion='${version}'`))
 await run('startUpdateChecks()')
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(releaseReads,0)
 return {get html(){return html},get focuses(){return focuses},packageReads,saved,dismiss:()=>dismiss(),translate(){state.language='es';run('refreshUpdates()')}}
}
async function checkChangelog(){
 const v21=await changelog({version:'V2.1',previous:'V2.0',launcherVersion:'V2.1.0'})
 assert.match(v21.html,/sidebar heading/)
 v21.translate()
 assert.match(v21.html,/barra lateral/)
 v21.dismiss()
 assert.equal(v21.html,'')
 const v2=await changelog({version:'V2.0',previous:'V1.3',launcherVersion:'V2.0.0'})
 assert.match(v2.html,/PulseVision/)
 v2.translate()
 assert.match(v2.html,/Novedades de/)
 v2.dismiss()
 assert.equal(v2.html,'')
 const release=await changelog({version:'V1.3',attempt:'V1.3',launcherVersion:'V1.3.0'})
 assert.match(release.html,/What’s new in PokePulse V1\.3/)
 assert.match(release.html,/StratDex/)
 assert.equal((await changelog({version:'V1.4',previous:'V1.3'})).html,'')
 const places=await changelog({version:'V1.3.1',previous:'V1.3',attempt:'V1.3.1'})
 assert.match(places.html,/Search Locations/)
 assert.doesNotMatch(places.html,/ThreatLens/)
 const fresh=await changelog()
 assert.equal(fresh.html,'');assert.equal(fresh.packageReads,0);assert.equal(fresh.saved.get(versionKey),'V1.3.0')
 const available=await changelog({tag:'V1.3.0'})
 assert.equal(available.html,'');assert.equal(available.packageReads,0)
 const failed=await changelog({version:'V1.2.1',attempt:'V1.3.0'})
 assert.equal(failed.html,'');assert.equal(failed.packageReads,0)
 const mismatch=await changelog({attempt:'V1.3.0',launcherVersion:'V1.2.1'})
 assert.equal(mismatch.html,'');assert.equal(mismatch.packageReads,1);assert.equal(mismatch.saved.has(versionKey),false)
 const upgraded=await changelog({attempt:'v1.3',edition:'portable'})
 assert.match(upgraded.html,/What’s new in PokePulse V1\.3\.0/)
 assert.match(upgraded.html,/aria-labelledby="releaseNotesTitle"/)
 assert.match(upgraded.html,/<button type="button"[^>]*>Dismiss<\/button>/)
 for(const feature of [/turns/,/ThreatLens/,/damage ranges/,/tutorial/])assert.match(upgraded.html,feature)
 assert.equal(upgraded.packageReads,1)
 upgraded.translate()
 assert.match(upgraded.html,/lang="es"/)
 assert.match(upgraded.html,/Novedades de PokePulse V1\.3\.0/)
 assert.match(upgraded.html,/>Cerrar<\/button>/)
 upgraded.dismiss()
 assert.equal(upgraded.html,'');assert.equal(upgraded.focuses,1)
 upgraded.translate();assert.equal(upgraded.html,'')
 const reopened=await changelog({attempt:'V1.3.0',storage:upgraded.saved})
 assert.equal(reopened.html,'');assert.equal(reopened.packageReads,0)
 const dev=await changelog({version:'V1.2.1',previous:'V1.1',attempt:'V1.2.1'})
 assert.equal(dev.html,'');assert.equal(dev.saved.get(versionKey),'V1.2.1')
 const next=await changelog({version:'V1.3.0',storage:dev.saved,edition:'web',language:'es'})
 assert.match(next.html,/Novedades de PokePulse V1\.3\.0/)
 assert.equal(next.packageReads,0)
 const downgrade=await changelog({version:'V1.2.1',storage:next.saved})
 assert.equal(downgrade.html,'');assert.equal(downgrade.saved.get(versionKey),'V1.3.0')
 const secondLaunch=await changelog({storage:next.saved})
 assert.equal(secondLaunch.html,'')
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
 await checkChangelog()
 console.log('Updater UI passed launch and daily checks, tutorial deferral, edition selection, opt-out, legacy, handoff, reload, failure notices, browser data preservation and one-time bilingual release notes')
})().catch(e=>{console.error(e);process.exitCode=1})
