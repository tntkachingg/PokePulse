// A single session owns the launcher reader, whether it reads battle logs or a PulseVision crop.
const PokeWindowReader=(()=>{
 const allowed=['ok','no-window','minimized','ambiguous','capture-unavailable','ocr-unavailable','busy']
 let owner=null
 function acquire(name){
  if(owner!==null)return false
  owner=name
  return true
 }
 function release(name){if(owner===name)owner=null}
 const validBox=r=>Array.isArray(r)&&r.length===4&&r.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&r[2]>=2&&r[3]>=2&&r[0]+r[2]<=100&&r[1]+r[3]<=100
 let liveBusy=null
 async function read(name,language,regions,signal){
  const solo=name==='live'
  if(!viaLauncher||(solo?owner!==null||liveBusy:owner!==name))throw Error('reader')
  // Finish the single in-flight scan before handing the reader to a Lens.
  if(liveBusy)await liveBusy.catch(()=>{})
  if(signal?.aborted||(!solo&&owner!==name))throw Error('reader stopped')
  const plan=typeof GamePresence!=='undefined'?GamePresence.plan(name,regions):null
  if(solo&&!plan)return
  const all=plan?regions.concat(plan.boxes):regions
  const prefix=(plan?'live'+plan.boxes.length+'-':'')+(name==='vision'?'vision-':'')
  const gameLanguage=language==='auto'?(state.language==='es'?'es':'en'):language
  const header=[prefix+gameLanguage,...all.map(r=>r.map(x=>x*100).join(','))].join('|')
  async function scan(){
   try{
    const res=await fetch('./battle/poll',{method:'POST',headers:{'X-PokePulse-Battle':header},cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal})
    if(!res.ok)throw Error('launcher')
    const data=await res.json()
    if(!allowed.includes(data?.status))throw Error('capture status')
    if(data.status==='ok'&&(!Array.isArray(data.texts)||data.texts.length!==all.length||!data.texts.every(x=>typeof x==='string')))throw Error('capture text')
    if(!plan)return data
    if(!signal?.aborted)GamePresence.ingest({status:data.status,texts:data.status==='ok'?data.texts.slice(regions.length):[]},plan)
    return {status:data.status,texts:data.status==='ok'?data.texts.slice(0,regions.length):[]}
   }catch(error){
    if(plan)GamePresence.ingest({status:'offline'},plan)
    throw error
   }
  }
  if(!solo)return scan()
  liveBusy=scan()
  try{return await liveBusy}finally{liveBusy=null}
 }
 return {acquire,release,validBox,read,get available(){return owner===null&&!liveBusy}}
})()

