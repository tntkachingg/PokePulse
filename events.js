

function validConfig(c){if(!c||typeof c!='object'||![1,1.25,1.5,2].includes(c.scale)||!/^#[0-9a-f]{6}$/i.test(c.highlight))throw Error('Invalid configuration');return {preset:Object.hasOwn(presets,c.preset)?c.preset:'Custom',scale:c.scale,highlight:c.highlight,...Object.fromEntries(Object.keys(flags).map(k=>[k,c[k]===true]))}}
function validatedCharacter(c){
if(c.pokepulse!==1 && c.project065!==1 && c[oldKey]!==1)throw Error()
let a=c.data,arr=(x,fn,n)=>{if(!Array.isArray(x)||!x.every(fn))throw Error();return x.slice(0,n)},pk=n=>Number.isInteger(n)&&!!D[n],str=n=>typeof n=='string'&&n.length<=100
if(!str(a.name)||!['/','F2','F4'].includes(a.hotkey)||!/^#[0-9a-f]{6}$/i.test(a.accent)||!themeList.includes(a.theme))throw Error()
let b={autoInstall:typeof a.autoInstall==='boolean'?a.autoInstall:state.autoInstall,updateAlerts:typeof a.updateAlerts==='boolean'?a.updateAlerts:state.updateAlerts,tutorialSeen:true,ignoreHelp:a.ignoreHelp===undefined?state.ignoreHelp:a.ignoreHelp===true,language:languageCode(a.language),desktopAlerts:false,guidePin:!!a.guidePin,name:a.name,hotkey:a.hotkey,accent:a.accent,compact:!!a.compact,theme:a.theme,stars:arr(a.stars,pk,667),team:arr(a.team,pk,6),pins:arr(a.pins,str,1000),history:arr(a.history,str,80),timers:arr(a.timers,t=>str(t.name)&&Number.isFinite(t.until),1000),config:a.config===undefined||a.config&&typeof a.config==='object'&&!Array.isArray(a.config)&&!Object.keys(a.config).length?{}:validConfig(a.config),training:{},builds:{},ivs:{},ivGoals:{}}
for(let p of P){if(a.builds?.[p.id])b.builds[p.id]=arr(a.builds[p.id],str,4);if(a.training?.[p.id])b.training[p.id]=arr(a.training[p.id],n=>Number.isInteger(n)&&n>=0&&n<=252,6)}
for(const p of P){
 for(const [prop,valid] of [['ivs',v=>v===null||validIV(v)],['ivGoals',validGoal]]){
  const v=a[prop]?.[p.id]
  if(v!==undefined){if(!sixValid(v,valid))throw Error();b[prop][p.id]=v.slice()}
 }
}
b.notes={}
for(let [k,v] of Object.entries(a.notes||{}))if(Object.hasOwn(byItem,k)&&typeof v==='string'&&v.length<=600)b.notes[k]=v
b.battleTourSeen=a.battleTourSeen===true
b.ev=sixValid(a.ev,n=>Number.isInteger(n)&&n>=0&&n<=252)?a.ev.slice():[0,0,0,0,0,0]
b.v2=Pulse.restoreData(a.v2);b.resumePage=a.resumePage!==false;Pulse.checkImport(b);return b}
async function restore(f,all){try{if(!f||f.size>12000000)throw Error();let c=JSON.parse(await f.text());const previous={...state};if(!all){state.config=validConfig(c)}else{
const b=validatedCharacter(c)
if(!confirm(translate('Replace your current PokePulse data with this backup?')))return
Pulse.beforeRestore();Object.assign(state,b)}
if(!save(all)){
 for(const k of Object.keys(state))if(!Object.hasOwn(previous,k))delete state[k]
 Object.assign(state,previous);render();return
}
if(all){trail.length=0;wikiIdx=state.history.length-1}
render();toast('Imported successfully.')}catch{toast('Select a valid PokePulse backup or configuration.')}}
function updateList(){$('results').innerHTML=page=='Pokédex'?dexResults():page=='Pokémon finder'?findResults():guide=='Items'?items():guide=='EV routes'?evList():routeList()}
function teamToggle(n){if(!D[n])return toast('Choose a listed Pokémon first.');if(state.team.length>=6&&!state.team.includes(n))return toast('Team full. Remove a member first.');const persisted=toggle(state.team,n);render();if(persisted!==false)toast(D[n].n+(state.team.includes(n)?' added to team':' removed from team'))}
function setFind(q){clearFinder();query=q;zone='All regions';kind='Any type';ability='Any ability';stat='Any stat';minimum=0;mode='All routes';go('Pokémon finder')}
function dispatchAction(action){
let pos=action.indexOf(':'),k=pos<0?action:action.slice(0,pos),v=pos<0?'':action.slice(pos+1),n=Number(v)
if(k==='exp')return Expedition.action(v)
if(k==='vault')return Vault.action(v)
if(k==='vaultPlan')return BoxLens.fromVault(Vault.current().find(m=>m.id===n))
if(k==='project')return BoxLens.project(v)
if(k==='ins')return Insights.action(v)
if(k==='breedCost')return BreedingLens.sendCost()
if(k.startsWith('bl'))return BL.action(k,v)
if(k==='tutorial'||k.startsWith('tour'))return tourAction(k)
if(k!='compareGo'&&k!='paint'&&$('modal').open)$('modal').close();$('suggest').innerHTML=''
switch(k){
case 'support':return Support.action(v)
case 'mapFocus':if(Journey.focus(v))go('Journey');return
case 'boxPlan':return BoxLens.openPlan(Number(v.split(':')[0]),Number(v.split(':')[1])||0)
case 'jump':return Pulse.jump(v)
case 'pulse':return Pulse.action(v)
case 'hunt':return ShinyLens.action(v)
case 'place':return Places.selectRow(v)
case 'placePane':return Places.pane(v)
case 'placeItem':return Places.item(v)
case 'placeMon':return Places.mon(n)
case 'placeSearch':return Places.search(v)
case 'placeReset':return Places.search('')
case 'checkUpdates':return checkUpdates(true)
case 'viewUpdate':return viewUpdate()
case 'reloadUpdate':return reloadUpdate()
case 'verifyUpdate':return verifyUpdate()
case 'installUpdate':return installUpdate()
case 'desktopTransfer':return Transfer.open(v)
case 'switchLanguage':return languageMenu()
case 'chooseLanguage':state.language=languageCode(v);save();render();break
case 'disclosure':disclosure();break
case 'utility':useJob(v);break
case 'sortFind':sortFinder(v);break
case 'delFilter':dropFilter(v);break
case 'chooseFilter':chooseFilter(v);break
case 'railMove':$('rail').scrollBy({left:n*Math.max(120,$('rail').clientWidth*.85),behavior:'smooth'});break
case 'pickMember':addPartner(n);break
case 'teammates':suggestPartners();break
case 'moduleTour':return showTour(false,v)
case 'go':if(v==='Wiki')wikiTab='Items';go(v);if(Object.hasOwn(lensChapters,v))showTour(true,v);break
case 'saveStrings':textExport();break
case 'navGroup':return toggleNavGroup(v)
case 'menu':toggleSidebar(!$('side').classList.contains('open'));break
case 'pk':openP(n);break
case 'loc':if(page=='Pokémon finder')zone=findRequest().r;else zone='All regions';openP(n,'Locations');break
case 'tab':tab=v;if(tab=='Locations')zone='All regions';render();break
case 'role':{
 const values=Array.from($('gradePanel')?.querySelectorAll('input,select')||[],el=>[el.id,el.value])
 role=n;render()
 if(values.length){for(const [k,x] of values)$(k).value=x;refreshGrades()}
 break
}
case 'fav':{const persisted=toggle(state.stars,n);render();if(persisted!==false)toast(state.stars.includes(n)?'Saved to Pokédex':'Removed from saved');break}
case 'saved':dexQ='';dexT='All types';dexF=true;go('Pokédex');break
case 'dexF':dexF=!dexF;render();break
case 'move':moveInfo(n);break
case 'item':itemInfo(v);break
case 'wiki':lookup(v);break
case 'lookup':lookup($('wikiQ').value);break
case 'back':if(wikiIdx>0){wikiIdx--;render()}else toast('First lookup');break
case 'forward':if(wikiIdx+1<state.history.length){wikiIdx++;render()}else toast('Latest lookup');break
case 'pinWiki':if(!state.history.length){state.history.push(D[id].name);wikiIdx=0}state.guidePin=!state.guidePin;save();render();break
case 'bookmark':toggle(state.pins,state.history[wikiIdx]||D[id].name);render();break
case 'evaluate':review();break
case 'compare':compare();break
case 'compareGo':doCompare();break
case 'copy':{let p=D[id],b=builds(p)[role],s=p.n+' @ '+b[3]+'\nAbility: '+b[2]+'\nEVs: '+b[4].map((v,i)=>v?v+' '+['HP','Atk','Def','SpA','SpD','Spe'][i]:'').filter(Boolean).join(' / ')+'\n'+b[1]+' Nature\n'+b[5].map(k=>'- '+V[k].n).join('\n');const manual=()=>dialog('Copy build','<textarea rows="10">'+esc(s)+'</textarea>');if(!navigator.clipboard?.writeText)manual();else navigator.clipboard.writeText(s).then(()=>toast('Build copied')).catch(manual);break}
case 'find':setFind(v);break
case 'reset':setFind('');break
case 'add':teamToggle(n);break
case 'join':{let p=byName($('partner').value)||railSpecies()[0];if(p)addPartner(p.id);break}
case 'chart':if(chartTypes.length==2&&!chartTypes.includes(v))chartTypes.shift();toggle(chartTypes,v);render();break
case 'guideWild':itemQ='';itemCat='Wild items';guide='Items';go('Field guide');break
case 'guide':guide=v;go('Field guide');break
case 'routes':routeQ=v;guide='Locations';go('Field guide');break
case 'evPick':evPick=v;render();break
case 'calc':toolsTab=v;trained=id;go('Calculators');break
case 'berry':berryName=v;toolsTab='Berries';go('Calculators');break
case 'startBerry':{let t=num('water'),x=byItem[key(berryName)];if(t<=0||t>=x.b[0])return toast('Choose a time between planting and harvest.');timer('Water · '+x.n,t);timer('Harvest · '+x.n,x.b[0]);go('Timers');break}
case 'log':case 'saveEV':saveEV(k=='log');break
case 'timerPreset':$('timerName').value=translate(v);$('hours').value=({'Gym rematch':18,'Elite Four':6,'Berry watering':8,Harvest:20,Custom:0})[v];break
case 'removeTimer':state.timers.splice(n,1);save();render();break
case 'startTimer':timer($('timerName').value,num('hours')+num('mins')/60);render();break
case 'preset':preset(v);render();break
case 'exportMod':buildZip();break
case 'clearFiles':uploaded.clear();collisions=[];invalid=0;render();break
case 'saveGrade':saveGrade(v);break
case 'backup':exportJSON('PokePulse-backup.json',Pulse.backup());break
case 'saveConfig':exportJSON('PokePulse-config.json',state.config);break
case 'sources':sources();break
default:bookAction(k,v);break
}}
function toggleSidebar(open,restore=false){
 $('side').classList.toggle('open',open)
 $('sidebarToggle')?.setAttribute('aria-expanded',String(open))
 if(open)$('side').querySelector('.nav.active:not([hidden] *),.navtitle')?.focus()
 else if(restore)$('sidebarToggle')?.focus()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(!e.target.closest('.find'))$('suggest').innerHTML='';if(!e.target.closest('aside')&&b?.dataset.act!='menu'&&$('side').classList.contains('open'))toggleSidebar(false);if(b)act(b.dataset.act)})
document.addEventListener('input',e=>{let t=e.target,v=t.value;if(t.closest('#gradePanel'))return refreshGrades();if(t.dataset.bound){bounds[t.dataset.bound][Number(t.dataset.stat)]=v;return updateList()}switch(t.id){
case 'placeQ':return Places.search(v,Places.state.region)
case 'placeFilter':return Places.filter(v)
case 'catalogQ':atlas.placeId='';atlas.q=v;return updateBooks()
case 'search':return suggest(v)
case 'fq':query=v;return refreshFinder()
case 'partner':railQuery=v;railLeft=0;$('rail').innerHTML=speciesChoices();$('rail').scrollLeft=0;return
case 'unavailableQ':unavailableQ=v;$('unavailableList').innerHTML=unavailableList();return
case 'dq':dexQ=v;return updateList()
case 'iq':itemQ=v;return updateList()
case 'rq':routeQ=v;{const jump=t.parentElement?.querySelector('[data-act^="placeSearch:"]');if(jump)jump.dataset.act='placeSearch:'+v}return updateList()
case 'mf':mFilter=v;$('moveList').innerHTML=moveList(D[id]);return
case 'minimum':minimum=num(t.id);return updateList()
}if(t.closest('#calc'))compute()})
document.addEventListener('change',e=>{let t=e.target,v=t.value
if(t.dataset.flag){state.config[t.dataset.flag]=t.checked;state.config.preset='Custom';save();return render()}
switch(t.id){
case 'placeRegion':return Places.search(Places.state.q,v)
case 'catalogCat':atlas.placeId='';atlas.cat=v;return updateBooks()
case 'catalogRegion':atlas.placeId='';atlas.region=v;return updateBooks()
case 'catalogMethod':atlas.placeId='';atlas.method=v;return updateBooks()
case 'locRegion':zone=v;break
case 'tourLang':case 'tourGuide':case 'tourChapter':return guideChange(t.id,v)
case 'tourQuiet':case 'ignoreHelp':return setHelpQuiet(t.checked)
case 'resumePage':return changeResume(t.checked)
case 'discordEnabled':return toggleDiscord(t.checked)
case 'updateAutoInstall':return changeAutoInstall(t.checked)
case 'updateAlerts':return changeUpdateAlerts(t.checked)
case 'notify':return changeAlerts(t)
case 'language':state.language=languageCode(v);break
case 'type2':secondType=v;return updateList()
case 'available':availability=v;return updateList()
case 'moveFilter':return chooseMove(v)
case 'zone':zone=v;return updateList()
case 'kind':kind=v;return updateList()
case 'ability':ability=v;return updateList()
case 'stat':stat=v;return updateList()
case 'mode':mode=v;return updateList()
case 'dt':dexT=v;return updateList()
case 'cat':itemCat=v;return updateList()
case 'berrySel':berryName=v;break
case 'trainee':if(!byName(v))return toast('Choose a species from the list.');trained=byName(v).id;break
case 'focus':$('goal').value=252;return compute()
case 'optionsXML':case 'stringsXML':return editXML(t.files[0],t.id=='optionsXML')
case 'pack':return filesAdded(Array.from(t.files))
case 'scale':state.config.scale=+v;break
case 'highlight':state.config.highlight=v;break
case 'restore':case 'readConfig':return restore(t.files[0],t.id=='restore')
case 'accent':case 'theme':case 'hotkey':case 'name':state[t.id]=v;break
case 'compact':state.compact=t.checked;break
default:return}
save();render()})
function nextSuggestion(index,count,key){
 if(!count)return -1
 if(index<0||index>=count)return key==='ArrowDown'?0:count-1
 return (index+(key==='ArrowDown'?1:-1)+count)%count
}
document.addEventListener('keydown',e=>{if($('tutorial')?.open){
 if(e.target.tagName!=='SELECT'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();if(!e.repeat)tourAction(e.key==='ArrowRight'?'tourNext':'tourBack')
 }
 return
}
if(!$('search')||$('modal').open)return
if(Pulse.shortcut(e)||handleFinderKey(e))return;if(e.key=='Escape'){if($('side').classList.contains('open')){toggleSidebar(false,true);return}$('suggest').innerHTML='';$('search').value='';$('search').blur();return}
if((e.ctrlKey&&e.key=='k')||(e.key==state.hotkey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))){e.preventDefault();$('search').focus();$('search').select();return}
if(e.target.id=='search'){let a=[...$('suggest').children];if(!a.length)return
if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();searchIdx=nextSuggestion(searchIdx,a.length,e.key);a.forEach((b,i)=>b.classList.toggle('marked',i==searchIdx));a[searchIdx].scrollIntoView({block:'nearest'})}
if(e.key=='Enter')a[Math.max(0,searchIdx)].click()}
if(e.key=='Enter'&&e.target.id=='catalogQ'&&atlasMatches.length)act('readItem:'+atlasMatches[0].k)
if(e.key=='Enter'&&e.target.id=='placeQ'&&Places.state.chosen)act('place:'+Places.state.chosen)
if(e.key=='Enter'&&e.target.id=='wikiQ')act('lookup')
if(e.key=='Enter'&&e.target.id=='partner'&&railQuery.trim())act('join')})
start().then(()=>{if(!state.config.preset)preset('Beginner');if(!AutoLaunch.start()&&!Transfer.welcome())showTour(true);startUpdateChecks()}).catch(e=>{$('view').innerHTML='<h1>Could not open the database</h1><p>Open this file in an up-to-date Chrome or Edge window. '+esc(e.message)+'</p>';console.error(e)})
