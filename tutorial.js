// The tour is read-only. Examples use local records and never edit the active page.
icons.tutorial='M9.5 9a2.6 2.6 0 1 1 4 2.2c-1 .7-1.5 1-1.5 2.3M12 17h.01M12 2a10 10 0 1 1-.01 0'
const helpText=uiPair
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
// A chapter has a parallel example in both languages. Reading it never starts a scan or edits a profile.
const chapter=(icon,art,heading,body,tags=[],esTags=tags)=>({icon,art:Array.isArray(art)?art:[art],heading,body,tags,esTags})
const introChapters=[
 chapter('home',65,['Make the dashboard yours','Personaliza el panel'],
 ['Reorder the cards you use most and hide the others. Set an objective for today, then start the session clock when you begin playing. Each character has its own layout.',
 'Ordena las tarjetas que más usas y oculta las demás. Elige un objetivo para hoy e inicia el reloj de sesión al empezar a jugar. Cada personaje tiene su propio panel.'],['Dashboard','Journey','ShinyLens'],['Panel','Viaje','ShinyLens']),
 chapter('menu',161,['Keep your place','Vuelve donde estabas'],
 ['Click a sidebar heading to fold its links. Your current page stays open. Use Back to return to the previous view. If you prefer a fresh start, turn off Reopen my last page in Settings.',
 'Pulsa un encabezado lateral para ocultar sus enlaces sin cerrar la página. Usa Atrás para volver a la vista anterior. Si prefieres empezar de cero, desactiva Reabrir mi última página en Ajustes.'],['Explore','Back','Settings'],['Explorar','Atrás','Ajustes']),
 chapter('dex',[63,65],['Check a move before evolving','Consulta un movimiento antes de evolucionar'],
 ['In Pokémon builds, choose a set and check each move’s source. Look for earlier evolutions, levels, tutors or TMs before you evolve. Compare your Pokémon’s IV and EV grades separately.',
 'En Estrategias Pokémon, elige un conjunto y revisa el origen de cada movimiento. Antes de evolucionar, consulta niveles, evoluciones previas, tutores y MT. Revisa por separado las notas de IV y EV.'],['Abra','Alakazam','IV / EV']),
 chapter('map',143,['Plan a trip across a region','Planifica un viaje por la región'],
 ['Search Kanto Route 12 in Locations. Compare nearby landmarks, encounters and items. Choose Plan route, set your starting point in Journey and check progress requirements. Maps show connections, not individual tiles.',
 'Busca Ruta 12 de Kanto en Ubicaciones. Compara lugares cercanos, encuentros y objetos. Pulsa Planificar ruta, fija el origen en Viaje y revisa los requisitos. Los mapas muestran conexiones aproximadas.'],['Kanto','Route 12','Journey'],['Kanto','Ruta 12','Viaje']),
 chapter('battle',[445,130],['Try a battle without a live game','Practica sin abrir el juego'],
 ['Open BattleLens and choose Load practice battle. Compare the biggest risk in ThreatLens, try a reply in Damage and experiment in Simulator. Opponent builds are estimates until you reveal more information.',
 'En BattleLens, elige Cargar práctica. Revisa la mayor amenaza en ThreatLens, compara respuestas en Daño y prueba cambios en Simulador. Los datos del rival son estimaciones hasta que obtengas más información.'],['BattleLens','ThreatLens','Damage'],['BattleLens','ThreatLens','Daño']),
 chapter('spark',19,['Count a hunt','Registra una búsqueda'],
 ['Choose a target in ShinyLens. Use +1 for one encounter or +3 and +5 for hordes. Undo corrects the latest count. PulseVision can help read names, but always check the game for a shiny before you leave.',
 'Elige un objetivo en ShinyLens. Usa +1 para un encuentro o +3 y +5 para hordas. Deshacer corrige el último registro. PulseVision ayuda a leer nombres. Comprueba siempre si hay un variocolor antes de huir.'],['+1','+3','+5','Undo'],['+1','+3','+5','Deshacer']),
 chapter('box',443,['Plan a build and its cost','Planifica tu estrategia y su coste'],
 ['Record your Pokémon in BoxLens. Mark eligible parents and check them in BreedingLens. Enter current prices in MarketLens to compare buying a finished Pokémon with breeding it.',
 'Guarda tus Pokémon en BoxLens. Marca los que puedan criar y revísalos en BreedingLens. Registra precios actuales en MarketLens para comparar la compra de un Pokémon con su crianza.'],['BoxLens','BreedingLens','MarketLens']),
 chapter('vision',137,['Choose what to read','Elige qué leer'],
 ['Paste text into PulseVision for a manual review. On Windows, a scan reads a selected region of the game window. It starts off. Verify each result before adding it to your records. Use the guide menu above to explore each module.',
 'Pega texto en PulseVision para revisarlo. En Windows puedes leer una zona de la ventana del juego. La lectura empieza desactivada. Comprueba cada dato antes de guardarlo. El menú superior ofrece un tutorial por módulo.'],['PulseVision','Review','Confirm'],['PulseVision','Revisar','Confirmar']),
 chapter('settings',233,['Keep a copy of your progress','Protege tu progreso'],
 ['In Settings, export a backup for each character before changing devices or browser profiles. Saved battle history is separate. On Windows, choose Check for updates. After installation, save unfinished work and select Reload now.',
 'En Ajustes, exporta una copia de cada personaje antes de cambiar de dispositivo o perfil del navegador. El historial de combates va aparte. En Windows pulsa Buscar actualizaciones. Tras instalar, guarda tu trabajo y pulsa Recargar ahora.'],['Settings','Backup','Updates'],['Ajustes','Copia','Actualizaciones'])
]
const lensChapters={
 ShinyLens:[
 chapter('scope',25,['Pick a target','Elige un objetivo'],
 ['Enter Pikachu under Target and check Where to hunt. Choose an encounter method and start the clock when the hunt begins. Pause during breaks to keep your pace estimate useful.',
 'Escribe Pikachu en Objetivo y consulta Dónde buscar. Elige un método de encuentro e inicia el reloj. Pausa durante los descansos para medir bien el ritmo.'],['Pikachu','Start clock'],['Pikachu','Iniciar reloj']),
 chapter('spark',[19,16],['Count Pokémon, not battles','Cuenta cada Pokémon'],
 ['Use +1, +3 or +5 for the number seen. For mixed hordes, review the species in PulseVision before adding them. Avoid manually adding a horde already counted by the reader. Undo reverses the last entry.',
 'Usa +1, +3 o +5 según cuántos aparezcan. Para hordas mixtas, revisa las especies en PulseVision antes de añadirlas. No dupliques una horda registrada automáticamente. Deshacer revierte la última entrada.'],['+1','+3','+5']),
 chapter('zap',286,['Budget Sweet Scent','Controla los PP de Dulce Aroma'],
 ['Set current and maximum PP and the price of a Leppa Berry. Enable the five-PP cost per horde. At 20 PP, a horde leaves 15. Use Leppa +10 PP or Refill after you restore PP in game.',
 'Indica los PP actuales y máximos y el precio de una Baya Zanama. Activa el gasto de cinco PP por horda. Si empiezas con 20, quedarán 15. Usa Leppa +10 PP o Recargar tras recuperar PP en el juego.'],['20 PP','−5 PP','15 PP']),
 chapter('clock',179,['Read the odds','Interpreta la probabilidad'],
 ['Set Donator status and start the charm timer when the in-game effect begins. At least one estimates the chance over encounters already logged. A long streak never guarantees the next encounter.',
 'Indica tu estado de donador e inicia el reloj del amuleto al activarlo en el juego. Al menos uno estima la probabilidad acumulada de los encuentros registrados. Una racha larga no garantiza el siguiente.'],['Donator','Charm'],['Donador','Amuleto']),
 chapter('star',130,['Finish a hunt','Termina la búsqueda'],
 ['The warning looks for shiny text and can miss it. Check the game before fleeing. Use Log shiny for a confirmed find, then End session to save the hunt in history and clear its counters.',
 'El aviso busca texto de variocolor y puede fallar. Revisa el juego antes de huir. Registra el variocolor confirmado y termina la sesión para guardar el historial y reiniciar los contadores.'],['Log shiny','End session'],['Registrar variocolor','Terminar sesión'])],
 BoxLens:[
 chapter('box',63,['Build your inventory','Crea tu inventario'],
 ['Choose Add Pokémon, then enter the species, level, nature, moves and stats you know. Choose a PC box or Party and save the entry. Leave unknown IVs blank instead of entering zero.',
 'Pulsa Añadir Pokémon e indica la especie, nivel, naturaleza, movimientos y estadísticas conocidos. Elige una caja o el equipo y guarda la entrada. Deja vacíos los IV desconocidos.'],['Abra','PC','IV / EV']),
 chapter('vision',25,['Review an import','Revisa una importación'],
 ['Use Paste text or send a PC, summary or party reading from PulseVision. Correct names and numbers, select the entries to keep and save the reviewed rows. Discard an incorrect reading without changing your inventory.',
 'Usa Pegar texto o envía una lectura del PC, resumen o equipo desde PulseVision. Corrige nombres y cifras, selecciona las filas que quieras conservar y guárdalas. Descarta lecturas erróneas sin cambiar el inventario.'],['Paste','Review','Save'],['Pegar','Revisar','Guardar']),
 chapter('team',[445,395],['Move a party into the planner','Copia el equipo al planificador'],
 ['Assign members to Party and choose Sync party to planner. Compare the current and incoming lineups before confirming. This replaces your planned lineup only. It never changes the game.',
 'Asigna los miembros al equipo y sincronízalo con el planificador. Compara las dos listas antes de confirmar. Solo se sustituye el equipo planificado. No cambia el juego.'],['Party','Team planner'],['Equipo','Planificador']),
 chapter('build',286,['Prepare a build','Prepara una estrategia'],
 ['Select Plan build and check off moves as you learn them. Look for previous evolution requirements before leveling up. Choose a region and EV multiplier to compare training routes with the target spread.',
 'Elige Planificar estrategia y marca los movimientos que aprendas. Revisa las evoluciones previas antes de subir de nivel. Elige región y multiplicador de EV para comparar rutas de entrenamiento.'],['Moves','EVs','Checklist'],['Movimientos','EV','Lista']),
 chapter('market',132,['Price your team','Calcula el coste del equipo'],
 ['Use Team costs to enter acquisition, moves and equipment. Save the estimate after updating prices. Mark eligible parents as Available for breeding to include them in BreedingLens.',
 'En Coste del equipo, registra la adquisición, los movimientos y los objetos. Guarda la estimación con precios actuales. Marca los padres disponibles para criarlos en BreedingLens.'],['Team costs','BreedingLens'],['Coste del equipo','BreedingLens'])],
 BreedingLens:[
 chapter('egg',445,['Set the final target','Elige el objetivo final'],
 ['Use Load Jolly Garchomp to see an example, or choose your final species. Set its nature, gender and required IVs. Leave a stat flexible when the build does not need it.',
 'Carga el ejemplo de Garchomp alegre o elige la especie final. Indica naturaleza, sexo e IV necesarios. Deja flexible cualquier estadística que no necesites.'],['Garchomp','Jolly','31 Speed'],['Garchomp','Alegre','31 Velocidad']),
 chapter('book',443,['Check inheritance','Comprueba la herencia'],
 ['Choose up to four egg moves and indicate whether the Hidden Ability must be unlocked. Check the listed moves, compatible parents and ability source before committing a breeder.',
 'Elige hasta cuatro movimientos huevo e indica si se necesita la habilidad oculta desbloqueada. Comprueba movimientos, padres compatibles y origen de la habilidad antes de entregar un progenitor.'],['Egg moves','Hidden Ability'],['Movimientos huevo','Habilidad oculta']),
 chapter('box',132,['Use your own breeders','Usa tus propios progenitores'],
 ['Review parents from BoxLens, add breeder details manually or check a PulseVision draft. Verify gender, species and IVs before saving. Include only parents you are willing to spend.',
 'Revisa los padres de BoxLens, añade datos a mano o comprueba un borrador de PulseVision. Verifica sexo, especie e IV antes de guardar. Incluye solo los padres que estés dispuesto a entregar.'],['BoxLens','Ditto','IVs']),
 chapter('market',444,['Compare buying and breeding','Compara compra y crianza'],
 ['Update breeder, brace, Everstone and premium costs. Enter a finished Pokémon quote, then choose Find breeding route. Check the estimated difference against actual listings and the route assumptions.',
 'Actualiza los precios de los padres, objetos recios, Piedra Eterna y suplementos. Introduce el precio del Pokémon terminado y pulsa Buscar ruta de crianza. Contrasta la diferencia estimada con los anuncios actuales.'],['Breed','Buy finished'],['Criar','Comprar']),
 chapter('route',[443,445],['Follow the pairing steps','Sigue los cruces'],
 ['Read the shopping list first. Follow each numbered egg through the breeding tree. Check held items, selected gender and any required evolutions before each pairing. The planner cannot account for every market combination.',
 'Empieza por la lista de compras. Sigue cada huevo numerado en el árbol. Revisa objetos equipados, sexo y evoluciones necesarias antes de cada cruce. El planificador no cubre todas las combinaciones del mercado.'],['Egg 1','Egg 2','Target'],['Huevo 1','Huevo 2','Objetivo'])],
 MarketLens:[
 chapter('chart',52,['Record a real price','Registra un precio real'],
 ['In Prices, enter the item, unit price and quantity. For several listings, paste one per line, for example Leppa Berry | 1250 | 3. Review the rows before saving. The history tracks asking prices you recorded.',
 'En Precios, indica objeto, precio unitario y cantidad. Para varios anuncios pega uno por línea, por ejemplo Leppa Berry | 1250 | 3. Revisa las filas antes de guardar. El historial recoge los precios que registraste.'],['Leppa Berry','¥1,250','× 3']),
 chapter('calc',53,['Account for fees','Incluye las comisiones'],
 ['In Profit, enter units and buy and sell prices per unit. Add other costs and use the actual fee when known. Calculate to see the net result. A high sale price can still leave a loss.',
 'En Beneficio, introduce las unidades y los precios de compra y venta por unidad. Añade otros gastos y la comisión real si la conoces. Calcula el resultado neto. Incluso un precio alto puede dar pérdidas.'],['Sales','Costs','Profit'],['Ventas','Costes','Beneficio']),
 chapter('bag',225,['Track what you own','Controla tus existencias'],
 ['In Portfolio, record a buy before recording a sale. Review your average cost and the latest valuation. An unsold position is an estimate. Use Undo latest trade to correct the last transaction.',
 'En Cartera, registra una compra antes de vender. Revisa el coste medio y la última valoración. La posición sin vender es una estimación. Deshaz la última operación para corregirla.'],['Buy','Sell','Portfolio'],['Comprar','Vender','Cartera']),
 chapter('clock',68,['Compare runs fairly','Compara recorridos'],
 ['In Gym reruns, choose a route, time your run and log wins. Check the cooldown and remaining trainer wins in game. Use Farming to compare net returns per hour after expenses.',
 'En Revancha de gimnasios, elige una ruta, mide la duración y registra victorias. Comprueba la espera y las victorias pendientes en el juego. En Farmeo compara el beneficio neto por hora.'],['Gym reruns','Farming','¥ / h'],['Gimnasios','Farmeo','¥ / h']),
 chapter('spark',263,['Measure harvests and drops','Mide cosechas y objetos'],
 ['In Berry plots, enter planting times and log watering and yield. In Pickup, record location, minutes, encounters, items and expenses. Save samples and compare several runs before choosing a spot.',
 'En Parcelas, introduce las horas de plantación y registra riegos y cosechas. En Recogida, indica lugar, minutos, encuentros, objetos y gastos. Compara varias muestras antes de elegir un lugar.'],['Berry plots','Pickup'],['Parcelas','Recogida'])],
 PulseVision:[
 chapter('vision',137,['Try pasted text first','Empieza con texto pegado'],
 ['Select Town or route. In Review game text, enter Kanto Route 12 and review it in Journey. Include the region for repeated route names. Pasting works without screen access.',
 'Elige Ciudad o ruta. En Revisar texto del juego, escribe Kanto Route 12 y revísalo en Viaje. Incluye la región si la ruta existe en varias zonas. Pegar texto no requiere acceso a la pantalla.'],['Kanto Route 12','Journey'],['Kanto Route 12','Viaje']),
 chapter('scope',474,['Calibrate a small area','Calibra una zona pequeña'],
 ['In PokePulse.exe, keep one PokeMMO window visible. Choose the screen type and game language. Set Left, Top, Width and Height as percentages around the relevant text. Save calibration, scan once and check the result.',
 'En PokePulse.exe, deja visible una ventana de PokeMMO. Elige pantalla e idioma del juego. Ajusta los porcentajes de izquierda, arriba, ancho y alto alrededor del texto. Guarda la calibración y prueba una lectura.'],['Left %','Top %','Width %','Height %'],['Izquierda %','Arriba %','Ancho %','Alto %']),
 chapter('team',133,['Check the destination','Comprueba el destino'],
 ['PC box, party and summary readings go to BoxLens. GTL listings go to MarketLens, parent details to BreedingLens and wild encounters to ShinyLens. Correct errors in the text or draft before saving.',
 'Las cajas, el equipo y los resúmenes van a BoxLens. Los anuncios del GTL van a MarketLens, los padres a BreedingLens y los encuentros a ShinyLens. Corrige errores antes de guardar.'],['BoxLens','MarketLens','BreedingLens']),
 chapter('clock',163,['Control repeated scans','Controla la lectura repetida'],
 ['Choose an interval and start repeated scans only when needed. Stop scanning before changing the crop or switching to BattleLens tracking. Check calibration again after resizing the game.',
 'Elige un intervalo e inicia las lecturas repetidas solo cuando las necesites. Detén la lectura antes de cambiar el recorte o activar BattleLens. Revisa la calibración al cambiar el tamaño del juego.'],['1 s','2 s','4 s','8 s']),
 chapter('shield',19,['Verify automatic counts','Comprueba el recuento automático'],
 ['Wild auto-counting is a separate opt-in. Two matching readings count once. Two blank readings allow the same text to count again. Compare with the game and use Undo for duplicates. Never rely on OCR alone for shiny alerts.',
 'El recuento automático se activa aparte. Dos lecturas iguales cuentan una vez y dos vacías permiten repetir el texto. Comprueba los datos y deshaz duplicados. No dependas solo del OCR para detectar variocolores.'],['Wild encounters','ShinyLens'],['Encuentros salvajes','ShinyLens'])],
 ThreatLens:[
 chapter('battle',[445,130],['Start with both teams','Empieza con ambos equipos'],
 ['Open BattleLens and choose Load practice battle or add at least one Pokémon with HP on each side. Choose ThreatLens. Check active Pokémon, boosts, hazards and remaining HP before trusting the ranking.',
 'Abre BattleLens y carga la práctica o añade al menos un Pokémon con PS a cada lado. Elige ThreatLens. Comprueba Pokémon activos, mejoras, trampas y PS antes de usar la clasificación.'],['BattleLens','ThreatLens']),
 chapter('chart',130,['Separate damage from urgency','Distingue daño y urgencia'],
 ['The team damage alert estimates how much of each teammate’s remaining HP the strongest modeled hit could remove on average. Urgency also weighs Speed and boosts. Inspect the most exposed teammate first.',
 'La alerta calcula qué porcentaje medio de los PS restantes de tu equipo quitarían los golpes más fuertes previstos. La urgencia también considera velocidad y mejoras. Revisa primero al aliado más expuesto.'],['HP','Speed','Boosts'],['PS','Velocidad','Mejoras']),
 chapter('shield',395,['Compare a switch with a free entry','Compara dos tipos de entrada'],
 ['Open the suggested move in Damage. Check whether the proposed teammate survives hazards and a hit on entry. A free entry avoids that hit. Review the predicted reply, priority and Speed before switching.',
 'Abre el movimiento sugerido en Daño. Comprueba si el aliado sobrevive a las trampas y al golpe de entrada. Una entrada libre evita ese golpe. Revisa respuesta, prioridad y velocidad antes de cambiar.'],['Damage','Strategy'],['Daño','Estrategia']),
 chapter('find',65,['Recheck the assumptions','Revisa las suposiciones'],
 ['Correct revealed moves, items and abilities in BattleLens. Recalculate after a switch or HP change. Unknown stats can fit multiple builds. In doubles, evaluate the partner’s actions separately.',
 'Corrige movimientos, objetos y habilidades revelados en BattleLens. Recalcula tras cambios de Pokémon o PS. Varias estrategias pueden encajar. En dobles evalúa aparte al compañero.'],['Moves','Abilities','Items'],['Movimientos','Habilidades','Objetos'])],
 WikiLens:[
 chapter('book',65,['Open the optional reader','Abre el lector opcional'],
 ['Run WikiLens.exe beside PokePulse.exe in the full Windows edition or inside Optional in the portable edition. Type a name such as Alakazam to use the reader without taking a screenshot.',
 'Ejecuta WikiLens.exe junto a PokePulse.exe en la edición completa o dentro de Optional en la portátil. Escribe Alakazam para probarlo sin capturar la pantalla.'],['WikiLens.exe','Alakazam']),
 chapter('scope',25,['Select only the name','Selecciona solo el nombre'],
 ['Select visible name lets you drag a rectangle around visible desktop text. Avoid private areas. Esc cancels. Review the spelling and correct it manually. The reader needs text, not just a sprite.',
 'Select visible name permite marcar un rectángulo alrededor de texto visible del escritorio. Evita datos privados. Esc cancela. Corrige el nombre a mano. El lector necesita texto y no reconoce solo la imagen.'],['Select visible name','Esc']),
 chapter('copy',133,['Choose offline or online','Elige búsqueda local o en línea'],
 ['Choose Copy and paste into PokePulse search for an offline result. Search public wiki opens your browser and sends the displayed name to the wiki. Check the name before sharing it.',
 'Pulsa Copy y pega el nombre en el buscador de PokePulse para consultar sin conexión. Search public wiki abre el navegador y envía el nombre a la wiki. Compruébalo antes de compartirlo.'],['Copy','Ctrl + K','Search public wiki'])]
}

