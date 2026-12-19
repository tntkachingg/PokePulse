// Strategy estimates are projections over the typed session and bundled builds.
const BStrategy=(()=>{
 const t=helpText
 const panes={plan:['Match plan','Plan de combate'],evidence:['Opponent evidence','Datos del rival'],sweep:['Sweeper calculator','Calculadora de barrido'],boss:['PvE boss prep','Preparación de jefes JcE']}
 const obs=slot=>slot.observed===true||slot.uses>0
 const name=mon=>D[mon?.id]?.n||'—'
 const monName=mon=>esc(name(mon))
 const moveName=id=>esc(V[id]?.n||'—')
 const hpUnit=()=>t('HP','PS')
 const pct=value=>`${Math.round(value)}%`
 const possible=()=>t('Build hypothesis','Hipótesis de set')
 const signs=new Set(['quickclaw','custapberry','laggingtail','fullincense'])
 const unusualOrder=new Set([91,19,102,118,119,130,143,156,166,214,264,274,289,382,383,467,495,507])
 const defaults={pane:'plan',sweeper:'',boss:'',attack:0,special:0,speed:0,entry:'switch',profile:'trainer'}
 const controls={...defaults}

 function scouting(mon){
  const slots=(mon.transformedMoves||mon.moves||[]).filter(slot=>V[slot.id])
  const confirmed=slots.filter(obs),seen=new Set(confirmed.map(slot=>slot.id))
  const profiles=mon.transformedMoves||seen.size>=4?[]:builds(D[mon.id]).map(build=>{
   const match=build[5].filter(id=>seen.has(id)).length
   const fits=new Set([...seen,...build[5]]).size<=4
   return {build,match,fits}
  })
  const compatible=profiles.filter(profile=>profile.fits)
  const overlaps=profiles.filter(profile=>profile.match>0)
  const nearest=compatible.length?compatible:overlaps.length?overlaps:profiles.filter(profile=>profile.build[8])
  const suggested=new Map(),items=new Map()
  for(const {build,match,fits} of nearest){
   for(const id of build[5]){
    if(!V[id]||slots.some(slot=>slot.id===id))continue
    const row=suggested.get(id)||{id,count:0,weight:0,overlap:0,curated:false}
    row.count++;row.weight+=(fits?3:0)+(build[8]?1:3)+2*match
    row.overlap=Math.max(row.overlap,match);row.curated||=!build[8]
    suggested.set(id,row)
   }
   if(build[3]&&build[3]!=='No held item'&&(fits||match>0))items.set(build[3],(items.get(build[3])||0)+1)
  }
  const candidates=[...suggested.values()].sort((a,b)=>b.weight-a.weight||a.id-b.id).slice(0,6)
  return {slots,confirmed,candidates,compatible:compatible.length,items:[...items].sort((a,b)=>b[1]-a[1])}
 }

 function orderEvidence(b){
  if(b.doubles)return []
  const turns=new Map()
  for(const row of b.log||[]){
   if(!turns.has(row.turn))turns.set(row.turn,[])
   turns.get(row.turn).push(row.event)
  }
  const evidence=[]
  for(const [turn,events] of turns){
   const moves=events.flatMap((event,index)=>event?.kind==='move'?[{...event,index}]:[])
   if(moves.length!==2||moves[0].side===moves[1].side||!moves.every(move=>move.order))continue
   const [first,second]=moves
   const interruption=events.slice(first.index+1,second.index).some(event=>(
    ['switch','switchOut','faint','boost','edit','field','transform','status','ability','item'].includes(event?.kind)
   ))
   const participants=moves.map(move=>b.teams[move.side].find(mon=>mon.id===move.id))
   const knownOrderEffect=participants.some(mon=>signs.has(key(mon?.item||''))||key(mon?.ability||'')==='stall')
   const samePriority=first.priority===second.priority
   const comparable=samePriority&&first.trickRoom===second.trickRoom&&!interruption&&!knownOrderEffect&&moves.every(move=>!unusualOrder.has(move.move))
   const direction=first.trickRoom?-1:1
   const scarf=comparable&&first.side===1&&!first.trickRoom&&
    first.withoutItem<second.modeledSpeed&&first.scarfSpeed>=second.modeledSpeed
   evidence.push({turn,first,second,comparable,samePriority,direction,scarf})
  }
  return evidence.reverse().slice(0,5)
 }

 const choiceItems=new Set(['choiceband','choicespecs','choicescarf'])
 function available(mon,slots,field){
  if(!mon.known?.item||!choiceItems.has(key(mon.item||''))||field.magicRoom||
   key(mon.ability||'')==='klutz'||!mon.lastMove||mon.lastMove===165)return slots
  return slots.filter(slot=>slot.id===mon.lastMove)
 }

 function project(b){
  const allies=BThreat.combatants({...b,teams:[b.teams[0].map(mon=>{
   const slots=mon.transformedMoves||mon.moves
   const selected=available(mon,slots,b.field)
   return selected===slots?mon:{...mon,[mon.transformedMoves?'transformedMoves':'moves']:selected}
  }),b.teams[1]]},0)
  const profiles=new Map()
  const foes=BThreat.combatants({...b,teams:[b.teams[0],b.teams[1].map((mon,index)=>{
   if(!D[mon.id]||!mon.hp)return mon
   const info=scouting(mon)
   profiles.set(index,info)
   const use=[...info.slots.map(slot=>({...slot,evidence:obs(slot)?'observed':mon.preset?'build':'entered'})),
    ...info.candidates.map(row=>({...BPP.slot(row.id),id:row.id,evidence:'build'}))]
   return {...mon,[mon.transformedMoves?'transformedMoves':'moves']:available(mon,use,b.field)}
  })]},1)
  return {allies,foes,profiles}
 }

 function strongest(hits){
  return hits.reduce((best,hit)=>!best||hit.damage.max>best.damage.max?hit:best,null)
 }

 function exchange(ally,foe,field){
  const reply=BThreat.pairing(ally,foe,field).reply
  const incoming=BThreat.hitters(foe,ally,field)
  const observed=strongest(incoming.filter(hit=>hit.slot.evidence==='observed'))
  const possible=strongest(incoming)
  const first=!!(reply&&incoming.length&&incoming.every(hit=>BThreat.firstTurn(ally,foe,reply,hit,field)>0))
  const beforeReply=strongest(incoming.filter(hit=>BThreat.firstTurn(ally,foe,reply,hit,field)<=0))
  const ko=reply&&!reply.restricted&&reply.damage.min>=foe.hp?'min':reply&&!reply.restricted&&reply.damage.max>=foe.hp?'roll':''
  const free=ally.hp>0&&!!possible&&(!beforeReply||beforeReply.damage.max<ally.hp)
  const pursuit=incoming.some(hit=>hit.slot.id===228&&hit.damage.max>0)
  return {ally,foe,reply,observed,possible,first,ko,free,pursuit,
   hard:free&&possible.damage.max+(beforeReply?.damage.max||0)<ally.hp,
   danger:possible?.damage.max??0}
 }

 function switchList(allies,foes,field,freeEntry){
  return allies.filter(ally=>!ally.onField).map(ally=>{
   const rows=foes.map(foe=>exchange(ally,foe,field))
   const hit=strongest(rows.map(row=>row.possible).filter(Boolean))
   const observed=strongest(rows.map(row=>row.observed).filter(Boolean))
   const dangerous=rows.reduce((top,row)=>!top||row.danger>top.danger?row:top,null)
   const survives=rows.length>0&&rows.every(row=>freeEntry?row.free:row.hard)
   const canReply=rows.some(row=>row.reply?.damage.max>0&&!row.reply.restricted)
   const unknown=rows.some(row=>!row.possible)
   const canKO=rows.some(row=>row.ko)
   const grade=!ally.hp?0:unknown?2:survives&&canReply?4:survives?3:1
   return {ally,rows,hit,observed,dangerous,survives,unknown,canReply,canKO,grade}
  }).sort((a,b)=>b.grade-a.grade||Number(b.canKO)-Number(a.canKO)||
   (b.ally.hp/Math.max(1,b.ally.maxHP)-(b.hit?.damage.max||0)/b.ally.maxHP)-
   (a.ally.hp/Math.max(1,a.ally.maxHP)-(a.hit?.damage.max||0)/a.ally.maxHP)||a.ally.index-b.ally.index)
 }

 function winPaths(allies,foes,field){
  return allies.filter(ally=>ally.hp).map(ally=>{
   const rows=foes.map(foe=>exchange(ally,foe,field))
   const clean=rows.filter(row=>row.ko==='min'&&row.first),roll=rows.filter(row=>row.ko==='roll'&&row.first)
   const pressure=rows.filter(row=>row.reply?.damage.max>0&&!row.reply.restricted)
   const blocked=rows.filter(row=>!clean.includes(row)&&!roll.includes(row))
   return {ally,rows,clean,roll,pressure,blocked,score:clean.length*5+roll.length*3+pressure.length}
  }).filter(path=>path.pressure.length).sort((a,b)=>b.score-a.score||b.ally.hp/b.ally.maxHP-a.ally.hp/a.ally.maxHP)
 }

 const tag=(label,cls='')=>`<span class="tag ${cls}">${label}</span>`
 const empty=(en,es)=>`<p class="blStrategyEmpty">${t(en,es)}</p>`
 const displayRange=(hit,entry)=>hit?`${pct(hit.damage.min/entry.maxHP*100)}–${pct(hit.damage.max/entry.maxHP*100)}`:'—'
 const hpDisplay=entry=>`${entry.mon.hpKnown?'':'≈'}${pct(entry.hp/entry.maxHP*100)} ${hpUnit()}`
 const portrait=entry=>`<div class="blStrategyMon">${pic(D[entry.mon.id],'itm')}<strong>${monName(entry.mon)}</strong></div>`
 const relative=(num,denom)=>`${num}/${denom}`
 const candidatesLabel=()=>t('Candidate moves come from bundled sets and their overlap with observed moves. No usage rates enter the ranking.','Los candidatos proceden de sets incluidos y su coincidencia con movimientos observados. La clasificación no usa tasas de uso.')
 const sources=()=>({observed:t('Observed','Observado'),build:possible(),entered:t('Entered in editor','Introducido en el editor')})
 const linkPair=(ally,foe)=>btn(t('Compare matchup','Comparar cruce'),`blPair:${ally.index}:${foe.index}`,'calc','chip')
 const defTitle=b=>b.doubles?t('Pairwise only. Combined damage, partner moves, spread modifiers and redirection can change the result.','Solo por parejas. El daño combinado, los movimientos del compañero, los ataques múltiples y la redirección pueden cambiar el resultado.'):t('Damage and turn order use the current sets, field and PP. A KO estimate assumes the move lands.','El daño y el orden usan los sets, el campo y los PP actuales. El KO estimado supone que el golpe acierta.')
 const entryLabel=()=>t('After hazards','Tras trampas')
 const notice=msg=>`<p class="blStrategyNote">${msg}</p>`

 function pathView(path,total){
  const {ally,clean,roll,blocked,pressure}=path
  const blockers=blocked.slice(0,3).map(row=>{
   const usable=row.reply&&!row.reply.restricted&&row.reply.damage.max>0
   const chip=usable?Math.max(0,row.foe.hp-row.reply.damage.max):0
   const reasons=usable?[
    moveName(row.reply.slot.id),
    !row.first?t('order uncertain or foe can act first','orden incierto o el rival puede actuar primero'):'',
    chip?`${t('needs at least','requiere al menos')} ${chip} ${hpUnit()} ${t('of prior damage for a KO roll','de daño previo para un KO según tirada')}`:''
   ]:[t('no usable attack modeled','sin ataque utilizable')]
   const reason=reasons.filter(Boolean).join(' · ')
   return `<li>${monName(row.foe.mon)} · ${reason}</li>`
  }).join('')
  return `<article class="tile stack tight"><div class="between">${portrait(ally)}${tag(hpDisplay(ally))}</div>
   <div class="wrap">${tag(t('First + KO on a hit','Primero + KO si acierta')+' '+relative(clean.length,total),clean.length?'good':'')}
   ${roll.length?tag(t('First + KO roll','Primero + KO según tirada')+' '+roll.length):''}${tag(t('Usable attacks against','Ataques utilizables contra')+' '+relative(pressure.length,total))}</div>
   ${blockers?`<small>${t('Resolve before committing','Resuelve antes de arriesgarlo')}</small><ul class="blStrategyList">${blockers}</ul>`:
    `<small>${t('Preserve this candidate and look for a free entry.','Conserva este candidato y busca una entrada libre.')}</small>`}</article>`
 }

 function switchView(row){
  const {ally,hit,observed,grade,dangerous}=row
  const labels=[t('Entry KO risk','Riesgo de KO al entrar'),t('Reply may be denied','Puede caer antes de responder'),t('Incoming damage unclear','Daño entrante incierto'),t('Survives modeled hits','Resiste golpes modelados'),t('Survives and has a reply','Resiste y puede responder')]
  const tools=dangerous&&linkPair(ally,dangerous.foe)
  return `<article class="tile stack tight"><div class="between">${portrait(ally)}${tag(labels[grade],grade<=1?'warn':grade>=3?'good':'')}</div>
   <div class="wrap">${tag(entryLabel()+' '+hpDisplay(ally))}
    ${ally.entry.damage?tag('−'+ally.entry.damage+' '+hpUnit(),'warn'):''}
    ${ally.entry.speedStage?tag(`${ally.entry.speedStage>0?'+':''}${ally.entry.speedStage} ${t('Speed','Velocidad')}`):''}
    ${ally.entry.status?tag(esc(ally.entry.status),'warn'):''}</div>
   ${observed?`<small>${t('Observed attack','Ataque observado')} · ${moveName(observed.slot.id)} · ${displayRange(observed,ally)} ${t('of max HP','de PS máx.')}</small>`:''}
   ${hit&&hit.slot.id!==observed?.slot.id?`<small>${sources()[hit.slot.evidence]} · ${moveName(hit.slot.id)} · ${displayRange(hit,ally)} ${t('of max HP','de PS máx.')}</small>`:''}
   ${row.rows.some(match=>match.pursuit)?`<small>${t('Pursuit can threaten the Pokémon leaving the field.','Persecución puede amenazar al Pokémon que se retira.')}</small>`:''}
   ${tools?`<div>${tools}</div>`:''}</article>`
 }

 function planView(b,model){
  const {allies,foes}=model,active=foes.filter(foe=>foe.onField)
  const paths=winPaths(allies,foes,b.field)
  const forced=!allies.some(ally=>ally.onField)
  const free=controls.entry==='free'||forced
  const switches=switchList(allies,active,b.field,free)
  return `<div class="blStrategyGrid">${card(`<h2>${t('Win conditions','Condiciones de victoria')}</h2>
   <p>${t('Compare finishers against every known opponent with HP remaining. Unseen reserves can change the plan.','Compara posibles rematadores contra cada rival conocido con PS. Las reservas desconocidas pueden cambiar el plan.')}</p>
   ${paths.length?paths.slice(0,3).map(path=>pathView(path,foes.length)).join(''):empty('Add usable attacks and an opponent to identify a finisher.','Añade ataques utilizables y un rival para identificar un rematador.')}`,'blStrategyPanel stack tight')}
   ${card(`<div class="between"><h2>${t('Switch assistant','Asistente de cambios')}</h2>${active.length?tag(active.map(row=>monName(row.mon)).join(' / ')):''}</div>
   <div class="wrap">${btn(t('Switch into attack','Cambiar ante un ataque'),'blStratEntry:switch','','chip'+(free?'':' on'))}
    ${btn(t('Free entry','Entrada libre'),'blStratEntry:free','','chip'+(free?' on':''))}</div>
   <p>${forced?t('All active allies have fainted or left the field. Comparing free entries.','Los aliados activos se han debilitado o retirado. Se comparan entradas libres.'):free?t('Check hazards and possible attacks before your reply.','Comprueba las trampas y los ataques posibles antes de responder.'):t('Allow one hit on entry and another if the opponent can act before your reply.','Cuenta un golpe al entrar y otro si el rival puede actuar antes de tu respuesta.')}</p>
   ${active.length&&switches.length?switches.map(switchView).join(''):empty('A reserve ally and an active opponent are needed to rank switches.','Se necesita un aliado en reserva y un rival activo para clasificar los cambios.')}`,'blStrategyPanel stack tight')}</div>${notice(defTitle(b))}`
 }

 function orderView(b,evidence){
  return card(`<h2>${t('Observed move order','Orden observado')}</h2>
   ${evidence.length?evidence.map(row=>`<article class="tile stack tight"><div class="between"><strong>${esc(name(row.first))} ${t('acted before','actuó antes que')} ${esc(name(row.second))}</strong>${tag(t('Turn','Turno')+' '+row.turn)}</div>
   <small>${moveName(row.first.move)} → ${moveName(row.second.move)} · ${row.comparable?
    row.direction<0?t('Equal modeled priority in Trick Room','Misma prioridad estimada con Espacio Raro'):t('Equal modeled priority','Misma prioridad estimada'):
    row.samePriority?t('Other effects can invalidate a Speed comparison','Otros efectos pueden invalidar la comparación de Velocidad'):t('Different modeled priorities','Prioridades estimadas distintas')}</small></article>`).join(''):
    b.doubles?empty('Speed evidence is available for singles with two recorded actions in a numbered turn.','Los datos de Velocidad están disponibles en individuales con dos acciones registradas en un turno numerado.'):
    empty('Record both sides using moves in the same numbered turn to compare action order.','Registra movimientos de ambos lados en el mismo turno numerado para comparar el orden.')}
   <small>${t('A tie, different priority, Speed changes, items, abilities or missing lines can explain the order.','Un empate, distinta prioridad, cambios de Velocidad, objetos, habilidades o líneas omitidas pueden explicar el orden.')}</small>`,'blStrategyPanel stack tight')
 }

 function itemView(foe,info,evidence){
  const mon=foe.mon,history=mon.itemEvidence
  const scarf=!mon.known?.item&&evidence.find(row=>row.scarf&&row.first.id===mon.id)
  const gone=['consumed','removed','lost'].includes(history?.kind)
  const revealed=history?.item&&!gone&&key(mon.item||'')===key(history.item)
  const label=mon.item?esc(mon.item):mon.known?.item?t('None currently recorded','Sin objeto registrado actualmente'):t('Unknown','Desconocido')
  return `<div class="stack tight"><div class="between"><strong>${t('Held item','Objeto equipado')}</strong>${tag(label,mon.known?.item?'good':'')}</div>
   ${history?`<small>${esc(history.item)} · ${gone?history.kind==='consumed'?t('Consumed','Consumido'):t('Removed','Retirado'):t('Revealed in log','Revelado en el registro')} · ${t('Turn','Turno')} ${history.turn}</small>`:''}
   ${mon.item&&!revealed?`<small>${mon.known?.item?t('Entered in editor','Introducido en el editor'):t('Assumed by the current set','Supuesto por el set actual')}</small>`:''}
   ${!mon.known?.item&&info.items.length?`<small>${t('Bundled set candidates','Candidatos de sets incluidos')} · ${info.items.slice(0,4).map(([item])=>esc(item)).join(', ')}</small>`:''}
   ${scarf?`<small>${t('Choice Scarf could explain turn','Pañuelo Elegido podría explicar el turno')} ${scarf.turn}. ${t('The entered stats, abilities and missing effects could also explain it.','Las estadísticas introducidas, las habilidades y los efectos no registrados también podrían explicarlo.')}</small>`:''}</div>`
 }

 function evidenceView(b,model){
  const evidence=orderEvidence(b)
  return `<div class="blStrategyGrid">${card(`<h2>${t('Likely opponent moves','Movimientos probables del rival')}</h2><p>${candidatesLabel()}</p>
   ${model.foes.length?model.foes.map(foe=>{
    const info=model.profiles.get(foe.index)
    return `<article class="tile stack tight"><div class="between">${portrait(foe)}${tag(relative(info.confirmed.length,4)+' '+t('observed','observados'))}</div>
    <div class="wrap">${info.slots.map(slot=>tag(`${moveName(slot.id)} · ${obs(slot)?t('Observed','Observado'):foe.mon.preset?possible():t('Entered','Introducido')}${slot.pp===0?' · 0 PP':''}`,obs(slot)?'good':'')).join('')}</div>
    ${info.candidates.length?`<ul class="blStrategyList">${info.candidates.map(row=>`<li>${moveName(row.id)} · ${row.curated?t('Curated set','Set seleccionado'):t('Generated set','Set generado')}${row.overlap?` · ${t('Revealed moves shared','Movimientos revelados en común')} ${row.overlap}`:''}</li>`).join('')}</ul>`:''}
    ${itemView(foe,info,evidence)}</article>`
   }).join(''):empty('Add an opponent to compare observed and candidate moves.','Añade un rival para comparar movimientos observados y candidatos.')}`,'blStrategyPanel stack tight')}
   ${orderView(b,evidence)}</div>`
 }

 const boosts={neutral:[0,0,0],dragon:[1,0,1],swords:[2,0,0],nasty:[0,2,0],quiver:[0,1,1]}
 const stageNames={attack:['Attack change','Cambio de Ataque'],special:['Sp. Atk change','Cambio de At. Esp.'],speed:['Speed change','Cambio de Velocidad']}
 function boosted(ally,field,changes){
  const stages=[...ally.projected.boosts]
  for(const [index,stat] of [[1,'attack'],[3,'special'],[5,'speed']])stages[index]=Math.max(-6,Math.min(6,stages[index]+changes[stat]))
  const projected={...ally.projected,boosts:stages}
  return {...ally,projected,speed:BMath.speed(projected,field)}
 }

 function sweeper(ally,foes,field,changes){
  const after=boosted(ally,field,changes)
  return {before:ally,after,rows:foes.map(foe=>({before:exchange(ally,foe,field),after:exchange(after,foe,field)}))}
 }

 const selectOption=(value,label,selected)=>`<option value="${esc(value)}" ${String(value)===String(selected)?'selected':''}>${esc(label)}</option>`
 const selectControl=(command,label,options)=>`<label class="field">${label}<select data-bl-strategy="${command}">${options}</select></label>`
 const pokemonOptions=(members,index)=>members.map(member=>selectOption(member.index,name(member.mon),index)).join('')
 const selectedMember=(members,index)=>members.find(member=>String(member.index)===index)||members.find(member=>member.onField)||members[0]
 function stageText(value){return value>0?'+'+value:String(value)}

 function sweepView(b,model){
  const ally=selectedMember(model.allies,controls.sweeper)
  const head=`<h2>${t('Sweeper calculator','Calculadora de barrido')}</h2><p>${t('Compare one attack before and after hypothetical boosts. The scenario starts after entry hazards and keeps the current weather and field.','Compara un ataque antes y después de cambios de nivel hipotéticos. El escenario empieza tras las trampas y conserva el clima y el campo actuales.')}</p>`
  if(!ally||!model.foes.length)return card(head+empty('Add an ally and an opponent to model a sweep.','Añade un aliado y un rival para modelar un barrido.'),'blStrategyPanel stack tight')
  const result=sweeper(ally,model.foes,b.field,controls)
  const labels=[['neutral','Reset','Restablecer'],['dragon','Dragon Dance','Danza Dragón'],['swords','Swords Dance','Danza Espada'],['nasty','Nasty Plot','Maquinación'],['quiver','Quiver Dance','Danza Aleteo']]
  const koLabel=row=>row.ko==='min'?t('KO on hit','KO si acierta'):row.ko==='roll'?t('KO roll','KO según tirada'):row.reply?.restricted?t('Conditional','Condicional'):'—'
  const orderLabel=row=>row.first?t('First in model','Primero en el modelo'):t('Can be outsped or tied','Puede ser superado o empatar')
  const replyCell=row=>row.reply?`${moveName(row.reply.slot.id)}<small>${displayRange(row.reply,row.foe)} · ${koLabel(row)}</small>`:'—'
  return card(`${head}<div class="blStrategyControls">${selectControl('blStratSweeper',t('Sweeper','Rematador'),pokemonOptions(model.allies,ally.index))}
   ${Object.entries(stageNames).map(([stat,label])=>selectControl('blStratStage:'+stat,t(...label),Array.from({length:13},(_,i)=>selectOption(i-6,stageText(i-6),controls[stat])).join(''))).join('')}</div>
   <div class="wrap">${labels.map(([id,en,es])=>btn(t(en,es),'blStratBoost:'+id,'','chip')).join('')}</div>
   <div class="wrap">${tag(t('Effective Speed','Velocidad efectiva')+' '+result.before.speed+' → '+result.after.speed)}${tag(entryLabel()+' '+hpDisplay(ally))}</div>
   <div class="blStrategyTable"><table><thead><tr><th scope="col">${t('Opponent','Rival')}</th><th scope="col">${t('Before','Antes')}</th><th scope="col">${t('After','Después')}</th><th scope="col">${t('Order after boost','Orden tras el cambio')}</th></tr></thead><tbody>
   ${result.rows.map(({before,after})=>`<tr><th scope="row">${monName(after.foe.mon)}<small>${hpDisplay(after.foe)}</small></th>
    <td>${replyCell(before)}</td><td>${replyCell(after)}</td>
    <td>${after.possible&&after.reply?orderLabel(after):'—'}${after.possible?`<small>${t('Incoming','Entrante')} · ${moveName(after.possible.slot.id)} · ${displayRange(after.possible,ally)}</small>`:''}</td></tr>`).join('')}
   </tbody></table></div>${notice(t('Ranges are shares of maximum HP. Setup turns, incoming damage during setup and consecutive moves are outside this calculation. The presets change Attack, Sp. Atk and Speed only.','Los rangos son porcentajes de PS máximos. Se excluyen los turnos de preparación, el daño durante la preparación y los movimientos consecutivos. Los ejemplos solo cambian Ataque, At. Esp. y Velocidad.'))}${notice(defTitle(b))}`,'blStrategyPanel stack tight')
 }

 const bossProfiles={
  trainer:{label:['Trainer or story boss','Entrenador o jefe de historia'],plan:[
   ['Use a lead with immediate damage or a resistance to the boss’s observed attack.','Elige un inicial con daño inmediato o resistencia al ataque observado del jefe.'],
   ['Keep one healthy reserve to answer the strongest known attack and a second to finish if the lead falls.','Conserva una reserva sana para responder al ataque conocido más fuerte y otra para rematar si cae el inicial.'],
   ['Record each new phase or opposing species and check the matchups again.','Registra cada fase o especie rival nueva y vuelve a revisar los cruces.']]},
  raid:{label:['Cooperative raid','Incursión cooperativa'],plan:[
   ['Verify entry requirements and phase rules for this raid. Agree on who handles damage, protection and recovery.','Verifica los requisitos de acceso y las reglas de cada fase. Acordad quién se ocupa del daño, la protección y la recuperación.'],
   ['Choose a damaging move for the target phase and keep a backup if the boss blocks your main plan.','Elige un ataque para la fase objetivo y conserva una alternativa si el jefe bloquea el plan principal.'],
   ['Check adds and target changes before planning setup. Enter observed boss moves as they appear.','Comprueba refuerzos y cambios de objetivo antes de planear mejoras. Introduce los movimientos del jefe según aparezcan.']]},
  alpha:{label:['Alpha encounter','Encuentro alfa'],plan:[
   ['Use a healthy lead that can take a known hit while you scout its attacks.','Usa un inicial sano que pueda resistir un ataque conocido mientras averiguas sus movimientos.'],
   ['If catching, bring controlled damage and a status option. Check the Wild encounter panel for the catch estimate.','Para capturarlo, lleva daño controlado y un movimiento de estado. Consulta el panel de encuentros salvajes para estimar la captura.'],
   ['Keep a reserve that covers the lead’s weaknesses if the fight lasts longer than planned.','Conserva una reserva que cubra las debilidades del inicial si el combate se alarga.']]}
 }
 const bossRoles={
  recovery:{label:['Recovery','Recuperación'],moves:new Set([105,135,156,208,234,235,236,273,303,355,456,505])},
  protection:{label:['Protection','Protección'],moves:new Set([113,115,182,197,469,501])},
  status:{label:['Status support','Apoyo de estado'],moves:new Set([77,78,79,86,92,95,147,261,281])},
  capture:{label:['Controlled HP','PS controlados'],moves:new Set([206])}
 }

 function bossPlan(allies,foe,field){
  const roles=Object.entries(bossRoles).map(([id,role])=>({id,...role,members:allies.flatMap(ally=>{
   const moves=ally.moves.filter(slot=>slot.pp>0&&role.moves.has(slot.id))
   return ally.hp&&moves.length?[{ally,moves}]:[]
  })}))
  const hitters=foe?allies.filter(ally=>ally.hp).map(ally=>{
   const hits=BThreat.hitters(ally,foe,field).filter(hit=>!hit.restricted&&hit.damage.max>0)
   return {ally,foe,hit:hits[0]}
  }).filter(row=>row.hit).sort((a,b)=>b.hit.pressure-a.hit.pressure):[]
  return {roles,hitters}
 }

 function bossView(b,model){
  const profile=bossProfiles[controls.profile],boss=selectedMember(model.foes,controls.boss),raid=controls.profile==='raid'
  const plan=bossPlan(model.allies,boss,b.field)
  const lead=plan.hitters.slice(0,3)
  const weak=boss?types.filter(type=>eff(type,D[boss.mon.id].t)>1):[]
  return `<div class="blStrategyGrid">${card(`<h2>${t('PvE boss prep','Preparación de jefes JcE')}</h2>
   <div class="blStrategyControls">${selectControl('blStratProfile',t('Encounter','Encuentro'),Object.entries(bossProfiles).map(([id,row])=>selectOption(id,t(...row.label),controls.profile)).join(''))}
    ${boss?selectControl('blStratBoss',t('Target','Objetivo'),pokemonOptions(model.foes,boss.index)):''}</div>
   ${boss?`<div class="wrap">${portrait(boss)}${typesOf(D[boss.mon.id])}</div>${weak.length?`<small>${t('Base type weaknesses','Debilidades de tipo base')} · ${weak.map(type=>esc(type)).join(', ')}</small>`:''}`:
    empty('Add the boss as an opponent to compare your team’s attacks.','Añade el jefe como rival para comparar los ataques de tu equipo.')}
   <ol class="blStrategyList">${profile.plan.map(point=>`<li>${t(...point)}</li>`).join('')}</ol>
   ${raid?`<div>${ext('https://forums.pokemmo.com/index.php?/topic/192933-changelog-halloween-2025/',t('Official raid notes','Notas oficiales de incursiones'))}</div>`:''}`,'blStrategyPanel stack tight')}
   ${card(`<h2>${t('Team coverage','Cobertura del equipo')}</h2>
   ${lead.length?lead.map(({ally,foe,hit})=>`<article class="tile between"><div class="stack tight">${portrait(ally)}<small>${moveName(hit.slot.id)}${raid?'':` · ${displayRange(hit,foe)} ${t('of max HP','de PS máx.')}`}</small></div>${linkPair(ally,foe)}</article>`).join(''):
    empty('Enter damaging moves on your team to compare leads.','Introduce ataques en tu equipo para comparar iniciales.')}
   <div class="blStrategyRoles">${plan.roles.filter(role=>controls.profile==='alpha'||role.id!=='capture').map(role=>`<dl><dt>${t(...role.label)}</dt><dd>${role.members.length?role.members.map(({ally,moves})=>`${monName(ally.mon)} · ${moves.map(slot=>moveName(slot.id)).join(', ')}`).join('<br>'):t('No available move recorded','Sin movimiento disponible registrado')}</dd></dl>`).join('')}</div>
   ${notice(raid?t('Recommendations use standard battle matchups. Verify raid move restrictions, phases and damage in game.','Las sugerencias usan cruces de combate estándar. Verifica en el juego las restricciones, fases y daño de la incursión.'):defTitle(b))}`,'blStrategyPanel stack tight')}</div>`
 }

 function action(command,value){
  if(command==='blStratPane'&&Object.hasOwn(panes,value))controls.pane=value
  else if(command==='blStratEntry'&&['switch','free'].includes(value))controls.entry=value
  else if(command==='blStratProfile'&&Object.hasOwn(bossProfiles,value))controls.profile=value
  else if(command==='blStratSweeper'&&/^[0-5]$/.test(value))controls.sweeper=value
  else if(command==='blStratBoss'&&/^[0-5]$/.test(value))controls.boss=value
  else if(command==='blStratStage'){
   const [stat,stage]=value.split(':')
   if(!Object.hasOwn(stageNames,stat)||!/^[-+]?[0-6]$/.test(stage))return false
   controls[stat]=Number(stage)
  }else if(command==='blStratBoost'&&Object.hasOwn(boosts,value)){
   [controls.attack,controls.special,controls.speed]=boosts[value]
  }else return false
  render()
  return true
 }

 function view(b){
  const model=project(b)
  const body={plan:planView,evidence:evidenceView,sweep:sweepView,boss:bossView}[controls.pane](b,model)
  return `<div class="blStrategy stack"><div class="blStrategyNav" aria-label="${t('Strategy tools','Herramientas de estrategia')}">${Object.entries(panes).map(([key,label])=>
   `<button data-act="blStratPane:${key}" aria-pressed="${key===controls.pane}">${t(...label)}</button>`).join('')}</div>${body}</div>`
 }

 const reset=()=>Object.assign(controls,defaults)
 return {view,action,reset,scouting,orderEvidence,project,exchange,switchList,winPaths,sweeper,bossPlan}
})()
