
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[<>&"']/g,t=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[t])), norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),key=s=>norm(s).replaceAll(' ',''),uniq=a=>[...new Set(a)],sum=a=>a.reduce((s,x)=>s+x,0),fmt=x=>Number(x).toLocaleString('en-US',{maximumFractionDigits:2}),num=id=>Math.max(0,Number($(id)?.value)||0),pad=n=>String(n).padStart(3,'0')
// Keep protocol keys stable. Searchable display names can use any writing system.
const searchFold=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const displayNorm=value=>String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
const distinctHidden=p=>p?.a?.[2]&&p.a[2]!=='--'&&!p.a.slice(0,2).includes(p.a[2])?p.a[2]:''
const icons={
dex:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
build:'M4 3l4 1 12 12-4 4L4 8zM14 20l6-6M18 18l3 3M14 8l4-4 3-1-1 4-4 4M4 14l6 6M6 18l-3 3M8 16l3-3',
find:'M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M15 15l6 6',
scope:'M12 2v5m0 10v5M2 12h5m10 0h5M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 11a1 1 0 1 0 .01 0',
team:'M9 4a4 4 0 1 0 .01 0M2 21v-2q0-5 7-5t7 5v2M16 4a4 4 0 0 1 0 8m2 3q4 0 4 5',
book:'M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
bag:'M4 8h16l1 13H3zM8 10V6q0-4 4-4t4 4v4M9 14h6',
chart:'M3 21V4M3 21h18M8 17v-6m5 6V5m5 12V8',
calc:'M4 2h16v20H4zM8 6h8v3H8zM8 13h.1M12 13h.1M16 13h.1M8 17h.1M12 17h.1M16 17h.1',
clock:'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
mod:'M3 7l9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5',
settings:'M3 6h8m4 0h6M3 12h3m4 0h11M3 18h11m4 0h3M11 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z',
star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',plus:'M12 5v14M5 12h14',x:'M6 6l12 12M6 18L18 6',left:'M14 6l-6 6 6 6',right:'M10 6l6 6-6 6',menu:'M3 6h18M3 12h18M3 18h18',up:'M6 18L18 6M7 6h11v11',down:'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4',check:'M4 12l5 5L20 6',pin:'M5 3h14v18l-7-5-7 5z',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',zap:'M14 2L4 14h7l-1 8 10-13h-7z',shield:'M12 2L3 6v5q1 7 9 11 8-4 9-11V6z',copy:'M9 9h12v12H9zM5 15H3V3h12v2',spark:'M10 4Q9 12 2 13q7 1 8 9 2-8 9-9-7-2-9-9M18 2v6m-3-3h6'}
function ic(k,z=18){return k?`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]||icons.spark}"/></svg>`:''}
const btn=(label,action,icon='',cls='btn',title='')=>`<button class="${cls}" data-act="${esc(action)}" ${action==='go:'+page&&cls==='nav active'?'aria-current="page" ':''}${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${ic(icon)}${label}</button>`, sq=(k,a,t,on=false)=>btn('',a,k,'square'+(on?' on':''),t),chip=(n,a,on=false)=>btn(esc(n),a,'','chip'+(on?' on':'')),ext=(url,n)=>`<a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(n)} ${ic('up',14)}</a>`,card=(s,c='')=>`<section class="card ${c}">${s}</section>`,heading=(k,n)=>`<h2 class="accentTitle">${ic(k,20)}${n}</h2>`,title=(n,d='')=>`<div class="stack tight"><h1>${n}</h1>${d?'<p'+(['Team planner','Pokémon finder','Type chart','Quick lookup','Calculators'].includes(n)?' data-help':'')+'>'+d+'</p>':''}</div>`,opts=(l,a)=>l.map(v=>`<option value="${esc(v)}" ${String(v)==String(a)?'selected':''}>${esc(v)}</option>`).join(''),field=(n,id,v=0,t='number',extra='')=>`<label class="field">${n}<input type="${t}" id="${id}" value="${esc(v)}" ${t=='number'?'min="0" step="any"':''} ${extra}></label>`,select=(n,id,a,v)=>`<label class="field">${n}<select id="${id}">${opts(a,v)}</select></label>`,tabs=(list,prefix,val)=>`<div class="tabs">${list.map(n=>btn(n,prefix+':'+n,'',n===val?'sel':'')).join('')}</div>`
const ST=['HP','Atk','Def','Sp. Atk','Sp. Def','Speed'],SC=['#ff727f','#ffa465','#f1ce60','#65adff','#5bdaa0','#d28cff'],regions=['Kanto','Johto','Hoenn','Sinnoh','Unova']
const tc={Normal:'#c2c1bd',Fire:'#ff9061',Water:'#63b1ff',Electric:'#ffda54',Grass:'#7eda88',Ice:'#69e1ec',Fighting:'#f57d91',Poison:'#ce88ef',Ground:'#efa86e',Flying:'#a3b8ff',Psychic:'#ff83ac',Bug:'#afd560',Rock:'#dcc78d',Ghost:'#a28eee',Dragon:'#9b94ff',Dark:'#bda5a1',Steel:'#99bfd4'},types=Object.keys(tc)
const symbols=['M12 4a8 8 0 1 0 .01 0M12 9a3 3 0 1 1-.01 0','M13 2q1 6-4 9l-1-4q-10 14 4 15 15-2 1-20','M12 2Q-4 21 12 22 28 21 12 2',icons.zap,'M20 3Q-2 4 6 18 22 24 20 3M3 22l12-13','M12 2v20M3 7l18 10M3 17L21 7M8 5l4 3 4-3M8 19l4-3 4 3','M4 12V7h4v5-8h4v8-9h4v9-6h4v10l-5 5H8l-4-5z','M5 18Q-2 4 12 4t7 14H5zM9 10h.1M15 10h.1','M2 19L10 5h4l-8 14zM10 19l6-10 6 10z','M3 18Q4 4 22 5L16 10H9m9 0-4 5H7m7 0-4 4H3','M12 14a3 3 0 1 1 3-3 6 6 0 1 1-6-6 9 9 0 1 1-5 12','M7 7l-2-4m12 4 2-4M5 9q7-8 14 0v6q-7 13-14 0zM12 11v9','M2 17l4-10 11-3 5 12-9 4zM8 18l3-9 6-5','M4 20V10a8 8 0 1 1 16 0v10l-4-2-4 2-4-2zM9 11h.1m6 0h.1','M3 20Q0 9 14 6l5-4-1 5 4 7-6-2-5 3 6 2-7 4 1-5-4 4z','M8 3q12 9 0 18a10 10 0 1 0 0-18','M2 12l5-8h10l5 8-5 8H7zM12 9a3 3 0 1 0 .01 0']
function type(t,only=false){return `<span class="${only?'symbol':'type'}" style="--t:${tc[t]}"><svg viewBox="0 0 24 24" width="${only?21:14}" height="${only?21:14}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[types.indexOf(t)]}"/></svg>${only?'':t}</span>`}
const typesOf=p=>p.t.map(t=>type(t)).join('')
const chart=['|12 16|13','4 5 11 16|1 2 12 14','1 8 12|2 4 14','2 9|3 4 14|8','2 8 12|1 4 7 9 11 14 16','4 8 9 14|1 2 5 16','0 5 12 15 16|7 9 10 11|13','4|7 8 12 13|16','1 3 7 12 16|4 11|9','4 6 11|3 12 16','6 7|10 16|15','4 10 15|1 6 7 9 13 16','1 5 9 11|6 8 16','10 13|15 16|0','14|16','10 13|6 15 16','5 12|1 2 3 16'].map(s=>s.split('|').map(w=>w?w.split(' ').map(Number):[]))
const eff=(t,ds)=>ds.reduce((x,d)=>{let i=chart[types.indexOf(t)].findIndex(a=>a.includes(types.indexOf(d)));return x*([2,.5,0][i]??1)},1)
let D,V,I,pics,P,M,byMove,byItem,page='Dashboard',id=445,tab='Builds',role=0,query='',zone='All regions',kind='Any type',ability='Any ability',stat='Any stat',minimum=0,mode='All routes',dexQ='',dexT='All types',dexF=false,toolsTab='Shiny odds',guide='Items',wikiIdx=-1,toastT,searchIdx=-1,mFilter='',itemQ='',itemCat='All items',pickWiki='',cursor=0
const state={team:[],stars:[],pins:[],history:[],timers:[],language:'en',updateAlerts:true,autoInstall:true,desktopAlerts:false,theme:'Midnight',notes:{},compact:false,accent:'#ac95ff',ev:[0,0,0,0,0,0],config:{},marked:[],builds:{},ivs:{},ivGoals:{},name:'Trainer',tutorialSeen:false,ignoreHelp:false,hotkey:'/',guidePin:false}
const oldKey=String.fromCharCode(118,101,115,112,101,114) // 0.1 and 0.2 storage and backup schema
let canSave=true,returningTrainer=false
const newCharacterDefaults=JSON.stringify(state)
const profileIndex='pokepulse-characters-v2'
function readCharacters(){
 try{
  const raw=JSON.parse(localStorage.getItem(profileIndex)||'null')
  if(raw&&Array.isArray(raw.ids)&&raw.ids[0]===''&&raw.ids.every(x=>typeof x==='string'&&(!x||/^[a-f0-9]{16}$/.test(x)))&&raw.ids.includes(raw.active))return raw
 }catch{}
 return {ids:[''],active:''}
}
const characters=readCharacters(),profileId=characters.active,profileSuffix=profileId?'-'+profileId:'',profileKey='project065-v1'+profileSuffix
try{
 const stored=localStorage.getItem(profileKey)||(!profileId&&localStorage.getItem(oldKey+'-v1'))
 if(stored){
  const saved=JSON.parse(stored)
  returningTrainer=!!saved&&typeof saved==='object'&&typeof saved.name==='string'
  if(returningTrainer)Object.assign(state,saved,{tutorialSeen:true,ignoreHelp:saved.ignoreHelp===true})
 }
}catch{canSave=false}
// Only write fields this window has changed since its last successful save.
// A team, ordered list or other array is a single edit. Keep other windows' edits.
let lastLocalState=JSON.stringify(state)
// Array edits from another window are retained for named teams and the quote log.
// Two different edits to the same team must be resolved by reopening, never silently overwritten.
function mergeSavedTeams(before,local,remote){
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const identity=(a,b)=>a.code===b.code||a.name.toLowerCase()===b.name.toLowerCase()
 const conflict=()=>{throw new Error('vaultConflict')}
 const keep=remote.slice()
 for(const old of before){
  const now=local.find(x=>identity(x,old))
  if(same(now,old))continue
  const i=keep.findIndex(x=>identity(x,old))
  if(i<0){if(now)conflict();continue}
  if(!same(keep[i],old)&&!same(keep[i],now))conflict()
  keep.splice(i,1)
 }
 const edits=local.filter(x=>!before.some(prior=>same(prior,x)))
 for(const row of edits)if(keep.some(x=>identity(x,row)&&!same(x,row)))conflict()
 const result=[...edits,...keep.filter(x=>!edits.some(y=>same(x,y)))]
 if(result.length>60)conflict()
 return result
}
function mergeObservations(before,local,remote,limit=1000){
 const counts=new Map()
 for(const row of before){
  const id=JSON.stringify(row)
  counts.set(id,(counts.get(id)||0)+1)
 }
 const added=local.filter(row=>{
  const id=JSON.stringify(row),number=counts.get(id)||0
  if(number)counts.set(id,number-1)
  return !number
 })
 return [...remote,...added].slice(-limit)
}
function mergeTrades(before,local,remote){
 // Undo removes the last transaction shown in the local window. A newer
 // transaction in a second window must not become the target of that undo.
 if(local.length>=before.length)return mergeObservations(before,local,remote,Number.MAX_SAFE_INTEGER)
 const combined=remote.slice()
 const fields=['name','quantity','price','fee','side','at']
 for(const old of before.slice(local.length)){
  const i=combined.findLastIndex(r=>fields.every(k=>r[k]===old[k]))
  if(i>=0)combined.splice(i,1)
 }
 return combined
}
function mergeTimers(before,local,remote){
 const id=t=>JSON.stringify([t.name,t.until])
 const rows=remote.slice(),pending=local.slice()
 for(const prior of before){
  const k=pending.findIndex(t=>id(t)===id(prior)),i=rows.findIndex(t=>id(t)===id(prior))
  if(k<0){if(i>=0)rows.splice(i,1);continue}
  const [changed]=pending.splice(k,1)
  if(i>=0&&changed.seen&&!prior.seen)rows[i]={...rows[i],seen:true}
 }
 return [...rows,...pending]
}
function mergeProfile(before,local,remote,path=''){
 if(before===undefined&&path==='v2.vault'&&remote)before={teams:[],active:''}
 if(path.startsWith('v2.journey.dex.')&&remote==='ot'&&local==='caught'&&before!=='ot')return remote
 if(before===undefined&&path==='v2.expedition'&&remote&&typeof Expedition!=='undefined')before=Expedition.defaults()
 if(JSON.stringify(before)===JSON.stringify(local))return remote
 if(Array.isArray(local)&&Array.isArray(remote)&&JSON.stringify(remote)!==JSON.stringify(before)){
  if(path==='v2.vault.teams')return mergeSavedTeams(before||[],local,remote)
  if(path==='v2.market.prices')return mergeObservations(before||[],local,remote)
  if(path==='timers')return mergeTimers(before||[],local,remote)
  if(path==='v2.market.trades'){
   const trades=mergeTrades(before||[],local,remote)
   const balances=new Map()
   for(const row of trades){
    const id=displayNorm(row.name),n=(balances.get(id)||0)+(row.side==='buy'?row.quantity:-row.quantity)
    if(n<0)throw new Error('tradeConflict')
    balances.set(id,n)
   }
   return trades
  }
 }
 // A hunt's counts, odds, PP and undo entries form one record. Combining
 // fields from two windows can produce a backup that cannot be restored.
 if(path==='v2.shiny'||path==='v2.expedition.training')return local
 const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
 if(!record(local)||!record(remote)||before!==undefined&&!record(before))return local
 const merged={...remote}
 for(const key of new Set([...Object.keys(before||{}),...Object.keys(local)])){
  if(key==='__proto__'||key==='constructor'||key==='prototype')continue
  if(!Object.hasOwn(local,key)){
   if(path==='v2.journey.dex'&&remote[key]==='ot'&&before?.[key]!=='ot')continue
   delete merged[key]
  }
  else merged[key]=mergeProfile(before?.[key],local[key],remote[key],path?path+'.'+key:key)
 }
 return merged
}
// Assign local gym wins the next sequence numbers after other windows' wins.
// An unchanged timestamp is not another battle, even if its saved number moved.
function mergeGymProgress(previous,current,other,combined){
 const base=previous?.battles??0
 if(!current||!other||!combined||!Number.isSafeInteger(other.battles)||!Number.isSafeInteger(current.battles)||other.battles<=base)return
 const increments=Math.max(0,current.battles-base)
 combined.battles=other.battles+increments
 if(!increments)return
 for(const [id,win] of Object.entries(current.wins||{})){
  if(win.battle<=base||win.at===previous?.wins?.[id]?.at)continue
  combined.wins[id]={...win,battle:other.battles+win.battle-base}
 }
 if(combined.run&&current.run&&other.run&&other.run.start===current.run.start&&current.run.route===other.run.route){
  combined.run.wins=uniq([...(other.run.wins||[]),...(current.run.wins||[])])
 }
}
function profileForSave(raw=JSON.stringify(state),intent=''){
 const stored=localStorage.getItem(profileKey)
 if(!stored||stored===lastLocalState)return raw
 const other=JSON.parse(stored)
 if(!other||Array.isArray(other)||typeof other.name!=='string')return raw
 const current=JSON.parse(raw),previous=JSON.parse(lastLocalState)
 // An unconfirmed duplicate must not advance the shared gym cooldown counter.
 if(intent?.gym&&other.v2?.market?.wins?.[intent.gym]?.at!=null&&other.v2.market.wins[intent.gym].at!==previous.v2?.market?.wins?.[intent.gym]?.at)return null
 const combined=mergeProfile(previous,current,{...JSON.parse(newCharacterDefaults),...other})
 mergeGymProgress(previous.v2?.market,current.v2?.market,other.v2?.market,combined.v2?.market)
 // Explicit loads can reapply a lineup identical to this window's last save.
 // Its ID order and its sets must still win together over a stale copy.
 if(intent==='lineup'||JSON.stringify(previous.team)!==JSON.stringify(current.team)){
  combined.team=current.team
  if(combined.v2?.vault)combined.v2.vault.active=current.v2?.vault?.active||''
 }
 return JSON.stringify(combined)
}
function save(replace=false,intent=''){
 try{
  const raw=JSON.stringify(state)
  const outgoing=replace===true?raw:profileForSave(raw,intent)
  if(outgoing===null){toast(ppLabel('Already logged'));return false}
  localStorage.setItem(profileKey,outgoing)
  lastLocalState=raw;canSave=true
 }catch(err){
  if(err.message==='tradeConflict'){toast(ppLabel('tradeConflict'));return false}
  if(err.message==='vaultConflict'){toast(ppLabel('vaultConflict'));return false}
  canSave=false;toast('Local saving unavailable. Export your progress before closing.');return false}
 Pulse.scheduleBackup()
 return true
}
function toast(s){
 if(typeof SoundDesk!=='undefined'&&/^(?:invalid|error|unable|cannot|could not|failed|team full|select a valid|local saving unavailable)/i.test(s))SoundDesk.play('warning')
 clearTimeout(toastT);$('toast').textContent=translate(s);toastT=setTimeout(()=>$('toast').textContent='',3400)}
function dialog(n,s){$('modal').innerHTML=`<div class="between"><h2 class="clip">${esc(n)}</h2>${sq('x','close','Close')}</div><hr><div class="stack">${s}</div>`;$('modal').showModal();$('modal').scrollTop=0}
const imageURLs=new Map()
function assetURL(data){
 if(!imageURLs.has(data)){
  if(typeof window.URL?.createObjectURL!=='function')return 'data:image/png;base64,'+data
  let b=atob(data),bytes=Uint8Array.from(b,ch=>ch.charCodeAt(0))
  imageURLs.set(data,window.URL.createObjectURL(new Blob([bytes],{type:'image/png'})))
 }
 return imageURLs.get(data)
}
const pic=(p,c='pic')=>`<img class="${c}" alt="" loading="lazy" decoding="async" src="${assetURL(pics[p.base])}">`,itemPic=x=>x?.img?`<img alt="" class="itm" loading="lazy" decoding="async" src="${assetURL(x.img)}">`:ic('bag'),wikiUrl=n=>'https://pokemmo.shoutwiki.com/wiki/Special:Search?search='+encodeURIComponent(n),wikiBtn=n=>btn('Wiki','wiki:'+n,'book','chip'),pLink=p=>btn(pic(p)+'<b>'+esc(p.n)+'</b>','pk:'+p.id,'','row')
const navs={'Trainer':{Dashboard:'home',Journey:'route',PulseVision:'vision'},'Explore':{'Pokémon builds':'build','Pokédex':'dex','Pokémon finder':'scope','Team planner':'team'},'Lens Gallery':{BattleLens:'battle',ShinyLens:'spark',BoxLens:'box',BreedingLens:'egg',MarketLens:'market',DexLens:'dex',RouteLens:'route',TrainingLens:'chart'},'Resources':{'Field guide':'book','Type chart':'chart','Wiki':'book','Locations':'map'},'Toolkit':{'Calculators':'calc','Timers':'clock','Mod studio':'mod'}}
const navGroupId=group=>group.replaceAll(' ','')
function navClosed(value){
 if(!Array.isArray(value))return []
 return Object.keys(navs).filter(group=>value.includes(group)||(group==='Lens Gallery'&&value.includes('Workshops')))
}
function toggleNavGroup(group){
 if(!Object.hasOwn(navs,group))return
 const button=$('navToggle-'+navGroupId(group)),panel=$('navPanel-'+navGroupId(group))
 if(!button||!panel)return
 const closed=navClosed(state.v2.collapsedNav)
 const folding=!panel.hidden
 state.v2.collapsedNav=folding?uniq([...closed,group]):closed.filter(g=>g!==group)
 panel.hidden=folding
 button.setAttribute('aria-expanded',String(!folding))
 save()
}
function navGroup(group,links){
 const open=!navClosed(state.v2?.collapsedNav).includes(group)
 const current=Object.hasOwn(links,page)
 const rows=Object.entries(links).map(([n,i])=>btn(n+(i=='team'?' <small>'+state.team.length+'/6</small>':i=='battle'?BL.indicator():''),'go:'+n,i,'nav '+(page==n?'active':''))).join('')
 return `<button class="navtitle${current?' currentGroup':''}" type="button" id="navToggle-${navGroupId(group)}" data-act="navGroup:${group}" aria-expanded="${open}" aria-controls="navPanel-${navGroupId(group)}"><span>${group}</span>${ic('right',15)}</button>
 <div class="navPanel" id="navPanel-${navGroupId(group)}"${open?'':' hidden'}>${rows}</div>`
}
function nav(){return `<div class="logo"><img width="39" height="39" src="data:image/png;base64,@@PROGRAM_ICON@@" alt="" aria-hidden="true"><div>PokePulse<small>PokeMMO</small></div></div>`+Object.entries(navs).map(([group,links])=>navGroup(group,links)).join('')+`<div class="foot">${BL.mini()}${updatePrompt('sidebarUpdate')}${btn(helpText('Check for updates','Buscar actualizaciones'),'checkUpdates','update','nav updateControl')}${btn('Settings','go:Settings','settings','nav '+(page=='Settings'?'active':''))}${Support.sidebar()}<button class="freeLink" data-act="disclosure">${esc(translate('Legal & FAQ'))}</button><div class="local"><i class="dot"></i>${canSave?'Saved locally':'Session only'} <small style="margin-left:auto">V2.4</small></div></div>`}

function bar(){return `<div class="mobile"><button id="sidebarToggle" class="square" data-act="menu" aria-controls="side" aria-expanded="false" aria-label="Navigation">${ic('menu')}</button></div>${backControl()}<div class="find">${ic('find')}<input id="search" autocomplete="off" aria-label="Global search" placeholder="Search everything…"><kbd data-help>${esc(state.hotkey)}</kbd><div id="suggest"></div></div><div class="grow wide"></div><button hidden type="button" id="gpQuickStop" class="chip" translate="no"></button><button hidden id="ppVisionLight" class="chip" data-act="go:PulseVision" title="PulseVision">${ic('vision',16)} ON</button><button class="langSwitch chip" data-act="switchLanguage" aria-label="${translate('Switch language')}" title="${translate('Switch language')}" translate="no">${state.language==='zh-CN'?'中文':state.language.slice(0,2).toUpperCase()}</button>${replayButton()}${btn('Saved','saved','pin','wide muted')}${btn('','pulse:overlay','window','square',helpText('Compact overlay','Ventana flotante'))}${sq('palette','palette','Color themes')}${sq('clock','go:Timers','Timers',state.timers.some(t=>t.until>Date.now()))}${Support.avatar()}`}
function render(reset=false){document.documentElement.lang=state.language;theme();$('side').className='';$('side').innerHTML=nav();$('bar').innerHTML=bar();$('view').innerHTML=wikiPin()+tourToolbar()+({Dashboard:Pulse.view,Journey:Journey.view,PulseVision:PulseVision.view,BoxLens:BoxLens.view,ShinyLens:ShinyLens.view,BreedingLens:BreedingLens.view,MarketLens:MarketLens.view,DexLens:Expedition.dex,RouteLens:Expedition.route,TrainingLens:Expedition.training,'Pokémon builds':profile,'Pokédex':dex,'Pokémon finder':finder,'Team planner':team,BattleLens:BL.view,'Type chart':typeChart,'Field guide':fieldGuide,'Calculators':calc,'Timers':timers,'Wiki':wiki,'Locations':Places.view,'Mod studio':studio,'Settings':settings}[page])()+`<div class="subtle"><b>PokePulse V2.4</b> · Free, independent PokeMMO companion · ${btn(esc(translate('Legal & FAQ')),'disclosure','','small accent')} ·  ${btn('Sources & limits','sources','','small')}</div>`;rememberPage();if(page==='Locations')Places.reveal();BL.mounted();PulseVision.mounted();Pulse.mounted();if(typeof PlayGame!=='undefined')PlayGame.mounted();if(typeof GamePresence!=='undefined')GamePresence.reconcile();syncDiscord();refreshUpdates();if(reset)window.scrollTo(0,0);if(page==="Team planner"&&$("rail"))$("rail").scrollLeft=railLeft;if(page=='Calculators')compute();tick()}
function go(n){page=n;render(true)}
function openP(n,t='Builds'){if(!D[n])return;id=+n;tab=t;role=0;mFilter='';go('Pokémon builds')}
function toggle(a,x){if(a.includes(x))a.splice(a.indexOf(x),1);else a.unshift(x);if(a===state.team&&typeof Vault!=='undefined')Vault.syncLineup();return save()}
function byName(q){return P.find(p=>p.n.toLowerCase()==q.toLowerCase()||p.id===+q)||P.find(p=>key(p.n)==key(q)&&key(q))}
function suggest(q){searchIdx=-1;let k=searchFold(q);if(!k){$('suggest').innerHTML='';return}
let a=[...P.map(p=>[p.n,'pk:'+p.id,'Pokémon',p]),...M.map(x=>[x.n,'move:'+x.id,'Move']),...I.map(x=>[x.n,'item:'+x.n,'Item']),...abilities.map(x=>[x,'find:'+x,'Ability'])].filter(([n,act,_t,p])=>searchFold(n).includes(k)||p?.id===+q).sort((a,b)=>score(b)-score(a)).slice(0,8)
const places=key(q)?Places.suggestions(q):[]
if(places.length){
 const direct=key(places[0][0])===k||/^(?:route|ruta|rt|r)\d/.test(k)||regions.some(r=>norm(q).split(' ').includes(r.toLowerCase()))
 const first=a[0]&&score(a[0])===2?1:direct?0:Math.min(3,a.filter(row=>score(row)>0).length)
 a.splice(first,0,...places);a.length=Math.min(9,a.length)
}
const more=Pulse.search(q)
if(more.length){
 const offset=a[0]&&(score(a[0])===2||a[0][1].startsWith('place:'))?Math.min(3,a.length):more[0][3]===true?0:Math.min(4,a.length)
 a.splice(offset,0,...more.slice(0,4).map(x=>x.slice(0,3)));a.length=Math.min(11,a.length)
}
function score([n,act,_t,p]){return p?.id===+q||searchFold(n)==k?2:searchFold(n).startsWith(k)?1:0}
$('suggest').innerHTML=a.map(([n,act,t,p])=>btn((p?pic(p,'itm'):ic(act.startsWith('place:')?'map':t=='Move'?'zap':'bag'))+'<span class="grow" translate="no">'+esc(n)+'</span><small>'+t+'</small>',act,'','suggest')).join('')+btn('Find by purpose or move combination','find:'+q,'scope','suggest')}
let abilities
async function start(){
let base=$('payload').textContent.trim(),bytes=Uint8Array.from(atob(base),x=>x.charCodeAt(0));$('payload').remove()
;[D,V,I,pics]=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
P=Object.values(D);M=Object.entries(V).map(([n,x])=>Object.assign(x,{id:+n}));byMove=Object.fromEntries(M.map(x=>[key(x.n),x]));byItem=Object.fromEntries(I.map(x=>[key(x.n),x]));abilities=uniq(P.flatMap(p=>p.a)).filter(n=>n&&n!='--').sort()
$('species').innerHTML=P.map(p=>'<option>'+esc(p.n)+'</option>').join('');$('moves').innerHTML=M.map(x=>'<option>'+esc(x.n)+'</option>').join('')
Places.init();initCatalog();moreBuilds();initTranslations();
if(viaLauncher){
 // This heartbeat only keeps the local launcher alive.
 setInterval(()=>fetch('./keep',{credentials:'omit',cache:'no-store',redirect:'error'}).catch(()=>{}),60000)
}
wikiIdx=state.history.length-1;Pulse.init();restorePage();startDiscord();render();lastLocalState=JSON.stringify(state);setInterval(tick,1000)
}