helpSteps.push(...introChapters)
const tourNames=['PokePulse','BattleLens','ThreatLens','ShinyLens','BoxLens','BreedingLens','MarketLens','PulseVision','WikiLens']
function tourPages(name){
 if(name==='PokePulse')return helpSteps
 if(name==='BattleLens')return BHelp.chapters()
 return Object.hasOwn(lensChapters,name)?lensChapters[name]:[]
}
function tourName(name){return name==='PokePulse'?helpText('PokePulse introduction','Introducción a PokePulse'):name}
function tourButton(name){
 return btn(helpText(name+' '+(state.language==='en'?'tutorial':translate('Tutorial')),'Tutorial de '+name),'moduleTour:'+name,'tutorial','chip')
}
function tourToolbar(){
 const name=page==='Wiki'?'WikiLens':page==='BattleLens'&&BL.tab==='threats'?'ThreatLens':page
 return Object.hasOwn(lensChapters,name)?'<div class="moduleTour" translate="no">'+tourButton(name)+'</div>':''
}
function seenGuides(list){return Array.isArray(list)?tourNames.filter(n=>list.includes(n)):[]}
let tourStep=0,tourLanguage='en',tourReturn=null,tourBook='PokePulse'
function chooseGuide(name,step=0){
 if(!tourNames.includes(name)||!Number.isInteger(step)||!tourPages(name)[step])return false
 tourBook=name;tourStep=step
 if(name==='PokePulse'){
  if(!state.tutorialSeen){state.tutorialSeen=true;save()}
 }else{
  state.v2??={}
  const seen=seenGuides(state.v2.tourSeen)
  if(!seen.includes(name)){
   state.v2.tourSeen=[...seen,name]
   if(name==='BattleLens')state.battleTourSeen=true
   save()
  }
 }
 return true
}
function guideChange(id,value){
 if(!$('tutorial')?.open)return
 if(id==='tourLang'){state.language=languageCode(value);save();return paintTour(id)}
 if(id==='tourGuide'&&chooseGuide(value))paintTour(id)
 if(id==='tourChapter'&&chooseGuide(tourBook,Number(value)))paintTour(id)
}

