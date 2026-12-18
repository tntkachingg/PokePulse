// Session navigation restores views, never saved teams, settings, notes or timers.
const trail=[]
const routesWithHistory=new Set(['go','pk','loc','tab','role','saved','wiki','lookup','find',
 'guideWild','guide','routes','calc','berry','startBerry','wikiTab','readItem','fullItem'])
function backControl(){
 const label=helpText('Back','Atrás')
 return '<button id="pageBack" class="chip" aria-label="'+label+'" title="'+label+'" data-act="pageBack" '+(trail.length?'':'disabled')+'>'+ic('left',17)+'<span>'+label+'</span></button>'
}
function currentRoute(){
 const sub={
  'Pokémon builds':[id,tab,role],
  'Pokédex':[dexF],
  'Pokémon finder':[query,chosenJob],
  'Field guide':[guide,guide==='Locations'?routeQ:guide==='Items'?itemCat:''],
  'Calculators':[toolsTab,berryName,trained],
  'Wiki':[wikiTab,wikiTab==='Items'?atlas.chosen:wikiTab==='Lookup'?state.history[wikiIdx]:feedFilter]
 }
 return JSON.stringify([page,sub[page]])
}
function captureView(){
 const route=currentRoute(),top=window.scrollY||0, listY=$('catalogList')?.scrollTop||0
 const fields={}
 for(const el of $('view')?.querySelectorAll('#calc input[id], #calc select[id], #timerName, #hours, #mins, #mv0, #mv1, #mv2, #mv3')||[]){
  fields[el.id]=el.value
 }
 const view={page,id,tab,role,query,zone,kind,ability,stat,minimum,mode,dexQ,dexT,dexF,toolsTab,guide,
  wikiIdx,mFilter,itemQ,itemCat,secondType,availability,bounds,wantedMoves,orderBy,direction,
  utilityOpen,chosenJob,railLeft,railQuery,berryName,trained,evPick,routeQ,unavailableQ,
  wikiTab,feedFilter,chartTypes,atlas,term:state.history[wikiIdx]}
 return {route,top,listY,fields,view:JSON.parse(JSON.stringify(view))}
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
 Object.assign(atlas,view.atlas)
 if(view.term&&state.history[wikiIdx]!==view.term)wikiIdx=state.history.lastIndexOf(view.term)
 render()
 for(const [k,value] of Object.entries(fields))if($(k))$(k).value=value
 if(page==='Calculators')compute()
 if($('catalogList'))$('catalogList').scrollTop=listY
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
