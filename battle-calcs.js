const BCalcs=(()=>{
 const t=helpText, settings=new WeakMap();
 const statNames=['PS','Ataque','Defensa','Ataque Esp.','Defensa Esp.','Velocidad'];
 const statusNames={poison:['Poison','Veneno'],toxic:['Bad poison','Veneno grave']};
 const notesES={
  'Enter up to 40 observations at once.':'Introduce un máximo de 40 observaciones.',
  'Select an attacker and a defender.':'Selecciona un atacante y un defensor.',
  'Select a known move.':'Selecciona un movimiento del catálogo.',
  'Status moves do not deal direct damage.':'Los movimientos de estado no causan daño directo.',
  'One-hit knockout moves use a separate accuracy and level check.':'Los movimientos fulminantes usan un cálculo distinto de precisión y nivel.',
  'Singles estimate on a landed move. PokeMMO rounding and unmodeled effects can change the result.':'Estimación individual si acierta el movimiento. El redondeo de PokeMMO y otros efectos pueden cambiar el resultado.',
  'Solar Beam uses its ready-to-hit power.':'Rayo Solar usa la potencia del turno de ataque.',
  'Skull Bash uses its ready-to-hit power.':'Cabezazo usa la potencia del turno de ataque.',
  'Rollout assumes its first hit and no Defense Curl.':'Desenrollar se calcula para el primer golpe y sin Rizo Defensa.',
  'Fury Cutter assumes its first hit.':'Corte Furia se calcula para el primer golpe.',
  'Magnitude needs a known base power.':'Magnitud requiere su potencia base.',
  'Pursuit assumes a target staying in battle.':'Persecución se calcula con el rival en combate.',
  'Beat Up needs the full party and its status.':'Paliza requiere el equipo completo y su estado.',
  'Spit Up needs the Stockpile count.':'Escupir requiere el número de usos de Reserva.',
  'Revenge assumes the user has not been hit this turn.':'Desquite se calcula sin daño previo al usuario en este turno.',
  'Ice Ball assumes its first hit and no Defense Curl.':'Bola Hielo se calcula para el primer golpe y sin Rizo Defensa.',
  'Brine doubles below or at half target HP.':'Salmuera duplica su potencia si al objetivo le queda la mitad de los PS o menos.',
  'Payback assumes the user moves first.':'Vendetta se calcula con el usuario actuando primero.',
  'Assurance assumes the target has taken no earlier damage this turn.':'Buena Baza se calcula sin daño previo al objetivo en este turno.',
  'Fling needs the held item’s fling data.':'Lanzamiento requiere los datos del objeto equipado.',
  'Avalanche assumes the user has not been hit this turn.':'Alud se calcula sin daño previo al usuario en este turno.',
  'Retaliate assumes no ally fainted last turn.':'Represalia se calcula sin aliados debilitados el turno anterior.',
  'This Pledge uses its uncombined power.':'El voto usa su potencia individual.',
  'This move needs weight data for its base power.':'Este movimiento requiere los datos de peso para calcular su potencia base.',
  'This move needs the user’s exact friendship.':'Este movimiento requiere la amistad exacta del usuario.',
  'Hidden Power needs its selected type.':'Poder Oculto requiere el tipo seleccionado.',
  'Trump Card needs the user’s remaining PP before use.':'As Oculto requiere los PP restantes antes de usarlo.',
  'This move needs battle information that is not available.':'Faltan datos del combate para calcular este movimiento.',
  'Target is immune through its current ability, item or field state.':'La habilidad, el objeto o el campo actual le dan inmunidad al objetivo.',
  'Target type is immune.':'El tipo del objetivo es inmune.',
  'Dream Eater needs a sleeping target.':'Come Sueños requiere un objetivo dormido.',
  'Focus Sash can leave a full-HP target at 1 HP on the first hit.':'Banda Focus puede dejar al objetivo con 1 PS en el primer golpe si tenía todos sus PS.',
  'Sturdy can leave a full-HP target at 1 HP on the first hit.':'Robustez puede dejar al objetivo con 1 PS en el primer golpe si tenía todos sus PS.',
  'This move’s HP loss does not use the offensive and defensive stats.':'Este movimiento causa daño independiente de las estadísticas ofensivas y defensivas.',
  'The target’s ability blocks critical hits.':'La habilidad del objetivo evita los golpes críticos.',
  'Lucky Chant blocks critical hits.':'Conjuro evita los golpes críticos.',
  'Wonder Room changes which defensive stats apply.':'Zona Extraña cambia las estadísticas defensivas que se aplican.',
  'The field ability suppresses other abilities.':'La habilidad en el campo anula otras habilidades.',
  'Sheer Force is applied from a maintained list of eligible moves.':'Potencia Bruta se aplica según una lista de movimientos compatibles.',
  'Loaded Dice estimates four and five hits with equal likelihood.':'Dado Trucado se calcula con la misma probabilidad de cuatro y cinco golpes.',
  'That hit count does not match this move and held item or ability.':'La cantidad de golpes no corresponde al movimiento, al objeto o a la habilidad.',
  'Multi-hit estimates use independent damage rolls and the same critical setting for each hit.':'Cada golpe tiene un valor de daño independiente y usa la misma opción de golpe crítico.',
  'Triple Kick assumes all three kicks land unless a hit count is supplied.':'Triple Patada se calcula con tres golpes acertados si no indicas una cantidad.',
  'False Swipe leaves the target at 1 HP.':'Falsotortazo deja al objetivo con 1 PS.',
  'Heavy-Duty Boots prevents entry damage and status.':'Botas Gruesas evita el daño y los estados de las trampas al entrar.',
  'A grounded Poison type removes Toxic Spikes from its side.':'Un Pokémon de tipo Veneno en el suelo elimina las Púas Tóxicas de su lado.',
  'Choose the attacker or defender to infer.':'Selecciona el atacante o el defensor para inferir su estadística.',
  'Select both combatants and a known move.':'Selecciona los dos Pokémon y un movimiento del catálogo.',
  'This move does not depend on the requested stat.':'Este movimiento causa daño independiente de la estadística seleccionada.',
  'Foul Play uses the defender’s Attack and Defense together.':'Juego Sucio usa el Ataque y la Defensa del defensor.',
  'False Swipe caps damage at 1 remaining HP.':'Falsotortazo limita el daño y deja 1 PS.',
  'Enter positive whole-number HP damage and a valid hit count for each observation.':'Indica un número entero positivo de PS y una cantidad válida de golpes por observación.',
  'Enter valid nature assumptions.':'Selecciona una naturaleza válida.',
  'The requested intervals exceed the remaining EV budget or IV bounds.':'Los intervalos superan los EV disponibles o los límites de IV.',
  'Each candidate must match every observation under the same combatant and field assumptions.':'Cada candidato debe coincidir con todas las observaciones para los mismos Pokémon y condiciones de campo.',
  'An EV or IV range can contain gaps. Only the enumerated combinations were feasible.':'Un intervalo de EV o IV puede tener huecos. Solo encajan las combinaciones enumeradas.',
  'No combination matched these exact HP observations.':'Ninguna combinación coincidió con estas observaciones exactas de PS.'
 };
 function noteText(note){
  const knownNature=note.match(/^Nature held at (.+)\.$/), natures=note.match(/^Tested (\d+) nature assumptions\.$/);
  const otherEVs=note.match(/^Other EVs are held fixed at (\d+) total\. Candidate stats exclude battle stages\.$/);
  if(knownNature)return t(note,`Naturaleza fija ${translate(knownNature[1])}.`);
  if(natures)return t(note,`Naturalezas evaluadas ${natures[1]}.`);
  if(otherEVs)return t(note,`Los demás EV suman ${otherEVs[1]}. Las estadísticas candidatas se muestran antes de los cambios de nivel.`);
  return t(note,notesES[note]||note);
 }
 const noteList=notes=>notes.length?`<ul class="blCalcNotes">${notes.map(note=>`<li>${esc(noteText(note))}</li>`).join('')}</ul>`:'';
 const optsFor=(values,active)=>values.map(([id,name])=>`<option value="${esc(id)}"${String(id)===String(active)?' selected':''}>${esc(name)}</option>`).join('');
 const selection=(label,action,options)=>`<label class="field">${esc(label)}<select data-bl-calc="${action}">${options}</select></label>`;
 const range=(min,max)=>min===max?String(min):min+'–'+max;
 const formatPct=n=>`${Number(n.toFixed(1)).toLocaleString(state.language||'en')}%`;
 const pokemon=mon=>D[mon?.id]?.n||'—';
 const caption=(text,value)=>`<div><small>${esc(text)}</small><div><b>${esc(value)}</b></div></div>`;
 const allyLabel=()=>t('Ally','Aliado');
 const foeLabel=()=>t('Foe','Rival');
 const roleName=side=>side===0?allyLabel():foeLabel();

 function controlsFor(battle,sim){
  if(!settings.has(battle))settings.set(battle,[{},{}]);
  const config=settings.get(battle)[Number(sim)];
  if(!config.moves)Object.assign(config,{moves:[0,0],critical:[false,false],direction:0,target:'defense',nature:'set',observations:'',hits:'',fainted:false,result:null});
  return config;
 }
 function moveGroups(mon){
  const slots=uniq((mon?.transformedMoves||mon?.moves||[]).map(slot=>+slot.id)).filter(id=>V[id]?.c!=='Status'&&V[id]?.n);
  const learned=Object.keys(D[mon?.id]?.m||{}).map(Number).filter(id=>V[id]?.c!=='Status'&&V[id]?.n&&!slots.includes(id));
  learned.sort((a,b)=>V[a].n.localeCompare(V[b].n));
  return {slots,learned};
 }
 function activeMove(mon,requested){
  const {slots,learned}=moveGroups(mon);
  return slots.includes(requested)||learned.includes(requested)?requested:slots[0]||learned[0]||0;
 }
 function moveOptions(mon,selected){
  const {slots,learned}=moveGroups(mon), build=ids=>optsFor(ids.map(id=>[id,translate(V[id].n)]),selected);
  return (slots.length?`<optgroup label="${esc(t('Set or observed moves','Movimientos configurados u observados'))}">${build(slots)}</optgroup>`:'')+
   (learned.length?`<optgroup label="${esc(t('Other moves from the Pokédex','Otros movimientos de la Pokédex'))}">${build(learned)}</optgroup>`:'')||
   optsFor([[0,t('No damaging moves available','Sin movimientos de daño disponibles')]],0);
 }
 function collected(battle,pair,config){
  const mons=[0,1].map(side=>battle.teams?.[side]?.[pair?.[side]]||null);
  const moves=mons.map((mon,side)=>activeMove(mon,config.moves[side]));
  const active=JSON.stringify(battle.active);
  const changed=!config.mons||config.mons.some((mon,side)=>mon!==mons[side])||config.active!==active;
  if(changed)clearEvidence(config);
  config.mons=mons;
  config.active=active;
  return {mons,moves,changed};
 }
 function clearEvidence(config){
  config.observations='';
  config.result=null;
 }
 function inspect(battle,allyMove,foeMove){
  const config=controlsFor(battle,false);
  config.moves=[Number(allyMove)||0,Number(foeMove)||0];
  config.critical=[false,false];
  clearEvidence(config);
 }
 function predictionSummary(battle,foe,index,sim){
  if(battle.ended||!foe?.assumed||foe.preset||foe.predictionLocked)return '';
  const prediction=foe.prediction;
  const zeroTraining=ST.some((_,i)=>!foe.statLocks?.[i]&&!prediction?.values?.[i]&&foe.ev?.[i]===0&&foe.iv?.[i]===0);
  if(!prediction)return zeroTraining?`<small>${esc(t('Unknown opponent stats use 0 EV / 0 IV.','Las estadísticas desconocidas del rival usan 0 EV / 0 IV.'))}</small>`:'';
  const stats=ST.map((stat,i)=>{
   const value=prediction.values[i], interval=prediction.ranges[i];
   if(!Number.isInteger(value)||!interval)return '';
   const possible=interval[0]===interval[1]?interval[0]:`${interval[0]}–${interval[1]}`;
   return `<div><dt>${esc(t(stat,statNames[i]))}</dt><dd><small>${esc(t('Used','En cálculo'))} <b>${fmt(value)}</b> · ${esc(t(`Range ${possible}`,`Intervalo ${possible}`))}</small></dd></div>`;
  }).join('');
  const hits=prediction.count===1?t('1 matching hit','1 golpe compatible'):
   t(`${fmt(prediction.count)} matching hits`,`${fmt(prediction.count)} golpes compatibles`);
  const conflicts=prediction.conflicts===1?t('1 conflicting hit','1 golpe en conflicto'):
   t(`${fmt(prediction.conflicts)} conflicting hits`,`${fmt(prediction.conflicts)} golpes en conflicto`);
  const detail=stats?t('Values are shown before stat stages. Damage and KO odds account for those stages.','Los valores se muestran antes de los cambios de nivel de estadísticas. El daño y la probabilidad de KO tienen en cuenta esos cambios.') : '';
  const baseline=zeroTraining?t('Other unknown stats use 0 EV / 0 IV.','Las demás estadísticas desconocidas usan 0 EV / 0 IV.') : '';
  const reset=sim?'':btn(esc(t('Reset estimates','Restablecer estimaciones')),`blResetEstimate:1:${index}`,'','chip');
  return `<div class="blCalcPrediction"><div class="blCalcPredictionHead"><div><b>${esc(t('Opponent stat estimates','Estimaciones del rival'))}</b><small>${esc(hits)}${prediction.conflicts?` · <span class="warn">${esc(conflicts)}</span>`:''}</small></div>${reset}</div>${stats?`<dl class="blCalcEstimates">${stats}</dl>`:''}<small>${esc([detail,baseline].filter(Boolean).join(' '))}</small></div>`;
 }
 function entryLine(mon,field){
  if(!mon)return '';
  const entry=BMath.entry(mon,field);
  const status=entry.status?` · ${t(...statusNames[entry.status])}`:'';
  return caption(t('Entry hazards','Trampas al entrar'),`${entry.damage} ${t('HP','PS')}${status}`)+noteList(entry.notes);
 }
 // Convolve landed rolls for repeatable attacks. Skip mechanics that change
 // the damage distribution or prevent a second use.
 function repeated(atk,def,move,field,hit,hp){
  if(!(hp>0&&hit?.ko!=null&&hit.max>0&&hit.ko<1&&hit.rolls.length<=180))return ''
  const slot=(atk.transformedMoves??atk.moves)?.find(x=>x.id===move)
  if(slot?.pp<2||[12,32,49,68,69,82,90,101,117,120,149,153,162,165,175,179,205,206,210,214,248,252,264,283,284,323,329,343,353,362,374,376,378,387,389,449,459,462,486,515].includes(+move))return ''
  if(['sturdy','multiscale','shadowshield'].includes(key(def.ability))||key(def.item)==='focussash'||key(def.item).endsWith('berry')||key(atk.item).endsWith('gem'))return ''
  const held=field.magicRoom||key(def.ability)==='klutz'?'':key(def.item)
  const heal=held==='leftovers'||held==='blacksludge'&&D[def.id].t.includes('Poison')?Math.max(1,Math.floor(BMath.stats(def)[0]/16)):0
  const cap=BMath.stats(def)[0]
  let dist=new Map([[hp,1]]),odds=[]
  for(let i=0;i<3;i++){
   const next=new Map()
   for(const [remaining,p] of dist){
    if(!remaining){next.set(0,(next.get(0)||0)+p);continue}
    hit.rolls.forEach((roll,j)=>{
     const lost=remaining-roll
     const left=lost<=0?0:Math.min(lost+heal,cap)
     next.set(left,(next.get(left)||0)+p*hit.weights[j])
    })
   }
   dist=next
   if(i>0&&(slot==null||slot.pp>i))odds.push(caption(t('KO by hit ','KO al golpe ')+(i+1),formatPct(100*(next.get(0)||0))))
  }
  return `<div class="blCalcMetrics">${odds.join('')}</div><small>${t('Repeated landed attacks with unchanged damage and no intervening actions. HP recovered per turn','Ataques que aciertan con el mismo rango de daño y sin otras acciones. PS recuperados por turno')} · ${heal}</small>`
 }
 function resultCard(side,mon,other,move,field,config){
  const crit=config.critical[side];
  const hypothetical=move&&!(mon?.transformedMoves||mon?.moves||[]).some(x=>x.id===move)
  const menu=selection(t('Move','Movimiento'),side===0?'blCalcMove':'blCalcFoeMove',moveOptions(mon,move));
  const button=`<button class="chip${crit?' on':''}" data-act="blCalcCrit:${side}" aria-pressed="${crit}">${esc(t('Critical hit','Golpe crítico'))}</button>`;
  const damage=mon&&other&&move?BMath.damage(mon,other,move,field,crit):null;
  const maxHP=BMath.stats(other)?.[0], hp=BMath.currentHP(other,maxHP);
  const priority=mon&&move?caption(t('Priority','Prioridad'),String(BMath.priority(mon,move,field))):'';
  const result=damage?.min!=null?`<div class="blCalcMetrics">${caption(t('Damage','Daño'),`${range(damage.min,damage.max)} ${t('HP','PS')}`)}${caption(t('Damage / max HP','Daño / PS máximos'),range(formatPct(100*damage.min/maxHP),formatPct(100*damage.max/maxHP)))}${caption(t('KO at current HP','KO con los PS actuales'),damage.ko==null?'—':`${formatPct(100*damage.ko)} · ${hp} ${t('HP','PS')}`)}</div>`:
   `<small>${esc(damage?t('No damage range available','Intervalo de daño no disponible'):t('Choose both Pokémon and a damaging move.','Selecciona ambos Pokémon y un movimiento de daño.'))}</small>`;
  return card(`<h3>${esc(roleName(side))} · ${esc(pokemon(mon))}</h3>${menu}${hypothetical?'<small class="warn">'+t('Hypothetical move from the Pokédex','Movimiento hipotético de la Pokédex')+'</small>':''}<div class="wrap">${button}${priority}</div>${result}${repeated(mon,other,move,field,damage,hp)}${damage?noteList(damage.notes):''}`,'stack blCalcDirection');
 }
 function input(id,label,value,action){
  return `<label class="field">${esc(label)}<input id="${id}" type="text" inputmode="text" maxlength="160" data-bl-calc="${action}" value="${esc(value)}"></label>`;
 }
 function inferenceKey(battle,mons,moves,config){
  return JSON.stringify([mons,moves,battle.active,battle.field,config.direction,config.critical,config.target,config.nature,config.observations,config.hits,config.fainted]);
 }
 function matchingResult(battle,mons,moves,config){
  return config.result?.key===inferenceKey(battle,mons,moves,config)?config.result:null;
 }
 function canApply(battle,mons,moves,config,sim,result){
  const side=config.direction;
  if(sim||battle.ended||config.fainted||(config.hits&&config.hits!=='1')||!result?.value.candidates.length)return false;
  if(config.target!==(side===0?'defense':'attack')||typeof BPredict==='undefined')return false;
  return BPredict.canLearn(battle,mons[side],mons[1-side],moves[side],config.critical[side]);
 }
 function inferenceResult(result){
  const rows=result.candidates;
  if(!rows.length)return noteList(result.notes);
  const stat=t(ST[result.stat],statNames[result.stat]);
  const sample=rows.map(row=>`<tr><td>${row.stat}</td><td>${range(row.evMin,row.evMax)}</td><td>${range(row.ivMin,row.ivMax)}</td><td>${fmt(row.combinations.length)}</td></tr>`).join('');
  const count=t(`${rows.length} possible ${stat} values`,`${rows.length} valores posibles de ${stat}`);
  return `<div aria-live="polite"><b>${esc(count)}</b>${noteList(result.notes)}<div class="blCalcTable" tabindex="0" aria-label="${esc(t('Feasible stats','Estadísticas posibles'))}"><table><thead><tr><th scope="col">${esc(stat)}</th><th scope="col">EV</th><th scope="col">IV</th><th scope="col">${esc(t('Combinations','Combinaciones'))}</th></tr></thead><tbody>${sample}</tbody></table></div></div>`;
 }
 function inference(battle,mons,moves,config,sim){
  if(!mons.every(Boolean)||!moves[config.direction])return '';
  const direction=selection(t('Observed attack','Ataque observado'),'blCalcInferenceDirection',optsFor([0,1].filter(side=>moves[side]).map(side=>[side,`${roleName(side)} · ${translate(V[moves[side]].n)}`]),config.direction));
  const role=selection(t('Stat to infer','Estadística para inferir'),'blCalcTarget',optsFor([['attack',t('Attacker','Atacante')],['defense',t('Defender','Defensor')]],config.target));
  const nature=selection(t('Nature assumption','Suposición de naturaleza'),'blCalcNature',optsFor([['set',t('Use set nature','Usar naturaleza configurada')],['any',t('Any nature','Cualquier naturaleza')]],config.nature));
  const hits=selection(t('Hits per observation','Golpes por observación'),'blCalcHits',optsFor([['',t('Use move’s hit count','Usar los golpes del movimiento')],...[1,2,3,4,5].map(x=>[x,x])],config.hits));
  const help=t('Enter the exact HP lost to each use of the same move, separated by commas. The selected critical setting applies to all observations.','Indica los PS exactos que quitó cada uso del mismo movimiento, separados por comas. La opción de golpe crítico se aplica a todas las observaciones.');
  const faint=btn(esc(config.fainted?t('Treat as KO observations','Contar como observaciones de KO'):t('Treat as exact damage','Contar como daño exacto')),'blCalcFainted','','chip'+(config.fainted?' on':''));
  const run=btn(esc(t('Find possible stats','Buscar estadísticas posibles')),'blCalcRun','calc','btn primary');
  const result=matchingResult(battle,mons,moves,config);
  const apply=canApply(battle,mons,moves,config,sim,result)?btn(esc(t('Use for this battle','Usar en este combate')),'blCalcApply'):'';
  return card(`<h3>${esc(t('Infer EVs and IVs','Inferir EV e IV'))}</h3><div class="two">${direction}${role}${nature}${hits}</div><div class="stack">${input('blCalcObservations',t('Observed HP lost','PS perdidos observados'),config.observations,'blCalcObservations')}<small>${esc(help)}</small><div class="wrap">${faint}${run}${apply}</div></div>${result?inferenceResult(result.value):''}`,'stack');
 }
 function view(battle,pair,sim=false){
  if(!battle)return '';
  const config=controlsFor(battle,sim), {mons,moves}=collected(battle,pair,config);
  if(!moves[config.direction]&&moves[1-config.direction]){
   config.direction=1-config.direction;
   clearEvidence(config);
  }
  const field=battle.field;
  const overview=[0,1].map(side=>{
   const current=mons[side], roster=battle.teams?.[side]||[];
   const choose=selection(roleName(side),side===0?'blCalcAlly':'blCalcFoe',optsFor(roster.length?roster.map((mon,i)=>[i,`${i+1}. ${pokemon(mon)}`]):[['',t('No Pokémon selected','Sin Pokémon seleccionado')]],pair?.[side]??-1));
   if(!current)return choose;
   return `<div class="stack tight">${choose}<div class="wrap blCalcMetrics">${caption(t('Speed','Velocidad'),String(BMath.speed(current,field)))}${entryLine(current,field)}</div></div>`;
  }).join('');
  const speedNote=field?.trickRoom?t('Trick Room reverses Speed order within the same move priority.','Espacio Raro invierte el orden por Velocidad entre movimientos de igual prioridad.'):
   t('Speed order applies when move priority is equal.','La Velocidad determina el orden si los movimientos tienen la misma prioridad.');
  const doubleNote=battle.doubles?`<small>${esc(t('Each calculation uses a single attacker and defender. Doubles and spread-move modifiers are outside this estimate.','Cada cálculo usa un atacante y un defensor. La estimación no incluye los modificadores de combates dobles ni de movimientos de área.'))}</small>`:'';
  const estimate=mons.some(mon=>mon&&(mon.assumed||mon.preset));
  const assumptions=estimate?`<small>${esc(t('Damage depends on the configured nature, abilities, items and training.','El daño depende de la naturaleza, las habilidades, los objetos y el entrenamiento configurados.'))}</small>`:'';
  return `<div class="stack blCalcs" translate="no">${card(`<div class="two">${overview}</div><small>${esc(speedNote)}</small>${doubleNote}${assumptions}${predictionSummary(battle,mons[1],pair?.[1],sim)}`,'stack')}<div class="two blCalcPair">${resultCard(0,mons[0],mons[1],moves[0],field,config)}${resultCard(1,mons[1],mons[0],moves[1],field,config)}</div>${inference(battle,mons,moves,config,sim)}</div>`;
 }
 function action(k,v,battle,pair,sim=false){
  if(!battle||!k.startsWith('blCalc'))return false;
  const config=controlsFor(battle,sim);
  switch(k){
  case 'blCalcAlly': pair[0]=+v;break;
  case 'blCalcFoe': pair[1]=+v;break;
  case 'blCalcMove': if(config.direction===0)clearEvidence(config);config.moves[0]=+v;break;
  case 'blCalcFoeMove': if(config.direction===1)clearEvidence(config);config.moves[1]=+v;break;
  case 'blCalcCrit': if(v==='0'||v==='1'||v===0||v===1)config.critical[+v]=!config.critical[+v];break;
  case 'blCalcInferenceDirection': if(config.direction!==+v)clearEvidence(config);config.direction=+v;break;
  case 'blCalcTarget': config.target=v;break;
  case 'blCalcNature': config.nature=v;break;
  case 'blCalcHits': config.hits=v;break;
  case 'blCalcFainted': config.fainted=!config.fainted;break;
  case 'blCalcObservations': config.observations=v;config.result=null;return true;
  case 'blCalcRun':{
   const {mons,moves,changed}=collected(battle,pair,config), side=config.direction;
   if(changed)break;
   config.observations=$('blCalcObservations')?.value??config.observations;
   const atk={...mons[side]}, def={...mons[1-side]};
   if(config.nature==='any')(config.target==='attack'?atk:def).nature='';
   const observations=String(config.observations).trim().split(/[,\s]+/).map(value=>({damage:Number(value),crit:config.critical[side],hits:config.hits?Number(config.hits):undefined,fainted:config.fainted}));
   const value=BMath.infer(atk,def,moves[side],battle.field,observations,config.target);
   config.result={key:inferenceKey(battle,mons,moves,config),value,observations};
   break;
  }
  case 'blCalcApply':{
   const {mons,moves,changed}=collected(battle,pair,config), side=config.direction;
   if(changed)break;
   config.observations=$('blCalcObservations')?.value??config.observations;
   const result=matchingResult(battle,mons,moves,config);
   if(!canApply(battle,mons,moves,config,sim,result))break;
   const samples=result.observations.map(({damage,crit})=>({loss:damage,crit}));
   if(BL.remember(battle,mons[side],mons[1-side],moves[side],samples))clearEvidence(config);
   else config.result=null;
   break;
  }
  default:return false;
  }
  render();
  return true;
 }
 return {view,action,inspect,clear:battle=>settings.delete(battle)};
})();
