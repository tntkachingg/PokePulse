// Store battle summaries in this browser only when the trainer chooses to save.
const BHistory=(()=>{
 const storageKey='pokepulse-battle-history-v1'+(typeof profileSuffix==='string'?profileSuffix:''),limit=50,logLimit=500,turnLimit=9999
 const outcomes={win:['Win','Victoria'],loss:['Loss','Derrota'],draw:['Draw','Empate'],unknown:['Unknown','Sin resultado']}
 const bounded=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max
 const validTime=value=>bounded(value,0,8640000000000000)
 let selected=null,replayTurn=null

 function moves(list){
  if(!Array.isArray(list))return []
  return list.slice(0,4).filter(move=>bounded(move?.id,1,99999)).map(move=>{
   const max=bounded(move.max,1,999)?move.max:null
   const pp=max!==null&&bounded(move.pp,0,max)?move.pp:null
   const minMax=max!==null&&bounded(move.minMax,1,max)?move.minMax:max
   const minPP=pp!==null&&bounded(move.minPP,0,pp)?move.minPP:pp
   return {id:move.id,uses:bounded(move.uses,0,turnLimit)?move.uses:0,max,minMax,pp,minPP}
  })
 }
 function team(mons,side){
  if(!Array.isArray(mons))return []
  return mons.slice(0,6).filter(mon=>bounded(mon?.id,1,99999)).map(mon=>{
   const knownHP=(!mon.assumed||mon.hpKnown===true)&&Number.isFinite(mon.hp)&&mon.hp>=0&&mon.hp<=100
   return {id:mon.id,side,hp:knownHP?mon.hp:null,moves:moves(mon.moves)}
  })
 }
 // Save typed IDs only. Never serialize OCR strings, player names or freeform text.
 const kinds=['switch','move','hp','pp','faint','boost','status','ability','item','switchOut','transform']
 function safeEvents(rows,turns){
  if(!Array.isArray(rows))return []
  return rows.slice(-logLimit).filter(a=>Array.isArray(a)&&bounded(a[0],1,turns)&&bounded(a[1],0,1)&&bounded(a[2],1,99999)&&kinds.includes(a[3]))
   .map(([turn,side,species,kind,move,detail])=>{
    const row=[turn,side,species,kind,bounded(move,1,99999)?move:0]
    if(kind==='hp'&&Number.isFinite(detail)&&detail>=0&&detail<=100)row.push(detail)
    if(kind==='boost'&&Array.isArray(detail)&&bounded(detail[0],1,5)&&bounded(detail[1],-6,6))row.push([detail[0],detail[1]])
    return row
   })
 }
 function clean(entry){
  if(!validTime(entry?.started)||!validTime(entry.ended)||entry.ended<entry.started||
     !bounded(entry.turn,1,turnLimit)||!['PvP','PvE'].includes(entry.mode))return null
  const activity=Array.isArray(entry.activity)?entry.activity.slice(0,logLimit).filter(row=>
   Array.isArray(row)&&bounded(row[0],1,entry.turn)&&bounded(row[1],1,logLimit)
  ).map(([turn,count])=>[turn,count]):[]
  const events=safeEvents(entry.events,entry.turn)
  return {...(events.length?{events}:{}),started:entry.started,ended:entry.ended,turn:entry.turn,mode:entry.mode,doubles:entry.doubles===true,
   outcome:typeof entry.outcome==='string'&&Object.hasOwn(outcomes,entry.outcome)?entry.outcome:'unknown',
   teams:[team(entry.teams?.[0],0),team(entry.teams?.[1],1)],activity}
 }
 function read(){
  const raw=localStorage.getItem(storageKey)
  if(!raw||raw.length>2200000)return []
  let data
  try{data=JSON.parse(raw)}catch{return []}
  if(!Array.isArray(data))return []
  return data.slice(0,limit).map(clean).filter(Boolean).sort((a,b)=>b.ended-a.ended)
 }
 function write(entries){localStorage.setItem(storageKey,JSON.stringify(entries.slice(0,limit)))}
 function store(battle,outcome='unknown'){
  if(!battle||battle.sample)return false
  const log=Array.isArray(battle.log)?battle.log.slice(-logLimit):[]
  const activity=new Map(),now=Date.now()
  let lastEvent=null
  for(const event of log){
   if(!bounded(event?.turn,1,battle.turn))continue
   activity.set(event.turn,(activity.get(event.turn)||0)+1)
   if(validTime(event.at)&&event.at>=battle.started&&event.at<=now)lastEvent=event.at
  }
  const ended=battle.ended===true&&lastEvent!==null?lastEvent:now
  const snapshot=clean({started:battle.started,ended,turn:battle.turn,mode:battle.mode,doubles:battle.doubles,
   teams:battle.teams,outcome,events:log.filter(e=>e.event).map(({turn,event})=>[
    turn,event.side,event.id,event.kind,event.move,event.kind==='boost'?[event.stat,event.stage]:event.hp
   ]),activity:[...activity].sort(([a],[b])=>a-b)})
  if(!snapshot)return false
  try{
   // Saving the same battle again replaces its summary.
   const history=read().filter(entry=>entry.started!==snapshot.started)
   write([snapshot,...history].sort((a,b)=>b.ended-a.ended))
   selected=null;replayTurn=null;return true
  }catch{return false}
 }

 const t=(en,es)=>helpText(en,es)
 const date=stamp=>new Intl.DateTimeFormat(t('en','es'),{dateStyle:'medium',timeStyle:'short'}).format(stamp)
 const outcomeLabel=entry=>t(...outcomes[entry.outcome])
 const format=entry=>`${entry.mode==='PvP'?t('PvP','JcJ'):t('PvE','JcE')} · ${entry.doubles?t('Doubles','Dobles'):t('Singles','Individual')}`
 function duration(ms){
  const seconds=Math.round(ms/1000),minutes=Math.floor(seconds/60)
  return minutes?`${minutes} min ${seconds%60} s`:`${seconds} s`
 }
 const monName=id=>D?.[id]?.n||`${t('Pokémon','Pokémon')} #${id}`
 const moveName=id=>V?.[id]?.n||`${t('Move','Movimiento')} #${id}`
 const roster=mons=>mons.length?mons.map(mon=>esc(monName(mon.id))).join(', '):t('Team unknown','Equipo desconocido')
 const sideLabel=side=>side?t('Opponent','Rival'):t('Your team','Tu equipo')
 const range=(min,max)=>min===max?String(max):`${min}–${max}`
 const kindLabel=kind=>t(...{
  switch:['Sent out','Enviado'],switchOut:['Withdrew','Se retiró'],move:['Used move','Usó movimiento'],
  hp:['HP change','Cambio de PS'],pp:['PP change','Cambio de PP'],faint:['Fainted','Debilitado'],
  boost:['Stat change','Cambio de estadística'],status:['Status change','Cambio de estado'],ability:['Ability','Habilidad'],
  item:['Item event','Evento de objeto'],transform:['Transformed','Se transformó']
 }[kind])
 const stages=['','Atk','Def','SpA','SpD','Spe']
 const stagesES=['','At.','Def.','At. Esp.','Def. Esp.','Vel.']
 const stageText=([stat,stage])=>`${t(stages,stagesES)[stat]} ${stage>0?'+':''}${stage}`
 const eventText=([,side,id,kind,move,detail])=>[sideLabel(side),esc(monName(id)),kindLabel(kind),move?esc(moveName(move)):'',
  kind==='hp'&&detail!=null?`${detail}% ${t('HP','PS')}`:'',kind==='boost'&&detail?stageText(detail):''
 ].filter(Boolean).join(' · ')

 function recordedTurns(entry){
  return [...new Set([...entry.activity.map(row=>row[0]),...(entry.events||[]).map(row=>row[0])])].sort((a,b)=>a-b)
 }

 function replay(entry,turn){
  const events=(entry.events||[]).filter(row=>row[0]<=turn)
  const teams=[new Map(),new Map()],active=[null,null]
  for(const [n,side,id,kind,move,detail] of events){
   if(!teams[side].has(id))teams[side].set(id,{id,hp:null,move:0,seen:n,boosts:{}})
   const mon=teams[side].get(id)
   mon.seen=n
   if(['switch','move'].includes(kind)){
    const previous=teams[side].get(active[side])
    if(!entry.doubles&&previous&&previous!==mon)previous.boosts={}
    active[side]=id
   }
   if(kind==='move')mon.move=move
   if(kind==='boost'&&detail)mon.boosts[detail[0]]=detail[1]
   if(kind==='hp')mon.hp=detail??null
   if(kind==='faint')mon.hp=0
   if(kind==='switchOut'||kind==='faint'||mon.hp===0){
    mon.boosts={}
    if(active[side]===id)active[side]=null
   }
  }
  const shown=teams.map((team,side)=>[...team.values()].map(mon=>({...mon,active:!entry.doubles&&mon.id===active[side]}))
   .sort((a,b)=>Number(b.active)-Number(a.active)||b.seen-a.seen))
  return {turn,events:events.filter(row=>row[0]===turn),teams:shown}
 }

 function coaching(entry){
  const events=entry.events||[]
  const firstLoss=events.find(row=>row[1]===0&&(row[3]==='faint'||row[3]==='hp'&&row[5]===0))
  const priorMove=firstLoss?events.slice(0,events.indexOf(firstLoss)).findLast(row=>row[0]===firstLoss[0]&&row[1]===1&&row[3]==='move'):null
  const reveals=new Map()
  for(const [turn,side,species,kind,move] of events){
   if(side!==1||kind!=='move'||!move)continue
   if(!reveals.has(species))reveals.set(species,new Map())
   const seen=reveals.get(species)
   if(!seen.has(move))seen.set(move,turn)
  }
  const scout=[...reveals.entries()].sort((a,b)=>b[1].size-a[1].size)[0]
  const boosts=events.filter(row=>row[1]===1&&row[3]==='boost'&&row[5]?.[1]>0)
  const firstBoost=boosts[0]
  const following=firstBoost?events.slice(events.indexOf(firstBoost)+1).find(([,side,id,kind,,hp])=>
   side===1&&(!entry.doubles&&kind==='switch'||id===firstBoost[2]&&
    (['move','switchOut','faint','transform'].includes(kind)||kind==='hp'&&hp===0))
  ):null
  const attackAfter=following?.[3]==='move'?following:null
  return {firstLoss,priorMove,scout,firstBoost,attackAfter}
 }

 function replayView(entry){
  const turns=recordedTurns(entry),index=Math.max(0,turns.indexOf(replayTurn)),turn=turns[index]
  if(!turn)return ''
  const frame=replay(entry,turn)
  const jump=n=>`blHistReplay:${n}`
  return `<section class="blReplay stack tight" aria-labelledby="blReplayHeading"><div class="between"><h3 id="blReplayHeading">${t('Battle replay','Repetición del combate')}</h3>
   <div class="wrap">${index?btn(t('Previous','Anterior'),jump(turns[index-1]),'left','chip'):''}
    <label class="field blReplayTurn">${t('Recorded turn','Turno registrado')} <select id="blHistoryTurn">${turns.map(n=>`<option value="${n}" ${n===turn?'selected':''}>${n}</option>`).join('')}</select></label>
    ${index<turns.length-1?btn(t('Next','Siguiente'),jump(turns[index+1]),'right','chip'):''}</div></div>
   <p>${t('Shows saved events and the last recorded state through this turn. Missing lines can leave gaps.','Muestra los eventos guardados y el último estado registrado hasta este turno. Las líneas omitidas pueden dejar huecos.')}</p>
   <div class="two" aria-live="polite">${frame.teams.map((mons,side)=>`<div class="stack tight"><strong>${sideLabel(side)}</strong>${mons.length?
    mons.map(mon=>`<div class="blReplayMon"><span>${esc(monName(mon.id))}${mon.active?` <small>${t('Last active','Último activo')}</small>`:''}</span>
     <span>${[mon.hp===null?'—':mon.hp+'% '+t('HP','PS'),mon.move?esc(moveName(mon.move)):'',...Object.entries(mon.boosts).filter(([,stage])=>stage).map(stageText)].filter(Boolean).join(' · ')}</span></div>`).join(''):
    `<small>${t('No state recorded yet','Todavía no hay estado registrado')}</small>`}</div>`).join('')}</div>
   ${frame.events.length?`<ol class="blReplayEvents" aria-label="${t('Recorded actions','Acciones registradas')}">${frame.events.map(event=>`<li>${eventText(event)}</li>`).join('')}</ol>`:
    `<small>${t('Activity count only for this turn.','Solo hay un recuento de actividad para este turno.')}</small>`}</section>`
 }

 function coachView(entry){
  const {firstLoss,priorMove,scout,firstBoost,attackAfter}=coaching(entry),cards=[]
  const goTurn=(turn,label)=>btn(label||t('Review turn','Revisar turno'),`blHistReplay:${turn}`,'right','chip')
  if(firstLoss)cards.push(`<article class="tile stack tight"><strong>${t('First recorded ally faint','Primer aliado debilitado registrado')}</strong>
   <small>${esc(monName(firstLoss[2]))} · ${t('Turn','Turno')} ${firstLoss[0]}${priorMove?` · ${esc(moveName(priorMove[4]))} ${t('was recorded earlier that turn','se registró antes en ese turno')}`:''}</small>
   <p>${t('Review entry health and the actions leading up to the faint. Compare a reserve against the recorded threats.','Revisa los PS al entrar y las acciones previas al debilitamiento. Compara una reserva con las amenazas registradas.')}</p><div>${goTurn(firstLoss[0])}</div></article>`)
  if(firstBoost)cards.push(`<article class="tile stack tight"><strong>${t('Opponent boost','Mejora del rival')}</strong>
   <small>${esc(monName(firstBoost[2]))} · ${t('Turn','Turno')} ${firstBoost[0]}${attackAfter?` · ${t('Later move','Movimiento posterior')} ${esc(moveName(attackAfter[4]))}`:''}</small>
   <p>${t('Compare a response before and after the boost in the Sweeper calculator.','Compara una respuesta antes y después de la mejora en la calculadora de barrido.')}</p><div>${goTurn(firstBoost[0])}</div></article>`)
  if(scout){
   const [id,moves]=scout
   cards.push(`<article class="tile stack tight"><strong>${t('Most scouted opponent','Rival más analizado')} · ${esc(monName(id))}</strong>
    <small>${[...moves].map(([move,turn])=>`${esc(moveName(move))} (T${turn})`).join(', ')}</small>
    <p>${t('Use the revealed moves to revisit your first switch and coverage assumptions.','Usa los movimientos revelados para revisar tu primer cambio y tus suposiciones de cobertura.')}</p><div>${goTurn(moves.values().next().value)}</div></article>`)
  }
  return `<section class="stack tight" aria-label="${t('Post-battle coaching','Consejos tras el combate')}"><h3>${t('Post-battle coaching','Consejos tras el combate')}</h3>
   ${cards.length?`<div class="blStrategyGrid">${cards.join('')}</div>`:`<p>${t('Record moves, boosts or faints to get review prompts based on this match.','Registra movimientos, mejoras o debilitamientos para recibir sugerencias basadas en este combate.')}</p>`}</section>`
 }
 function stats(entries){
  const totals={win:0,loss:0,draw:0,unknown:0}
  let elapsed=0
  for(const entry of entries){totals[entry.outcome]++;elapsed+=entry.ended-entry.started}
  return `<div class="three">
   <div class="tile"><small>${t('Saved battles','Combates guardados')}</small><b>${entries.length}</b></div>
   <div class="tile"><small>${t('Wins · losses · draws','Victorias · derrotas · empates')}</small><b>${totals.win} · ${totals.loss} · ${totals.draw}</b>
    ${totals.unknown?`<p>${t('Without a result','Sin resultado')} ${totals.unknown}</p>`:''}</div>
   <div class="tile"><small>${t('Average duration','Duración media')}</small><b>${duration(elapsed/entries.length)}</b></div>
  </div>`
 }
 function details(entry){
  const id=entry.started
  return `<section class="card stack" aria-labelledby="battleHistoryDetails">
   <div class="between"><h2 id="battleHistoryDetails">${t('Battle review','Resumen del combate')}</h2>
    ${btn(t('Back to history','Volver al historial'),'blHistBack','left','chip')}</div>
   <p>${esc(date(id))} · ${outcomeLabel(entry)} · ${format(entry)} · ${duration(entry.ended-id)} · ${t('Turns','Turnos')} ${entry.turn}</p>
   <div class="two">${entry.teams.map((mons,side)=>`<div class="stack tight"><h3>${sideLabel(side)}</h3>${mons.length?mons.map(mon=>{
    const species=D?.[mon.id]
    return `<div class="tile"><div class="row">${species?pic(species,'itm'):''}<b>${esc(monName(mon.id))}</b>
     ${mon.hp===null?'':`<span class="muted">${mon.hp}% ${t('HP','PS')}</span>`}</div>
     ${mon.moves.map(move=>`<div class="between"><span>${esc(moveName(move.id))}</span><small>${t('Uses','Usos')} ${move.uses}${move.pp===null?'':` · PP ${range(move.minPP,move.pp)}/${range(move.minMax,move.max)}`}</small></div>`).join('')}</div>`
   }).join(''):`<p>${roster(mons)}</p>`}</div>`).join('')}</div>
   ${replayView(entry)}${coachView(entry)}
   ${entry.events?.length?`<details><summary>${t('Battle timeline','Cronología')}</summary><div class="blLog">${entry.events.map(row=>`<div><b>T${row[0]}</b><span>${eventText(row)}</span></div>`).join('')}</div></details>`:''}
   ${entry.activity.length?`<details><summary>${t('Logged activity by turn','Actividad registrada por turno')}</summary><ul>${entry.activity.map(([turn,count])=>`<li>${t('Turn','Turno')} ${turn} · ${count} ${count===1?t('entry','registro'):t('entries','registros')}</li>`).join('')}</ul></details>`:''}
   <div>${btn(t('Delete battle','Eliminar combate'),`blHistDelete:${id}`,'x','chip')}</div>
  </section>`
 }
 function view(){
  let entries
  try{entries=read()}catch{return `<div class="card"><p role="status">${t('Battle history is unavailable in this browser.','El historial de combates no está disponible en este navegador.')}</p></div>`}
  const open=entries.find(entry=>entry.started===selected)
  if(open)return details(open)
  return `<section class="card stack" aria-labelledby="battleHistoryHeading">
   <div class="between"><h2 id="battleHistoryHeading">${t('Battle history','Historial de combates')}</h2>
    ${entries.length?btn(t('Export JSON','Exportar JSON'),'blHistExport','down','chip'):''}</div>
   ${typeof Insights!=='undefined'?Insights.battles(entries):''}
   ${entries.length?stats(entries)+entries.map(entry=>`<article class="tile stack tight">
    <div class="between"><h3>${esc(date(entry.started))} · ${outcomeLabel(entry)}</h3>${btn(t('Review','Revisar'),`blHistView:${entry.started}`,'right','chip')}</div>
    <p>${format(entry)} · ${duration(entry.ended-entry.started)} · ${t('Turns','Turnos')} ${entry.turn}</p>
    ${entry.teams.map((mons,side)=>`<div><b>${sideLabel(side)}</b> · ${roster(mons)}</div>`).join('')}
    </article>`).join(''):`<p>${t('Save a battle in BattleLens to see it here.','Guarda un combate en BattleLens para verlo aquí.')}</p>`}
  </section>`
 }
 function action(command,value){
  try{
   switch(command){
    case 'blHistView':selected=Number(value);replayTurn=null;render();return true
    case 'blHistBack':selected=null;replayTurn=null;render();return true
    case 'blHistReplay':{
     const entry=read().find(entry=>entry.started===selected),turn=Number(value)
     if(entry&&recordedTurns(entry).includes(turn)){replayTurn=turn;render()}
     return true
    }
    case 'blHistExport':{
     const entries=read()
     if(entries.length)exportJSON('PokePulse-battle-history.json',{version:1,battles:entries})
     return true
    }
    case 'blHistDelete':{
     const id=Number(value),entries=read()
     if(entries.some(entry=>entry.started===id)&&confirm(t('Delete this battle from history?','¿Eliminar este combate del historial?'))){
      write(entries.filter(entry=>entry.started!==id));selected=null;replayTurn=null;render()
     }
     return true
    }
    default:return false
   }
  }catch{toast(t('Could not access battle history.','No se pudo acceder al historial de combates.'));return true}
 }
 return {view,store,action,replay,coaching,
  transfer(raw){
   if(raw==null)return []
   if(!Array.isArray(raw)||raw.length>limit)throw Error('Invalid battle history')
   const rows=raw.map(clean)
   if(rows.some(entry=>!entry)||JSON.stringify(rows).length>2200000)throw Error('Invalid battle history')
   return rows
  },
  selectEntry(value){selected=value?Number(value):null;replayTurn=null},
  searchEntries(){try{return read()}catch{return []}}
 }
})()
