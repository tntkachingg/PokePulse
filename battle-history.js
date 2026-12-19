// Store battle summaries in this browser only when the trainer chooses to save.
const BHistory=(()=>{
 const storageKey='pokepulse-battle-history-v1',limit=50,logLimit=500,turnLimit=9999
 const outcomes={win:['Win','Victoria'],loss:['Loss','Derrota'],draw:['Draw','Empate'],unknown:['Unknown','Sin resultado']}
 const bounded=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max
 const validTime=value=>bounded(value,0,8640000000000000)
 let selected=null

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
   return {id:mon.id,side,hp:knownHP?Math.round(mon.hp):null,moves:moves(mon.moves)}
  })
 }
 // Save typed IDs only. Never serialize OCR strings, player names or freeform text.
 const kinds=['switch','move','hp','pp','faint','boost','status','ability','item']
 function safeEvents(rows,turns){
  if(!Array.isArray(rows))return []
  return rows.slice(-logLimit).filter(a=>Array.isArray(a)&&bounded(a[0],1,turns)&&bounded(a[1],0,1)&&bounded(a[2],1,99999)&&kinds.includes(a[3]))
   .map(([turn,side,species,kind,move])=>[turn,side,species,kind,bounded(move,1,99999)?move:0])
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
   teams:battle.teams,outcome,events:log.filter(e=>e.event).map(e=>[e.turn,e.event.side,e.event.id,e.event.kind,e.event.move]),activity:[...activity].sort(([a],[b])=>a-b)})
  if(!snapshot)return false
  try{
   // Saving the same battle again replaces its summary.
   const history=read().filter(entry=>entry.started!==snapshot.started)
   write([snapshot,...history].sort((a,b)=>b.ended-a.ended))
   selected=null;return true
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
   ${entry.events?.length?`<details open><summary>${t('Battle timeline','Cronología')}</summary><div class="blLog">${entry.events.map(([turn,side,species,kind,move])=>`<div><b>T${turn}</b><span>${sideLabel(side)} · ${esc(monName(species))} · ${t(kind,['Cambio','Movimiento','PS','PP','Debilitado','Nivel','Estado','Habilidad','Objeto'][kinds.indexOf(kind)])}${move?' · '+esc(moveName(move)):''}</span></div>`).join('')}</div></details>`:''}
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
    case 'blHistView':selected=Number(value);render();return true
    case 'blHistBack':selected=null;render();return true
    case 'blHistExport':{
     const entries=read()
     if(entries.length)exportJSON('PokePulse-battle-history.json',{version:1,battles:entries})
     return true
    }
    case 'blHistDelete':{
     const id=Number(value),entries=read()
     if(entries.some(entry=>entry.started===id)&&confirm(t('Delete this battle from history?','¿Eliminar este combate del historial?'))){
      write(entries.filter(entry=>entry.started!==id));selected=null;render()
     }
     return true
    }
    default:return false
   }
  }catch{toast(t('Could not access battle history.','No se pudo acceder al historial de combates.'));return true}
 }
 return {view,store,action}
})()