function replayButton(){
 const label=helpText('Replay tutorial','Repetir tutorial')
 return btn('<span>Tutorial</span>','tutorial','tutorial','chip replay',label)
}
function helpSwitch(id){
 return `<label class="helpSwitch" translate="no"><input type="checkbox" id="${id}" ${state.ignoreHelp?'checked':''}>${helpText('Ignore all help prompts','Omitir todos los avisos de ayuda')}</label>`
}
function helpSettings(){
 return card(`<div class="between">${heading('tutorial','Tutorial')}${btn(helpText('Replay tutorial','Repetir tutorial'),'tutorial','right','chip')}</div>
 <div class="wrap" translate="no">${tourNames.slice(1).map(name=>btn(name,'moduleTour:'+name,'tutorial','chip')).join('')}</div>
 ${helpSwitch('ignoreHelp')}<p translate="no">${helpText('Hides automatic tutorials and tips. You can still replay the tutorial. Timer preferences and important warnings are unchanged.','Oculta los tutoriales y consejos automáticos. Puedes repetir el tutorial. Se mantienen las preferencias de avisos y las advertencias importantes.')}</p>`,'stack tight')
}
function setHelpQuiet(value){
 state.ignoreHelp=value===true
 document.body.classList.toggle('quietHelp',state.ignoreHelp)
 for(const name of ['ignoreHelp','tourQuiet'])if($(name))$(name).checked=state.ignoreHelp
 save()
}
function showTour(auto=false,name='PokePulse'){
 const box=$('tutorial')
 if(!box||box.open||$('modal')?.open||!tourNames.includes(name))return
 if(auto&&(state.ignoreHelp||(name==='PokePulse'?(state.tutorialSeen||returningTrainer):seenGuides(state.v2?.tourSeen).includes(name))))return
 if(!chooseGuide(name))return
 tourReturn=document.activeElement
 tourLanguage=state.language
 box.oncancel=e=>{e.preventDefault();endTour()}
 paintTour()
 box.showModal()
 $('tourNext').focus({preventScroll:true})
}
function paintTour(focus='tourNext'){
 const pages=tourPages(tourBook),step=pages[tourStep],box=$('tutorial'),last=tourStep===pages.length-1
 const t=helpText,spanish=state.language==='es',tags=spanish&&step.esTags||step.tags
 box.lang=state.language
 box.innerHTML=`<div class="tourTop"><b>${ic(step.icon,17)}<select id="tourGuide" aria-label="${t('Choose tutorial','Elegir tutorial')}">${tourNames.map(name=>`<option value="${name}"${name===tourBook?' selected':''}>${tourName(name)}</option>`).join('')}</select></b>
  ${languageSelect('tourLang')}</div>
  <select id="tourChapter" aria-label="${t('Jump to chapter','Ir al capítulo')}">${pages.map((p,i)=>`<option value="${i}"${i===tourStep?' selected':''}>${i+1}. ${esc(t(...p.heading))}</option>`).join('')}</select>
  <div class="tourExample" aria-hidden="true"><div class="tourArt">${step.art.map(i=>pic(D[i],'tourPic')).join('')}</div>
  <div class="tourTags">${tags.map(tag=>'<span>'+esc(spanish?tag:translate(tag))+'</span>').join('')}</div></div>
  <div class="tourCopy" aria-live="polite" aria-atomic="true"><div class="tourMeter">
  <span>${t('Step','Paso')} ${tourStep+1} ${t('of','de')} ${pages.length}</span>
  <div aria-hidden="true">${pages.map((_,i)=>'<i class="'+(i<=tourStep?'lit':'')+'"></i>').join('')}</div></div>
  <h2 id="tourHeading">${t(...step.heading)}</h2><p id="tourText">${t(...step.body)}${tourBook==='PokePulse'&&step.icon==='clock'?' '+uiExtra(42):''}</p></div>
  ${tourBook==='PokePulse'&&tourStep===0?Transfer.tutorial():''}
  <div class="tourOptions">${helpSwitch('tourQuiet')}</div>
  <div class="tourActions"><button data-act="tourSkip" class="tourSkip">${t('Skip','Omitir')}</button>
  ${tourStep?btn(t('Back','Atrás'),'tourBack','','btn'):''}
  <button id="tourNext" class="btn primary" data-act="tourNext">${last?t('Finish','Finalizar'):t('Next','Siguiente')}${ic(last?'check':'right',16)}</button></div>`
 box.scrollTop=0
 if(box.open)$(focus)?.focus({preventScroll:true})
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
 if(k==='tourSkip'||(k==='tourNext'&&tourStep===tourPages(tourBook).length-1))return endTour()
 if(k==='tourNext')tourStep++
 if(k==='tourBack'&&tourStep)tourStep--
 paintTour()
}
