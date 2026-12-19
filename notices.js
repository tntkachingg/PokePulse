const itemOrder=new Intl.Collator('en',{sensitivity:'base',numeric:false})
const limitsByItem={
 'Charcoal Dragon Horns':'wars','Charcoal Dragon Wings':'wars','Sparkling Charcoal Dragon Wings':'wars',
 'Spooky Candy':'expired','Special Candy':'expired','Anniversary Medallion':'expired'
}
const restricted=x=>Object.hasOwn(limitsByItem,x.n)
let unavailableQ=''
function restrictionNote(x){
 const event=limitsByItem[x.n]==='wars'
 return `<div class="info stack tight"><b>Unobtainable outside the event</b><p>${event?'Shiny Wars prize. Check the rules of the next event for returning rewards.':'Event currency expires. Check the event dates before planning a hunt.'}</p>
 ${event?forum('198507-pokemmo-shiny-wars-2026','Shiny Wars 2026'):forum('173051-changelog-pokemmo-holiday-special-2023','Event item expiry rules')}</div>`
}
function unavailableGuide(){
 return `<div class="stack">${title('Unobtainable items','This list covers documented event restrictions. Missing sources are listed separately.')}
 <input id="unavailableQ" type="search" placeholder="Search unavailable items" value="${esc(unavailableQ)}">
 <div class="stack" id="unavailableList">${unavailableList()}</div></div>`
}
function unavailableList(){
 let found=I.filter(x=>key(x.n).includes(key(unavailableQ))).sort((a,b)=>itemOrder.compare(a.n,b.n))
 let unavailable=found.filter(restricted),unknown=found.filter(x=>!x.src.length&&!restricted(x))
 return `<h2>Unobtainable outside the event</h2><div class="two">${unavailable.map(x=>card(`<button class="row" data-act="item:${esc(x.n)}">${itemPic(x)}<b>${esc(x.n)}</b></button>${restrictionNote(x)}`,'stack tight')).join('')||empty()}</div>
 <details><summary><b>Availability unverified</b> · ${unknown.length}</summary><p>These entries have no recorded source. They may still be available in game.</p><div class="auto allRows">${unknown.map(x=>btn(itemPic(x)+esc(x.n),'item:'+x.n,'','card row')).join('')}</div></details>`
}
function disclosure(){
 const en=state.language!=='es'
 dialog(en?'Free use & rights':'Uso gratuito y derechos',`<div translate="no" class="stack"><div class="info stack tight">
 <h2>${en?'PokePulse is free.':'PokePulse es gratuito.'}</h2><p>${en?'There is no paid edition, subscription or activation fee. If someone charged you for access to PokePulse, you were scammed. Keep the receipt and contact your payment provider.':'No existe una edición de pago, suscripción ni cuota de activación. Si alguien te cobró por acceder a PokePulse, te estafó. Guarda el recibo y contacta con tu proveedor de pago.'}</p></div>
 <p>${en?'This independent fan project has no affiliation with or endorsement from PokeMMO, Nintendo, Game Freak, Creatures or The Pokémon Company. Names, trademarks and artwork belong to their respective owners. No infringement is intended.':'Este proyecto independiente de aficionados no está afiliado ni cuenta con el respaldo de PokeMMO, Nintendo, Game Freak, Creatures ni The Pokémon Company. Los nombres, marcas e ilustraciones pertenecen a sus titulares. No se pretende infringir ningún derecho.'}</p>
 <h3>${en?'U.S. legal references':'Referencias legales de EE. UU.'}</h3>
 <p>${en?'Copyright law reserves certain rights to creators and other rights holders. Fair use depends on the facts of each use. Free distribution alone does not establish fair use. Trademark law also addresses misleading claims of sponsorship.':'La ley de derechos de autor reserva ciertos derechos a los titulares. El uso legítimo depende de las circunstancias de cada caso. La distribución gratuita por sí sola no garantiza un uso legítimo. La ley de marcas también aborda las afirmaciones engañosas de patrocinio.'}</p>
 ${ext('https://uscode.house.gov/us/usc/t17/s106/','17 U.S.C. § 106 · '+(en?'Exclusive rights':'Derechos exclusivos'))}
 ${ext('https://uscode.house.gov/us/usc/t17/s107/','17 U.S.C. § 107 · '+(en?'Fair use':'Uso legítimo'))}
 ${ext('https://uscode.house.gov/us/usc/t15/s1125/','15 U.S.C. § 1125(a) · '+(en?'Affiliation and sponsorship':'Afiliación y patrocinio'))}
 ${btn(en?'Sources & limits':'Fuentes y límites','sources','book')}</div>`)
}
function notificationAccess(){
 if(typeof Notification==='undefined'||typeof Notification.requestPermission!=='function'||window.isSecureContext===false)return 'unsupported'
 return Notification.permission
}
function notifyStatus(){
 const permission=notificationAccess()
 if(permission==='unsupported')return 'Desktop notifications are unavailable here. Try the Windows launcher in Edge. In-app alerts still work.'
 if(permission==='denied')return 'Notifications are blocked. Allow them in site settings, then opt in here. In-app alerts still work.'
 return state.desktopAlerts===true&&permission==='granted'?'Desktop alerts are on. Keep this window open.':'Off. Enable to receive alerts on this device while PokePulse is open.'
}
function notificationCard(){
 let permission=notificationAccess()
 return card(`<div class="between"><div class="row">${ic('clock',22)}<h2>Desktop notifications</h2></div>
 <label class="row"><input type="checkbox" role="switch" id="notify" aria-describedby="notifyStatus" ${state.desktopAlerts===true&&permission==='granted'?'checked':''} ${permission==='unsupported'?'disabled':''}>Enable desktop alerts</label></div>
 <p id="notifyStatus" role="status">${notifyStatus()}</p>`,'stack tight')
}
async function changeAlerts(box){
 const optIn=box.checked
 box.disabled=true
 let granted=false
 try{
  if(optIn){
   let a=notificationAccess()
   if(a==='default')a=await Notification.requestPermission()
   granted=a==='granted'
  }
 }catch{}
 state.desktopAlerts=optIn&&granted;save()
 const toggle=$('notify')
 if(toggle){
  toggle.checked=state.desktopAlerts;toggle.disabled=notificationAccess()==='unsupported'
  $('notifyStatus').textContent=translate(optIn&&!granted&&notificationAccess()==='default'?'Permission not granted. Alerts are off.':notifyStatus())
 }
}
function timerAlert(t){
 const body=t.name+(state.language==='es'?' ha terminado.':' is ready.')
 toast(body);Pulse.sound('timer')
 if(state.desktopAlerts!==true)return
 if(notificationAccess()!=='granted'){state.desktopAlerts=false;save();if($('notify')){$('notify').checked=false;$('notifyStatus').textContent=translate(notifyStatus())}return}
 try{
  const n=new Notification('PokePulse',{body,silent:true,tag:JSON.stringify([t.name,t.until])})
  n.onclick=()=>{window.focus();act('go:Timers');n.close()}
  n.onerror=()=>{if($('notifyStatus'))$('notifyStatus').textContent=translate('Desktop alert unavailable. Check system notifications.')}
 }catch{if($('notifyStatus'))$('notifyStatus').textContent=translate('Desktop alert unavailable. Check system notifications.')}
}
