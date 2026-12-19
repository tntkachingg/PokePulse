// Never publish recognized text. The Windows launcher independently resolves
// these IDs against the same built-in list of activities and places.
const GamePresence=(()=>{
 const pref='pokepulse-game-activity-v1'+(typeof profileSuffix==='string'?profileSuffix:'')
 const activities={
  play:'Playing PokeMMO',explore:'Exploring PokeMMO',route:'Exploring a route',
  wild:'Battling a wild Pokémon',battle:'In a Pokémon battle',pvp:'Battling another player',
  trainer:'In a trainer battle',league:'Challenging the Elite Four',hunt:'Shiny hunting',
  box:'Organizing Pokémon storage',market:'Browsing the Global Trade Link',
  breed:'Breeding Pokémon',summary:'Checking Pokémon stats',fish:'Fishing in PokeMMO'
 }
 const defaults={activity:false,location:false,story:false,region:'',language:'auto',banner:[0,0,38,14],menu:[14,6,72,28],actions:[4,69,94,30]}
 const cleanBox=(v,d)=>Array.isArray(v)&&v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&v[2]>=2&&v[3]>=2&&v[0]+v[2]<=100&&v[1]+v[3]<=100&&v[2]*v[3]<=3500?v:d
 function clean(s){
  return {activity:s?.activity===true,location:s?.location===true,story:s?.story===true,
   region:regions.includes(s?.region)?s.region:'',language:['en','es'].includes(s?.language)?s.language:'auto',
   ...Object.fromEntries(['banner','menu','actions'].map(k=>[k,cleanBox(s?.[k],defaults[k])]))}
 }
 function load(){try{return clean(JSON.parse(localStorage.getItem(pref)))}catch{return clean(null)}}
 let cfg=load(),trial=false,trialEnd=0,timer=0,revision=0,lastRead=0,lastGood=0,controller
 let current='',pending='',hits=0,status='idle',session=false,byName
 // Exact line matches only. A repeated route number needs a visible region
 // or an explicit hint. Never convert personal names or free text to locations.
 function locate(raw,hint=''){
  if(!byName){
   byName=new Map()
   for(const p of Places.list()){
    const keys=new Set([key(p.name)])
    if(typeof Journey!=='undefined'&&Journey.aliases)for(const [es,en] of Object.entries(Journey.aliases))if(p.name===en)keys.add(key(es))
    if(typeof Journey!=='undefined'&&Journey.gymAliases)for(const gym of Journey.gymAliases(p))keys.add(key(gym))
    for(const alias of keys){
     if(!byName.has(alias))byName.set(alias,[])
     byName.get(alias).push(p)
    }
   }
  }
  const rawLines=String(raw||'').slice(0,1200).split(/\r?\n/).filter(l=>!/[<>:\[\]@#]/.test(l))
  const lines=rawLines.map(l=>norm(l).replace(/\bteselia\b/g,'unova').replace(/^(?:location|ubicacion actual|you are in|estas en) /,'').replace(/\bruta\b/g,'route').replace(/\broute\s*0*(\d+)\b/g,'route $1')).filter(Boolean)
  const seen=regions.filter(r=>lines.some(l=>l.split(' ').includes(r.toLowerCase())))
  if(seen.length>1)return null
  const region=seen[0]||hint
  const found=new Map()
  for(let line of lines){
   if(seen.length)line=line.split(' ').filter(w=>w!==region.toLowerCase()).join(' ')
   const options=byName.get(key(line))||[]
   const match=options.length>1||seen.length?options.filter(p=>p.region===region):options
   if(match.length===1)found.set(match[0].id,match[0])
  }
  return found.size===1?[...found.values()][0]:null
 }
 function classify(text,place,hunting=false){
  const lines=String(text||'').slice(0,7000).split(/\r?\n/).filter(l=>!/[<>@\[\]]/.test(l)&&!/^.{1,35}:\s/.test(l)).map(norm)
  const has=re=>lines.some(line=>re.test(line))
  const cues=(...phrases)=>phrases.filter(pattern=>has(pattern)).length
  if(has(/^(?:global trade link|global trade market|red global de comercio|mercado global|gtl)$/)||cues(/\bmy listings\b|\bmis anuncios\b/,/\bbuyout\b|\bbuy now\b|\bcomprar ahora\b/,/\badvanced search\b|\bbusqueda avanzada\b/)>1)return 'market'
  if(has(/^(?:pokemon storage(?: system)?|sistema de almacenamiento pokemon|bill s pc|someone s pc|pc de alguien)$/)||has(/^(box|caja) [0-9]{1,2}$/)&&has(/\b(?:party|equipo|move pokemon|retirar|depositar)\b/))return 'box'
  if(has(/^(?:pokemon breeding|breeding center|pokemon day care|day care couple|guarderia pokemon|crianza pokemon|centro de crianza)$/)||cues(/\b(?:father|padre)\b/,/\b(?:mother|madre)\b/,/\b(?:offspring|cria)\b/)===3)return 'breed'
  if(has(/^(?:pokemon summary|resumen pokemon|resumen del pokemon)$/)||cues(/\bivs\b/,/\bevs\b/,/\b(?:nature|naturaleza)\b/)===3)return 'summary'
  if(has(/^(?:(?:the )?battle (?:has )?(?:ended|finished)|you (?:won|lost) the battle|(?:el )?combate (?:ha terminado|termino)|got away safely|escapaste sin problemas)/))return place?'explore':'play'
  const battle=cues(/\b(?:fight|luchar|pelear)\b/,/\b(?:bag|mochila)\b/,/\b(?:pokemon|equipo)\b/,/\b(?:run|huir)\b/)>=3||has(/^(?:what will .+ do|que (?:debe )?hacer .+|battle started|comienza el combate|turno? \d+|turn \d+)$/)
  if(has(/^(?:pvp battle|ranked (?:battle|match)|unranked battle|combate pvp|combate clasificatorio|duel (?:started|in progress))$/))return 'pvp'
  if(has(/^(?:elite four|alto mando)\b/)&&battle)return 'league'
  if(has(/^(?:a |an )?wild .+ (?:appeared|has appeared)|^ha aparecido .+ salvaje|^.+ salvaje (?:aparecio|ha aparecido)|^a horde of .+ appeared|^a wild horde appeared|^the wild .+ used /))return hunting?'hunt':'wild'
  if(has(/^(?:gym leader|lider de gimnasio) .+/)&&battle)return 'trainer'
  if(has(/^(?:trainer .+ would like to battle|el entrenador .+ quiere combatir)$/))return 'trainer'
  if(battle)return 'battle'
  if(has(/^(?:not even a nibble|landed a pokemon|oh a bite|no pican|han picado|nada de nada)$/))return 'fish'
  return place?(/^Route \d/.test(place.name)?'route':'explore'):'play'
 }
 function describe(code){
  const [,action,id]=code.split('.')
  const p=id?Places.get(id):null
  return [activities[action]||activities.play,p?p.name+' · '+p.region:'PokeMMO']
 }
 function pick(texts,opts,hunting=false){
  const p=opts.location?locate(texts.banner,opts.region):null
  const a=opts.activity?classify([texts.menu,texts.actions].join('\n'),p,hunting):'play'
  return 'live.'+a+(p?'.'+p.id:'')
 }
 const sharing=()=>!!(viaLauncher&&discordSession&&discordEnabled&&!discordClosed&&!state.v2?.privatePresence&&(cfg.activity||cfg.location))
 const active=()=>session&&viaLauncher&&!discordClosed&&(trial||cfg.story||sharing())
 // Filter again at send time, including after a profile restore or storage event.
 function code(){
  if(!sharing()||trial)return ''
  if(!current||Date.now()-lastGood>=9500)return 'general'
  const [,activity,id]=current.split('.')
  return 'live.'+(cfg.activity?activity:'play')+(cfg.location&&id?'.'+id:'')
 }
 function clear(next){
  lastGood=0;current=pending='';hits=0;status=next
 }
 function ingest(result,plan){
  if(plan.revision!==revision||!active()||plan.shared!==sharing())return
  const now=Date.now()
  if(result.status!=='ok'){
   storyPending='';clear(result.status)
  }else{
   const lines=Object.fromEntries(plan.keys.map((k,i)=>[k,result.texts[i]]))
   remember(lines,plan.opts,now)
   const seen=pick(lines,plan.opts,plan.hunting)
   if(now-lastGood>9500){pending='';current='';hits=0}
   lastGood=now
   hits=seen===pending?hits+1:1
   pending=seen
   // Drop outdated locations on the first mismatch. Only show specifics
   // after two matching frames. A blank frame cannot keep an old route alive.
   current=hits>=2?seen:'live.play'
   status=hits>=2?(seen==='live.play'?'unknown':'matched'):'reading'
  }
  refresh()
  if(sharing())void syncDiscord(true)
 }
 function plan(name,boxes){
  if(!active()||Date.now()-lastRead<1750)return null
  const opts=trial||!sharing()?{...cfg,activity:true,location:true}:cfg
  const keys=[]
  let total=boxes.reduce((n,r)=>n+r[2]*r[3],0)
  for(const k of ['banner','actions','menu']){
   if(!cfg.story&&!(k==='banner'?opts.location:opts.activity))continue
   const area=opts[k][2]*opts[k][3]
   if(total+area>=10000)continue
   total+=area;keys.push(k)
  }
  if(!keys.length)return null
  lastRead=Date.now()
  return {keys,boxes:keys.map(k=>opts[k]),revision,opts,shared:sharing(),
   hunting:name==='vision'&&typeof PulseVision!=='undefined'&&PulseVision.counting===true}
 }
 function stopLoop(){
  revision++;storyPending=''
  clearTimeout(timer);controller?.abort();controller=null;timer=0;lastRead=0
  clear('idle')
 }
 function check(){
  if(!active())return
  if(trial&&(page!=='Settings'||!$('gpPreview')||Date.now()>=trialEnd)){
   trial=false;restart();return
  }
  if(current&&Date.now()-lastGood>=9500){clear('waiting');if(sharing())void syncDiscord(true)}
  if(PokeWindowReader.available&&!controller&&Date.now()-lastRead>=1750){
   const req=new AbortController()
   controller=req
   const limit=setTimeout(()=>req.abort(),5500)
   PokeWindowReader.read('live',cfg.language,[],req.signal).catch(()=>{}).finally(()=>{
    clearTimeout(limit)
    if(controller===req)controller=null
   })
  }
  if(trial||!current)refresh()
  timer=setTimeout(check,500)
 }
 function restart(){
  stopLoop()
  if(active()){status='waiting';check()}
  refresh()
  if(session&&!discordClosed&&discordEnabled)void syncDiscord(true)
 }
 function start(){
  if(session)return
  session=true
  if(active())restart()
 }
 function end(){
  trial=false;session=false;stopLoop()
 }
 function reconcile(){
  if(trial&&(page!=='Settings'||!$('gpPreview')||sharing())){trial=false;restart();return}
  if(!active()&&timer)stopLoop()
  if(active()&&!timer){status='waiting';check()}
  refresh()
 }
 function persist(next){
  cfg=clean(next)
  try{localStorage.setItem(pref,JSON.stringify(cfg))}
  catch{storageTrouble=true;try{localStorage.removeItem(pref)}catch{}}
  trial=false;restart()
 }
 function masterOff(){
  if(cfg.activity||cfg.location)persist({...cfg,activity:false,location:false})
  else {trial=false;restart()}
 }
 function change(e){
  const el=e.target
  if(el.id==='gpActivity'||el.id==='gpLocation'){
   if(!discordEnabled||state.v2?.privatePresence||!viaLauncher){refresh();return}
   persist({...cfg,[el.id==='gpActivity'?'activity':'location']:el.checked})
  }
  if(el.id==='gpStory'&&viaLauncher)persist({...cfg,story:el.checked})
  if(el.id==='gpRegion')persist({...cfg,region:el.value})
  if(el.id==='gpLang')persist({...cfg,language:el.value})
 }
 document.addEventListener('change',change)
 if(typeof window.addEventListener==='function')window.addEventListener('storage',e=>{
  if(e.key===storyKey||e.key===null){memo=loadStory();refresh()}
  if(e.key===pref||e.key===null){cfg=load();trial=false;restart()}
 })
 // UI and localized labels follow.

 // Keep one local context per character. OCR text, arbitrary quest text and
 // inferred progress are never written, exported or passed to the bridge.
 const storyKey='pokepulse-last-story'+(typeof profileSuffix==='string'?profileSuffix:'')
 let memo=null,storyPending='',blockedStory='',storyTime=0,storageTrouble=false
 function loadStory(){
  try{
   const x=JSON.parse(localStorage.getItem(storyKey))
   if(x&&typeof x.place==='string'&&typeof x.stage==='string'&&Number.isSafeInteger(x.at)&&x.at>0&&x.at<=Date.now())
    return {place:x.place,stage:x.stage,at:x.at}
  }catch{}
  return null
 }
 memo=loadStory()
 function clearStory(){
  if(memo)blockedStory=memo.place+'|'+memo.stage
  memo=null;storyPending=''
  try{localStorage.removeItem(storyKey)}catch{storageTrouble=true}
  refresh()
 }
 function remember(lines,opts,now){
  if(!cfg.story||trial||typeof Journey==='undefined')return
  const p=locate(lines.banner,opts.region)
  const text=[lines.menu,lines.actions].join('\n')
  const a=classify(text,p)
  const stage=p&&!['pvp','market','box','breed','summary','wild','fish'].includes(a)&&Journey.storyAt(p,[lines.banner,text].join('\n'))
  if(!stage){storyPending='';if(p&&blockedStory&&!blockedStory.startsWith(p.id+'|'))blockedStory='';return}
  const id=p.id+'|'+stage
  const stable=storyPending===id&&now-storyTime<9500
  storyPending=id;storyTime=now
  if(!stable||id===blockedStory||memo&&memo.place===p.id&&memo.stage===stage&&now-memo.at<60000)return
  blockedStory=''
  memo={place:p.id,stage,at:now}
  try{localStorage.setItem(storyKey,JSON.stringify(memo))}catch{storageTrouble=true}
 }
 const langs=['en','es','pt-BR','fr','de','it','zh-CN']
 const copy={
  head:['Live game activity','Actividad en vivo','Atividade ao vivo','Activité en direct','Live-Spielaktivität','Attività in tempo reale','实时游戏动态'],
  activity:['Share my PokeMMO activity','Compartir mi actividad en PokeMMO','Compartilhar minha atividade no PokeMMO','Partager mon activité PokeMMO','Meine PokeMMO-Aktivität teilen','Condividi la mia attività in PokeMMO','分享我的 PokeMMO 动态'],
  location:['Share my in-game location','Compartir mi ubicación en el juego','Compartilhar minha localização no jogo','Partager ma position en jeu','Meinen Spielort teilen','Condividi la mia posizione nel gioco','分享我的游戏地点'],
  story:['Remember my last story activity locally','Recordar mi última actividad de historia en este equipo','Lembrar a última atividade da história neste PC','Mémoriser ma dernière étape sur ce PC','Letzten Story-Abschnitt lokal speichern','Ricorda in locale l’ultima attività della storia','在本机保留上次剧情动态'],
  last:['Last story activity','Última actividad de historia','Última atividade da história','Dernière étape du scénario','Letzter Story-Abschnitt','Ultima attività della storia','上次剧情动态'],
  clear:['Forget','Olvidar','Esquecer','Effacer','Löschen','Dimentica','清除'],
  open:['Open story','Abrir historia','Abrir história','Ouvrir le scénario','Story öffnen','Apri storia','打开剧情'],
  note:['Only PokeMMO is read, about every 2 seconds. Discord receives preset labels only. Anyone who sees your activity can see a shared location.','Solo se lee PokeMMO cada 2 s aprox. Discord recibe solo etiquetas predefinidas. Quien vea tu actividad verá la ubicación compartida.','Apenas PokeMMO é lido a cada 2 s. O Discord recebe apenas rótulos fixos. Quem vê sua atividade pode ver o local compartilhado.','Seul PokeMMO est lu toutes les 2 s environ. Discord reçoit des libellés prédéfinis. Votre position partagée est visible avec votre activité.','Nur PokeMMO wird etwa alle 2 s gelesen. Discord erhält feste Bezeichnungen. Wer deine Aktivität sieht, sieht auch den geteilten Ort.','Viene letto solo PokeMMO ogni 2 s circa. Discord riceve solo etichette predefinite. Chi vede la tua attività vede la posizione condivisa.','约每 2 秒仅读取 PokeMMO 窗口。Discord 仅接收预设标签。能看到你动态的人也能看到你分享的地点。'],
  local:['Local preview · 30s','Vista local · 30 s','Prévia local · 30 s','Aperçu local · 30 s','Lokale Vorschau · 30 s','Anteprima locale · 30 s','本地预览 · 30 秒'],
  stop:['Stop reading','Detener lectura','Parar leitura','Arrêter la lecture','Auslesen stoppen','Interrompi lettura','停止读取'],
  storyHint:['Reads activity and location even with Discord off. Saves one story stop per character on this PC. No automatic checkmarks.','Lee actividad y lugar incluso sin Discord. Guarda una parada por personaje en este equipo sin marcar objetivos.','Lê atividade e local mesmo sem Discord. Salva uma etapa por personagem neste PC sem marcar objetivos.','Lit activité et position même sans Discord. Garde une étape par personnage sur ce PC sans valider les objectifs.','Liest Aktivität und Ort auch ohne Discord. Speichert einen Ort je Figur auf diesem PC. Keine automatischen Häkchen.','Legge attività e luogo anche senza Discord. Salva una tappa per personaggio su questo PC senza spuntare obiettivi.','即使关闭 Discord 也会读取活动和位置。每个角色在本机仅保留一个剧情节点，不自动完成任务。'],
  setup:['Enable Discord above and turn off section hiding to share.','Activa Discord arriba y deja de ocultar tu sección para compartir.','Ative o Discord acima e mostre sua seção para compartilhar.','Activez Discord et affichez la section pour partager.','Discord aktivieren und den Bereich einblenden, um zu teilen.','Attiva Discord e mostra la sezione per condividere.','请先启用 Discord 并取消隐藏当前分区。'],
  layout:['Adjust reading areas','Ajustar zonas de lectura','Ajustar áreas de leitura','Régler les zones de lecture','Lesebereiche anpassen','Regola aree di lettura','调整读取区域'],
  hint:['Region for duplicate routes','Región para rutas repetidas','Região de rotas repetidas','Région des routes homonymes','Region bei gleichen Routen','Regione per percorsi omonimi','同名道路的地区'],
  language:['Game text','Texto del juego','Texto do jogo','Texte du jeu','Spieltext','Testo del gioco','游戏文本'],
  banner:['Location','Ubicación','Localização','Position','Ort','Posizione','位置'],
  menu:['Menu','Menú','Menu','Menu','Menü','Menu','菜单'],
  actions:['Battle / dialogue','Combate / diálogo','Batalha / diálogo','Combat / dialogue','Kampf / Dialog','Lotta / dialogo','战斗与对话'],
  size:['Left, top, width, height (% of game window)','Izquierda, arriba, ancho, alto (% de la ventana)','Esquerda, topo, largura, altura (% da janela)','Gauche, haut, largeur, hauteur (% de la fenêtre)','Links, oben, Breite, Höhe (% des Fensters)','Sinistra, alto, larghezza, altezza (% finestra)','左、上、宽、高（窗口百分比）'],
  save:['Save areas','Guardar zonas','Salvar áreas','Enregistrer','Speichern','Salva aree','保存区域'],
  reset:['Reset','Restablecer','Redefinir','Réinitialiser','Zurücksetzen','Ripristina','重置'],
  idle:['Reader off','Lectura apagada','Leitura desligada','Lecture désactivée','Inaktiv','Lettura disattivata','读取已关闭'],
  waiting:['Waiting for PokeMMO','Esperando a PokeMMO','Aguardando PokeMMO','En attente de PokeMMO','Warten auf PokeMMO','In attesa di PokeMMO','等待 PokeMMO'],
  reading:['Confirming…','Confirmando…','Confirmando…','Vérification…','Prüfung…','Conferma…','正在确认…'],
  unknown:['No clear match','Sin coincidencia clara','Sem correspondência clara','Résultat incertain','Keine eindeutige Übereinstimmung','Nessun riscontro certo','无法确认'],
  matched:['Recognized','Reconocido','Reconhecido','Reconnu','Erkannt','Riconosciuto','已识别'],
  minimized:['Game minimized','Juego minimizado','Jogo minimizado','Jeu réduit','Spiel minimiert','Gioco ridotto','游戏已最小化'],
  ambiguous:['Open only one PokeMMO window','Abre una sola ventana de PokeMMO','Abra só uma janela do PokeMMO','Ouvrez une seule fenêtre PokeMMO','Nur ein PokeMMO-Fenster öffnen','Apri una sola finestra PokeMMO','请仅打开一个 PokeMMO 窗口'],
  'capture-unavailable':['Unreadable game window','Ventana ilegible','Janela ilegível','Fenêtre illisible','Fenster nicht lesbar','Finestra illeggibile','无法读取窗口'],
  'ocr-unavailable':['Windows OCR unavailable','OCR de Windows no disponible','OCR do Windows indisponível','OCR Windows indisponible','Windows-OCR nicht verfügbar','OCR Windows non disponibile','Windows OCR 不可用'],
  busy:['Reader busy','Lector ocupado','Leitor ocupado','Lecteur occupé','Leser belegt','Lettore occupato','读取忙碌'],
  offline:['Open PokePulse.exe','Abre PokePulse.exe','Abra PokePulse.exe','Ouvrez PokePulse.exe','PokePulse.exe öffnen','Apri PokePulse.exe','请打开 PokePulse.exe'],
  localOnly:['Local only','Solo local','Somente local','Local uniquement','Nur lokal','Solo in locale','仅本地'],
  preview:['Discord preview','Vista de Discord','Prévia do Discord','Aperçu Discord','Discord-Vorschau','Anteprima Discord','Discord 预览'],
  saved:['Saved','Guardado','Salvo','Enregistré','Gespeichert','Salvato','已保存'],
  invalid:['Check coordinates. Each area ≤ 35%, total ≤ 75%.','Revisa las coordenadas. Cada área ≤ 35 %, total ≤ 75 %.','Confira as áreas. Cada uma ≤ 35%, total ≤ 75%.','Vérifiez les zones. Chacune ≤ 35 %, total ≤ 75 %.','Bereiche prüfen. Je ≤ 35 %, gesamt ≤ 75 %.','Controlla le aree. Ognuna ≤ 35%, totale ≤ 75%.','请检查坐标，每个区域 ≤ 35%，共计 ≤ 75%。'],
  storage:['Could not save locally','No se pudo guardar','Erro ao salvar','Échec de la sauvegarde','Speichern fehlgeschlagen','Salvataggio fallito','本地保存失败']
 }
 const t=k=>copy[k]?.[langs.indexOf(state.language)]||copy[k]?.[0]||''
 const areas=['banner','menu','actions']
 function storyContent(){
  if(!cfg.story||!memo||typeof Journey==='undefined')return ''
  const p=Places.get(memo.place)
  const label=p&&Journey.storyLabel(p,memo.stage)
  if(!label)return ''
  return `<div class="card gpMemo between" translate="no"><div class="stack tight"><span class="eyebrow">${t('last')} · ${t('localOnly')}</span><b>${esc(label)}</b><small>${esc(p.name)} · ${p.region} · ${esc(new Date(memo.at).toLocaleString(state.language,{dateStyle:'medium',timeStyle:'short'}))}</small></div><div class="wrap"><button type="button" class="chip" id="gpOpen">${t('open')}</button><button type="button" class="chip" id="gpForget">${t('clear')}</button></div></div>`
 }
 function storySlot(){return `<div id="gpStorySlot">${storyContent()}</div>`}
 function view(){
  return `<section class="stack gpPanel" translate="no" id="gpPreview">
   <div class="between"><h3>${t('head')}</h3><small class="gpSignal" id="gpStatus" role="status"></small></div>
   <div class="gpOutput stack tight"><span class="eyebrow" id="gpMode"></span><strong id="gpDetails"></strong><small id="gpState"></small></div>
   <div class="wrap"><button class="btn primary" type="button" id="gpTrial">${t('local')}</button><button class="btn" type="button" id="gpStop">${t('stop')}</button></div>
   <div class="stack tight"><small>${t('note')}</small><small id="gpSetup">${t('setup')}</small>
    <label class="helpSwitch"><input type="checkbox" id="gpActivity">${t('activity')}</label>
    <label class="helpSwitch"><input type="checkbox" id="gpLocation">${t('location')}</label>
   </div>
   <div class="stack tight"><label class="helpSwitch"><input type="checkbox" id="gpStory">${t('story')}</label>
   <small>${t('storyHint')}</small><button type="button" class="chip" id="gpErase">${t('clear')} · ${t('last')}</button></div>
   <div class="gpOptions"><label class="field">${t('hint')}<select id="gpRegion">${['',...regions].map(r=>`<option value="${r}" ${cfg.region===r?'selected':''}>${r||'Auto'}</option>`).join('')}</select></label>
    <label class="field">${t('language')}<select id="gpLang">${[['auto','Auto'],['en','English'],['es','Español']].map(([r,label])=>`<option value="${r}" ${cfg.language===r?'selected':''}>${label}</option>`).join('')}</select></label></div>
   <details><summary>${t('layout')}</summary><div class="stack tight">
   <small>${t('size')}</small>
   ${areas.map(k=>`<b>${t(k)}</b><div class="visionCoordinates">${cfg[k].map((n,i)=>`<label class="field">${['X','Y','W','H'][i]}<input type="number" min="${i<2?0:2}" max="100" step="1" aria-label="${t(k)} ${['X','Y','W','H'][i]}" value="${n}" id="gp-${k}-${i}"></label>`).join('')}</div>`).join('')}
   <div class="wrap"><button type="button" class="chip" id="gpSave">${t('save')}</button><button type="button" class="chip" id="gpReset">${t('reset')}</button><small role="status" id="gpResult"></small></div>
   </div></details><small role="alert" id="gpStorage"></small>
  </section>`
 }
 function refresh(){
  const quick=$('gpQuickStop')
  if(quick){
   quick.hidden=!active()
   const name=sharing()?'Discord':'OCR'
   if(quick.textContent!==name)quick.textContent=name
   quick.title=quick.ariaLabel=t('stop')+' · '+(sharing()?t('head'):t('localOnly'))
  }
  const slot=$('gpStorySlot')
  if(slot){
   const stamp=[memo?.at,cfg.story,state.language].join('|')
   if(slot.dataset.stamp!==stamp){slot.innerHTML=storyContent();slot.dataset.stamp=stamp}
  }
  if(!$('gpPreview'))return
  const enabled=viaLauncher&&discordEnabled&&!state.v2?.privatePresence
  for(const [id,k] of [['gpActivity','activity'],['gpLocation','location'],['gpStory','story']]){
   const el=$(id)
   el.disabled=k==='story'?!viaLauncher:!enabled
   el.checked=cfg[k]&&!el.disabled
  }
  $('gpSetup').hidden=!!enabled
  $('gpErase').hidden=!memo
  $('gpTrial').disabled=!viaLauncher||active()
  $('gpStop').hidden=!active()
  $('gpStorage').textContent=storageTrouble?t('storage'):''
  $('gpRegion').value=cfg.region
  $('gpLang').value=cfg.language
  const label=!viaLauncher?'offline':status==='no-window'?'waiting':status
  const line=t(label)
  if($('gpStatus').textContent!==line)$('gpStatus').textContent=line
  $('gpStatus').dataset.on=active()?'yes':'no'
  const preview=sharing()?code():current
  const lines=preview&&preview!=='general'?describe(preview):[sharing()?'Using PokePulse':'PokeMMO',sharing()?'PokeMMO companion':line]
  $('gpMode').textContent=sharing()?t('preview'):t('localOnly')+(trial?' · '+Math.max(0,Math.ceil((trialEnd-Date.now())/1000))+'s':'')
  $('gpDetails').textContent=lines[0]
  $('gpState').textContent=lines[1]
 }
 document.addEventListener('click',e=>{
  const id=e.target.id
  if(id==='gpTrial'&&viaLauncher&&!active()){
   trial=true;trialEnd=Date.now()+30000;restart()
  }
  if(id==='gpStop'||id==='gpQuickStop'){
   if(trial){trial=false;restart()}
   else persist({...cfg,activity:false,location:false,story:false})
  }
  if(id==='gpSave'||id==='gpReset'){
   const next={...cfg}
   for(const k of areas)next[k]=id==='gpReset'?defaults[k]:cfg[k].map((_,i)=>$('gp-'+k+'-'+i).valueAsNumber)
   if(areas.some(k=>!cleanBox(next[k],null))||areas.reduce((n,k)=>n+next[k][2]*next[k][3],0)>7500){
    $('gpResult').textContent=t('invalid');return
   }
   persist(next)
   for(const k of areas)cfg[k].forEach((n,i)=>{$('gp-'+k+'-'+i).value=n})
   $('gpResult').textContent=t('saved')
  }
  if(id==='gpForget'||id==='gpErase')clearStory()
  if(id==='gpOpen'&&memo&&Places.get(memo.place))Journey.openStory(Places.get(memo.place).region)
 })

 return {storySlot,start,end,masterOff,plan,ingest,code,reconcile,view,refresh,locate,classify,pick,describe,activities}
})()
