// The local launcher accepts only these section codes. Discord opt-in is
// device-specific and cannot be enabled by restoring a backup.
const discordSections={Dashboard:'home',Journey:'journey',PulseVision:'vision',MarketLens:'market',DexLens:'collection',TrainingLens:'training',RouteLens:'reruns',ShinyLens:'shiny',BoxLens:'box',BreedingLens:'breeding',BattleLens:'battle','Pokémon builds':'builds','Pokédex':'dex','Pokémon finder':'find','Team planner':'team','Field guide':'guide','Type chart':'types',Wiki:'wiki',Locations:'places',Calculators:'calc',Timers:'timers','Mod studio':'studio',Settings:'settings'}
const discordPref='project065-discord'
let discordSession='',discordEnabled=false,discordStatus='unsupported',discordSection='',discordTicket=0,discordClosed=false
let discordInFlight,discordNeedsOff=false
function discordMessage(){
 const labels={
  unsupported:['Open PokePulse.exe from the V1.2.1 Windows ZIP or newer.','Abre PokePulse.exe del ZIP de Windows V1.2.1 o posterior.'],
  setup:['This build has no Discord application ID.','Esta versión no tiene un ID de aplicación de Discord.'],
  offline:['Launcher unavailable. Reopen PokePulse.exe.','No se puede conectar. Vuelve a abrir PokePulse.exe.'],
  off:['Off. Enable to share while PokePulse is open.','Desactivado. Actívalo para compartir mientras PokePulse está abierto.'],
  waiting:['Waiting for Discord desktop. Sign in on this PC.','Esperando a Discord de escritorio. Inicia sesión en este equipo.'],
  active:['Connected. Your Discord activity privacy settings control visibility.','Conectado. La privacidad de actividad de Discord controla la visibilidad.'],
  rejected:['Discord declined the activity. Check your desktop client.','Discord rechazó la actividad. Comprueba la aplicación de escritorio.'],
  checking:['Checking the launcher…','Comprobando el iniciador…']
 }
 return helpText(...(labels[discordStatus]||labels.offline))
}
function canShare(){
 return (discordEnabled&&discordStatus==='offline')||['off','waiting','active','rejected'].includes(discordStatus)
}
function discordCard(){
 const t=helpText
 return card(`<div class="between"><h2>Discord Rich Presence</h2></div>
  <label class="helpSwitch"><input type="checkbox" id="discordEnabled" ${discordEnabled&&canShare()?'checked':''} ${canShare()?'':'disabled'}>${t('Show PokePulse on Discord','Mostrar PokePulse en Discord')}</label>
  <label class="helpSwitch"><input type="checkbox" id="privatePresence" ${state.v2?.privatePresence?'checked':''}>${t('Hide my current section on Discord','Ocultar mi sección actual en Discord')}</label>
  <div class="presenceStatus"><img src="data:image/png;base64,@@PROGRAM_ICON@@" alt=""><div class="stack tight"><b>PokePulse</b><small id="discordStatus" role="status">${discordMessage()}</small></div></div>
  <p>${t('Shares the app icon, section and elapsed time with Discord desktop. Your searches, Pokémon, stats, notes and team stay private.','Comparte el icono, la sección y el tiempo transcurrido con Discord de escritorio. Tus búsquedas, Pokémon, estadísticas, notas y equipo siguen siendo privados.')}</p>
  ${typeof GamePresence!=='undefined'?GamePresence.view():''}
  <div id="discordDownload" ${discordStatus==='unsupported'?'':'hidden'}>${ext(releasesURL+'latest/download/PokePulse-Portable.zip',t('Download for Windows','Descargar para Windows'))}</div>`,'stack tight')
}
function updateDiscordUI(status){
 discordStatus=status
 if(typeof GamePresence!=='undefined')GamePresence.refresh()
 if(!$('discordEnabled'))return
 $('discordEnabled').disabled=!canShare()
 $('discordEnabled').checked=canShare()&&discordEnabled
 $('discordStatus').textContent=discordMessage()
 $('discordDownload').hidden=status!=='unsupported'
}
function discordRequest(code){
 return fetch('./discord/'+discordSession+'/'+code,{method:'POST',credentials:'omit',referrerPolicy:'same-origin',cache:'no-store',redirect:'error',keepalive:true})
}
async function syncDiscord(force=false,command=''){
 if(!discordSession||discordClosed)return
 if(command==='off')discordNeedsOff=true
 const live=typeof GamePresence!=='undefined'?GamePresence.code():''
 const section=discordEnabled&&Object.hasOwn(discordSections,page)?state.v2?.privatePresence?'general':live||discordSections[page]:'status'
 if(!force&&section===discordSection)return
 discordSection=section
 const ticket=++discordTicket
 // Requests travel on separate connections. Wait for the earlier request to
 // finish so a stale section cannot arrive after a section change or Off.
 if(discordInFlight)await discordInFlight
 if(ticket!==discordTicket)return
 const code=!discordEnabled&&discordNeedsOff?'off':command||section
 const pending=(async()=>{
  try{
   const r=await discordRequest(code)
   const s=r.status===404?'unsupported':r.ok?await r.text():'offline'
   if(ticket===discordTicket){
    if(code==='off'&&['off','unsupported','setup'].includes(s))discordNeedsOff=false
    updateDiscordUI(s)
   }
  }catch{if(ticket===discordTicket)updateDiscordUI('offline')}
 })()
 discordInFlight=pending
 await pending
 if(discordInFlight===pending)discordInFlight=null
}
function toggleDiscord(value){
 discordEnabled=value
 if(value)discordNeedsOff=false
 try{localStorage.setItem(discordPref,value?'yes':'no')}catch{}
 if(typeof GamePresence!=='undefined'){if(value)GamePresence.reconcile();else GamePresence.masterOff()}
 updateDiscordUI(value?'waiting':'off')
 syncDiscord(true,value?'':'off')
}
const newDiscordSession=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')
function startDiscord(){
 if(!viaLauncher||discordSession)return
 discordSession=newDiscordSession()
 try{discordEnabled=localStorage.getItem(discordPref)==='yes'}catch{}
 discordStatus='checking'
 window.addEventListener('storage',e=>{
  if(e.key!==discordPref&&e.key!==null)return
  try{discordEnabled=localStorage.getItem(discordPref)==='yes'}catch{discordEnabled=e.newValue==='yes'}
  if(discordEnabled)discordNeedsOff=false
  if(typeof GamePresence!=='undefined'){if(discordEnabled)GamePresence.reconcile();else GamePresence.masterOff()}
  syncDiscord(true,discordEnabled?'':'off')
 })
 window.addEventListener('pagehide',()=>{
  discordClosed=true
  if(typeof GamePresence!=='undefined')GamePresence.end()
  ++discordTicket
  if(discordEnabled||discordNeedsOff)discordRequest('close').catch(()=>{})
 })
 window.addEventListener('pageshow',e=>{
  if(e.persisted){
   discordClosed=false
   discordSession=newDiscordSession()
   discordInFlight=null
   try{discordEnabled=localStorage.getItem(discordPref)==='yes'}catch{}
   if(typeof GamePresence!=='undefined')GamePresence.start()
   syncDiscord(true)
  }
 })
 window.addEventListener('focus',()=>{if(discordEnabled)syncDiscord(true)})
 setInterval(()=>{
  if(discordEnabled&&page==='Settings'&&!document.hidden&&discordStatus==='waiting')syncDiscord(true)
 },2500)
 setInterval(()=>{
  if(!discordEnabled&&!discordNeedsOff&&discordStatus!=='offline')return
  const keep=document.hidden&&discordEnabled&&['waiting','active','rejected'].includes(discordStatus)
  syncDiscord(true,keep?'keep':'')
 },15000)
 if(typeof GamePresence!=='undefined')GamePresence.start()
}
