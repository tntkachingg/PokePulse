// The tour is read-only. Examples use local records and never edit the active page.
icons.tutorial='M9.5 9a2.6 2.6 0 1 1 4 2.2c-1 .7-1.5 1-1.5 2.3M12 17h.01M12 2a10 10 0 1 1-.01 0'
const helpText=(en,es)=>state.language==='es'?es:en
const helpSteps=[
 {icon:'find',label:['Search','Búsqueda'],heading:['Welcome to PokePulse','Te damos la bienvenida a PokePulse'],
  body:['Customize your dashboard and start a play timer. Press Ctrl + K to find a Pokémon, place or tool. Try 065 for Alakazam or GPS for Journey.',
        'Personaliza el panel y cronometra tu sesión. Pulsa Ctrl + K para buscar Pokémon, lugares o herramientas. Prueba 065 para Alakazam o GPS para Viaje.'],
  art:[65],tags:['Ctrl + K','065','Alakazam']},
 {icon:'scope',label:['Pokémon finder','Buscador Pokémon'],heading:['Find a catcher','Encuentra un capturador'],
  body:['Choose Utility Pokémon, then Catcher to find Pokémon that can learn False Swipe and Spore. Log encounters in ShinyLens or review a PulseVision scan. Screen reading is optional.',
        'Elige Pokémon de utilidad y después Capturador para buscar Pokémon que aprendan False Swipe y Spore. Registra encuentros en ShinyLens o revisa una lectura de PulseVision. Leer la pantalla es opcional.'],
  art:[286],tags:['False Swipe','Spore','Breloom']},
 {icon:'team',label:['Team planner','Planificador de equipo'],heading:['Cover a weakness','Cubre una debilidad'],
  body:['Select a portrait to add a teammate. With Garchomp on your team, choose Find a teammate to look for an Ice resistance. Track a build in BoxLens, estimate costs in BreedingLens or practice in BattleLens.',
        'Selecciona un retrato para añadir un Pokémon. Con Garchomp en tu equipo, pulsa Buscar compañero para cubrir su debilidad al hielo. Revisa estrategias en BoxLens, calcula costes en BreedingLens o practica en BattleLens.'],
  art:[445,395],tags:['Garchomp','Ice 4×','Empoleon','Ice ¼×'],esTags:['Garchomp','Hielo 4×','Empoleon','Hielo ¼×']},
 {icon:'book',label:['Wiki & field guide','Wiki y guía de campo'],heading:['Track down an item','Localiza un objeto'],
  body:['In Wiki, search for TM - False Swipe. Choose Hoenn and Shop to find the Slateport City listing. Open a location for landmarks, then choose Plan route. MarketLens stores prices you enter.',
        'En la Wiki, busca TM - False Swipe. Elige Hoenn y Tienda para encontrar el punto de venta en Ciudad Portual. Abre una ubicación y selecciona Planificar ruta. MarketLens registra los precios que introduzcas.'],
  art:[285],tags:['TM - False Swipe','Hoenn','Shop'],esTags:['TM - False Swipe','Hoenn','Tienda']},
 {icon:'clock',label:['Timers & settings','Temporizadores y ajustes'],heading:['Set your own reminders','Crea tus recordatorios'],
  body:['In Timers, choose a preset or enter a duration, then start the timer. Desktop alerts are off until you enable them. Keep the app open. Replay this tour beside the language switch.',
        'En Temporizadores, elige una opción o indica la duración e inicia el temporizador. Los avisos de escritorio están desactivados hasta que los actives. Mantén la aplicación abierta. Puedes repetir el tutorial junto al botón de idioma.'],
  art:[179],tags:['Gym rematch','18:00:00'],esTags:['Revancha de gimnasio','18:00:00']}
]
let tourStep=0,tourLanguage='en',tourReturn=null
function replayButton(){
 const label=helpText('Replay tutorial','Repetir tutorial')
 return btn('<span>Tutorial</span>','tutorial','tutorial','chip replay',label)
}
function helpSwitch(id){
 return `<label class="helpSwitch" translate="no"><input type="checkbox" id="${id}" ${state.ignoreHelp?'checked':''}>${helpText('Ignore all help prompts','Omitir todos los avisos de ayuda')}</label>`
}
function helpSettings(){
 return card(`<div class="between">${heading('tutorial','Tutorial')}${btn(helpText('Replay tutorial','Repetir tutorial'),'tutorial','right','chip')}</div>
 ${helpSwitch('ignoreHelp')}<p translate="no">${helpText('Hides automatic tutorials and tips. You can still replay the tutorial. Timer preferences and important warnings are unchanged.','Oculta los tutoriales y consejos automáticos. Puedes repetir el tutorial. Se mantienen las preferencias de avisos y las advertencias importantes.')}</p>`,'stack tight')
}
function setHelpQuiet(value){
 state.ignoreHelp=value===true
 document.body.classList.toggle('quietHelp',state.ignoreHelp)
 for(const name of ['ignoreHelp','tourQuiet'])if($(name))$(name).checked=state.ignoreHelp
 save()
}
function showTour(auto=false){
 const box=$('tutorial')
 if(!box||box.open||(auto&&(state.ignoreHelp||state.tutorialSeen||returningTrainer)))return
 tourStep=0
 tourReturn=document.activeElement
 tourLanguage=state.language
 box.oncancel=e=>{e.preventDefault();endTour()}
 paintTour()
 box.showModal()
 $('tourNext').focus({preventScroll:true})
 // Record first display, even if the window is closed in the middle of the tour.
 if(!state.tutorialSeen){state.tutorialSeen=true;save()}
}
function paintTour(focus='tourNext'){
 const step=helpSteps[tourStep],box=$('tutorial'),last=tourStep===helpSteps.length-1
 const t=helpText,spanish=state.language==='es',tags=spanish&&step.esTags||step.tags
 box.lang=state.language
 box.innerHTML=`<div class="tourTop"><b>${ic(step.icon,17)}${t(...step.label)}</b>
  <button id="tourLang" class="chip" data-act="tourLang" lang="${spanish?'en':'es'}">${spanish?'English':'Español'}</button></div>
  <div class="tourExample" aria-hidden="true"><div class="tourArt">${step.art.map(i=>pic(D[i],'tourPic')).join('')}</div>
  <div class="tourTags">${tags.map(tag=>'<span>'+esc(tag)+'</span>').join('')}</div></div>
  <div class="tourCopy" aria-live="polite" aria-atomic="true"><div class="tourMeter">
  <span>${t('Step','Paso')} ${tourStep+1} ${t('of','de')} ${helpSteps.length}</span>
  <div aria-hidden="true">${helpSteps.map((_,i)=>'<i class="'+(i<=tourStep?'lit':'')+'"></i>').join('')}</div></div>
  <h2 id="tourHeading">${t(...step.heading)}</h2><p id="tourText">${t(...step.body)}</p></div>
  <div class="tourOptions">${helpSwitch('tourQuiet')}</div>
  <div class="tourActions"><button data-act="tourSkip" class="tourSkip">${t('Skip','Omitir')}</button>
  ${tourStep?btn(t('Back','Atrás'),'tourBack','','btn'):''}
  <button id="tourNext" class="btn primary" data-act="tourNext">${last?t('Finish','Finalizar'):t('Next','Siguiente')}${ic(last?'check':'right',16)}</button></div>`
 box.scrollTop=0
 if(box.open)$(focus).focus({preventScroll:true})
}
function endTour(){
 $('tutorial').close()
 if(tourLanguage!==state.language)render()
 $('tutorial').replaceChildren()
 const dest=tourReturn?.isConnected&&tourReturn!==document.body?tourReturn:document.querySelector('#bar .replay')
 dest?.focus({preventScroll:true})
 tourReturn=null
 if(typeof location!=='undefined')checkUpdates()
}
function tourAction(k){
 if(k==='tutorial')return showTour()
 if(!$('tutorial')?.open)return
 if(k==='tourSkip'||(k==='tourNext'&&tourStep===helpSteps.length-1))return endTour()
 if(k==='tourLang'){
  state.language=state.language==='es'?'en':'es';save()
  return paintTour('tourLang')
 }
 if(k==='tourNext')tourStep++
 if(k==='tourBack'&&tourStep)tourStep--
 paintTour()
}
