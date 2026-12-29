// Only finished, locally saved battles and user-entered economic records are used.
const Insights=(()=>{
 const t=ppLabel, money=n=>(n<0?'−':'')+'¥'+Math.round(Math.abs(n)).toLocaleString(state.language)
 const metric=(label,value)=>`<div><small>${esc(t(label))}</small><strong>${esc(value)}</strong></div>`
 const table=(heads,rows)=>`<div class="scroll"><table><thead><tr>${heads.map(x=>`<th>${t(x)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
 const row=cells=>`<tr>${cells.map(x=>`<td>${x}</td>`).join('')}</tr>`
 const stats=a=>{
  const wins=a.filter(r=>r.outcome==='win').length,losses=a.filter(r=>r.outcome==='loss').length
  return {wins,losses,rate:wins+losses?Math.round(wins*100/(wins+losses))+'%':'—'}
 }
 let scope='All',teamFilter=false
 const groupIds=a=>uniq(a.map(m=>m.id)).sort((x,y)=>x-y)
 function analysis(entries,mode='All',lineup=[]){
  const selected=[...lineup].sort((a,b)=>a-b).join(',')
  const records=entries.filter(e=>(mode==='All'||mode===e.mode)&&(!selected||groupIds(e.teams[0]).join(',')===selected))
  const sets=[new Map(),new Map()],openers=new Map()
  const add=(map,id,record)=>{if(!map.has(id))map.set(id,[]);map.get(id).push(record)}
  for(const e of records){
   for(const s of [0,1])for(const id of groupIds(e.teams[s]))if(D[id])add(sets[s],id,e)
   const loss=BHistory.coaching(e).firstLoss
   if(loss&&D[loss[2]])add(openers,loss[2],e)
  }
  function list(map){
   return Array.from(map,([id,rs])=>({id,total:rs.length,...stats(rs),review:(rs.find(r=>r.outcome==='loss')||rs[0]).started}))
    .sort((a,b)=>b.losses-a.losses||b.total-a.total||a.id-b.id)
  }
  return {total:records.length,...stats(records),ours:list(sets[0]),foes:list(sets[1]),first:list(openers).sort((a,b)=>b.total-a.total)}
 }
 function battles(entries){
  if(!entries.length)return ''
  if(!state.team.length)teamFilter=false
  const a=analysis(entries,scope,teamFilter?state.team:[])
  const ranking=(label,arr)=>arr.length?`<details><summary>${t(label)} · ${arr.length}</summary>
   ${table(['Pokémon','Battles','W / L','Win rate',''],arr.map(s=>row([
    `<span class="row">${pic(D[s.id],'itm')}${esc(D[s.id].n)}</span>`,s.total,s.wins+' / '+s.losses,s.rate,btn(t('Review'),'blHistView:'+s.review,'right','chip')
   ])))}</details>`:''
  return `<div class="vtPanel stack" translate="no"><div class="between"><h2>${t('Battle analytics')}</h2>
   <div class="wrap">${['All','PvP','PvE'].map(k=>btn(t(k),'ins:mode:'+k,'','chip'+(scope===k?' on':''))).join('')}
   ${state.team.length?btn(t('Planner lineup'),'ins:lineup','team','chip'+(teamFilter?' on':'')):''}</div></div>
   <div class="vtMetrics">${metric('Battles',a.total)+metric('Wins',a.wins)+metric('Losses',a.losses)+metric('Win rate',a.rate)}</div>
   <small>${t('rateHint')}</small>
   ${a.total?ranking('Opponents',a.foes)+ranking('My Pokémon',a.ours)+ranking('First ally faint',a.first):`<p>${t('No matches')}</p>`}</div>`
 }
 function aggregate(rows,goal){
  const groups=new Map()
  for(const r of rows){
   if(!(r.duration>0)||!Number.isFinite(r.net))continue
   const k=r.kind+'|'+r.name.trim().toLowerCase()
   const g=groups.get(k)||{name:r.name,kind:r.kind,net:0,ms:0,n:0}
   g.net+=r.net;g.ms+=r.duration;g.n++
   groups.set(k,g)
  }
  return Array.from(groups.values(),g=>{
   const hourly=g.net*3600000/g.ms
   return {...g,hourly,minutes:hourly>0?Math.ceil(goal*60/hourly):null}
  }).sort((a,b)=>b.hourly-a.hourly)
 }
 let goal=100000,actualOnly=false
 function farm(farms,gyms,pickup){
  const rows=[...farms.map(r=>({...r,kind:r.actual?'Logged':'Estimate'})),...gyms.map(r=>({...r,kind:'Gym'})),...pickup.map(r=>({...r,kind:'Estimate'}))]
  const list=aggregate(rows.filter(r=>!actualOnly||r.kind!=='Estimate'),goal)
  const head=list[0]
  return `<section id="farmLens" class="vtPanel stack" translate="no"><div class="between">
    <div><h2>FarmLens</h2><small>${t('farmHint')}</small></div>
    <div class="wrap">${btn(t('All'),'ins:all','','chip'+(!actualOnly?' on':''))}${btn(t('Logged only'),'ins:actual','','chip'+(actualOnly?' on':''))}</div>
   </div>
   <div class="vtGrid"><label class="field">${t('Profit target')} · ¥<input id="ppFarmGoal" type="number" step="1" min="1" max="999999999" value="${goal}" required></label>
    <div class="row">${btn(t('Calculate'),'ins:goal','calc','btn primary')}</div></div>
   ${head?`<div class="vtMetrics">${metric('Highest rate',head.name)+metric('Net per hour',money(head.hourly))+metric('To target',head.minutes?fmt(head.minutes)+' min':'—')}</div>
   ${table(['Method','Runs','Net','Net per hour','To target'],list.map(g=>row([`<b>${esc(g.name)}</b><small class="vtKind">${t(g.kind)}</small>`,g.n,money(g.net),money(g.hourly),g.minutes?fmt(g.minutes)+' min':'—'])))}
   <small>${t('projectionHint')}</small>`:`<p>${t('farmEmpty')}</p>`}
  </section>`
 }
 const keys=['encounters','caught','badges','battles','wins','goals','earned','spent','gymNet','net']
 let begin=null
 function counts(){
  const data=state.v2||{},s=data.shiny,j=data.journey||{},h=data.home||{}
  return {
   encounters:(s?.hunt?.total||0)+sum((s?.history||[]).map(r=>r.total)),
   caught:Object.values(j.dex||{}).filter(x=>x==='caught'||x==='ot').length,
   badges:sum(Object.values(j.progress||{}).map(r=>Object.values(r.badges||{}).filter(x=>x===true).length)),
   date:h.date,goals:[...(h.done||[])],history:new Set(BHistory.searchEntries().map(r=>r.started))
  }
 }
 function start(){begin=counts()}
 function finish(at){
  if(!begin)return null
  const from=begin,to=counts(),m=state.v2.market||{}
  begin=null
  const battles=BHistory.searchEntries().filter(r=>!from.history.has(r.started)&&r.ended>=at)
  const rec={encounters:Math.max(0,to.encounters-from.encounters),caught:Math.max(0,to.caught-from.caught),
   badges:Math.max(0,to.badges-from.badges),battles:battles.length,wins:stats(battles).wins,
   goals:to.goals.filter(g=>to.date!==from.date||!from.goals.includes(g)).length,earned:0,spent:0,gymNet:0}
  for(const r of m.trades||[])if(r.at>=at){
   rec.spent+=r.fee
   if(r.side==='buy')rec.spent+=r.quantity*r.price
   else rec.earned+=r.quantity*r.price
  }
  for(const r of m.farms||[])if(r.actual&&r.at>=at){rec.earned+=r.income;rec.spent+=r.expenses+r.fees}
  for(const r of m.sessions||[])if(r.at>=at)rec.gymNet+=r.net
  rec.net=rec.earned-rec.spent+rec.gymNet
  return rec
 }
 const valid=r=>r&&keys.every(k=>Number.isSafeInteger(r[k])&&(['gymNet','net'].includes(k)||r[k]>=0))
 function recap(r){
  if(!valid(r))return ''
  return `<div class="stack vtReport" translate="no"><div class="vtMetrics">${metric('Encounters',fmt(r.encounters))+metric('New dex entries',r.caught)+metric('Battles',r.battles)+metric('Wins',r.wins)+metric('Badges',r.badges)+metric('Objectives',r.goals)}</div>
  <div class="vtMetrics">${metric('Earnings',money(r.earned))+metric('Expenses',money(r.spent))+metric('Gym net',money(r.gymNet))+metric('Balance change',money(r.net))}</div>
  <small>${t('recapHint')}</small></div>`
 }
 function archive(rows){
  return rows.map(r=>valid(r.recap)?`<details class="vtHistory"><summary>${esc(new Date(r.at).toLocaleString())} · ${Math.floor(r.n/60)} min · ${money(r.recap.net)}</summary>${recap(r.recap)}</details>`:`<p>${esc(new Date(r.at).toLocaleString())} · ${Math.floor(r.n/60)} min ${r.n%60}s</p>`).join('')
 }
 function action(code){
  const [k,v]=code.split(':')
  if(k==='mode'&&['PvP','PvE','All'].includes(v))scope=v
  if(k==='lineup')teamFilter=!teamFilter
  if(['goal','all','actual'].includes(k)){
   const el=$('ppFarmGoal')
   if(!el.reportValidity())return
   goal=Number(el.value)
   if(k!=='goal')actualOnly=k==='actual'
  }
  render()
 }
 return {start,finish,recap,archive,analysis,battles,aggregate,farm,action}
})()
