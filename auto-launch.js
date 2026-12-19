// Device-wide launch settings live in the Windows launcher, outside browser backups.
const AutoLaunch=(()=>{
 const t=helpText
 const options={
  enabled:['Open PokePulse when PokeMMO starts','Abrir PokePulse al iniciar PokeMMO'],
  closeWithGame:['Close the automatically opened window when PokeMMO exits','Cerrar la ventana abierta automáticamente al salir de PokeMMO'],
  startMinimized:['Start minimized','Iniciar minimizado'],
  openBattleLens:['Open BattleLens on automatic launch','Abrir BattleLens con el inicio automático'],
  preventDuplicates:['Skip automatic launch if PokePulse is already open','Omitir el inicio automático si PokePulse ya está abierto']
 }
 const fields=Object.keys(options),isWindowsLauncher=launcherRoute==='pokepulse'
 const defaults={enabled:false,closeWithGame:false,startMinimized:false,openBattleLens:false,preventDuplicates:true}
 let settings=defaults,status=isWindowsLauncher?'checking':'unsupported',busy=false,started=false
 const messages={
  checking:['Checking the Windows launcher…','Comprobando el iniciador de Windows…'],
  unsupported:['Open PokePulse.exe from the current Windows package to change these options.','Abre PokePulse.exe del paquete actual de Windows para cambiar estas opciones.'],
  offline:['Launcher unavailable. Reopen PokePulse.exe or try again.','No se puede conectar al iniciador. Vuelve a abrir PokePulse.exe o inténtalo de nuevo.'],
  saving:['Saving on this device…','Guardando en este dispositivo…'],
  saveError:['Windows could not confirm the change. Try again to reload these settings.','Windows no pudo confirmar el cambio. Reintenta para volver a cargar estos ajustes.'],
  on:['Automatic launch is on.','El inicio automático está activado.'],
  off:['Automatic launch is off.','El inicio automático está desactivado.']
 }
 const id=key=>'autoLaunch-'+key
 const message=()=>t(...messages[status==='ready'?settings.enabled?'on':'off':status])
 const canEdit=()=>status==='ready'&&!busy
 const canRetry=()=>status==='offline'||status==='saveError'
 function cardHTML(){
  return card(`<div class="stack tight" translate="no">
   ${heading('clock',t('Start with PokeMMO','Iniciar con PokeMMO'))}
   <p id="autoLaunch-details">${t('Turning this on starts a local watcher at Windows sign-in for your account. It checks for PokeMMO and keeps these options on this device.','Al activar esta opción, un proceso local se ejecuta al iniciar sesión en Windows con tu cuenta. Detecta PokeMMO y guarda estas opciones en este dispositivo.')}</p>
   ${fields.map(key=>`<label class="helpSwitch"><input type="checkbox" id="${id(key)}" data-auto-launch="${key}" ${settings[key]?'checked':''} ${canEdit()?'':'disabled'} ${key==='enabled'?'aria-describedby="autoLaunch-details"':''}>${t(...options[key])}</label>`).join('')}
   <small id="autoLaunch-status" role="status">${message()}</small>
   <div id="autoLaunch-retryRow" ${canRetry()?'':'hidden'}><button type="button" id="autoLaunch-retry" class="chip">${t('Try again','Reintentar')}</button></div>
   <p>${typeof uiExtra==='function'?uiExtra(53):t('Screen reading starts only when you enable it.','La lectura de pantalla de BattleLens solo comienza al pulsar Iniciar lectura.')}</p>
  </div>`,'stack tight')
 }
 function refresh(){
  const note=$('autoLaunch-status')
  if(!note)return
  note.textContent=message()
  $('autoLaunch-retryRow').hidden=!canRetry()
  for(const key of fields){
   const input=$(id(key))
   input.checked=settings[key]
   input.disabled=!canEdit()
  }
 }
 async function request(key,value){
  if(!isWindowsLauncher||busy||(key!==undefined&&(!canEdit()||!Object.hasOwn(options,key)||typeof value!=='boolean')))return
  const write=key!==undefined
  busy=true
  status=write?'saving':'checking'
  refresh()
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),4500)
  try{
   const response=await fetch('./auto-launch',{
    method:write?'POST':'GET',mode:'same-origin',credentials:'omit',cache:'no-store',referrerPolicy:'same-origin',redirect:'error',signal:abort.signal,
    ...(write?{headers:{'X-PokePulse-Startup':key+'='+Number(value)}}:{})
   })
   if(response.status===404){settings=defaults;status='unsupported';return}
   if(!response.ok)throw Error('launcher')
   const data=await response.json()
   if(data?.supported!==true||!fields.every(field=>typeof data[field]==='boolean'))throw Error('invalid settings')
   settings=data
   status='ready'
  }catch{status=write?'saveError':'offline'}
  finally{clearTimeout(timeout);busy=false;refresh()}
 }

 // A nonce titles this one desktop window while the launcher establishes ownership.
 // A history-state marker keeps the edit guard on reloads without reusing the nonce.
 const hash=isWindowsLauncher?location.hash:''
 const launch=/^#startup=([0-9a-f]{32})&battle=([01])$/.exec(hash)
 const openBattle=launch?.[2]==='1'||hash==='#battle'
 const autoWindow=!!launch||(isWindowsLauncher&&typeof history!=='undefined'&&history.state?.pokePulseAutoWindow===true)
 if(launch){
  const title=document.title
  document.title='PokePulse Startup '+launch[1]
  setTimeout(()=>{document.title=title},20000)
 }
 if((launch||openBattle)&&typeof history!=='undefined'){
  history.replaceState({...history.state,...(autoWindow?{pokePulseAutoWindow:true}:{})},'',location.pathname+location.search)
 }
 function protectEdits(){
  const edited=new Set()
  const remember=e=>{
   for(const field of edited)if(!field.isConnected)edited.delete(field)
   const field=e.target
   if(e.isTrusted&&field.matches?.('input:not(#search):not([data-auto-launch]), select, textarea, [contenteditable="true"]'))edited.add(field)
  }
  document.addEventListener('input',remember,true)
  document.addEventListener('change',remember,true)
  const dirty=()=>{
   if(window.pokePulseImportComplete)return false
   const battle=BL.current
   const unsavedBattle=battle?.dirty&&!battle.sample&&!battle.saved
   const editedField=[...edited].some(field=>field.isConnected&&!field.closest('dialog:not([open])'))
   return !!(unsavedBattle||editedField)
  }
  if(window.pokePulseDesktop)window.pokePulseCanClose=()=>!dirty()||confirm(uiExtra('Close this window with unsaved changes?'))
  window.addEventListener('beforeunload',e=>{
   if(!dirty())return
   e.preventDefault()
   e.returnValue=true
  })
 }
 function start(){
  if(started||!isWindowsLauncher)return false
  started=true
  document.addEventListener('change',e=>{
   const key=e.target.dataset?.autoLaunch
   if(e.isTrusted&&key&&e.target===$(id(key)))request(key,e.target.checked)
  })
  document.addEventListener('click',e=>{
   if(e.target.id==='autoLaunch-retry'&&canRetry())request()
  })
  window.addEventListener('focus',()=>{if($('autoLaunch-status')&&status!=='unsupported')request()})
  if(autoWindow||window.pokePulseDesktop)protectEdits()
  if(openBattle){BL.restoreTab('live');go('BattleLens')}
  request()
  return autoWindow||openBattle
 }
 return {card:cardHTML,start}
})()
