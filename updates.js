// A release can only come from the public Project 065 repository.
const appVersion='V1.1'
const channel='tntkachingg/Project-065'
const releasesURL='https://github.com/'+channel+'/releases/'
const latestURL='https://api.github.com/repos/'+channel+'/releases/latest'
const oneDay=86400000
const viaLauncher=typeof location!=='undefined'&&location.origin==='http://127.0.0.1:50665'&&/^\/project065\/[0-9a-f]{32}\/$/.test(location.pathname)
let updateBusy=false,installing=false,updateResult=null,updateError='',updateTicket=0
const versionParts=s=>typeof s==='string'&&/^[Vv]?(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){1,2}$/.test(s)?s.replace(/^[Vv]/,'').split('.').map(Number):null
function newerVersion(tag,current=appVersion){
 const a=versionParts(tag),b=versionParts(current)
 if(!a||!b)return false
 for(let i=0;i<3;i++)if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)
 return false
}
function releaseData(r){
 if(!r||r.draft!==false||r.prerelease!==false||!versionParts(r.tag_name)||!Array.isArray(r.assets))throw Error('invalid')
 const tag=r.tag_name,files={}
 for(const name of ['Project065.html','Project065-Portable.zip','Project065-Windows.zip']){
  const url=releasesURL+'download/'+tag+'/'+name
  const f=r.assets.find(a=>a?.name===name&&a.state==='uploaded'&&a.browser_download_url===url&&
    Number.isSafeInteger(a.size)&&a.size>0&&a.size<=134217728&&/^sha256:[0-9a-f]{64}$/i.test(a.digest))
  if(f)files[name]={url,hash:f.digest.slice(7).toLowerCase(),size:f.size}
 }
 if(!files['Project065.html']&&newerVersion(tag))throw Error('incomplete')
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
function updatesCard(){
 const t=helpText
 return card(`<div class="between"><h2>${t('Updates','Actualizaciones')} · ${appVersion}</h2>
  ${btn(t('Check for updates','Buscar actualizaciones'),'checkUpdates','update','btn')}</div>
  <label class="helpSwitch"><input id="updateAlerts" type="checkbox" role="switch" ${state.updateAlerts!==false?'checked':''}>${t('Alert me in the app when an update is available','Avisarme en la aplicación cuando haya una actualización')}</label>
  <p>${t('Checks GitHub on first use and daily while open. Downloads start only when you choose.','Consulta GitHub al iniciar por primera vez y a diario mientras esté abierta. Tú decides cuándo descargar.')}</p>`,'stack tight')
}
function updateLink(file,label){
 return file?'<a class="btn" rel="noreferrer" download href="'+esc(file.url)+'">'+ic('down')+label+'</a>':''
}
function updateContent(){
 const t=helpText
 if(installing)return '<p role="status">'+t('Downloading and checking the new app. Keep this window open.','Descargando y verificando la aplicación. Mantén esta ventana abierta.')+'</p>'
 if(updateBusy)return '<p role="status">'+t('Checking for a stable release…','Buscando una versión estable…')+'</p>'
 if(updateError&&!updateResult){
  const message=updateError==='limit'?t('GitHub is limiting requests. Try again later.','GitHub está limitando las solicitudes. Inténtalo más tarde.'):
   updateError==='incomplete'?t('A release is still being uploaded. Please check again later.','Todavía se está publicando la versión. Inténtalo más tarde.'):
   t('Could not verify the latest release. Check your connection and try again.','No se pudo verificar la última versión. Comprueba tu conexión e inténtalo de nuevo.')
  return '<p role="alert">'+message+'</p>'+btn(t('Try again','Reintentar'),'checkUpdates','update','btn')
 }
 if(!updateResult)return ''
 if(!newerVersion(updateResult.tag))return '<div class="row mint">'+ic('check')+'<b>'+t('You’re up to date.','Ya tienes la última versión.')+'</b></div><p>'+t('Installed','Instalada')+' · '+appVersion+'</p>'
 const {tag,files}=updateResult
 const html=files['Project065.html']
 return `<div class="between"><span>${t('Installed','Instalada')} · ${appVersion}</span><strong class="mint">${t('Available','Disponible')} · ${esc(tag)}</strong></div>
  ${updateError?'<p role="alert">'+t('Could not install the update. Your current version is intact. Try again or download a package below.','No se pudo instalar la actualización. Tu versión sigue intacta. Vuelve a intentarlo o descarga un paquete.')+'</p>':''}
  <p>${viaLauncher?t('Update the app and its offline data, then reload. Save your work first. The Windows launcher and WikiLens are available separately in the ZIP.','Actualiza la aplicación y los datos locales. Guarda tu trabajo antes de recargar. El iniciador y WikiLens se incluyen en el ZIP.'):t('Download the new HTML file, then open it. Export a backup in Settings before changing the file location.','Descarga el archivo HTML y ábrelo. Exporta una copia en Ajustes antes de cambiar su ubicación.')}</p>
  ${viaLauncher?btn(t('Install update and reload','Instalar y recargar'),'installUpdate','update','btn primary'):''}
  ${updateLink(html,t('Download updated HTML','Descargar HTML actualizado'))}
  ${updateLink(files['Project065-Portable.zip'],t('Portable Windows ZIP','ZIP portátil de Windows'))}
  ${updateLink(files['Project065-Windows.zip'],t('Full Windows ZIP','ZIP completo de Windows'))}
  ${btn(t('Export local backup','Exportar copia local'),'backup','down','chip')}`
}
function updateDialog(){
 dialog(helpText('Project 065 updates','Actualizaciones de Project 065'),'<div id="updateBody" translate="no" role="status" class="stack">'+updateContent()+'</div>')
}
function refreshUpdates(){
 if($('updateBody')&&$('modal')?.open)$('updateBody').innerHTML=updateContent()
 const row=$('updateNotice')
 if(!row)return
 const tag=updateResult?.tag
 const visible=state.updateAlerts!==false&&newerVersion(tag)&&tag!==state.dismissedUpdate
 row.hidden=!visible
 row.innerHTML=visible?`<div class="wrap">${ic('update',17)}<b>Project 065 ${esc(tag)} ${helpText('is available','está disponible')}</b>
 ${btn(helpText('View update','Ver actualización'),'viewUpdate','','chip')}</div>${sq('x','dismissUpdate',helpText('Dismiss this version','Omitir esta versión'))}`:''
}
function dueForCheck(now){
 const elapsed=now-Number(state.updateChecked||0)
 return state.updateAlerts!==false&&!updateBusy&&!installing&&(!state.updateChecked||elapsed<0||elapsed>=oneDay)
}
async function checkUpdates(manual=false){
 if(updateBusy||installing){if(manual)updateDialog();return}
 if(!manual&&(!dueForCheck(Date.now())||$('tutorial')?.open))return
 const ticket=++updateTicket
 updateBusy=true;updateError=''
 if(manual)updateDialog()
 try{
  const result=await requestRelease()
  if(ticket!==updateTicket)return
  updateResult=result
  if(state.updateAlerts!==false){
   state.updateChecked=Date.now()
   state.availableTag=newerVersion(result.tag)?result.tag:''
   save()
  }
 }catch(e){if(ticket===updateTicket){updateError=e.message||'offline';updateResult=null}}
 finally{if(ticket===updateTicket){updateBusy=false;refreshUpdates()}}
}
function startUpdateChecks(){
 if(newerVersion(state.availableTag))updateResult={tag:state.availableTag,files:{}}
 refreshUpdates()
 checkUpdates()
 setInterval(()=>checkUpdates(),60*60*1000)
}
function changeUpdateAlerts(checked){
 state.updateAlerts=checked
 if(!checked){
  updateTicket++;updateBusy=false;state.availableTag='';state.updateChecked=0
 }else{
  state.dismissedUpdate='';state.updateChecked=0
 }
 save();refreshUpdates()
 if(checked)checkUpdates()
}
async function installUpdate(){
 if(!viaLauncher||installing||updateBusy||!newerVersion(updateResult?.tag)||!updateResult.files['Project065.html'])return
 const {tag,files}=updateResult
 installing=true;updateError='';updateDialog()
 const abort=new AbortController(),limit=setTimeout(()=>abort.abort(),125000)
 try{
  const res=await fetch('./install/'+tag,{method:'POST',referrerPolicy:'same-origin',credentials:'omit',redirect:'error',cache:'no-store',
    headers:{'X-Project065-Update':files['Project065.html'].hash},signal:abort.signal})
  if(res.status!==204)throw Error('install')
  state.availableTag='';state.updateChecked=0;save()
  location.reload()
 }catch{
  installing=false;updateError='install';refreshUpdates()
  if(!$('modal')?.open)toast(helpText('Update failed. Your current version is intact.','Falló la actualización. Tu versión sigue intacta.'))
 }finally{clearTimeout(limit)}
}
icons.update='M20 7v5h-5M4 17v-5h5M20 12a8 8 0 0 0-14-5M4 12a8 8 0 0 0 14 5'
