const BRead=(()=>{
 const event=(kind,side=null,details={})=>({kind,side,...details})
 const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const terminal=s=>s.trim().replace(/^[¡¿!]+|[.!?]+$/g,'').trim()
 const player=/^(?:your(?: pokemon)?|your own|ally|friendly|tu(?: pokemon)?|aliad[oa])\s+/i
 const enemy=/^(?:(?:the )?(?:opposing|opponent(?:'s)?|foe(?:'s)?|enemy|wild)(?: pokemon)?|(?:(?:el|la) )?(?:pokemon )?(?:rival|enemig[oa]|oponente|salvaje))(?:\s+|:\s*)/i
 const enemyTail=/\s+(?:rival|enemig[oa]|salvaje|del (?:rival|oponente|enemigo))$/i
 const linesLimit=160

 function clean(line){
  if(typeof line!=='string'||line.length>480||/[\r\n]/.test(line))return ''
  const s=line.normalize('NFKC').replace(/[\u200B-\u200F\uFEFF]/g,'')
   .replace(/[‘’]/g,"'").replace(/[‐‑‒–—]/g,'-').replace(/\s+/g,' ').trim()
   .replace(/^(?:\[\d{1,2}:\d{2}(?::\d{2})?(?: [AP]M)?\]|\d{1,2}:\d{2}(?::\d{2})?(?: [AP]M)?)[ ]*/i,'')
   .replace(/^\[(?:battle|combate|batalla)\]\s*(?:[-:]\s*)?/i,'')
  if(/^\[/.test(s)&&!/^\[[^:[\]]+'s [^:[\]]+\](?: activated)?$/i.test(s))return ''
  if(/^(?:<|>|@|\/|\|)/.test(s)||/[<>]/.test(s))return ''
  return terminal(s)
 }

 function actor(text,defaultSide=null){
  let name=terminal(text)
  const e=fold(name)
  let side=defaultSide
  if(player.test(e)){
   if(side===1)return null
   side=0
   name=name.slice(e.match(player)[0].length)
  }else if(enemy.test(e)){
   if(side===0)return null
   side=1
   name=name.slice(e.match(enemy)[0].length)
  }
  const levelPattern=/(?:^|\s+|\(\s*)(?:lv(?:l)?|niv(?:el)?|nv|l)\.?\s*(\d{1,3})\s*\)?(?=\s|$)/i
  const levelMatch=name.match(levelPattern)
  const n=levelMatch?Number(levelMatch[1]):0
  if(n>100)return null
  name=name.replace(levelPattern,' ').trim().replace(/[,;]\s*$/,'').trim()
  if(enemyTail.test(fold(name))){
   if(side===0)return null
   side=1
   name=name.slice(0,fold(name).match(enemyTail).index)
  }
  if(!/^[\p{L}\p{N}][\p{L}\p{N} .’'()♀♂:²·,!-]{0,62}$/u.test(name))return null
  const form=name.match(/^(.+?)\s*(?:[,!]\s*)?\(([^()]+)\)$/)
  const names=form?[form[2],name]:[name]
  const pokemon=names.map(s=>/^(?:nidoran|\d+)$/i.test(s)?null:byName(s)).find(p=>p?.id&&D[p.id])
  if(!pokemon&&(!form&&name.includes(':')||side===null))return null
  return {side,...(pokemon?{id:pokemon.id}:{}),...(n?{level:n}:{})}
 }

 function subject(kind,text,details={},defaultSide=null){
  const a=actor(text,defaultSide)
  if(!a)return []
  const {side,id,level}=a
  return [event(kind,side,{...(id?{id}:{}),...(kind==='switch'&&level?{level}:{}),...details})]
 }

 function switchOrStart(s,t){
  let m=t.match(/^(?:(?:start of )?turn|turno|inicio del turno|comienzo del turno)\s*[:#]?\s*(\d{1,4})$/)
  if(m&&Number(m[1])>0)return [event('turn',null,{value:Number(m[1])})]
  if(/^(?:the )?battle (?:has )?(?:started|began)$|^(?:(?:el )?(?:combate|batalla) (?:ha comenzado|comenzo|empieza|ha empezado)|(?:comienza|empieza) (?:el combate|la batalla))$/.test(t))return [event('start')]
  if(/^(?:battle (?:between .{1,65} and .{1,65} )?(?:has )?started|(?:the )?opposing trainer (?:would like to battle|challenges you)|(?:a )?(?:battle with .{1,50} (?:has )?started)|.{1,50} would like to battle)$/.test(t)&&!/:/.test(t))return [event('start')]
  if(/^(?:(?:the )?battle (?:has )?(?:ended|finished)|(?:el combate|la batalla) (?:ha terminado|termino|finalizo|ha finalizado))$/.test(t))return [event('end')]
  if(/^(?:you (?:have )?(?:won|win)(?: the battle)?|has ganado(?: el combate| la batalla)?|ganaste(?: el combate| la batalla)?)$/.test(t))return [event('end',0,{value:'win'})]
  if(/^(?:you (?:have )?(?:lost|lose)(?: the battle)?|has perdido(?: el combate| la batalla)?|perdiste(?: el combate| la batalla)?)$/.test(t))return [event('end',0,{value:'loss'})]
  if(/^(?:(?:the )?battle ended in a draw|(?:el combate|la batalla) (?:termino|ha terminado) en empate)$/.test(t))return [event('end',null,{value:'draw'})]
  m=s.match(/^(?:an? )?(?:wild|salvaje)\s+(.+?)\s+(?:appeared|has appeared|emerged|aparecio|ha aparecido)$/i)||
   s.match(/^(?:¡?un[a]? )?(.+?)\s+salvaje\s+(?:apareció|ha aparecido)$/i)||
   s.match(/^apareci[oó]\s+(?:un[a]? )?(.+?)\s+salvaje$/i)
  if(m){
   const entrant=subject('switch',m[1],{},1)
   if(entrant.some(e=>e.id))return [event('start'),...entrant]
   return []
  }
  m=s.match(/^(?:go[!,]?(?: for it[,!]?)?|go for it[,!]?|come on out[,!]?|adelante[!,]?|vamos[!,]?|sal[!,]?|te elijo[,!]?)\s+(.+)$/i)
  if(m)return subject('switch',m[1],{},0).filter(e=>e.id)
  m=s.match(/^(.{1,70}?) (sent out|sends out|envi[oó](?: a)?|ha enviado(?: a)?|sac[oó](?: a)?|ha sacado(?: a)?|withdrew|retir[oó](?: a)?|ha retirado(?: a)?) (.+)$/i)
  if(m&&!/[:<>\[\]]/.test(m[1])){
   const owner=fold(m[1]).trim()
   const own=/^(?:you|tu)$/.test(owner)
   const foe=/^(?:(?:the )?(?:opponent|opposing trainer|foe|enemy trainer)|(?:el |la )?(?:rival|oponente|entrenador rival))$/.test(owner)
   const out=/^(?:withdrew|retiro|ha retirado)/.test(fold(m[2]))
   return subject('switch',m[3],out?{name:'out'}:{},own?0:foe?1:null).filter(e=>e.id)
  }
  m=s.match(/^(?:has (?:enviado|sacado) a|you switched (?:in|to)) (.+)$/i)
  if(m)return subject('switch',m[1],{},0).filter(e=>e.id)
  m=s.match(/^(.+?) (?:was withdrawn|switched out|regres[oó] a su Pok[eé] Ball|ha regresado a su Pok[eé] Ball)$/i)
  if(m)return subject('switch',m[1],{name:'out'}).filter(e=>e.id)
  m=s.match(/^(.+?) (?:was sent out|was switched in|entered the battle|has entered the battle|entr[oó] (?:en|al) combate|ha entrado (?:en|al) combate)$/i)
  return m?subject('switch',m[1]).filter(e=>e.id):[]
 }

 function moveId(name){
  const label=key(terminal(name).replace(/^["']|["']$/g,''))
  const id=byMove?.[label]?.id??moveEnglishAliases.get(label)??moveSpanish.get(label)
  return V[id]?id:undefined
 }

 const itemAliases=new Map(Object.entries({
  'baya zanama':'Leppa Berry','baya aranja':'Oran Berry','baya zidra':'Sitrus Berry',
  'baya ziuela':'Lum Berry','baya atania':'Chesto Berry','baya meloc':'Pecha Berry',
  'baya safre':'Rawst Berry','baya aslac':'Salac Berry','baya caquic':'Persim Berry',
  'baya perasi':'Aspear Berry','baya zreza':'Cheri Berry','restos':'Leftovers',
  'lodo negro':'Black Sludge','vidasfera':'Life Orb','banda focus':'Focus Sash',
  'cinta focus':'Focus Band','pañuelo elegido':'Choice Scarf','cinta elegida':'Choice Band',
  'gafas elegidas':'Choice Specs','hierba blanca':'White Herb','hierba mental':'Mental Herb',
  'hierba única':'Power Herb','orbe llama':'Flame Orb','orbe tóxica':'Toxic Orb',
  'poción':'Potion','superpoción':'Super Potion','hiperpoción':'Hyper Potion',
  'poción máxima':'Max Potion','restaurar todo':'Full Restore','éter':'Ether',
  'éter máximo':'Max Ether','elixir':'Elixir','elixir máximo':'Max Elixir',
  'casco dentado':'Rocky Helmet','mineral evolutivo':'Eviolite','globo helio':'Air Balloon',
  'roca lluvia':'Damp Rock','roca calor':'Heat Rock','roca suave':'Smooth Rock','roca helada':'Icy Rock'
 }).map(([name,n])=>[key(name),n]))
 function itemName(text){
  const k=key(terminal(text).replace(/^(?:its |the |an? |su |el |la |un |una )/i,''))
  if(!k)return ''
  const byEnglish=typeof byItem==='object'?byItem?.[k]:null
  return byEnglish?.n||itemAliases.get(k)||[...itemAliases.values()].find(n=>key(n)===k)||''
 }

 let abilityData,abilitiesRead
 function abilityName(text){
  if(abilityData!==D){
   abilityData=D
   abilitiesRead=new Map(Object.values(D||{}).flatMap(p=>p.a||[]).filter(n=>n&&n!=='--').map(n=>[key(n),n]))
  }
  const k=key(terminal(text))
  const alias=abilitySpanish.get(k)
  return abilitiesRead.get(k)||abilitiesRead.get(key(alias))||''
 }

 function pp(s){
  let m=s.match(/^(.+?) (lost|perdi[oó]|ha perdido|regained|restored|recuper[oó]|ha recuperado) (\d{1,2}) PPs? (?:from|for|of|in|de|en) (.+?)(?: (?:using|with|con|gracias a) (.+))?$/i)
  if(m){
   const move=moveId(m[4])
   const direction=/^(?:lost|perdio|ha perdido)$/.test(fold(m[2]))?-1:1
   const name=m[5]&&itemName(m[5])
   return move&&Number(m[3])?subject('pp',m[1],{move,value:direction*Number(m[3]),...(name?{name}:{})}):[]
  }
  m=s.match(/^(?:(?:it )?reduced (?:the )?PPs? (?:of|for) |reduced )?(.+)'s (.+?)(?: PPs?)? (?:was reduced )?by (\d{1,2})(?: PPs?)?$/i)||
   s.match(/^(?:los )?PPs? de (.+?) de (.+?) (?:bajaron|disminuyeron|se redujeron) (?:en )?(\d{1,2})$/i)
  if(m){
   if(/^(?:los )?pps? de /.test(fold(s)))m=[m[0],m[2],m[1],m[3]]
   const move=moveId(m[2])
   return move&&Number(m[3])?subject('pp',m[1],{move,value:-Number(m[3])}):[]
  }
  m=s.match(/^(.+?) (?:lost all (?:of )?(?:its )?PPs? (?:for|from|of)|perdi[oó] todos los PPs? de) (.+)$/i)
  if(m){
   const move=moveId(m[2])
   return move?subject('pp',m[1],{move,value:'empty'}):[]
  }
  m=s.match(/^(.+?) (?:restored|regained|recuper[oó]|ha recuperado) (?:some |the |algunos |los )?PPs? (?:for|of|in|to|de|en) (.+?) (?:using|with|con|gracias a) (.+)$/i)
  if(m){
   const value=itemName(m[3])
   const move=moveId(m[2])
   return move?subject('pp',m[1],{move,value:'restored',...(value?{name:value}:{})}):[]
  }
  m=s.match(/^(.+?) (?:restored|regained|recuper[oó]|ha recuperado) (?:some |the |algunos |los )?PPs? (?:using|with|con|gracias a) (.+)$/i)
  if(m){
   const name=itemName(m[2])
   return name==='Leppa Berry'?subject('pp',m[1],{value:'restored',name}):[]
  }
  m=s.match(/^(.+?) (?:restored|regained|recuper[oó]|ha recuperado) (?:some |the |algunos |los )?PPs? (?:for|of|in|to|de|en) (.+)$/i)
  if(m){
   const move=moveId(m[2])
   return move?subject('pp',m[1],{move,value:'restored'}):[]
  }
  return []
 }

 const residualSources=new Set([
  'burn|poison|poisoning|confusion|recoil|recoil damage|sandstorm|hail|leech seed',
  'spikes|stealth rock|pointed stones|life orb|rocky helmet|rough skin|iron barbs|aftermath|bad dreams',
  'nightmare|curse|bind|wrap|fire spin|whirlpool|sand tomb|infestation',
  'quemadura|veneno|envenenamiento|confusion|retroceso|tormenta de arena|granizo|drenadoras',
  'puas|trampa rocas|piedras puntiagudas|vidasfera|casco dentado|piel tosca|punta acero|detonacion|mal sueno',
  'pesadilla|maldicion|atadura|restriccion|giro fuego|torbellino|bucle arena'
 ].join('|').split('|'))
 const isResidual=text=>residualSources.has(fold(text).replace(/^.+'s /,'').replace(/^(?:its|the|su|sus|el|la|las) /,''))

 function hp(s){
  const m=s.match(/^(.+?) (lost|took|restored|recovered|regained|gained|perdi[oó]|ha perdido|recuper[oó]|ha recuperado) (.+)$/i)
  if(m){
   const [,target,verb,amount]=m
   const losing=/^(?:lost|took|perdio|ha perdido)$/.test(fold(verb))
   const cause=losing&&amount.match(/^(.+?) (?:from|due to|because of|por|a causa de|debido a) (.+)$/i)
   const indirect=cause&&isResidual(cause[2])
   const reading=indirect?terminal(cause[1]):amount
   const exact=reading.match(/^(\d{1,4})\s*(?:HP|PS)(?: damage| de da[nñ]o)?(?:[.!]?\s*\((.+)\))?$/i)
   const ratio=(exact?exact[2]||'':reading).match(/^(\d{1,3}(?:[.,]\d{1,2})?)\s*%(?: (?:of (?:its (?:max(?:imum)? )?)?(?:health|HP)|de (?:sus? )?(?:PS|salud|vida)|damage|de da[nñ]o))?$/i)
   const loss=losing&&exact?Number(exact[1]):0
   let result=[]
   if(ratio){
    const n=Number(ratio[1].replace(',','.'))
    if(n<=100)result=subject('hp',target,{name:'delta',value:losing?-n:n,...(loss?{loss}:{})})
   }else if(loss&&!exact[2]){
    result=subject('loss',target,{loss})
   }
   if(indirect&&result.length)return [event('barrier'),...result]
   return result
  }
  const a=s.match(/^(.+?)(?:\s*[:\-]\s*(?:HP|PS)\s*[:=]?\s*|\s+(?:HP|PS)\s*[:=]?\s*|\s+(?:(?:is|was|remains) at|(?:est[aá]|queda) al)\s*)(\d{1,3}(?:[.,]\d{1,2})?)\s*%(?:\s*(?:HP|PS|(?:of its|de sus) (?:health|HP|PS)))?$/i)||
   s.match(/^(.+?)\s+(?:\(\s*)?(\d{1,3}(?:[.,]\d{1,2})?)\s*%\s*(?:HP|PS)\s*\)?$/i)
  if(!a)return []
  const n=Number(a[2].replace(',','.'))
  return n<=100?subject('hp',a[1],{value:n}):[]
 }

 const statuses=[
  ['toxic',/ (?:was (?:badly|severely) poisoned|became badly poisoned|fue gravemente envenenad[oa]|se enveneno gravemente)$/],
  ['poison',/ (?:was poisoned|became poisoned|is poisoned|fue envenenad[oa]|se enveneno|esta envenenad[oa])$/],
  ['burn',/ (?:was burned|was burnt|got burned|is burned|fue quemad[oa]|se quemo|esta quemad[oa])$/],
  ['paralysis',/ (?:was paraly[sz]ed|became paraly[sz]ed|is paraly[sz]ed(?:[!.] it (?:may be|might be) unable to move)?|fue paralizad[oa]|quedo paralizad[oa]|esta paralizad[oa])$/],
  ['sleep',/ (?:fell asleep|was put to sleep|se durmio|se ha dormido|se quedo dormid[oa]|cayo dormid[oa])$/],
  ['freeze',/ (?:was frozen(?: solid)?|became frozen|froze solid|fue congelad[oa]|se congelo|quedo congelad[oa])$/],
  ['clear',/ (?:woke up|thawed(?: out)?|was cured of (?:its )?(?:poisoning|poison|paralysis|its burn|burn|status condition)|was healed of its status condition|se desperto|desperto|se descongelo|se curo (?:del (?:envenenamiento|veneno)|de (?:su |la )(?:quemadura|paralisis)))$/],
  ['confusion',/ (?:became confused|was confused|se confundio|quedo confundid[oa])$/],
  ['clearConfusion',/ (?:snapped out of (?:its )?confusion|se libro de (?:su |la )?confusion|ya no esta confundid[oa])$/]
 ]
 const stats=new Map([
  [0,'hp|ps'],[1,'attack|atk|ataque|atq'],[2,'defense|defence|def|defensa'],
  [3,'special attack|sp atk|sp att|ataque especial|at esp|atq esp'],
  [4,'special defense|special defence|sp def|defensa especial|def esp'],
  [5,'speed|spe|spd|velocidad|vel']
 ].flatMap(([i,names])=>names.split('|').map(n=>[key(n),i])))
 const rising=new Map([['rose',1],['increased',1],['rose sharply',2],['sharply rose',2],['rose drastically',3],
  ['subio',1],['aumento',1],['ha subido',1],['ha aumentado',1],['subio mucho',2],['aumento mucho',2],
  ['subio muchisimo',3],['aumento drasticamente',3]])
 const falling=new Map([['fell',-1],['decreased',-1],['fell sharply',-2],['fell harshly',-2],
  ['harshly fell',-2],['fell severely',-3],['fell drastically',-3],['bajo',-1],['disminuyo',-1],
  ['ha bajado',-1],['ha disminuido',-1],['bajo mucho',-2],['disminuyo mucho',-2],
  ['bajo muchisimo',-3],['disminuyo drasticamente',-3]])
 function statusOrBoost(s,t){
  let m=t.match(/ (?:fainted|has fainted|se debilito|se ha debilitado|cayo debilitad[oa])$/)
  if(m)return subject('faint',s.slice(0,m.index))
  for(const [value,rule] of statuses){
   const hit=t.match(rule)
   if(hit)return subject('status',s.slice(0,hit.index),{value})
  }
  m=t.match(/^(.+)'s (.+?) ((?:sharply |harshly )?(?:rose|fell)(?: sharply| drastically| harshly| severely)?|increased|decreased)$/)
  if(!m){
   const es=t.match(/^(?:el |la |los )?(.+?) de (.+?) ((?:ha )?(?:subio|bajo|aumento|disminuyo|subido|bajado|aumentado|disminuido)(?: mucho| muchisimo| drasticamente)?)$/)
   if(es)m=[es[0],es[2],es[1],es[3]]
  }
  if(!m)return []
  const stat=stats.get(key(m[2]))
  const value=rising.get(m[3])??falling.get(m[3])
  return stat!==undefined&&value?subject('boost',m[1],{stat,value}):[]
 }

 const weather=[
  ['rain',/^(?:it (?:started|began) to rain|rain (?:began|started)(?: to fall)?|empezo a llover|comenzo a llover|se puso a llover)$/, /^(?:(?:the )?rain (?:stopped|let up)|dejo de llover|la lluvia (?:ceso|paro))$/],
  ['sun',/^(?:the sunlight (?:turned|became) harsh|the sun (?:got bright|began to shine brightly)|el sol (?:empezo a brillar con fuerza|brilla con fuerza|se intensifico))$/, /^(?:(?:the )?sunlight (?:faded|returned to normal)|el sol (?:dejo de brillar con fuerza|se debilito))$/],
  ['sand',/^(?:a sandstorm (?:kicked up|brewed|started)|(?:se desato|empezo) una tormenta de arena)$/, /^(?:(?:the )?sandstorm (?:subsided|ended|stopped)|la tormenta de arena (?:amaino|ceso|ha cesado))$/],
  ['hail',/^(?:it (?:started|began) to hail|empezo a granizar|comenzo a granizar)$/, /^(?:(?:the )?hail (?:stopped|ended)|dejo de granizar|el granizo (?:ceso|paro))$/],
  ['snow',/^(?:it (?:started|began) to snow|empezo a nevar|comenzo a nevar)$/, /^(?:(?:the )?snow (?:stopped|ended)|dejo de nevar|la nieve (?:ceso|paro))$/]
 ]
 const fieldLabels=new Map(Object.entries({
  'trick room':'trickRoom','espacio raro':'trickRoom','gravity':'gravity','gravedad':'gravity',
  'magic room':'magicRoom','zona mágica':'magicRoom','wonder room':'wonderRoom','zona extraña':'wonderRoom',
  'tailwind':'tailwind','viento afín':'tailwind','reflect':'reflect','reflejo':'reflect',
  'light screen':'lightScreen','pantalla luz':'lightScreen','pantalla de luz':'lightScreen','safeguard':'safeguard','velo sagrado':'safeguard',
  'mist':'mist','neblina':'mist','stealth rock':'stealthRock','trampa rocas':'stealthRock',
  'spikes':'spikes','púas':'spikes','toxic spikes':'toxicSpikes','púas tóxicas':'toxicSpikes',
  'sticky web':'stickyWeb','red viscosa':'stickyWeb'
 }).map(([label,n])=>[key(label),n]))
 function fieldSide(label=''){
  if(/^(?:your team|your side|you|tu equipo|tu lado)$/.test(label))return 0
  if(/^(?:the (?:opposing|opponent's|foe's|enemy) (?:team|side)|(?:el )?equipo (?:rival|enemigo)|(?:el )?lado (?:rival|enemigo))$/.test(label))return 1
  return null
 }
 function field(t){
  for(const [name,start,end] of weather){
   if(start.test(t))return [event('field',null,{name,value:'start'})]
   if(end.test(t))return [event('field',null,{name,value:'end'})]
  }
  if(/^(?:the dimensions (?:were|have been) twisted|se (?:han )?(?:distorsionado|distorsionaron) las dimensiones|.{1,63} twisted the dimensions)$/.test(t)&&!t.includes(':'))return [event('field',null,{name:'trickRoom',value:'start'})]
  if(/^(?:the twisted dimensions returned to normal|las dimensiones volvieron a la normalidad)$/.test(t))return [event('field',null,{name:'trickRoom',value:'end'})]
  let m=t.match(/^(?:pointed stones (?:float|are floating) in the air around|hay piedras puntiagudas flotando alrededor de) (.+)$/)
  if(m)return [event('field',fieldSide(m[1]),{name:'stealthRock',value:'start'})]
  m=t.match(/^(spikes|toxic spikes|sticky web) (?:was|were) (?:scattered (?:on the ground )?(?:all )?around|laid out (?:on the ground )?(?:all )?around|spread out (?:on the ground )?(?:all )?around) (.+)$/)
  if(m)return [event('field',fieldSide(m[2]),{name:fieldLabels.get(key(m[1])),value:'start'})]
  m=t.match(/^(.+?) (?:made|makes) (.+?) stronger(?: against [^.!]+)?$/)
  if(m){
   const name=fieldLabels.get(key(m[1]))
   if(name)return [event('field',fieldSide(m[2]),{name,value:'start'})]
  }
  m=t.match(/^(.+?) (?:began|started|comenzo|empezo|se activo|was set)(?: (?:for|around|on|behind|para|en) (.+?))?$/)
  if(m){
   const name=fieldLabels.get(key(m[1]))
   if(name)return [event('field',fieldSide(m[2]),{name,value:'start'})]
  }
  m=t.match(/^(?:(.+?)'s )?(?:the effects of )?(.+?) (?:wore off|petered out|ended|disappeared|termino|desaparecio)(?: (?:for|around|on|para|en) (.+?))?$/)
  if(m){
   const name=fieldLabels.get(key(m[2]))
   const side=fieldSide(m[3])??fieldSide(m[1])
   if(name)return [event('field',side,{name,value:'end'})]
  }
  m=t.match(/^(?:the )?(tailwind|viento afin) (?:blew from behind|empezo a soplar detras de) (.+)$/)
  return m?[event('field',fieldSide(m[2]),{name:'tailwind',value:'start'})]:[]
 }

 function reveal(s){
  let m=s.match(/^\[([^\]]+)'s ([^\]]+?)\](?: activated)?$/i)||
   s.match(/^(.+)'s (.+?) (?:activated|triggered|took effect)$/i)||
   s.match(/^(.+?) (?:activated the ability|ha activado la habilidad|activ[oó] la habilidad) (.+)$/i)
  if(m){
   const ability=abilityName(m[2])
   if(ability)return subject('ability',m[1],{value:ability})
   const item=itemName(m[2])
   return item?subject('item',m[1],{value:item,name:'activated'}):[]
  }
  m=s.match(/^(?:la )?habilidad (.+?) de (.+?) (?:se activ[oó]|ha surtido efecto)$/i)
  if(m){
   const value=abilityName(m[1])
   return value?subject('ability',m[2],{value}):[]
  }
  m=s.match(/^(.+?) (?:is exerting its pressure|exerts pressure|ejerce presi[oó]n|est[aá] ejerciendo presi[oó]n)$/i)
  if(m)return subject('ability',m[1],{value:'Pressure'})
  m=s.match(/^(.+?) (ate its|consumed its|used its|activated its|se comi[oó] su|consumi[oó] su|us[oó] su|activ[oó] su|ha usado su) (.+)$/i)||
   s.match(/^(.+?) (restored(?: its)? (?:health|HP|some HP|a little HP)|recuper[oó] (?:algunos PS|PS|salud)) (?:using|with|con|gracias a) (.+)$/i)
  if(m){
   const value=itemName(m[3])
   const consumed=/(?:ate|consumed|comio|consumio)/.test(fold(m[2]))||/ Berry$/.test(value)
   return value?subject('item',m[1],{value,name:consumed?'consumed':'activated'}):[]
  }
  m=s.match(/^(.+?) (?:knocked off|ha quitado|quit[oó]) (.+?)'s (.+)$/i)
  if(m){
   const value=itemName(m[3])
   return value?subject('item',m[2],{value,name:'removed'}):[]
  }
  m=s.match(/^(.+?) (?:lost its|perdi[oó] su|ha perdido su) (.+)$/i)
  if(m){
   const value=itemName(m[2])
   return value?subject('item',m[1],{value,name:'removed'}):[]
  }
  return []
 }

 const barrierLines=[
  /^(?:but,? )?(?:(?:it|the (?:attack|move)) (?:failed|missed|had no effect)|there was no target|nothing happened)$/,
  /^(?:pero,? )?(?:fallo(?: el ataque)?|no tuvo efecto|no hay objetivo|no paso nada)$/,
  /^(?:(?:the )?sandstorm (?:rages|continues)|(?:the )?hail continues(?: to fall)?|(?:la )?tormenta de arena (?:continua|arrecia)|(?:el )?granizo continua)$/,
  /^(?:it hurt itself in its confusion|se hirio a si mism[oa] por la confusion|(?:the )?substitute took (?:the )?damage)$/,
  /^(?:hit \d{1,2} times?|golpeo \d{1,2} veces?)$/
 ]
 const barrierSubjects=[
  /(?:'s attack (?:missed|failed)| missed(?: (?:the|its) target)?| (?:avoided|dodged|blocked) (?:the|this) attack| protected itself| is immune)$/,
  / (?:fallo(?: el ataque)?|esquivo el ataque|evito el ataque|se protegio|bloqueo el ataque|es inmune)$/,
  / (?:can't move|couldn't move|must recharge|is fast asleep|is frozen solid|is paraly[sz]ed[!.] it can't move|flinched(?: and couldn't move)?)$/,
  / (?:no puede moverse|debe recargar|esta dormid[oa]|retrocedio(?: y no pudo moverse)?)$/,
  /(?:'s substitute (?:took (?:the )?damage|faded|broke)| (?:made a substitute|put in a substitute|creo un sustituto))$/,
  / (?:hurt itself in (?:its )?confusion|se golpeo a si mism[oa] por la confusion)$/
 ]
 function boundary(s,t){
  if(/^(?:(?:it was |that was )?(?:a )?critical hit|(?:(?:fue|es) )?(?:un )?golpe critico)$/.test(t))return [event('critical')]
  if(barrierLines.some(rule=>rule.test(t)))return [event('barrier')]
  const target=t.match(/^(?:it (?:doesn't|does not|didn't|did not) affect|no afecta a|pointed stones dug into|(?:las )?piedras puntiagudas se clavaron en) (.+)$/)
  if(target&&actor(s.slice(s.length-target[1].length)))return [event('barrier')]
  if(barrierSubjects.some(rule=>{
   const match=t.match(rule)
   return match&&actor(s.slice(0,match.index))
  }))return [event('barrier')]
  const substitute=t.match(/^(?:the substitute took (?:the )?damage for|el sustituto recibio el dano (?:por|en lugar de)) (.+)$/)
  if(substitute&&actor(s.slice(s.length-substitute[1].length)))return [event('barrier')]
  const residual=t.match(/^(.+?)(?:'s health (?:was|is) sapped by| (?:was|is) (?:hurt|damaged|buffeted|pelted|hit) by| (?:suffers|suffered) damage from| (?:sufre|sufrio|recibe|recibio) dano (?:por|de)| (?:es|fue) herid[oa] por| (?:lost hp|perdio ps) (?:from|por)) (.+)$/)
  if(residual&&isResidual(residual[2])&&actor(s.slice(0,residual[1].length)))return [event('barrier')]
  return []
 }

 function parse(line){
  const s=clean(line)
  if(!s)return []
  const t=fold(s)
  if(/^.{1,56}:\s*/.test(s)&&!/^(?:turno?|inicio del turno|comienzo del turno)\b/.test(t)){
   const health=hp(s)
   return health.length?health:[]
  }
  const result=switchOrStart(s,t)
  if(result.length)return result
  const transformed=s.match(/^(.+?) (?:transformed into|se transform[oó] en) .+$/i)
  if(transformed)return subject('transform',transformed[1])
  const action=s.match(/^(.+?) (?:used|uses|us[oó]|ha usado|emple[oó]|ha empleado) (.+)$/i)
  if(action){
   const move=moveId(action[2])
   if(move)return subject('move',action[1],{move})
  }
  const details=pp(s).concat(boundary(s,t),hp(s),statusOrBoost(s,t),field(t),reveal(s))
  if(details.length||!action)return details
  // An unsupported move still ends the prior action if the line is clearly battle text.
  const a=actor(action[1])
  const tagged=/^(?:\[[^\]]+\]\s*)?\[(?:battle|combate|batalla)\]/i.test(line.trim())
  return a&&(a.side!==null||tagged)?[event('barrier')]:[]
 }

 function sameDamage(a,b){
  if(!a||!b||a.side!==b.side||a.id!==b.id||a.loss&&b.loss&&a.loss!==b.loss)return false
  return a.kind==='loss'||b.kind==='loss'?a.loss===b.loss:a.value===b.value
 }
 const sameRow=(a,b)=>a.signature===b.signature||sameDamage(a.damage,b.damage)
 const precision=e=>Number(e?.kind==='hp')+Number(Boolean(e?.loss))

 function frame(text){
  if(typeof text!=='string')return []
  const result=[]
  let turn=''
  for(const value of text.slice(-48000).split(/\r\n?|\n/).slice(-linesLimit)){
   const line=value.trim()
   const events=parse(line)
   if(!events.length)continue
   if(events.some(e=>e.kind==='start'))turn=''
   const marker=events.find(e=>e.kind==='turn')
   if(marker)turn=String(marker.value)
   const only=events.length===1?events[0]:null
   const damage=only?.kind==='loss'||only?.kind==='hp'&&only.name==='delta'&&only.value<0?only:null
   const markerOnly=only?.kind==='barrier'||only?.kind==='critical'
   const signature=JSON.stringify(events)+(events.some(e=>e.kind==='barrier')?fold(clean(line)):'')
   const row={line,signature,turn,damage,markerOnly}
   const last=result.at(-1)
   if(last?.turn===turn&&sameRow(last,row)){
    if(precision(damage)>precision(last.damage))result[result.length-1]=row
    continue
   }
   result.push(row)
  }
  return result
 }

 function fresh(previousText,currentText){
  const previous=frame(previousText)
  const current=frame(currentText)
  const same=(a,b)=>sameRow(a,b)&&(!a.turn||!b.turn||a.turn===b.turn)
  const fits=(a,offset,b,start,count)=>Array.from({length:count},(_,i)=>i).every(i=>same(a[i+offset],b[i+start]))
  if(!current.length)return []
  if(current.length<=previous.length&&previous.some((_,i)=>i+current.length<=previous.length&&fits(previous,i,current,0,current.length)))return []
  // A captured window may contain new text before an old anchor if OCR missed an earlier row.
  // Prefer the longest ordered overlap. Turn numbers disambiguate the same move in consecutive turns.
  for(let count=Math.min(previous.length,current.length);count>0;count--){
   const offset=previous.length-count
   // A generic critical or failure message can repeat after a different move.
   if(previous.slice(offset).every(row=>row.markerOnly))continue
   for(let start=0;start+count<=current.length;start++){
    if(fits(previous,offset,current,start,count))return current.slice(start+count).map(row=>row.line)
   }
  }
  // Retain an earlier shared anchor if the previous frame's final row became unreadable.
  for(let offset=previous.length-2;offset>=0;offset--){
   if(previous[offset].markerOnly)continue
   const i=current.findIndex(row=>same(previous[offset],row))
   if(i>=0)return current.slice(i+1).map(row=>row.line)
  }
  return current.map(row=>row.line)
 }

 // Spanish display names for the move IDs bundled in V. Names are keyed by ID
 // so their PP always comes from the same catalog as English input.
 const spanishMoveNames=`Destructor|Golpe Kárate|Doble Bofetón|Puño Cometa|Megapuño|Día de Pago|Puño Fuego|Puño Hielo|Puño Trueno|Arañazo
Agarre|Guillotina|Viento Cortante|Danza Espada|Corte|Tornado|Ataque Ala|Remolino|Vuelo|Atadura
Atizar|Látigo Cepa|Pisotón|Doble Patada|Megapatada|Patada Salto|Patada Giro|Ataque Arena|Golpe Cabeza|Cornada
Ataque Furia|Perforador|Placaje|Golpe Cuerpo|Constricción|Derribo|Saña|Doble Filo|Agitacola|Picotazo Veneno
Doble Ataque|Pin Misil|Malicioso|Mordisco|Gruñido|Rugido|Canto|Supersónico|Bomba Sónica|Anulación
Ácido|Ascuas|Lanzallamas|Neblina|Pistola Agua|Hidrobomba|Surf|Rayo Hielo|Ventisca|Psicorrayo
Rayo Burbuja|Rayo Aurora|Hiperrayo|Picotazo|Pico Taladro|Sumisión|Patada Baja|Contraataque|Sísmico|Fuerza
Absorber|Megaagotar|Drenadoras|Desarrollo|Hoja Afilada|Rayo Solar|Polvo Veneno|Paralizador|Somnífero|Danza Pétalo
Disparo Demora|Furia Dragón|Giro Fuego|Impactrueno|Rayo|Onda Trueno|Trueno|Lanzarrocas|Terremoto|Fisura
Excavar|Tóxico|Confusión|Psíquico|Hipnosis|Meditación|Agilidad|Ataque Rápido|Furia|Teletransporte
Tinieblas|Mimético|Chirrido|Doble Equipo|Recuperación|Fortaleza|Reducción|Pantalla de Humo|Rayo Confuso|Refugio
Rizo Defensa|Barrera|Pantalla de Luz|Niebla|Reflejo|Foco Energía|Venganza|Metrónomo|Espejo|Autodestrucción
Bomba Huevo|Lengüetazo|Polución|Residuos|Hueso Palo|Llamarada|Cascada|Tenaza|Meteoros|Cabezazo
Clavo Cañón|Restricción|Amnesia|Kinético|Ovocuración|Patada Salto Alta|Deslumbrar|Comesueños|Gas Venenoso|Bombardeo
Chupavidas|Beso Amoroso|Ataque Aéreo|Transformación|Burbuja|Puño Mareo|Espora|Destello|Psicoonda|Salpicadura
Armadura Ácida|Martillazo|Explosión|Golpes Furia|Huesomerang|Descanso|Avalancha|Hipercolmillo|Afilar|Conversión
Triataque|Superdiente|Cuchillada|Sustituto|Forcejeo|Esquema|Triple Patada|Ladrón|Telaraña|Telépata
Pesadilla|Rueda Fuego|Ronquido|Maldición|Azote|Conversión 2|Aerochorro|Esporagodón|Inversión|Rencor
Nieve Polvo|Protección|Ultrapuño|Cara Susto|Finta|Beso Dulce|Tambor|Bomba Lodo|Bofetón Lodo|Pulpocañón
Púas|Electrocañón|Profecía|Mismo Destino|Canto Mortal|Viento Hielo|Detección|Ataque Óseo|Fijar Blanco|Enfado
Tormenta de Arena|Gigadrenado|Aguante|Encanto|Rodar|Falso Tortazo|Fanfarronear|Batido|Chispa|Corte Furia
Ala de Acero|Mal de Ojo|Atracción|Sonámbulo|Cascabel Cura|Retribución|Presente|Frustración|Velo Sagrado|Divide Dolor
Fuego Sagrado|Magnitud|Puño Dinámico|Megacuerno|Dragoaliento|Relevo|Otra Vez|Persecución|Giro Rápido|Dulce Aroma
Cola Férrea|Garra Metal|Llave Vital|Sol Matinal|Fotosíntesis|Luz Lunar|Poder Oculto|Tajo Cruzado|Ciclón|Danza Lluvia
Día Soleado|Triturar|Manto Espejo|Autosugestión|Velocidad Extrema|Poder Pasado|Bola Sombra|Premonición|Golpe Roca|Torbellino
Paliza|Sorpresa|Alboroto|Reserva|Escupir|Tragar|Onda Ígnea|Paisaje Nevado|Tormento|Camelo
Fuego Fatuo|Legado|Fachada|Puño Certero|Estímulo|Señuelo|Adaptación|Carga|Mofa|Refuerzo
Truco|Imitación|Deseo|Ayuda|Arraigo|Fuerza Bruta|Capa Mágica|Reciclaje|Desquite|Demolición
Bostezo|Desarme|Esfuerzo|Estallido|Intercambio|Sellar|Alivio|Rabia|Robo|Daño Secreto
Buceo|Empujón|Camuflaje|Luminicola|Resplandor|Bola Neblina|Danza Pluma|Danza Caos|Patada Ígnea|Chapoteo Lodo
Bola Hielo|Brazo Pincho|Relajo|Vozarrón|Colmillo Veneno|Garra Brutal|Anillo Ígneo|Hidrocañón|Puño Meteoro|Impresionar
Meteorobola|Aromaterapia|Llanto Falso|Aire Afilado|Sofoco|Rastreo|Tumba Rocas|Viento Plata|Eco Metálico|Silbato
Cosquillas|Masa Cósmica|Salpicar|Rayo Señal|Puño Sombra|Paranormal|Gancho Alto|Bucle Arena|Frío Polar|Agua Lodosa
Semilladora|Golpe Aéreo|Carámbano|Defensa Férrea|Bloqueo|Aullido|Garra Dragón|Planta Feroz|Corpulencia|Bote
Disparo Lodo|Cola Veneno|Antojo|Placaje Eléctrico|Hoja Mágica|Hidrochorro|Paz Mental|Hoja Aguda|Danza Dragón|Pedrada
Onda Voltio|Hidropulso|Deseo Oculto|Psicoataque|Respiro|Gravedad|Gran Ojo|Espabila|Machada|Giro Bola
Deseo Cura|Salmuera|Don Natural|Amago|Picoteo|Viento Afín|Acupresión|Represión Metal|Ida y Vuelta|A Bocajarro
Vendetta|Buena Baza|Embargo|Lanzamiento|Psicocambio|As Oculto|Anticura|Estrujón|Truco Fuerza|Bilis
Conjuro|Yo Primero|Copión|Cambiafuerza|Cambiadefensa|Castigo|Última Baza|Abatidoras|Golpe Bajo|Púas Tóxicas
Cambiaalmas|Acua Aro|Levitón|Envite Ígneo|Palmeo|Esfera Aural|Pulimento|Puya Nociva|Pulso Umbrío|Tajo Umbrío
Acua Cola|Bomba Germen|Tajo Aéreo|Tijera X|Zumbido|Pulso Dragón|Carga Dragón|Joya de Luz|Puño Drenaje|Onda Vacío
Onda Certera|Energibola|Pájaro Osado|Tierra Viva|Trapicheo|Gigaimpacto|Maquinación|Puño Bala|Alud|Esquirla Helada
Garra Umbría|Colmillo Rayo|Colmillo Hielo|Colmillo Ígneo|Sombra Vil|Bomba Fango|Psicocorte|Cabezazo Zen|Disparo Espejo|Cañón Resplandor
Treparrocas|Despejar|Espacio Raro|Cometa Draco|Chispazo|Humareda|Lluevehojas|Latigazo|Romperrocas|Veneno X
Lanzamugre|Cabeza de Hierro|Bomba Imán|Roca Afilada|Seducción|Trampa Rocas|Hierba Lazo|Cháchara|Sentencia|Picadura
Rayo Carga|Mazazo|Acua Jet|Al Ataque|A Defender|Auxilio|Testarazo|Doble Golpe|Distorsión|Corte Vacío
Danza Lunar|Agarrón|Lluvia Ígnea|Brecha Negra|Fulgor Semilla|Viento Aciago|Golpe Umbrío|Afilagarras|Vasta Guardia|Isoguardia
Isofuerza|Zona Extraña|Psicocarga|Carga Tóxica|Aligerar|Polvo Ira|Telequinesis|Zona Mágica|Antiaéreo|Llave Corsé
Pirotecnia|Onda Tóxica|Danza Aleteo|Cuerpo Pesado|Sincrorruido|Bola Voltio|Empapar|Nitrocarga|Enrosque|Puntapié
Bomba Ácida|Juego Sucio|Onda Simple|Danza Amiga|Cede Paso|Canon|Eco Voz|Guardia Baja|Niebla Clara|Poder Reserva
Anticipo|Cambio de Banda|Escaldar|Rompecoraza|Pulso Cura|Infortunio|Caída Libre|Cambio de Marcha|Llave Giro|Calcinación
Último Lugar|Acróbata|Clonatipo|Represalia|Sacrificio|Ofrenda|Infierno|Voto Agua|Voto Fuego|Voto Planta
Voltiocambio|Estoicismo|Terratemblor|Vaho Gélido|Cola Dragón|Avivar|Electrotela|Voltio Cruel|Taladradora|Golpe Bis
Arrumaco|Asta Drenaje|Espada Santa|Concha Filo|Golpe Calor|Ciclón de Hojas|Rodillo de Púas|Rizo Algodón|Pulso Noche|Onda Mental
Plumerazo|Vendaval|Ariete|Rueda Doble|Bomba Ígnea|Tecno Shock|Canto Arcaico|Sable Místico|Mundo Gélido|Ataque Fulgor
Llama Azul|Danza Llama|Rayo Gélido|Llama Gélida|Alarido|Chuzos|V de Fuego|Llama Fusión|Rayo Fusión`.split(/[|\n]/)
 const moveSpanish=new Map(spanishMoveNames.map((n,i)=>[key(n),i+1]))
 const moveEnglishAliases=new Map([['visegrip',11],['highjumpkick',136],['feintattack',185]])
 const abilitySpanish=new Map(`Adaptable:Adaptability|Detonación:Aftermath|Bucle Aire:Air Lock|Cálculo Final:Analytic|Irascible:Anger Point
Anticipación:Anticipation|Trampa Arena:Arena Trap|Mal Sueño:Bad Dreams|Armadura Batalla:Battle Armor|Sacapecho:Big Pecks
Mar Llamas:Blaze|Clorofila:Chlorophyll|Cuerpo Puro:Clear Body|Aclimatación:Cloud Nine|Cambio Color:Color Change
Tenacidad:Competitive|Ojo Compuesto:Compoundeyes|Respondón:Contrary|Cuerpo Maldito:Cursed Body|Gran Encanto:Cute Charm
Humedad:Damp|Flaqueza:Defeatist|Competitivo:Defiant|Descarga:Download|Llovizna:Drizzle
Sequía:Drought|Piel Seca:Dry Skin|Madrugar:Early Bird|Efecto Espora:Effect Spore|Filtro:Filter
Cuerpo Llama:Flame Body|Ímpetu Ardiente:Flare Boost|Absorbe Fuego:Flash Fire|Don Floral:Flower Gift|Predicción:Forecast
Alerta:Forewarn|Compiescolta:Friend Guard|Cacheo:Frisk|Gula:Gluttony|Agallas:Guts
Cosecha:Harvest|Alma Cura:Healer|Ignífugo:Heatproof|Metal Pesado:Heavy Metal|Recogemiel:Honey Gather
Potencia:Huge Power|Entusiasmo:Hustle|Hidratación:Hydration|Corte Fuerte:Hyper Cutter|Gélido:Ice Body
Iluminación:Illuminate|Ilusión:Illusion|Inmunidad:Immunity|Impostor:Imposter|Allanamiento:Infiltrator
Fuerza Mental:Inner Focus|Insomnio:Insomnia|Intimidación:Intimidate|Punta Acero:Iron Barbs|Puño Férreo:Iron Fist
Justiciero:Justified|Vista Lince:Keen Eye|Zoquete:Klutz|Defensa Hoja:Leaf Guard|Levitación:Levitate
Metal Liviano:Light Metal|Pararrayos:Lightningrod|Flexibilidad:Limber|Lodo Líquido:Liquid Ooze|Espejo Mágico:Magic Bounce
Muro Mágico:Magic Guard|Escudo Magma:Magma Armor|Imán:Magnet Pull|Escama Especial:Marvel Scale|Menos:Minus
Rompemoldes:Mold Breaker|Veleta:Moody|Electromotor:Motor Drive|Autoestima:Moxie|Multiescamas:Multiscale
Multitipo:Multitype|Momia:Mummy|Cura Natural:Natural Cure|Indefenso:No Guard|Normalidad:Normalize
Despiste:Oblivious|Funda:Overcoat|Espesura:Overgrow|Ritmo Propio:Own Tempo|Hurto:Pickpocket
Recogida:Pickup|Más:Plus|Antídoto:Poison Heal|Punto Tóxico:Poison Point|Toque Tóxico:Poison Touch
Bromista:Prankster|Presión:Pressure|Mutatipo:Protean|Energía Pura:Pure Power|Pies Rápidos:Quick Feet
Cura Lluvia:Rain Dish|Cobardía:Rattled|Audaz:Reckless|Regeneración:Regenerator|Rivalidad:Rivalry
Cabeza Roca:Rock Head|Piel Tosca:Rough Skin|Fuga:Run Away|Poder Arena:Sand Force|Ímpetu Arena:Sand Rush
Chorro Arena:Sand Stream|Velo Arena:Sand Veil|Herbívoro:Sap Sipper|Intrépido:Scrappy|Dicha:Serene Grace
Sombra Trampa:Shadow Tag|Mudar:Shed Skin|Potencia Bruta:Sheer Force|Caparazón:Shell Armor|Polvo Escudo:Shield Dust
Encadenado:Skill Link|Inicio Lento:Slow Start|Francotirador:Sniper|Manto Níveo:Snow Cloak|Nevada:Snow Warning
Poder Solar:Solar Power|Roca Sólida:Solid Rock|Insonorizar:Soundproof|Impulso:Speed Boost|Rezagado:Stall
Electricidad Estática:Static|Impasible:Steadfast|Hedor:Stench|Viscosidad:Sticky Hold|Colector:Storm Drain
Robustez:Sturdy|Ventosas:Suction Cups|Afortunado:Super Luck|Enjambre:Swarm|Nado Rápido:Swift Swim
Sincronía:Synchronize|Tumbos:Tangled Feet|Experto:Technician|Telepatía:Telepathy|Terravoltaje:Teravolt
Sebo:Thick Fat|Cromolente:Tinted Lens|Torrente:Torrent|Ímpetu Tóxico:Toxic Boost|Calco:Trace
Ausente:Truant|Turbollama:Turboblaze|Ignorante:Unaware|Liviano:Unburden|Nerviosismo:Unnerve
Tinovictoria:Victory Star|Espíritu Vital:Vital Spirit|Absorbe Electricidad:Volt Absorb|Absorbe Agua:Water Absorb|Velo Agua:Water Veil
Armadura Frágil:Weak Armor|Humo Blanco:White Smoke|Superguarda:Wonder Guard|Piel Milagro:Wonder Skin|Modo Daruma:Zen Mode
Cortante:Sharpness`.split(/[|\n]/).map(pair=>{
  const [local,english]=pair.split(':')
  return [key(local),english]
 }))

 const frameText=text=>frame(text).map(row=>row.line).join('\n')
 return {parse,fresh,frameText}
})()