// Tracking is per-session opt-in. Only geometry, language and interval persist.
const BCapture=(()=>{
 const t=helpText,pref='pokepulse-battle-regions-1'+(typeof profileSuffix==='string'?profileSuffix:''),presets=[[2,69,42,26],[50,60,36,13],[10,12,34,13]]
 let config={regions:presets.slice(0,1),period:1000,language:'auto'},status='off',running=false,revision=0,timer,controller,previous='',lastBars=[],count=0,frameNumber=0
 let failures=0,firstLog=true
 const retries=[750,1500,3000]
 const locales=['en','es','pt-BR','fr','de','it','zh-CN']
 const hints={
  retry:['Reconnecting','Reconectando','Reconectando','Reconnexion','Verbindung wird hergestellt','Riconnessione','正在重新连接'],
  unrecognized:['Text found · Check log area and language','Texto detectado · Revisa el área y el idioma','Texto detectado · Confira a área e o idioma','Texte détecté · Vérifiez la zone et la langue','Text erkannt · Bereich und Sprache prüfen','Testo rilevato · Verifica area e lingua','检测到文字 · 检查日志区域和语言'],
  offline:['Connection lost · Start tracking again','Conexión perdida · Reinicia la lectura','Conexão perdida · Reinicie a leitura','Connexion perdue · Relancez la lecture','Verbindung unterbrochen · Erneut starten','Connessione persa · Riavvia la lettura','连接中断 · 请重新开始追踪'],
  process:['Check the log area and restart tracking','Revisa el área y reinicia la lectura','Confira a área e reinicie a leitura','Vérifiez la zone et relancez la lecture','Bereich prüfen und erneut starten','Verifica l’area e riavvia la lettura','检查日志区域并重新开始追踪'],
  completed:['Previous result ignored · Waiting for battle','Resultado anterior omitido · Esperando combate','Resultado anterior ignorado · Aguardando batalha','Ancien résultat ignoré · En attente du combat','Letztes Ergebnis ignoriert · Warte auf Kampf','Risultato precedente ignorato · In attesa della lotta','已忽略上次结果 · 等待对战']
 }
 const valid=PokeWindowReader.validBox
 function validate(c){
  return [500,1000,2000,4000].includes(c?.period)&&['auto','en','es'].includes(c.language)&&Array.isArray(c.regions)&&[1,3].includes(c.regions.length)&&c.regions.every(valid)&&sum(c.regions.map(r=>r[2]*r[3]))<10000
 }
 try{const c=JSON.parse(localStorage.getItem(pref));if(validate(c))config=c}catch{}
 function label(){
  const messages={
   off:['Tracking off','Lectura desactivada'],waiting:['Looking for PokeMMO','Buscando PokeMMO'],ok:['Reading PokeMMO','Leyendo PokeMMO'],
   'no-window':['Waiting for PokeMMO','Esperando a PokeMMO'],minimized:['Game minimized','Juego minimizado'],ambiguous:['Open only one game window','Abre solo una ventana del juego'],
   'capture-unavailable':['No readable game frame','Sin imagen legible del juego'],'ocr-unavailable':['Windows OCR unavailable','OCR de Windows no disponible'],
   busy:['Reader busy','Lector ocupado'],vision:['Stop PulseVision before tracking a battle.','Detén PulseVision antes de seguir un combate.'],empty:['Waiting for battle text','Esperando texto de combate']
  }
  if(hints[status])return (hints[status][locales.indexOf(state.language)]||hints[status][0])+(status==='retry'?' · '+failures+'/'+retries.length:'')
  return t(...(messages[status]||messages.off))
 }
 const mood=()=>!running&&status==='off'?'off':status==='ok'?'on':['empty','waiting','no-window','minimized','busy','retry','completed','unrecognized'].includes(status)?'wait':'error'
 function stop(next='off'){
  running=false;revision++;frameNumber++;clearTimeout(timer);controller?.abort();previous='';lastBars=[];status=next
  PokeWindowReader.release('battle')
 }
 function start(){
  if(!viaLauncher)return
  stop()
  if(!PokeWindowReader.acquire('battle')){status='vision';toast(label());return}
  status='waiting';running=true;count=0;failures=0;firstLog=true
  poll(revision)
 }
 function readFrame(texts,doubles=false,tracking=false){
  const frame=++frameNumber
  const text=BRead.frameText(texts[0].slice(-8192))
  let events=BRead.fresh(previous,text).flatMap(line=>BRead.parse(line))
  if(text.trim())previous=text
  if(tracking){
   if(!text)status=texts[0].trim()?'unrecognized':'empty'
   // The battle log often contains the previous result when capture starts.
   // Keep it in the de-duplication baseline, never replay it into a new session.
   if(firstLog&&events.length){
    const end=events.findLastIndex(e=>e.kind==='end')
    if(end>=0){
     events=events.slice(end+1)
     lastBars=[]
     if(!events.length){status='completed';return []}
    }
    firstLog=false
   }else if(firstLog&&text){status='completed';return []}
  }
  if(doubles)lastBars=[]
  const moves=events.filter(e=>e.kind==='move')
  const lastMove=events.lastIndexOf(moves.at(-1))
  const ambiguous=moves.length>1||events.some((e,i)=>['start','end','switch','transform','barrier'].includes(e.kind)||e.kind==='turn'&&i>lastMove)
  const bars=[]
  let changed=0
  if(!doubles)for(let s=0;s<2;s++){
   const switches=events.filter(e=>e.kind==='switch'&&(e.side==null||e.side===s))
   // The opening send-out is the first reading, not a replacement. Record
   // that baseline once so an identical second frame produces no event.
   const opening=events[0]?.kind==='start'&&switches.length===1&&switches[0].name!=='out'
   if(switches.length&&!opening){
    // The battle log can show the change before the HP display updates.
    lastBars[s]=undefined
    continue
   }
   if(events.some(e=>e.kind==='start'))lastBars[s]=undefined
   const matches=[...(texts[s+1]||'').matchAll(/(?:^|[^\d.,])(\d{1,3}(?:[.,]\d{1,2})?)\s*%/g)]
   if(matches.length!==1)continue
   const value=Number(matches[0][1].replace(',','.'))
   if(value>100)continue
   const before=lastBars[s]
   lastBars[s]={value,frame}
   if(before?.value===value)continue
   changed++
   const logged=events.findLast(e=>['hp','loss','faint'].includes(e.kind)&&(e.side==null||e.side===s))
   if(logged?.kind==='faint'||logged?.kind==='hp'&&logged.side===s&&logged.name!=='delta'&&logged.value===value)continue
   // Keep the latest displayed HP even when its change cannot identify one action.
   const displayOnly=ambiguous||logged||before?.frame!==frame-1
   bars.push({kind:'hp',side:s,value,source:'bar',...(displayOnly?{evidence:false}:{})})
  }
  if(changed>1)for(const bar of bars)bar.evidence=false
  events.push(...bars)
  return events.map(e=>({...e,frame}))
 }
 async function poll(token){
  if(!running||token!==revision)return
  const request=new AbortController()
  controller=request
  const timeout=setTimeout(()=>request.abort(),6000)
  let delay=config.period,received=false
  try{
   const data=await PokeWindowReader.read('battle',config.language,config.regions,request.signal)
   if(token!==revision)return
   received=true;failures=0
   status=data.status
   if(status==='ok'){
    const events=readFrame(data.texts,BL.current.doubles,true)
    if(events.length)count+=BL.ingest(events)
   }else frameNumber++
  }catch{
   if(token!==revision)return
   // A transient loopback failure must not reset previous text or replay moves.
   // Invalidate HP pairing across the gap. Parsing issues are not network errors.
   frameNumber++;lastBars=[]
   if(received)stop('process')
   else if(failures<retries.length){delay=retries[failures++];status='retry'}
   else stop('offline')
  }
  finally{
   clearTimeout(timeout)
   if(controller===request)controller=null
   if(token===revision&&running)timer=setTimeout(()=>poll(token),delay)
   BL.refreshStatus()
  }
 }
 function settings(){
  const labels=[t('Left','Izquierda'),t('Top','Arriba'),t('Width','Ancho'),t('Height','Alto')]
  const titles=[t('Battle log','Registro de combate'),t('Your HP %','Tus PS %'),t('Opponent HP %','PS rivales %')]
  return `<div class="stack">
   ${card(`<div class="between">${heading('scope',t('Window capture','Captura de ventana'))}<span class="tag" data-bl-label>${label()}</span></div>
    <p>${t('Use the Windows launcher with one visible PokeMMO window. Show only battle messages in the game log. Minimized or unreadable windows pause readings. No desktop fallback, stored screenshots or game input.','Usa el lanzador de Windows con una ventana visible de PokeMMO. Muestra solo mensajes de combate. La lectura se pausa al minimizar o si no se puede leer. No se captura el escritorio, no se guardan imágenes ni se controla el juego.')}</p>
    <div class="two"><label class="field">${t('Read every','Frecuencia')}<select id="blPeriod">${[500,1000,2000,4000].map(n=>`<option value="${n}" ${n===config.period?'selected':''}>${n/1000} s</option>`).join('')}</select></label>
    <label class="field">${t('Game text','Texto del juego')}<select id="blLanguage">${['auto','en','es'].map((v,i)=>`<option value="${v}" ${v===config.language?'selected':''}>${[(state.language==='en'||state.language==='es'?t('App language','Idioma de la aplicación'):'Auto · English'),'English','Español'][i]}</option>`).join('')}</select></label></div>
    <label class="helpSwitch"><input id="blReadHp" type="checkbox" ${config.regions.length>1?'checked':''}>${t('Read both HP percentages in singles','Leer porcentajes de PS en individuales')}</label>
    <p>${t('Set each box as percentages of the game area. Measure left and top from its upper-left corner. Use a narrow box around battle lines. HP boxes need one printed percentage each. Bars alone cannot be measured.','Cada recuadro usa porcentajes del área de juego desde la esquina superior izquierda. Ajusta el primero a las líneas de combate. Los otros dos requieren un porcentaje de PS escrito. No se miden barras sin texto.')}</p>
    <div class="blSetup"><div id="blMap" class="blMap" aria-hidden="true"></div><div class="stack tight">${presets.map((r,i)=>`<div class="blRegion"><b>${i+1}. ${titles[i]}</b><div class="blFour">${labels.map((l,j)=>field(l,'blR'+i+j,(config.regions[i]||r)[j])).join('')}</div></div>`).join('')}</div></div>
    <div class="wrap">${viaLauncher&&!running?btn(t('Save calibration','Guardar calibración')+' + '+t('Start tracking','Iniciar lectura'),'blSaveTrack','scope','btn primary'):''}
     ${btn(t('Save calibration','Guardar calibración'),'blGeometry','check','btn')}
     ${btn(t('Reset boxes','Restablecer áreas'),'blDefaults','left','chip')}</div>`,'stack')}
    ${card(`<h2>${t('Privacy and accuracy','Privacidad y precisión')}</h2><p>${t('Capture starts only when you choose Start tracking and continues across PokePulse tabs. The reader processes selected regions locally. No images or chat are added to battle history. Corrections and tutorial playback never send game commands.','La captura empieza al pulsar Iniciar lectura y continúa entre pestañas de PokePulse. Las áreas se procesan localmente. No se añaden imágenes ni chats al historial. Las correcciones y el tutorial no envían órdenes al juego.')}</p><p>${t('Experimental. OCR may miss events, repeat old ones or misread names. Confirm the game rules before using live assistance in competitive play.','Experimental. El OCR puede omitir eventos, repetirlos o confundir nombres. Verifica las reglas del juego antes de usar ayuda en directo en partidas competitivas.')}</p>`,'stack tight')}
  </div>`
 }
 const read=()=>({period:+$('blPeriod').value,language:$('blLanguage').value,regions:presets.slice(0,$('blReadHp').checked?3:1).map((_,i)=>[0,1,2,3].map(j=>$('blR'+i+j).valueAsNumber))})
 function draw(){
  if(!$('blMap'))return
  const c=read()
  for(let i=1;i<3;i++)$('blR'+i+'0').closest('.blRegion').hidden=c.regions.length===1
  $('blMap').innerHTML=c.regions.map((r,i)=>valid(r)?`<span style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%">${i+1}</span>`:'').join('')
 }
 document.addEventListener('input',e=>{if(e.target.id?.startsWith('blR')&&$('blMap'))draw()})
 function saveRegions(reset,starting=false){
  const next=reset?{period:1000,language:'auto',regions:presets.slice(0,1)}:read()
  if(!validate(next)){toast(t('Use whole percentages inside the game window. Minimum width and height 2%.','Usa porcentajes enteros dentro de la ventana. Ancho y alto mínimos del 2%.'));return false}
  if(starting&&JSON.stringify(config)===JSON.stringify(next))return true
  stop();config=next;render()
  try{localStorage.setItem(pref,JSON.stringify(config));if(!starting)toast(t('Calibration saved. Start tracking when ready.','Calibración guardada. Inicia la lectura cuando quieras.'))}
  catch{toast(t('Calibration applies to this session only.','Calibración solo para esta sesión.'))}
  return true
 }
 if(typeof window.addEventListener==='function')window.addEventListener('pagehide',()=>stop())
 return {label,mood,settings,saveRegions,draw,start,stop,readFrame,validate,get running(){return running},get count(){return count}}
})()
