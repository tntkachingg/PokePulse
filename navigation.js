// Session navigation restores views, never saved teams, settings, notes or timers.
const trail=[]
const routesWithHistory=new Set(['go','jump','exp','vault','vaultPlan','mapFocus','boxPlan','place','placePane','placeItem','placeMon','placeSearch','pk','loc','tab','role','saved','wiki','lookup','find',
 'blTab','blPair','guideWild','guide','routes','calc','berry','startBerry','wikiTab','readItem','fullItem'])
function backControl(){
 const label=helpText('Back','Atrás')
 return '<button id="pageBack" class="chip" aria-label="'+label+'" title="'+label+'" data-act="pageBack" '+(trail.length?'':'disabled')+'>'+ic('left',17)+'<span>'+label+'</span></button>'
}
function paneRoute(){
 if(page==='Journey')return [state.v2?.journey?.section||'map']
 if(page==='MarketLens')return MarketLens.routeState()
 if(page==='BoxLens')return BoxLens.routeState()
}
function currentRoute(){
 const sub={BattleLens:[BL.tab],
  'Pokémon builds':[id,tab,role],
  'Pokédex':[dexF],
  'Pokémon finder':[query,chosenJob],
  'Field guide':[guide,guide==='Locations'?routeQ:guide==='Items'?itemCat:''],
  'Calculators':[toolsTab,berryName,trained],
  'Locations':[Places.state.chosen,Places.state.pane],
  'Wiki':[wikiTab,wikiTab==='Items'?[atlas.chosen,atlas.placeId]:wikiTab==='Lookup'?state.history[wikiIdx]:feedFilter]
 }
 return JSON.stringify([page,sub[page]||paneRoute()])
}
function captureView(){
 const route=currentRoute(),top=window.scrollY||0, listY=$('catalogList')?.scrollTop||0
 const fields={}
 for(const el of $('view')?.querySelectorAll('#calc input[id], #calc select[id], #timerName, #hours, #mins, #mv0, #mv1, #mv2, #mv3, #gradePanel input, #gradePanel select')||[]){
  fields[el.id]=el.value
 }
 const view={paneRoute:paneRoute(),places:Places.state,placeY:$('placeList')?.scrollTop||0,battleTab:BL.tab,page,id,tab,role,query,zone,kind,ability,stat,minimum,mode,dexQ,dexT,dexF,toolsTab,guide,
  wikiIdx,mFilter,itemQ,itemCat,secondType,availability,bounds,wantedMoves,orderBy,direction,
  utilityOpen,chosenJob,railLeft,railQuery,berryName,trained,evPick,routeQ,unavailableQ,
  wikiTab,feedFilter,chartTypes,atlas,term:state.history[wikiIdx]}
 return {route,top,listY,fields,view:JSON.parse(JSON.stringify(view))}
}
function trackPaneChange(change){
 const before=captureView()
 change()
 rememberView(before)
}
function rememberView(before){
 if(before.route===currentRoute())return
 if(trail.length>=60)trail.shift()
 trail.push(before)
 if($('pageBack'))$('pageBack').disabled=false
}
function previousPage(){
 if(!trail.length)return
 const {view,fields,top,listY}=trail.pop()
 ;({page,id,tab,role,query,zone,kind,ability,stat,minimum,mode,dexQ,dexT,dexF,toolsTab,guide,
  wikiIdx,mFilter,itemQ,itemCat,secondType,availability,bounds,wantedMoves,orderBy,direction,
  utilityOpen,chosenJob,railLeft,railQuery,berryName,trained,evPick,routeQ,unavailableQ,
  wikiTab,feedFilter,chartTypes}=view)
 if(view.paneRoute){
  if(page==='Journey')Journey.selectSection(...view.paneRoute)
  if(page==='MarketLens')MarketLens.openSection(...view.paneRoute)
  if(page==='BoxLens')BoxLens.openSection(...view.paneRoute)
 }
 BL.restoreTab(view.battleTab)
 Object.assign(atlas,view.atlas)
 Object.assign(Places.state,view.places)
 if(view.term&&state.history[wikiIdx]!==view.term)wikiIdx=state.history.lastIndexOf(view.term)
 render()
 for(const [k,value] of Object.entries(fields))if($(k))$(k).value=value
 if(page==='Calculators')compute()
 if($('gradePanel'))refreshGrades()
 if($('catalogList'))$('catalogList').scrollTop=listY
 if($('placeList'))$('placeList').scrollTop=view.placeY
 window.scrollTo(0,top)
}
function act(action){
 const k=action.split(':',1)[0]
 if(k==='pageBack')return previousPage()
 const before=routesWithHistory.has(k)?captureView():null
 const result=dispatchAction(action)
 if(before)rememberView(before)
 return result
}

