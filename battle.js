// BattleLens owns a transient live session and an independent simulator.
icons.battle='M3 3l4 1 13 13-3 3L4 7zM14 21l7-7M3 21l6-6M15 9l5-5M17 4l3-1-1 3M3 14l7 7'
const BL=(()=>{
 const C=BCore,E=BEdit,t=helpText,R=BCapture
 const tabs={live:['Live battle','Combate'],threats:['ThreatLens','ThreatLens'],strategy:['Strategy','Estrategia'],damage:['Damage','Daño'],sim:['Simulator','Simulador'],history:['History','Historial'],settings:['Settings','Ajustes']}
 let tab='live',live=null,sim=null,pin=null,simPair=[0,0],undo=[],revision=0,editing=null
 const current=()=>live??=C.planned(C.create())
 function simulationCopy(){
  const copy=C.clone(current())
  delete copy.pendingHit
  for(const m of copy.teams[1])if(m.prediction)delete m.prediction.tables
  return copy
 }
 const simulation=()=>sim??=simulationCopy()
 const inSim=()=>tab==='sim'
 const model=()=>inSim()?simulation():current()
 const pairFor=b=>b===sim?simPair:(pin||b.active.map(a=>a.find(i=>i>=0)??0))
 const restoreTab=x=>{if(Object.hasOwn(tabs,x))tab=x}
 const name=m=>D[m?.id]?.n||'—'
 const indicator=()=>`<small id="blIndicator" title="${R.label()}"><i class="blStatus ${R.mood()}"></i></small>`
 function miniContent(){
  const b=live
  if(!b||b.ended||(!R.running&&!b.dirty&&!b.sample))return ''
  return `<button class="blMini" data-act="blTab:live" translate="no"><span><i class="blStatus ${R.mood()}"></i>BattleLens · ${t('Turn','Turno')} ${b.turn}</span>${b.active.map((a,s)=>a.map(i=>b.teams[s][i]).filter(Boolean).map(m=>`<span>${pic(D[m.id],'itm')}${esc(name(m))}<b>${m.hpKnown?'':'≈'}${m.hp}%</b></span>`).join('')).join('')}</button>`
 }
 const mini=()=>`<div id="blMini">${miniContent()}</div>`
 function refreshStatus(){
  for(const x of document.querySelectorAll?.('[data-bl-label]')||[])x.textContent=R.label()
  for(const x of document.querySelectorAll?.('.blStatus')||[])x.className='blStatus '+R.mood()
  if($('blIndicator'))$('blIndicator').title=R.label()
  if($('blMini')&&$('blMini').innerHTML!==miniContent())$('blMini').innerHTML=miniContent()
  const toggle=$('blTracking')
  if(toggle&&toggle.dataset.running!==String(R.running))toggle.outerHTML=track()
  BFloat.refresh()
 }
 function mounted(){
  if(page==='BattleLens')R.draw()
  BFloat.refresh()
 }
 function track(){
  return `<button class="btn ${R.running?'':'primary'}" data-act="blTrack" id="blTracking" data-running="${R.running}">${ic(R.running?'x':'scope',16)}${R.running?t('Stop tracking','Parar lectura'):t('Start tracking','Iniciar lectura')}</button>`
 }
 function head(){
  return `<div class="between blHeading"><div class="wrap"><h1>BattleLens</h1>
  <span class="blPill"><i class="blStatus ${R.mood()}"></i><span data-bl-label>${R.label()}</span></span></div>
  <div class="wrap">${btn(t('BattleLens tutorial','Tutorial de BattleLens'),'blHelp','tutorial','chip')}
  ${btn(t('Pop out','Separar'),'blFloat','up','chip')}${track()}</div></div>
  <div class="blNav">${Object.entries(tabs).map(([k,v])=>`<button data-act="blTab:${k}" ${k===tab?'aria-current="page"':''}>${t(...v)}</button>`).join('')}</div>`
 }
 function toolbar(b){
  return `<div class="between"><div class="wrap"><span class="tag">${b.mode} · ${b.doubles?t('Doubles','Dobles'):t('Singles','Individual')}</span><strong>${b.ended?t('Finished','Finalizado'):t('Turn','Turno')+' '+b.turn}</strong>
  ${b.sample?'<span class="tag warn">'+t('Practice','Práctica')+'</span>':''}
  ${!b.ended?btn(t('Next turn','Siguiente turno'),'blNext','right','chip'):''}${undo.length?btn(t('Undo','Deshacer'),'blUndo','left','chip'):''}</div>
  <div class="wrap">${btn(t('New battle','Nuevo combate'),'blNew','plus','chip')}
  ${b.teams.some(a=>a.length)&&!b.sample?btn(t('Finish & save','Terminar y guardar'),'blEnd','check','chip'):''}</div></div>`
 }
 function fields(b){
  const f=b.field,parts=[]
  if(f.weather)parts.push(f.weather+(f.weatherTurns?' · '+f.weatherTurns:''))
  for(const [k,v] of Object.entries(E.labels())){
   if(k!=='weatherTurns'&&f[k])parts.push(v+' · '+f[k])
   for(const s of [0,1])if(f.sides[s][k])parts.push(E.side(s)+' · '+v+' '+f.sides[s][k])
  }
  return `<section class="blField"><div class="wrap">${ic('map',17)}${parts.length?parts.map(x=>'<span class="tag">'+esc(x)+'</span>').join(''):'<small>'+t('No field effects recorded','Sin efectos registrados')+'</small>'}</div>${btn(t('Edit field','Editar campo'),'blField','','chip')}</section>`
 }
 function roster(b,s,calc=false){
  const team=b.teams[s],active=b.active[s],picked=pairFor(b)[s]
  return `<div class="blRoster">${team.map((m,i)=>`<button data-act="${calc?'blSelect':'blSlot'}:${s}:${i}" class="${(calc?picked===i:active.includes(i))?'selected':''} ${m.hp===0?'fainted':''}" title="${esc(name(m))} · ${m.hp}%" aria-label="${esc(name(m))} · ${m.hp}%">${pic(D[m.id])}<i style="width:${m.hp}%"></i></button>`).join('')}
  ${team.length<6?btn('','blAdd:'+s,'plus','blPlus',t('Add Pokémon','Añadir Pokémon')+' · '+E.side(s)):''}
  ${'<span></span>'.repeat(Math.max(0,5-team.length))}</div>`
 }
 function forecast(b,m,x){
  if(b.doubles||!x.pp||!m.hp||V[x.id]?.c==='Status')return ''
  const target=C.active(b,1-m.side)[0]
  if(!target)return ''
  const result=BMath.damage(m,target,x.id,b.field)
  if(!Number.isFinite(result?.min))return ''
  const maxHP=BMath.stats(target)[0]
  return `<span class="blForecast">≈ ${Math.floor(result.min/maxHP*100)}–${Math.ceil(result.max/maxHP*100)}%</span>`
 }
 function fighter(b,s,i){
  const m=b.teams[s][i],p=D[m?.id]
  if(!p)return ''
  const pp=BPP.moves(m)
  return `<article class="blFighter">
  <div class="blFace"><div class="blPortrait">${pic(p,'blSprite')}</div>
  <div class="stack tight"><div class="between"><h2>${esc(p.n)} <small>Lv. ${m.level}</small></h2>${btn(t('Edit','Editar'),'blEdit:'+s+':'+i,'build','chip')}</div>
  <div class="wrap">${typesOf(p)}${m.status?'<b class="warn">'+esc(m.status)+'</b>':''}${!m.hp?'<b class="warn">'+t('Fainted','Debilitado')+'</b>':''}</div>
  <div class="row"><div class="blHealth"><i class="${m.hp<=25?'low':m.hp<=50?'mid':''}" style="width:${m.hp}%"></i></div><b>${!m.hpKnown?'≈':''}${m.hp}%</b></div></div></div>
  <div class="blAttributes"><div><small>${t('Ability','Habilidad')}</small><b>${!m.known.ability&&m.ability?'≈ ':''}${esc(m.ability)||'—'}</b></div><div><small>${t('Item','Objeto')}</small><b>${!m.known.item&&m.item?'≈ ':''}${esc(m.item)||'—'}</b></div><div><small>${t('Speed','Velocidad')}</small><b>${m.assumed?'≈ ':''}${BMath.speed(m,b.field)}</b></div></div>
  ${s&&m.prediction?`<button class="chip" data-act="blCompare:1:${i}">${ic('chart')} ${t('Stat estimates','Estadísticas estimadas')} · ${m.prediction.count} ${t('hits','golpes')}${m.prediction.conflicts?' · '+t('Check conflicting hits','Revisa los golpes en conflicto'):''}</button>`:''}
  <div class="wrap">${m.boosts.map((x,j)=>x?`<b class="${x>0?'mint':'warn'}">${ST[j]} ${x>0?'+':''}${x}</b>`:'').join('')}${Object.entries(m.effects||{}).filter(x=>x[1]).map(([k,v])=>'<span class="tag">'+esc(k)+(v>0?' '+v:'')+'</span>').join('')}</div>
  <div class="blMoves">${pp.map(x=>`<button data-act="blMove:${s}:${i}:${x.id}" class="blMove">${type(V[x.id].t,true)}<span>${m.preset&&!x.observed?'≈ ':''}${esc(V[x.id].n)}<small>${x.uses} ${x.uses===1?t('use','uso'):t('uses','usos')}</small>${forecast(b,m,x)}</span>
  <b class="${x.pp<=2||x.inconsistent?'warn':''}">${x.inconsistent?'! ':''}${C.ppText(x)}<small> PP</small></b></button>`).join('')}
  ${pp.length<4?btn(t('Record move','Registrar movimiento'),'blMove:'+s+':'+i+':0','plus','blRecord'):''}</div></article>`
 }
 function teamView(b,s,calc=false){
  const mons=b.teams[s],indices=calc?[pairFor(b)[s]]:b.active[s]
  return `<section class="card blTeam side${s}"><div class="between"><h3>${E.side(s)} <small>${mons.length}/6</small></h3>
   <div class="wrap">${s===0&&!mons.length&&state.team.length?btn(t('Load planner','Cargar equipo'),'blLoad','team','chip'):''}${mons.length<6?btn(t('Add','Añadir'),'blAdd:'+s,'plus','chip'):''}</div></div>
   ${roster(b,s,calc)}
   ${!mons.length?`<div class="blNoMon">${ic('team',25)}<strong>${s?t('Waiting for an opponent','Esperando rival'):t('Choose your team','Elige tu equipo')}</strong><p>${s?t('Add a known species or read the battle log.','Añade una especie o lee el registro.'):t('Pick a Pokémon or load a saved team.','Elige un Pokémon o carga tu equipo.')}</p></div>`:
    calc?`<div class="between"><strong>${esc(name(mons[indices[0]]))}</strong>${btn(t('Edit set','Editar estrategia'),'blEdit:'+s+':'+indices[0],'build','chip')}</div>`:indices.map(i=>fighter(b,s,i)).join('')}
   </section>`
 }
 function intro(){
  return `<div class="blWelcome"><div class="stack tight"><div class="cap">BattleLens · ${t('Practice','Práctica')}</div>
   <h2>${t('Try a matchup','Prueba un enfrentamiento')}</h2><p>${t('Gyarados just used Dragon Dance. Check who can still outspeed it, then test your answer in the simulator.','Gyarados acaba de usar Danza Dragón. Comprueba quién lo supera en velocidad y prueba tu respuesta en el simulador.')}</p>
   <div class="wrap">${btn(t('Load practice battle','Cargar práctica'),'blDemo','battle','btn primary')}${btn(t('Set up capture','Configurar lectura'),'blTab:settings','scope','chip')}</div></div><div aria-hidden="true" class="blDuel">${pic(D[445],'blDuelPic')}<b>VS</b>${pic(D[130],'blDuelPic')}</div></div>`
 }
 function logView(b){
  return card(`<div class="between">${heading('clock',t('Battle log','Registro del combate'))}${!b.ended?btn(t('Paste battle text','Pegar texto'),'blPaste','copy','chip'):''}</div>
   ${b.review?'<small class="warn">'+b.review+' '+t('events need review. Check sides, targets and moves.','eventos por revisar. Comprueba equipos, objetivos y movimientos.')+'</small>':''}
   <div class="blLog">${b.log.slice().reverse().map(e=>`<div><b>T${e.turn}</b><span>${esc(e.text)}</span></div>`).join('')||'<p>'+t('New events appear here. You can also enter them by hand.','Los eventos aparecen aquí. También puedes introducirlos a mano.')+'</p>'}</div>`,'stack tight')
 }
 function liveView(b){
  return `${toolbar(b)}${!b.dirty&&!b.sample&&!R.running?intro():''}
   ${!b.ended?BThreat.summary(b):''}${fields(b)}<div class="two">${teamView(b,0)}${teamView(b,1)}</div>
   <div class="between"><small>${t('≈ Estimated · — Unknown · Green ranges show damage as a share of max HP on a hit.','≈ Estimación · — Desconocido · En verde, daño sobre PS máximos si acierta.')}</small>
   <div class="wrap">${btn('ThreatLens','blTab:threats','shield','chip')}${btn(t('Match plan','Plan de combate'),'blStrategy:plan','scope','chip')}${btn(t('Compare damage','Comparar daño'),'blTab:damage','calc','chip')}</div></div>
   ${b.mode==='PvE'?`<div>${btn(t('PvE boss prep','Preparación de jefes JcE'),'blStrategy:boss','shield','chip')}</div>${BWild.view(b)}`:''}${logView(b)}`
 }
 function compare(b){
  const pair=pairFor(b)
  return `<div class="between"><p>${inSim()?t('Independent copy. Change either set or the field without affecting your battle.','Copia independiente. Cambia las estrategias o el campo sin afectar al combate.'):pin?t('Matchup pinned. Other events keep updating.','Enfrentamiento fijado. Los eventos se siguen actualizando.'):t('Following the first active Pokémon on each side. Select a portrait to pin.','Sigue al primer Pokémon activo de cada lado. Elige un retrato para fijar.')}</p>
   <div class="wrap">${inSim()?btn(t('Reset from live','Copiar del combate'),'blResetSim','left','chip')+btn(t('Clear simulator','Vaciar simulador'),'blBlankSim','x','chip'):btn(pin?t('Follow active','Seguir activos'):t('Pin matchup','Fijar pareja'),'blPin','pin','chip')+btn(t('Simulate this pair','Simular esta pareja'),'blSimulate','calc','chip')}</div></div>
   <div class="two">${teamView(b,0,true)}${teamView(b,1,true)}</div>${fields(b)}
   ${b.teams.every((a,s)=>a[pair[s]])?BCalcs.view(b,pair,inSim()):'<p>'+t('Choose a Pokémon on each side to compare.','Elige un Pokémon de cada lado para comparar.')+'</p>'}`
 }
 function view(){
  const b=model()
  const panel=tab==='live'?liveView(b):tab==='settings'?R.settings():tab==='history'?BHistory.view():tab==='threats'?BThreat.view(b):tab==='strategy'?BStrategy.view(b):compare(b)
  return `<div class="blRoot stack" translate="no">${head()}${BHelp.view()}<div id="blBody" class="stack">${tab==='live'&&!viaLauncher?`<div class="blModeNote">${t('Browser mode · Use practice, manual entry or pasted battle lines here. Open PokePulse.exe to read the game window.','Modo navegador · Usa la práctica, añade datos o pega líneas de combate. Abre PokePulse.exe para leer la ventana del juego.')}</div>`:''}${panel}</div></div>`
 }
 function checkpoint(){
  if(undo.length>=16)undo.shift()
  undo.push(C.clone(current()));revision++
 }
 function remember(b,atk,def,move,samples){
  if(inSim()||b!==live||!samples?.length||samples.length>40||!BPredict.canLearn(b,atk,def,move))return false
  const foe=atk.side?atk:def
  checkpoint()
  // Apply a manual group atomically. A single incompatible hit leaves prior evidence intact.
  if(!samples.every(sample=>BPredict.observe(b,atk,def,move,sample))){
   const prior=undo.pop().teams[1][b.teams[1].indexOf(foe)]
   if(prior.prediction)foe.prediction=prior.prediction
   else delete foe.prediction
   toast(t('The hits conflict with the current estimates. Check the field and the sets.','Los golpes no coinciden con las estimaciones. Revisa el campo y las estrategias.'))
   return false
  }
  delete b.pendingHit
  b.dirty=true
  toast(t('Estimates updated for this battle.','Estimaciones actualizadas para este combate.'))
  return true
 }
 function clearEstimates(){
  for(const b of [live,sim,...undo])if(b){
   BPredict.clear(b)
   BCalcs.clear(b)
  }
  undo=[]
  editing=null
 }
 function done(){
  if($('modal').open)$('modal').close()
  editing=null;render()
 }
 function replaceLive(b){
  R.stop();clearEstimates();BStrategy.reset();pin=null;sim=null;simPair=[0,0];live=b;revision++;tab='live';done()
 }
 const discard=()=>!current().dirty||current().sample||current().saved||confirm(t('Replace the current battle? Unsaved events will be lost.','¿Sustituir el combate actual? Se perderán los eventos no guardados.'))
 function redraw(){
  if(page==='BattleLens'&&['live','threats','strategy','damage'].includes(tab)&&!$('modal').open&&!document.activeElement?.matches?.('#blBody input,#blBody select,#blBody textarea'))render()
  else refreshStatus()
 }
 function ingest(events){
  const b=current()
  if(b.ended||!events.length)return 0
  checkpoint()
  let accepted=0
  for(const [index,event] of events.slice(0,200).entries()){
   const next=events[index+1]
   // A printed loss on a KO only gives a lower bound. Drop the pairing.
   if(['hp','loss'].includes(event.kind)&&next?.kind==='faint')delete b.pendingHit
   if(C.apply(b,event))accepted++
   else if(!['start','turn','hp'].includes(event.kind))b.review++
   if(b.ended){
    R.stop();clearEstimates()
    if(page==='BattleLens')render()
    else refreshStatus()
    return accepted
   }
  }
  if(!accepted&&undo.at(-1)?.review===b.review){undo.pop();revision--}
  else{b.saved=false;redraw()}
  return accepted
 }
 function change(fn){
  const b=model()
  if(!inSim()){checkpoint();b.saved=false}
  delete b.pendingHit
  fn(b);done()
 }
 function setup(trackAfter=false){
  E.pop(t('New battle','Nuevo combate'),`<div class="two">${select(t('Mode','Modo'),'blMode',['PvP','PvE'],current().mode)}
   ${E.labelled(t('Format','Formato'),'blFormat',{1:t('Singles','Individual'),2:t('Doubles','Dobles')},current().doubles?2:1)}</div>
   <label class="helpSwitch"><input id="blTeamImport" type="checkbox" ${state.team.length?'checked':'disabled'}>${t('Load Team Planner','Cargar el planificador')} (${state.team.length}/6)</label>
   <p>${t('Loads saved moves and training where available. Suggested sets fill gaps. Adjust them in Edit. A new battle stops capture and replaces unsaved events.','Carga movimientos y entrenamiento guardados. Las estrategias sugeridas completan los datos. Usa Editar para ajustarlos. Un nuevo combate para la lectura y sustituye eventos sin guardar.')}</p>
   ${btn(t('Create battle','Crear combate'),trackAfter?'blCreate:track':'blCreate','check','btn primary')}`)
 }
 function moveEntry(b,s,i,id){
  const m=b.teams[s][i],slot=BPP.moves(m).find(x=>x.id===id)
  if(!m.hp||b.ended)return toast(t('Edit this Pokémon to correct its record.','Edita este Pokémon para corregir el registro.'))
  editing={m,revision}
  E.pop(name(m)+' · '+(V[id]?.n||t('Record move','Registrar movimiento')),
   `${!id?field(t('Move name','Movimiento'),'blEventMove','','text','list="moves" maxlength="60"'):''}
    <p>${t('Log a move already used in the game. The tracker accounts for Pressure. Choose the actual target for single-target moves in doubles.','Registra un movimiento usado en el juego. Se tiene en cuenta Presión. En dobles elige el objetivo real para ataques individuales.')}</p>
    ${b.doubles?E.labelled(t('Target','Objetivo'),'blTarget',{'':t('From move','Según el movimiento'),...Object.fromEntries(b.active[1-s].filter(j=>j>=0).map(j=>[j,name(b.teams[1-s][j])]))},''):''}
    ${!b.doubles&&C.active(b,1-s).length&&(!id||BMath.learnStat(id,!!s))?`<div class="two">
    <label class="field">${t('HP lost by target (optional)','PS perdidos por el objetivo (opcional)')}<input id="blHitAmount" type="number" min="0.01" step="any" max="9999" placeholder="—" autocomplete="off"></label>
    ${E.labelled(t('Unit','Unidad'),'blHitUnit',{percent:t('% of max HP','% de PS máximos'),hp:t('Exact HP','PS exactos')},'percent')}</div>
    <label class="helpSwitch"><input type="checkbox" id="blHitCritical">${t('Critical hit','Golpe crítico')}</label>
    <small>${t('Use a single direct hit that left the target standing. Skip losses already recorded by tracking.','Usa un solo golpe directo que no debilitó al objetivo. Omite pérdidas ya registradas por la lectura.')}</small>`:''}
    ${btn(t('Record one use','Registrar un uso'),'blUse:'+s+':'+i+':'+id,'zap','btn primary')}
    ${slot?`<hr><h3>${C.ppText(slot)} PP · ${slot.uses} ${t('uses','usos')}</h3>
     <div class="wrap">${['Spite','Grudge','Leppa Berry','Ether','Elixir'].map(x=>btn(x,'blPP:'+s+':'+i+':'+id+':'+x,'','chip')).join('')}</div>
     <p>${t('Choose an effect only if it already happened to this move. Edit the Pokémon to set exact PP.','Elige un efecto solo si ya se aplicó a este movimiento. Edita el Pokémon para indicar PP exactos.')}</p>`:''}`)
 }
 function menu(b,s,i){
  const m=b.teams[s][i],active=b.active[s]
  E.pop(name(m)+' · '+E.side(s),`<div class="wrap">
   ${!b.ended&&m.hp&&!active.includes(i)?Array.from({length:b.doubles?2:1},(_,j)=>btn(t('Switch in','Enviar')+(b.doubles?' · '+(j+1):''),'blSwitch:'+s+':'+i+':'+j,'right','btn primary')).join(''):''}
   ${btn(t('Edit Pokémon','Editar Pokémon'),'blEdit:'+s+':'+i,'build')}
   ${btn(t('Pin in Damage','Fijar en Daño'),'blCompare:'+s+':'+i,'pin')}</div>
   <small>${m.hp}% · ${esc(m.status)} · ${BPP.moves(m).map(x=>esc(V[x.id]?.n)+' '+C.ppText(x)+' PP').join(' · ')||t('Unknown moves','Movimientos desconocidos')}</small>`)
 }
 function action(k,v=''){
  const b=model(),[s,i,id,arg]=v.split(':'),team=b.teams[+s],m=team?.[+i]
  if(k.startsWith('blHelp'))return BHelp.action(k,v)
  if(k.startsWith('blHist'))return BHistory.action(k,v)
  if(k==='blStrategy'){tab='strategy';return BStrategy.action('blStratPane',v)}
  if(k.startsWith('blStrat'))return BStrategy.action(k,v)
  if(k.startsWith('blCalc')){
   if(!inSim()&&['blCalcAlly','blCalcFoe'].includes(k)&&!pin)pin=[...pairFor(b)]
   return BCalcs.action(k,v,b,pairFor(b),inSim())
  }
  if(k.startsWith('blWild'))return BWild.action(k,v,b)
  if(['blCommit','blRemove','blUse','blPP','blSaveField','blClearField'].includes(k)&&editing&&
     ((editing.m&&editing.m!==m)||(!inSim()&&editing.revision!==revision))){
    done();return toast(t('New events arrived. Reopen the editor to review them.','Hay eventos nuevos. Abre el editor para revisarlos.'))
  }
  switch(k){
   case 'blTab':restoreTab(v);return page==='BattleLens'?render(true):go('BattleLens')
   case 'blPlan':
    if(discard()){replaceLive(C.planned(C.create()));go('BattleLens')}
    return
   case 'blSaveTrack':
   case 'blTrack':
    if(R.running){R.stop();delete current().pendingHit;return render()}
    if(!viaLauncher){tab='settings';render();return toast(t('Capture requires PokePulse.exe. Manual entry works here.','Usa PokePulse.exe para leer el juego. Aquí puedes introducir datos a mano.'))}
    if(tab==='settings'&&$('blMap')&&!R.saveRegions(false,true))return
    if(current().sample||current().ended)return setup(true)
    E.pop(t('Read the PokeMMO window?','¿Leer la ventana de PokeMMO?'),`<p>${t('Check that the selected area shows only battle messages. Reading continues while you use other PokePulse tabs. Stop anytime. No desktop capture or game commands.','Comprueba que la zona muestre solo mensajes de combate. La lectura continúa en otras pestañas. Puedes detenerla cuando quieras. Sin capturar el escritorio ni enviar órdenes.')}</p><p>${t('Experimental. Review current game rules before competitive use.','Experimental. Revisa las reglas del juego antes de usarlo en competición.')}</p><div class="wrap">${btn(t('Start tracking','Iniciar lectura'),'blConfirmTrack','scope','btn primary')}${btn(t('Calibrate first','Calibrar primero'),'blCalibrate','','chip')}</div>`);return
   case 'blCalibrate':tab='settings';return done()
   case 'blConfirmTrack':R.start();if(R.running)tab='live';return done()
   case 'blGeometry':case 'blDefaults':return R.saveRegions(k==='blDefaults')
   case 'blFloat':return BFloat.open()
   case 'blNew':return setup()
   case 'blCreate':{
    if(!discard())return
    const x=C.create($('blMode').value,$('blFormat').value==='2')
    replaceLive($('blTeamImport').checked?C.planned(x):x)
    if(v==='track')return action('blTrack')
    return
   }
   case 'blDemo':if(discard())replaceLive(C.demo());return
   case 'blLoad':return change(x=>{if(!x.teams[0].length)C.planned(x)})
   case 'blNext':if(!b.ended)return change(x=>C.apply(x,{kind:'turn',value:x.turn+1}));return
   case 'blUndo':if(undo.length){BCalcs.clear(live);live=undo.pop();delete live.pendingHit;revision++;pin=null;done()}return
   case 'blResetEstimate':
    if(!inSim()&&!b.ended&&+s===1&&m?.prediction)return change(x=>{delete m.prediction;BCalcs.clear(x)})
    return
   case 'blSlot':if(m)return menu(b,+s,+i);return
   case 'blSwitch':return change(x=>C.apply(x,{kind:'switch',side:+s,id:m.id,pos:+id}))
   case 'blAdd':return E.pick(+s)
   case 'blPick':{
    const picked=E.choose(+s,+i)
    if(!picked)return
    if(b.teams[s].some(a=>a.id===picked.id))return E.warn(t('This species is already on this side.','Esta especie ya está en este equipo.'))
    return change(x=>{
     const idx=C.add(x,picked)
     if(idx<0)return
     if(tab==='damage'||inSim()){const pair=[...pairFor(x)];pair[s]=idx;if(inSim())simPair=pair;else pin=pair}
     C.note(x,E.side(+s)+' · '+name(picked))
    })
   }
   case 'blEdit':if(m){editing={m,revision};return E.edit(m,+s,+i)}return
   case 'blCommit':{
    const edited=E.commit(m);if(!edited)return
    return change(x=>{team[i]=edited;C.note(x,name(edited)+' · '+t('Edited','Editado'),{kind:'edit'})})
   }
   case 'blRemove':return change(x=>{
    team.splice(+i,1);x.active[s]=x.active[s].filter(a=>a!==+i).map(a=>a>+i?a-1:a)
    const next=team.findIndex((p,j)=>p.hp&&!x.active[s].includes(j))
    if(next>=0&&x.active[s].length<(x.doubles?2:1))x.active[s].push(next)
    if(inSim())simPair[s]=0;else pin=null
    C.note(x,name(m)+' · '+t('Removed','Retirado'))
   })
   case 'blField':editing={revision};return E.fieldEdit(b)
   case 'blClearField':case 'blSaveField':{
    const field=k==='blClearField'?C.field():E.readField()
    if(field)return change(x=>{x.field=field;C.note(x,t('Field edited','Campo editado'),{kind:'field'})})
    return
   }
   case 'blMove':return moveEntry(b,+s,+i,+id)
   case 'blUse':{
    const move=+id||byMove[key($('blEventMove').value)]?.id
    if(!move||!BPP.slot(move))return E.warn(t('Choose a move with PP.','Elige un movimiento con PP.'))
    const target=$('blTarget')?.value
    if(!BPP.moves(m).some(x=>x.id===move)&&BPP.moves(m).length>=4&&(!m.preset||BPP.moves(m).every(x=>x.uses||x.observed)))return E.warn(t('Edit one of the four moves first.','Edita uno de los cuatro movimientos.'))
    const amount=$('blHitAmount'),exact=$('blHitUnit')?.value==='hp',crit=$('blHitCritical')?.checked
    const victim=C.active(b,1-s)[0],loss=Number(amount?.value)
    if(amount&&(amount.validity?.badInput||amount.value!=='')){
     if(!victim||!BMath.learnStat(move,!!+s)||!amount.checkValidity()||(exact?!Number.isInteger(loss):loss>=(victim.hpKnown?victim.hp:100)))
      return E.warn(t('Enter a non-KO loss for a supported attack. Use whole points for exact HP.','Indica una pérdida sin KO para un ataque compatible. Usa números enteros para PS exactos.'))
    }
    return change(x=>{
     if(!C.apply(x,{kind:'move',id:m.id,side:+s,move,target:target?+target:undefined}))return toast(t('Could not record. Check PP and targets.','Revisa los PP y objetivos.'))
     if(loss>0){
      if(crit)C.apply(x,{kind:'critical'})
      C.apply(x,{side:1-s,id:victim.id,...(exact?{kind:'loss',loss}:{kind:'hp',name:'delta',value:-loss})})
     }
    })
   }
   case 'blPP':return change(x=>{
    if(arg==='Spite')BPP.spite(m,+id)
    else if(arg==='Grudge')BPP.grudge(m,+id)
    else BPP.restore(m,+id,arg)
    C.note(x,name(m)+' · '+V[id].n+' · '+arg)
   })
   case 'blPaste':return E.pop(t('Read battle text','Leer texto de combate'),`<p>${t('One event per line. Only recognized events are added. Paste new lines only to avoid duplicates.','Un evento por línea. Solo se añaden eventos reconocidos. Pega líneas nuevas para evitar duplicados.')}</p><textarea id="blInput" rows="7" maxlength="8192" aria-label="Battle log" placeholder="Go! Garchomp!&#10;The opposing Gyarados used Dragon Dance!"></textarea>${btn(t('Read events','Leer eventos'),'blRead','check','btn primary')}`)
   case 'blRead':{
    const events=$('blInput').value.split(/\r?\n/).flatMap(x=>BRead.parse(x))
    if(!events.length)return E.warn(t('No recognized battle events.','No se reconocieron eventos de combate.'))
    const count=ingest(events);done();return toast(count+' '+t('events recorded','eventos registrados'))
   }
   case 'blEnd':return E.pop(t('Finish & save','Terminar y guardar'),`<p>${t('Stops tracking and saves a summary locally, including teams and move counts. No chat or images.','Para la lectura y guarda un resumen local con equipos y usos de movimientos. Sin chat ni imágenes.')}</p>
    ${E.labelled(t('Result','Resultado'),'blOutcome',{unknown:'—',win:t('Win','Victoria'),loss:t('Loss','Derrota'),draw:t('Draw','Empate')},b.outcome||'unknown')}
    ${btn(t('Save to history','Guardar en historial'),'blStore','check','btn primary')}`)
   case 'blStore':
    R.stop()
    if(!BHistory.store(b,$('blOutcome').value))return E.warn(t('Could not save the battle. Check local storage.','No se pudo guardar. Revisa el almacenamiento local.'))
    b.saved=true;b.ended=true;clearEstimates();tab='history';return done()
   case 'blPin':pin=pin?null:[...pairFor(b)];return render()
   case 'blSelect':case 'blCompare':{
    const p=[...pairFor(b)];p[s]=+i
    if(inSim())simPair=p;else{pin=p;tab='damage'}
    return done()
   }
   case 'blPair':pin=[+s,+i];tab='damage';return render(true)
   case 'blInspect':
    pin=[+s,+i];tab='damage';BCalcs.inspect(current(),+id,+arg);return render(true)
   case 'blSimulate':case 'blBlankSim':case 'blResetSim':
    sim=k==='blBlankSim'?C.create():simulationCopy();simPair=k==='blBlankSim'?[0,0]:[...pairFor(current())];tab='sim';return render()
  }
 }
 document.addEventListener('change',e=>{
  const {id,dataset,value}=e.target
  if(id?.startsWith('blWild'))return action(id,value)
  if(id==='blHistoryTurn'){
   action('blHistReplay',value)
   $('blHistoryTurn')?.focus({preventScroll:true})
   return
  }
  if(dataset?.blCalc)return action(dataset.blCalc,value)
  if(dataset?.blStrategy){
   const [command,stat]=dataset.blStrategy.split(':')
   action(command,stat?`${stat}:${value}`:value)
   document.querySelector(`[data-bl-strategy="${dataset.blStrategy}"]`)?.focus({preventScroll:true})
  }
 })
 return {view,action,ingest,remember,mini,indicator,refreshStatus,mounted,restoreTab,get tab(){return tab},get current(){return current()},get simulated(){return simulation()}}
})()
