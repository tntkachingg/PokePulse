const fs=require('node:fs'),assert=require('node:assert/strict');
let data=fs.readFileSync('dist/PokePulse.html','utf8'),js=data.split('<script>')[1].split('</script>')[0], fields={payload:{textContent:data.split('id="payload">')[1].split('</script>')[0],remove(){}}};
let document={body:{},documentElement:{style:{setProperty(){}}},addEventListener(){},getElementById:id=>fields[id]||null,createElement(){return {getContext(){return {beginPath(){},roundRect(){},fill(){},stroke(){},fillText(){},canvas:{toDataURL(){return 'png,AA=='}}}}}}},localStorage={getItem(){return null},setItem(){}},window={scrollTo(){},URL}
for(let id of ['view','side','bar','modal','suggest','moves','species','results','search','toast','vs','other','review','answer','calc'])fields[id]={value:'',innerHTML:'',showModal(){},querySelectorAll(){return []}}
let setInterval=()=>{},setTimeout=()=>0;
let confirm=()=>true,Notification;let calls=0,fetch=async()=>{calls++;throw Error('Offline')}
localStorage.getItem=key=>key==='project065-v1'?JSON.stringify({name:'Saved Trainer'}):null;
let checks=async()=>{
 assert(returningTrainer);assert.equal(state.name,'Saved Trainer');assert(state.tutorialSeen)
 localStorage.getItem=()=>null
 await start();assert.equal(P.length,667);assert.equal(M.length,559)
 assert.equal(eff('Ice',D[445].t),4);assert.equal(eff('Electric',D[445].t),0);assert.equal(eff('Dark',['Steel']),.5)
 console.log('curated',Object.keys(sets).map(i=>[i,builds(D[i]).filter(b=>!b[8]).length]))
 let bad=[],short=[],tested=0;for(let p of P){
 let a=builds(p);if(!a.length)bad.push(p.name)
 for(let b of a){if(!b[5].every(k=>p.m[k]||p.id==235)||sum(b[4])>510)bad.push(p.name);if(!b[5].length)short.push(p.n);tested++}
 for(let e of p.evo)assert(D[e.id])
 id=p.id;role=0;let h=profile();if(h.includes('undefined'))bad.push(p.n);locations(p);training(p);risks(p);moveList(p)
 }
 console.log(tested,'builds',bad.slice(0,8),short);assert(!bad.length)
 id=445
 for(let q of ['False Swipe + Spore','Who can learn False Swipe and Spore in Hoenn?','Catching','I need a cheap Dragon-type attacker','Stop explosions','Egg hatching','Item farming','Sweet Scent','Hordes','Ability scouting','Gym reruns','Transport','Ditto farming','I need a Pokémon that can learn four HMs','What can I catch before my fourth gym in Hoenn?']){
 query=q;let v=findResults();console.log(q,v.slice(v.indexOf('margin-bottom:12px')+19).slice(0,15),v.match(/<h2>([^<]+)/)?.[1]);assert(v.includes('<h2>'));if(q.includes('False Swipe'))assert(v.includes('Breloom'));if(q.includes('fourth gym'))assert(v.includes('Oddish'));if(q.includes('four HMs'))assert(v.includes('Bibarel'))
 }
 assert(learn(D[286],147).includes('40'))
 for(let [i,x] of ['Fire Blast','Draco Meteor','Earthquake','Outrage'].entries())fields['mv'+i]={value:x}
 review();assert(fields.review.innerHTML.includes('Special Attack'))
 for(let x of Object.values(navs))for(let k in x){page=k;render();assert(fields.view.innerHTML.length>300)}
 page='Field guide';for(guide of ['Items','Locations','Natures','Berries','Farming','EV routes']){render();console.log(guide,fields.view.innerHTML.length)}
 for(let k of Object.keys(presets)){preset(k);let a=badges();console.log(k,a.length);assert.equal(new Set(a.map(x=>x[0])).size,a.length);if(k=='Beginner')assert.deepEqual(a,JSON.parse(fs.readFileSync('labels.json','utf8')))}
 let f=new Map([['info.xml',utf('test')],['icon.png',utf('binarytest')]]);fs.writeFileSync('dist/testout.zip',Buffer.from(await zip(f).arrayBuffer()))
 fields.other.value='Breloom';doCompare();assert(fields.vs.innerHTML.includes('Breloom'))
 for(let k of ['qty','price','fee','minFee','capFee','feeUnit','hp','rate','ball','maxhp','status','denom','trials','focus','goal','yield','group','mult','minutes','revenue','ivs','plots'])fields[k]={value:'1',selectedIndex:0}
 fields.denom.value=30000;fields.trials.value=30000;fields.ivs.value=5
 for(toolsTab of calcNames){calc();compute();let el=fields.answer.innerHTML;assert(!el.includes('NaN'));console.log(toolsTab,el.slice(0,55))}
 fields.trials.value=30000;toolsTab='Shiny odds';compute();assert(fields.answer.innerHTML.includes('63.213'))
 timer('test',1);tick();assert.equal(state.timers.length,1)
 state.team=[445,286];assert(team().includes('Garchomp'));state.team=[]
 const artwork=JSON.parse(fs.readFileSync('label-art.json','utf8'))
 const getLabel=i=>Buffer.from(artwork[i],'base64')
 let files=new Map([['info.xml',utf('<?xml version="1.0" encoding="UTF-8"?>\n<resource name="PokePulse Starter Labels" version="1.0" description="Stat, healing and travel labels" author="PokePulse"></resource>')],['icon.png',getLabel('icon')]])
for(let [i] of JSON.parse(fs.readFileSync('labels.json')))files.set('sprites/itemicons/'+i+'.png',getLabel(i))
assert.equal(files.size,76);fs.writeFileSync('dist/PokePulse-Labels.zip',Buffer.from(await zip(files).arrayBuffer()))
assert.equal(state.stars.length,0);act('fav:445');assert(state.stars.includes(445));act('add:445');assert.equal(state.team.length,1)
act('wiki:False Swipe');act('wiki:Breloom');act('back');assert.equal(state.history[wikiIdx],'False Swipe')
act('forward');assert.equal(state.history[wikiIdx],'Breloom');act('bookmark');assert(state.pins.includes('Breloom'))
act('find:False Swipe + Spore');assert(fields.view.innerHTML.includes('Breloom'));act('loc:286');assert(fields.view.innerHTML.includes('Petalburg Woods'))
act('pk:445');act('tab:Builds');assert(fields.view.innerHTML.includes('Curated'));assert(!fields.view.innerHTML.includes('undefined'))
for(let k of M)moveInfo(k.id);for(let x of I)itemInfo(x.n)
console.log('Navigation, lookup and mod assembly passed')
assert.equal(calls,0)
assert.equal(I.length,2214)
assert.equal(Object.keys(byItem).length,I.length)
assert.equal(catalogCoverage,1681)
assert.equal(themeList.length,24)
assert.equal(new Set(themeList).size,themeList.length)
for (const t of themeList){
 paint(t);assert.equal(state.theme,t)
 assert(settings().includes('data-act="paint:'+esc(t)+'"'))
 assert(!settings().includes('undefined'))
}
assert.equal(readableAccent('#6552a7','#141926',false)==='#6552a7',false)
for (let x of I) {
 assert.equal(byItem[key(x.n)],x)
 for(let [m,r,loc,d,i] of x.src){assert(sourceOrder.includes(m),m);assert(regions.concat('All regions').includes(r),r);assert(loc);assert(!i||D[i])}
}
let contains=(q,m,r,k)=>{Object.assign(atlas,{q,method:m,region:r});listBook();assert(atlasMatches.some(e=>e.k===k),q+' '+k);atlas.chosen=k;return detailBook()}
assert(contains('false swipe','Shop','Hoenn','tmfalseswipe').includes('Slateport City'))
assert(!detailBook().includes('Vermilion City'))
assert(contains('leftovers','Hidden','Kanto','leftovers').includes('Route 12'))
assert(contains('Route 12','Hidden','Kanto','leftovers').includes('Itemfinder'))
assert(!matchesSource('hoennroute121','route12'))
assert(contains('Meowth','Wild hold','Kanto','amuletcoin').includes('Meowth'))
assert(contains('PP Max','Craft','Unova','ppmax').includes('24 Berry Powder'))
assert(contains('Leppa Berry','Grow','Unova','leppaberry').includes('Very Spicy'))
assert(contains('Dragon King','Seasonal','All regions','dragonkingshead').includes('Halloween 2026'))
assert(contains('Pink Cat Ears','GTL','All regions','pinkcatears').includes('Global Trade Link'))
Object.assign(atlas,{q:'',method:'Source unlisted',region:'All regions'});listBook();assert.equal(atlasMatches.length,I.length-catalogCoverage)
Object.assign(atlas,{q:'',method:'All methods',chosen:'leftovers'})
for(const tabName of ['Items','Lookup','Alphapedia']){wikiTab=tabName;go('Wiki');assert(!fields.view.innerHTML.includes('undefined'))}
assert.equal(calls,0)
let fake=(topic='alphapings')=>JSON.stringify({time:1610000000,event:'message',title:'<img src=t>',message:'Pikachu',topic})
assert.throws(()=>parseFeed(fake('swarmpings'),'alphapings'),/Unexpected response/)
assert.throws(()=>parseFeed('<html>', 'alphapings'))
fetch=async url=>({ok:true,text:async()=>fake(url.includes('swarm')?'swarmpings':'alphapings')})
await syncFeeds();assert.equal(reports.length,2);assert(!feedBody().includes('<img src=t>'))
let oldRows=JSON.stringify(reports)
fetch=async()=>{throw Error('Offline')};requestLimit=0;await syncFeeds()
assert.equal(JSON.stringify(reports),oldRows);assert(feedBody().includes('unavailable'))
assert.equal(uniqueFeed([...reports,...reports]).length,2)
clearFeeds();assert.equal(reports.length,0)
console.log('Verified',I.length,'item names,',catalogCoverage,'with leads,',I.flatMap(x=>x.src).length,'acquisition rows and',themeList.length,'themes')
console.log('Offline cold start, category, route, region, carrier, crafting, event, GTL, malformed report and cache fallback checks passed')
query='move:Psychic';assert(findRequest().move.some(m=>m.id===94));query='';assert.equal(tones('Emerald')[0],'#000000')
 assert(!js.includes('Show '+'more')&&!alphaView().includes('on '+'Alphapedia')&&!js.toLowerCase().includes(oldKey))
 assert(directory.every((x,i)=>!i||itemOrder.compare(directory[i-1].x.n,x.x.n)<=0))
 assert.equal((listBook().match(/data-act="readItem:/g)||[]).length,2214)
 assert.equal((dexResults().match(/class="card dex"/g)||[]).length,667)
 assert.equal(I.filter(restricted).length,6)
 assert(unavailableList().includes('Charcoal Dragon Wings')&&!restricted(byItem['parkball'])&&unavailableList().includes('Park Ball')&&!items().includes('Charcoal Dragon Wings'))
 clearFinder();query='';zone='All regions'
 let find=()=>findRows(findRequest()).map(x=>x.p)
 assert.equal(find().length,610);availability='All entries';assert.equal(find().length,667)
 for(let i=0;i<6;i++){
  bounds=freshBounds();bounds.low[i]=100;bounds.high[i]=119
  let expected=P.filter(p=>p.s[i]>=100&&p.s[i]<=119).map(x=>x.id)
  assert.deepEqual(find().map(x=>x.id),expected)
  bounds=freshBounds();query=statNames[i]+' >= 100, '+statNames[i]+' < 120'
  assert.deepEqual(find().map(x=>x.id),expected)
  query=''
 }
 for(let q of ['Grass, Fighting, Spore, Atk >= 100','Planta, Lucha, Spore, Ataque >= 100','Grass, Fighting, Poison Heal, False Swipe, Spore, spe >= 70, atk > 129','type:Grass, type:Fighting, ability:Poison Heal, move:Spore, speed = 70']){
  query=q;assert.deepEqual(find().map(x=>x.name),['Breloom'],q)
 }
 query='hp >= 80, Atk >= 100, Def >= 80, SpA >= 80, SpDef >= 80, Spe >= 100'
 assert(find().some(x=>x.id===445))
 query='';kind='Water';secondType='Flying';ability='Intimidate'
 assert.deepEqual(find().map(x=>x.name),['Gyarados'])
 kind='Any type';secondType='Any type';ability='Any ability';clearFinder()
 useJob('Catcher');assert.deepEqual(wantedMoves,[206,147]);assert.equal(find()[0].id,286)
 assert(findResults().includes('Shroomish Lv. 40'))
 clearFinder();orderBy='5';direction=-1;let sorted=find();assert(sorted.every((p,i)=>!i||sorted[i-1].s[5]>=p.s[5]))
 assert.equal((speciesChoices().match(/data-act="pickMember:/g)||[]).length,P.length)
 for(const [ids,risk] of [[[445],'Ice'],[[130],'Electric'],[[445,149],'Ice'],[[212],'Fire']]){
  let ranked=teamFit(ids.map(n=>D[n]))
  assert(ranked.every(r=>!ids.includes(r.p.id)&&r.p.ob))
  assert(eff(risk,ranked[0].p.t)<1)
  console.log('Team',ids,'covers',risk,'with',ranked[0].p.n)
 }
 state.team=[445];suggestPartners();assert(fields.modal.innerHTML.includes('Protects against'))
 state.language='es';assert.equal(translate('Team planner'),'Planificador de equipo');assert.equal(translate('Speed'),'Velocidad')
 assert.equal(translate('2 results'),'2 resultados');assert.equal(translate('Start timer'),'Iniciar temporizador')
 disclosure();assert(fields.modal.innerHTML.includes('gratuito'))
 state.language='en';disclosure();assert(fields.modal.innerHTML.includes('§ 107'))
 let alerts=0,asked=0
 Notification=class {
  static permission='default'
  static async requestPermission(){asked++;return Notification.permission='granted'}
  constructor(title,opts){alerts++;assert.equal(title,'PokePulse');assert(opts.body.includes('ready'))}
 }
 assert.equal(state.desktopAlerts,false);state.timers=[]
 timer('off',1);state.timers[0].until=0;tick();assert.equal(asked,0);assert.equal(alerts,0)
 await changeAlerts({checked:true});assert.equal(asked,1);assert.equal(state.desktopAlerts,true)
 timer('test',1);state.timers[1].until=0;tick();tick();assert.equal(alerts,1)
 await changeAlerts({checked:false});assert.equal(state.desktopAlerts,false)
 Notification.permission='denied';await changeAlerts({checked:true});assert.equal(asked,1);assert.equal(state.desktopAlerts,false)
 Notification.permission='granted';assert.equal(state.desktopAlerts,false)
 state.timers=[];state.team=[65,445];state.theme='Emerald';state.desktopAlerts=true
 timer('keep',1)
 const previousDownload=download
 let exported
 download=(name,blob)=>{exported={name,blob}}
 try{act('backup')}finally{download=previousDownload}
 assert.equal(exported.name,'PokePulse-backup.json')
 const currentBackup=JSON.parse(await exported.blob.text())
 assert.equal(currentBackup.pokepulse,1);assert(!Object.hasOwn(currentBackup,'project065'))
 assert.equal(currentBackup.data.desktopAlerts,false)
 for(const schema of ['pokepulse','project065',oldKey]){
  const backup=JSON.stringify({[schema]:1,data:{...currentBackup.data,desktopAlerts:true}})
  state.team=[];state.timers=[];state.theme='Light'
  await restore({size:backup.length,text:async()=>backup},true)
  assert.deepEqual(state.team,[65,445]);assert.equal(state.theme,'Emerald');assert.equal(state.timers[0].name,'keep');assert.equal(state.desktopAlerts,false)
 }
 console.log('Filters, planner, language, timer opt-in, PokePulse backup export and current and legacy restores passed')
 // Regression checks for both current and previous forms. Never label a TM alone.
 let prior=[]
 for(const p of P){
  const labels=hazards(p).map(([s])=>s).join(', ')
  for(const j of [120,153,100,18,46,36,38,66,344,394,413,452,457,528,262,515,361,461,195,194,174]){
   const direct=q=>q.m[j]?.some(m=>m.startsWith('Lv.'))
   const via=family(p).slice(0,-1).find(direct)
   if(direct(p))assert.equal(hazardLabel(p,j),V[j].n)
   else if(via){
    assert(labels.includes(via.n+' Lv.'))
    assert(labels.includes(V[j].n))
    prior.push(p.id)
   }else assert.equal(hazardLabel(p,j),'')
  }
 }
 assert.equal(prior.length,8)
 assert(risks(D[26]).includes('Wild Charge · Pikachu Lv. 50'))
 assert(risks(D[429]).includes('Perish Song · Misdreavus Lv. 46'))
 assert(!hazardLabel(D[445],153))
 console.log('Checked earlier level-up routes for all 667 entries, including 8 additional move warnings')

 const savedTeam=state.team.slice(),savedTimers=JSON.stringify(state.timers)
 const box=fields.tutorial={open:false,showModal(){this.open=true},close(){this.open=false},replaceChildren(){this.innerHTML=''}}
 fields.tourNext=fields.tourLang={focus(){}}
 document.querySelector=()=>null
 document.body.classList={toggle(k,on){assert.equal(k,'quietHelp');assert.equal(on,state.ignoreHelp)}}
 let snapshot
 localStorage.setItem=(key,value)=>{if(key===lastPageKey)return;assert.equal(key,'project065-v1');snapshot=JSON.parse(value)}
 state.ignoreHelp=false;state.tutorialSeen=false;returningTrainer=true
 showTour(true);assert(!box.open)
 returningTrainer=false
 showTour(true);assert(box.open);assert(snapshot.tutorialSeen)
 assert.match(box.innerHTML,/Step 1 of 14/);assert.match(bar(),/switchLanguage[^]*?<\/button><button [^>]+data-act="tutorial"/)
 act('tourNext');assert.match(box.innerHTML,/Find a catcher/)
 act('tourBack');assert.match(box.innerHTML,/Step 1 of 14/)
 guideChange('tourLang','es');assert.match(box.innerHTML,/Paso 1 de 14/);assert.match(box.innerHTML,/Omitir todos los avisos/)
 act('tourSkip');assert(!box.open);showTour(true);assert(!box.open)
 setHelpQuiet(true);assert(snapshot.ignoreHelp);state.tutorialSeen=false;showTour(true);assert(!box.open)
 act('tutorial');assert(box.open);assert.match(box.innerHTML,/id="tourQuiet" checked/)
 for(let n=1;n<=helpSteps.length;n++){
  assert(box.innerHTML.includes('Paso '+n+' de '+helpSteps.length))
  if(n===helpSteps.length)assert(box.innerHTML.includes('Finalizar'))
  act('tourNext')
 }
 assert(!box.open);assert(state.ignoreHelp)
 assert.match(settings(),/id="ignoreHelp" checked/)
 for(const name of tourNames.slice(1)){
  const pages=tourPages(name)
  assert(pages.length>=3)
  showTour(true,name);assert(!box.open)
  for(const lang of ['en','es']){
   state.language=lang
   act('moduleTour:'+name)
   assert(box.open)
   for(let i=0;i<pages.length;i++){
    assert.equal(tourBook,name)
    assert.equal(tourStep,i)
    assert(box.innerHTML.includes('id="tourText">'+helpText(...pages[i].body)))
    assert.doesNotMatch(box.innerHTML,/undefined|NaN|\[object Object\]/)
    act('tourNext')
   }
   assert(!box.open)
  }
 }
 assert.equal(PulseVision.running,false)
 act('tutorial');guideChange('tourGuide','ThreatLens');guideChange('tourChapter','2')
 assert.equal(tourStep,2);assert.equal(tourBook,'ThreatLens')
 guideChange('tourGuide','constructor');assert.equal(tourBook,'ThreatLens')
 act('tourSkip')
 state.v2.tourSeen=[];setHelpQuiet(false);showTour(true,'BoxLens');assert(box.open)
 act('tourSkip');showTour(true,'BoxLens');assert(!box.open)
 assert.deepEqual(Pulse.restoreData(Pulse.backup().data.v2).tourSeen,['BoxLens'])
 setHelpQuiet(true)
 console.log('Bilingual tutorial directory passed',tourNames.map(name=>name+' '+tourPages(name).length).join(', '))
 const savedHelp=JSON.stringify({project065:1,data:state})
 setHelpQuiet(false);assert(!snapshot.ignoreHelp)
 await restore({size:savedHelp.length,text:async()=>savedHelp},true)
 assert(state.ignoreHelp);assert(state.tutorialSeen)
 assert.deepEqual(state.team,savedTeam);assert.equal(JSON.stringify(state.timers),savedTimers)
 assert.equal(state.desktopAlerts,false)
 act('tutorial');box.oncancel({preventDefault(){}});assert(!box.open)
 setHelpQuiet(false);showTour(true);assert(!box.open)
 assert.equal(calls,0)
 console.log('First use, existing profiles, EN/ES, replay, skip, finish, cancel, help opt-out, backup and team preservation passed')

 // Back must retain local view state without undoing actions that save data.
 state.language='en';trail.length=0;openP(445)
 assert.match(backControl(),/disabled/)
 act('go:Pokémon finder');act('reset');act('utility:Catcher')
 bounds.low[1]='99';zone='Hoenn'
 act('pk:286');act('tab:Locations');act('pageBack')
 assert.equal(id,286);assert.equal(tab,'Builds')
 act('add:286');act('pageBack')
 assert.equal(page,'Pokémon finder');assert.deepEqual(wantedMoves,[206,147])
 assert.equal(bounds.low[1],'99');assert.equal(zone,'Hoenn');assert(state.team.includes(286))
 act('pageBack');assert.equal(id,445);assert.equal(page,'Pokémon builds')
 act('pageBack');assert.equal(page,'Pokémon builds')
 act('pk:65');act('pk:26');act('pageBack');assert.equal(id,65)
 act('guide:Berries');act('guide:EV routes');act('pageBack');assert.equal(guide,'Berries')
 act('wiki:Breloom');act('wiki:False Swipe');act('pageBack');assert.equal(state.history[wikiIdx],'Breloom')
 act('calc:Shiny odds');act('calc:Profit');act('pageBack');assert.equal(toolsTab,'Shiny odds')
 act('go:Settings');assert(settings().includes('Check for updates'))
 for(let i=0;i<64;i++)rememberView({route:'test'})
 assert.equal(trail.length,60);trail.length=0
 console.log('Back restores filters, tabs, species, guides, wiki and calculator views without reversing team changes')

 assert.equal(latestURL,'https://api.github.com/repos/tntkachingg/PokePulse/releases/latest')
 assert.equal(releasesURL,'https://github.com/tntkachingg/PokePulse/releases/')
 const release=(tag)=>({tag_name:tag,draft:false,prerelease:false,assets:['PokePulse.html','PokePulse-Portable.zip','PokePulse-Windows.zip'].map(name=>({
  name,size:1024,state:'uploaded',digest:'sha256:'+'0'.repeat(64),browser_download_url:releasesURL+'download/'+tag+'/'+name
 }))})
 assert(newerVersion('V1.10','V1.9'));assert(newerVersion('V1.1.1','V1.1'))
 for(const bad of ['V1.1.0','v1.0','1.0.99','V1.2-beta','V2.0/evil','NaN','1','V1.02',''])assert(!newerVersion(bad,'V1.1'))
 const future=release('V9.8')
 for(const unsafe of [{...future,prerelease:true},{...future,draft:true},{...future,tag_name:'../'},
  {...future,assets:[]},{...future,assets:[{...future.assets[0],digest:'broken'}]},
  {...future,assets:[{...future.assets[0],browser_download_url:'https://example.invalid/wrong'}]}])
  assert.throws(()=>releaseData(unsafe))
 const banner=fields.updateNotice={hidden:true,innerHTML:''}
 const prompts=['sidebarUpdate','settingsUpdate'].map(id=>fields[id]={hidden:true,innerHTML:''})
 const assertPrompts=(visible)=>{
  for(const el of prompts){
   assert.equal(el.hidden,!visible)
   if(visible){
    assert.match(el.innerHTML,/<span class="furretPeek" aria-hidden="true">/)
    assert.match(el.innerHTML,/<svg class="updateFurret"/)
   }else assert.equal(el.innerHTML,'')
  }
 }
 let apiHits=0
 fetch=async(url,opt)=>{apiHits++;assert.equal(url,latestURL);assert.equal(opt.credentials,'omit');return {ok:true,json:async()=>future}}
 state.updateChecked=Date.now();state.updateAlerts=true
 box.open=true;await startUpdateChecks();assert.equal(apiHits,0)
 box.open=false;await checkUpdates();assert.equal(apiHits,1);assert(!banner.hidden)
 assertPrompts(true)
 assert.match(banner.innerHTML,/V9.8/);assert.equal(snapshot.availableTag,'V9.8')
 assert(updateContent().includes('PokePulse-Portable.zip'));assert(updateContent().includes('PokePulse.html'))
 await checkUpdates();assert.equal(apiHits,1)
 assert(dueForCheck(state.updateChecked+oneDay));assert(!dueForCheck(state.updateChecked+oneDay-1))
 state.updateChecked=Date.now()-oneDay;await checkUpdates();assert.equal(apiHits,2);assertPrompts(true)
 fetch=async()=>{throw Error('offline')};await checkUpdates(true);assert.match(updateContent(),/Try again/)
 assert(!banner.hidden);assertPrompts(true)
 fetch=async()=>({ok:true,json:async()=>release('V9.9')})
 await checkUpdates(true);assert(!banner.hidden);assertPrompts(true)
 changeUpdateAlerts(false);assert(banner.hidden);assert.equal(snapshot.updateAlerts,false)
 assertPrompts(false)
 fetch=async()=>({status:429});await checkUpdates(true);assert.match(updateContent(),/limiting requests/)
 fetch=async()=>({ok:true,json:async()=>release(appVersion)})
 await checkUpdates(true);assert.match(updateContent(),/up to date/)
 state.language='es';assert.match(updateContent(),/última versión/);assert.match(backControl(),/Atrás/)
 assert.equal(state.desktopAlerts,false)
 console.log('Update alerts, startup after tutorial, daily interval, opt-out, versions, assets, offline notice and rate limits passed')
 // Only a validated destination is remembered between sessions.
 state.language='en'
 const prefs=new Map()
 localStorage.setItem=(k,v)=>prefs.set(k,v)
 localStorage.removeItem=k=>prefs.delete(k)
 localStorage.getItem=k=>prefs.get(k)||null
 query='private search';openP(25,'Moves')
 assert.equal(D[id].n,'Pikachu')
 const pikachu=prefs.get(lastPageKey)
 for(const species of P){
  id=species.id;tab=profileTabs[id%profileTabs.length];role=builds(species).length-1
  const expect=[id,tab,role]
  rememberPage();page='Wiki';id=0;tab='';role=-1;restorePage()
  assert.deepEqual([id,tab,role],expect)
 }
 prefs.set(lastPageKey,pikachu)
 assert(!pikachu.includes(query))
 page='Settings';id=445;tab='Builds';restorePage()
 assert.deepEqual([page,id,tab],['Pokémon builds',25,'Moves'])
 for(const bad of ['{','null','[]','{"page":"__proto__","id":20}', '{"page":"Wiki","id":99999}']){
  prefs.set(lastPageKey,bad);restorePage()
  assert.equal(id,25);assert.equal(page,'Pokémon builds')
 }
 changeResume(false);openP(65);assert(!prefs.has(lastPageKey))
 changeResume(true);act('tab:EV & IV grades');id=25;tab='Moves';restorePage()
 assert.deepEqual([id,tab],[65,'EV & IV grades'])
 act('guide:EV routes');guide='Items';restorePage();assert.equal(guide,'EV routes')
 act('calc:EV training');trained=445;restorePage();assert.equal(trained,65)
 console.log('Last page across 667 species and forms, guide and calculator restore, opt-out and corrupt destination checks passed')

 const target=[4,252,0,0,0,252],perfect=Array(6).fill(31)
 assert.equal(evGrade(target,target).letter,'S')
 assert.equal(evGrade([6,252,0,0,0,252],target).letter,'S')
 assert.equal(evGrade([4,0,0,252,0,252],target).letter,'F')
 for(const v of [[1,2], [0,253,0,0,0,0],[7,252,0,0,0,252],[4,-1,0,0,0,0],[null,0,0,0,0,0],[0.5,0,0,0,0,0]])assert.equal(evGrade(v,target),null)
 assert.equal(ivGrade(perfect,perfect).letter,'S')
 assert.equal(ivGrade([31,0,31,31,null,0],[31,0,31,31,null,0]).percent,100)
 assert.equal(ivGrade([31,0,31,31,null,0],perfect),null)
 assert.equal(ivGrade(perfect,Array(6).fill(null)),null)
 assert.equal(ivGrade([32,0,0,0,0,0],perfect),null)
 for(const [score,expected] of [[100,'S'],[99,'A'],[90,'A'],[89,'B'],[80,'B'],[70,'C'],[60,'D'],[59,'F']])
  assert.equal(letterGrade(score,100).letter,expected)
 let checked=0
 for(const p of P){
  for(const b of builds(p)){
   assert.equal(evGrade(b[4],b[4])?.letter,'S',p.n);checked++
  }
 }
 openP(25,'EV & IV grades')
 const plan=builds(D[id])[0][4]
 for(let i=0;i<6;i++){
  fields['gEV'+i]={value:String(plan[i])}
  fields['gIV'+i]={value:i===1?'':'31'}
  fields['goalIV'+i]={value:i===1?'':'31'}
 }
 act('saveGrade:IV');fields.gIV0.value='32'
 assert.equal(readGrade('IV'),null)
 act('saveGrade:EV');fields.gEV0.value='-1'
 assert.equal(readGrade('EV'),null)
 const withStats=JSON.stringify({project065:1,data:state})
 state.training={};state.ivs={};state.ivGoals={}
 await restore({size:withStats.length,text:async()=>withStats},true)
 assert.deepEqual(state.training[25],plan);assert.equal(state.ivGoals[25][1],null)
 assert.equal(ivGrade(state.ivs[25],state.ivGoals[25]).letter,'S')
 state.language='es';assert.match(gradesView(D[25]),/Notas de EV e IV/)
 console.log(checked,'builds, independent EV and IV grades, low or skipped targets, caps, saves and restore passed')
 assert(!discordEnabled&&!viaLauncher);assert.match(discordCard(),/disabled/)
 const requests=[]
 fetch=async(path,options)=>{requests.push({path,options});return {ok:true,text:async()=>'active'}}
 await syncDiscord(true);assert.equal(requests.length,0)
 discordSession='123456789012345678901234'
 await syncDiscord(true);assert(requests.at(-1).path.endsWith('/status'))
 discordEnabled=true
 for(const name of [...Object.values(navs).flatMap(group=>Object.keys(group)),'Settings']){
  page=name;await syncDiscord(true)
  const {path,options}=requests.at(-1)
  assert.equal(path,'./discord/'+discordSession+'/'+discordSections[page])
  assert(!path.includes('Pikachu')&&!path.includes(query))
  assert.equal(options.method,'POST');assert.equal(options.credentials,'omit');assert(!options.body)
 }
 assert.equal(discordStatus,'active')
 toggleDiscord(false)
 assert(requests.at(-1).path.endsWith('/off'));assert(!JSON.stringify(state).includes(discordSession))
 assert(!JSON.stringify(state).includes(discordPref))
 console.log('Discord desktop opt-in, all section codes, private fields, unsupported launchers and off checks passed')
console.log('All checks passed')
}
eval(js.slice(0,js.lastIndexOf('start().then'))+';('+checks.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
