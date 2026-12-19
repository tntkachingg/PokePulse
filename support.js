// Reports are composed on GitHub. Only the release and an allowlisted section
// can leave the app. Developer mode changes this window's presentation only.
const Support=(()=>{
 const issues='https://github.com/tntkachingg/PokePulse/issues'
 const languages=['en','es','pt-BR','fr','de','it','zh-CN']
 const copy={
  report:['Report a bug','Informar de un error','Relatar um erro','Signaler un bug','Fehler melden','Segnala un errore','报告问题'],
  topic:['Affected section','Sección afectada','Seção afetada','Section concernée','Betroffener Bereich','Sezione interessata','相关功能'],
  general:['General','General','Geral','Général','Allgemein','Generale','常规'],
  updates:['Updates','Actualizaciones','Atualizações','Mises à jour','Updates','Aggiornamenti','更新'],
  public:['Public on GitHub','Público en GitHub','Público no GitHub','Public sur GitHub','Öffentlich auf GitHub','Pubblico su GitHub','在 GitHub 上公开'],
  explain:[
   'Only the version and section are prefilled. Sign in on GitHub, describe what went wrong and select Create to publish. Leave out private details.',
   'Solo se incluyen la versión y la sección. Inicia sesión en GitHub, describe el problema y pulsa Crear para publicar. Omite los datos privados.',
   'Só a versão e a seção são preenchidas. Entre no GitHub, descreva o problema e selecione Criar para publicar. Não inclua dados privados.',
   'Seules la version et la section sont préremplies. Connectez-vous à GitHub, décrivez le problème et choisissez Créer pour publier. Omettez les données privées.',
   'Nur Version und Bereich werden vorausgefüllt. Melde dich bei GitHub an, beschreibe das Problem und wähle Erstellen, um es zu veröffentlichen. Lass private Daten weg.',
   'Solo la versione e la sezione sono precompilate. Accedi a GitHub, descrivi il problema e scegli Crea per pubblicare. Ometti i dati privati.',
   '仅预填版本和功能名称。登录 GitHub 后描述问题，选择“创建”即可公开发布。请勿包含隐私信息。'],
  compose:['Continue to GitHub','Continuar en GitHub','Continuar no GitHub','Continuer sur GitHub','Weiter zu GitHub','Continua su GitHub','前往 GitHub'],
  open:['Open reports','Informes abiertos','Relatos em aberto','Signalements ouverts','Offene Meldungen','Segnalazioni aperte','未解决的问题'],
  closed:['Closed reports','Informes cerrados','Relatos encerrados','Signalements fermés','Geschlossene Meldungen','Segnalazioni chiuse','已关闭的问题'],
  key:['Developer key','Clave de desarrollador','Chave de desenvolvedor','Clé développeur','Entwicklerschlüssel','Chiave sviluppatore','开发者密钥'],
  dev:['Developer mode','Modo de desarrollador','Modo de desenvolvedor','Mode développeur','Entwicklermodus','Modalità sviluppatore','开发者模式'],
  hint:['Local shortcuts for this window. GitHub controls who can manage reports.','Atajos locales para esta ventana. GitHub controla quién puede gestionar los informes.','Atalhos locais para esta janela. O GitHub controla quem pode gerenciar os relatos.','Raccourcis locaux pour cette fenêtre. GitHub gère les droits sur les signalements.','Lokale Verknüpfungen für dieses Fenster. GitHub regelt die Berechtigungen für Meldungen.','Scorciatoie locali per questa finestra. GitHub gestisce i permessi per le segnalazioni.','仅在当前窗口启用快捷方式。管理问题的权限由 GitHub 控制。'],
  unlock:['Unlock','Desbloquear','Desbloquear','Déverrouiller','Entsperren','Sblocca','解锁'],
  lock:['Lock','Bloquear','Bloquear','Verrouiller','Sperren','Blocca','锁定'],
  wrong:['Incorrect key. Try again.','Clave incorrecta. Inténtalo de nuevo.','Chave incorreta. Tente novamente.','Clé incorrecte. Réessayez.','Falscher Schlüssel. Versuche es erneut.','Chiave errata. Riprova.','密钥错误，请重试。'],
  fail:['Key verification unavailable. Open the desktop app.','No se puede verificar la clave. Abre la aplicación de escritorio.','Não foi possível verificar a chave. Abra o aplicativo para computador.','Vérification indisponible. Ouvrez l’application de bureau.','Prüfung nicht verfügbar. Öffne die Desktop-App.','Verifica non disponibile. Apri l’app desktop.','无法验证密钥。请打开桌面应用。'],
  observed:['What happened?','¿Qué ocurrió?','O que aconteceu?','Que s’est-il passé ?','Was ist passiert?','Che cosa è successo?','实际发生了什么？'],
  steps:['Steps to reproduce','Pasos para reproducirlo','Passos para reproduzir','Étapes pour reproduire','Schritte zum Reproduzieren','Passaggi per riprodurre il problema','复现步骤'],
  expected:['What did you expect?','¿Qué esperabas?','O que você esperava?','Que deviez-vous obtenir ?','Was hast du erwartet?','Che cosa ti aspettavi?','预期结果是什么？']
 }
 const t=k=>copy[k][languages.indexOf(state.language)]||copy[k][0]
 const sections=()=>['General',...Object.values(navs).flatMap(group=>Object.keys(group)),'Settings','Updates','WikiLens','Discord']
 const label=n=>n==='General'?t('general'):n==='Updates'?t('updates'):translate(n)
 const link=(href,text,cls='btn')=>`<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)} ${ic('up',15)}</a>`
 function draft(section){
  const topic=sections().includes(section)?section:'General'
  const url=new URL(issues+'/new')
  url.searchParams.set('title','[Bug] '+topic+' — ')
  url.searchParams.set('body',`PokePulse ${appVersion} · ${topic}\n\n### ${t('observed')}\n\n\n### ${t('steps')}\n\n1. \n\n### ${t('expected')}\n\n`)
  return url.href
 }
 function report(){
  const current=sections().includes(page)?page:'General'
  dialog(t('report'),`<div class="stack" translate="no">
   <div class="between"><b>PokePulse ${appVersion}</b><span class="tag">${t('public')}</span></div>
   <label class="field">${t('topic')}<select id="reportTopic">${sections().map(s=>`<option value="${esc(s)}" ${s===current?'selected':''}>${esc(label(s))}</option>`).join('')}</select></label>
   <p>${t('explain')}</p>
   <div class="wrap"><a id="reportLink" class="btn primary" href="${esc(draft(current))}" target="_blank" rel="noopener noreferrer">${t('compose')} ${ic('up',15)}</a>${link(issues,t('open'))}</div>
   <small class="muted clip">${issues}/new</small>
  </div>`)
  const field=$('reportTopic')
  field?.addEventListener('change',()=>{$('reportLink').href=draft(field.value)})
  field?.focus()
 }
 let active=false, verifying=false, generation=0
 const portrait='<span class="devPortrait"><img src="data:image/png;base64,@@CLEMONT@@" alt="Clemont"></span>'
 function avatar(){
  return active?btn(portrait,'support:tools','','avatar devAvatar',t('dev')):
   btn('<img width="32" height="32" src="data:image/png;base64,@@PROGRAM_ICON@@" alt="">','go:Settings','','avatar wide',translate('Settings'))
 }
 function sidebar(){
  return btn(t('report'),'support:report','bug','nav')+(active?btn(t('dev'),'support:tools','mod','nav active'):'')
 }
 function tools(){
  return `<div class="stack" translate="no"><div class="row">${portrait}<div><b>PokePulse ${appVersion}</b><p>${t('hint')}</p></div></div>
   <div class="wrap">${link(issues+'?q=is%3Aissue%20is%3Aopen%20sort%3Acreated-desc',t('open'),'btn primary')}${link(issues+'?q=is%3Aissue%20is%3Aclosed%20sort%3Aupdated-desc',t('closed'))}${btn(t('lock'),'support:lock','shield')}</div></div>`
 }
 function cardView(){
  return `<section id="devSection" class="card stack tight" translate="no">${heading('mod',active?t('dev'):t('key'))}
   ${active?tools():`<p>${t('hint')}</p><div class="wrap"><input type="password" id="developerKey" aria-label="${t('key')}" aria-describedby="keyError" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••••••">
    <button type="button" class="btn" id="developerUnlock" data-act="support:unlock">${ic('shield')}${t('unlock')}</button></div><small id="keyError" class="bad" role="status"></small>`}
  </section>`
 }
 // The verifier only gates UI shortcuts. It is never a GitHub credential.
 async function matches(value){
  if(!/^[0-9]{8}$/.test(value))return false
  const utf=new TextEncoder(),api=globalThis.crypto.subtle
  const key=await api.importKey('raw',utf.encode(value),'PBKDF2',false,['deriveBits'])
  const bits=await api.deriveBits({name:'PBKDF2',salt:utf.encode('cb5f05b0f03868f825ea4bc592fe8a76'),iterations:600000,hash:'SHA-256'},key,256)
  return Array.from(new Uint8Array(bits),b=>b.toString(16).padStart(2,'0')).join('')==='de828930875346cf8e206633b927bac726020e497a60b400eacc8a58459ea2ee'
 }
 function change(next){
  generation++
  active=next
  render()
  if(next)dialog(t('dev'),tools())
  else $('developerKey')?.focus()
 }
 async function unlock(){
  const input=$('developerKey'),button=$('developerUnlock'),error=$('keyError')
  if(active||verifying||!input||!button||!error)return
  const ticket=generation
  verifying=true;button.disabled=true;input.disabled=true;error.textContent=''
  let ok=false
  try{
   const check=matches(input.value)
   input.value=''
   ok=await check
   if(!ok)error.textContent=t('wrong')
  }catch{error.textContent=t('fail')}
  finally{verifying=false;button.disabled=false;input.disabled=false}
  if(ticket!==generation||input!==$('developerKey'))return
  if(ok)change(true)
  else input.focus()
 }
 function action(v){
  if(v==='report')return report()
  if(v==='unlock')return unlock()
  if(v==='lock'&&active)return change(false)
  if(v==='tools'&&active)dialog(t('dev'),tools())
 }
 document.addEventListener('keydown',e=>{
  if(e.target.id==='developerKey'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();unlock()}
 })
 return {avatar,sidebar,action,cardView,draft,sections,get active(){return active}}
})()
icons.bug='M8 8V6a4 4 0 0 1 8 0v2M7 8h10v7a5 5 0 0 1-10 0zM12 12v8M7 10 4 9 3 6m4 8H2m5 3-3 1-1 3m14-11 3-1 1-3m-4 8h5m-5 3 3 1 1 3'
