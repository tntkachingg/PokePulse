const Pulse=(()=>{
 const t=helpText
 Object.assign(icons,{home:'M3 10l9-7 9 7v10h-6v-7H9v7H3z',box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M8 5l9 4',route:'M5 16a3 3 0 1 0 .001 0M19 2a3 3 0 1 0 .001 0M8 19h9a4 4 0 1 0 0-8H7a3 3 0 0 1 0-6h9',egg:'M4 14C4 9 8 2 12 2s8 7 8 12a8 8 0 0 1-16 0M5 11l5 3 5-5 4 3',market:'M4 10v10h16V10M2 8l3-5h14l3 5Q21 14 15 9Q12 14 9 9Q3 14 2 8M10 20v-6h5v6',vision:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M2 12h20M9 8l3-2 3 2m0 8-3 2-3-2',window:'M2 4h20v16H2zM12 11h7v6h-7z'})
 const panels=['Journey','ShinyLens','Team planner','MarketLens','BoxLens','BreedingLens']
 const routes=Object.assign({},...Object.values(navs),{Settings:'settings'})
 const labels={Journey:['Journey','Viaje'],'Team planner':['Team planner','Planificador'],Dashboard:['Dashboard','Panel']}
 const label=k=>labels[k]?t(...labels[k]):translate(k)
 const navButton=(k,text=label(k))=>btn(esc(text),'go:'+k,routes[k],'chip')
 const guides={
  Journey:{map:['Map','GPS','Mapa'],story:['Badges','Story','Medallas','Historia'],quests:['Quests','Misiones'],dex:['Living Dex','OT','Collection optimizer'],hidden:['Hidden items','Objetos ocultos']},
  BattleLens:{strategy:['Strategy','Switches','Speed tracker','Estrategia','Sweeper','Boss prep'],history:['Replay','Historial','Battle history'],threats:['Threats','ThreatLens'],damage:['Damage','Daño']},
  BoxLens:{inventory:['Inventory','Party','IVs','EVs','Inventario'],build:['Training plan','Build checklist','EV routes'],cost:['Team costs','Coste del equipo']},
  MarketLens:{prices:['GTL','Precios','Prices'],gym:['Gym reruns','Gimnasios'],profit:['Profit','Beneficio'],farming:['Farming','Farmeo','FarmLens'],berries:['Berries','Berry plots','Bayas'],portfolio:['Portfolio','Cartera'],pickup:['Pickup','Recogida']}
 }
 function jump(code){
  const [target,sub,...fields]=code.split(':')
  if(!Object.hasOwn(guides,target)||!Object.hasOwn(guides[target],sub))return
  if(target==='Journey')Journey.selectSection(sub)
  if(target==='BoxLens')BoxLens.openSection(sub,fields.join(':'))
  if(target==='MarketLens')MarketLens.openSection(sub,fields.join(':'))
  if(target==='BattleLens'){
   BL.restoreTab(sub)
   if(sub==='history')BHistory.selectEntry(fields[0])
  }
  go(target)
 }
 let overlay=null,drag='',editing=false,started=Date.now(),playStart=0,backupDue=0,lastAuto=0,ready=false,focusDay=''
 function profileName(id){
  if(id===profileId)return state.name
  try{
   const saved=localStorage.getItem('project065-v1'+(id?'-'+id:''))||(!id&&localStorage.getItem(oldKey+'-v1'))
   return JSON.parse(saved)?.name||'Trainer'
  }catch{return 'Trainer'}
 }
 function cleanV2(input){
  if(input===undefined)return {}
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('invalid profile')
  const clean=JSON.parse(JSON.stringify(input),(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v)
  const out={}
  for(const name of ['box','breeding','journey','market','vision','shiny','home']){
   if(!Object.hasOwn(clean,name))continue
   if(!clean[name]||typeof clean[name]!=='object'||Array.isArray(clean[name]))throw Error('invalid section')
   out[name]=clean[name]
  }
  if(clean.expedition)out.expedition=Expedition.clean(clean.expedition)
  if(clean.vault)out.vault=Vault.clean(clean.vault)
  if(clean.sounds)out.sounds=SoundDesk.clean(clean.sounds)
  if(out.shiny)ShinyLens.validate(out.shiny)
  out.tourSeen=seenGuides(clean.tourSeen)
  out.collapsedNav=navClosed(clean.collapsedNav)
  out.privatePresence=clean.privatePresence===true
  return out
 }
 function config(){
  state.v2??={}
  const h=state.v2.home??={}
  h.order=uniq([...(Array.isArray(h.order)?h.order:[]).filter(n=>panels.includes(n)),...panels])
  if(!Array.isArray(h.hidden))h.hidden=[]
  if(!Array.isArray(h.done))h.done=[]
  if(!Array.isArray(h.sessions))h.sessions=[]
  else if(!h.sessions.every(x=>x&&Number.isFinite(x.at)&&Number.isSafeInteger(x.n)&&x.n>=0))h.sessions=[]
  if(!Number.isSafeInteger(h.seconds)||h.seconds<0)h.seconds=0
  if(!h.keys||typeof h.keys!=='object'||Array.isArray(h.keys))h.keys={Dashboard:'1',BattleLens:'2',ShinyLens:'3',Journey:'4',PulseVision:'5'}
  return h
 }
 function checkImport(b){
  const current=state.v2
  try{
   state.v2=b.v2;config()
   Journey.summary();BoxLens.summary();MarketLens.summary();BreedingLens.summary()
   if(state.v2.shiny)ShinyLens.summary()
  }finally{state.v2=current}
 }
 function init(){
  if(!state.v2||typeof state.v2!=='object'||Array.isArray(state.v2))state.v2={}
  config()
  ready=true
  if(typeof indexedDB!=='undefined'){
   SoundDesk.load().catch(()=>{})
   const old=localStorageSafe(profileKey)||(!profileId&&localStorageSafe(oldKey+'-v1'))
   if(old&&returningTrainer)snapshot(backup().data,'startup').catch(()=>{})
  }
 }
 function localStorageSafe(key){try{return localStorage.getItem(key)}catch{return null}}
 function backup(){
  let data
  try{data=JSON.parse(profileForSave())}catch{data=JSON.parse(JSON.stringify(state))}
  data.desktopAlerts=false
  return {pokepulse:1,data}
 }
 // Keep snapshots separate from the limited browser preferences store.
 async function store(mode,task){
  const db=await new Promise((resolve,reject)=>{
   const request=indexedDB.open('PokePulseLocal',1)
   request.onupgradeneeded=()=>request.result.createObjectStore('snapshots')
   request.onerror=()=>reject(request.error)
   request.onsuccess=()=>resolve(request.result)
  })
  try{
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction('snapshots',mode)
    const req=task(tx.objectStore('snapshots'))
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error)
    tx.onerror=()=>reject(tx.error)
   })
  }finally{db.close()}
 }
 const loadKey=k=>store('readonly',s=>s.get(profileKey+k))
 async function updateKey(k,change){
  let value
  await store('readwrite',s=>{
   const key=profileKey+k,req=s.get(key)
   req.onsuccess=()=>{
    const next=change(req.result)
    value=next===undefined?req.result:next
    if(next!==undefined)s.put(next,key)
   }
   return req
  })
  return value
 }
 async function snapshot(data,reason){
  if(typeof indexedDB==='undefined')return
  const entry={at:Date.now(),doc:JSON.stringify({pokepulse:1,data:{...data,desktopAlerts:false}}),reason}
  await updateKey(':history',saved=>{
   const prev=Array.isArray(saved)?saved:[]
   if(prev[0]?.doc!==entry.doc)return [entry,...prev].slice(0,5)
  })
  lastAuto=Date.now()
 }
 function scheduleBackup(){
  if(!ready||typeof indexedDB==='undefined'||backupDue)return
  backupDue=Math.max(Date.now()+15000,lastAuto+300000)
 }
 function beforeRestore(){
  if(PulseVision.running)PulseVision.stop()
  if(state.v2?.shiny)ShinyLens.checkpoint()
  snapshot(backup().data,'restore').catch(()=>{})
  playStart=0
  ShinyLens.reset()
  SoundDesk.silence()
 }
 async function snapshots(){
  try{
   const list=await loadKey(':history')||[]
   dialog(t('Local recovery','Recuperación local'),`<p>${t('The last five snapshots for this character stay in this browser. Restoring one replaces this character’s data. Export a copy before clearing browser data.','Las últimas cinco copias se guardan aquí. Restaurar una reemplaza los datos del personaje. Exporta una copia antes de borrar los datos del navegador.')}</p>`+list.map((r,i)=>`<div class="between"><span>${esc(new Date(r.at).toLocaleString())}</span><div class="wrap"><button class="chip" data-pp-download="${i}">${t('Export','Exportar')}</button><button class="chip" data-pp-revert="${i}">${t('Restore','Restaurar')}</button></div></div>`).join('')+(list.length?'':`<p>${t('No snapshots yet.','Sin copias todavía.')}</p>`))
   $('modal').querySelectorAll('[data-pp-download]').forEach(b=>b.onclick=()=>exportJSON('PokePulse-backup.json',JSON.parse(list[b.dataset.ppDownload].doc)))
   $('modal').querySelectorAll('[data-pp-revert]').forEach(b=>b.onclick=()=>{const doc=list[b.dataset.ppRevert].doc;$('modal').close();restore(new Blob([doc]),true)})
  }catch{toast(t('Local recovery unavailable. Use Export.','Recuperación no disponible. Usa Exportar.'))}
 }
 function playSeconds(){return playStart?Math.max(0,Math.floor((Date.now()-playStart)/1000)):0}
 function stopPlay(){
  const h=config(),n=playSeconds()
  const recap=typeof Insights==='undefined'?null:Insights.finish(playStart)
  if(playStart&&(n>0||recap)){h.seconds+=n;h.sessions.unshift({at:playStart,n,...(recap?{recap}:{})});h.sessions.length=Math.min(60,h.sessions.length)}
  playStart=0;save();return recap
 }
 const time=n=>[Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')
 function switchTo(newId){
  try{
   const index=readCharacters()
   let name
   if(newId==='new'){
    name=$('ppName')?.value.trim().slice(0,32)
    if(!name)return toast(t('Enter a character name.','Escribe un nombre.'))
    if(index.ids.some(i=>displayNorm(name)===displayNorm(profileName(i))))return toast(t('Choose a unique name.','Elige otro nombre.'))
    if(!confirm(t('Create this character and reload? Finish any unsaved battle first.','¿Crear el personaje y recargar? Guarda primero los combates.')))return
   }else if(!index.ids.includes(newId)||newId===profileId||!confirm(t('Switch character and reload? Finish any unsaved battle first.','¿Cambiar de personaje y recargar? Guarda primero los combates.')))return
   stopPlay()
   if(!canSave)throw Error()
   const latest=readCharacters()
   let created
   if(name){
    if(latest.ids.some(i=>displayNorm(name)===displayNorm(profileName(i))))return toast(t('Choose a unique name.','Elige otro nombre.'))
    newId=Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('')
    const key='project065-v1-'+newId
    if(latest.ids.includes(newId)||localStorage.getItem(key)!==null)throw Error()
    localStorage.setItem(key,JSON.stringify({...JSON.parse(newCharacterDefaults),name,language:state.language,theme:state.theme,accent:state.accent,tutorialSeen:true,ignoreHelp:state.ignoreHelp}))
    created=key
    latest.ids.push(newId)
   }else if(!latest.ids.includes(newId))throw Error()
   try{localStorage.setItem(profileIndex,JSON.stringify({...latest,active:newId}))}
   catch(e){if(created)try{localStorage.removeItem(created)}catch{}throw e}
   location.reload()
  }catch{toast(t('Could not switch. Check browser storage.','No se pudo cambiar. Revisa el almacenamiento.'))}
 }
 function settings(){
  const h=config(),keys=['Dashboard','Journey','PulseVision','BattleLens','BoxLens','ShinyLens','MarketLens','BreedingLens','Team planner','Wiki','Timers','Locations']
  return card(`<div class="between">${heading('team',t('Characters','Personajes'))}${btn(t('Recovery copies','Copias locales'),'pulse:snapshots','clock','chip')}</div>
   <p>${t('Each character keeps its own teams, tools and timers. Switching reloads the app. Only your open character runs reminders.','Cada personaje tiene sus propios equipos, herramientas y temporizadores. Al cambiar se recarga la aplicación. Solo el personaje abierto envía avisos.')}</p>
   <div class="wrap">${readCharacters().ids.map(i=>btn('<span translate="no">'+esc(profileName(i))+'</span>'+(i===profileId?' ✓':''),'pulse:switch:'+i,'','chip'+(i===profileId?' on':''))).join('')}</div>
   <div class="wrap">${field(t('New character','Nuevo personaje'),'ppName','','text','maxlength="32" autocomplete="off"')}${btn(t('Create and switch','Crear y cambiar'),'pulse:switch:new','plus','btn')}</div>`,'stack')+
   card(`${heading('settings',t('Shortcuts and alerts','Atajos y alertas'))}
    <details><summary>${t('Customize Alt + number shortcuts','Configurar atajos Alt + número')}</summary>
    <div class="pulseFields">${keys.map(k=>select(label(k),'ppKey-'+k,['–','0','1','2','3','4','5','6','7','8','9'],h.keys[k]??'–')).join('')}</div><p>${t('In PokePulse only. Assigning a number moves it from its previous action.','Solo dentro de PokePulse. Al asignar un número se quita de su acción anterior.')}</p></details>
`,'stack')
 }
 function shortcut(e){
  if(!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||!/^\d$/.test(e.key)||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)||e.target?.isContentEditable)return false
  const action=Object.entries(config().keys).find(([k,v])=>e.key===v&&Object.hasOwn(routes,k))
  if(!action)return false
  e.preventDefault();act('go:'+action[0]);return true
 }
 function search(q){
  const query=searchFold(q)
  if(!query||/^\d+$/.test(query))return []
  const res=[],add=(name,k,desc)=>{
   if(typeof name==='string'&&searchFold(name).includes(query))res.push([name,'go:'+k,desc||label(k),searchFold(name)===query])
  }
  for(const k of Object.keys(routes)){
   add(label(k),k,t('Section','Sección'))
   if(translate(k)!==label(k))add(translate(k),k,t('Section','Sección'))
  }
  add('Team Vault','Team planner')
  for(const [name,k] of [['Catch route','DexLens'],['Travel order','RouteLens'],['Training route','TrainingLens'],['Legality check','Team planner'],['Build this team','Team planner'],['Team ratings','Team planner']])add(ppLabel(name),k)
  for(const row of state.v2?.vault?.teams||[])add(row.name,'Team planner','Team Vault')
  add('PP-T1','Team planner')
  if(typeof ppLabel!=='undefined')add(ppLabel('Session recap'),'Dashboard')
  const jumpRow=(name,k,sub,param='')=>{
   if(typeof name==='string'&&searchFold(name).includes(query))res.push([name,'jump:'+k+':'+sub+(param?':'+param:''),label(k),searchFold(name)===query])
  }
  for(const [sub,text] of MarketLens.sectionLabels())jumpRow(text,'MarketLens',sub)
  for(const [k,sections] of Object.entries(guides))for(const [sub,terms] of Object.entries(sections))for(const n of terms)jumpRow(n,k,sub)
  const words={ShinyLens:['Hordes','Shiny hunt','Sweet Scent PP','Hordas'],BreedingLens:['Egg moves','Breeders','Braces','Crianza'],PulseVision:['OCR','Screen reader','Lectura de pantalla'],Settings:['Backups','Characters','Discord','Atajos','Startup','Personajes']}
  for(const [k,terms] of Object.entries(words))for(const n of terms)add(n,k)
  for(const item of state.v2?.market?.prices||[])jumpRow(item.name,'MarketLens','prices',item.name)
  for(const item of state.v2?.market?.trades||[])jumpRow(item.name,'MarketLens','portfolio')
  for(const item of state.v2?.market?.farms||[])jumpRow(item.name,'MarketLens','farming')
  for(const item of state.v2?.market?.plots||[])jumpRow(item.name||item.berry,'MarketLens','berries')
  for(const item of state.v2?.journey?.quests||[])jumpRow(item.title,'Journey','quests')
  for(const tm of state.timers)add(tm.name,'Timers')
  for(const b of state.v2?.box?.entries||[]){
   jumpRow(b.name,'BoxLens','inventory',b.name)
   jumpRow(D[b.species]?.n,'BoxLens','inventory',D[b.species]?.n)
  }
  if(query.length>=3)for(const record of BHistory.searchEntries()){
   const found=record.teams.flat().find(mon=>searchFold(D[mon.id]?.n).includes(query))
   if(found)jumpRow(D[found.id].n+' · '+new Date(record.started).toLocaleDateString(),'BattleLens','history',record.started)
  }
  for(const e of state.v2?.shiny?.history||[])add(D[e.target]?.n,'ShinyLens')
  for(const b of state.v2?.breeding?.inventory||[])add(D[b.species]?.n,'BreedingLens')
  for(const c of state.v2?.shiny?.collection||[])add(D[c.id]?.n,'ShinyLens')
  for(const [k,txt] of Object.entries(state.notes))if(searchFold(txt).includes(query)&&byItem[k])res.push([byItem[k].n,'fullItem:'+k,t('Item note','Nota'),false])
  for(const n of [...calcNames,...guideTabs])if(searchFold(n).includes(query))res.push([n,(calcNames.includes(n)?'calc:':'guide:')+n,t('Tool','Herramienta'),searchFold(n)===query])
  return [...new Map(res.map(r=>[r[0]+r[1],r])).values()].sort((a,b)=>Number(b[3])-Number(a[3]))
 }

 function dateKey(now=new Date()){return [now.getFullYear(),now.getMonth()+1,now.getDate()].join('-')}
 function daily(j,m,b){
  const a=config(),date=dateKey()
  if(a.date!==date){a.date=date;a.done=[]}
  focusDay=date
  const list=[]
  if(m.berryDue)list.push(['berries',t('Check your berry plots','Revisa tus bayas'),'MarketLens'])
  if(m.gymReady)list.push(['gyms',t('Plan a gym rematch','Prepara una revancha'),'MarketLens'])
  if(j.next?.title)list.push(['story',j.next.title,'Journey'])
  if(b.plans>b.ready)list.push(['plan',t('Complete a build step','Completa un paso de preparación'),'BoxLens'])
  if(!state.team.length)list.push(['team',t('Choose a lead for your team','Elige tu primer Pokémon'),'Team planner'])
  const rotation=[['catch',t('Log a new catch','Registra una captura'),'Journey'],['hunt',t('Log five encounters','Registra cinco encuentros'),'ShinyLens'],['practice',t('Review a practice battle','Analiza un combate de práctica'),'BattleLens'],['quote',t('Record a price','Guarda un precio'),'MarketLens']]
  for(let i=0;i<4;i++)list.push(rotation[(i+new Date().getDate())%4])
  return list.slice(0,3).map(([k,name,target])=>`<div class="ppGoal"><label><input type="checkbox" data-pp-done="${k}" ${a.done.includes(k)?'checked':''}><span>${esc(name)}</span></label>${sq('right','go:'+target,label(target))}</div>`).join('')
 }
 function view(){
  const j=Journey.summary(),m=MarketLens.summary(),b=BoxLens.summary(),s=ShinyLens.summary(),g=BreedingLens.summary(),h=config()
  const goals=daily(j,m,b)
  const metrics={
   Journey:[j.region,`${j.badges}/8 ${t('badges','medallas')} · ${j.caught} ${t('caught','capturados')}`],
   ShinyLens:[s.target.n,`${fmt(s.count)} ${t('encounters','encuentros')} · ${s.pp} PP`],
   'Team planner':[`${state.team.length} / 6`,state.team.length?state.team.map(i=>D[i].n).join(' · '):t('Pick your first partner','Elige tu primer compañero')],
   MarketLens:[`${m.observations} ${t('prices','precios')}`,`${m.gymReady} ${t('gyms ready','gimnasios listos')} · ${m.berryDue} ${t('plots due','cultivos pendientes')}`],
   BoxLens:[`${b.owned} ${t('stored','guardados')}`,`${b.ready}/${b.plans} ${t('builds ready','planes listos')}`],
   BreedingLens:[g.species||t('New project','Nuevo proyecto'),`${g.ivCount}×31 · ${g.breeders} ${t('breeders','criadores')}`]
  }
  const draw=(k,i)=>{
   const [big,sub]=metrics[k],hidden=h.hidden.includes(k)
   if(hidden&&!editing)return ''
   const extra=k==='ShinyLens'?pic(s.target,'ppMini'):k==='Team planner'?state.team.slice(0,3).map(i=>pic(D[i],'ppMini')).join(''):''
   return `<section class="card ppTile ${hidden?'ppHidden':''}" data-pp-tile="${esc(k)}" draggable="${editing}">
   <button class="ppTileBody" data-act="go:${esc(k)}"><span class="ppTop">${ic(routes[k])}${label(k)}${ic('right',15)}</span>
   <span class="ppBig"><b>${esc(big)}</b><span>${extra}</span></span><small>${esc(sub)}</small></button>
   ${editing?`<div class="wrap">${sq('left','pulse:left:'+i,t('Move earlier','Mover antes'))}${sq('right','pulse:right:'+i,t('Move later','Mover después'))}${btn(hidden?t('Show','Mostrar'):t('Hide','Ocultar'),'pulse:hide:'+i,'','chip')}</div>`:''}</section>`
  }
  const timers=state.timers.filter(x=>x.until>Date.now()).sort((x,y)=>x.until-y.until)
  return `<div class="stack ppDashboard" translate="no">
  <div class="between">${title(label('Dashboard'))}<div class="wrap">${btn(t('Characters','Personajes'),'go:Settings','team','chip')}${btn(editing?t('Done','Listo'):t('Customize','Personalizar'),'pulse:edit','settings','chip')}</div></div>
  ${typeof GamePresence!=='undefined'&&!h.hidden.includes('Journey')?GamePresence.storySlot():''}
  <div class="pulseSplit ppFirst">
   <section class="card ppBanner"><div class="stack tight"><span class="eyebrow">${esc(state.name)} · PokePulse ${appVersion}</span><h2>${t('Your session','Tu sesión')}</h2>
    <div id="ppSession" class="ppTime">${time(playSeconds())}</div>
    <div class="wrap">${typeof PlayGame==='undefined'?'':PlayGame.button()}${btn(playStart?t('End session','Finalizar sesión'):t('Start play timer','Iniciar cronómetro'),'pulse:play','clock',typeof window.pokePulseGame==='function'?'btn':'btn primary')}${btn(t('Overlay','Ventana'),'pulse:overlay','window','chip')}</div>
    <small>${t('Logged play','Tiempo jugado')} · ${time(h.seconds)} · ${btn(t('History','Historial'),'pulse:stats','','accent')}</small></div>
    <div class="ppArt" aria-hidden="true">${pic(D[state.team[0]||65],'ppHeroMon')}</div></section>
   ${card(heading('check',t('Today’s objectives','Objetivos de hoy'))+goals,'stack tight ppGoals')}
  </div>
  ${editing?`<div class="between info"><span>${t('Drag cards or use the arrows to reorder.','Arrastra las tarjetas o usa las flechas para reordenar.')}</span>${btn(t('Reset','Restablecer'),'pulse:reset','','chip')}</div>`:''}
  <div class="ppTiles">${h.order.map(draw).join('')}</div>
  <div class="between ppQuick"><div class="wrap">${navButton('BattleLens')}${navButton('PulseVision')}${navButton('Locations')}${navButton('Wiki')}</div>
  ${navButton('Timers',timers[0]?timers[0].name+' · '+new Date(timers[0].until).toLocaleTimeString():label('Timers'))}</div></div>`
 }
 function status(){
  const active=PulseVision.running
  const bar=$('ppVisionLight')
  if(bar)bar.hidden=!active
  if($('ppSession'))$('ppSession').textContent=time(playSeconds())
  if($('ppOverlayStatus'))$('ppOverlayStatus').hidden=!overlay||overlay.closed
 }
 function mounted(){
  status()
  const side=$('side'),row=side?.querySelector?.('.navtitle.currentGroup[aria-expanded="false"], .nav.active')
  if(row&&side.clientHeight&&row.offsetTop+row.offsetHeight>side.scrollTop+side.clientHeight)side.scrollTop=row.offsetTop-side.clientHeight*.6
  if(row&&row.offsetTop<side.scrollTop)side.scrollTop=Math.max(0,row.offsetTop-30)
 }
 function tick(){
  ShinyLens.tick();status()
  if(page==='RouteLens')Expedition.tick()
  if(backupDue&&Date.now()>=backupDue){backupDue=0;snapshot(backup().data,'auto').catch(()=>toast(t('Automatic backup unavailable. Export your data in Settings.','No se pudo guardar la copia. Exporta tus datos en Ajustes.')))}
  if(overlay)paintOverlay()
  if(page==='Dashboard'&&focusDay&&focusDay!==dateKey())render()
 }
 function paintOverlay(){
  try{
   if(!overlay||overlay.closed){overlay=null;return}
   const doc=overlay.document,z=ShinyLens.summary()
   const next=state.timers.filter(x=>x.until>Date.now()).sort((a,b)=>a.until-b.until)[0]
   doc.getElementById('ppActive').textContent=time(playSeconds())+' · '+(PulseVision.running?t('Reading','Leyendo'):t('Manual','Manual'))
   doc.getElementById('ppHunt').textContent=z.target.n+'  × '+fmt(z.count)+' · '+z.pp+' PP'
   doc.getElementById('ppNext').textContent=next?next.name+' · '+time(Math.ceil((next.until-Date.now())/1000)):t('No pending timers','Sin temporizadores')
  }catch{overlay=null}
 }
 async function openOverlay(){
  if(overlay&&!overlay.closed){overlay.focus();return}
  try{
   try{overlay=await window.documentPictureInPicture?.requestWindow({width:348,height:235})}catch{}
   overlay??=window.open('about:blank','_blank','popup,width=348,height=235')
   if(!overlay)throw Error()
   const doc=overlay.document
   doc.title='PokePulse'
   doc.body.innerHTML=`<style>body{margin:0;padding:16px;font:14px/1.6 Segoe UI,sans-serif;background:#111423;color:#f6f7ff;font-variant-numeric:tabular-nums}header{display:flex;justify-content:space-between}small{color:#c1b4ff}h2{margin:12px 0 0;font-size:20px}nav{display:flex;gap:6px;margin-top:14px}button{padding:8px;background:#322b54;border:1px solid #655c8d;border-radius:7px;color:white;cursor:pointer;flex:1}button:hover{background:#534893}</style>
   <header><b>PokePulse</b><small id="ppActive"></small></header><h2 id="ppHunt"></h2><div id="ppNext"></div><nav><button>+1</button><button>+3</button><button>+5</button><button>${t('Undo','Deshacer')}</button><button>BattleLens</button></nav>`
   doc.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i===4)BFloat.open();else{ShinyLens.action(['add:1','add:3','add:5','undo'][i]);paintOverlay()}})
   paintOverlay()
  }catch{toast(t('Allow pop-ups to open the overlay.','Permite ventanas emergentes para abrir el panel.'))}
 }
 function move(from,to){
  const h=config()
  if(from===to||from<0||to<0||from>=h.order.length||to>=h.order.length)return
  const item=h.order.splice(from,1)[0];h.order.splice(to,0,item);save();render()
 }
 function action(code){
  const [op,v]=code.split(':'),h=config()
  if(op==='overlay')return openOverlay()
  if(op==='snapshots')return snapshots()
  if(op==='switch')return switchTo(v)
  if(op==='play'){
   if(playStart){
    const elapsed=playSeconds(),recap=stopPlay()
    if(recap){render();return dialog(ppLabel('Session recap')+' · '+time(elapsed),Insights.recap(recap))}
   }else{playStart=Date.now();if(typeof Insights!=='undefined')Insights.start()}
  }
  if(op==='stats')return dialog(t('Session history','Historial de sesiones'),`<p>${t('App open','Aplicación abierta')} · ${time(Math.floor((Date.now()-started)/1000))}</p><p>${t('Total logged play','Tiempo jugado')} · ${time(h.seconds+playSeconds())}</p>`+(typeof Insights!=='undefined'?Insights.archive(h.sessions):h.sessions.map(x=>`<p>${time(Number(x.n))}</p>`).join('')))
  if(op==='edit')editing=!editing
  if(op==='left'||op==='right')return move(+v,+v+(op==='left'?-1:1))
  if(op==='reset'){h.order=[...panels];h.hidden=[]}
  if(op==='hide')toggle(h.hidden,h.order[+v])
  save();render()
 }
 document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-pp-tile]')?.dataset.ppTile;if(!editing||!k)return;drag=k;e.dataTransfer.setData('text/plain',k)})
 document.addEventListener('dragover',e=>{if(editing&&drag&&e.target.closest?.('[data-pp-tile]'))e.preventDefault()})
 document.addEventListener('drop',e=>{
  const k=e.target.closest?.('[data-pp-tile]')?.dataset.ppTile
  if(!editing||!drag||!k)return
  e.preventDefault();const a=config().order;move(a.indexOf(drag),a.indexOf(k));drag=''
 })
 document.addEventListener('dragend',()=>{drag=''})
 document.addEventListener('change',async e=>{
  const el=e.target,h=config()
  if(el.dataset?.ppDone){toggle(h.done,el.dataset.ppDone);return}
  if(el.id==='privatePresence'){state.v2.privatePresence=el.checked;if(el.checked&&typeof GamePresence!=='undefined')GamePresence.masterOff();save();syncDiscord(true)}
  if(el.id?.startsWith('ppKey-')){
   const name=el.id.slice(6)
   if(!Object.hasOwn(routes,name))return
   for(const k in h.keys)if(h.keys[k]===el.value)delete h.keys[k]
   if(/^\d$/.test(el.value))h.keys[name]=el.value
   else delete h.keys[name]
   save();render()
  }

 })
 if(typeof window.addEventListener==='function')window.addEventListener('pagehide',()=>{
  overlay?.close()
  if(state.v2?.shiny&&ShinyLens.summary().active&&ShinyLens.checkpoint())save()
  if(playStart)stopPlay()
 })
 return {init,view,settings,action,search,jump,shortcut,tick,mounted,loadKey,updateKey,sound:(id)=>SoundDesk.play(id),backup,checkImport,restoreData:cleanV2,scheduleBackup,beforeRestore}
})()
