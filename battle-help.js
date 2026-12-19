// Inline, replayable guide. Opening or skipping it never starts capture.
const BHelp=(()=>{
 const t=helpText
 const steps=[
 ['live','battle','First battle','Primer combate',
  'Choose Load practice battle to explore Garchomp against a boosted Gyarados. Practice runs locally with capture off and cannot enter your history. For your own match choose New battle, select PvP or PvE and singles or doubles. Choose whether to import Team Planner.',
  'Usa Cargar práctica para probar a Garchomp frente a Gyarados potenciado. La práctica es local, sin captura ni historial. Para tu partida elige Nuevo combate, PvP o PvE e individual o dobles. Puedes importar tu equipo del planificador.'],
 ['live','team','Build both sides','Prepara ambos equipos',
  'Use + to add up to six different species per side. Start with unknown moves or try a suggested set. Imported teams use saved moves, training and IVs when available. Review the defaults in Edit. Select a portrait to switch a Pokémon in, edit it, remove it or pin the matchup. In doubles choose the slot being replaced.',
  'Usa + para añadir hasta seis especies distintas por lado. Elige movimientos desconocidos o una estrategia sugerida. La importación usa movimientos, entrenamiento e IV guardados cuando existen. Revisa Editar. Selecciona un retrato para cambiar, editar, quitar o fijar. En dobles elige la posición que cambia.'],
 ['settings','scope','Calibrate the game window','Calibra la ventana',
  'Open one PokeMMO window and show only battle messages. In Settings set the left edge, top edge, width and height of the battle log as percentages of the game area. A box covering the bottom-left quarter uses 0, 50, 50, 50. Check the diagram. In singles you can add two boxes around printed HP percentages. Plain bars are not read.',
  'Abre una ventana de PokeMMO y muestra solo mensajes de combate. En Ajustes indica el borde izquierdo, superior, ancho y alto del registro en porcentajes. El cuarto inferior izquierdo corresponde a 0, 50, 50, 50. Comprueba el diagrama. En individuales puedes añadir recuadros para porcentajes escritos de PS. No se leen barras sin texto.'],
 ['settings','shield','Start and stop reading','Inicia y detén la lectura',
  'Choose the game language and reading interval. Short intervals catch changes faster and use more resources. Save calibration stops any current reading. From PokePulse.exe, choose Start tracking and confirm. Capture only targets the game window, continues between app tabs and never sends inputs. Check game rules before competitive use. Stop tracking turns it off.',
  'Elige idioma del juego y frecuencia. Los intervalos cortos requieren más recursos. Guardar calibración detiene la lectura. En PokePulse.exe pulsa Iniciar lectura y confirma. Solo se captura el juego, incluso al cambiar de pestaña de PokePulse. Nunca se envían órdenes. Verifica las reglas antes de competir. Usa Parar lectura para detenerla.'],
 ['live','book','Check what was read','Comprueba la lectura',
  'Gray means off, amber means waiting, green means reading and red means a problem. Restore a minimized game, check your Windows OCR language and adjust the boxes if events are missing. You can paste new battle lines once or record moves manually, even in the standalone HTML. The log shows recent events. Undo reverses the last batch or edit.',
  'Gris significa apagado, amarillo en espera, verde leyendo y rojo error. Restaura el juego minimizado, comprueba el idioma OCR de Windows y ajusta las áreas si faltan eventos. Puedes pegar líneas nuevas una vez o registrar movimientos a mano, incluso en HTML. Deshacer revierte el último lote o edición.'],
 ['live','build','Correct the evidence','Corrige los datos',
  'An em dash means unknown. The ≈ sign marks estimates and presets. Unknown opponents start with 0 EVs and 0 IVs in all six stats and a neutral nature. BattleLens respects your team, suggested sets you choose and values you enter in Edit. Use Edit for known level, HP, status, item, ability, nature, moves, EVs, IVs and stages. Keep the estimate box checked for guesses. Set HP to zero to mark a faint. Move-specific settings include friendship and Hidden Power type.',
  'La raya indica un dato desconocido. ≈ indica estimaciones o estrategias sugeridas. Los rivales desconocidos empiezan con 0 EV y 0 IV en las seis estadísticas y naturaleza neutra. BattleLens respeta los datos de tu equipo, las estrategias sugeridas que elijas y los valores que introduzcas en Editar. En Editar puedes indicar nivel, PS, estado, objeto, habilidad, naturaleza, movimientos, EV, IV y niveles. Marca la casilla de estimación para tus suposiciones. Usa 0 PS para indicar un debilitado. En Ajustes de movimientos puedes indicar amistad y tipo de Poder Oculto.'],
 ['live','zap','Track remaining PP','Controla los PP',
  'Click a move to record a use or PP effect. In singles you can include the target’s HP loss in points or percent and mark a critical hit. Skip KO losses. In doubles select the actual target for a single-target move. Pressure can increase cost. Spite removes up to four PP, Grudge empties the attack and Leppa restores up to ten. Ether and Elixir can restore PP too. Never count the same event twice. Green percentages estimate single-hit matchup damage relative to maximum HP. Correct PP and maximum in Edit if you know them. An interval accounts for uncertain PP Ups, Pressure or a missed start. Check any flagged inconsistency.',
  'Pulsa un movimiento para registrar un uso o efecto. En individuales puedes añadir los PS perdidos en puntos o porcentaje y marcar un golpe crítico. Omite las pérdidas por KO. En dobles elige el objetivo real. Presión puede aumentar el gasto. Spite quita hasta cuatro PP, Grudge los agota y la Baya Zanama recupera hasta diez. Éter y Elixir también restauran PP. Evita duplicados. El porcentaje verde estima daño sobre PS máximos si acierta. Corrige PP y máximos conocidos en Editar. Un intervalo refleja dudas sobre Más PP, Presión o el inicio del combate. Revisa los avisos.'],
 ['live','map','Turns and field effects','Turnos y campo',
  'Use Next turn only if the reader missed a turn. Edit field sets weather, screens, rooms, Tailwind and hazards for each team. Enter layers for hazards and turns for timed effects. Counters tick down as turns change. Correct estimated durations when items extend them. Field settings can change damage, Speed and entry damage.',
  'Usa Siguiente turno solo si se omitió uno. Editar campo ajusta clima, pantallas, espacios, Viento Afín y trampas. Indica capas de trampas o turnos restantes. Los contadores bajan cada turno. Corrige la duración si un objeto la amplía. El campo puede cambiar el daño, la Velocidad y el daño al entrar.'],
 ['threats','shield','Read ThreatLens','Interpreta ThreatLens',
  'Live battle highlights the opponent whose strongest hits threaten the largest average share of your team’s remaining HP. Check the most exposed teammate and a possible response. A free switch avoids taking a hit on entry. Select either move to check damage. ThreatLens also weighs Speed, boosts and other factors for its urgency ranking. Check the matchup grid for other options. Unknown moves and partners can change the result.',
  'Combate destaca al rival cuyos golpes más fuertes amenazan el mayor porcentaje medio de los PS restantes de tu equipo. Revisa el aliado más expuesto y una respuesta posible. Una entrada libre evita recibir un golpe al cambiar. Pulsa un movimiento para comprobar el daño. ThreatLens también considera Velocidad y mejoras al ordenar las amenazas. Busca alternativas en la tabla de cruces. Los movimientos ocultos y los compañeros pueden cambiar el resultado.'],
 ['damage','calc','Compare attacks','Compara ataques',
  'Pick two portraits or follow the active pair. Select a damaging move in each direction and compare Speed at equal priority, hazards, damage and KO chances. You can toggle critical hits for either side. In singles, matching a known direct attack to an HP drop narrows the possible opponent stats. Your hits estimate HP and Defense or Special Defense. Their hits estimate Attack or Special Attack. These ranges inform later damage, ThreatLens and KO estimates. In Damage, review the ranges or choose Reset estimates. HP rounding, hidden items and unknown builds can change the results.',
  'Elige dos retratos o sigue la pareja activa. Selecciona un ataque en cada dirección y compara Velocidad con igual prioridad, trampas, daño y probabilidad de KO. Puedes activar críticos para cada lado. En individuales, al vincular un ataque directo conocido con una pérdida de PS, se acotan las posibles estadísticas del rival. Tus golpes estiman PS y Defensa o Defensa Especial. Los del rival estiman Ataque o Ataque Especial. Estos intervalos se usan para calcular daño, ThreatLens y probabilidades de KO. En Daño puedes consultarlos o elegir Restablecer estimaciones. El redondeo de PS, los objetos ocultos y las estrategias desconocidas pueden cambiar los resultados.'],
 ['damage','chart','Work backward from damage','Deduce EV e IV',
  'In Infer EVs and IVs, select the observed move, attacker or defender, nature and hit count. Enter exact HP lost per use, separated by commas, under the same conditions. Mark KO if fainting capped the damage. Choose Find possible stats to see compatible values. For supported moves, Use for this battle applies the observation to the opponent estimate. Manage manual values and guesses separately in Edit.',
  'En Inferir EV e IV elige el movimiento observado, atacante o defensor, naturaleza y número de golpes. Escribe los PS exactos perdidos por uso, separados por comas, bajo las mismas condiciones. Marca KO si el debilitamiento limitó el daño. Pulsa Buscar estadísticas posibles para ver valores compatibles. Con movimientos compatibles, Usar en este combate incorpora la observación a la estimación del rival. Gestiona los valores manuales y tus suposiciones por separado en Editar.'],
 ['sim','spark','Test a different set','Prueba otra estrategia',
  'Use Simulate this pair in Damage to copy the matchup. Edit either set, change weather or add another Pokémon. All simulator changes stay separate from live observations. Reset from live replaces the copy. Clear simulator starts with two empty sides. Close the app to discard unsaved calculations.',
  'En Daño, Simular esta pareja copia el cruce. Edita los conjuntos, cambia el clima o añade otro Pokémon. Los ajustes del simulador no afectan al combate. Copiar del combate sustituye la copia. Vaciar simulador deja ambos equipos vacíos. Al cerrar se pierden los cálculos sin guardar.'],
 ['live','scope','Wild encounters','Encuentros salvajes',
  'Start a PvE battle and add a wild target. Check possible escape and self-KO moves, False Swipe and status warnings. Choose the target and ball, confirm catch rate, current and maximum HP and status. Adjust the multiplier when special ball conditions apply. The catch estimate is approximate. Check the encounter rules in game.',
  'Inicia un combate PvE y añade el objetivo salvaje. Revisa posibles huidas, autodestrucción, Falso Tortazo y estados. Elige objetivo y Ball, verifica ratio de captura, PS actuales y máximos y estado. Ajusta el multiplicador de Balls especiales. La captura es aproximada. Verifica las reglas del encuentro.'],
 ['live','up','Keep the match in sight','Mantén el combate visible',
  'Pop out opens a compact read-only monitor. Browsers with document picture-in-picture can keep it above the game. Others use a normal popup. The sidebar shows a small battle summary while you visit other pages. Stop tracking before you leave the match. No tracking restarts automatically on launch.',
  'Separar abre un monitor de solo lectura. Los navegadores compatibles con imagen en imagen pueden mantenerlo encima del juego. Otros abren una ventana normal. La barra lateral resume el combate mientras navegas. Detén la lectura al terminar. No se reinicia sola al abrir la aplicación.'],
 ['history','clock','Finish and review','Termina y revisa',
  'In Live battle choose Finish & save and select the outcome. Opponent stat estimates stay in memory for this battle and clear when it ends or you start another. History keeps up to 50 summaries on this device with teams, PP, duration, recognized actions and event counts by turn. Raw chat, screenshots and predictions are excluded. Use Review, Export JSON or Delete battle. Replay this guide with BattleLens tutorial.',
  'En Combate pulsa Terminar y guardar y elige el resultado. Las estimaciones del rival solo están en memoria durante el combate y se borran al terminarlo o iniciar otro. Historial conserva hasta 50 resúmenes en este dispositivo con equipos, PP, duración, acciones reconocidas y eventos por turno. Se excluyen el chat sin procesar, las capturas y las predicciones. Usa Revisar, Exportar JSON o Eliminar combate. Repite la guía con Tutorial de BattleLens.']
 ]
 let index=null
 function view(){
  if(index===null){
   if(state.battleTourSeen||state.ignoreHelp)return ''
   index=0;state.battleTourSeen=true;save()
  }
  const step=steps[index],end=index===steps.length-1
  return `<section class="blGuide stack tight" aria-label="${t('BattleLens tutorial','Tutorial de BattleLens')}">
  <div class="between"><div class="wrap"><b>${ic('tutorial',18)} BattleLens</b><span class="tag">${index+1} / ${steps.length}</span>
   <select id="blHelpJump" aria-label="${t('Tutorial chapter','Capítulo')}">${steps.map((x,i)=>`<option value="${i}" ${i===index?'selected':''}>${i+1}. ${t(x[2],x[3])}</option>`).join('')}</select></div>
   ${btn(t('Skip tutorial','Omitir tutorial'),'blHelpClose','x','chip')}</div>
   <div class="blMeter"><i style="width:${(index+1)*100/steps.length}%"></i></div>
   <div class="blExplain" aria-live="polite"><span>${ic(step[1],25)}</span><div><h2 tabindex="-1" id="blHelpHeading">${t(step[2],step[3])}</h2><p>${t(step[4],step[5])}</p></div></div>
   <div class="between">${btn(t('Open relevant tab','Ir a la pestaña'),'blHelpOpen','scope','chip')}
   <div class="wrap">${index?btn(t('Back','Atrás'),'blHelpBack','left','chip'):''}${btn(end?t('Finish','Finalizar'):t('Next','Siguiente'),end?'blHelpClose':'blHelpNext',end?'check':'right','btn primary')}</div></div></section>`
 }
 function action(k,v){
  if(k==='blHelpClose'){index=null;state.battleTourSeen=true;save();render();return}
  if(k==='blHelp'){index=0;state.battleTourSeen=true;save()}
  else if(k==='blHelpNext')index=Math.min(index+1,steps.length-1)
  else if(k==='blHelpBack')index=Math.max(0,index-1)
  else if(k==='blHelpJump'&&steps[+v])index=+v
  if(k!=='blHelp')BL.restoreTab(steps[index][0])
  render()
  $('blHelpHeading')?.focus({preventScroll:true})
  if(k==='blHelpOpen')$('blBody')?.scrollIntoView({block:'start'})
 }
 document.addEventListener('change',e=>{if(e.target.id==='blHelpJump')action('blHelpJump',e.target.value)})
 return {view,action}
})()
