const freshBounds=()=>({low:ST.map(()=>''),high:ST.map(()=>'')})
let secondType='Any type',availability='Obtainable',bounds=freshBounds(),wantedMoves=[],orderBy='rank',direction=1,utilityOpen=false,chosenJob='',hintIndex=-1
const statNames=['HP','Attack','Defense','Sp. Atk','Sp. Def','Speed']
const findLabels=[...ST,'BST']
function clearFinder(){
 secondType='Any type';availability='Obtainable';bounds=freshBounds();wantedMoves=[];orderBy='rank';direction=1;utilityOpen=false;chosenJob=''
}
function useJob(v){
 if(!v&&utilityOpen){utilityOpen=false;chosenJob='';wantedMoves=[];query='';return render()}
 utilityOpen=true;chosenJob=v||'Catcher';query=chosenJob==='Catcher'?'':chosenJob
 wantedMoves=chosenJob==='Catcher'?[206,147]:[]
 orderBy='rank';direction=1;render()
}
function addMoveFilter(n){
 if(!V[n])return
 if(!wantedMoves.includes(n))wantedMoves.push(n)
}
function chooseMove(v){
 let m=byMove[key(v)]
 if(m){addMoveFilter(m.id);render()}
 else if(v)toast('Choose a move from the list.')
}
function dropFilter(v){
 wantedMoves=wantedMoves.filter(n=>n!==+v);chosenJob='';render()
}
function sortFinder(v){
 direction=orderBy===v?-direction:v==='name'?1:-1
 orderBy=v;updateList()
}
function applyStat(text,b){
 let aliases=[['hp','ps','health'],['atk','attack','ataque'],['def','defense','defensa'],['spa','spatk','specialattack','ataqueespecial','atesp'],['spd','spdef','specialdefense','defensaespecial','defesp'],['spe','speed','velocidad','vel']]
 return text.replace(/\b(hp|ps|health|atk|attack|def|defense|spa|sp[.\s]*atk|special\s*attack|spd|sp[.\s]*def|special\s*defense|speed|spe|ataque(?:\s+especial)?|defensa(?:\s+especial)?|velocidad|vel|at[. ]*esp|def[. ]*esp)\s*(>=|<=|=|>|<|≥|≤|:)\s*(\d{1,4})\b/gi,(whole,name,op,n)=>{
  const i=aliases.findIndex(a=>a.includes(key(name)))
  if(i<0)return whole
  if(!['<','<=','≤'].includes(op))b.low[i]=Math.max(+b.low[i],+n+(op==='>'))
  if(!['>','>=','≥'].includes(op))b.high[i]=Math.min(b.high[i]===''?Infinity:+b.high[i],+n-(op==='<'))
  return ' '
 })
}
function findRequest(){
 const b={low:bounds.low.slice(),high:bounds.high.slice()}
 let s=applyStat(query,b).trim().replace(/^[,+ ]+|[,+ ]+$/g,'')
 let explicitTypes=[],explicitMoves=[],explicitAb=[],unparsed=[]
 for(let piece of s.split(/[,;+&]/).map(a=>a.trim()).filter(Boolean)){
  const label=/^(type|move|ability|tipo|movimiento|habilidad)\s*:\s*/i.exec(piece)
  const tag=label?.[1].toLowerCase()
  if(label)piece=piece.slice(label[0].length)
  let k=key(piece),t=types.find(x=>key(x)===k||key(es[x])===k),m=byMove[k],a=abilities.find(x=>key(x)===k)
  if((tag==='move'||tag==='movimiento')&&m)explicitMoves.push(m)
  else if((tag==='ability'||tag==='habilidad')&&a)explicitAb.push(a)
  else if(t)explicitTypes.push(t)
  else if(m)explicitMoves.push(m)
  else if(a)explicitAb.push(a)
  else unparsed.push(piece)
 }
 let parsed=parseQ(unparsed.join(', ')),{j,move,ab,t,r,found,fuzzy}=parsed
 const allT=uniq([kind,secondType,t,...explicitTypes].filter(x=>x!=='Any type'))
 const allA=uniq([ability,ab,...explicitAb].filter(x=>x!=='Any ability'))
 const allM=uniq([...wantedMoves,...explicitMoves.map(x=>x.id),...move.map(x=>x.id)]).map(k=>V[k])
 if((explicitMoves.length||explicitTypes.length||explicitAb.length)&&!unparsed.length)fuzzy=''
 return {...parsed,j,move:allM,allT,allA,r,found,fuzzy,b}
}
function filterHints(){
 let q=key(query.split(/[,;+&]/).at(-1)),root=$('filterHints')
 if(!root)return
 hintIndex=-1
 let entries=!q||/[<>=≤≥]/.test(query.split(/[,;+&]/).at(-1))?[]:[
 ...types.map(x=>[x,'Type','type:'+x]),...abilities.map(x=>[x,'Ability','ability:'+x]),...M.map(x=>[x.n,'Move','move:'+x.id]),...P.map(p=>[p.n,'Pokémon','species:'+p.id])]
 .filter(([x,label])=>key(x).includes(q)||(label==='Type'&&key(es[x]).includes(q)))
 .sort((a,b)=>{let rank=x=>key(x)===q?0:key(x).startsWith(q)?1:2;return rank(a[0])-rank(b[0])}).slice(0,7)
 root.innerHTML=entries.map(([n,k,v])=>btn(`<strong>${esc(n)}</strong><small>${k}</small>`,'chooseFilter:'+v,'','suggest between')).join('')
}
function chooseFilter(v){
 let [k,value]=v.split(':'),parts=query.split(/[,;+&]/);parts.pop();query=parts.join(', ').trim()
 if(k==='move')addMoveFilter(+value)
 if(k==='type'){if(kind==='Any type'||kind===value)kind=value;else secondType=value}
 if(k==='ability')ability=value
 if(k==='species')query=[query,D[value].n].filter(Boolean).join(', ')
 render();$('fq')?.focus()
}
function handleFinderKey(e){
 if(e.target.id==='moveFilter'&&e.key==='Enter'){chooseMove(e.target.value);return true}
 if(e.target.id!=='fq'||!$('filterHints'))return false
 const options=[...$('filterHints').children]
 if(e.key==='Escape'){$('filterHints').innerHTML='';return true}
 if(!options.length)return false
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();hintIndex=(hintIndex+(e.key==='ArrowDown'?1:-1)+options.length)%options.length
  options.forEach((el,i)=>el.classList.toggle('marked',i===hintIndex));return true
 }
 if(e.key==='Enter'){e.preventDefault();if(hintIndex>=0||key(options[0].querySelector('strong').textContent)===key(query.split(/[,;+&]/).at(-1)))options[Math.max(0,hintIndex)].click();else $('filterHints').innerHTML='';return true}
 return false
}
document.addEventListener('pointerdown',e=>{if($('filterHints')&&!e.target.closest('.filterQuery'))$('filterHints').innerHTML=''})
function refreshFinder(){filterHints();updateList()}
function finder(){
 const showBounds=Object.values(bounds).some(x=>x.some(v=>v!==''))
 return `<div class="stack finder">${title('Pokémon finder','Search by name or stack filters to build a shortlist.')}
 ${card(`<div class="filterQuery"><div class="row">${ic('find',20)}<input id="fq" autocomplete="off" aria-label="Search filters" value="${esc(query)}" placeholder="Grass, Fighting, Spore, Atk >= 100"></div><div id="filterHints"></div></div>
 <div class="wrap">${btn('Utility Pokémon','utility','spark','chip '+(utilityOpen?'on':''))}${['Stop explosions','Item farming','Egg hatching','Gym reruns','Hordes','Transport'].map(j=>chip(j,'find:'+j,query===j)).join('')}</div>
 ${utilityOpen?`<div class="tile stack tight"><div class="wrap">${['Catcher','Ditto farming','Sweet Scent','Pay Day','Shiny hunting','Ability scouting','Breeding','Catching','Story','Competitive'].map(j=>chip(j,'utility:'+j,chosenJob===j)).join('')}</div><small data-help>Catcher pairs False Swipe with Spore. Remove either move to broaden the search.</small></div>`:''}
 <div class="findFields">${select('Type','kind',['Any type',...types],kind)}${select('Second type','type2',['Any type',...types],secondType)}${select('Ability','ability',['Any ability',...abilities],ability)}
 <label class="field">Add move<input list="moves" id="moveFilter" placeholder="Type a move" autocomplete="off"></label>
 ${select('Region','zone',['All regions',...regions],zone)}${select('Access','mode',['All routes','Standard wild','Budget first','Early story'],mode)}${select('Species','available',['Obtainable','All entries'],availability)}</div>
 ${wantedMoves.length?'<div class="wrap">'+wantedMoves.map(n=>btn(esc(V[n].n)+ic('x',14),'delFilter:'+n,'','chip on')).join('')+'</div>':''}
 <div class="between"><h3>Base stats</h3>${btn('Reset filters','reset','','accent small')}</div>
 <div class="boundGrid">${ST.map((name,i)=>`<div class="boundCell"><b style="--stat:${SC[i]}">${name}</b>${['low','high'].map((k,j)=>`<input aria-label="${statNames[i]} ${j?'maximum':'minimum'}" min="0" max="255" type="number" step="1" placeholder="${j?'Max':'Min'}" value="${esc(bounds[k][i])}" data-stat="${i}" data-bound="${k}">`).join('')}</div>`).join('')}</div>`,'stack filterBox')}
 <div id="results">${findResults()}</div></div>`
}
function findRows(f){
 let {s,j,move,r,found,fuzzy,b,allT,allA}=f,l=jobs[j==='Four HMs'?'Transport':j]||[],budget=mode==='Budget first'||/cheap|budget/.test(s)
 let earlyOnly=mode==='Early story'||/before (my |the )?(4th|fourth) gym|early story/.test(s)
 let a=P.filter(p=>(p.ob||availability==='All entries')&&(!found||found.id===p.id)&&(!fuzzy||key(p.n).includes(fuzzy)||p.base===+fuzzy)
 &&allT.every(x=>p.t.includes(x))&&allA.every(x=>p.a.includes(x))
 &&p.s.every((v,i)=>(b.low[i]===''||v>=+b.low[i])&&(b.high[i]===''||v<=+b.high[i]))
 &&move.every(x=>p.m[x.id]||p.id===235&&[206,147,164,487,230,168].includes(x.id))
 &&(j!=='Four HMs'||[15,19,57,70,148,249,127,291,432,431].filter(k=>p.m[k]).length>=4)
 &&(!j||j==='Four HMs'||move.length||j==='Stop explosions'||l.includes(p.id))
 &&(j!=='Egg hatching'||p.a.some(v=>['Flame Body','Magma Armor'].includes(v)))&&(j!=='Ability scouting'||p.a.includes('Trace')))
 .map(p=>{
 let locs=routes(p,r).filter(x=>!earlyOnly||(x[0].id===p.id&&early(x))).sort((a,b)=>a[4]-b[4])
 let reg=locs.find(x=>!/(lure|horde|special|phenomen|safari|rare|swarm)/i.test(x[6])&&/grass|cave|water|surf/i.test(x[3])),loc=reg||locs[0],rank=l.indexOf(p.id)
 let score=(rank<0?0:500-rank*20)+(p.id===286&&move.some(x=>x.id===206)?300:0)+(move.some(x=>x.id===206)&&p.m[147]?200:0)+(budget?(reg?600:0)-(loc?.[4]||100)*3:0)+(/fast|speed/.test(s)?p.s[5]:/special/.test(s)?p.s[3]:/attack|physical|sweep/.test(s)?p.s[1]:0)
 return {p,loc,reg,score}
 }).filter(o=>(!earlyOnly||o.loc)&&(r==='All regions'||o.loc)&&(mode!=='Standard wild'||o.reg))
 let value=x=>orderBy==='rank'?-x.score:orderBy==='6'?sum(x.p.s):x.p.s[+orderBy]
 return a.sort((a,b)=>direction*(orderBy==='name'?a.p.n.localeCompare(b.p.n):value(a)-value(b))||a.p.id-b.p.id)
}
function findResults(){
 let f=findRequest(),a=findRows(f),{j,move,r,allT,allA,b}=f
 let tags=uniq([j,...move.filter(m=>!wantedMoves.includes(m.id)).map(x=>x.n),r,...allT,...allA,...ST.flatMap((n,i)=>[b.low[i]!==''?n+' ≥ '+b.low[i]:'',b.high[i]!==''?n+' ≤ '+b.high[i]:''])].filter(x=>x&&x!=='All regions'))
 let head=(s,v)=>btn(s+(orderBy===v?direction===1?' ↑':' ↓':''),'sortFind:'+v,'',orderBy===v?'accent':'')
 let header=`<div class="between resultHead"><div class="wrap"><b aria-live="polite">${a.length} ${a.length===1?'result':'results'}</b>${tags.map(x=>'<span class="tag">'+esc(x)+'</span>').join('')}</div>${head('Best match','rank')}</div>`
 if(!a.length)return header+empty('No matches. Remove a filter or check the stat ranges.')
 return header+`<div class="finderTable"><div class="finderHead">${head('Pokémon','name')}<span>Ability</span>${findLabels.map((n,i)=>head(n,String(i))).join('')}<span></span></div>`+a.map(({p,loc})=>{
 let extra=move.map(x=>`<span><b>${esc(x.n)}</b> · ${esc(learn(p,x.id))}</span>`)
 if(j==='Four HMs'||j==='Transport')extra.push([15,19,57,70,148,249,127,291,432,431].filter(k=>p.m[k]).map(k=>V[k].n).join(' · '))
 if(r!=='All regions'||mode!=='All routes'||j||move.length)extra.push(loc?esc(loc[0].n+' · '+loc[2]+', '+loc[1]+' · '+loc[3]+' · Lv. '+loc[4]):'Check trades or alternate acquisition.')
 if(!p.ob)extra.push('Availability unconfirmed')
 return `<section class="finderRow"><button class="row" data-act="pk:${p.id}">${pic(p)}<div><h2>${esc(p.n)}</h2><div class="wrap">${typesOf(p)}</div></div></button>
 <div class="abilityCell">${p.a.filter(x=>x!='--').map(esc).join(' · ')}</div>
 ${[...p.s,sum(p.s)].map((v,i)=>`<div class="statCell ${orderBy===String(i)?'markedStat':''}"><small>${findLabels[i]}</small>${v}</div>`).join('')}
 <div class="row findActions">${sq('map','loc:'+p.id,'How to get')}${sq(state.team.includes(p.id)?'check':'plus','add:'+p.id,'Toggle team',state.team.includes(p.id))}</div>
 ${extra.length?'<div class="findExtra">'+extra.join('')+'</div>':''}</section>`
 }).join('')+'</div><p class="small">Locations include prior evolutions. Check individual move combinations and hidden ability access in game.</p>'
}
