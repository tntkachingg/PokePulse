const BThreat=(()=>{
 const setup=new Set(['swordsdance','nastyplot','dragondance','calmmind','bulkup','quiverdance','shellsmash','agility','rockpolish','coil','curse','growth','tailglow','bellydrum','honeclaws','workup','shiftgear','raindance','sunnyday','trickroom','tailwind'])
 const conditional=new Set(['suckerpunch','focuspunch','fakeout','lastresort','counter','mirrorcoat','metalburst','mefirst','dreameater','snore','endeavor','bide','solarbeam','skullbash','skyattack','fly','dig','dive','bounce','razorwind','shadowforce'])
 const sleepingOrFrozen=new Set(['sleep','asleep','slp','freeze','frozen','frz'])
 const asleepUsable=new Set(['snore','sleeptalk'])
 const limit=n=>Math.max(0,Math.min(1,n))
 const tr=typeof uiPair==='function'?uiPair:((en,es)=>state.language==='es'?es:en)
 const hpUnit=()=>tr('HP','PS')
 const observed=m=>m.observed===true||m.uses>0
 const percent=n=>`${Math.round(n*100)}%`

 function combatants(battle,side){
  const active=battle.active[side]
  return battle.teams[side].flatMap((mon,index)=>{
   if(!mon||!D[mon.id]||!(mon.hp>0))return []
   const species=D[mon.id],onField=active.includes(index),maxHP=BMath.stats(mon)[0]
   const current=Math.max(1,BMath.currentHP(mon,maxHP))
   const entry=onField?{damage:0}:BMath.entry(mon,battle.field)
   const hp=Math.max(0,current-entry.damage)
   const projected={...mon,hp:hp/maxHP*100,hpValue:hp,status:entry.status||mon.status,boosts:onField?mon.boosts:[0,0,0,0,0,entry.speedStage||0]}
   const moves=(mon.transformedMoves||mon.moves).filter(m=>V[m.id]),available=moves.filter(m=>m.pp>0)
   const attacks=available.filter(m=>V[m.id].c!=='Status')
   const scouted=moves.filter(observed).length
   return [{mon,index,species,onField,current,maxHP,entry,hp,projected,moves,attacks,scouted,
    stats:BMath.stats(projected),speed:BMath.speed(projected,battle.field),
    utility:available.filter(m=>setup.has(key(V[m.id].n))),
    provisional:mon.preset||mon.assumed||!mon.known?.item||!mon.known?.ability||scouted<4}]
  })
 }

 function hitters(from,to,field){
  if(!from.hp||!to.hp)return []
  return from.attacks.flatMap(slot=>{
   const move=V[slot.id],damage=BMath.damage(from.projected,to.projected,slot.id,field)
   if(!Number.isFinite(damage.min)||!Number.isFinite(damage.max))return []
   const label=key(move.n),impeded=sleepingOrFrozen.has(key(from.projected.status))&&!asleepUsable.has(label)
   const restricted=conditional.has(label)||impeded||slot.minPP===0,accuracy=limit((move.a||100)/100)
   const share=damage.rolls.reduce((total,roll,i)=>total+limit(roll/to.hp)*damage.weights[i],0)
   const pressure=share*accuracy*(restricted ? .55 : 1)
   return [{slot,move,damage,restricted,pressure,share,priority:BMath.priority(from.projected,slot.id,field)}]
  }).sort((a,b)=>b.pressure-a.pressure||Number(observed(b.slot))-Number(observed(a.slot))||b.slot.pp-a.slot.pp)
 }

 function firstTurn(ally,foe,reply,hit,field){
  if(!reply||!hit||reply.restricted||hit.restricted)return 0
  if(reply.priority!==hit.priority)return Math.sign(reply.priority-hit.priority)
  return Math.sign(ally.speed-foe.speed)*(field.trickRoom>0?-1:1)
 }

 function pairing(ally,foe,field){
  const hits=hitters(foe,ally,field),replies=hitters(ally,foe,field),hit=hits[0]
  const canFinish=x=>!x.restricted&&x.damage.max>=foe.hp&&hits.every(y=>firstTurn(ally,foe,x,y,field)>0)
  const reply=replies.find(x=>canFinish(x)&&x.damage.min>=foe.hp)||replies.find(canFinish)||replies.find(x=>!x.restricted&&x.damage.max>0)||replies[0]
  const order=firstTurn(ally,foe,reply,hit,field)
  const worstIncoming=Math.max(0,...hits.map(x=>x.damage.max))
  const finishFirst=order>0&&canFinish(reply)
  const covered=!ally.hp||!foe.hp||!hit||!reply?'unknown':
   worstIncoming<=ally.hp*.45&&reply.pressure>=.4&&!reply.restricted?'answer':
   finishFirst?'revenge':worstIncoming>=ally.hp?'risk':'contested'
  const typePressure=Math.max(...foe.species.t.map(t=>eff(t,ally.species.t)))
  const limited=foe.moves.length<4||foe.mon.preset||foe.scouted<4
  const fallbackPressure=limited?limit(typePressure/4)*.35:0
  const exposure=ally.hp&&foe.hp?Math.max(hit?.pressure??0,hit?0:fallbackPressure):0
  const biggest=hits.reduce((a,x)=>!a||x.share>a.share?x:a,null)
  return {ally,foe,hit,reply,order,covered,exposure,limited,typePressure,biggest,worstIncoming,
   actsFirst:!!(reply&&hit&&hits.every(x=>firstTurn(ally,foe,reply,x,field)>0)),
   uncertain:ally.provisional||foe.provisional||hits.length!==foe.attacks.length||replies.length!==ally.attacks.length}
 }

 function rank(foe,pairs){
  if(!foe.hp)return {foe,pairs,score:0}
  const playable=pairs.filter(p=>p.ally.hp>0)
  const pressures=playable.map(p=>p.exposure),peak=Math.max(0,...pressures)
  const average=pressures.length?pressures.reduce((total,p)=>total+p,0)/pressures.length:0
  const faster=playable.length?playable.filter(p=>p.order<0).length/playable.length:0
  const boosts=Math.max(0,...[1,3,5].map(i=>foe.projected.boosts[i]||0))
  const pp=foe.attacks.reduce((total,m)=>total+m.pp,0)
  const base=limit(Math.max(foe.stats[1],foe.stats[3])/230)
  const health=foe.hp/foe.maxHP
  const score=Math.round(100*limit(.40*peak+.22*average+.10*faster+.12*base+.08*health+
   .04*limit(pp/12)+.05*limit(boosts/3)+(foe.utility.length ? .06 : 0)+(foe.onField ? .07 : 0)))
  const damageShare=playable.reduce((v,p)=>v+(p.biggest?.share||0),0)/(playable.length||1)
  const koRisks=playable.filter(p=>p.worstIncoming>=p.ally.hp).length
  return {foe,pairs,score,damageShare,koRisks}
 }

 function analyze(battle){
  const allies=combatants(battle,0),foes=combatants(battle,1)
  const ranked=foes.map(foe=>rank(foe,allies.map(ally=>pairing(ally,foe,battle.field))))
   .sort((a,b)=>b.score-a.score||a.foe.index-b.foe.index)
  return {allies,ranked}
 }

 const name=entry=>esc(entry.species.n)
 const moveName=move=>esc(move.n)
 const monIcon=entry=>pic(entry.species,'blThreatSprite')
 const pairAct=p=>`blPair:${p.ally.index}:${p.foe.index}`
 const slotLabel=entry=>entry.onField?tr('Active','En combate'):tr('Reserve','En reserva')

 function range(result,target){
  if(!result)return '—'
  const {min,max}=result.damage
  return min===max?percent(max/target.maxHP):`${percent(min/target.maxHP)}–${percent(max/target.maxHP)}`
 }

 function evidence(entry){
  const info=[]
  if(entry.scouted)info.push(`${entry.scouted} ${tr('observed','observados')}`)
  if(entry.mon.preset&&entry.scouted<entry.moves.length)info.push(tr('Possible preset','Set posible'))
  if(!entry.mon.preset&&entry.scouted<entry.moves.length)info.push(tr('Entered moves','Movimientos introducidos'))
  if(!entry.moves.length)info.push(tr('Moves unknown','Movimientos desconocidos'))
  if(entry.mon.prediction?.count)info.push(tr('Stats from damage','Estadísticas según daño'))
  else if(entry.mon.assumed)info.push(tr('Estimated stats','Estadísticas estimadas'))
  if(entry.mon.hpKnown===false)info.push(tr('Estimated HP','PS estimados'))
  if(!entry.mon.known?.item||!entry.mon.known?.ability)info.push(tr('Item or ability unconfirmed','Objeto o habilidad sin confirmar'))
  return info.join(' · ')
 }

 function dangerTags(r){
  const {foe,pairs}=r,tags=[]
  const strongest=pairs.filter(p=>p.hit&&p.exposure>0).sort((a,b)=>b.exposure-a.exposure)[0]
  if(strongest){
   const {hit,ally}=strongest
   const qualifier=observed(hit.slot)?tr('Observed','Observado'):foe.mon.preset?tr('Possible','Posible'):tr('Entered','Introducido')
   tags.push(`${qualifier} · ${moveName(hit.move)} ${range(hit,ally)} ${tr('vs.','contra')} ${name(ally)}`)
  }else if(foe.hp&&pairs.some(p=>p.limited&&p.typePressure>=2))tags.push(tr('Possible type pressure','Presión por tipo posible'))
  const outruns=pairs.filter(p=>p.order<0).length
  if(outruns)tags.push(tr(`Acts first in ${outruns} modeled matchups`,`Actúa primero en ${outruns} cruces simulados`))
  if(foe.utility.length)tags.push(tr('Setup option','Preparación posible')+' · '+foe.utility.slice(0,2).map(x=>moveName(V[x.id])).join(', '))
  if(foe.projected.boosts.some(x=>x>0))tags.push(tr('Boosted','Estadísticas aumentadas'))
  if(foe.entry.damage)tags.push(foe.hp?tr(`Entry damage ${foe.entry.damage} HP`,`Entrada: −${foe.entry.damage} PS`):tr('May faint on entry','Puede debilitarse al entrar'))
  if(foe.entry.status)tags.push(tr('Entry status possible','Posible problema de estado al entrar'))
  if(foe.moves.some(x=>x.pp===0))tags.push(tr('Move out of PP','Movimiento sin PP'))
  if(foe.moves.some(x=>x.minPP===0&&x.pp>0))tags.push(tr('PP may be exhausted','PP posiblemente agotados'))
  if(foe.attacks.some(x=>x.pp<=2))tags.push(tr('Attack low on PP','Ataque con pocos PP'))
  return tags.map(t=>`<span>${t}</span>`).join('')
 }

 function threatCard(r){
  const {foe,score}=r,rating=score>=65?'risk':score>=35?'contested':'answer'
  return `<article class="blThreatEntry" data-tone="${rating}">
   <div class="blThreatIdentity">${monIcon(foe)}<div><h3>${name(foe)}</h3><small>${slotLabel(foe)} · ${percent(foe.current/foe.maxHP)} ${hpUnit()} · ${foe.speed} ${tr('Speed','Velocidad')}</small></div><div class="blThreatScore" title="${tr('Relative threat score','Puntuación relativa de amenaza')}"><strong>${score}</strong><small>/ 100</small></div></div>
   <div class="blThreatBar" aria-hidden="true"><i style="width:${score}%"></i></div>
   ${r.damageShare>0?`<small>${tr('Average HP at risk','PS medios en riesgo')} · ${percent(r.damageShare)} · ${tr('Possible KOs','KO posibles')} ${r.koRisks}</small>`:''}
   <div class="blThreatFactors">${dangerTags(r)}</div><small>${evidence(foe)}</small>
  </article>`
 }

 const outcomes=()=>({answer:tr('Response candidate','Respuesta posible'),revenge:tr('Revenge KO candidate','Remate posible'),risk:tr('KO risk','Riesgo de caer'),contested:tr('Contested','Disputado'),unknown:tr('Incomplete','Incompleto')})

 function responses(ranked){
  const byAlly=new Map()
  for(const {foe,pairs} of ranked){
   const rankedPairs=pairs.filter(p=>['answer','revenge'].includes(p.covered)).sort((a,b)=>
    Number(b.covered==='answer')-Number(a.covered==='answer')||b.reply.pressure-a.reply.pressure)
   const pick=rankedPairs[0]
   if(!pick)continue
   if(!byAlly.has(pick.ally.index))byAlly.set(pick.ally.index,{ally:pick.ally,targets:[]})
   byAlly.get(pick.ally.index).targets.push({foe,pick,only:rankedPairs.length===1})
  }
  return [...byAlly.values()]
 }

 function responseCard(ranked){
  const picks=responses(ranked)
  const body=picks.length?picks.map(({ally,targets})=>`<article class="blThreatReserve">
   <div class="blThreatIdentity">${monIcon(ally)}<div><h3>${name(ally)}</h3><small>${slotLabel(ally)} · ${percent(ally.current/ally.maxHP)} ${hpUnit()}</small></div></div>
   ${targets.map(({foe,pick,only})=>{
    const action=pick.covered==='revenge'?tr('Consider after a knockout or safe entry.','Considéralo tras un debilitamiento o una entrada segura.'):
     ally.onField?tr('Consider staying in.','Considera seguir en combate.'):tr('Consider switching in on the modeled attacks.','Considera cambiar ante los ataques simulados.')
    const entry=ally.entry.damage?tr(` Switch-in costs about ${ally.entry.damage} HP.`,` La entrada cuesta unos ${ally.entry.damage} PS.`):''
    const backup=only?tr(' Only current candidate.',' Única opción actual.') : ''
    const risk=pick.uncertain?tr(' Verify assumptions and missing attacks.',' Comprueba los supuestos y los ataques desconocidos.') : ''
    return `<button type="button" class="blThreatResponse" data-act="${pairAct(pick)}"><b>${name(foe)} · ${moveName(pick.reply.move)} ${range(pick.reply,foe)}</b><span>${action}${entry}${backup}${risk}</span></button>`
   }).join('')}
  </article>`).join(''):`<p>${tr('No clear response in the current model. Use the grid to inspect damage and enter any missing moves.','La simulación actual no muestra una respuesta clara. Revisa el daño en la tabla e introduce los movimientos que falten.')}</p>`
  return card(`<div class="blThreatHeading">${ic('shield')}<h2>${tr('Teammates to preserve','Compañeros que conviene conservar')}</h2></div>${body}`,'blThreatPanel')
 }

 function cell(p,labels){
  const {ally,foe,covered,hit,reply}=p
  const outcome=!ally.hp||!foe.hp?tr('Entry KO risk','Riesgo al entrar'):labels[covered]
  const out=range(reply,foe),incoming=range(hit,ally)
  const detail=[`${name(ally)} ${tr('vs.','contra')} ${name(foe)}`,outcome,`${tr('Deals','Inflige')} ${out}`,`${tr('Takes','Recibe')} ${incoming}`,tr('Open Damage','Abrir Daño')].join(' · ')
  return `<td><button type="button" data-act="${pairAct(p)}" data-tone="${!ally.hp||!foe.hp?'risk':covered}" class="blThreatCell" aria-label="${detail}">
   <b>${outcome}</b><span>${tr('Deals','Inflige')} <strong>${out}</strong></span><span>${tr('Takes','Recibe')} <strong>${incoming}</strong></span>
  </button></td>`
 }

 function matchupGrid(allies,ranked){
  const labels=outcomes()
  return card(`<div class="blThreatHeading">${ic('chart')}<h2 id="blThreatGridHeading">${tr('Matchup grid','Tabla de cruces')}</h2></div>
   <p id="blThreatGridHelp">${tr('Damage is a share of max HP. Select a matchup to inspect rolls, conditions, and individual moves.','El daño se expresa como porcentaje de los PS máximos. Selecciona un cruce para consultar las tiradas, las condiciones y cada movimiento.')}</p>
   <div class="blThreatGridScroll" role="region" tabindex="0" aria-labelledby="blThreatGridHeading" aria-describedby="blThreatGridHelp"><table>
   <thead><tr><th scope="col">${tr('Opponent','Rival')} / ${tr('Your team','Tu equipo')}</th>${allies.map(a=>`<th scope="col">${monIcon(a)}${name(a)}<small>${a.entry.damage?tr(`Entry −${a.entry.damage} HP`,`Entrada −${a.entry.damage} PS`):slotLabel(a)}</small></th>`).join('')}</tr></thead>
   <tbody>${ranked.map(r=>`<tr><th scope="row">${monIcon(r.foe)}${name(r.foe)}<small>${r.score} / 100</small></th>${r.pairs.map(p=>cell(p,labels)).join('')}</tr>`).join('')}</tbody>
   </table></div>`,'blThreatGrid')
 }

 // Compare one landed attack per teammate. A knockout costs only the HP left,
 // so one large overkill cannot outweigh several unfavorable matchups.
 function plan(model){
  const ranked=model.ranked.filter(r=>r.foe.hp>0&&r.pairs.some(p=>p.ally.hp>0))
  const top=ranked.sort((a,b)=>b.damageShare-a.damageShare||b.koRisks-a.koRisks||b.score-a.score)[0]
  if(!top)return null
  const pairs=top.pairs.filter(p=>p.ally.hp)
  const exposed=pairs.filter(p=>p.biggest?.share>0).sort((a,b)=>b.biggest.share-a.biggest.share||
   Number(b.ally.onField)-Number(a.ally.onField)||b.biggest.damage.max/b.ally.hp-a.biggest.damage.max/a.ally.hp)[0]
  const replies=pairs.filter(p=>p.hit&&p.reply&&!p.reply.restricted&&p.reply.damage.max>0&&p.foe.attacks.length&&
    (p.actsFirst||p.worstIncoming<p.ally.hp)).map(p=>{
     const {ally,reply,foe,actsFirst,worstIncoming}=p
     // If slower after switching in, the ally may need to absorb two hits.
     const canSwitch=!ally.onField&&worstIncoming*(actsFirst?1:2)<ally.hp
     const finish=reply.damage.min>=foe.hp,canFinish=reply.damage.max>=foe.hp
     const value=(finish?5:canFinish?2:0)+reply.pressure+(ally.onField?1.5:canSwitch?1:0)+
      (actsFirst?.75:0)-limit(worstIncoming/ally.hp)
     return {p,canSwitch,finish,canFinish,value}
  }).sort((a,b)=>b.value-a.value)
  return {top,exposed,response:replies[0]}
 }
 const inspect=(p,hit=p.biggest)=>`blInspect:${p.ally.index}:${p.foe.index}:${p.reply?.slot.id||0}:${hit?.slot.id||0}`
 function summary(battle,model=analyze(battle),live=true){
  const choice=plan(model)
  if(!choice)return ''
  const {top,exposed,response}=choice,{foe}=top
  const link=live?btn(tr('Full analysis','Análisis completo'),'blTab:threats','shield','chip'):''
  const header=(caption,text)=>`<div class="between"><div class="blThreatIdentity">${monIcon(foe)}<div><small>${caption} · ${slotLabel(foe)}</small><h3>${name(foe)}${text}</h3></div></div>${link}</div>`
  if(!exposed){
   const weak=top.pairs.filter(p=>p.ally.hp&&p.typePressure>=2).map(p=>name(p.ally))
   const resist=top.pairs.filter(p=>p.ally.hp&&p.typePressure<1).map(p=>name(p.ally))
   const hint=weak.length?tr('Type weakness','Debilidad de tipo')+' · '+weak.join(', ')+'. ':''
   const cover=resist.length?tr('Resists its types','Resiste sus tipos')+' · '+resist.join(', ')+'. ':''
   return card(header(tr('Watch by type','Vigila los tipos'),'')+`<small>${hint}${cover}${tr('No damaging matchup confirmed. Record an attack to compare damage.','Sin cruce de daño confirmado. Registra un ataque para comparar el daño.')}</small>`,'blAlert')
  }
  const {ally,biggest}=exposed
  const qualifier=observed(biggest.slot)?tr('Observed','Observado'):foe.mon.preset?tr('Suggested','Sugerido'):tr('Entered','Introducido')
  let answer=`<div class="blAlertLine"><b>${tr('No clear attack response','Sin respuesta ofensiva clara')}</b><small>${tr('Check priority moves and resistances in the matchup grid. Avoid a direct switch into the hit.','Revisa prioridad y resistencias en la tabla de cruces. Evita cambiar ante el golpe.')}</small></div>`
  if(response){
   const {p,canSwitch,canFinish,finish}=response
   const action=p.ally.onField?tr('Already active','En combate'):canSwitch?tr('Switch candidate','Cambio posible'):tr('Needs a free switch','Necesita entrada libre')
   const effect=finish?tr('KO on a hit','KO si acierta'):canFinish?tr('Possible KO','KO posible'):tr('Chip damage','Desgaste')
   const cost=p.ally.entry.damage?' · '+tr('Entry','Entrada')+' −'+p.ally.entry.damage+' '+hpUnit():''
   answer=`<button class="blAlertLine" data-act="${inspect(p)}"><small>${action}${cost}</small><b>${name(p.ally)} · ${moveName(p.reply.move)}</b><span>${range(p.reply,foe)} · ${effect}</span></button>`
  }
  const title=header(tr('Highest team damage','Mayor daño al equipo'),' · '+top.koRisks+' '+tr('at KO risk','en riesgo de KO'))
  const risk=`<button class="blAlertLine" data-act="${inspect(exposed)}"><small>${qualifier} · ${tr('Most exposed','Mayor riesgo')}</small><b>${moveName(biggest.move)} → ${name(ally)}</b><span>${range(biggest,ally)} ${tr('of max HP','de PS máximos')}${biggest.restricted?' · '+tr('Conditional','Condicional'):''}</span></button>`
  const caveat=tr('Estimates only. Unseen attacks and sets can change the answer.','Estimaciones. Los ataques y estrategias desconocidos pueden cambiar la respuesta.')
  const doubles=battle.doubles?tr(' Partner actions excluded.',' No incluye acciones del compañero.'):''
  return card(title+`<div class="blAlertRows">${risk}${answer}</div><small>${caveat}${doubles}</small>`,'blAlert')
 }
 function view(battle){
  const model=analyze(battle),{allies,ranked}=model
  const title='ThreatLens'
  if(!allies.length||!ranked.length)return card(`<div class="blThreatHeading">${ic('scope')}<h2>${title}</h2></div>
   <p>${tr('Add at least one Pokémon with HP remaining to each side for a matchup analysis.','Añade al menos un Pokémon con PS en cada lado para analizar los cruces.')}</p>`,'blThreatPanel')
  const caveat=battle.doubles?tr(' Pairwise estimates exclude partner actions and redirection.',' Las estimaciones por pareja excluyen las acciones de compañeros y la redirección.') : ''
  return `<section class="blThreat" translate="no" aria-label="${title}">
   ${summary(battle,model,false)}
   <div class="blThreatColumns">${card(`<div class="blThreatHeading">${ic('scope')}<h2>${tr('Threat ranking','Clasificación de amenazas')}</h2></div>
   <p>${tr('Urgency includes Speed and boosts. The damage alert compares the average share of remaining HP each teammate could lose to the strongest modeled hit against it, after hazards.','La urgencia incluye Velocidad y mejoras. La alerta compara el porcentaje medio de PS restantes que perdería cada aliado tras las trampas ante el golpe más fuerte contra él.')}</p>
   ${ranked.map(threatCard).join('')}`,'blThreatPanel')}${responseCard(ranked)}</div>
   ${matchupGrid(allies,ranked)}
   <p class="blThreatNote">${tr('Possible presets are hypotheses. Unrevealed moves, conditional attacks, and battle effects can change the matchup. Check estimates before committing a teammate.','Los sets posibles son hipótesis. Los movimientos no revelados, los ataques condicionales y los efectos de combate pueden cambiar el cruce. Revisa las estimaciones antes de arriesgar a un compañero.')}${caveat}</p>
  </section>`
 }

 return {analyze,view,plan,summary,combatants,pairing,hitters,firstTurn}
})()
