// Calibration and OCR preferences are scoped to the loaded character.
// Capture consent and the editable OCR draft live only in this page session.
const PulseVision=(()=>{
 const t=helpText
 const kinds={
  wild:['Wild encounters','Encuentros salvajes','Show wild encounter messages or the names in a horde.','Muestra los mensajes del encuentro o los nombres de la horda.'],
  market:['GTL listings','Anuncios del GTL','Select visible listings with the item names and prices.','Selecciona los anuncios visibles con los nombres y precios.'],
  box:['PC box','Caja del PC','Select visible Pokémon names. Open a summary to read details.','Selecciona los nombres visibles. Abre un resumen para leer detalles.'],
  summary:['Summary · IVs / EVs','Resumen · IV / EV','Include the species name and the labeled stats on the visible summary.','Incluye el nombre de la especie y las estadísticas del resumen visible.'],
  party:['Party','Equipo','Select the named slots in your party.','Selecciona las posiciones del equipo que muestran un nombre.'],
  town:['Town or route','Ciudad o ruta','Select the location name. Add the region when a route name is shared.','Selecciona el nombre del lugar. Añade la región si varias rutas tienen el mismo nombre.'],
  breeding:['Breeding','Crianza','Include one parent’s species, gender, and visible IVs.','Incluye la especie, el sexo y los IV visibles de uno de los padres.']
 }
 const states={
  off:['Ready','Listo'],
  reading:['Reading the selected area…','Leyendo el área seleccionada…'],
  ok:['Text ready to review','Texto listo para revisar'],
  counting:['Reading wild encounters','Leyendo encuentros salvajes'],
  empty:['No text found in this area','No se encontró texto en esta área'],
  'no-window':['Waiting for one visible PokeMMO window','Esperando una ventana visible de PokeMMO'],
  minimized:['Game minimized · reading paused','Juego minimizado · lectura en pausa'],
  ambiguous:['Open only one PokeMMO window','Abre una sola ventana de PokeMMO'],
  'capture-unavailable':['The game area could not be read','No se pudo leer el área de juego'],
  'ocr-unavailable':['The selected Windows OCR language is unavailable','El idioma de OCR elegido no está disponible en Windows'],
  busy:['The reader is busy · try again shortly','Lector ocupado · vuelve a intentarlo en breve'],
  offline:['Capture unavailable · reopen PokePulse.exe','Captura no disponible · vuelve a abrir PokePulse.exe']
 }
 const rates=[1000,2000,4000,8000]
 const languages=['auto','en','es']
 const limit=8192
 const isKind=k=>Object.hasOwn(kinds,k)
 let profile=state.v2
 let selected,mode='',status='off',notice='',draft='',latest='',edited=false
 let revision=0,timer,controller,drag,stable=0
 function confidence(){
  if(edited&&draft)return t('Edited text · check values','Texto editado · revisa los datos')
  if(!draft)return t('May contain OCR errors','Puede contener errores de OCR')
  return stable>=2?t('Repeated match · verify values','Coincidencia repetida · verifica los datos'):t('Unconfirmed scan','Lectura sin confirmar')
 }
 const root=()=>$('pulseVision')
 const valid=r=>PokeWindowReader.validBox(r)&&r[2]*r[3]<=7500
 function config(){
  const saved=state.v2?.vision
  return {
   kind:isKind(saved?.kind)?saved.kind:'wild',
   language:languages.includes(saved?.language)?saved.language:'auto',
   period:rates.includes(saved?.period)?saved.period:4000,
   regions:Object.fromEntries(Object.keys(kinds).flatMap(k=>valid(saved?.regions?.[k])?[[k,saved.regions[k]]]:[]))
  }
 }
 function persist(kind,language,period,region){
  state.v2??={}
  profile=state.v2
  state.v2.vision={kind,language,period,regions:{...config().regions,[kind]:region}}
  save()
 }
 const type=()=>selected??config().kind
 const label=k=>t(...kinds[k].slice(0,2))
 const openLabel=()=>t('Review in','Revisar en')+' '+({wild:'ShinyLens',market:'MarketLens',box:'BoxLens',summary:'BoxLens',party:'BoxLens',town:'Journey',breeding:'BreedingLens'}[type()])
 const button=(k,text,style='chip',attrs='')=>`<button type="button" class="${style}" data-vision="${k}" ${attrs}>${text}</button>`
 const option=(value,text,active)=>`<option value="${value}" ${active===value?'selected':''}>${text}</option>`
 const box=r=>valid(r)?`<span class="visionCrop" style="left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%"></span>`:''
 function view(){
  checkProfile()
  const c=config(),k=type(),r=c.regions[k]||[]
  const coordinates=[t('Left %','Izquierda %'),t('Top %','Arriba %'),t('Width %','Ancho %'),t('Height %','Alto %')]
  const locked=mode?'disabled':''
  return `<div id="pulseVision" class="stack" translate="no">
   ${title('PulseVision',t('Read visible PokeMMO text into your companion tools.','Lee el texto visible de PokeMMO para usarlo en tus herramientas.'))}
   ${card(`<div class="between">
    ${heading('scope',t('PokeMMO window','Ventana de PokeMMO'))}
    <span id="pvStatus" class="tag" role="status">${statusText()}</span>
   </div>
   <p>${viaLauncher?t('Only the selected part of the game window reaches Windows OCR. Images are discarded. Hide chat and private details before scanning.','El OCR de Windows solo procesa la parte seleccionada de la ventana del juego. Las imágenes se descartan. Oculta el chat y los datos privados antes de leer.'):t('Open PokePulse.exe to scan your game window. You can paste text below in this browser.','Abre PokePulse.exe para leer la ventana del juego. Aquí puedes pegar texto.')}</p>
   <label class="field">${t('Screen to read','Pantalla para leer')}
    <select id="pvKind" ${locked}>${Object.keys(kinds).map(value=>option(value,label(value),k)).join('')}</select>
   </label>
   <p>${t(...kinds[k].slice(2))}</p>
   ${viaLauncher?`<div class="visionCalibration">
    <div class="stack tight">
     <div id="pvMap" class="visionMap" aria-hidden="true">${box(r)}</div>
     <small>${t('Drag to select on this diagram. Use percentages of the game area, excluding the title bar.','Arrastra para marcar el área en el diagrama. Usa porcentajes del área de juego, sin la barra de título.')}</small>
    </div>
    <div class="stack">
     <div class="visionCoordinates">${coordinates.map((name,i)=>`<label class="field">${name}<input id="pvRegion${i}" type="number" value="${r[i]??''}" min="${i<2?0:2}" max="100" step="1" ${locked}></label>`).join('')}</div>
     <div class="two">
      <label class="field">${t('Game text language','Idioma del texto del juego')}
       <select id="pvLanguage" ${locked}>${languages.map((value,i)=>option(value,[(state.language==='en'||state.language==='es'?t('App language','Idioma de la aplicación'):'Auto · English'),'English','Español'][i],c.language)).join('')}</select>
      </label>
      <label class="field">${t('Repeat every','Intervalo de lectura')}
       <select id="pvPeriod" ${locked}>${rates.map(value=>option(value,`${value/1000} s`,c.period)).join('')}</select>
      </label>
     </div>
    </div>
   </div>
   <div class="wrap">
    ${mode?button('stop',t('Stop scanning','Detener lectura'),'btn primary'):button('once',t('Scan once','Leer una vez'),'btn primary')+
     button('review',t('Start repeated scans','Iniciar lectura continua'))+
     button('calibrate',t('Save calibration','Guardar calibración'))}
   </div>
   ${k==='wild'?`<div class="visionWild">
    <p>${t('Auto-count sends recognized wild encounters directly to ShinyLens. It keeps reading when you switch PokePulse tabs, until you stop it. Use review to check names and horde size first.','El conteo automático envía los encuentros salvajes reconocidos a ShinyLens. Sigue leyendo al cambiar de pestaña de PokePulse, hasta que lo detengas. Usa la revisión para verificar nombres y tamaño de la horda.')}</p>
    ${!mode?button('wild',t('Start auto-counting','Iniciar conteo automático')):''}
   </div>`:''}`:''}`,'stack')}
   ${card(`<div class="between">${heading('book',t('Review game text','Revisar texto del juego'))}
    <span id="pvConfidence" class="tag">${confidence()}</span>
   </div>
   <label class="field">${t('Check the text against the game, or paste your own.','Comprueba el texto con el juego o pega el tuyo.')}
    <textarea id="pvDraft" rows="8" maxlength="${limit}" ${mode==='wild'?'readonly':''}>${esc(draft)}</textarea>
   </label>
   <div class="wrap">
    ${button('import',openLabel(),'btn primary','id="pvImport"'+(!draft.trim()||mode==='wild'?' disabled':''))}
    ${button('latest',t('Use latest scan','Usar última lectura'),'chip','id="pvLatest"'+(!edited||!latest||mode==='wild'?' hidden':''))}
    ${button('clear',t('Clear text','Borrar texto'),'chip','id="pvClear"'+(!draft||mode==='wild'?' disabled':''))}
   </div>
   <p id="pvNotice" class="visionNotice" role="status" ${notice?'':'hidden'}>${esc(notice)}</p>`,'stack')}
  </div>`
 }
 const statusText=()=>t(...states[status])
 function sync(){
  if(!root())return
  const message=$('pvStatus')
  if($('pvConfidence'))$('pvConfidence').textContent=confidence()
  if(message.textContent!==statusText())message.textContent=statusText()
  $('pvNotice').textContent=notice
  $('pvNotice').hidden=!notice
  const field=$('pvDraft')
  if(field.value!==draft)field.value=draft
  $('pvImport').disabled=!draft.trim()||mode==='wild'
  $('pvLatest').hidden=!edited||!latest||mode==='wild'
  $('pvClear').disabled=!draft||mode==='wild'
 }
 function redraw(){
  const panel=root()
  if(panel)panel.outerHTML=view()
 }
 function stop(next='off'){
  const active=mode
  mode='';revision++;clearTimeout(timer);controller?.abort();controller=null
  if(active)PokeWindowReader.release('vision')
  if(active==='wild'){draft='';latest='';edited=false}
  status=next
 }
 function checkProfile(){
  if(profile===state.v2)return
  stop()
  profile=state.v2
  selected=undefined;notice='';draft='';latest='';edited=false;stable=0;drag=null
 }
 function mounted(){
  checkProfile()
  if(!root()&&mode&&mode!=='wild')stop()
 }
 const readBox=()=>[0,1,2,3].map(i=>$('pvRegion'+i).valueAsNumber)
 function calibration(){
  const region=readBox(),language=$('pvLanguage').value,period=Number($('pvPeriod').value)
  if(!valid(region)||!languages.includes(language)||!rates.includes(period)){
   notice=t('Enter a box within the game area. Use whole percentages, at least 2% wide and high, covering up to 75% of the window.','Marca un recuadro dentro del área de juego. Usa porcentajes enteros, al menos un 2% de ancho y alto, hasta el 75% de la ventana.')
   sync()
   return null
  }
  return {region,language,period,kind:type()}
 }
 function start(next){
  if(!viaLauncher||mode||(next==='wild'&&type()!=='wild'))return
  if(next==='wild'&&edited&&draft.trim()){
   notice=t('Review or clear your edited text before starting auto-count.','Revisa o borra el texto editado antes de iniciar el conteo automático.')
   return sync()
  }
  const c=calibration()
  if(!c)return
  if(!PokeWindowReader.acquire('vision')){
   notice=t('Stop BattleLens tracking before starting PulseVision.','Detén el seguimiento de BattleLens antes de iniciar PulseVision.')
   return sync()
  }
  persist(c.kind,c.language,c.period,c.region)
  if(next==='wild')ShinyLens.resetReader()
  latest=''
  if(!edited||!draft.trim()){draft='';edited=false}
  stable=0;mode=next;status='reading';notice=''
  render()
  void poll(++revision,c)
 }
 async function poll(token,c){
  if(!mode||token!==revision)return
  const request=new AbortController()
  controller=request
  const timeout=setTimeout(()=>request.abort(),6000)
  try{
   const result=await PokeWindowReader.read('vision',c.language,[c.region],request.signal)
   if(token!==revision)return
   status=result.status
   if(status==='ok'){
    const next=result.texts[0].slice(0,limit).trim()
    stable=next&&next===latest?stable+1:1
    latest=next
    if(!edited)draft=latest
    if(mode==='wild')ShinyLens.ingest(latest,'wild',true)
    status=latest?(mode==='wild'?'counting':'ok'):'empty'
   }else{
    stable=0
    if(mode==='wild')ShinyLens.interruptReader()
   }
  }catch{
   if(token===revision)status='offline'
  }finally{
   clearTimeout(timeout)
   if(token===revision){
    controller=null
    if(mode==='once'||status==='offline'||status==='ocr-unavailable'){
     stop(status)
     render()
    }else{
     sync()
     timer=setTimeout(()=>poll(token,c),c.period)
    }
   }
  }
 }
 function review(){
  if(!draft.trim()||mode==='wild')return
  const k=type()
  const [name,module]={
   wild:['ShinyLens',ShinyLens],market:['MarketLens',MarketLens],box:['BoxLens',BoxLens],
   summary:['BoxLens',BoxLens],party:['BoxLens',BoxLens],town:['Journey',Journey],breeding:['BreedingLens',BreedingLens]
  }[k]
  if(module.ingest(draft.trim(),k)){
   if(mode)stop()
   draft='';latest='';edited=false;notice=''
   if(page!==name)go(name)
  }else{
   notice=t('No usable data was found for this screen. Check the text or select a different screen.','No se encontraron datos utilizables para esta pantalla. Revisa el texto o elige otra pantalla.')
   sync()
  }
 }
 function changedBox(){
  $('pvMap').innerHTML=box(readBox())
 }
 document.addEventListener('click',e=>{
  const target=e.target.closest('#pulseVision [data-vision]')
  if(!target||target.disabled)return
  switch(target.dataset.vision){
   case 'stop':stop();return render()
   case 'once':case 'review':case 'wild':return start(target.dataset.vision)
   case 'calibrate':{
    const c=calibration()
    if(c){persist(c.kind,c.language,c.period,c.region);notice=t('Calibration saved.','Calibración guardada.');sync()}
    return
   }
   case 'import':return review()
   case 'latest':draft=latest;edited=false;notice='';return sync()
   case 'clear':draft='';latest='';edited=true;notice='';return sync()
  }
 })
 document.addEventListener('input',e=>{
  if(e.target.id==='pvDraft'){draft=e.target.value.slice(0,limit);edited=true;notice='';sync()}
  if(e.target.id?.startsWith('pvRegion'))changedBox()
 })
 document.addEventListener('change',e=>{
  if(e.target.id==='pvKind'&&!mode&&isKind(e.target.value)){
   selected=e.target.value;draft='';latest='';edited=false;notice='';status='off'
   redraw()
  }
 })
 const coords=(e,r)=>[Math.round((e.clientX-r.left)*100/r.width),Math.round((e.clientY-r.top)*100/r.height)].map(n=>Math.max(0,Math.min(100,n)))
 document.addEventListener('pointerdown',e=>{
  const map=e.target.closest('#pvMap')
  if(!map||mode||e.button!==0||drag)return
  const bounds=map.getBoundingClientRect()
  drag={id:e.pointerId,bounds,point:coords(e,bounds)}
  map.setPointerCapture(e.pointerId)
 })
 document.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const [x,y]=coords(e,drag.bounds),[a,b]=drag.point
  const rect=[Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b)]
  if(!valid(rect))return
  rect.forEach((value,i)=>{$('pvRegion'+i).value=value})
  changedBox()
 })
 const endDrag=e=>{if(e.pointerId===drag?.id)drag=null}
 document.addEventListener('pointerup',endDrag)
 document.addEventListener('pointercancel',endDrag)
 document.addEventListener('lostpointercapture',endDrag)
 if(typeof window.addEventListener==='function')window.addEventListener('pagehide',()=>{stop();draft='';latest='';edited=false})
 return {view,mounted,stop,get counting(){return mode==='wild'},get running(){return mode==='wild'||(page==='PulseVision'&&!!mode)}}
})()
