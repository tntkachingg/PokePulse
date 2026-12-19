// The Windows bridge owns the game path. Never include it in the profile,
// backups, external requests, a command line or the HTML template.
const PlayGame=(()=>{
 const languages=['en','es','pt-BR','fr','de','it','zh-CN']
 const copy={
  play:['Play PokeMMO','Jugar a PokeMMO','Jogar PokeMMO','Jouer à PokeMMO','PokeMMO spielen','Gioca a PokeMMO','启动 PokeMMO'],
  browse:['Choose PokeMMO.exe','Elegir PokeMMO.exe','Selecionar PokeMMO.exe','Choisir PokeMMO.exe','PokeMMO.exe auswählen','Scegli PokeMMO.exe','选择 PokeMMO.exe'],
  change:['Change file','Cambiar archivo','Trocar arquivo','Changer de fichier','Datei ändern','Cambia file','更换文件'],
  forget:['Forget path','Olvidar ruta','Esquecer caminho','Oublier le chemin','Pfad vergessen','Dimentica percorso','清除路径'],
  note:[
   'Choose PokeMMO.exe in your game folder. You can then start the game from the Dashboard. The path stays on this PC. Forgetting it leaves your game installed.',
   'Elige PokeMMO.exe en la carpeta del juego para abrirlo desde el Panel. La ruta se guarda en este equipo. Olvidarla no desinstala el juego.',
   'Selecione PokeMMO.exe na pasta do jogo para iniciá-lo pelo Painel. O caminho fica neste PC. Esquecê-lo não desinstala o jogo.',
   'Choisissez PokeMMO.exe dans le dossier du jeu pour le lancer depuis le tableau de bord. Le chemin reste sur ce PC. L’oublier ne désinstalle pas le jeu.',
   'Wähle PokeMMO.exe im Spielordner aus, um das Spiel über die Übersicht zu starten. Der Pfad bleibt auf diesem PC. Das Entfernen des Pfads deinstalliert das Spiel nicht.',
   'Scegli PokeMMO.exe nella cartella del gioco per avviarlo dalla schermata principale. Il percorso rimane su questo PC. Dimenticarlo non disinstalla il gioco.',
   '在游戏目录中选择 PokeMMO.exe，即可从仪表盘启动游戏。路径仅保存在本机。清除路径不会卸载游戏。'
  ],
  unsupported:['Open PokePulse.exe on Windows to set up game launch.','Abre PokePulse.exe en Windows para configurar el inicio del juego.','Abra PokePulse.exe no Windows para configurar a inicialização do jogo.','Ouvrez PokePulse.exe sous Windows pour configurer le lancement du jeu.','Öffne PokePulse.exe unter Windows, um den Spielstart einzurichten.','Apri PokePulse.exe su Windows per configurare l’avvio del gioco.','请在 Windows 上打开 PokePulse.exe 以设置游戏启动功能。'],
  picked:['Game selected. Press Play PokeMMO to launch.','Juego seleccionado. Pulsa Jugar a PokeMMO para abrirlo.','Jogo selecionado. Clique em Jogar PokeMMO para abrir.','Jeu sélectionné. Cliquez sur Jouer à PokeMMO pour le lancer.','Spiel ausgewählt. Klicke zum Starten auf PokeMMO spielen.','Gioco selezionato. Premi Gioca a PokeMMO per avviarlo.','已选择游戏。点击“启动 PokeMMO”即可开始。'],
  missing:['Game file missing. Choose PokeMMO.exe again.','No se encontró el juego. Vuelve a elegir PokeMMO.exe.','Jogo não encontrado. Selecione PokeMMO.exe novamente.','Jeu introuvable. Sélectionnez à nouveau PokeMMO.exe.','Spiel nicht gefunden. Wähle PokeMMO.exe erneut aus.','Gioco non trovato. Scegli di nuovo PokeMMO.exe.','找不到游戏文件，请重新选择 PokeMMO.exe。'],
  invalid:['Select the original PokeMMO.exe from your game folder.','Selecciona el PokeMMO.exe original de la carpeta del juego.','Selecione o PokeMMO.exe original na pasta do jogo.','Sélectionnez le fichier PokeMMO.exe d’origine dans le dossier du jeu.','Wähle die ursprüngliche PokeMMO.exe im Spielordner aus.','Seleziona il file PokeMMO.exe originale nella cartella del gioco.','请选择游戏目录中的原始 PokeMMO.exe。'],
  running:['PokeMMO is already running.','PokeMMO ya está abierto.','PokeMMO já está aberto.','PokeMMO est déjà ouvert.','PokeMMO läuft bereits.','PokeMMO è già in esecuzione.','PokeMMO 已在运行。'],
  started:['Opening PokeMMO…','Abriendo PokeMMO…','Abrindo PokeMMO…','Ouverture de PokeMMO…','PokeMMO wird gestartet…','Avvio di PokeMMO…','正在启动 PokeMMO…'],
  cleared:['Path forgotten. Your game files are unchanged.','Ruta olvidada. Los archivos del juego siguen intactos.','Caminho removido. Os arquivos do jogo continuam intactos.','Chemin oublié. Les fichiers du jeu sont intacts.','Pfad entfernt. Die Spieldateien bleiben erhalten.','Percorso rimosso. I file di gioco sono rimasti intatti.','路径已清除。游戏文件未更改。'],
  error:['Could not complete the request. Check the game path in Settings and try again.','No se pudo completar la solicitud. Revisa la ruta en Ajustes e inténtalo de nuevo.','Falha na solicitação. Confira o caminho em Configurações e tente novamente.','Échec de la demande. Vérifiez le chemin dans les paramètres et réessayez.','Vorgang fehlgeschlagen. Prüfe den Pfad in den Einstellungen und versuche es erneut.','Operazione non riuscita. Verifica il percorso nelle Impostazioni e riprova.','操作失败。请在设置中检查游戏路径，然后重试。']
 }
 const t=key=>copy[key][languages.indexOf(state.language)]||copy[key][0]
 const available=()=>typeof window.pokePulseGame==='function'
 const responses=['picked','ready','missing','running','started','error','cancelled','cleared','invalid','unconfigured']
 const playIcon='<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M4 3.6c0-1.2 1.3-2 2.4-1.4l10.2 6.4a1.6 1.6 0 0 1 0 2.8L6.4 17.8A1.6 1.6 0 0 1 4 16.4z"/></svg>'
 let configured=false,path='',missing=false,loaded=false,pending=false,status=''
 function play(id){
  return `<button type="button" id="${id}" data-game-launch="play" class="btn primary playGameButton" translate="no">${playIcon}${t('play')}</button>`
 }
 function button(){
  if(!available())return ''
  return play('playGameDashboard')+'<small id="playGameHint" translate="no" role="status" hidden></small>'
 }
 function settings(){
  const body=available()?`<p>${t('note')}</p>
    <div id="playGamePath" dir="ltr" translate="no" hidden></div>
    <div class="wrap">
     ${play('playGameLaunch')}
     <button type="button" class="btn" id="playGameBrowse" data-game-launch="pick">${t('browse')}</button>
     <button type="button" class="chip" id="playGameForget" data-game-launch="forget" hidden>${t('forget')}</button>
    </div><small id="playGameStatus" role="status" hidden></small>`:`<p>${t('unsupported')}</p>`
  return card(`<div class="stack tight" translate="no" id="playGameSettings"><h2 class="accentTitle">${playIcon}${t('play')}</h2>${body}</div>`)
 }
 function refresh(){
  const choose=!configured||missing
  for(const id of ['playGameDashboard','playGameLaunch','playGameBrowse','playGameForget']){
   const el=$(id)
   if(!el)continue
   el.disabled=pending
   if(id==='playGameLaunch')el.hidden=choose
   if(id==='playGameDashboard')el.title=t(choose?'browse':'play')
   if(id==='playGameBrowse')el.textContent=t(choose?'browse':'change')
   if(id==='playGameForget')el.hidden=!configured
  }
  const file=$('playGamePath')
  if(file){file.textContent=path;file.hidden=!configured}
  for(const id of ['playGameHint','playGameStatus']){
   const el=$(id)
   if(!el)continue
   el.textContent=Object.hasOwn(copy,status)?t(status):''
   el.hidden=!el.textContent
   el.dataset.issue=String(['missing','invalid','error'].includes(status))
  }
 }
 async function send(action){
  if(pending||!available())return
  pending=true
  refresh()
  try{
   const response=await window.pokePulseGame(action)
   if(!responses.includes(response?.status)||typeof response.configured!=='boolean'||
      (response.configured&&(typeof response.path!=='string'||!response.path)))throw Error('launcher')
   loaded=true
   const same=response.configured&&response.path===path
   configured=response.configured
   path=configured?response.path:''
   missing=response.status==='missing'||(same&&missing&&['cancelled','invalid','error'].includes(response.status))
   status=response.status==='cancelled'?(missing?'missing':''):response.status
   if(action==='play'&&status==='unconfigured')status='missing'
  }catch{status='error'}
  finally{pending=false;refresh()}
 }
 document.addEventListener('click',e=>{
  const target=e.target.closest?.('button[data-game-launch]')
  if(!target||target.disabled||pending||!available())return
  const action=target.dataset.gameLaunch
  if(!['pick','play','forget'].includes(action))return
  void send(action==='play'&&(!configured||missing)?'pick':action)
 })
 function mounted(){
  if(!available()||!($('playGameDashboard')||$('playGameBrowse')))return
  if(!loaded&&!pending)void send('status')
  else refresh()
 }
 return {button,settings,mounted,available}
})()
