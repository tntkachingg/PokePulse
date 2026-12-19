const ShinyLens=(()=>{
 const t=helpText
 let draft=null,reader={},running=null,shown=false,cache=null
 function fresh(target=25){return {target,counts:{},total:0,logP:0,berries:0,cost:0,seconds:0,hordes:0,ppSpent:0,started:Date.now(),undo:[]}}
 function get(){
  state.v2??={}
  return state.v2.shiny??={hunt:fresh(),history:[],collection:[],pp:20,max:20,price:0,charm:0,donor:false,scent:true,alert:false}
 }
 const odds=(s,now=Date.now())=>Math.round(30000*(s.donor ? .9 : 1)*(s.charm>now ? .9 : 1))
 const clock=()=>globalThis.performance?.now()??Date.now()
 const elapsed=()=>running===null?0:Math.max(0,Math.floor((clock()-running)/1000))
 const duration=h=>h.seconds+elapsed()
 function time(s){return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':')}
 function summary(){
  const s=get(),h=s.hunt,seconds=duration(h)
  return {target:D[h.target],count:h.total,seconds,rate:seconds?Math.round(h.total*3600/seconds):0,pp:s.pp,probability:-Math.expm1(h.logP)*100,active:running!==null}
 }
 function pause(){const h=get().hunt;h.seconds=duration(h);running=null}
 function checkpoint(){
  const seconds=elapsed()
  if(!seconds)return false
  get().hunt.seconds+=seconds
  running+=seconds*1000
  return true
 }
 function redraw(){if(page==='ShinyLens')render()}
 function add(ids,manual=false){
  if(!Array.isArray(ids)||!ids.length||ids.length>5||!ids.every(id=>Number.isInteger(id)&&D[id]))return false
  const s=get(),h=s.hunt,n=ids.length,pp=s.scent&&n>1?5:0,delta=n*Math.log1p(-1/odds(s))
  if(running===null)running=clock()
  checkpoint()
  const spent=Math.min(s.pp,pp)
  h.undo.push({ids:[...ids],delta,spent})
  if(h.undo.length>100)h.undo.shift()
  for(const id of ids)h.counts[id]=(h.counts[id]||0)+1
  h.total+=n;h.logP+=delta
  if(n>1)h.hordes++
  if(pp>s.pp)toast(t('Check Sweet Scent PP.','Revisa los PP de Dulce Aroma.'))
  s.pp-=spent
  h.ppSpent=(h.ppSpent??0)+spent
  save()
  if(manual)redraw()
  else refreshRecords()
  return true
 }
 function undo(){
  const s=get(),h=s.hunt,prev=h.undo.pop()
  if(!prev)return
  for(const id of prev.ids)if(--h.counts[id]===0)delete h.counts[id]
  h.total-=prev.ids.length
  h.logP=h.total?Math.min(0,h.logP-prev.delta):0
  if(prev.ids.length>1)h.hordes--
  s.pp=Math.min(s.max,s.pp+prev.spent)
  h.ppSpent=Math.max(0,(h.ppSpent??0)-prev.spent)
 }
 function finish(){
  const s=get(),h=s.hunt
  pause()
  if(h.total){
   const {undo,...entry}=h
   s.history.unshift({...entry,end:Date.now()})
   s.history=s.history.slice(0,150)
  }
  s.hunt=fresh(h.target)
  resetReader()
 }
 function parse(text){
  if(!text||String(text).length>1800)return null
  const raw=norm(String(text).replace(/×/g,'x'))
  const marker=/\b(shiny|variocolor|brillante)\b/.test(raw)&&!/\bshiny charm\b/.test(raw)
  const many=raw.match(/\b(?:x\s*([235])|([235])\s*x)\b/)
  if(!cache){
   const unique=new Map()
   for(const p of P)if(!unique.has(norm(p.n)))unique.set(norm(p.n),p.id)
   cache={unique,re:new RegExp('\\b(?:'+[...unique.keys()].filter(Boolean).sort((a,b)=>b.length-a.length).join('|')+')\\b','g')}
  }
  const ids=(raw.match(cache.re)||[]).map(s=>cache.unique.get(s))
  if(!ids.length||ids.length>5)return null
  const count=Number(many?.[1]||many?.[2])
  if(ids.length===1&&count)while(ids.length<count)ids.push(ids[0])
  const vague=/\b(?:horde|horda)\b/.test(raw)&&ids.length<2
  const reliable=!vague&&(!count||ids.length===count)&&!/\b(?:used|uso|fainted|debilitado|caught|moves|shiny charm)\b/.test(raw)&&
    (/\b(?:wild|salvaje|salvajes|appeared|aparecio|horde|horda|lv|nivel|level|nv)\b/.test(raw)||!!many||ids.length>1||marker||cache.unique.has(raw))
  return {ids,marker,reliable}
 }
 function resetReader(){reader={misses:0,last:'',frames:0,locked:false,alerted:false}}
 function interruptReader(){reader.frames=0;reader.misses=0}
 function warn(){
  shown=true
  const body=t('Possible shiny! Check the game before continuing.','¡Posible variocolor! Revisa el juego antes de continuar.')
  toast(body);Pulse.sound('shiny')
  if(state.desktopAlerts===true&&notificationAccess()==='granted')try{new Notification('ShinyLens',{body,tag:'pulse-shiny'})}catch{}
 }
 function ingest(text,kind='wild',automatic=false){
  if(kind!=='wild')return false
  const x=parse(text)
  if(!automatic){
   if(!x)return false
   draft=x
   if(x.marker&&get().alert)warn()
   redraw();return true
  }
  if(reader.last===undefined)resetReader()
  if(!x){
   if(!String(text||'').trim()||/\b(?:ran away|got away|escaped|huido|escapaste)\b/.test(norm(text))){
    if(++reader.misses>=2)resetReader()
   }else reader.misses=0
   reader.frames=0;return false
  }
  reader.misses=0
  if(x.marker&&get().alert&&!reader.alerted){reader.alerted=true;warn();refreshRecords()}
  if(reader.locked||!x.reliable){reader.frames=0;return false}
  const signature=x.ids.slice().sort().join(',')
  reader.frames=reader.last===signature?reader.frames+1:1;reader.last=signature
  if(reader.frames<2)return false
  reader.locked=true
  return add(x.ids)
 }
 function best(p){
  const weights=['Horde','Very Common','Common','Uncommon','Rare','Very Rare','Lure','Special']
  const places=new Set()
  return p.l.slice().sort((a,b)=>weights.indexOf(a[5])-weights.indexOf(b[5])).map(row=>{
   const [reg,where,method,,,rarity]=row,place=Places.find(reg,where)
   if(!place||places.has(place.id))return ''
   places.add(place.id)
   return btn(`<span class="stack tight"><b>${esc(place.name)}</b><small>${esc(reg)} · ${esc(translate(method))}</small></span><span class="tag">${esc(translate(rarity))}</span>`,'place:'+place.id,'','huntPlace')
  }).filter(Boolean).slice(0,5).join('')||`<p>${t('No mapped wild record.','Sin encuentros registrados.')}</p>`
 }
 function records(){
  const s=get(),h=s.hunt,z=summary()
  return `${shown?`<button class="info" data-act="hunt:ack">${t('Possible shiny! Check the game. Dismiss','¡Posible variocolor! Revisa el juego. Cerrar')}</button>`:''}
  <div class="pulseStats"><div><small>${t('Encounters','Encuentros')}</small><strong>${fmt(z.count)}</strong></div><div><small>${t('Hordes','Hordas')}</small><strong>${fmt(h.hordes)}</strong></div><div><small>${t('At least one','Al menos uno')}</small><strong>${z.probability.toFixed(3)}%</strong></div></div>
  <div class="wrap">${Object.entries(h.counts).map(([i,n])=>btn(pic(D[i],'itm')+esc(D[i].n)+' × '+fmt(n),'hunt:target:'+i,'','chip')).join('')}</div>`
 }
 function refreshRecords(){
  if($('huntRecords'))$('huntRecords').innerHTML=records()
  if($('huntPP'))$('huntPP').value=get().pp
  if($('huntUndo'))$('huntUndo').disabled=!get().hunt.undo.length
  tick()
 }
 function tick(){
  if(!$('huntClock'))return
  const z=summary(),s=get()
  $('huntClock').textContent=time(z.seconds)+' · '+fmt(z.rate)+'/h'
  $('huntOdd').textContent='1 / '+fmt(odds(s))+(s.charm>Date.now()?' · '+time(Math.ceil((s.charm-Date.now())/1000)):'')
  $('huntPause').textContent=running!==null?t('Pause','Pausar'):t('Start clock','Iniciar reloj')
 }
 function view(){
  const s=get(),h=s.hunt,p=D[h.target],z=summary()
  const flag=(id,label)=>`<label class="helpSwitch"><input type="checkbox" id="hunt-${id}" ${s[id]?'checked':''}>${label}</label>`
  return `<div class="stack" translate="no"><div class="between">${title('ShinyLens')}${btn('PulseVision','go:PulseVision','vision','chip')}</div>
   ${draft?card(`<b>${draft.marker?'✦ ':''}${t('Review encounter','Revisa el encuentro')}</b><div class="wrap">${draft.ids.map((id,i)=>field(t('Species','Especie')+' '+(i+1),'reviewHunt'+i,D[id].n,'text','list="species"')).join('')}</div><div class="wrap">${btn(t('Add encounter','Registrar'),'hunt:review','plus','btn primary')}${btn(t('Discard','Descartar'),'hunt:cancel')}</div>`,'stack'):''}
   <div class="pulseSplit"><div class="stack">
    ${card(`<div class="row"><div class="pulsePortrait">${pic(p)}</div><div class="stack tight grow"><span class="eyebrow">${t('Current hunt','Búsqueda actual')}</span>${field(t('Target','Objetivo'),'huntTarget',p.n,'text','list="species" autocomplete="off"')}</div></div>
    <div class="between"><b id="huntClock">${time(z.seconds)}</b><button class="chip" id="huntPause" data-act="hunt:pause">${t('Start clock','Iniciar reloj')}</button></div>
    <div class="stack" id="huntRecords">${records()}</div>
    <div class="wrap">${[1,3,5].map(n=>btn('+'+n,'hunt:add:'+n,'','btn primary grow')).join('')}<button class="btn" id="huntUndo" data-act="hunt:undo" ${h.undo.length?'':'disabled'}>${t('Undo','Deshacer')}</button></div>
    <div class="between">${btn(t('Log shiny','Registrar variocolor'),'hunt:found','spark','chip')}${btn(t('End session','Terminar sesión'),'hunt:end','','chip')}</div>`,'stack huntHero')}
    ${card(heading('map',t('Where to hunt','Dónde buscar'))+`<p data-help>${t('Hordes first, then common encounters. Verify current spawns in the game.','Primero hordas y luego encuentros comunes. Confirma los datos en el juego.')}</p>`+best(p),'stack tight')}
   </div><div class="stack">
    ${card(heading('spark',t('Odds per Pokémon','Probabilidad por Pokémon'))+`<strong class="huntOdds" id="huntOdd">1 / ${fmt(odds(s))}</strong>${flag('donor',t('Donator status','Estado de donador'))}<div class="row">${field(t('Charm minutes','Minutos de amuleto'),'huntMinutes',60,'number','max="1440"')}${btn(s.charm>Date.now()?t('Stop charm','Detener'):t('Start charm','Activar'),'hunt:charm','clock','chip')}</div>
    <p>${t('Each encounter is independent. The cumulative estimate uses the bonus active at each count. It cannot predict the next shiny.','Cada encuentro es independiente. El cálculo acumulado usa los bonos de cada registro. No predice el próximo variocolor.')}</p>
    <small>${ext('https://support.pokemmo.com/knowledgebase/article/shiny-rate',t('Approximate wild rates','Probabilidades aproximadas'))} · ${t('Full charm only. Events excluded.','Solo amuleto completo. Sin eventos.')}</small>`,'stack')}
    ${card(heading('bag',t('Hunting supplies','Suministros'))+flag('scent',t('Spend 5 Sweet Scent PP per horde','Usar 5 PP de Dulce Aroma por horda'))+`<div class="pulseFields">${field('PP','huntPP',s.pp)}${field(t('Max PP','PP máx.'),'huntMax',s.max)}${field(t('Cost per berry','Precio por baya'),'huntPrice',s.price)}</div><div class="wrap">${btn(t('Leppa +10 PP','Zanama +10 PP'),'hunt:berry','plus','chip')}${btn(t('Refill','Rellenar'),'hunt:refill','','chip')}</div><b>${fmt(h.berries)} Leppa · ¥${fmt(h.cost)}</b>`,'stack')}
    ${card(flag('alert',t('Warn on possible shiny text','Avisar de texto variocolor'))+`<p data-help>${t('Choose Wild in PulseVision and crop only enemy labels. Two matching scans count once. Two blank scans rearm counting. Check missed or duplicate reads and use Undo. Alerts rely on text, not color.','Selecciona el modo salvaje de PulseVision y recorta solo las etiquetas rivales. Dos lecturas iguales cuentan una vez. Dos vacías reactivan el conteo. Revisa errores y usa Deshacer. Los avisos dependen del texto.')}</p>`,'stack')}
   </div></div>
   ${card(heading('star',t('Shiny collection','Colección variocolor'))+`<div class="wrap">${s.collection.map((r,i)=>btn(pic(D[r.id],'itm')+esc(D[r.id].n)+' · '+new Date(r.at).toLocaleDateString()+' ×','hunt:remove:'+i,'','chip',t('Remove entry','Quitar registro'))).join('')||`<p>${t('Log a confirmed shiny to display it here.','Registra un variocolor para verlo aquí.')}</p>`}</div>`,'stack')}
   ${card(heading('clock',t('Session history','Historial de sesiones'))+s.history.map(e=>`<details><summary>${esc(D[e.target].n)} · ${new Date(e.end).toLocaleDateString()} · ${fmt(e.total)} · ${time(e.seconds)}</summary><p>${Object.entries(e.counts).map(([i,n])=>esc(D[i].n)+' × '+n).join(' · ')} · ${fmt(e.berries)} Leppa · ¥${fmt(e.cost)} · ${(-Math.expm1(e.logP)*100).toFixed(3)}%</p></details>`).join('')+(!s.history.length?`<p>${t('End a hunt to save a session here.','Termina una búsqueda para guardarla aquí.')}</p>`:''),'stack')}
  </div>`
 }
 function action(code){
  const s=get(),h=s.hunt,[op,value]=code.split(':'),n=Number(value)
  if(op==='add'&&[1,3,5].includes(n))return add(Array(n).fill(h.target),true)
  if(op==='target'&&D[n])h.target=n
  if(op==='pause'){if(running!==null){if(PulseVision.running)PulseVision.stop();pause()}else running=clock()}
  if(op==='review'&&draft){
   const ids=draft.ids.map((_,i)=>byName($('reviewHunt'+i).value.trim())?.id)
   if(!ids.every(id=>D[id]))return toast(t('Check species names','Revisa los nombres'))
   draft=null;return add(ids,true)
  }
  if(op==='cancel')draft=null
  if(op==='undo')undo()
  if(op==='end'&&confirm(t('Save this hunt and clear its counters?','¿Guardar la búsqueda y reiniciar contadores?'))){if(PulseVision.running)PulseVision.stop();finish()}
  if(op==='found'&&confirm(t('Add ','Añadir ')+D[h.target].n+t(' to your shiny collection?',' a tu colección variocolor?')))s.collection.unshift({at:Date.now(),id:h.target})
  if(op==='remove'&&s.collection[n]&&confirm(t('Remove this entry?','¿Quitar este registro?')))s.collection.splice(n,1)
  if(op==='ack')shown=false
  if(op==='charm')s.charm=s.charm>Date.now()?0:Date.now()+Math.min(1440,Math.max(1,Math.floor(num('huntMinutes'))))*60000
  if(op==='berry'&&s.pp<s.max){s.pp=Math.min(s.max,s.pp+10);h.berries++;h.cost+=s.price}
  if(op==='refill')s.pp=s.max
  save();redraw()
 }
 document.addEventListener('change',e=>{
  const {id,value,checked}=e.target
  if(!id?.startsWith('hunt'))return
  const s=get(),n=Math.max(0,Math.floor(Number(value)||0))
  if(id==='huntTarget'){
   const p=byName(value.trim())
   if(p)s.hunt.target=p.id
   else toast(t('Choose a listed species.','Elige una especie de la lista.'))
  }else if(id==='huntPP')s.pp=Math.min(s.max,n)
  else if(id==='huntMax'){s.max=Math.min(99,Math.max(5,n));s.pp=Math.min(s.max,s.pp)}
  else if(id==='huntPrice')s.price=Math.min(999999999,n)
  else if(['hunt-donor','hunt-scent','hunt-alert'].includes(id))s[id.slice(5)]=checked
  else return
  save();redraw()
 })
 function validate(s){
  const natural=n=>Number.isSafeInteger(n)&&n>=0
  const valid=id=>natural(id)&&!!D[id]
  const record=h=>h&&valid(h.target)&&natural(h.total)&&natural(h.berries)&&natural(h.hordes)&&natural(h.seconds)&&natural(h.cost)&&Number.isFinite(h.logP)&&h.logP<=0&&h.counts&&Object.entries(h.counts).every(([k,v])=>valid(+k)&&String(+k)===k&&natural(v))&&sum(Object.values(h.counts))===h.total
  if(!s||!record(s.hunt)||!Array.isArray(s.history)||!s.history.every(record)||!Array.isArray(s.collection)||!s.collection.every(r=>r&&valid(r.id)&&natural(r.at))||![s.pp,s.max,s.price,s.charm].every(natural)||s.pp>s.max||!Array.isArray(s.hunt.undo))throw Error('Invalid hunt data')
  const remaining={...s.hunt.counts}
  let hordes=s.hunt.hordes
  for(const entry of s.hunt.undo){
   if(!entry||!Array.isArray(entry.ids)||entry.ids.length<1||entry.ids.length>5||
      !natural(entry.spent)||entry.spent>(entry.ids.length>1?5:0)||
      !Number.isFinite(entry.delta)||entry.delta>=0)throw Error('Invalid hunt data')
   if(entry.ids.length>1&&--hordes<0)throw Error('Invalid hunt data')
   for(const id of entry.ids){
    if(!valid(id)||!remaining[id])throw Error('Invalid hunt data')
    remaining[id]--
   }
  }
  return s
 }
 function reset(){running=null;draft=null;shown=false;resetReader()}
 return {view,action,ingest,summary,resetReader,interruptReader,parse,add,undo,finish,checkpoint,tick,odds,validate,reset}
})()

