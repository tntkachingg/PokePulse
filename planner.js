let railLeft=0,railQuery='',plannerPartnerMember=0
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
function teamFit(a,pool=P.filter(p=>p.ob)){
 const gaps=types.map(t=>{
  const xs=a.map(p=>eff(t,p.t)),weak=sum(xs.map(v=>v===4?2:v===2?1:0)),res=xs.filter(v=>v<1).length
  return {t,weak,res}
 })
 return pool.filter(p=>!a.some(y=>y.base===p.base)).map(p=>{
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
function plannerPartnerCard({p,covers,help,risk},usage,full){
 const t=helpText
 const source=StratPartners[p.id]
 const usageText=usage===undefined?'':new Intl.NumberFormat(state.language,{style:'percent',maximumFractionDigits:2}).format(usage/100)
 const tagList=xs=>xs.map(x=>type(x)).join(' ')
 return card(`<div class="between">${pLink(p)}${full?'':btn(t('Add teammate','Añadir al equipo'),'pickMember:'+p.id,'plus','chip on')}</div>
 <div class="wrap">${typesOf(p)}${usageText?`<span class="plannerPartnerUsage">${esc(usageText)} ${t('teammate usage','de uso como compañero')}</span>`:''}</div>
 ${covers.length?`<div class="wrap"><b>${t('Protects against','Protege contra')}</b>${covers.map(x=>`<span>${type(x.t)} ${x.taken}×</span>`).join('')}</div>`:
  `<small>${t('No added resistance to the team’s current weaknesses.','No añade resistencias frente a las debilidades actuales del equipo.')}</small>`}
 ${help.length?`<div class="wrap"><small>${t('Team covers','El equipo cubre')}</small>${tagList(help)}</div>`:''}
 ${risk.length?`<div class="wrap"><small class="warn">${t('Shared weakness','Debilidad compartida')}</small>${tagList(risk)}</div>`:''}
 ${source?.url?`<div class="plannerPartnerLink">${ext(source.url,t(p.n+' on StratDex',p.n+' en StratDex'))}</div>`:''}`,'stack tight plannerPartnerCard')
}
function plannerPartnerResults(a,member){
 const t=helpText,source=StratPartners[member]
 const usage=new Map(source?.partners??[]),full=a.length>=6
 const ranked=teamFit(a,P.filter(p=>p.ob||usage.has(p.id)))
 const partners=ranked.filter(({p})=>usage.has(p.id))
  .sort((x,y)=>usage.get(y.p.id)-usage.get(x.p.id)).slice(0,6)
 const seen=new Set()
 const local=ranked.filter(({p})=>{
  const combination=p.t.slice().sort().join('/')
  if(usage.has(p.id)||seen.has(combination))return false
  seen.add(combination)
  return true
 }).slice(0,partners.length?3:6)
 const profile=source?.url?ext(source.url,t(D[member].n+' on StratDex',D[member].n+' en StratDex')):ext('https://mmoshowdown.com/dex/','PokeMMO StratDex')
 return `<div class="plannerPartnerSource wrap">${profile}</div>
 ${partners.length?`<section class="stack tight">
 <div class="wrap"><h3>${t('PokeMMO Showdown teammate usage','Uso de compañeros en PokeMMO Showdown')}</h3><span class="tag">${t('Data tier','Categoría de los datos')} ${esc(source.tier)}</span></div>
 <p>${t('Each percentage is the share of simulator teams with the selected Pokémon that also used the suggestion. StratDex snapshot retrieved December 18, 2026. Check the rules for your format.','Cada porcentaje indica qué proporción de los equipos del simulador con el Pokémon elegido también usó el Pokémon sugerido. Datos de StratDex consultados el 18 de diciembre de 2026. Comprueba las reglas de tu formato.')}</p>
 <div class="plannerPartnerGrid">${partners.map(x=>plannerPartnerCard(x,usage.get(x.p.id),full)).join('')}</div>
 </section>`:`<p>${usage.size?t('Your current team has no available matches from this member’s teammate list.','No hay compañeros disponibles de esta lista para tu equipo actual.'):
  t('No verified StratDex teammate data for this Pokémon is included in the snapshot.','En esta recopilación faltan datos verificados de StratDex sobre los compañeros de este Pokémon.')}</p>`}
 ${local.length?`<section class="stack tight">
 <h3>${t('Local type coverage picks','Sugerencias locales por cobertura de tipos')}</h3>
 <p>${t('These suggestions favor resistances and immunities to your team’s biggest weaknesses.','Estas sugerencias priorizan resistencias e inmunidades frente a las mayores debilidades del equipo.')}</p>
 <div class="plannerPartnerGrid">${local.map(x=>plannerPartnerCard(x,undefined,full)).join('')}</div>
 </section>`:''}`
}
function suggestPartners(){
 const t=helpText,a=state.team.map(n=>D[n])
 const heading=t('Find a teammate','Buscar compañero')
 if(!a.length)return dialog(heading,`<p>${t('Pick your first Pokémon to see which teammates cover its weaknesses.','Elige tu primer Pokémon para ver qué compañeros cubren sus debilidades.')}</p>${btn(t('Browse Pokémon','Ver Pokémon'),'find:','find','btn primary')}`)
 const member=a.find(p=>p.id===plannerPartnerMember)?.id??a.find(p=>p.id===id)?.id??a[0].id
 dialog(heading,`<div class="plannerPartnerPanel stack">
 <label class="field">${t('Find teammates for','Buscar compañeros para')}<select id="plannerPartnerMember">${a.map(p=>`<option value="${p.id}"${p.id===member?' selected':''}>${esc(p.n)}</option>`).join('')}</select></label>
 ${a.length>=6?`<p>${t('Team full. Remove a member before adding a suggestion.','Equipo completo. Quita un miembro antes de añadir una sugerencia.')}</p>`:''}
 <p>${t('Type coverage uses base types. Abilities, items and moves can change matchups.','La cobertura se basa en los tipos base. Las habilidades, los objetos y los movimientos pueden cambiar el resultado.')}</p>
 <div id="plannerPartnerResults" class="stack">${plannerPartnerResults(a,member)}</div>
 <div>${btn(t('Browse all Pokémon','Ver todos los Pokémon'),'find:','find')}</div></div>`)
}
document.addEventListener('change',e=>{
 if(e.target.id!=='plannerPartnerMember')return
 const member=Number(e.target.value)
 if(!state.team.includes(member))return
 plannerPartnerMember=member
 $('plannerPartnerResults').innerHTML=plannerPartnerResults(state.team.map(n=>D[n]),member)
})
function team(){
 const a=state.team.map(n=>D[n])
 return `<div class="stack teamView"><div class="between">${title('Team planner','Choose up to six Pokémon and check their defensive coverage.')}<span class="tag">${a.length} / 6</span></div>
 ${typeof Vault==='undefined'?'':Vault.view()}
 ${card(`<div class="between"><div class="row"><h2>Choose a species</h2>${sq('left','railMove:-1','Previous species')}${sq('right','railMove:1','Next species')}</div><input id="partner" type="search" autocomplete="off" placeholder="Name or number" value="${esc(railQuery)}" aria-label="Filter species"></div>
 <div class="spriteRail" id="rail" aria-label="Choose a species">${speciesChoices()}</div><small data-help>Scroll or use the arrows. Select a Pokémon to add it.</small>`,'stack tight')}
 <div class="between"><div class="wrap"><h2>Your team</h2>${a.length?btn('BattleLens','blPlan','battle','chip'):''}</div>${btn('Find a teammate','teammates','scope','btn primary')}</div>
 <div class="three">${a.map(p=>card('<div class="between">'+pLink(p)+sq('x','add:'+p.id,'Remove')+'</div><div class="wrap">'+typesOf(p)+'</div>'+(typeof Vault==='undefined'?'':btn(ppLabel('Plan build'),'vaultPlan:'+p.id,'check','chip')),'teamSlot')).join('')}${Array.from({length:6-a.length},(_,i)=>`<div class="blankSlot"><span>${pad(i+a.length+1).slice(-2)}</span></div>`).join('')}</div>
 ${a.length?card(`<h2>Defensive coverage</h2><div class="scroll"><table><tr><th>Incoming</th>${a.map(p=>'<th>'+p.n+'</th>').join('')}<th>Weak</th><th>Resist / immune</th></tr>${types.map(t=>{let xs=a.map(p=>eff(t,p.t));return '<tr><td>'+type(t)+'</td>'+xs.map(x=>'<td class="'+(x>1?'bad':x<1?'mint':'muted')+'">'+x+'×</td>').join('')+'<td>'+xs.filter(x=>x>1).length+'</td><td>'+xs.filter(x=>x<1).length+'</td></tr>'}).join('')}</table></div><hr><b>Shared weaknesses without a resist</b><div class="wrap">${types.filter(t=>a.filter(p=>eff(t,p.t)>1).length>1&&a.every(p=>eff(t,p.t)>=1)).map(t=>type(t)).join('')||'None detected.'}</div>`):''}</div>`
}
