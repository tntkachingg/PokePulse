// A release can only come from the public PokePulse repository.
const appVersion='V1.2.1'
const channel='tntkachingg/PokePulse'
const releasesURL='https://github.com/'+channel+'/releases/'
const latestURL='https://api.github.com/repos/'+channel+'/releases/latest'
const oneDay=86400000
const launcherRoute=typeof location!=='undefined'&&location.origin==='http://127.0.0.1:50665'?
 /^\/(pokepulse|project065)\/[0-9a-f]{32}\/$/.exec(location.pathname)?.[1]:null
const viaLauncher=!!launcherRoute
const windowsZIPs={portable:'PokePulse-Portable.zip',windows:'PokePulse-Windows.zip'}
let updateBusy=false,installing=false,updateResult=null,updateError='',updateTicket=0
let packageInfo=null,installedUpdate='',installError='',startupCheckPending=false
const versionParts=s=>typeof s==='string'&&/^[Vv]?(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){1,2}$/.test(s)?s.replace(/^[Vv]/,'').split('.').map(Number):null
function newerVersion(tag,current=appVersion){
 const a=versionParts(tag),b=versionParts(current)
 if(!a||!b)return false
 for(let i=0;i<3;i++)if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)
 return false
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
  if(!['idle','installing','failed','locked','updated'].includes(status))throw Error('launcher')
  return {edition:info.edition,version:info.version,status}
 }finally{clearTimeout(timeout)}
}
// Another open window may have saved a team or a timer during the download.
// Merge just the changed updater fields with the latest browser record.
function saveUpdateFields(...keys){
 try{
  const raw=localStorage.getItem('project065-v1')
  if(!raw)return save()
  const saved=JSON.parse(raw)
  if(!saved||typeof saved!=='object'||Array.isArray(saved))return
  for(const key of keys)saved[key]=state[key]
  localStorage.setItem('project065-v1',JSON.stringify(saved))
 }catch{canSave=false}
}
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
function installFailureText(){
 const t=helpText
 return installError==='locked'?
  t('Windows is holding a package file open. Close other PokePulse windows or tools and try again.','Windows mantiene abierto un archivo del paquete. Cierra las demás ventanas o herramientas de PokePulse y vuelve a intentarlo.'):
  t('Could not confirm installation. Check again or download your Windows ZIP.','No se pudo confirmar la instalación. Vuelve a comprobarla o descarga el ZIP de tu edición de Windows.')
}
function updateContent(){
 const t=helpText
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
 if(updateError&&!updateResult){
  const message=updateError==='limit'?t('GitHub is limiting requests. Try again later.','GitHub está limitando las solicitudes. Inténtalo más tarde.'):
   updateError==='incomplete'?t('A release is still being uploaded. Please check again later.','Todavía se está publicando la versión. Inténtalo más tarde.'):
   t('Could not verify the latest release. Check your connection and try again.','No se pudo verificar la última versión. Comprueba tu conexión e inténtalo de nuevo.')
  return '<p role="alert">'+message+'</p>'+btn(t('Try again','Reintentar'),'checkUpdates','update','btn')
 }
 if(!updateResult)return ''
 const current=installedVersion()
 if(!newerVersion(updateResult.tag,current))return '<div class="row mint">'+ic('check')+'<b>'+t("You're up to date.",'Ya tienes la última versión.')+'</b></div><p>'+t('Installed','Instalada')+' · '+esc(current)+'</p>'
 const {tag,files}=updateResult
 const html=files['PokePulse.html']
 const zip=packageUpdateFile()
 const instructions=zip?t('Updates the Windows launcher and companion in place. Reload when you are ready.','Actualiza el iniciador de Windows y la aplicación en su ubicación actual. Recarga cuando quieras.'):
  viaLauncher?t('Check again for an in-place update or download your Windows ZIP.','Vuelve a buscar una actualización directa o descarga el ZIP de tu edición de Windows.'):
  t('Download the new HTML file, then open it. Export a backup in Settings before changing the file location.','Descarga el archivo HTML y ábrelo. Exporta una copia en Ajustes antes de cambiar su ubicación.')
 return `<div class="between"><span>${t('Installed','Instalada')} · ${esc(current)}</span><strong class="mint">${t('Available','Disponible')} · ${esc(tag)}</strong></div>
  ${installError?'<p role="alert">'+installFailureText()+'</p>':''}
  <p>${instructions}</p>
  ${zip?btn(t('Install Windows update','Instalar actualización de Windows'),'installUpdate','update','btn primary'):''}
  ${updateLink(html,t('Download updated HTML','Descargar HTML actualizado'))}
  ${windowsUpdateLinks(files)}
  ${btn(t('Export local backup','Exportar copia local'),'backup','down','chip')}`
}
function updateDialog(){
 dialog(helpText('PokePulse updates','Actualizaciones de PokePulse'),'<div id="updateBody" translate="no" role="status" class="stack">'+updateContent()+'</div>')
}
function viewUpdate(){
 if(installing||pendingReload()||packageInfo?.edition==='legacy'||Object.keys(updateResult?.files||{}).length)updateDialog()
 else return checkUpdates(true)
}
function refreshUpdates(){
 if($('updateBody')&&$('modal')?.open)$('updateBody').innerHTML=updateContent()
 // Keep a previously verified notice visible when today's check fails offline.
 const tag=updateResult?.tag||state.availableTag
 const t=helpText
 const reloadVersion=pendingReload()
 let message='',prompt=''
 if(installing){
  message=t('Installing a PokePulse update','Instalando una actualización de PokePulse')
  prompt=t('Installing…','Instalando…')
 }
 else if(reloadVersion)message='PokePulse '+esc(reloadVersion)+' '+t('is installed','está instalado')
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
  el.innerHTML=prompt?`<span class="furretPeek" aria-hidden="true">${pic(D[162],'updateFurret')}</span><span>${prompt}</span>${ic('right',14)}`:''
 }
 const row=$('updateNotice')
 if(!row)return
 row.hidden=!message
 row.innerHTML=message?`<div class="wrap">${ic('update',17)}<b>${message}</b>
 ${btn(t('View update','Ver actualización'),'viewUpdate','','chip')}</div>`:''
}
function dueForCheck(now){
 const elapsed=now-Number(state.updateChecked||0)
 return state.updateAlerts!==false&&!updateBusy&&!installing&&(!state.updateChecked||elapsed<0||elapsed>=oneDay)
}
function canAutoInstall(tag){
 return state.updateAlerts!==false&&state.autoInstall!==false&&tag!==state.autoInstallAttempt
}
async function checkUpdates(manual=false){
 if(updateBusy||installing){if(manual)updateDialog();return}
 if(!manual&&(state.updateAlerts===false||$('tutorial')?.open))return
 const checkRelease=manual||startupCheckPending||dueForCheck(Date.now())
 if(!checkRelease&&(!viaLauncher||packageInfo))return
 startupCheckPending=false
 const ticket=++updateTicket
 updateBusy=true;updateError=''
 if(manual)updateDialog()

 const packageCheck=viaLauncher?requestPackage():Promise.resolve(null)
 const releaseCheck=checkRelease?requestRelease():packageCheck.then(info=>{
  const pending=state.availableTag
  if(info.edition==='legacy'||newerVersion(appVersion,info.version)||
     (newerVersion(pending,info.version)&&canAutoInstall(pending)))return requestRelease()
 },()=>null)
 const [probe,release]=await Promise.allSettled([packageCheck,releaseCheck])
 if(ticket!==updateTicket)return
 packageInfo=probe.status==='fulfilled'?probe.value:null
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
 if(viaLauncher&&updateResult)void installUpdate(true)
}
function startUpdateChecks(){
 startupCheckPending=true
 if(versionParts(state.availableTag)&&(viaLauncher||newerVersion(state.availableTag)))updateResult={tag:state.availableTag,files:{}}
 refreshUpdates()
 setInterval(()=>checkUpdates(),60*60*1000)
 return checkUpdates()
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
async function waitForPackage(tag,edition){
 // The loopback listener can disappear briefly while Windows swaps launchers.
 let waiting=0
 for(let i=0;i<90&&waiting<10;i++){
  if(i)await new Promise(resolve=>setTimeout(resolve,2000))
  const info=await requestPackage().catch(()=>null)
  if(info?.edition!==edition){waiting++;continue}
  packageInfo=info
  if(!newerVersion(tag,info.version))return info
  if(info.status==='failed'||info.status==='locked')throw Error(info.status)
  waiting=info.status==='installing'?0:waiting+1
 }
 throw Error('install')
}
async function requestInstall(tag,file){
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),15000)
 try{
  const response=await fetch('./install/'+tag,{method:'POST',referrerPolicy:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',
   headers:{'X-PokePulse-Update':file.hash},signal:abort.signal})
  if(response.status!==202&&response.status!==409)throw Error('install')
 }finally{clearTimeout(timeout)}
}
async function installUpdate(automatic=false){
 const tag=updateResult?.tag,file=packageUpdateFile()
 if(!viaLauncher||installing||updateBusy||!file||!newerVersion(tag,installedVersion())||pendingReload())return
 if(automatic&&!canAutoInstall(tag))return
 const {edition,status}=packageInfo
 state.autoInstallAttempt=tag
 installing=true;installError=''
 saveUpdateFields('autoInstallAttempt')
 if(!automatic)updateDialog()
 refreshUpdates()
 try{
  if(status!=='installing')await requestInstall(tag,file)
  packageInfo=await waitForPackage(tag,edition)
  installedUpdate=packageInfo.version
  state.availableTag=''
  saveUpdateFields('availableTag')
 }catch(e){
  installError=e.message||'install'
  if(!$('modal')?.open)toast(installFailureText())
 }finally{
  installing=false;refreshUpdates()
 }
}
function reloadUpdate(){
 if(viaLauncher&&pendingReload()&&!installing)location.reload()
}
icons.update='M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-14-5M4 12a8 8 0 0 0 14 5'
