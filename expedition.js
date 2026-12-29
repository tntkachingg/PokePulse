const Expedition=(()=>{
 const t=ppLabel
 const fmt=n=>n.toLocaleString(state.language),yen=n=>'¥'+fmt(n)
 const button=(k,act,icon='',primary=false)=>btn(t(k),'exp:'+act,icon,primary?'btn primary':'chip')
 const opt=(k,v,label)=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(label)}</option>`
 const select=(label,id,pairs,v)=>`<label class="field">${t(label)}<select id="${id}">${pairs.map(([k,x])=>opt(k,v,t(x))).join('')}</select></label>`
 const num=(label,id,v,max=999999,min=0)=>`<label class="field">${t(label)}<input id="${id}" type="number" step="1" min="${min}" max="${max}" value="${v??''}" required></label>`
 const read=id=>{const el=$(id),v=Number(el.value);if(!el.value.trim()||!Number.isSafeInteger(v)||v<+el.min||v>+el.max){el.reportValidity();throw Error(id)}return v}
 const reg=(id,v)=>select('Region',id,[['','All regions'],...regions.map(r=>[r,r])],v)
 const location=(r,n,mon)=>{
  const p=Places.find(r,n)
  return btn(esc(n),p?'place:'+p.id:mon?'loc:'+mon:'placeSearch:'+n,'map','chip')
 }
 const titleFor=(name,icon,sub,aside)=>`<div class="between"><div class="stack tight"><div class="row">${ic(icon,24)}<h1>${name}</h1></div><small>${t(sub)}</small></div>${aside}</div>`
 const stats=arr=>`<div class="labStats">${arr.map(([k,v])=>`<div><small>${t(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>`
 let owner,query='',region='',scope='Missing',offset=0
 const safeInt=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
 const defaults=()=>({order:[],skip:[],config:[5,0,0,5],hide:false,training:null})
 function clean(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid Lens settings')
  const v={...defaults(),...raw}
  const validIds=list=>Array.isArray(list)&&list.length<=60&&list.every(x=>typeof x==='string'&&/^(kanto|johto|hoenn|sinnoh|unova)-[0-9]$/.test(x))&&uniq(list).length===list.length
  if(!validIds(v.order)||!validIds(v.skip)||Object.hasOwn(raw,'caught'))throw Error('Invalid checklist')
  const values=(list,ranges)=>Array.isArray(list)&&list.length===ranges.length&&list.every((x,i)=>safeInt(x,...ranges[i]))
  if(!values(v.config,[[1,120],[0,9999999],[0,9999999],[0,120]]))throw Error('Invalid time or money')
  let training=null
  if(v.training){
   const {id,start,target,region,from,to,drinks,mult,size,seconds,xp,progress}=v.training
   const spread=a=>values(a,ST.map(()=>[0,252]))&&sum(a)<=510
   if(!safeInt(id,1,65535)||!D[id]||!values([start,target,mult,size,seconds,xp,progress],[[1,100],[1,100],[1,2],[1,5],[1,3600],[0,9999999],[0,9999999]])||![1,3,5].includes(size)||target<start||![...regions,''].includes(region)||!spread(from)||!spread(to)||!values(drinks,ST.map(()=>[0,26])))throw Error('Invalid training data')
   if(progress>=(start===100?1:exp(id,start+1)-exp(id,start)))throw Error('Invalid experience progress')
   training={id,start,target,region,from,to,drinks,mult,size,seconds,xp,progress}
  }
  return {order:v.order,skip:v.skip,config:v.config,hide:v.hide===true,training}
 }
 function data(){
  if(owner!==state.v2){owner=state.v2;query=region='';scope='Missing';offset=0}
  return state.v2.expedition||defaults()
 }
 function store(edit){
  const old=state.v2.expedition,next=structuredClone(data())
  edit(next)
  state.v2.expedition=clean(next)
  if(save())return true
  if(old)state.v2.expedition=old
  else delete state.v2.expedition
  return false
 }
 function markCaught(ids,allowRemoval){
  const collection=Journey.collection(),before={...collection}
  for(const id of ids){
   if(collection[id]&&allowRemoval){
    if(collection[id]==='ot'&&!confirm(t('clearOT')))return false
    delete collection[id]
   }else if(!collection[id])collection[id]='caught'
  }
  if(save())return true
  state.v2.journey.dex=before
  return false
 }
 const bases=()=>P.filter(p=>p.base===p.id)
 function hunt(list,area){
  const stops=new Map(),todo=new Set(list.map(p=>p.id))
  for(const p of list)for(const [r,name,method,,,freq] of p.l){
   if(area&&r!==area)continue
   const k=r+'|'+name
   if(!stops.has(k))stops.set(k,{r,name,targets:new Map()})
   const group=stops.get(k).targets
   if(!group.has(p.id))group.set(p.id,method+' · '+freq)
  }
  const result=[]
  while(todo.size&&result.length<5){
   let best=null,count=0
   for(const spot of stops.values()){
    let n=0
    for(const id of spot.targets.keys())if(todo.has(id))n++
    if(n>count){count=n;best=spot}
   }
   if(!best)break
   const ids=[...best.targets.keys()].filter(id=>todo.delete(id))
   result.push({...best,ids})
  }
  return result
 }
 function dex(){
  data()
  const caught=new Set(Object.keys(Journey.collection()).map(Number)),all=bases(),left=all.filter(p=>!caught.has(p.id))
  const filtered=all.filter(p=>(!query||searchFold(p.n).includes(searchFold(query))&&!!searchFold(query)||p.id===Number(query.replace('#','')))&&(!region||p.l.some(x=>x[0]===region))&&(scope==='All'||(scope==='Caught')===caught.has(p.id)))
  const stops=hunt(filtered.filter(p=>!caught.has(p.id)),region)
  const size=36
  offset=Math.min(Math.max(0,offset),Math.floor(Math.max(0,filtered.length-1)/size)*size)
  const owned=uniq(BoxLens.inventory().map(row=>D[row.species].base)).filter(id=>!caught.has(id))
  return `<div class="lab stack" translate="no">
   ${titleFor('DexLens','dex','dexNote',owned.length?btn(t('Add from BoxLens')+' · '+owned.length,'exp:sync','box','chip'):btn('BoxLens','go:BoxLens','box','chip'))}
   ${stats([['Caught',caught.size+' / '+all.length],['Missing',left.length],['Wild locations',left.filter(p=>p.l.length).length],['Progress',Math.floor(100*caught.size/all.length)+'%']])}
   <progress value="${caught.size}" max="${all.length}"></progress>
   <div class="card labFields"><label class="field">${t('Search')}<input id="dlQ" maxlength="40" value="${esc(query)}" placeholder="Pikachu / #25"></label>${reg('dlRegion',region)}${select('Status','dlScope',['Missing','Caught','All'].map(x=>[x,x]),scope)}${button('Filter','filter','find',true)}</div>
   ${stops.length?`<section class="card stack tight"><h2>${t('Catch route')}</h2><small>${t('huntNote')}</small>
   ${stops.map((s,i)=>`<details><summary>${i+1}. ${esc(s.r+' · '+s.name)} <span class="tag">+${s.ids.length}</span></summary><div class="wrap">${location(s.r,s.name,s.ids[0])}${s.ids.map(id=>`<button class="chip" data-act="exp:catch:${id}">${pic(D[id],'vtMon')} ${esc(D[id].n)} · ${esc(s.targets.get(id))} ＋</button>`).join('')}</div></details>`).join('')}</section>`:''}
   <div class="between"><h2>${t('Pokédex')} · ${filtered.length}</h2><div class="wrap">${offset?button('Back','prev','left'):''}<b>${filtered.length?offset+1:0}–${Math.min(offset+size,filtered.length)}</b>${offset+size<filtered.length?button('Next','next','right'):''}</div></div>
   <div class="labTiles">${filtered.slice(offset,offset+size).map(p=>`<article class="card"><div class="row">${pic(p,'vtMon')}<b>${esc(p.n)}</b><small>#${p.id}</small></div><div class="wrap">${button(caught.has(p.id)?'Caught':'Mark caught','catch:'+p.id,caught.has(p.id)?'check':'plus')}${btn(t(p.l.length?'Locations':'Evolution'),'loc:'+p.id,'map','chip')}</div></article>`).join('')||t('No results')}</div>
   </div>`
 }
 function routeInfo(v,now=Date.now()){
  const all=MarketLens.itinerary(),index=new Map(v.order.map((id,i)=>[id,i]))
  const list=all.sort((a,b)=>(index.get(a.id)??100)-(index.get(b.id)??100)).map(s=>({...s,blocked:s.until>now||s.remaining>0}))
  const active=list.filter(s=>!v.skip.includes(s.id)&&(!v.hide||!s.blocked))
  const [per,income,expenses,travel]=v.config
  const swaps=active.filter((r,i)=>i&&active[i-1].region!==r.region).length
  const minutes=active.length*per+swaps*travel,net=(income-expenses)*active.length
  return {list,active,minutes,net,hourly:minutes?Math.round(net*60/minutes):0,swaps}
 }
 let cooldownSignature=''
 const clockKey=list=>list.map(s=>Math.max(0,Math.ceil((s.until-Date.now())/60000))+'-'+s.remaining).join('/')
 function tick(){
  if(page!=='RouteLens'||!$('rlTime')||typeof document.createElement!=='function')return
  if(cooldownSignature===clockKey(routeInfo(data()).list))return
  // Refresh the counters and stops only. Leave focused, unsaved budget inputs alone.
  const next=document.createElement('template')
  next.innerHTML=route()
  for(const id of ['rlStats','rlStops','rlTransfers','rlRegions']){
   const old=$(id),replacement=next.content.querySelector('#'+id)
   if(old&&replacement)old.replaceWith(replacement)
  }
 }
 function route(){
  const v=data(),{list,active,minutes,net,hourly,swaps}=routeInfo(v)
  cooldownSignature=clockKey(list)
  const [per,income,expenses,travel]=v.config,order=uniq(list.map(x=>x.region))
  return `<div class="lab stack" translate="no">
   ${titleFor('RouteLens','route','routeNote',btn('MarketLens','jump:MarketLens:gym','market','chip'))}
   <div id="rlStats">${stats([['Stops',active.length+' / '+list.length],['Minutes',minutes],['Net',yen(net)],['Per hour',yen(hourly)]])}</div>
   <section class="card stack tight"><div class="labFields">${num('Minutes per gym','rlTime',per,120,1)}${num('Payout per gym','rlEarn',income,9999999)}${num('Cost per gym','rlCost',expenses,9999999)}${num('Region transfer (min)','rlTravel',travel,120)}</div>
   <div class="between"><label><input type="checkbox" id="rlHide" ${v.hide?'checked':''}> ${t('Skip cooldowns')}</label>${button('Recalculate','budget','calc',true)}</div>
   <small id="rlTransfers">${t('estimateNote')} · ${swaps} ${t('Transfers')}</small></section>
   <details class="card"><summary>${t('Suggested team')}</summary><p>${t('gymNote')}</p><div class="wrap">${[547,324,157].map(id=>btn(pic(D[id],'vtMon')+esc(D[id].n),'pk:'+id,'','chip')).join('')}</div></details>
   <div class="between"><h2>${t('Travel order')}</h2><div class="wrap">${button('All','all')}${button('Reset order','reset')}</div></div>
   <div id="rlRegions" class="wrap">${order.map(r=>btn(esc(r)+' '+active.filter(s=>s.region===r).length,'exp:region:'+r,'','chip'+(active.some(s=>s.region===r)?' on':''))).join('')}</div>
   <small>${t('routeHelp')}</small>
   <section id="rlStops" class="card">${list.map((s,i)=>{
    const k=active.findIndex(a=>a.id===s.id),wait=Math.max(0,Math.ceil((s.until-Date.now())/60000))
    const ready=!s.known?t('Unverified'):s.blocked?wait+' min · '+s.remaining+' '+t('wins left'):t('Ready')
    return `<div class="labStop"><div class="stack tight"><small>${k>=0?'#'+(k+1):'—'} · ${esc(s.region)} · ${ready}</small><b>${esc(s.gym)}</b></div><div class="wrap">
    ${location(s.region,s.gym.split(' · ')[0])}
    ${i?btn('↑','exp:up:'+i,'','chip',t('Move up')):''}${i+1<list.length?btn('↓','exp:down:'+i,'','chip',t('Move down')):''}
    ${button(v.skip.includes(s.id)?'Include':'Skip','skip:'+i)}
    ${k>=0&&!s.blocked?button('Log win','win:'+i,'check'):''}</div></div>`
   }).join('')}</section></div>`
 }
 // Growth groups by National Dex and cumulative experience at each level.
 // Reference data: https://bulbapedia.bulbagarden.net/wiki/List_of_Pok%C3%A9mon_by_experience_type and /wiki/Experience
 const growth='_3333333332222223332222222222333333112211223332222222222224433333333333344333222222222222244333222222244222222244122222244222224444422222222224444444443333333333222211112442111122333311233331332222232122222232112234322224412214444222241222224144444444333333333322222222233333333224442255444000333551211314442244220535544552221113333300051122552200000023111141322233300041444444444444444433333333333322333333300002223322222221552213111222222132444433444422400444322422212223424212244444444444434433333333322333222222221133322333222213333332233333322222333332222222222222233113333332244422222222212222333444223334442222223322222244442244444444444444444'
 const xpTable=[[0,0,0,0,0,0],[15,6,8,9,10,4],[52,21,27,57,33,13],[122,51,64,96,80,32],[237,100,125,135,156,65],[406,172,216,179,270,112],[637,274,343,236,428,178],[942,409,512,314,640,276],[1326,583,729,419,911,393],[1800,800,1000,560,1250,540],[2369,1064,1331,742,1663,745],[3041,1382,1728,973,2160,967],[3822,1757,2197,1261,2746,1230],[4719,2195,2744,1612,3430,1591],[5737,2700,3375,2035,4218,1957],[6881,3276,4096,2535,5120,2457],[8155,3930,4913,3120,6141,3046],[9564,4665,5832,3798,7290,3732],[11111,5487,6859,4575,8573,4526],[12800,6400,8000,5460,10000,5440],[14632,7408,9261,6458,11576,6482],[16610,8518,10648,7577,13310,7666],[18737,9733,12167,8825,15208,9003],[21012,11059,13824,10208,17280,10506],[23437,12500,15625,11735,19531,12187],[26012,14060,17576,13411,21970,14060],[28737,15746,19683,15244,24603,16140],[31610,17561,21952,17242,27440,18439],[34632,19511,24389,19411,30486,20974],[37800,21600,27000,21760,33750,23760],[41111,23832,29791,24294,37238,26811],[44564,26214,32768,27021,40960,30146],[48155,28749,35937,29949,44921,33780],[51881,31443,39304,33084,49130,37731],[55737,34300,42875,36435,53593,42017],[59719,37324,46656,40007,58320,46656],[63822,40522,50653,43808,63316,50653],[68041,43897,54872,47846,68590,55969],[72369,47455,59319,52127,74148,60505],[76800,51200,64000,56660,80000,66560],[81326,55136,68921,61450,86151,71677],[85942,59270,74088,66505,92610,78533],[90637,63605,79507,71833,99383,84277],[95406,68147,85184,77440,106480,91998],[100237,72900,91125,83335,113906,98415],[105122,77868,97336,89523,121670,107069],[110052,83058,103823,96012,129778,114205],[115015,88473,110592,102810,138240,123863],[120001,94119,117649,109923,147061,131766],[125000,100000,125000,117360,156250,142500],[131324,106120,132651,125126,165813,151222],[137795,112486,140608,133229,175760,163105],[144410,119101,148877,141677,186096,172697],[151165,125971,157464,150476,196830,185807],[158056,133100,166375,159635,207968,196322],[165079,140492,175616,169159,219520,210739],[172229,148154,185193,179056,231491,222231],[179503,156089,195112,189334,243890,238036],[186894,164303,205379,199999,256723,250562],[194400,172800,216000,211060,270000,267840],[202013,181584,226981,222522,283726,281456],[209728,190662,238328,234393,297910,300293],[217540,200037,250047,246681,312558,315059],[225443,209715,262144,259392,327680,335544],[233431,219700,274625,272535,343281,351520],[241496,229996,287496,286115,359370,373744],[249633,240610,300763,300140,375953,390991],[257834,251545,314432,314618,393040,415050],[267406,262807,328509,329555,410636,433631],[276458,274400,343000,344960,428750,459620],[286328,286328,357911,360838,447388,479600],[296358,298598,373248,377197,466560,507617],[305767,311213,389017,394045,486271,529063],[316074,324179,405224,411388,506530,559209],[326531,337500,421875,429235,527343,582187],[336255,351180,438976,447591,548720,614566],[346965,365226,456533,466464,570666,639146],[357812,379641,474552,485862,593190,673863],[367807,394431,493039,505791,616298,700115],[378880,409600,512000,526260,640000,737280],[390077,425152,531441,547274,664301,765275],[400293,441094,551368,568841,689210,804997],[411686,457429,571787,590969,714733,834809],[423190,474163,592704,613664,740880,877201],[433572,491300,614125,636935,767656,908905],[445239,508844,636056,660787,795070,954084],[457001,526802,658503,685228,823128,987754],[467489,545177,681472,710266,851840,1035837],[479378,563975,704969,735907,881211,1071552],[491346,583200,729000,762160,911250,1122660],[501878,602856,753571,789030,941963,1160499],[513934,622950,778688,816525,973360,1214753],[526049,643485,804357,844653,1005446,1254796],[536557,664467,830584,873420,1038230,1312322],[548720,685900,857375,902835,1071718,1354652],[560922,707788,884736,932903,1105920,1415577],[571333,730138,912673,963632,1140841,1460276],[583539,752953,941192,995030,1176490,1524731],[591882,776239,970299,1027103,1212873,1571884],[600000,800000,1000000,1059860,1250000,1640000]]
 const exp=(id,level)=>xpTable[level-1][Number(growth[D[id].base])]
 const vitamins=['HP Up','Protein','Iron','Calcium','Zinc','Carbos']
 const zeros=()=>Array(6).fill(0)
 function seed(m,entry=null){
  const first=entry?.level||1
  return {id:m.id,start:first,target:Math.max(m.level,first),from:entry?.evs.map(n=>n??0)||zeros(),to:[...m.ev],region:'',mult:1,size:5,seconds:45,xp:0,progress:0,drinks:zeros()}
 }
 const baseFor=id=>({id,level:50,ev:builds(D[id])[0]?.[4]||zeros()})
 function spots(stat,r){
  const spots=[]
  for(const p of P){
   const value=p.y[stat]
   if(!value||sum(p.y)!==value)continue
   for(const [area,name,method,,,freq] of p.l){
    if(r&&area!==r)continue
    if(/^(Safari Zone|Great Marsh)(?: *\(|$)/i.test(name))continue
    spots.push({area,name,method,freq,value,id:p.id,horde:freq==='Horde'})
   }
  }
  const frequency=['Very Common','Common','Uncommon','Rare','Very Rare','Lure','Special']
  return spots.sort((a,b)=>Number(b.horde)-Number(a.horde)||b.value-a.value||frequency.indexOf(a.freq)-frequency.indexOf(b.freq)||a.name.localeCompare(b.name))
 }
 function trainingMath(q){
  const steps=q.to.map((goal,i)=>{
   const change=goal-q.from[i],need=Math.max(0,change)
   const doses=Math.min(q.drinks[i],goal===252?Math.ceil(need/10):Math.floor(need/10))
   const left=Math.max(0,need-doses*10)
   const choices=spots(i,q.region)
   const pick=choices.find(s=>q.size>1?s.horde:!s.horde)||choices.find(s=>!s.horde)
   // A horde location may never offer this species as a single encounter.
   const single=pick?.horde?choices.find(s=>!s.horde&&s.value===pick.value):pick
   const gain=pick?pick.value*q.mult:0,group=pick?.horde?q.size:1
   const max=gain?Math.floor(left/gain):0
   const batches=Math.floor(max/group),singles=single?max%group:0,ko=batches*group+singles
   const remaining=left-gain*ko
   const finish=remaining?choices.find(s=>!s.horde&&s.value*q.mult<=remaining&&remaining%(s.value*q.mult)===0):null
   const finishCount=finish?remaining/(finish.value*q.mult):0
   const remainder=finish?0:remaining
   return {i,change,need,doses,left,pick,single,gain,group,ko,batches,singles,remainder,finish,finishCount}
  })
  const need=Math.max(0,exp(q.id,q.target)-exp(q.id,q.start)-q.progress)
  const xpRuns=q.xp?Math.ceil(need/q.xp):0
  const total=sum(steps.map(s=>s.batches+s.singles+s.finishCount))
  return {steps,need,xpRuns,total,minutes:Math.ceil(total*q.seconds/60)}
 }
 function spotLine(spot,count,size,value){
  return `<div class="wrap">${pic(D[spot.id],'vtMon')}<b>${esc(D[spot.id].n)}</b>${location(spot.area,spot.name,spot.id)}<small>${esc(spot.area+' · '+spot.method+' · '+spot.freq)}</small></div>
    <div>${value} EV / KO · ${count} × ${size} · ${count*size} KO · <b>+${count*size*value} EV</b></div>`
 }
 function training(){
  const team=Vault.current(),inventory=BoxLens.inventory()
  const q=data().training||seed(team[0]||baseFor(445))
  const {steps,need,xpRuns,total,minutes}=trainingMath(q)
  const p=D[q.id],adjust=steps.some(s=>s.change<0||s.remainder>0)
  return `<div class="lab stack" translate="no">
   ${titleFor('TrainingLens','chart','trainNote',btn('BoxLens','go:BoxLens','box','chip'))}
   <section class="card stack tight"><div class="row">${pic(p,'vtMon')}<h2>${esc(p.n)}</h2></div>
   <div class="wrap">${team.map(m=>btn(pic(D[m.id],'vtMon')+esc(D[m.id].n),'exp:target:'+m.id,'','chip'+(m.id===q.id?' on':''))).join('')}</div>
   <div class="labFields">${select('Species','tlSpecies',P.map(x=>[x.id,x.n]),q.id)}${button('Use default set','species','build')}
   ${inventory.length?select('BoxLens','tlEntry',inventory.map((r,i)=>[i,D[r.species].n+' · '+(r.name||r.box)+' #'+(i+1)]),0)+button('Use recorded EVs','entry','box'):''}</div>
   <small>${t('boxNote')}</small></section>
   <div class="card stack"><div class="labFields">${reg('tlRegion',q.region)}${select('EV multiplier','tlMult',[[1,'1×'],[2,'2×']],q.mult)}${select('Horde size','tlSize',[[1,'1'],[3,'3'],[5,'5']],q.size)}${num('Seconds per fight','tlSeconds',q.seconds,3600,1)}</div>
   <div class="labEV"><b>${t('Stat')}</b><b>${t('Current')}</b><b>${t('Target')}</b><b>${t('Vitamins')}</b>
   ${ST.map((s,i)=>`<b>${s}</b>${['from','to','drinks'].map(k=>`<input type="number" aria-label="${s} ${t(({from:'Current',to:'Target',drinks:'Vitamins'})[k])}" id="tl${k}${i}" min="0" max="${k==='drinks'?26:252}" step="1" value="${q[k][i]}" required>`).join('')}`).join('')}</div>
   <small>${t('vitNote')}</small>
   <div class="labFields">${num('Starting level','tlStart',q.start,100,1)}${num('Target level','tlTarget',q.target,100,1)}${num('XP into level','tlProgress',q.progress,9999999)}${num('XP per fight','tlXP',q.xp,9999999)}</div>
   <div class="between"><small>EV · ${sum(q.from)} → ${sum(q.to)} / 510</small>${button('Recalculate','calculate','calc',true)}</div></div>
   <section id="tlResult" class="stack"><h2>${t('Training route')} · ${esc(p.n)}</h2>
   ${stats([['Fights',total],['EV minutes',minutes],['XP needed',fmt(need)],['XP fights',q.xp?fmt(xpRuns):'—']])}
   <small>${t('xpNote')} ${['Erratic','Fast','Medium Fast','Medium Slow','Slow','Fluctuating'][growth[p.base]]} · ${exp(q.id,q.start).toLocaleString()} → ${exp(q.id,q.target).toLocaleString()} XP</small>
   ${adjust?`<div class="info">${t('adjustNote')}</div>`:''}
   ${steps.filter(s=>s.change).sort((a,b)=>a.change-b.change).map(s=>`<div class="card stack tight"><div class="between"><h2>${ST[s.i]} · ${q.from[s.i]} → ${q.to[s.i]}</h2><b>${s.change>0?'+':''}${s.change} EV</b></div>
   ${s.change<0?`<span class="warn">${t('Reduce first')} · ${Math.abs(s.change)} EV</span>`:`<small>${vitamins[s.i]} × ${s.doses} · ${s.left} EV ${t('remaining')}</small>`}
   ${s.batches?spotLine(s.pick,s.batches,s.group,s.gain):''}
   ${s.singles?spotLine(s.single,s.singles,1,s.gain):''}
   ${s.finishCount?spotLine(s.finish,s.finishCount,1,s.finish.value*q.mult):''}
   ${s.remainder?`<small class="warn">${s.pick?t('Finish separately'):t('No source')} · ${s.remainder} EV</small>`:''}</div>`).join('')||`<div class="card">${t('EV target met')}</div>`}</section>
   </div>`
 }
 function calculate(){
  const q=data().training||seed(Vault.current()[0]||baseFor(445))
  const next={...q,region:$('tlRegion').value,mult:readSelect('tlMult'),size:readSelect('tlSize'),seconds:read('tlSeconds'),start:read('tlStart'),target:read('tlTarget'),xp:read('tlXP'),progress:read('tlProgress')}
  for(const k of ['from','to','drinks'])next[k]=ST.map((_,i)=>read('tl'+k+i))
  if(next.start>next.target||next.progress>=(next.start===100?1:exp(q.id,next.start+1)-exp(q.id,next.start)))return toast(t('Check level and XP'))
  if(sum(next.from)>510||sum(next.to)>510)return toast(t('EV limit exceeded'))
  if(store(d=>d.training=next)){render();$('tlResult')?.scrollIntoView?.({block:'start'})}
 }
 const readSelect=id=>Number($(id).value)
 function action(value){
  const [op,arg]=value.split(':'),n=Number(arg),v=data()
  const pending=page==='RouteLens'&&op!=='budget'?['rlTime','rlEarn','rlCost','rlTravel','rlHide'].filter(k=>$(k)).map(k=>[k,k==='rlHide'?'checked':'value',k==='rlHide'?$(k).checked:$(k).value]):[]
  if(op==='filter'){scope=$('dlScope').value;region=$('dlRegion').value;query=$('dlQ').value.trim();offset=0}
  else if(op==='prev'||op==='next')offset+=op==='prev'?-36:36
  else if(op==='catch'&&D[n]){
   const id=D[n].base
   if(!markCaught([id],true))return
  }else if(op==='sync'){
   const ids=BoxLens.inventory().map(x=>D[x.species].base)
   if(!confirm(t('Add from BoxLens')+'?')||!markCaught(ids,false))return
  }else if(op==='budget'){
   try{const config=['rlTime','rlEarn','rlCost','rlTravel'].map(read)
    if(!store(d=>{d.config=config;d.hide=$('rlHide').checked}))return
   }catch{return toast(t('Check values'))}
  }else if(['up','down','region','skip','all','reset','win'].includes(op)){
   const {list}=routeInfo(v),s=list[n]
   if(op==='win'){
    if(!s||v.skip.includes(s.id)||s.blocked||!confirm(t('Log win')+' · '+s.gym+'?')||!MarketLens.recordStop(s.id))return
   }else if(!store(d=>{
    if(op==='all')d.skip=[]
    if(op==='reset')d.order=[]
    if(op==='region'){
     const ids=list.filter(r=>r.region===arg).map(r=>r.id)
     d.skip=ids.some(id=>!d.skip.includes(id))?uniq([...d.skip,...ids]):d.skip.filter(id=>!ids.includes(id))
    }
    if(op==='skip'&&s)d.skip=d.skip.includes(s.id)?d.skip.filter(id=>id!==s.id):[...d.skip,s.id]
    if((op==='up'||op==='down')&&s){
     const j=n+(op==='up'?-1:1)
     if(list[j]){d.order=list.map(r=>r.id);[d.order[n],d.order[j]]=[d.order[j],d.order[n]]}
    }
   }))return
  }else if(op==='calculate'){
   try{return calculate()}catch{return toast(t('Check values'))}
  }else if(['target','entry','species'].includes(op)){
   const team=Vault.current(),entry=op==='entry'?BoxLens.inventory()[readSelect('tlEntry')]:null
   const id=op==='target'?n:entry?.species||readSelect('tlSpecies')
   const m=op==='species'?baseFor(id):team.find(m=>m.id===id)||baseFor(id)
   const plan=seed(m,entry)
   if(entry&&v.training?.id===id){plan.to=v.training.to;plan.target=Math.max(plan.start,v.training.target)}
   if(!store(d=>d.training=plan))return
  }else return
  render()
  for(const [id,prop,x] of pending)if($(id))$(id)[prop]=x
 }
 return {dex,route,training,action,tick,clean,defaults,hunt,routeInfo,trainingMath,seed,exp}
})()
