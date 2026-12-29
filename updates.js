// A release can only come from the public PokePulse repository.
const appVersion='V2.4'
const channel='tntkachingg/PokePulse'
const releasesURL='https://github.com/'+channel+'/releases/'
const latestURL='https://api.github.com/repos/'+channel+'/releases/latest'
const oneDay=86400000
const launcherRoute=typeof location!=='undefined'&&location.origin==='http://127.0.0.1:50665'?
 /^\/(pokepulse|project065)\/[0-9a-f]{32}\/$/.exec(location.pathname)?.[1]:null
const viaLauncher=!!launcherRoute
const windowsZIPs={portable:'PokePulse-Portable.zip',windows:'PokePulse-Windows.zip'}
const releaseNotes={
 'V2.4':[
  ['Open Team Vault in Team planner to save teams in folders, restore revisions and share PP-T1 codes.','Abre la Bóveda de equipos en el Planificador para guardar equipos en carpetas, restaurar versiones y compartir códigos PP-T1.'],
  ['Review move sources and team ratings. Build this team checks BoxLens for Pokémon you already own.','Revisa el origen de los movimientos y las puntuaciones del equipo. Consulta en BoxLens qué Pokémon ya tienes para formarlo.'],
  ['Plan catches in DexLens, gym runs in RouteLens and EVs and levels in TrainingLens. Find all three in Lens Gallery.','Planifica capturas con DexLens, gimnasios con RouteLens y EV y niveles con TrainingLens. Encontrarás los tres en la Galería Lens.'],
  ['Review battle history, compare earnings in FarmLens and see your recap when you end a session.','Revisa el historial de combates, compara ganancias en FarmLens y consulta el resumen al terminar una sesión.']
 ],
 'V2.3':[
  ['Choose PokeMMO.exe in Settings and use Play PokeMMO from your Dashboard. The path stays on this PC.','Elige PokeMMO.exe en Ajustes y usa Jugar a PokeMMO desde el Panel. La ruta queda en este equipo.'],
  ['Search Legal & FAQ in all seven languages for privacy answers, game rules and source links.','Busca en Aviso legal y preguntas frecuentes en los siete idiomas para consultar la privacidad, las reglas y el código fuente.'],
  ['BattleLens is now in Lens Gallery and recovers from temporary connection problems. After a launcher restart, verify an update without downloading it again.','BattleLens ahora está en Galería Lens y se recupera de fallos temporales de conexión. Tras reiniciar el lanzador, comprueba la actualización sin volver a descargarla.'],
  ['Try a 30-second local preview of live PokeMMO activity in Settings → Discord Rich Presence.','Prueba la vista previa local de 30 segundos en Ajustes → Discord Rich Presence.'],
  ['Choose activity and location independently. Both are off by default. Only recognized labels are shared.','Activa la actividad y la ubicación por separado. Ambas están desactivadas de inicio. Solo se comparten etiquetas reconocidas.'],
  ['Live activity can share a game-window scan with BattleLens or PulseVision.','La actividad puede usar la misma captura de PokeMMO que BattleLens o PulseVision.']
 ],
 'V2.2.1':[
  ['Use Report a bug below Settings to open a public thread on GitHub.','Usa Informar de un error debajo de Ajustes para abrir un hilo público en GitHub.'],
  ['Improved update recovery, character backups and sound preferences.','Mejoramos la recuperación de actualizaciones, las copias de personajes y las preferencias de sonido.'],
  ['Fixed battle estimates, encounter tracking, item valuations and navigation.','Corregimos las estimaciones de combate, el conteo de encuentros, las valoraciones y la navegación.']
 ],
 'V2.2':[
  ["PokePulse now runs in its own Windows window. Use Settings → Sounds to customize audio.","PokePulse ahora tiene su propia ventana de Windows. Personaliza el audio en Ajustes → Sonidos."],
  ['Reload the installed update without downloading the same files again.','Vuelve a cargar la actualización instalada sin descargar de nuevo los mismos archivos.'],
  ['Choose a tutorial or jump to a chapter.','Elige un tutorial o salta a un capítulo.'],
  ['Five new interface languages are available in Settings.','Hay cinco nuevos idiomas de interfaz en Ajustes.']
 ],
 'V2.1':[
  ['Select a sidebar heading to hide or show its links.','Selecciona un encabezado de la barra lateral para ocultar o mostrar sus enlaces.'],
  ['Each character remembers which sections you closed. Settings and updates always stay available.','Cada personaje recuerda qué secciones cerraste. Ajustes y actualizaciones siguen disponibles.']
 ],
 'V2.0':[
  ['Set up your dashboard, profiles and compact overlay.','Personaliza el panel, los perfiles y la ventana flotante.'],
  ['Track hunts, boxes, breeding costs, prices and routes with the new tools.','Registra búsquedas, cajas, costes de crianza, precios y rutas.'],
  ['Try BattleLens strategy and replay, or open Journey for maps and objectives.','Prueba las estrategias y repeticiones de BattleLens o consulta mapas y objetivos en Viaje.'],
  ['Search locations and open nearby landmarks from the Wiki.','Busca ubicaciones y abre lugares cercanos desde la Wiki.'],
  ['Windows startup and PulseVision are optional. Check recognition before relying on it.','El inicio con Windows y PulseVision son opcionales. Verifica el texto reconocido antes de usarlo.']
 ],
 'V1.3.1':[
  ['Search Locations for routes, landmarks, encounters and item sources.','Busca rutas, lugares, encuentros y objetos en Ubicaciones.'],
  ['Select a place in the Wiki to see the surrounding area.','Elige un lugar en la Wiki para ver sus alrededores.'],
  ['Windows can open PokePulse with PokeMMO. Turn it on in Settings.','Windows puede abrir PokePulse con PokeMMO. Actívalo en Ajustes.']
 ],
 'V1.3':[
  ['BattleLens tracks turns and revealed information for both sides.','BattleLens registra los turnos y la información revelada de ambos lados.'],
  ['ThreatLens highlights team damage and suggests a response.','ThreatLens indica el daño al equipo y sugiere una respuesta.'],
  ['Find teammates with StratDex usage and type coverage.','Busca compañeros con los datos de uso de StratDex y la cobertura de tipos.'],
  ['Direct hits refine stat estimates and damage ranges until the battle ends.','Los golpes directos afinan las estadísticas y los rangos de daño hasta el fin del combate.'],
  ['Replay the tutorial to learn the BattleLens controls.','Repite el tutorial para conocer los controles de BattleLens.']
 ]
}
const runningVersionKey='pokepulse-last-running-version'
const lastVersionWithoutNotes='V1.2.1'
let showReleaseNotes=false
let updateBusy=false,installing=false,updateResult=null,updateError='',updateTicket=0
let packageInfo=null,installedUpdate='',installError='',startupCheckPending=false
let verification=null,verifying=false
const versionParts=s=>typeof s==='string'&&/^[Vv]?(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){1,2}$/.test(s)?s.replace(/^[Vv]/,'').split('.').map(Number):null
function newerVersion(tag,current=appVersion){
 const a=versionParts(tag),b=versionParts(current)
 if(!a||!b)return false
 for(let i=0;i<3;i++)if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)
 return false
}
const sameVersion=(a,b)=>!!versionParts(a)&&!!versionParts(b)&&!newerVersion(a,b)&&!newerVersion(b,a)
const currentNotes=releaseNotes[Object.keys(releaseNotes).find(tag=>sameVersion(tag,appVersion))]
function observeRunningVersion(info){
 try{
  const previous=localStorage.getItem(runningVersionKey)
  if(versionParts(previous)&&!newerVersion(appVersion,previous))return false
  // V1.2.1 didn't save its running version but kept its Windows install target.
  const attemptedHere=launcherRoute==='pokepulse'&&sameVersion(state.autoInstallAttempt,appVersion)
  const upgrading=(versionParts(previous)||attemptedHere)&&newerVersion(appVersion,lastVersionWithoutNotes)&&currentNotes
  if(upgrading&&launcherRoute==='pokepulse'){
   if(!info)return true
   if(!sameVersion(info.version,appVersion))return false
  }
  // Claim the notice once per profile without touching the user's saved data.
  localStorage.setItem(runningVersionKey,appVersion)
  if(upgrading){showReleaseNotes=true;refreshReleaseNotes()}
 }catch{/* A profile without storage has no upgrade history. */}
 return false
}
function refreshReleaseNotes(){
 if(!showReleaseNotes)return
 const view=$('view'),existing=$('releaseNotes')
 if(!view||existing?.lang===state.language)return
 existing?.remove()
 const t=helpText
 view.insertAdjacentHTML('afterbegin',`<section id="releaseNotes" class="card stack tight" style="max-width:640px;margin-block-end:16px" translate="no" lang="${esc(state.language||'en')}" aria-labelledby="releaseNotesTitle">
  <div class="between"><h2 id="releaseNotesTitle">${t('What’s new in','Novedades de')} PokePulse ${esc(appVersion)}</h2>
   <button type="button" class="chip" id="dismissReleaseNotes">${t('Dismiss','Cerrar')}</button></div>
  <ul style="margin:0;padding-inline-start:20px">${currentNotes.map(line=>`<li>${esc(t(...line))}</li>`).join('')}</ul>
 </section>`)
 $('dismissReleaseNotes')?.addEventListener('click',()=>{
  showReleaseNotes=false
  $('releaseNotes')?.remove()
  const heading=view.querySelector('h1')||view
  if(!heading.hasAttribute('tabindex'))heading.tabIndex=-1
  heading.focus({preventScroll:true})
 })
}
const installedVersion=()=>packageInfo?.version||appVersion
const pendingReload=()=>installedUpdate||(newerVersion(packageInfo?.version)?packageInfo.version:'')
function releaseData(r){
 if(!r||r.draft!==false||r.prerelease!==false||!versionParts(r.tag_name)||!Array.isArray(r.assets))throw Error('invalid')
 const tag=r.tag_name,files={}
 for(const name of ['PokePulse.html',windowsZIPs.portable,windowsZIPs.windows]){
  const url=releasesURL+'download/'+tag+'/'+name
  const f=r.assets.find(a=>a?.name===name&&a.state==='uploaded'&&a.browser_download_url===url&&
    Number.isSafeInteger(a.size)&&a.size>0&&a.size<=134217728&&/^sha256:[0-9a-f]{64}$/i.test(a.digest))
  if(f)files[name]={url,hash:f.digest.slice(7).toLowerCase(),size:f.size}
 }
 if(newerVersion(tag)&&!files['PokePulse.html']&&(!viaLauncher||!Object.keys(files).length))throw Error('incomplete')
 return {tag,files}
}
async function requestRelease(){
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),15000)
 try{
  const response=await fetch(latestURL,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:abort.signal})
  if(response.status===403||response.status===429)throw Error('limit')
  if(!response.ok)throw Error('offline')
  return releaseData(await response.json())
 }finally{clearTimeout(timeout)}
}
async function requestPackage(){
 if(launcherRoute==='project065')return {edition:'legacy'}
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),4000)
 try{
  const response=await fetch('./package',{method:'GET',credentials:'omit',cache:'no-store',referrerPolicy:'same-origin',redirect:'error',signal:abort.signal})
  if(response.status===404)return {edition:'legacy'}
  if(!response.ok)throw Error('launcher')
  const info=await response.json()
  if(!info||!['windows','portable'].includes(info.edition)||!versionParts(info.version))throw Error('launcher')
  const status=info.status??'idle'
  if(!['idle','installing','failed','locked','updated','recovery'].includes(status))throw Error('launcher')
  return {edition:info.edition,version:info.version,status}
 }finally{clearTimeout(timeout)}
}
// Another open window may have saved a team or a timer during the download.
// Merge just the changed updater fields with the latest browser record.
function saveUpdateFields(...keys){
 try{
  const raw=localStorage.getItem((typeof profileKey==='string'?profileKey:'project065-v1'))
  if(!raw)return save()
  const saved=JSON.parse(raw)
  if(!saved||typeof saved!=='object'||Array.isArray(saved))return
  for(const key of keys)saved[key]=state[key]
  localStorage.setItem((typeof profileKey==='string'?profileKey:'project065-v1'),JSON.stringify(saved))
  if(typeof lastLocalState==='string'){
   const baseline=JSON.parse(lastLocalState)
   for(const key of keys)baseline[key]=state[key]
   lastLocalState=JSON.stringify(baseline)
  }
 }catch{canSave=false}
}
// The top edge of the button sits at y=108. Only the paws overlap it.
// Inline paths let the sidebar and Settings share the art without SVG IDs.
const peekingFurret=`<span class="furretPeek" aria-hidden="true">
<svg class="updateFurret" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 216 126" focusable="false">
 <g stroke="#302126" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round">
  <path stroke="none" fill="#ad7453" d="M36 108 Q28 81 43 56 C28 45 15 30 5 12 Q1 3 14 6 Q50 10 72 23 Q108 9 144 23 Q166 10 202 6 Q215 3 211 12 C201 30 188 45 173 56 Q188 81 180 108"/>
  <path stroke="none" fill="#ffe5ad" d="M39 13 Q48 16 57 19 Q42 25 36 47 L26 37 Q30 23 39 13Z M177 13 Q168 16 159 19 Q174 25 180 47 L190 37 Q186 23 177 13Z"/>
  <path stroke="none" fill="#fff0cf" d="M39 108 C30 75 50 48 74 44 C88 41 95 46 108 46 C121 46 128 41 142 44 C166 48 186 75 177 108Z"/>
  <path stroke="none" fill="#ffbb95" d="M58 89 A10 6 0 1 0 78 89 A10 6 0 1 0 58 89Z M138 89 A10 6 0 1 0 158 89 A10 6 0 1 0 138 89Z"/>
  <path stroke="none" fill="#8d553e" d="M43 65 Q46 60 50 64 L61 75 Q63 81 56 79 L43 73 Q39 70 43 65Z M39 83 Q40 78 46 80 L56 87 Q59 93 52 92 L41 90 Q36 88 39 83Z M173 65 Q170 60 166 64 L155 75 Q153 81 160 79 L173 73 Q177 70 173 65Z M177 83 Q176 78 170 80 L160 87 Q157 93 164 92 L175 90 Q180 88 177 83Z"/>
  <path fill="none" d="M36 108 Q28 81 43 56 C28 45 15 30 5 12 Q1 3 14 6 Q50 10 72 23 Q108 9 144 23 Q166 10 202 6 Q215 3 211 12 C201 30 188 45 173 56 Q188 81 180 108"/>
  <path stroke="none" fill="#281e22" d="M70 70 A8 8.5 0 1 0 86 70 A8 8.5 0 1 0 70 70Z M130 70 A8 8.5 0 1 0 146 70 A8 8.5 0 1 0 130 70Z M103 77 Q102 73 108 73 Q114 73 113 77 L110 80 Q108 82 106 80Z"/>
  <path stroke="none" fill="#fff" d="M74 67 A2 2 0 1 0 78 67 A2 2 0 1 0 74 67Z M134 67 A2 2 0 1 0 138 67 A2 2 0 1 0 134 67Z"/>
  <path fill="none" stroke-width="4.6" d="M108 78 L108 82 M94 82 C95 90 105 90 108 82 C111 90 121 90 122 82"/>
  <path stroke="none" fill="#201726" opacity=".15" d="M27 112 Q28 100 49 100 Q70 100 70 113 Q70 125 49 125 Q27 125 27 112Z M146 112 Q146 100 167 100 Q188 100 189 113 Q189 125 167 125 Q146 125 146 112Z"/>
  <path fill="#fff1d5" d="M31 108 C31 93 65 91 66 107 C67 122 30 124 31 108Z M185 108 C185 93 151 91 150 107 C149 122 186 124 185 108Z"/>
  <path stroke="none" fill="#eac9a2" d="M35 108 Q49 117 63 106 C64 118 35 120 35 108Z M181 108 Q167 117 153 106 C152 118 181 120 181 108Z"/>
 </g>
</svg></span>`
function updatePrompt(id){
 return `<button id="${id}" type="button" class="updatePrompt" data-act="viewUpdate" translate="no" hidden></button>`
}
function updatesCard(){
 const t=helpText
 return card(`${updatePrompt('settingsUpdate')}<div class="between"><h2>${t('Updates','Actualizaciones')} · ${appVersion}</h2>
  ${btn(t('Check for updates','Buscar actualizaciones'),'checkUpdates','update','btn')}</div>
  <label class="helpSwitch"><input id="updateAlerts" type="checkbox" role="switch" ${state.updateAlerts!==false?'checked':''}>${t('Alert me in the app when an update is available','Avisarme en la aplicación cuando haya una actualización')}</label>
  ${viaLauncher&&packageInfo?.edition!=='legacy'?`<label class="helpSwitch"><input id="updateAutoInstall" type="checkbox" role="switch" ${state.autoInstall!==false?'checked':''}>${t('Install Windows updates automatically when alerts are on','Instalar actualizaciones de Windows automáticamente cuando los avisos estén activos')}</label>`:''}
  <p>${t('With alerts on, PokePulse checks GitHub at every startup and daily while open.','Con los avisos activados, PokePulse consulta GitHub en cada inicio y a diario mientras está abierto.')}</p>`,'stack tight')
}
function updateLink(file,label){
 return file?'<a class="btn" rel="noreferrer" download href="'+esc(file.url)+'">'+ic('down')+label+'</a>':''
}
function windowsUpdateLinks(files){
 const t=helpText
 return updateLink(files[windowsZIPs.portable],t('Portable Windows ZIP','ZIP portátil de Windows'))+
  updateLink(files[windowsZIPs.windows],t('Full Windows ZIP','ZIP completo de Windows'))
}
function packageUpdateFile(){
 return packageInfo?.version?updateResult?.files[windowsZIPs[packageInfo.edition]]:null
}
// A restart can drop a loopback connection. Never switch a launcher session
// to manual downloads because one probe timed out.
async function probeLauncher(first){
 let failure
 for(let i=0;i<3;i++){
  if(i)await new Promise(resolve=>setTimeout(resolve,400*i))
  try{return await (i===0&&first?first:requestPackage())}
  catch(e){failure=e}
 }
 throw failure
}
function installFailureText(){
 const t=helpText
 if(verification)return t('The launcher may have restarted during the update. Verify the installed version without downloading again. If it stays unavailable, save your work, close PokePulse and reopen PokePulse.exe from the same folder.','Es posible que el iniciador se haya reiniciado durante la actualización. Comprueba la versión instalada sin volver a descargarla. Si sigue sin responder, guarda tu trabajo, cierra PokePulse y abre PokePulse.exe desde la misma carpeta.')
 if(installError==='same')return t('The launcher still reports the earlier version. Save your work, close PokePulse and reopen PokePulse.exe before retrying.','El iniciador sigue indicando la versión anterior. Guarda tu trabajo, cierra PokePulse y vuelve a abrir PokePulse.exe antes de reintentar.')
 if(installError==='failed')return t('The launcher could not finish the update. Save your work and restart PokePulse before retrying.','El iniciador no pudo completar la actualización. Guarda tu trabajo y reinicia PokePulse antes de reintentar.')
 if(packageInfo?.status==='recovery')return t(
  'PokePulse could not restore every package file. Close the launcher and restore the previous installation from the retained .previous files or its Windows ZIP.',
  'PokePulse no pudo restaurar todos los archivos del paquete. Cierra el iniciador y restaura la instalación anterior desde los archivos .previous conservados o desde su ZIP de Windows.')
 return installError==='locked'?
  t('Windows is holding a package file open or the folder is read-only. Close WikiLens or other copies, check folder permissions, then retry. A verified download can be reused while this launcher stays open.','Windows mantiene abierto un archivo o la carpeta es de solo lectura. Cierra WikiLens u otras copias, revisa los permisos y vuelve a intentarlo. El iniciador abierto puede reutilizar la descarga verificada.'):
  t('The launcher declined the update request. Save your work, restart PokePulse and check for updates again.','El iniciador rechazó la solicitud de actualización. Guarda tu trabajo, reinicia PokePulse y busca actualizaciones de nuevo.')
}
function updateContent(){
 const t=helpText
 if(verifying)return '<p role="status">'+t('Verifying the installed version…','Comprobando la versión instalada…')+'</p>'
 if(verification)return '<p role="alert">'+installFailureText()+'</p>'+
  btn(t('Verify installed version','Comprobar versión instalada'),'verifyUpdate','check','btn primary')+
  btn(t('Export local backup','Exportar copia local'),'backup','down','chip')
 if(installing)return '<p role="status">'+t('Installing the Windows update. You can keep working in this tab.','Se está instalando la actualización de Windows. Puedes seguir trabajando en esta pestaña.')+'</p>'
 const reloadVersion=pendingReload()
 if(reloadVersion)return `<div class="row mint">${ic('check')}<b>PokePulse ${esc(reloadVersion)} ${t('is installed','está instalado')}</b></div>
  <p>${t('You can keep working here and use the update next time you launch. Save your work before reloading this tab.','Puedes seguir trabajando aquí y usar la actualización la próxima vez que abras la aplicación. Guarda tu trabajo antes de recargar esta pestaña.')}</p>
  ${btn(t('Reload now','Recargar ahora'),'reloadUpdate','update','btn primary')}
  ${btn(t('Keep working','Seguir trabajando'),'close','','btn')}`
 if(packageInfo?.edition==='legacy'){
  const files=updateResult?.files||{}
  const zipLinks=newerVersion(updateResult?.tag,'V1.2')?windowsUpdateLinks(files):''
  return `<p>${t('Upgrade your Windows launcher once to enable in-place updates. Export a local backup and close PokePulse. Once the old launcher exits, extract and open the ZIP for your Windows edition.','Actualiza el iniciador de Windows una vez para habilitar las actualizaciones directas. Exporta una copia local y cierra PokePulse. Cuando se cierre el iniciador anterior, extrae y abre el ZIP de tu edición de Windows.')}</p>
   ${zipLinks||`<a class="btn" rel="noreferrer" href="${releasesURL}latest">${ic('down')}${t('Get a Windows ZIP','Obtener un ZIP de Windows')}</a>`}
   ${btn(t('Export local backup','Exportar copia local'),'backup','down','chip')}`
 }
 if(updateBusy)return '<p role="status">'+t('Checking for a stable release.','Buscando una versión estable.')+'</p>'
 if(viaLauncher&&!packageInfo)return '<p role="alert">'+t('Cannot reach the Windows launcher. Reopen PokePulse.exe from your installation folder, then try again.','No se pudo conectar al iniciador de Windows. Abre PokePulse.exe desde tu carpeta de instalación y vuelve a intentarlo.')+'</p>'+btn(t('Try again','Reintentar'),'checkUpdates','update','btn')
 if(packageInfo?.status==='recovery')return '<p role="alert">'+installFailureText()+'</p>'+
  btn(t('Export local backup','Exportar copia local'),'backup','down','chip')
 if(updateError&&!updateResult){
  const message=updateError==='limit'?t('GitHub is limiting requests. Try again later.','GitHub está limitando las solicitudes. Inténtalo más tarde.'):
   updateError==='incomplete'?t('A release is still being uploaded. Please check again later.','Todavía se está publicando la versión. Inténtalo más tarde.'):
   t('Could not verify the latest release. Check your connection and try again.','No se pudo verificar la última versión. Comprueba tu conexión e inténtalo de nuevo.')
  return '<p role="alert">'+message+'</p>'+btn(t('Try again','Reintentar'),'checkUpdates','update','btn')
 }
 if(!updateResult&&installError)return '<p role="alert">'+installFailureText()+'</p>'+btn(t('Check for updates','Buscar actualizaciones'),'checkUpdates','update','btn')
 if(!updateResult)return ''
 const current=installedVersion()
 if(!newerVersion(updateResult.tag,current))return '<div class="row mint">'+ic('check')+'<b>'+t("You're up to date.",'Ya tienes la última versión.')+'</b></div><p>'+t('Installed','Instalada')+' · '+esc(current)+'</p>'
 const {tag,files}=updateResult
 const html=files['PokePulse.html']
 const zip=packageUpdateFile()
 if(viaLauncher&&!zip)return '<p role="alert">'+t('Your edition is missing from the release. Please check again when the upload finishes.','Falta tu edición en la publicación. Vuelve a comprobarla cuando termine la carga.')+'</p>'+btn(t('Try again','Reintentar'),'checkUpdates','update','btn')
 const instructions=zip?t('Install in this folder, then choose Reload now. Save unfinished work before reloading.','Instala en esta carpeta y pulsa Recargar ahora. Guarda tu trabajo antes de recargar.'):
  t('A standalone HTML page cannot install a Windows update. Download and open the new HTML or use PokePulse.exe for in-place updates. Export a backup before switching.','Un archivo HTML independiente no puede instalar actualizaciones de Windows. Descarga y abre el nuevo HTML o usa PokePulse.exe para actualizar la instalación. Exporta una copia antes de cambiar.')
 return `<div class="between"><span>${t('Installed','Instalada')} · ${esc(current)}</span><strong class="mint">${t('Available','Disponible')} · ${esc(tag)}</strong></div>
  ${installError?'<p role="alert">'+installFailureText()+'</p>':''}
  <p>${instructions}</p>
  ${zip?btn(installError?t('Retry installation','Reintentar instalación'):t('Install Windows update','Instalar actualización de Windows'),'installUpdate','update','btn primary'):
    updateLink(html,t('Download updated HTML','Descargar HTML actualizado'))+windowsUpdateLinks(files)}
  ${btn(t('Export local backup','Exportar copia local'),'backup','down','chip')}`
}
function updateDialog(){
 dialog(helpText('PokePulse updates','Actualizaciones de PokePulse'),'<div id="updateBody" translate="no" role="status" class="stack">'+updateContent()+'</div>')
}
function viewUpdate(){
 if(verification||installing||pendingReload()||packageInfo?.edition==='legacy'||Object.keys(updateResult?.files||{}).length)updateDialog()
 else return checkUpdates(true)
}
function refreshUpdates(){
 refreshReleaseNotes()
 if($('updateBody')&&$('modal')?.open)$('updateBody').innerHTML=updateContent()
 // Keep a previously verified notice visible when today's check fails offline.
 const tag=updateResult?.tag||state.availableTag
 const t=helpText
 const reloadVersion=pendingReload()
 let message='',prompt=''
 if(verification){
  message=t('Verify the installed version of PokePulse','Comprueba la versión instalada de PokePulse')
  prompt=t('Verify update','Comprobar actualización')
 }else if(installing){
  message=t('Installing a PokePulse update','Instalando una actualización de PokePulse')
  prompt=t('Installing…','Instalando…')
 }
 else if(reloadVersion)message='PokePulse '+esc(reloadVersion)+' '+t('is installed. Save unfinished work before reloading.','está instalado. Guarda tu trabajo antes de recargar.')
 else if(state.updateAlerts!==false){
  if(packageInfo?.edition==='legacy'){
   message=t('Windows launcher upgrade available','Actualización disponible para el iniciador de Windows')
   prompt=t('Update launcher','Actualizar iniciador')
  }else if(newerVersion(tag,installedVersion())){
   message='PokePulse '+esc(tag)+' '+t('is available','está disponible')
   prompt=esc(tag)+' '+t('available','disponible')
  }
 }
 for(const id of ['sidebarUpdate','settingsUpdate']){
  const el=$(id)
  if(!el)continue
  el.hidden=!prompt
  el.innerHTML=prompt?`${peekingFurret}<span>${prompt}</span>${ic('right',14)}`:''
 }
 const row=$('updateNotice')
 if(!row)return
 row.hidden=!message
 row.innerHTML=message?`<div class="wrap">${ic('update',17)}<b>${message}</b>
 ${reloadVersion?btn(t('Reload now','Recargar ahora'),'reloadUpdate','update','btn primary'):btn(t('View update','Ver actualización'),'viewUpdate','','chip')}</div>`:''
}
function dueForCheck(now){
 const elapsed=now-Number(state.updateChecked||0)
 return state.updateAlerts!==false&&!updateBusy&&!installing&&(!state.updateChecked||elapsed<0||elapsed>=oneDay)
}
function canAutoInstall(tag){
 try{
  const latest=JSON.parse(localStorage.getItem(typeof profileKey==='string'?profileKey:'project065-v1')||'null')
  if(latest&&(latest.updateAlerts===false||latest.autoInstall===false||sameVersion(latest.autoInstallAttempt,tag)))return false
 }catch{return false}
 return state.updateAlerts!==false&&state.autoInstall!==false&&!sameVersion(tag,state.autoInstallAttempt)
}
async function checkUpdates(manual=false,startupPackage){
 if(verification){if(manual)return verifyUpdate();return}
 if(updateBusy||installing||pendingReload()){if(manual)updateDialog();return}
 if(!manual&&(state.updateAlerts===false||$('tutorial')?.open))return
 const checkRelease=manual||startupCheckPending||dueForCheck(Date.now())
 if(!checkRelease&&(!viaLauncher||packageInfo))return
 startupCheckPending=false
 const ticket=++updateTicket
 updateBusy=true;updateError=''
 if(manual)updateDialog()

 const packageCheck=viaLauncher?probeLauncher(startupPackage):Promise.resolve(null)
 const releaseCheck=checkRelease?requestRelease():packageCheck.then(info=>{
  const pending=state.availableTag
  if(info.edition==='legacy'||newerVersion(appVersion,info.version)||
     (newerVersion(pending,info.version)&&canAutoInstall(pending)))return requestRelease()
 },()=>null)
 const [probe,release]=await Promise.allSettled([packageCheck,releaseCheck])
 if(ticket!==updateTicket)return
 packageInfo=probe.status==='fulfilled'?probe.value:null
 if(packageInfo){
  observeRunningVersion(packageInfo)
  if(newerVersion(packageInfo.version)){if(!installedUpdate&&typeof SoundDesk!=='undefined')SoundDesk.play('update');installedUpdate=packageInfo.version}
 }
 if(release.status==='rejected'){
  updateError=release.reason?.message||'offline'
  updateResult=null
 }else if(release.value){
  if(updateResult?.tag!==release.value.tag)installError=''
  updateResult=release.value
  if(state.updateAlerts!==false){
   state.updateChecked=Date.now()
   state.availableTag=newerVersion(updateResult.tag,installedVersion())?updateResult.tag:''
   saveUpdateFields('updateChecked','availableTag')
  }
 }
 updateBusy=false;refreshUpdates()
 if(packageInfo&&['installing','updated'].includes(packageInfo.status)&&!pendingReload()){
  // A different tab may already be installing. Attach without posting a second download.
  void installUpdate(true,true)
 }else if(viaLauncher&&updateResult)void installUpdate(true)
}
function startUpdateChecks(){
 startupCheckPending=true
 const startupPackage=observeRunningVersion()?requestPackage():null
 if(startupPackage)startupPackage.then(observeRunningVersion,()=>{})
 if(versionParts(state.availableTag)&&(viaLauncher||newerVersion(state.availableTag)))updateResult={tag:state.availableTag,files:{}}
 refreshUpdates()
 setInterval(()=>checkUpdates(),60*60*1000)
 return checkUpdates(false,startupPackage)
}
function changeUpdateAlerts(checked){
 state.updateAlerts=checked
 state.updateChecked=0
 if(!checked){updateTicket++;updateBusy=false;state.availableTag=''}
 saveUpdateFields('updateAlerts','availableTag','updateChecked');refreshUpdates()
 if(checked)checkUpdates()
}
function changeAutoInstall(checked){
 state.autoInstall=checked
 saveUpdateFields('autoInstall')
 if(checked){
  if(packageUpdateFile())void installUpdate(true)
  else if(viaLauncher&&state.updateAlerts!==false)void checkUpdates()
 }
}
async function waitForPackage(tag,edition,baseline){
 // The loopback listener can disappear briefly while Windows swaps launchers.
 let waiting=0
 for(let i=0;i<90&&waiting<10;i++){
  if(i)await new Promise(resolve=>setTimeout(resolve,2000))
  const info=await requestPackage().catch(()=>null)
  if(info?.edition!==edition){waiting++;continue}
  packageInfo=info
  if(tag?!newerVersion(tag,info.version):newerVersion(info.version,baseline))return info
  if(['failed','locked','recovery'].includes(info.status))throw Error(info.status)
  waiting=info.status==='installing'?0:waiting+1
 }
 throw Error('unconfirmed')
}
function confirmInstallation(){
 if(newerVersion(packageInfo.version)){if(!installedUpdate&&typeof SoundDesk!=='undefined')SoundDesk.play('update');installedUpdate=packageInfo.version}
 if(!newerVersion(state.availableTag,packageInfo.version)){
  state.availableTag=''
  saveUpdateFields('availableTag')
 }
}
// Verification is a local GET only. A missed handoff must never enqueue a
// repeat download or overwrite the user's current tab without confirmation.
async function verifyUpdate(){
 if(!viaLauncher||!verification||verifying||installing||updateBusy)return
 const {edition,version}=verification
 verifying=true
 updateDialog();refreshUpdates()
 try{
  let live=await probeLauncher()
  if(live.edition!==edition||newerVersion(version,live.version))return
  if(['installing','updated'].includes(live.status)&&!newerVersion(live.version,version)){
   live=await waitForPackage(null,edition,version)
  }
  packageInfo=live
  verification=null
  if(newerVersion(live.version,version)){
   installError=''
   confirmInstallation()
  }else{
   installError=['failed','locked','recovery'].includes(live.status)?live.status:'same'
  }
 }catch(e){
  if(['failed','locked','recovery'].includes(e.message)){
   verification=null;installError=e.message
  }
 }finally{
  verifying=false;refreshUpdates()
 }
}
async function requestInstall(tag,file){
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),15000)
 try{
  const response=await fetch('./install/'+tag,{method:'POST',referrerPolicy:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',
   headers:{'X-PokePulse-Update':file.hash},signal:abort.signal})
  // The previous session URL can vanish as a newly installed launcher starts.
  // A missing route or transient server error still needs local confirmation.
  if(response.status===404||response.status>=500)throw Error('unconfirmed')
  if(response.status!==202&&response.status!==409)throw Error('install')
 }finally{clearTimeout(timeout)}
}
async function installUpdate(automatic=false,attach=false){
 const tag=updateResult?.tag,file=packageUpdateFile()
 if(!viaLauncher||!packageInfo||packageInfo.status==='recovery'||installing||updateBusy||pendingReload()||verification)return
 if(!attach&&(!file||!newerVersion(tag,installedVersion())||(automatic&&!canAutoInstall(tag))))return
 const {edition,version}=packageInfo
 installing=true;installError=''
 if(!automatic)updateDialog()
 refreshUpdates()
 try{
  // A different tab may have completed the update since this dialog opened.
  const live=attach?packageInfo:await probeLauncher()
  if(live.edition!==edition)throw Error('launcher')
  packageInfo=live
  if(live.status==='recovery')throw Error('recovery')
  if(!newerVersion(live.version,version)){
   const watching=attach||live.status==='installing'||live.status==='updated'
   if(!watching){
    if(automatic&&!canAutoInstall(tag))return
    state.autoInstallAttempt=tag
    saveUpdateFields('autoInstallAttempt')
    try{await requestInstall(tag,file)}
    catch(err){
     // Only an explicit HTTP rejection is final. A lost POST response can
     // mean the old listener has closed successfully. Poll without resending.
     if(err.message==='install')throw err
    }
   }
   packageInfo=await waitForPackage(watching?null:tag,edition,version)
  }
  confirmInstallation()
 }catch(e){
  installError=e.message||'install'
  if(!['locked','failed','recovery','install'].includes(installError))verification={edition,version}
  if(!$('modal')?.open)toast(installFailureText())
 }finally{
  installing=false;refreshUpdates()
 }
}
function reloadUpdate(){
 if(viaLauncher&&pendingReload()&&!installing)location.reload()
}
icons.update='M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-14-5M4 12a8 8 0 0 0 14 5'