// Only known destinations live beyond the session. The Back stack, search
// terms, draft form values and clipboard text never enter this record.
const lastPageKey='project065-last-page'+profileSuffix
const profileTabs=['Builds','Matchups','Moves','Locations','Training','EV & IV grades','Evaluate']
const guideTabs=['Items','Unobtainable items','Natures','EV routes','Farming','Berries','Locations']
const wikiTabs=['Items','Lookup','Alphapedia']
let lastSavedPage=''
function resumeCard(){
 return card(heading('left',helpText('On startup','Al iniciar'))+
  '<label class="helpSwitch"><input type="checkbox" id="resumePage" '+(state.resumePage!==false?'checked':'')+'>'+
  helpText('Reopen my last page','Volver a la última página')+'</label><p>'+
  helpText('Remember the section, Pokémon, tab and build on this device.','Recordar la sección, el Pokémon, la pestaña y la estrategia en este dispositivo.')+'</p>','stack tight')
}
function changeResume(enabled){
 state.resumePage=enabled
 save()
 lastSavedPage=''
 if(enabled)rememberPage()
 else try{localStorage.removeItem(lastPageKey)}catch{}
}
function rememberPage(){
 if(state.resumePage===false||!canSave)return
 const dest={page,id,tab,role}
 if(page==='Locations')Object.assign(dest,{placeId:Places.state.chosen,placePane:Places.state.pane})
 if(page==='BattleLens')dest.battleTab=BL.tab
 if(page==='Field guide')Object.assign(dest,{guide,evPick})
 if(page==='Calculators')Object.assign(dest,{toolsTab,trained,berryName})
 if(page==='Wiki')Object.assign(dest,{wikiTab,item:atlas.chosen,wikiIdx})
 if(page==='Pokédex')dest.stars=!!dexF
 if(page==='Pokémon builds'&&tab==='Locations')dest.region=zone
 const value=JSON.stringify(dest)
 if(value===lastSavedPage)return
 try{localStorage.setItem(lastPageKey,value);lastSavedPage=value}catch{}
}
function restorePage(){
 if(state.resumePage===false)return
 try{
  const d=JSON.parse(localStorage.getItem(lastPageKey))
  if(!d||typeof d.page!=='string'||!(d.page==='Settings'||Object.values(navs).some(group=>Object.hasOwn(group,d.page))))return
  if(!Number.isInteger(d.id)||!D[d.id])return
  id=d.id
  page=d.page
  if(page==='Locations')Places.restore(d.placeId,d.placePane)
  if(page==='BattleLens')BL.restoreTab(d.battleTab)
  if(profileTabs.includes(d.tab))tab=d.tab
  role=Number.isInteger(d.role)&&d.role>=0&&d.role<builds(D[id]).length?d.role:0
  if(page==='Pokémon builds'&&tab==='Locations'&&regions.includes(d.region))zone=d.region
  if(page==='Pokédex')dexF=d.stars===true
  if(page==='Field guide'){
   if(guideTabs.includes(d.guide))guide=d.guide
   if(ST.includes(d.evPick))evPick=d.evPick
  }
  if(page==='Calculators'){
   if(calcNames.includes(d.toolsTab))toolsTab=d.toolsTab
   trained=Number.isInteger(d.trained)&&D[d.trained]?d.trained:id
   if(typeof d.berryName==='string'&&byItem[key(d.berryName)]?.n===d.berryName&&d.berryName.endsWith(' Berry'))berryName=d.berryName
  }
  if(page==='Wiki'){
   if(wikiTabs.includes(d.wikiTab))wikiTab=d.wikiTab
   if(typeof d.item==='string'&&Object.hasOwn(byItem,d.item))atlas.chosen=d.item
   if(Number.isInteger(d.wikiIdx)&&d.wikiIdx>=0&&d.wikiIdx<state.history.length)wikiIdx=d.wikiIdx
  }
 }catch{} // Storage may be unavailable or contain an older format.
}
