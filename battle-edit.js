// All edits are staged outside the live object until the dialog is submitted.
const BEdit=(()=>{
 const t=helpText, C=BCore
 const labels=()=>({weatherTurns:t('Weather turns','Turnos del clima'),gravity:t('Gravity','Gravedad'),trickRoom:t('Trick Room','Espacio Raro'),magicRoom:t('Magic Room','Zona Mágica'),wonderRoom:t('Wonder Room','Zona Extraña'),stickyWeb:t('Sticky Web','Red Viscosa'),rocks:t('Stealth Rock','Trampa Rocas'),spikes:t('Spikes','Púas'),toxicSpikes:t('Toxic Spikes','Púas tóxicas'),reflect:t('Reflect','Reflejo'),lightScreen:t('Light Screen','Pantalla de Luz'),tailwind:t('Tailwind','Viento Afín'),safeguard:t('Safeguard','Velo Sagrado'),mist:t('Mist','Neblina'),luckyChant:t('Lucky Chant','Conjuro')})
 const side=s=>s?t('Opponent','Rival'):t('Your team','Tu equipo')
 const numField=(label,id,v,min,max,step=1)=>`<label class="field">${esc(label)}<input id="${id}" type="number" required min="${min}" max="${max}" step="${step}" value="${esc(v)}"></label>`
 const labelled=(label,id,options,v)=>`<label class="field">${label}<select id="${id}">${Object.entries(options).map(([k,n])=>`<option value="${esc(k)}" ${String(v)===k?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`
 function pop(title,content){
  dialog(title,`<div class="stack blEditor" translate="no">${content}<small class="warn" role="alert" id="blValidation"></small></div>`)
 }
 const warn=msg=>{$('blValidation').textContent=msg;$('blValidation').scrollIntoView({block:'nearest'});return false}
 function valid(){
  const invalid=$('modal').querySelector('input:invalid')
  if(invalid){invalid.reportValidity();return false}
  return true
 }
 const val=id=>$(id).value.trim(), n=id=>Number(val(id))
 function pick(s){
  pop(t('Add Pokémon','Añadir Pokémon')+' · '+side(s),
   field(t('Name or number','Nombre o número'),'blSpecies','','search','list="species" autocomplete="off" maxlength="54"')+
   `<div class="wrap">${btn(t('Add with unknown moves','Añadir sin movimientos'),'blPick:'+s+':0','plus','btn primary')}${btn(t('Use a suggested build','Usar estrategia sugerida'),'blPick:'+s+':1','build')}</div>
    <p>${t('A suggested build is a hypothesis. The starting level is 50. Check stats, item and moves before using the calculator.','Una estrategia sugerida es una hipótesis. El nivel inicial es 50. Verifica estadísticas, objeto y movimientos antes de calcular.')}</p>`)
  $('blSpecies').focus()
 }
 function choose(s,preset){
  const p=byName(val('blSpecies'))
  if(!p)return warn(t('Choose a listed species.','Elige una especie de la lista.'))
  return C.mon(p.id,s,!!preset)
 }
 function edit(m,s,i){
  const p=D[m.id],moves=BPP.moves(m)
  pop(p.n+' · '+side(s),`<div class="blFour">
   ${numField(t('Level','Nivel'),'blLv',m.level,1,100)}${numField(t('HP %','PS %'),'blHP',m.hp,0,100,'any')}
   ${select(t('Nature','Naturaleza'),'blNature',natureNames,m.nature)}
   ${labelled(t('Status','Estado'),'blStatus',{'':'—',burn:t('Burn','Quemadura'),poison:t('Poison','Veneno'),toxic:t('Toxic','Tóxico'),sleep:t('Sleep','Sueño'),paralysis:t('Paralysis','Parálisis'),freeze:t('Freeze','Hielo')},m.status)}
   </div><div class="two">${field(t('Ability','Habilidad'),'blAbility',m.ability,'text','list="blAbilities" maxlength="48"')}
   ${field(t('Held item','Objeto equipado'),'blItem',m.item,'text','list="blItems" maxlength="60"')}</div>
   <datalist id="blAbilities">${uniq([...p.a,...abilities]).filter(a=>a&&a!=='--').map(v=>'<option>'+esc(v)+'</option>').join('')}</datalist>
   <datalist id="blItems">${I.map(x=>'<option>'+esc(x.n)+'</option>').join('')}</datalist>
   <details><summary>${t('Move-specific settings','Ajustes de movimientos')}</summary><div class="two">${field(t('Friendship (0–255)','Amistad (0–255)'),'blFriendship',m.friendship??'','number','max="255" placeholder="—"')}${select(t('Hidden Power type','Tipo de Poder Oculto'),'blHidden',['',...types.filter(x=>x!=='Normal')],m.hiddenPowerType||'')}</div></details>
   <div class="between"><h3>${t('Moves','Movimientos')}</h3><small>${t('Leave PP blank to keep the range.','Deja los PP en blanco para mantener el intervalo.')}</small></div>
   <div class="stack tight">${[0,1,2,3].map(j=>`<div class="blMoveForm">${field(t('Move ','Movimiento ')+(j+1),'blMove'+j,V[moves[j]?.id]?.n||'','text','list="moves" maxlength="60"')}
    <label class="field">PP<input type="number" id="blPp${j}" min="0" max="99" step="1" placeholder="${moves[j]?C.ppText(moves[j]):'—'}"></label>
    <label class="field">Max<input type="number" id="blCap${j}" min="1" max="99" step="1" placeholder="${moves[j]?.max||'—'}"></label></div>`).join('')}</div>
   <div class="between"><h3>${t('Stats and stages','Estadísticas y niveles')}</h3><small>${t('EV budget 510','Máximo 510 EV')}</small></div>
   ${s===1&&!m.predictionLocked?`<small>${t('Editing a stat’s EVs or IVs fixes that stat and the selected nature. Uncheck the estimate box to use the entire set as entered.','Al cambiar EV o IV se fijan esa estadística y la naturaleza seleccionada. Desmarca la casilla de estimación para usar todo el conjunto introducido.')}</small>`:''}
   <div class="blStatsGrid"><b></b><b>EV</b><b>IV</b><b>±</b>${ST.map((name,j)=>`<b>${name}</b>${numField('','blE'+j,m.ev[j],0,252)}${numField('','blI'+j,m.iv[j],0,31)}${j?numField('','blB'+j,m.boosts[j],-6,6):'<span>—</span>'}`).join('')}</div>
   <label class="helpSwitch"><input id="blAssume" type="checkbox" ${m.assumed||m.preset?'checked':''}>${t('Treat this set as an estimate','Tratar la estrategia como estimada')}</label>
   <div class="wrap">${btn(t('Save changes','Guardar cambios'),'blCommit:'+s+':'+i,'check','btn primary')}${btn(t('Remove','Quitar'),'blRemove:'+s+':'+i,'x','chip')}</div>`)
  for(const el of $('modal').querySelectorAll('.blStatsGrid input'))el.setAttribute('aria-label',ST[+el.id.slice(-1)]+' '+({E:'EV',I:'IV',B:t('Stage','Nivel')})[el.id[2]])
 }
 function commit(original){
  if(!valid())return false
  const m=C.clone(original)
  m.level=n('blLv');m.hp=n('blHP');m.hpKnown=true;m.status=val('blStatus')
  if(val('blFriendship')&&!Number.isInteger(n('blFriendship')))return warn(t('Enter whole friendship points.','Usa puntos de amistad enteros.'))
  m.friendship=val('blFriendship')?n('blFriendship'):null;m.hiddenPowerType=val('blHidden')
  m.nature=val('blNature');m.item=val('blItem');m.ability=val('blAbility')
  m.assumed=$('blAssume').checked;m.preset=m.assumed&&original.preset
  for(const k of ['item','ability'])m.known[k]=!!m[k]&&(!m.assumed||original.known[k]&&original[k]===m[k])
  m.ev=ST.map((_,j)=>n('blE'+j));m.iv=ST.map((_,j)=>n('blI'+j));m.boosts=ST.map((_,j)=>j?n('blB'+j):0)
  if(sum(m.ev)>510)return warn(t('EVs exceed the 510-point limit.','Los EV superan el límite de 510 puntos.'))
  if(m.side===1){
   const changed=ST.map((_,j)=>m.ev[j]!==original.ev[j]||m.iv[j]!==original.iv[j])
   if(changed.some(Boolean)){
    m.statLocks=changed.map((flag,j)=>flag||!!original.statLocks?.[j])
    m.natureLocked=true
   }
   if(m.nature!==original.nature)m.natureLocked=true
   if(!m.assumed||changed.some(Boolean)||['level','nature','item','ability'].some(k=>m[k]!==original[k]))delete m.prediction
  }
  const list=BPP.moves(m),before=list.splice(0)
  for(let j=0;j<4;j++){
   const name=val('blMove'+j),pp=val('blPp'+j),max=val('blCap'+j)
   if(!name&&!pp&&!max)continue
   const move=byMove[key(name)]
   if(!move||list.some(x=>x.id===move.id))return warn(t('Choose distinct moves from the list.','Elige movimientos distintos de la lista.'))
   const slot=before.find(x=>x.id===move.id)||BPP.slot(move.id)
   if(!slot)return warn(t('This move has no PP record.','No hay datos de PP para este movimiento.'))
   list.push(slot)
   if(pp||max){
    if(!pp||!BPP.set(m,move.id,+pp,max?+max:undefined))return warn(t('Enter current PP between zero and the maximum.','Introduce PP actuales entre cero y el máximo.'))
   }
  }
  if(!list.some(x=>x.id===m.lastMove))delete m.lastMove
  if(m.hp===0){m.boosts=Array(6).fill(0);m.effects={};BPP.switchOut(m)}
  return m
 }
 function fieldEdit(b){
  const f=b.field
  const inputs=(o,prefix)=>Object.keys(o).filter(k=>k!=='weather'&&k!=='sides').map(k=>numField(labels()[k]||k,prefix+k,o[k],0,({rocks:1,spikes:3,toxicSpikes:2,stickyWeb:1})[k]||99)).join('')
  pop(t('Field conditions','Condiciones del campo'),`<p>${t('Use remaining turns for timed effects and layers for hazards. Zero clears an effect. Weather at zero turns stays until cleared.','Indica turnos restantes o capas de trampas. Cero elimina el efecto. El clima a cero turnos dura hasta quitarlo.')}</p><div class="three">
   ${labelled(t('Weather','Clima'),'blWeather',{'':'—',Sun:t('Sun','Sol'),Rain:t('Rain','Lluvia'),Sand:t('Sand','Arena'),Hail:t('Hail','Granizo')},f.weather)}
   ${inputs(f,'blF')}</div>${f.sides.map((o,i)=>'<h3>'+side(i)+'</h3><div class="three">'+inputs(o,'blSide'+i)+'</div>').join('')}
   <div class="wrap">${btn(t('Apply field','Aplicar campo'),'blSaveField','check','btn primary')}${btn(t('Clear field','Limpiar campo'),'blClearField','x','chip')}</div>`)
 }
 function readField(){
  if(!valid())return false
  const f=C.field()
  for(const k in f)if(k!=='sides')f[k]=k==='weather'?val('blWeather'):n('blF'+k)
  if(!f.weather)f.weatherTurns=0
  f.sides.forEach((o,i)=>{for(const k in o)o[k]=n('blSide'+i+k)})
  return f
 }
 return {side,labels,pop,valid,warn,labelled,numField,pick,choose,edit,commit,fieldEdit,readField}
})()
