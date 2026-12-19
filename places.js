// Region is part of every key. A route number alone isn't a location ID.
const Places=(()=>{
 const all='All regions', state={q:'',region:all,chosen:'',pane:'',filter:''}
 const entries=[], byId=new Map(), names=new Map(), resolved=new Map()
 const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'})
 const t=(a,b)=>helpText(a,b)
 const clean=s=>String(s||'').replace(/Ã©/gi,'é').replace(/â€™/g,'’').trim()
 const slug=s=>key(clean(s)).replace(/^ruta(?=\d)/,'route')
 const rawKey=(r,s)=>r+'-'+slug(s)
 const fullKey=(r,s)=>r+'|'+s
 const generic=/^(?:all marts\b|caves$|honey tree$|phenomenon encounters$)/i
 const several=new Map([
  ['Castelia, Driftveil or Pokémon League Mart',['Castelia City','Driftveil City','Pokémon League']],
  ['Mistralton City or Abundant Shrine',['Mistralton City','Abundant Shrine']],
  ['Nacrene City/Opelucid City · Poké Mart',['Nacrene City','Opelucid City']]
 ])
 function lookup(r,s){
  if(!regions.includes(r)||!s||generic.test(s))return null
  const raw=clean(s), base=raw.replace(/\s+\([^()]+\)$/,'').replace(/^Near /i,'')
  const simple=base.replace(/ (?:[0-9]+(?:st|nd|rd|th)) Floor$/i,'').split(/ · | - (?:[B0-9]+F|Ground Floor)\b/i)[0]
  for(const text of [raw,base,simple,simple.replace(new RegExp('^'+r+' ','i'),''),simple.replace(/(?: City)? (?:Department|Dept\.?) Store(?: .*|$)/i,' City')]){
   const p=names.get(rawKey(r,text))
   if(p)return p
  }
  return null
 }
 function targets(r,s){
  const k=fullKey(r,s)
  if(resolved.has(k))return resolved.get(k)
  const choices=r==='Unova'?several.get(s):null
  const found=(choices||[s]).map(n=>lookup(r,n)).filter(Boolean)
  return found
 }
 function find(r,s){const a=targets(r,s);return a.length===1?a[0]:null}
 function init(){
  entries.length=0;byId.clear();names.clear();resolved.clear()
  const geo={...PLACES_KANTO_JOHTO,...PLACES_HOENN_SINNOH,...PLACES_UNOVA}
  for(const r of regions)for(const [name,near,aliases=[]] of geo[r]){
   const id=rawKey(r,name), p={id,region:r,name,near,terms:new Set(),encounters:[],items:[]}
   entries.push(p);byId.set(id,p)
   for(const n of [name,...aliases]){
    const k=rawKey(r,n)
    if(n===name||!names.has(k))names.set(k,p)
    p.terms.add(slug(n))
   }
  }
  function attach(r,s,field,record){
   const k=fullKey(r,s)
   if(!resolved.has(k))resolved.set(k,targets(r,s))
   for(const p of resolved.get(k)){
    p[field].push(record)
    if(field==='items'&&resolved.get(k).length===1)p.terms.add(slug(s))
   }
  }
  for(const p of P)for(const row of p.l)attach(row[0],row[1],'encounters',{p,row})
  for(const x of I)for(const row of x.src)attach(row[1],row[2],'items',{x,row})
  for(const p of entries){
   p.items.sort((a,b)=>collator.compare(a.x.n,b.x.n))
   p.encounters.sort((a,b)=>collator.compare(a.p.n,b.p.n)||a.row[3]-b.row[3])
   p.species=new Set(p.encounters.map(e=>e.p.id)).size
   p.goods=new Set(p.items.map(e=>e.x.n)).size
  }
  entries.sort((a,b)=>Number(/^Route \d/.test(b.name))-Number(/^Route \d/.test(a.name))||collator.compare(a.name,b.name)||regions.indexOf(a.region)-regions.indexOf(b.region))
 }
 function list(query='',region=all){
  let q=norm(clean(query)).replace(/\bruta\b/g,'route').replace(/\b(?:rt|r)\s*(?=\d)/g,'route ')
  const scope=regions.find(r=>q.split(' ').includes(r.toLowerCase()))
  if(scope)q=q.split(' ').filter(w=>w!==scope.toLowerCase()).join(' ')
  let k=key(q)
  if(/^\d+$/.test(k))k='route'+k
  if(/^route\d+$/.test(k))k=k.replace(/^route0+(?=\d)/,'route')
  const results=[], exact=[], prefix=[]
  for(const p of entries){
   if((scope&&p.region!==scope)||(region!==all&&region!==p.region))continue
   if(!k){results.push(p);continue}
   if(p.terms.has(k)&&(!/^route\d+$/.test(k)||slug(p.name)===k)){exact.push(p);continue}
   if(/^route\d+$/.test(k))continue
   let rank=0
   for(const n of p.terms){
    if(n.startsWith(k)){rank=2;break}
    if(n.includes(k))rank=1
   }
   if(rank===2)prefix.push(p)
   else if(rank)results.push(p)
  }
  return [...exact,...prefix,...results]
 }
 function nearby(p){
  return p.near.split(/\s*·\s*/).map(n=>{
   const other=find(p.region,n)
   return other&&other!==p?btn(esc(n),'place:'+other.id,'','chip'): `<span class="tag">${esc(n)}</span>`
  }).join('')
 }
 function source(r,s){
  const places=targets(r,s),name=esc(clean(s))
  if(!places.length)return '<b>'+name+'</b>'
  const label=t('Nearby','Cerca de')
  if(places.length===1){
   const p=places[0]
   return btn('<b>'+name+'</b>'+ic('right',14),'place:'+p.id,'','placeJump')+
    `<small class="placeNear">${label} · ${esc(p.near)}</small>`
  }
  return '<b>'+name+'</b>'+places.map(p=>btn(esc(p.name)+ic('right',14),'place:'+p.id,'','placeJump')+
   `<small class="placeNear">${label} · ${esc(p.near)}</small>`).join('')
 }
 function suggestions(q){
  if(!key(q)||/^\d+$/.test(q.trim()))return []
  return list(q).slice(0,5).map(p=>[p.name,'place:'+p.id,p.region,null])
 }
 function directory(matches){
  const chosen=matches.find(p=>p.id===state.chosen)||matches[0]
  state.chosen=chosen?.id||''
  const label=t('locations','ubicaciones')
  return `<section class="card catalog placeCatalog"><div class="between bookCount"><b aria-live="polite">${matches.length} ${matches.length===1?t('location','ubicación'):label}</b>${btn(t('Clear','Limpiar'),'placeReset','','small accent')}</div><div id="placeList" class="catalogList">${matches.map(p=>
   `<button class="catalogRow placeRow ${p===chosen?'current':''}" aria-pressed="${p===chosen}" data-act="place:${p.id}"><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.region)}</small></span>${ic('right',15)}</button>`).join('')||'<p class="empty">'+t('No locations found.','No se encontraron ubicaciones.')+'</p>'}</div></section><div id="placeDetail">${detail(chosen)}</div>`
 }
 function rows(p){
  const q=key(state.filter),items=state.pane==='items'
  const records=items?p.items:p.encounters, grouped=new Map()
  for(const e of records){
   const member=items?e.x:e.p, row=e.row
   if(q&&!key([member.n,...row,items&&row[4]?D[row[4]]?.n:''].join(' ')).includes(q))continue
   if(!grouped.has(member))grouped.set(member,new Set())
   if(items){
    const [m,,s,tip,pid]=row
    const parts=[translate(m),pid?D[pid]?.n:'',slug(s)!==slug(p.name)?clean(s):'',tip]
    grouped.get(member).add(parts.filter(Boolean).join(' · '))
   }else{
    const [,raw,method,low,high,rarity]=row
    const time=raw.match(/\(([^()]+)\)$/)?.[1]
    grouped.get(member).add([translate(method),t('Lv. ','Nv. ')+low+(high!==low?'–'+high:''),translate(rarity),time].filter(Boolean).join(' · '))
   }
  }
  if(!grouped.size)return '<p class="empty">'+(q?t('No matching records here.','No hay resultados aquí.'):items?t('No local item sources recorded.','No hay objetos registrados aquí.'):t('No wild encounters recorded.','No hay encuentros registrados aquí.'))+'</p>'
  return Array.from(grouped,([m,lines])=>{
   const jump=items?'placeItem:'+key(m.n):'placeMon:'+m.id
   return `<article class="placeRecord">${btn((items?itemPic(m):pic(m,'itm'))+'<b>'+esc(m.n)+'</b>'+ic('right',14),jump,'','placeJump')}${[...lines].map(s=>'<p>'+esc(s)+'</p>').join('')}</article>`
  }).join('')
 }
 function detail(p){
  if(!p)return card('<p>'+t('Try a different name or clear the region filter.','Prueba otro nombre o borra el filtro de región.')+'</p>')
  if(!state.pane)state.pane=p.species?'encounters':'items'
  const isItem=state.pane==='items'
  return card(`<div class="placeBanner"><div class="eyebrow">${ic('map',15)} ${esc(p.region)}</div><h2>${esc(p.name)}</h2>
   <div class="placeLinks">${btn(t('Plan route','Planificar ruta'),'mapFocus:'+p.id,'route','chip')}<small>${t('Nearby','Cerca de')}</small>${nearby(p)}</div></div>
   <div class="placeBody"><div class="placeTabs">${btn('Pokémon <span>'+p.species+'</span>','placePane:encounters','dex',isItem?'':'chosen')}${btn(t('Items','Objetos')+' <span>'+p.goods+'</span>','placePane:items','bag',isItem?'chosen':'')}</div>
    <input type="search" id="placeFilter" autocomplete="off" aria-label="${t('Filter these records','Filtrar estos registros')}" placeholder="${isItem?t('Filter by item, carrier or method','Filtra por objeto, especie o método'):t('Filter by Pokémon or encounter method','Filtra por Pokémon o método de encuentro')}" value="${esc(state.filter)}">
    <div id="placeRows">${rows(p)}</div>
    <small>${t('Nearby places are landmarks. Access may depend on story progress.','Los lugares cercanos son referencias. El acceso puede depender de tu progreso.')}</small></div>`,'placeSheet')
 }
 function view(){
  return `<div class="stack placeView"><div class="between">${title(t('Locations','Ubicaciones'))}${btn('Wiki','go:Wiki','book','chip')}</div>
   <div class="placeTools"><label class="field">${t('Find a location','Buscar una ubicación')}<input type="search" id="placeQ" autocomplete="off" placeholder="${t('Route 12, Petalburg Woods, Celadon…','Ruta 12, Petalburg Woods, Celadon…')}" value="${esc(state.q)}"></label>${select(t('Region','Región'),'placeRegion',[all,...regions],state.region)}</div>
   <div class="bookGrid placeGrid" id="placeResults">${directory(list(state.q,state.region))}</div></div>`
 }
 function selectRow(id){
  const p=byId.get(id)
  if(!p)return
  const fromHere=page==='Locations'
  if(!fromHere||!list(state.q,state.region).includes(p)){
   state.q='';state.region=p.region
  }
  state.chosen=id;state.pane='';state.filter=''
  if(!fromHere)go('Locations')
  else{
   const y=$('placeList')?.scrollTop||0
   render()
   if($('placeList'))$('placeList').scrollTop=y
  }
  reveal(true)
 }
 function reveal(clicked=false){
  const list=$('placeList'),row=list?.querySelector?.('.current')
  if(row){
   const diff=row.getBoundingClientRect().top-list.getBoundingClientRect().top
   if(diff<0||diff+row.offsetHeight>list.clientHeight)list.scrollTop+=diff-list.clientHeight/2+row.offsetHeight/2
  }
  if(clicked){
   if(typeof matchMedia!=='undefined'&&matchMedia('(max-width:760px)').matches)$('placeDetail')?.scrollIntoView?.({block:'start'})
   else window.scrollTo(0,0)
  }
 }
 function search(q,region=all){
  Object.assign(state,{q,region,chosen:'',pane:'',filter:''})
  if(page!=='Locations')go('Locations')
  else if($('placeResults')){
   $('placeQ').value=state.q;$('placeRegion').value=state.region
   $('placeResults').innerHTML=directory(list(q,region));rememberPage()
  }
 }
 function filter(v){state.filter=v;const p=byId.get(state.chosen);if(p&&$('placeRows'))$('placeRows').innerHTML=rows(p)}
 function pane(v){
  if(!['encounters','items'].includes(v))return
  state.pane=v;state.filter=''
  if($('placeDetail'))$('placeDetail').innerHTML=detail(byId.get(state.chosen))
  rememberPage()
 }
 function restore(id,pane){
  const p=byId.get(id)
  Object.assign(state,{chosen:p?.id||'',region:p?.region||all,q:'',filter:'',pane:p&&['encounters','items'].includes(pane)?pane:''})
 }
 function item(k){
  const p=byId.get(state.chosen)
  if(!p||!p.items.some(e=>key(e.x.n)===k))return
  fullEntry(k,p.id)
 }
 function mon(n){
  const p=byId.get(state.chosen)
  if(!p||!p.encounters.some(e=>e.p.id===n))return
  zone=p.region;openP(n,'Locations')
 }
 return {init,state,find,list,targets,source,view,suggestions,selectRow,search,filter,pane,restore,reveal,item,mon,get:id=>byId.get(id)}
})()
