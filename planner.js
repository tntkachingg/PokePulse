let railLeft=0,railQuery=''
function railSpecies(){
 const q=key(railQuery)
 return P.filter(p=>!q||key(p.n).includes(q)||p.base===+q)
}
function speciesChoices(){
 return railSpecies().map(p=>`<button data-act="pickMember:${p.id}" class="spriteChoice ${state.team.includes(p.id)?'isMember':''}" aria-pressed="${state.team.includes(p.id)}" title="${esc(p.n)}"><small>#${pad(p.base)}</small>${pic(p)}<b>${esc(p.n)}</b>${state.team.includes(p.id)?ic('check',14):''}</button>`).join('')||empty('No matching species')
}
document.addEventListener('scroll',e=>{if(e.target.id==='rail')railLeft=e.target.scrollLeft},true)
document.addEventListener('wheel',e=>{
 let el=e.target.closest?.('#rail')
 if(!el||e.deltaX||e.ctrlKey||e.shiftKey||el.scrollWidth<=el.clientWidth)return
 if(e.deltaY<0?el.scrollLeft>1:el.scrollLeft+el.clientWidth<el.scrollWidth-1){e.preventDefault();el.scrollLeft+=e.deltaY*(e.deltaMode?26:1)}
},{passive:false})
function addPartner(n){
 if(state.team.includes(n))return toast('Already on team')
 teamToggle(n)
}
function teamFit(a){
 const gaps=types.map(t=>{
  const xs=a.map(p=>eff(t,p.t)),weak=sum(xs.map(v=>v===4?2:v===2?1:0)),res=xs.filter(v=>v<1).length
  return {t,weak,res}
 })
 return P.filter(p=>p.ob&&!a.some(y=>y.base===p.base)).map(p=>{
  let score=0,covers=[],risk=[],help=[]
  for(const {t,weak,res} of gaps){
   let taken=eff(t,p.t)
   if(weak&&taken<1){
    score+=weak*(res?1:5)*(taken===0?1.6:taken===.25?1.3:1)
    covers.push({t,taken,weight:weak/(1+res)})
   }
   if(taken>1){
    score-=weak*(res?1:3)*(taken===4?2:1)
    if(weak)risk.push(t)
    if(res){score+=1.1;help.push(t)}
    else score-=taken===4?2:1
   }
  }
  score+=sum(p.s)/800
  covers.sort((x,y)=>y.weight-x.weight)
  return {p,score,covers,risk,help}
 }).sort((x,y)=>y.score-x.score)
}
function suggestPartners(){
 const a=state.team.map(n=>D[n])
 if(a.length===6)return toast('Team full. Remove a member first.')
 if(!a.length)return dialog('Find a teammate',`<p>Pick your first Pokémon to see which teammates cover its weaknesses.</p>${btn('Browse Pokémon','find:','find','btn primary')}`)
 let seen=new Set()
 let top=teamFit(a).filter(x=>{
  let k=x.p.t.slice().sort().join('/')
  if(seen.has(k))return false
  seen.add(k);return true
 }).slice(0,6)
 const tagList=xs=>xs.map(x=>type(x)).join(' ')
 dialog('Find a teammate',`<p>These picks favor resistances and immunities to your team’s biggest weaknesses. Only base types count. Abilities, items and moves can change matchups.</p>${top.map(({p,covers,help,risk})=>card(`<div class="between">${pLink(p)}${btn('Add teammate','pickMember:'+p.id,'plus','chip on')}</div><div class="wrap">${typesOf(p)}</div>
 ${covers.length?`<div class="wrap"><b>Protects against</b>${covers.map(x=>`<span>${type(x.t)} ${x.taken}×</span>`).join('')}</div>`:''}
 ${help.length?`<div class="wrap"><small>Team covers</small>${tagList(help)}</div>`:''}
 ${risk.length?`<div class="wrap"><small class="warn">Shared weakness</small>${tagList(risk)}</div>`:''}`,'stack tight')).join('')}${btn('Browse all Pokémon','find:','find')}`)
}
function team(){
 const a=state.team.map(n=>D[n])
 return `<div class="stack teamView"><div class="between">${title('Team planner','Choose up to six Pokémon and check their defensive coverage.')}<span class="tag">${a.length} / 6</span></div>
 ${card(`<div class="between"><div class="row"><h2>Choose a species</h2>${sq('left','railMove:-1','Previous species')}${sq('right','railMove:1','Next species')}</div><input id="partner" type="search" autocomplete="off" placeholder="Name or number" value="${esc(railQuery)}" aria-label="Filter species"></div>
 <div class="spriteRail" id="rail" aria-label="Choose a species">${speciesChoices()}</div><small data-help>Scroll or use the arrows. Select a Pokémon to add it.</small>`,'stack tight')}
 <div class="between"><h2>Your team</h2>${a.length<6?btn('Find a teammate','teammates','scope','btn primary'):''}</div>
 <div class="three">${a.map(p=>card('<div class="between">'+pLink(p)+sq('x','add:'+p.id,'Remove')+'</div><div class="wrap">'+typesOf(p)+'</div>','teamSlot')).join('')}${Array.from({length:6-a.length},(_,i)=>`<div class="blankSlot"><span>${pad(i+a.length+1).slice(-2)}</span></div>`).join('')}</div>
 ${a.length?card(`<h2>Defensive coverage</h2><div class="scroll"><table><tr><th>Incoming</th>${a.map(p=>'<th>'+p.n+'</th>').join('')}<th>Weak</th><th>Resist / immune</th></tr>${types.map(t=>{let xs=a.map(p=>eff(t,p.t));return '<tr><td>'+type(t)+'</td>'+xs.map(x=>'<td class="'+(x>1?'bad':x<1?'mint':'muted')+'">'+x+'×</td>').join('')+'<td>'+xs.filter(x=>x>1).length+'</td><td>'+xs.filter(x=>x<1).length+'</td></tr>'}).join('')}</table></div><hr><b>Shared weaknesses without a resist</b><div class="wrap">${types.filter(t=>a.filter(p=>eff(t,p.t)>1).length>1&&a.every(p=>eff(t,p.t)>=1)).map(t=>type(t)).join('')||'None detected.'}</div>`):''}</div>`
}
