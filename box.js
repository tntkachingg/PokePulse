const BoxLens=(()=>{
 const t=typeof uiPair==='function'?uiPair:((en,es)=>state.language==='es'?es:en)
 const stats=()=>state.language==='es'?['PS','Atq','Def','At. Esp.','Def. Esp.','Velocidad']:ST
 const format=n=>new Intl.NumberFormat(state.language).format(n)
 const yen=n=>'¥'+format(n)
 const none=()=>t('Unknown','Desconocido')
 const checkedBoxes=new WeakSet()
 function store(){
  if(!state.v2||typeof state.v2!=='object'||Array.isArray(state.v2))state.v2={}
  let box=state.v2.box
  if(!box||typeof box!=='object'||Array.isArray(box))box=state.v2.box={}
  if(!checkedBoxes.has(box)){
   sanitize(box)
   checkedBoxes.add(box)
  }
  return box
 }
 const emptyStats=()=>Array(6).fill(null)
 const entry=(box='PC')=>({species:0,name:'',box,level:null,gender:'',nature:'',ability:'',item:'',ivs:emptyStats(),evs:emptyStats(),moves:[],breeder:false,shiny:false,cost:null})
 let viewOwner
 let panel='inventory',filter='',query='',review=null,editing=null,planId='',routeRegion='',multiplier=1
 function activate(){
  const box=store()
  if(box===viewOwner)return
  viewOwner=box
  panel='inventory'
  filter=query=planId=routeRegion=''
  review=editing=null
  multiplier=1
 }
 const entries=()=>store().entries.filter(row=>D[row.species])
 const plans=()=>store().plans.filter(row=>D[row.species])
 const findEntry=id=>entries().find(row=>row.id===id)
 const findPlan=id=>plans().find(row=>row.id===id)
 const party=()=>entries().filter(row=>row.box==='Party')
 const keyName=row=>D[row.species]?.n||''
 const showName=row=>row.name||keyName(row)
 const boxName=box=>box==='Party'?t('Party','Equipo'):box
 const withProfile=p=>btn(esc(p.n),'pk:'+p.id,'dex','chip')
 const itemLink=(name,inForm=false)=>{
  if(!name||name==='No held item')return esc(t('No held item','Sin objeto equipado'))
  const link=btn(esc(name),'item:'+name,'bag','chip')
  return inForm?link.replace('<button ','<button type="button" '):link
 }
 const localButton=(label,action,ref='',classes='chip',icon='')=>`<button type="button" class="${classes}" data-box-action="${action}" data-box-ref="${esc(ref)}">${ic(icon,16)}${esc(label)}</button>`
 const submit=label=>`<button class="btn primary" type="submit">${ic('check',16)}${esc(label)}</button>`
 const activeBox=()=>document.getElementById('boxLens')
 function update(focus=''){
  const root=activeBox()
  if(!root)return
  root.innerHTML=content()
  const target=focus&&document.getElementById(focus)
  if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})}
 }
 function persist(message=''){
  const persisted=save()
  update()
  if(message&&persisted!==false)toast(message)
 }
 function inventory(){return entries().map(row=>({...row,ivs:[...row.ivs],evs:[...row.evs],moves:[...row.moves]}))}
 function breeders(){
  return inventory().filter(row=>row.breeder&&!row.shiny&&row.box!=='Party'&&row.gender&&!D[row.species].e.includes('Cannot Breed'))
   .map(row=>({...row,ha:!!distinctHidden(D[row.species])&&key(row.ability)===key(distinctHidden(D[row.species]))}))
 }
 function summary(){
  const bag=entries(),all=plans()
  return {owned:bag.length,party:party().length,perfect:bag.filter(row=>row.ivs.includes(31)).length,plans:all.length,ready:all.filter(plan=>checklist(plan).every(step=>step.done)).length}
 }
 function whole(raw,max,min=0){
  if(raw===''||raw==null)return null
  const n=Number(raw)
  return Number.isSafeInteger(n)&&n>=min&&n<=max?n:NaN
 }
 function sanitize(box){
  const str=(v,max)=>typeof v==='string'?v.slice(0,max):''
  const clamp=(v,max,min=0)=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max?v:null
  const six=(v,max)=>Array.from({length:6},(_,i)=>clamp(v?.[i],max))
  const seen=new Set()
  const unique=(id,prefix)=>{
   if(typeof id!=='string'||!new RegExp('^'+prefix+'-\\d{1,12}$').test(id)||seen.has(id))return false
   seen.add(id)
   return true
  }
  box.entries=(Array.isArray(box.entries)?box.entries:[]).filter(row=>row&&Number.isSafeInteger(row.species)&&D?.[row.species]&&unique(row.id,'entry')).map(row=>{
   const evs=six(row.evs,252)
   return {id:row.id,species:row.species,name:str(row.name,60),box:str(row.box,40)||'PC',level:clamp(row.level,100,1),gender:['M','F','X'].includes(row.gender)?row.gender:'',
    nature:str(row.nature,30),ability:str(row.ability,60),item:str(row.item,60),ivs:six(row.ivs,31),evs:sum(evs)>510?emptyStats():evs,
    moves:(Array.isArray(row.moves)?row.moves:[]).slice(0,4).map(v=>str(v,60)).filter(Boolean),breeder:row.breeder===true,shiny:row.shiny===true,cost:clamp(row.cost,999999999)}
  })
  box.plans=(Array.isArray(box.plans)?box.plans:[]).filter(row=>row&&Number.isSafeInteger(row.species)&&D?.[row.species]&&unique(row.id,'plan')).map(row=>{
   const custom=checkedSet(row.custom,row.species)
   const list=custom?[asBuild(custom)]:builds(D[row.species])
   const role=clamp(row.role,list.length-1)??0
   const done={}
   list.forEach((build,i)=>{
    const allowed=[...stepKeys,...(custom?['level']:[]),...build[5].map(n=>'m'+n)]
    done[i]=Object.fromEntries(allowed.filter(k=>row.done?.[i]?.[k]===true).map(k=>[k,true]))
   })
   const ancestry=family(D[row.species]).map(stage=>stage.id)
   const entryId=box.entries.find(x=>x.id===row.entryId&&ancestry.includes(x.species))?.id||''
   const budget=Array.from({length:4},(_,i)=>clamp(row.budget?.[i],999999999))
   return {id:row.id,species:row.species,entryId,role,done,...(custom?{custom:PulseCode.encode([custom])}:{}),...(budget.some(x=>x!==null)?{budget}:{})}
  })
  box.costs=Object.fromEntries(Object.entries(box.costs||{}).filter(([k])=>/^\d{1,6}$/.test(k)&&D?.[k]).map(([k,v])=>[k,Array.from({length:4},(_,i)=>clamp(v?.[i],999999999))]))
  box.serial=Array.from(seen,id=>Number(id.split('-')[1])).reduce((max,n)=>Math.max(max,n),clamp(box.serial,999999999999)||0)
 }
 function newId(prefix){
  const box=store(),existing=prefix==='plan'?box.plans:box.entries
  do{box.serial=box.serial>=999999999999?1:box.serial+1}while(existing.some(row=>row.id===prefix+'-'+box.serial))
  return prefix+'-'+box.serial
 }
 const statAliases=[['hp','ps'],['atk','att','atq','attack','ataque'],['def','defense','defensa'],['spa','spatk','sa','ataqueespecial','atesp'],['spd','spdef','sd','defensaespecial','defesp'],['spe','speed','vel','velocidad']]
 const statIndex=label=>statAliases.findIndex(a=>a.includes(key(label)))
 function spread(value,max){
  if(!value.trim())return emptyStats()
  const chunks=value.trim().split(/\s*[/,;]\s*|\s+(?=[?—-]?\d+(?:\s|$))/u)
  if(chunks.length<=6&&chunks.every(v=>/^\d+$|^[?—-]?$/.test(v))){
   const list=emptyStats()
   chunks.forEach((v,i)=>list[i]=whole(v.replace(/[?—-]/u,''),max))
   return list
  }
  const out=emptyStats()
  for(const part of value.trim().split(/\s*[/,;]\s*/)){
   const [,before,stat,after]=part.match(/^(?:(\d+)\s+)?([\p{L}.\s]+?)(?:\s*[:=]?\s*(\d+))?$/u)||[]
   const i=statIndex(stat)
   if(i<0||!(before||after)||out[i]!==null)return null
   out[i]=whole(before||after,max)
  }
  return out
 }
 function importRows(text,kind){
  const rows=[],unread=[]
  let current,columns
  const reject=line=>{if(unread.length<12)unread.push(line.slice(0,160))}
  const addDetail=part=>{
   if(!current)return false
   const heading=part.match(/^(?:stat|estadística)?\s*(IVs?|EVs?)\s*(?:[/|]\s*)?(IVs?|EVs?)$/i)
   if(heading&&heading[1][0].toLowerCase()!==heading[2][0].toLowerCase()){
    columns=heading.slice(1).map(label=>label.toLowerCase().startsWith('i')?'ivs':'evs')
    return true
   }
   if(columns){
    const [,label,a,b]=part.match(/^([\p{L}. ]+?)\s*[:=]?\s+(\d+)\s+(\d+)$/u)||[]
    const i=statIndex(label)
    if(i>=0){
     const values=[a,b].map((n,j)=>whole(n,columns[j]==='ivs'?31:252))
     if(values.some(Number.isNaN))return false
     const evAt=columns.indexOf('evs')
     if(sum(current.evs)-current.evs[i]+values[evAt]>510)return false
     columns.forEach((kind,j)=>{current[kind][i]=values[j]})
     return true
    }
   }
   const [match,label,value]=part.match(/^(IVs?|EVs?|level|lv\.?|lvl\.?|nv\.?|nivel|ability|habilidad|nature|naturaleza|item|held item|objeto|gender|sexo|moves|movimientos|box|caja)\s*[:=]\s*(.*)$/i)||[]
   if(!match){
    if(/^[-–•]\s+/.test(part)&&current.moves.length<4){current.moves.push(part.slice(2).trim().slice(0,60));return true}
    const nature=part.match(/^([\p{L}]+)\s+Nature$/iu)
    if(nature){current.nature=nature[1];return true}
    return false
   }
   switch(key(label)){
   case 'iv':case 'ivs':case 'ev':case 'evs':{
    const isIV=label.toLowerCase().startsWith('i'),numbers=spread(value,isIV?31:252)
    if(!numbers||numbers.some(Number.isNaN)||(!isIV&&sum(numbers)>510))return false
    current[isIV?'ivs':'evs']=numbers
    return true
   }
   case 'level':case 'lv':case 'lvl':case 'nv':case 'nivel':{
    const level=whole(value,100,1)
    if(Number.isNaN(level))return false
    current.level=level
    return true
   }
   case 'ability':case 'habilidad':current.ability=value.slice(0,60);return true
   case 'nature':case 'naturaleza':current.nature=value.slice(0,30);return true
   case 'item':case 'helditem':case 'objeto':current.item=value.slice(0,60);return true
   case 'box':case 'caja':current.box=value.slice(0,40)||current.box;return true
   case 'gender':case 'sexo':{
    const sex={m:'M',f:'F',x:'X',male:'M',macho:'M',female:'F',hembra:'F',genderless:'X',sinsexo:'X'}[key(value)]
    if(!sex)return false
    current.gender=sex
    return true
   }
   case 'moves':case 'movimientos':current.moves=value.split(/[/,;]/).map(v=>v.trim().slice(0,60)).filter(Boolean).slice(0,4);return true
   }
   return false
  }
  for(const line of text.slice(0,30000).split(/\r?\n/)){
   if(current&&/^(?:stat|estadística)?\s*(IVs?|EVs?)\s*\|\s*(IVs?|EVs?)$/i.test(line.trim())&&addDetail(line.trim()))continue
   const parts=line.split('|').map(x=>x.trim()).filter(Boolean)
   if(!parts.length)continue
   const [head,...details]=parts
   const clean=head.replace(/^(?:\d{1,2}[.):]\s*|[-–•]\s+)/,'').replace(/^(?:species|especie|pok[eé]mon)\s*:\s*/i,'').trim()
   const [lead,held]=clean.split(/\s+@\s+/)
   const gender=lead.match(/\s*(?:\(([MF])\)|([♂♀]))(?=\s|$)/u)
   const withoutGender=gender?lead.replace(gender[0],''):lead
   const level=withoutGender.match(/\s*(?:lvl?\.?|level|nivel|nv\.?)\s*[:.]?\s*(\d+)\s*$/i)
   const plain=(level?withoutGender.slice(0,level.index):withoutGender).trim()
   const named=plain.match(/^(.+)\s+\(([^()]+)\)$/)
   const p=/^\d+$/.test(plain)?null:byName(plain.replace(/^#/,''))||byName(named?.[2]||'')
   if(p){
    if(rows.length>=60){reject(line);break}
    current={...entry(kind==='party'?'Party':'PC'),species:p.id,name:named&&p===byName(named[2])?named[1].slice(0,60):'',item:(held||'').slice(0,60)}
    columns=null
    current.gender=gender?.[1]||({'♂':'M','♀':'F'})[gender?.[2]]||''
    if(level&&!addDetail('Level: '+level[1]))reject(head)
    rows.push(current)
    for(const part of details)if(!addDetail(part))reject(part)
   }else for(const part of parts)if(!addDetail(part))reject(part)
  }
  return {rows,unread,kind}
 }
 function ingest(text,kind){
  if(!['box','party','summary'].includes(kind)||typeof text!=='string')return false
  const pending=importRows(text,kind)
  if(!pending.rows.length)return false
  activate()
  review=pending
  editing=null
  panel='inventory'
  go('BoxLens')
  return true
 }
 function input(label,name,value,extra=''){
  return `<label class="field">${esc(label)}<input name="${name}" value="${esc(value??'')}" ${extra}></label>`
 }
 const option=(value,label,current)=>`<option value="${esc(value)}" ${String(value)===String(current)?'selected':''}>${esc(label)}</option>`
 const selectBox=(label,name,items,value,id='')=>`<label class="field">${esc(label)}<select name="${name}" ${id?'id="'+id+'"':''}>${items.map(([v,n])=>option(v,n,value)).join('')}</select></label>`
 const numberInput=(min,max)=>`type="number" inputmode="numeric" min="${min}" max="${max}" step="1"`
 const check=(label,name,checked=false)=>`<label class="boxCheck"><input name="${name}" type="checkbox" ${checked?'checked':''}>${esc(label)}</label>`
 const serialize=values=>values.every(v=>v===null)?'':values.map(v=>v??'').join('/')
 const rowFields=(row,prefix='')=>`<div class="boxFormGrid">
  ${input(t('Species','Especie'),prefix+'species',keyName(row),'list="species" required maxlength="60"')}
  ${input(t('Nickname','Mote'),prefix+'name',row.name,'maxlength="60"')}
  ${input(t('Box or Party','Caja o equipo'),prefix+'box',row.box,'list="boxNames" maxlength="40" required')}
  ${input(t('Level','Nivel'),prefix+'level',row.level,numberInput(1,100))}
  ${selectBox(t('Gender','Sexo'),prefix+'gender',[['',none()],['M',t('Male','Macho')],['F',t('Female','Hembra')],['X',t('Genderless','Sin sexo')]],row.gender)}
  ${input(t('Nature','Naturaleza'),prefix+'nature',row.nature,'list="boxNatures" maxlength="30"')}
  ${input(t('Ability','Habilidad'),prefix+'ability',row.ability,'maxlength="60"')}
  ${input(t('Held item','Objeto equipado'),prefix+'item',row.item,'maxlength="60"')}
  </div><div class="boxFormGrid boxStatFields">
  ${input('IVs',prefix+'ivs',serialize(row.ivs),'placeholder="31/31/—/0/—/31" maxlength="170"')}
  ${input('EVs',prefix+'evs',serialize(row.evs),'placeholder="4/252/0/0/0/252" maxlength="170"')}
  ${input(t('Move names, separated by commas','Movimientos separados por comas'),prefix+'moves',row.moves.join(', '),'maxlength="245"')}
  ${input(t('Breeding value (¥)','Valor de crianza (¥)'),prefix+'cost',row.cost,numberInput(0,999999999))}
  </div><div class="wrap">${check(t('Available for breeding','Disponible para crianza'),prefix+'breeder',row.breeder)}${check(t('Shiny','Variocolor'),prefix+'shiny',row.shiny)}</div>`
 function readEntry(form,prefix=''){
  const get=n=>String(form.get(prefix+n)||'').trim()
  const species=byName(get('species'))?.id
  if(!species)throw new Error(t('Choose a listed species.','Elige una especie de la lista.'))
  const ivs=spread(get('ivs'),31),evs=spread(get('evs'),252)
  if(!ivs||ivs.some(Number.isNaN))throw new Error(t('Enter up to six IVs from 0 to 31. Use a dash for unknown values.','Introduce hasta seis IV de 0 a 31. Usa un guion si desconoces el valor.'))
  if(!evs||evs.some(Number.isNaN)||sum(evs)>510)throw new Error(t('Use EVs from 0 to 252 with a total of 510 or fewer.','Usa EV de 0 a 252 con un total máximo de 510.'))
  const moves=get('moves').split(/[,;/]/).map(v=>v.trim()).filter(Boolean)
  if(moves.length>4||new Set(moves.map(key)).size!==moves.length||moves.some(m=>m.length>60))throw new Error(t('Enter up to four distinct move names.','Introduce hasta cuatro movimientos distintos.'))
  const level=whole(get('level'),100,1),cost=whole(get('cost'),999999999)
  if(Number.isNaN(level)||Number.isNaN(cost))throw new Error(t('Check the level and cost.','Revisa el nivel y el coste.'))
  const label=get('box')||'PC'
  return {species,name:get('name').slice(0,60),box:['party','equipo'].includes(key(label))?'Party':label.slice(0,40),level,gender:['M','F','X'].includes(get('gender'))?get('gender'):'',nature:get('nature').slice(0,30),ability:get('ability').slice(0,60),item:get('item').slice(0,60),ivs,evs,moves,breeder:form.has(prefix+'breeder'),shiny:form.has(prefix+'shiny'),cost}
 }
 function errorArea(){return '<div class="boxError warn" role="alert"></div>'}
 function importView(){
  if(!review)return ''
  const destination=(row,i)=>{
   if(review.kind!=='summary')return ''
   const matches=entries().filter(saved=>saved.species===row.species)
   if(!matches.length)return ''
   return selectBox(t('Save to','Guardar en'),i+'_destination',[['',t('New inventory entry','Nueva entrada del inventario')],...matches.map(saved=>[saved.id,[showName(saved),boxName(saved.box),saved.level&&'Lv. '+saved.level,saved.id.split('-')[1]].filter(Boolean).join(' · ')])],'')
  }
  return card(`<form class="stack" data-box-form="import"><div class="between"><h2 id="boxReview" tabindex="-1">${t('Review captured Pokémon','Revisar Pokémon capturados')}</h2>${localButton(t('Discard','Descartar'),'discard')}</div>
  <p>${t('Check each species and its values against the game before saving. Updating an entry from a summary keeps its storage and fills in the fields you checked.','Compara cada especie y sus datos con el juego antes de guardar. Si actualizas una entrada desde un resumen, se mantiene su ubicación y se añaden los datos revisados.')}</p>
  ${review.unread.length?`<details class="info"><summary>${t('Text to check manually','Texto para revisar manualmente')}</summary><pre>${esc(review.unread.join('\n'))}</pre></details>`:''}
  <div class="stack">${review.rows.map((row,i)=>`<details class="boxImportRow" ${review.rows.length===1?'open':''}><summary>${esc(keyName(row))}${row.level?' · Lv. '+row.level:''}</summary>${check(t('Save this entry','Guardar esta entrada'),'keep'+i,true)}${destination(row,i)}${rowFields(row,i+'_')}</details>`).join('')}</div>
  ${review.kind==='party'?check(t('Move existing party entries to PC first','Mover primero las entradas del equipo al PC'),'replace',true):''}
  ${errorArea()}<div>${submit(t('Save reviewed entries','Guardar entradas revisadas'))}</div></form>`,'stack boxReviewCard')
 }
 function editView(){
  if(!editing)return ''
  const row=findEntry(editing)||entry(filter||'PC')
  return card(`<form data-box-form="entry" class="stack" data-box-ref="${esc(row.id||'')}">
   <div class="between"><h2 id="boxEdit" tabindex="-1">${row.id?t('Edit Pokémon','Editar Pokémon'):t('Add Pokémon','Añadir Pokémon')}</h2>${localButton(t('Cancel','Cancelar'),'cancelEdit')}</div>
   ${rowFields(row)}<small>${t('Stat order is HP / Atk / Def / Sp. Atk / Sp. Def / Speed. Leave blank for unknown.','Orden de estadísticas: PS / Atq / Def / At. Esp. / Def. Esp. / Velocidad. Deja en blanco los valores desconocidos.')}</small>
   ${errorArea()}<div>${submit(t('Save entry','Guardar entrada'))}</div></form>`)
 }
 function breederStatus(row){
  if(D[row.species].e.includes('Cannot Breed'))return t('Cannot breed','No puede criar')
  const count=row.ivs.filter(v=>v===31).length,min=row.ivs.filter(v=>v===0).length
  return [count?'31 IV ×'+count:'',min?'0 IV ×'+min:''].filter(Boolean).join(' · ')||(row.ivs.every(v=>v===null)?t('No IVs recorded','Sin IV registrados'):t('No 31 or 0 IVs recorded','Sin IV de 31 ni de 0 registrados'))
 }
 function evText(values){return values.every(v=>v===null)?'—':sum(values)+`${values.some(v=>v===null)?'+':''} / 510`}
 function entryCard(row){
  const p=D[row.species],build=builds(p)[0],active=build[4].map((v,i)=>v>=100?i:-1).filter(i=>i>=0)
  const known=active.filter(i=>row.ivs[i]!==null),maxed=active.filter(i=>row.ivs[i]===31)
  return `<article class="boxEntry"><div class="row">${pic(p)}<div class="grow"><h3>${esc(showName(row))}</h3><small>${esc([row.name&&p.n,boxName(row.box),row.level&&'Lv. '+row.level].filter(Boolean).join(' · '))}</small></div>${row.shiny?`<span class="tag">${t('Shiny','Variocolor')}</span>`:''}</div>
   <dl class="boxStats" aria-label="IVs / EVs">${stats().map((s,i)=>`<div><dt>${esc(s)}</dt><dd class="${row.ivs[i]===31?'good':''}">${row.ivs[i]??'—'} <small>IV</small></dd><dd>${row.evs[i]??'—'} <small>EV</small></dd></div>`).join('')}</dl>
   <div class="wrap"><small>${esc(breederStatus(row))}</small><small>${esc(p.e.join(' / '))}</small></div>
   <p><b>${t('Recorded EVs','EV registrados')}</b> ${evText(row.evs)}${known.length?` · ${maxed.length}/${active.length} ${t('key IVs at 31','IV clave en 31')}`:''}</p>
   <div class="wrap">${localButton(t('Edit','Editar'),'edit',row.id,'chip','settings')}${localButton(t('Plan build','Planear estrategia'),'planEntry',row.id,'chip','build')}${localButton(t('Remove','Quitar'),'remove',row.id)}</div></article>`
 }
 function listResults(){
  const fold=typeof searchFold==='function'?searchFold:key
  const q=fold(query)
  const visible=entries().filter(row=>(!filter||row.box===filter)&&(!q||[keyName(row),row.name,row.box].some(s=>fold(s).includes(q))))
  return `<div class="boxInventoryGrid">${visible.map(entryCard).join('')}</div>${!visible.length?`<p class="empty">${entries().length?t('No Pokémon match your filters.','Ningún Pokémon coincide con tus filtros.'):t('Add a Pokémon or review an import to start your inventory.','Añade un Pokémon o revisa una importación para iniciar tu inventario.')}</p>`:''}`
 }
 function inventoryView(){
  const boxes=[...new Set(['PC','Party',...entries().map(row=>row.box)])]
  return importView()+editView()+card(`<div class="between boxToolbar"><h2>${t('PC inventory','Inventario del PC')}</h2><div class="wrap">
   ${localButton(t('Add Pokémon','Añadir Pokémon'),'add','','btn primary','plus')}${localButton(t('Paste text','Pegar texto'),'paste','','btn','copy')}
   ${party().length?localButton(t('Sync party to planner','Sincronizar equipo'),'sync','','btn','team'):''}</div></div>
   <datalist id="boxNames">${boxes.map(v=>option(v,boxName(v),'')).join('')}</datalist>
   <datalist id="boxNatures">${natureNames.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
   <div class="wrap"><label class="field">${t('Search inventory','Buscar en el inventario')}<input id="boxQuery" value="${esc(query)}" autocomplete="off"></label>
   ${selectBox(t('Storage','Ubicación'),'filter',[['',t('All boxes','Todas las cajas')],...boxes.map(v=>[v,boxName(v)])],filter,'boxFilter')}</div>
   <div id="boxResults" class="stack" aria-live="polite">${listResults()}</div>`,'stack')
 }
 // Horde yields use the Dec 13, 2026 PokeMMO Wiki EV-training tables.
 const hordeSource='https://pokemmo.shoutwiki.com/wiki/EV_Training'
 const routesByRegion={
  Kanto:[['Route 14','Nidorina','Cut · morning/day','Corte · mañana/día'],['Route 25','Seaking','Surf'],['Victory Road 2F','Sandslash / Marowak','Cave','Cueva'],['Cape Brink','Golduck','Surf'],['Icefall Cave','Dewgong','Cave','Cueva'],['Five Isle Meadow','Persian / Furret / Pidgeotto / Skiploom','Grass','Hierba']],
  Johto:[['Dark Cave (north)','Wobbuffet','Cave','Cueva'],['Victory Road B2F','Rhydon / Ursaring','Cave','Cueva'],['Cliff Edge Gate','Slowbro','Surf · summer/autumn','Surf · verano/otoño'],['Route 43','Flaaffy / Girafarig','Grass','Hierba'],['Route 26','Tentacruel','Surf'],['Blackthorn City','Poliwhirl','Surf']],
  Hoenn:[['Victory Road 1F','Hariyama / Loudred','Cave','Cueva'],['Route 119','Nuzleaf','Grass','Hierba'],['Magma Hideout','Torkoal','Cave','Cueva'],['Route 121','Gloom (night) / Roselia (day/morning)','Grass','Hierba'],['Battle Frontier','Tentacruel','Surf'],['Route 118','Linoone / Manectric','Grass','Hierba']],
  Sinnoh:[['Route 230','Sealeo','Surf'],['Victory Road 1F','Rhydon / Machoke','Cave','Cueva'],['Snowpoint Temple B1F','Graveler','Surf · spring','Surf · primavera'],['Resort Area','Golduck','Surf'],['Route 223','Tentacruel / Mantine (summer)','Surf · winter or night','Surf · invierno o noche'],['Route 228','Poliwhirl','Surf']],
  Unova:[['Icirrus City','Stunfisk','Surf · spring/summer/autumn','Surf · primavera/verano/otoño'],['Route 10','Bouffalant','Dark grass · winter','Hierba oscura · invierno'],['Route 6','Swadloon','Dark grass · spring','Hierba oscura · primavera'],['Celestial Tower 2F','Litwick','Inside · 5 EV/horde','Interior · 5 EV/horda',5],['Route 9','Gothorita','Grass · autumn','Hierba · otoño'],['Wellspring Cave 1F','Basculin','Surf']]
 }
 const berryNames=['Pomeg Berry','Kelpsy Berry','Qualot Berry','Hondew Berry','Grepa Berry','Tamato Berry']
 const stepKeys=['species','nature','ability','item','ivs','evs']
 const sourceFor=plan=>findEntry(plan.entryId)
 function checkedSet(code,id){
  if(!code||typeof PulseCode==='undefined')return null
  const a=PulseCode.decode(code)
  if(a.length!==1||a[0].id!==id)throw Error('Invalid project')
  return a[0]
 }
 const asBuild=m=>['Team Vault · Lv. '+m.level,m.nature,m.ability,m.item||'No held item',m.ev,m.moves]
 const targetFor=plan=>plan.custom?asBuild(checkedSet(plan.custom,plan.species)):builds(D[plan.species])[plan.role]||builds(D[plan.species])[0]
 function relevantIVs(b){return b[4].map((v,i)=>v>=100?i:-1).filter(i=>i>=0)}
 function checklist(plan){
  const p=D[plan.species],b=targetFor(plan),row=sourceFor(plan),current=plan.done?.[plan.role]||{}
  const custom=checkedSet(plan.custom,plan.species),relevant=custom?[0,1,2,3,4,5]:relevantIVs(b)
  const ivs=row?.ivs,evs=row?.evs
  const marks={level:!!custom&&row?.level>=custom.level,species:row?.species===p.id,nature:key(row?.nature)===key(b[1]),ability:key(row?.ability)===key(b[2]),
   item:row&&(b[3]==='No held item'?!row.item:(typeof searchFold==='function'?searchFold(row.item)===searchFold(b[3]):key(row.item)===key(b[3]))),ivs:relevant.length>0&&relevant.every(i=>ivs?.[i]===(custom?custom.iv[i]:31)),
   evs:evs?.every((n,i)=>n!==null&&n===b[4][i])}
  const required=stepKeys.filter(k=>(k!=='ability'||b[2])&&(k!=='ivs'||relevant.length))
  if(custom)required.splice(1,0,'level')
  const labels={level:'Lv. '+custom?.level,species:p.n,nature:`${t('Nature','Naturaleza')} · ${b[1]}`,ability:`${t('Ability','Habilidad')} · ${b[2]}`,
   item:`${t('Held item','Objeto equipado')} · ${b[3]}`,ivs:custom?'IV · '+custom.iv.join(' / '):`31 IV · ${relevant.map(i=>stats()[i]).join(' / ')}`,evs:t('Target EV spread','Reparto de EV objetivo')}
  const goals=required.map(id=>({id,label:labels[id],auto:!!marks[id]}))
  for(const mid of b[5])if(V[mid])goals.push({id:'m'+mid,label:V[mid].n,auto:!!row?.moves.some(m=>key(m)===key(V[mid].n))})
  return goals.map(step=>({...step,done:step.auto||current[step.id]===true}))
 }
 function findOrCreatePlan(species,which=0,entryId=''){
  const list=builds(D[species])
  const role=list[which]?which:0
  let plan=plans().find(x=>!x.custom&&x.species===species&&x.entryId===entryId)
  if(!plan){plan={id:newId('plan'),species,entryId,role,done:{}};store().plans.push(plan)}
  else plan.role=role
  panel='build'
  planId=plan.id
  return plan
 }
 function openPlan(species,which=0){
  if(!D[species])return false
  activate()
  findOrCreatePlan(Number(species),which)
  save()
  go('BoxLens')
  return true
 }
 function buildAll(matches){
  activate()
  const box=store(),previous=box.plans,serial=box.serial
  box.plans=previous.map(x=>({...x}))
  const targets=matches.map(({m,row})=>{
   const custom=PulseCode.encode([m])
   let plan=plans().find(r=>r.custom===custom)
   if(!plan){
    plan={id:newId('plan'),species:m.id,entryId:row?.id||'',role:0,done:{},custom}
    box.plans.push(plan)
   }else if(row)plan.entryId=row.id
   return plan
  })
  if(!save()){box.plans=previous;box.serial=serial;return}
  $('modal').close()
  panel='build';planId=targets[0].id;go('BoxLens')
 }
 function fromVault(m){
  if(!m)return
  activate()
  const code=PulseCode.encode([m])
  let x=plans().find(r=>r.custom===code)
  if(!x){
   x={id:newId('plan'),species:m.id,entryId:'',role:0,done:{},custom:code}
   store().plans.push(x)
   if(!save()){store().plans.pop();return}
  }
  panel='build';planId=x.id;go('BoxLens')
 }
 function applyBreedPrice(id,role,species,cost){
  const plan=findPlan(id)
  if(!plan||plan.role!==role||plan.species!==species||!Number.isSafeInteger(cost)||cost<0||cost>999999999)return toast(ppLabel('Unavailable'))
  if(!confirm(ppLabel('applyCost')+' · '+yen(cost)+'?'))return
  const prev=plan.budget
  const next=[...(prev||store().costs[species]||Array(4).fill(null))]
  next[0]=cost;plan.budget=next
  if(!save()){plan.budget=prev;return}
  panel='build';planId=id;go('BoxLens')
  const section=document.querySelector?.('.vtCosts')
  if(section){section.open=true;section.scrollIntoView({block:'center'})}
 }
 function project(k){
  const plan=findPlan(planId)
  if(!plan)return
  const b=targetFor(plan)
  if(k==='breed'){
   const custom=checkedSet(plan.custom,plan.species)
   const iv=custom?custom.iv:ST.map((_,i)=>relevantIVs(b).includes(i)?31:null)
   return BreedingLens.fromPlan(plan.species,b,iv,plan.id,plan.role)
  }
  if(k!=='cost')return
  const inputs=costLabels().map((_,i)=>$('vtCost'+i))
  if(inputs.some(el=>!el||!el.reportValidity()))return
  const prev=plan.budget
  plan.budget=inputs.map(el=>el.value===''?null:Number(el.value))
  if(!save()){plan.budget=prev;return}
  update();toast(ppLabel('Saved'))
 }
 function production(plan,p,b){
  const chain=family(p),start=chain[0]||p,spot=start.l?.[0],t=ppLabel
  const local=plan.budget||store().costs[plan.species]||[]
  const prices=costLabels().map((_,i)=>local[i]??(i===1?(b[3]==='No held item'?0:MarketLens.lastPrice(b[3])):null))
  const candidates=breeders().filter(x=>chain.some(p=>p.id===x.species)||x.species===132)
  return `<div class="vtPanel stack" translate="no">
   <div class="between"><h3>${t('Development plan')}</h3><span class="tag">${t('Breeders')} · ${candidates.length}</span></div>
   <div class="wrap">${chain.map(s=>`<button class="chip" data-act="loc:${s.id}">${pic(s,'itm')}${esc(s.n)}</button>`).join(' → ')}</div>
   <small>${spot?esc(spot.slice(0,3).join(' · ')):t('Check locations')}</small>
   <div class="wrap">${btn(t('Catch locations'),'loc:'+start.id,'map','chip')}${btn('BreedingLens','project:breed','right','chip')}${btn('MarketLens','jump:MarketLens:prices:'+(b[3]==='No held item'?'':b[3]),'bag','chip')}</div>
   <details class="vtCosts"><summary>${t('Budget')} · ${costTotal([prices])}</summary>
   <p>${t('costHint')}</p><div class="vtGrid">${costLabels().map((s,i)=>`<label class="field">${s}<input type="number" id="vtCost${i}" min="0" max="999999999" step="1" placeholder="—" value="${prices[i]??''}"></label>`).join('')}</div>
   ${btn(t('Save budget'),'project:cost','check','chip')}</details>
  </div>`
 }
 function moveSteps(p,b,row){
  const stages=family(p),last=stages.length-1,start=Math.max(0,stages.findIndex(s=>s.id===row?.species))
  const steps=[]
  const push=(phase,move,text,reference='')=>steps.push({phase,move,text,reference})
  for(const mid of b[5]){
   const move=V[mid]
   if(!move||row?.moves.some(m=>key(m)===key(move.n)))continue
   const methods=p.m[mid]||[],level=methods.find(m=>m.startsWith('Lv.'))
   if(p.id===235&&!methods.length){push(last*2+1,move,t('Use Sketch in battle to copy this move. Check the in-game restrictions.','Usa Sketch en combate para copiar este movimiento. Comprueba las restricciones del juego.'));continue}
   const previous=methods.includes('Pre-evolution')?stages.slice(0,-1).map((stage,i)=>[stage,i,stage.m[mid]?.find(m=>m.startsWith('Lv.'))]).filter(x=>x[2]):[]
   const earlier=previous.find(x=>x[1]>=start)
   const egg=methods.includes('Egg')||methods.includes('Special egg')
   if(level){
    const required=Number(level.replace(/^Lv\.\s*/,''))
    const reminder=row?.species===p.id&&row.level>=required
    push(last*2+1,move,reminder?t(`Ask the Move Relearner for ${move.n}. ${p.n} learns it at ${level}.`,`Pide ${move.n} al Recordador de Movimientos. ${p.n} lo aprende a ${level}.`):
     t(`Reach ${level} with ${p.n}. Use the Move Relearner if the level was passed.`,`Alcanza ${level} con ${p.n}. Si ya pasaste ese nivel, consulta al Recordador de Movimientos.`))
   }else if(methods.includes('On evolution')){
    push(last*2+1,move,t(`Learn it when evolving into ${p.n}. Ask the Move Relearner if it was missed.`,`Apréndelo al evolucionar a ${p.n}. Si se omitió, consulta al Recordador de Movimientos.`))
   }else if(earlier){
    const [stage,i,lv]=earlier
    push(i*2,move,t(`Keep ${stage.n} unevolved until it learns ${move.n} at ${lv}, then evolve it.`,`Mantén a ${stage.n} sin evolucionar hasta que aprenda ${move.n} a ${lv} y después evoluciona.`),'reminder')
   }else if(previous.length){
    const [stage,,lv]=previous.at(-1)
    push(last*2+1,move,t(`Ask the Move Relearner about this earlier-form move. ${stage.n} learns it at ${lv}. Verify eligibility in the in-game Pokédex.`,`Consulta al Recordador de Movimientos por este movimiento de una preevolución. ${stage.n} lo aprende a ${lv}. Comprueba la compatibilidad en la Pokédex del juego.`),'reminder')
   }else if(methods.includes('TM / HM')){
    const item=byItem['tm'+key(move.n)]||byItem['hm'+key(move.n)]
    push(last*2+1,move,t(`Obtain ${item?.n||'the TM or HM for '+move.n} and teach it to ${p.n}.`,`Consigue ${item?.n||'la MT o MO de '+move.n} y enséñasela a ${p.n}.`),item?'item:'+key(item.n):'tm')
   }else if(methods.includes('Tutor')){
    push(last*2+1,move,t('Find the move tutor and confirm the materials or fee before travelling.','Busca al tutor del movimiento y confirma los materiales o el precio antes de viajar.'),'tutor')
   }else if(egg){
    const text=methods.includes('Special egg')?t('Check the special egg requirements in game before breeding.','Consulta los requisitos especiales del huevo en el juego antes de criar.'):
     t('Breed a compatible parent that knows the move. Confirm inheritance before committing.','Cría con un progenitor compatible que conozca el movimiento. Confirma la herencia antes de realizar el cruce.')
    push(-1,move,text,'tutor')
   }else{
    push(last*2+1,move,t('Check the move’s Special or other learning method in the in-game Pokédex.','Consulta el método especial u otro método de aprendizaje en la Pokédex del juego.'),'tutor')
   }
   if(methods.length>1)steps.at(-1).alternatives=methods
  }
  for(let i=start;i<last;i++){
   const before=stages[i],after=stages[i+1],e=before.evo.find(option=>option.id===after.id)
   const requirement=e?(e.type==='LEVEL'?t(`Level ${e.val}`,`Nivel ${e.val}`):e.type==='ITEM'?t(`Use ${e.item_name}`,`Usa ${e.item_name}`):evo(e)):t('Check Pokédex','Consulta la Pokédex')
   push(i*2+1,null,`${before.n} → ${after.n} · ${requirement}`)
  }
  return steps.sort((a,b)=>a.phase-b.phase)
 }
 function moveGuide(p,b,row){
  const steps=moveSteps(p,b,row)
  const reminder='https://forums.pokemmo.com/index.php?/topic/56820-relearn-egg-moves/&do=findComment&comment=1130893'
  const links={reminder:()=>ext(reminder,t('Move Relearner update','Actualización del Recordador de Movimientos')),tm:tmRef,tutor:moveRef}
  const methods={'Pre-evolution':t('Previous evolution','Preevolución'),'TM / HM':t('TM / HM','MT / MO'),Tutor:t('Tutor','Tutor'),Egg:t('Egg','Huevo'),Special:t('Special','Especial'),'Special egg':t('Special egg','Huevo especial'),'On evolution':t('On evolution','Al evolucionar')}
  return card(`<h2>${t('Move acquisition','Conseguir los movimientos')}</h2><p>${t('Check availability and costs in game before spending. Routes use the bundled Pokédex snapshot.','Confirma la disponibilidad y el precio en el juego antes de gastar. Las rutas usan los datos de la Pokédex incluida.')}</p>
  ${steps.length?`<ol class="boxSteps">${steps.map(step=>`<li>${step.move?`<b>${esc(step.move.n)}</b> `:''}${esc(step.text)}
   ${step.alternatives?`<small>${t('Recorded methods','Métodos registrados')} · ${esc(step.alternatives.map(m=>methods[m]||m).join(' / '))}</small>`:''}
   ${links[step.reference]?.()||(step.reference.startsWith('item:')?btn(t('Item sources','Dónde conseguirlo'),'fullItem:'+step.reference.slice(5),'map','chip'):'' )}</li>`).join('')}</ol>`:`<p>${t('All target moves are recorded for this Pokémon.','Todos los movimientos objetivo figuran en este Pokémon.')}</p>`}
  <div>${withProfile(p)}</div>`,'stack tight')
 }
 function evDistances(values,target){
  const missing=target.map((n,i)=>values[i]===null?null:Math.max(0,n-values[i]))
  const excess=target.map((n,i)=>values[i]===null?null:Math.max(0,values[i]-n))
  return {missing,excess,overCap:sum(values)+sum(missing)>510}
 }
 function evPlan(b,row){
  const values=row?.evs||emptyStats()
  const {missing,excess,overCap}=evDistances(values,b[4])
  const selected=routeRegion||'Hoenn',routeData=routesByRegion[selected]
  const toRecord=values.some(n=>n===null)
  return card(`<h2>${t('EV training route','Ruta de entrenamiento de EV')}</h2><div class="wrap">
   ${selectBox(t('Region','Región'),'routeRegion',regions.map(r=>[r,r]),selected,'boxRegion')}
   ${selectBox(t('EV multiplier','Multiplicador de EV'),'multiplier',[[1,'1×'],[2,'2×']],multiplier,'boxMultiplier')}</div>
   ${overCap?`<p class="warn">${t('Remove excess EVs before training. The target would exceed 510 total with your current distribution.','Reduce los EV sobrantes antes de entrenar. Tu reparto actual superaría el total de 510 con el objetivo.')}</p>`:''}
   <div class="boxTable"><table><thead><tr><th>${t('Stat','Estadística')}</th><th>${t('Current','Actual')}</th><th>${t('Target','Objetivo')}</th><th>${t('Next step','Próximo paso')}</th></tr></thead><tbody>
   ${b[4].map((goal,i)=>{
    const [loc,mon,en,es=en,yieldEV=10]=routeData[i]
    const place=Places.find(selected,loc.replace(/ (?:\dF|B\dF|\(north\))$/i,''))
    const heading=place?btn(esc(loc),'place:'+place.id,'map','small accent'):esc(loc)
    const left=missing[i]??goal,perHorde=yieldEV*multiplier
    const full=Math.floor(left/perHorde),remainder=left%perHorde
    const counts=[full?`${full} ${full===1?t('horde','horda'):t('hordes','hordas')}`:'',remainder?`${remainder} ${t('more EVs from individual KOs or vitamins','EV más con derrotas individuales o vitaminas')}`:''].filter(Boolean).join(' + ')
    const route=excess[i]?`${t('Remove','Quita')} ${excess[i]} EV · ${btn(esc(berryNames[i]),'item:'+berryNames[i],'bag','chip')}`:left?
     `<b>${heading}</b><small>5 × ${esc(mon)} · ${t(en,es)} · ${perHorde} EV</small><small>${values[i]===null?t('From 0 EV','Desde 0 EV')+' · ':''}${counts}</small>`:
     values[i]===null?'—':t('At target','Objetivo alcanzado')
    return `<tr><th scope="row">${esc(stats()[i])}</th><td>${values[i]??'—'}</td><td>${goal}</td><td>${route}</td></tr>`
   }).join('')}</tbody></table></div>
   ${toRecord?`<small>${t('Blank EVs are unknown. Open the inventory entry to record progress.','Los EV en blanco son desconocidos. Abre la entrada del inventario para registrar el progreso.')}</small>`:''}
   <p>${t('Use Sweet Scent to call hordes. Check the season, time and access, and confirm EVs after your first clear. Finish the remainder without exceeding the target.','Usa Sweet Scent para llamar hordas. Confirma la estación, la hora y el acceso, y revisa los EV después del primer combate. Completa el resto sin superar el objetivo.')}</p>
   <div class="wrap">${ext(hordeSource,t('EV training reference','Referencia de entrenamiento de EV'))}${ext('https://mmobreeder.com/ev-training',t('More horde locations','Más ubicaciones de hordas'))}</div>`,'stack tight')
 }
 function planSummary(plan){
  const row=sourceFor(plan),p=D[plan.species],b=targetFor(plan),all=builds(p),stages=family(p).map(s=>s.id)
  const eligible=entries().filter(x=>stages.includes(x.species))
  const steps=checklist(plan),done=steps.filter(step=>step.done).length
  const ivTargets=plan.custom?[]:relevantIVs(b)
  return card(`<div class="between boxToolbar"><div class="row">${pic(p)}<div><h2>${esc(p.n)}</h2><small>${esc(translate(b[0]))}</small></div></div>${localButton(t('Remove plan','Quitar plan'),'removePlan',plan.id)}</div>
  ${typeof ppLabel!=='undefined'?production(plan,p,b):''}
   <div class="boxFormGrid">${plan.custom?`<span class="tag">${esc(b[0])}</span>`:selectBox(t('Target build','Estrategia objetivo'),'role',all.map((x,i)=>[i,translate(x[0])]),plan.role,'boxPlanRole')}
  ${selectBox(t('Inventory Pokémon','Pokémon del inventario'),'source',[['',t('Planning only','Solo planificación')],...eligible.map(x=>[x.id,showName(x)+' · '+boxName(x.box)])],plan.entryId,'boxPlanSource')}</div>
  <div class="wrap">${row?localButton(t('Edit inventory entry','Editar entrada del inventario'),'edit',row.id,'chip','settings'):''}${itemLink(b[3])}
  ${b[8]?`<small>${t('Generated draft','Propuesta generada')}</small>`:''}</div>
  ${row&&ivTargets.length?`<p>${t('Key IVs for this build','IV clave de esta estrategia')} · ${ivTargets.map(i=>`${esc(stats()[i])} ${row.ivs[i]??'—'}/31`).join(' · ')}</p>`:''}
  <div class="between"><h3>${t('Build checklist','Lista de preparación')}</h3><b>${done} / ${steps.length}</b></div><progress aria-label="${t('Completed build steps','Pasos de preparación completados')}" value="${done}" max="${steps.length}"></progress>
  <div class="boxChecklist">${steps.map(step=>`<label class="boxCheck"><input type="checkbox" data-box-step="${step.id}" ${step.done?'checked':''} ${step.auto?'disabled':''}>${esc(step.label)}${step.auto?`<small>${t('In inventory','En inventario')}</small>`:''}</label>`).join('')}</div>`,'stack')+
  `<div class="boxPlanGrid">${evPlan(b,row)}${moveGuide(p,b,row)}</div>`
 }
 function buildView(){
  const choices=plans(),plan=findPlan(planId)||choices[0]
  if(plan)planId=plan.id
  return card(`<h2>${t('Build preparation','Preparación de estrategias')}</h2><form class="boxToolbar wrap" data-box-form="plan">
  ${input(t('Target species','Especie objetivo'),'species','','list="species" required maxlength="60"')}${submit(t('Add build plan','Añadir plan'))}${errorArea()}</form>
  ${choices.length?`<div class="wrap">${choices.map(x=>localButton(keyName(x)+(x.custom?' · '+targetFor(x)[1]:'')+(sourceFor(x)?.name?' · '+sourceFor(x).name:''),'choosePlan',x.id,x===plan?'chip on':'chip')).join('')}</div>`:''}`,'stack')+(plan?planSummary(plan):'')
 }
 const teamIds=()=>[...new Set(state.team.filter(id=>D[id]))].slice(0,6)
 const costLabels=()=>[t('Acquire or breed','Obtener o criar'),t('Held item','Objeto equipado'),t('Moves','Movimientos'),t('Other','Otros')]
 function costTotal(grid){
  const all=grid.flat(),priced=all.filter(v=>v!==null)
  return `<strong>${yen(sum(priced))}</strong> <small>${priced.length} / ${all.length} ${t('amounts entered','importes anotados')}</small>`
 }
 function costView(){
  const members=teamIds(),costs=store().costs
  if(!members.length)return card(`<h2>${t('Team cost estimate','Estimación del coste del equipo')}</h2><p>${t('Add team members in the planner or sync your BoxLens party.','Añade miembros en el planificador o sincroniza tu equipo de BoxLens.')}</p><div>${btn(t('Open team planner','Abrir planificador de equipo'),'go:Team planner','team','btn')}</div>`,'stack')
  const headers=costLabels()
  const grid=members.map(n=>costs[n]||Array(4).fill(null))
  return card(`<form data-box-form="costs" class="stack"><div class="between boxToolbar"><h2>${t('Team cost estimate','Estimación del coste del equipo')}</h2><div class="boxBudget" id="boxBudget" aria-live="polite">${costTotal(grid)}</div></div>
   <p>${t('Enter manual Pokéyen quotes for the work still needed. Use 0 for costs already covered and leave unknown quotes blank.','Introduce precios en Pokéyen para lo que aún falta. Usa 0 para gastos ya cubiertos y deja en blanco los precios desconocidos.')}</p>
   <div class="boxCostGrid">${members.map((n,i)=>{
    const p=D[n],set=plans().find(plan=>plan.species===n),b=set?targetFor(set):builds(p)[0],owned=entries().filter(row=>row.species===n).length
    return `<section class="boxEntry"><div class="row">${pic(p)}<div class="grow"><h3>${esc(p.n)}</h3><small>${esc(translate(b[0]))} · ${owned} ${t('in inventory','en inventario')}</small></div></div>
    <div class="boxFormGrid">${headers.map((label,j)=>input(label,n+'_'+j,grid[i][j],numberInput(0,999999999))).join('')}</div>
    <small>${t('Target item','Objeto objetivo')} · ${itemLink(b[3],true)}</small></section>`
   }).join('')}</div>
   ${errorArea()}<div class="wrap">${submit(t('Save estimate','Guardar estimación'))}${ext('https://mmobreeder.com/market',t('Check community market data','Consultar datos del mercado'))}</div></form>`)
 }
 function helpView(){
  return `<details class="boxHelp"><summary>${t('BoxLens help','Ayuda de BoxLens')}</summary><div class="stack tight">
   <p>${t('Use one entry per Pokémon. Enter IVs and EVs in stat order, using a dash for a value you have not checked. Use Party as the storage label for Pokémon in your active lineup.','Usa una entrada por Pokémon. Introduce los IV y EV en orden y pon un guion para cada valor que no hayas comprobado. Usa Equipo como ubicación para los Pokémon de tu equipo activo.')}</p>
   <p>${t('Review text from PulseVision before saving. Party sync uses the inventory labels and asks before replacing the Team planner lineup.','Revisa el texto de PulseVision antes de guardarlo. La sincronización usa las ubicaciones del inventario y pide confirmación antes de sustituir el equipo del planificador.')}</p>
   <p>${t('For a build, link an owned Pokémon to compare recorded stats with the target. The breeding planner can use eligible non-shiny PC entries marked available.','Enlaza un Pokémon del inventario a una estrategia para comparar sus datos con el objetivo. El planificador de crianza puede usar Pokémon del PC sin variocolor marcados como disponibles.')}</p></div></details>`
 }
 function content(){
  activate()
  const counts=summary()
  const options=[['inventory',t('Inventory','Inventario')],['build',t('Build preparation','Preparación')],['cost',t('Team costs','Coste del equipo')]]
  return `<div class="boxHero"><h1>BoxLens</h1><div class="boxCounters"><div><b>${format(counts.owned)}</b><small>${t('Inventory','Inventario')}</small></div><div><b>${format(counts.party)}</b><small>${t('Party','Equipo')}</small></div><div><b>${format(counts.perfect)}</b><small>${t('With 31 IVs','Con algún IV de 31')}</small></div><div><b>${format(counts.ready)}/${format(counts.plans)}</b><small>${t('Builds ready','Estrategias listas')}</small></div></div></div>
   <nav class="tabs boxTabs" aria-label="BoxLens">${options.map(([id,label])=>`<button type="button" data-box-action="panel" data-box-ref="${id}" aria-current="${id===panel?'page':'false'}" class="${id===panel?'sel':''}">${label}</button>`).join('')}</nav>
   ${{inventory:inventoryView,build:buildView,cost:costView}[panel]()}${helpView()}`
 }
 function view(){return `<div id="boxLens" class="stack" translate="no">${content()}</div>`}
 function confirmPanel(title,text,action,ref='',label=t('Confirm','Confirmar')){
  dialog(title,`<div class="stack" translate="no"><p>${text}</p><div class="wrap">${localButton(label,action,ref,'btn primary','check')}${btn(t('Cancel','Cancelar'),'close','','btn')}</div></div>`)
 }
 function syncIDs(){return [...new Set(party().map(row=>row.species))].slice(0,6)}
 function showSync(){
  const ids=syncIDs(),old=teamIds()
  if(!ids.length)return
  const next=ids.map(id=>D[id].n).join(', ')
  const previous=old.map(id=>D[id].n).join(', ')
  const warning=ids.length!==party().length?t('The planner uses up to six distinct species in inventory order.','El planificador usa un máximo de seis especies distintas en el orden del inventario.'):''
  confirmPanel(t('Replace the Team planner lineup?','¿Sustituir el equipo del planificador?'),`${t('Current planner team','Equipo actual')} · ${esc(previous||t('Empty','Vacío'))}<br>${t('Incoming lineup','Nuevo equipo')} · ${esc(next)}${warning?'<br>'+warning:''}`,'syncApply','',t('Replace planner team','Sustituir equipo'))
 }
 function pasteView(){
  dialog(t('Paste Pokémon text','Pegar texto de Pokémon'),`<form class="stack" data-box-form="paste" translate="no">
   <p>${t('Use one species per line, or paste a single summary with its details.','Usa una especie por línea o pega un único resumen con sus datos.')}</p>
   ${selectBox(t('Source','Origen'),'kind',[['box',t('PC box','Caja del PC')],['party',t('Party','Equipo')],['summary',t('Summary','Datos de Pokémon')]],'box')}
   <label class="field">${t('Text to review','Texto para revisar')}<textarea name="text" rows="7" maxlength="30000" required placeholder="Breloom | Lv: 50 | IVs: 31/31/—/—/—/31"></textarea></label>
   ${errorArea()}<div>${submit(t('Review entries','Revisar entradas'))}</div></form>`)
 }
 function refreshResults(){const result=document.getElementById('boxResults');if(result)result.innerHTML=listResults()}
 function newEntry(row){return {id:newId('entry'),...row}}
 function showError(form,message){form.querySelector('.boxError').textContent=message}
 function saveReview(formData){
  if(!review)return
  const reviewed=review.rows.flatMap((_,i)=>formData.has('keep'+i)?[{row:readEntry(formData,i+'_'),id:review.kind==='summary'?formData.get(i+'_destination'):''}]:[])
  if(!reviewed.length)throw new Error(t('Check at least one row to save.','Marca al menos una fila para guardarla.'))
  const updates=reviewed.filter(x=>x.id)
  if(new Set(updates.map(x=>x.id)).size!==updates.length||updates.some(({id,row})=>findEntry(id)?.species!==row.species)){
   throw new Error(t('Choose a different matching entry for each summary update.','Elige una entrada de la misma especie y diferente para cada resumen.'))
  }
  const merged=updates.map(({id,row})=>{
   const saved=findEntry(id),values={...saved}
   for(const k of ['name','level','gender','nature','ability','item','cost'])if(row[k]!==null&&row[k]!=='')values[k]=row[k]
   for(const k of ['ivs','evs'])values[k]=row[k].map((v,i)=>v??saved[k][i])
   if(sum(values.evs)>510)throw new Error(t('The summary and its existing entry exceed 510 EVs together. Check the EV spread in the game.','El resumen y la entrada existente juntos superan los 510 EV. Comprueba el reparto en el juego.'))
   if(row.moves.length)values.moves=row.moves
   values.shiny||=row.shiny
   values.breeder||=row.breeder
   return [saved,values]
  })
  const replace=review.kind==='party'&&formData.has('replace')&&reviewed.some(({row})=>row.box==='Party')
  if(replace)for(const row of party())row.box='PC'
  for(const [saved,values] of merged)Object.assign(saved,values)
  for(const {row,id} of reviewed)if(!id)store().entries.push(newEntry(row))
  filter=query=''
  review=null
  persist(t('Reviewed entries saved.','Entradas revisadas guardadas.'))
 }
 const readCosts=formData=>teamIds().map(n=>[n,Array.from({length:4},(_,i)=>whole(formData.get(n+'_'+i),999999999))])
 document.addEventListener('submit',e=>{
  const form=e.target,action=form.dataset?.boxForm
  if(!action)return
  e.preventDefault()
  activate()
  const data=new FormData(form)
  showError(form,'')
  try{
   if(action==='paste'){
    if(!ingest(String(data.get('text')||''),data.get('kind')))throw new Error(t('No clear species names found. Use the names in the Pokédex.','No se reconocieron especies. Usa los nombres de la Pokédex.'))
    $('modal').close()
    return document.getElementById('boxReview')?.focus()
   }
   if(action==='import')return saveReview(data)
   if(action==='entry'){
    const row=readEntry(data),old=findEntry(form.dataset.boxRef)
    if(old){
     Object.assign(old,row)
     for(const plan of plans())if(plan.entryId===old.id&&!family(D[plan.species]).some(stage=>stage.id===row.species))plan.entryId=''
    }else store().entries.push(newEntry(row))
    filter=row.box
    query=''
    editing=null
    return persist(t('Inventory entry saved.','Entrada del inventario guardada.'))
   }
   if(action==='plan'){
    const p=byName(String(data.get('species')||'').trim())
    if(!p)throw new Error(t('Choose a listed species.','Elige una especie de la lista.'))
    findOrCreatePlan(p.id)
    return persist(t('Build plan saved.','Plan guardado.'))
   }
   if(action==='costs'){
    const rows=readCosts(data)
    if(rows.some(([,v])=>v.some(Number.isNaN)))throw new Error(t('Enter whole Pokéyen amounts from 0 to 999,999,999.','Introduce importes enteros de 0 a 999.999.999 Pokéyen.'))
    Object.assign(store().costs,Object.fromEntries(rows))
    persist(t('Team cost estimate saved.','Estimación del equipo guardada.'))
   }
  }catch(error){showError(form,error.message)}
 })
 document.addEventListener('input',e=>{
  const field=e.target
  if(field.id==='boxQuery'){
   query=field.value
   return refreshResults()
  }
  const form=field.form
  if(form?.dataset.boxForm!=='costs')return
  const total=document.getElementById('boxBudget')
  if(total)total.innerHTML=costTotal(readCosts(new FormData(form)).map(([,v])=>v.map(n=>Number.isNaN(n)?null:n)))
 })
 document.addEventListener('change',e=>{
  const field=e.target
  if(field.id==='boxFilter'){
   filter=field.value
   return refreshResults()
  }
  if(field.id==='boxRegion'){routeRegion=field.value;return update('boxRegion')}
  if(field.id==='boxMultiplier'){multiplier=Number(field.value);return update('boxMultiplier')}
  if(field.form?.dataset.boxForm==='import'&&/^keep\d+$/.test(field.name)){
   for(const input of field.closest('details').querySelectorAll('input,select'))if(input!==field)input.disabled=!field.checked
   return
  }
  const plan=findPlan(planId)
  if(!plan)return
  if(field.id==='boxPlanRole'){
   plan.role=Number(field.value)
   save()
   return update('boxPlanRole')
  }
  if(field.id==='boxPlanSource'){
   plan.entryId=field.value
   save()
   return update('boxPlanSource')
  }
  const step=field.dataset?.boxStep
  if(step&&checklist(plan).some(s=>s.id===step&&!s.auto)){
   ;(plan.done[plan.role]??={})[step]=field.checked
   persist()
   activeBox()?.querySelector(`[data-box-step="${step}"]`)?.focus({preventScroll:true})
  }
 })
 document.addEventListener('click',e=>{
  const button=e.target.closest?.('[data-box-action]')
  if(!button)return
  activate()
  const {boxAction:action,boxRef:ref}=button.dataset
  switch(action){
  case 'panel':
   if(typeof trackPaneChange==='function')trackPaneChange(()=>{panel=ref})
   else panel=ref
   return update()
  case 'add':editing='new';return update('boxEdit')
  case 'edit':editing=ref;panel='inventory';return update('boxEdit')
  case 'cancelEdit':editing=null;return update()
  case 'paste':return pasteView()
  case 'discard':review=null;return update()
  case 'sync':return showSync()
  case 'syncApply':{
   const next=syncIDs()
   if(!next.length)return
   const before=state.team,code=state.v2.vault?.active
   state.team=next
   if(state.v2.vault)state.v2.vault.active=''
   if(save(false,'lineup')===false){
    state.team=before
    if(state.v2.vault)state.v2.vault.active=code
    return
   }
   $('modal').close()
   render()
   return toast(t('Team planner updated.','Equipo del planificador actualizado.'))
  }
  case 'planEntry':{
   const row=findEntry(ref)
   if(!row)return
   findOrCreatePlan(row.species,0,row.id)
   return persist(t('Build plan saved.','Plan guardado.'))
  }
  case 'choosePlan':planId=ref;return update()
  case 'remove':{
   const row=findEntry(ref)
   if(row)return confirmPanel(t('Remove inventory entry?','¿Quitar entrada del inventario?'),esc(showName(row)),'removeEntryApply',ref,t('Remove entry','Quitar entrada'))
   return
  }
  case 'removeEntryApply':
   store().entries=entries().filter(row=>row.id!==ref)
   for(const plan of plans())if(plan.entryId===ref)plan.entryId=''
   if(editing===ref)editing=null
   $('modal').close()
   return persist(t('Entry removed.','Entrada eliminada.'))
  case 'removePlan':{
   const plan=findPlan(ref)
   if(plan)return confirmPanel(t('Remove build plan?','¿Quitar plan?'),esc(keyName(plan)),'removePlanApply',ref,t('Remove plan','Quitar plan'))
   return
  }
  case 'removePlanApply':
   store().plans=plans().filter(row=>row.id!==ref)
   $('modal').close()
   return persist(t('Plan removed.','Plan eliminado.'))
  }
 })
 return {view,ingest,inventory,breeders,summary,openPlan,project,buildAll,fromVault,applyBreedPrice,
  routeState:()=>[panel,query,filter,planId],
  openSection(k,q='',where='',selected=''){if(['inventory','build','cost'].includes(k)){activate();panel=k;filter=where;query=q;if(selected&&findPlan(selected))planId=selected}}
 }
})()
