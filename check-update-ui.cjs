// Run the same updater code with a test-only browser and GitHub fixture.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync('updates.js','utf8')
const host='http://127.0.0.1:50665', session='0'.repeat(32)
const latest='https://api.github.com/repos/tntkachingg/PokePulse/releases/latest'
const versionKey='pokepulse-last-running-version'
// Simulate a second window, a retry after a lock, a missed response, and launcher restart.
async function checkInstallRecovery(){
 for(const mode of ['stale','lost','unavailable','transient','attached','partial','lock','recovery','normal','recheck','handoff','older','restart-lock']){
  const tag='V5.6',current='V2.1',hash='a'.repeat(64)
  let version=mode==='stale'?tag:current,posts=0,probes=0,reads=0,reloads=0,connection=true
  const fields={updateNotice:{},sidebarUpdate:{},settingsUpdate:{}}
  const data=new Map()
  const state={autoInstall:false,updateAlerts:true,language:'en'}
  const c=vm.createContext({state,icons:{},canSave:true,AbortController,clearTimeout(){},setInterval(){},setTimeout(fn,d){if(d<=3000)queueMicrotask(fn)},
   location:{origin:host,pathname:'/pokepulse/'+session+'/',reload(){reloads++}},
   $:id=>fields[id]||null,dialog(){},toast(){},esc:String,ic:()=>'',sq:()=>'',btn:n=>n,helpText:a=>a,save(){},
   localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},
   fetch:async(url,opt)=>{
    if(url===latest){
     reads++
     const names=mode==='partial'?['PokePulse.html']:['PokePulse.html','PokePulse-Windows.zip','PokePulse-Portable.zip']
     return {ok:true,json:async()=>({tag_name:tag,draft:false,prerelease:false,assets:names.map(name=>({name,size:1234,state:'uploaded',digest:'sha256:'+hash,browser_download_url:'https://github.com/tntkachingg/PokePulse/releases/download/'+tag+'/'+name}))})}
    }
    if(url==='./package'){
     probes++
     if(!connection||mode==='unavailable'||(mode==='transient'&&probes===1))throw Error('offline')
     if(mode==='recheck'&&probes===2)version=tag
     if(mode==='attached'&&probes>=3)version=tag
     const status=mode==='attached'&&version!==tag?'installing':
      (mode==='lock'||mode==='restart-lock')&&posts===1?'locked':mode==='recovery'&&posts>0?'recovery':'idle'
     return {ok:true,json:async()=>({edition:'windows',version,status})}
    }
    assert.equal(url,'./install/'+tag)
    assert.equal(opt.headers['X-PokePulse-Update'],hash)
    posts++
    if(['handoff','older','restart-lock'].includes(mode)&&posts===1){
     connection=false
     return {status:202}
    }
    if((mode==='lock'||mode==='recovery')&&posts===1)return {status:202}
    version=tag
    if(mode==='lost')throw Error('restart interrupted POST')
    return {status:202}
   }})
  const run=code=>vm.runInContext(code,c)
  run(source.replace(/^const appVersion=.*$/m,"const appVersion='V2.1'"))
  await run('checkUpdates(true)')
  await new Promise(resolve=>setImmediate(resolve))
  if(mode==='unavailable'||mode==='partial'){
   assert.equal(posts,0)
   assert.doesNotMatch(run('updateContent()'),/download href|Install Windows update/i)
   assert.match(run('updateContent()'),/Try again|Reconnect|check again/i)
   continue
  }
  if(!['stale','attached'].includes(mode)){
   assert.match(run('updateContent()'),/Install Windows update/)
   assert.doesNotMatch(run('updateContent()'),/download href/)
   await Promise.all([run('installUpdate()'),run('installUpdate()')])
   if(['handoff','older','restart-lock'].includes(mode)){
    assert.match(run('updateContent()'),/Verify installed version/)
    assert.match(run('updateContent()'),/reopen PokePulse.exe/)
    assert.doesNotMatch(run('updateContent()'),/Retry installation|Install Windows update/)
    assert.match(fields.updateNotice.innerHTML,/Verify the installed version/)
    await run('installUpdate()')
    await run('checkUpdates(true)')
    assert.equal(posts,1)
    assert.equal(reads,1)
    assert.match(run('updateContent()'),/Verify installed version/)
    connection=true
    if(mode==='handoff')version=tag
    await Promise.all([run('verifyUpdate()'),run('verifyUpdate()')])
    assert.equal(posts,1)
    assert.equal(reads,1)
    if(mode==='older'||mode==='restart-lock'){
     assert.match(run('updateContent()'),mode==='older'?/earlier version/:/holding a package file/)
     assert.match(run('updateContent()'),/Retry installation/)
     await run('installUpdate()')
    }
   }
   if(mode==='recovery'){
    assert.match(run('updateContent()'),/could not restore every package file/)
    assert.doesNotMatch(run('updateContent()'),/Retry installation|Install Windows update/)
    await run('installUpdate()')
    assert.equal(posts,1)
    continue
   }
   if(mode==='lock'){
    assert.match(run('updateContent()'),/holding a package file/)
    await run('installUpdate()')
   }
  }
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(posts,['stale','attached','recheck'].includes(mode)?0:['lock','older','restart-lock'].includes(mode)?2:1,mode)
  assert.match(run('updateContent()'),/Reload now/,mode)
  assert.match(fields.updateNotice.innerHTML,/Reload now/,mode)
  assert.equal(reloads,0)
  const oldReads=reads
  await run('checkUpdates(true)')
  assert.equal(reads,oldReads,mode)
  await run('reloadUpdate()')
  assert.equal(reloads,1,mode)
 }
 console.log('Updater recovered from locked files, a lost response, missing assets, stale pages and concurrent installs')
}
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
    if(options.autoDisabledDuringProbe&&packageReads===2)saved.autoInstall=false
    if(options.alreadyAttemptedDuringProbe&&packageReads===2)saved.autoInstallAttempt=tag.toLowerCase()
    if(edition==='legacy')return {status:404}
    if(!posts.length||[403,404,502].includes(options.status))return {ok:true,json:async()=>({edition,version:run('appVersion'),status:'idle'})}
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
 if(options.autoDisabledDuringProbe||options.alreadyAttemptedDuringProbe){
  assert.equal(posts.length,0)
  assertPrompts(true)
  await run('installUpdate(false)')
 }
 assert.deepEqual(posts,[(edition==='windows'?'3':'2').repeat(64)])
 assert.deepEqual(saved.team,[286])
 assert.equal(saved.notes.p,'private')
 assert.equal(saved.timers[0].name,'A')
 assert.equal(saved.language,'es')
 assert.equal(reloads,0)
 if([404,502].includes(options.status)){
  assert.match(run('updateContent()'),/Verify installed version/)
  assert.doesNotMatch(run('updateContent()'),/Retry installation/)
  await run('verifyUpdate()')
  assert.match(run('updateContent()'),/earlier version/)
  assert.equal(posts.length,1)
  assert.equal(releaseReads,1)
  assertPrompts(true)
 }else if(options.locked||options.status===403){
  assert.match(run('updateContent()'),options.locked?/holding a package file/:/declined the update request/)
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
 const v24=await changelog({version:'V2.4',previous:'V2.3',launcherVersion:'V2.4.0'})
 assert.match(v24.html,/Team Vault/)
 assert.match(v24.html,/PP-T1/)
 assert.match(v24.html,/DexLens.*RouteLens.*TrainingLens/)
 v24.translate()
 assert.match(v24.html,/capturas/)
 v24.dismiss()
 assert.equal(v24.html,'')
 const v23=await changelog({version:'V2.3',previous:'V2.2.1',launcherVersion:'V2.3.0'})
 assert.match(v23.html,/Play PokeMMO/)
 assert.match(v23.html,/Legal & FAQ/)
 assert.match(v23.html,/BattleLens is now in Lens Gallery and recovers from temporary connection problems/)
 assert.match(v23.html,/verify an update/)
 v23.translate()
 assert.match(v23.html,/preguntas frecuentes/)
 v23.dismiss()
 const patch=await changelog({version:'V2.2.1',previous:'V2.2',launcherVersion:'V2.2.1'})
 assert.match(patch.html,/Report a bug/)
 patch.translate()
 assert.match(patch.html,/Informar de un error/)
 patch.dismiss()
 assert.equal(patch.html,'')
 const v22=await changelog({version:'V2.2',previous:'V2.1',launcherVersion:'V2.2.0'})
 assert.match(v22.html,/Five new interface languages/)
 v22.translate()
 assert.match(v22.html,/cinco nuevos idiomas/)
 v22.dismiss()
 assert.equal(v22.html,'')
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
 await scenario('windows',{autoDisabledDuringProbe:true})
 await scenario('windows',{alreadyAttemptedDuringProbe:true})
 await scenario('portable',{locked:true})
 await scenario('portable',{status:409})
 await scenario('portable',{status:403})
 await scenario('windows',{status:404})
 await scenario('windows',{status:502})
 await checkInstallRecovery()
 await checkChangelog()
 console.log('Updater UI passed launch and daily checks, tutorial deferral, edition selection, opt-out, legacy, handoff, reload, failure notices, browser data preservation and one-time bilingual release notes')
})().catch(e=>{console.error(e);process.exitCode=1})
