// The directory, search terms and acquisition methods are local, including offline.
const atlas={placeId:'',q:'',region:'All regions',method:'All methods',cat:'All categories',chosen:'',pinned:false}
const sourceOrder=['Hidden','NPC gift','Field','Story event','Gym reward','Shop','BP exchange','Wild hold','Pickup','Craft','Grow','Harvest','Rock Smash','Phenomena','PvP reward','Stylist','Seasonal','Gift Shop','GTL','TM counter']
const hints={
 'Wild hold':'Possible carriers only. Check the encounter type, then catch the Pokémon or use Thief with an empty held-item slot.',
 'Pickup':'Try wild battles here with a Pickup lead. Drops vary and are not guaranteed.',
 'Hidden':'Search the indicated spot. The Itemfinder can help locate hidden items.',
 'TM counter':'General store guidance. Availability varies by move and story progress.',
 'Field':'Look for a visible item at the listed spot.',
 'Rock Smash':'Break eligible cracked rocks. Drops are random.',
 'Phenomena':'Look for temporary phenomena in the listed area.',
 'Seasonal':'These are historical releases. Check the event calendar or trading options.',
 'Shop':'Prices come from community records. Check regional badge requirements before travelling.'
}
const methodIcons={'Wild hold':'scope','GTL':'chart','Shop':'bag','Gift Shop':'bag','BP exchange':'zap','Craft':'mod','Grow':'clock','Harvest':'spark','TM counter':'book','Pickup':'find','NPC gift':'team','Hidden':'find','Seasonal':'clock'}
let wikiTab='Items',directory=[],atlasMatches=[],itemMethods=[],itemGroups=[],catalogCoverage=0
const matchesSource=(s,q)=>/\d$/.test(q)?new RegExp(q+'(?![0-9])').test(s):s.includes(q)
const sourceKey=([method,reg,place,detail,pid])=>key([method,reg,place,detail,pid?D[pid].n:'',...Places.targets(reg,place).map(p=>p.name)].join(' '))
function initCatalog(){
 state.notes??={}
 directory=[...I].sort((a,b)=>itemOrder.compare(a.n,b.n)).map(x=>({x,k:key(x.n),s:key([x.d,x.cat,x.sub,x.release,x.n==="Parlyz Heal"?"Paralyze Heal":""].join(' ')),r:x.src.map(sourceKey)}))
 itemMethods=sourceOrder.filter(m=>I.some(x=>x.src.some(r=>r[0]===m)))
 itemGroups=uniq(I.map(x=>x.cat)).sort()
 catalogCoverage=I.filter(x=>x.src.length).length
}
function itemMatches(entry){
 const {x,k,s,r}=entry,q=key(atlas.q),reg=atlas.region,m=atlas.method
 if(atlas.pinned&&!state.pins.includes(x.n))return false
 if(atlas.cat!=='All categories'&&x.cat!==atlas.cat)return false
 let nameHit=k.includes(q)||s.includes(q)||key(state.notes[k]).includes(q)
 if(m==='Source unlisted')return !x.src.length&&reg==='All regions'&&nameHit
 if(m==='All methods'&&reg==='All regions'&&nameHit)return true
 return x.src.some(([method,region],i)=>(reg==='All regions'||region===reg||region==='All regions')&&(m==='All methods'||method===m)&&(nameHit||matchesSource(r[i],q)))
}
function chooseRows(x){
 if(atlas.placeId&&key(x.n)===atlas.chosen){
  const rows=x.src.filter(r=>Places.targets(r[1],r[2]).some(p=>p.id===atlas.placeId))
  if(rows.length)return rows
 }
 let list=x.src.filter(([m,r])=>(atlas.region==='All regions'||r===atlas.region||r==='All regions')&&(['All methods','Source unlisted',m].includes(atlas.method)))
 let q=key(atlas.q),narrow=q&&!key(x.n).includes(q)?list.filter(v=>matchesSource(sourceKey(v),q)):[]
 return narrow.length?narrow:list
}
function bookRow(e){
 let {x,k}=e,sel=atlas.chosen===k,methods=uniq(x.src.map(r=>r[0]))
 return `<button class="catalogRow ${sel?'current':''}" aria-pressed="${sel}" data-act="readItem:${k}"><span class="token">${itemPic(x)}</span><span class="grow"><b>${esc(x.n)}</b><small>${esc(x.cat)} · ${methods.length?methods.length+' method'+(methods.length==1?'':'s'):'Source unlisted'}</small></span>${state.pins.includes(x.n)?ic('pin',14):''}${ic('right',15)}</button>`
}
function listBook(){
 atlasMatches=directory.filter(itemMatches)
 if(!atlasMatches.find(e=>e.k===atlas.chosen))atlas.chosen=atlasMatches[0]?.k||''
 return `<div class="between bookCount"><b aria-live="polite">${fmt(atlasMatches.length)} ${atlasMatches.length===1?"item":"items"}</b>${btn('Reset filters','bookReset','','small accent')}</div><div class="catalogList" id="catalogList">${atlasMatches.map(bookRow).join('')||'<p class="empty">No items match these filters.</p>'}</div>`
}
function sourceBlock(m,rows,open){
 const rowHtml=([,reg,loc,tip,pid])=>`<div class="sourceRow"><span class="reg">${esc(reg)}</span><div class="srcMain">${pid?btn(pic(D[pid],'itm')+esc(D[pid].n),'loc:'+pid,'','who accent'):''}${Places.source(reg,loc)}${tip?'<p>'+esc(tip)+'</p>':''}</div></div>`
 return `<details class="source" ${open?'open':''}><summary><span class="methodIcon">${ic(methodIcons[m]||'map',16)}</span>${esc(m)}<small>${rows.length}</small>${ic('right',16)}</summary><div class="sourceBody">${hints[m]?'<p data-help class="small">'+esc(hints[m])+'</p>':''}${rows.map(rowHtml).join('')}</div></details>`
}
function referenceLinks(x){
 return `<div class="wrap readings">${ext(wikiUrl(x.n),'PokeMMO Wiki')}${x.aid?ext(alphaWeb+'/items/'+x.aid,'Alphapedia'):''}${x.cat==='Cosmetics'?forum('145375-pokemmo-vanity-index','Vanity index'):''}${x.n.startsWith('TM - ')?tmRef():''}${btn('Data sources','sources','book','chip')}</div>`
}
function howTo(x,rows,compact=false){
 if(restricted(x)&&!rows.length)return restrictionNote(x)
 let groups=sourceOrder.map(m=>[m,rows.filter(r=>r[0]===m)]).filter(g=>g[1].length)
 let sumRows=0
 return (restricted(x)?restrictionNote(x):'')+`<div class="between">${heading('map','How to obtain')}<small>${groups.length?groups.length+' method'+(groups.length>1?'s':''):'Source unlisted'}</small></div>
 ${groups.length?'<div class="methods">'+groups.map(([m,rr],i)=>{let open=!i||(!compact&&sumRows+rr.length<=5);sumRows+=rr.length;return sourceBlock(m,rr,open)}).join('')+'</div>':'<div class="info">The public tables do not list a source for this entry. It could be a legacy, event or unused item. Check availability before planning a trip.</div>'}
 ${x.holders?.length?'<div class="stack tight"><small>Other possible holders · No matching route</small><div class="wrap">'+x.holders.map(i=>chip(D[i].n,'loc:'+i)).join('')+'</div></div>':''}`
}
function relatedItem(x){
 let n=x.n,m=/^[TH]M - /.test(n)&&byMove[key(n.slice(5))]
 return `${x.b?'<div class="info">'+esc(seed(x))+' · '+x.b[0]+' hours · '+x.b[1]+'–'+x.b[2]+' berries</div>'+btn('Plan harvest','berry:'+n,'clock','btn'):''}${m?btn('Move details','move:'+m.id,'zap','btn'):''}${itemExtra(n)}`
}
function detailBook(){
 let x=byItem[atlas.chosen]
 if(!x)return card('<div class="empty stack">'+heading('find','No matching items')+'<p>Try a different route or clear the category and method.</p>'+btn('Clear filters','bookReset','left','btn')+'</div>')
 let rows=chooseRows(x),same=rows.length===x.src.length,k=key(x.n)
 const site=Places.get(atlas.placeId)
 const scope=site?esc(site.region)+' · '+esc(site.name)+' · ':''
 return card(`<div class="row bookTitle"><div class="largeToken">${itemPic(x)}</div><div class="grow"><div class="eyebrow">${esc(x.sub||x.cat)}</div><h2>${esc(x.n)}</h2></div>${sq('pin','starItem:'+k,state.pins.includes(x.n)?'Remove bookmark':'Bookmark item',state.pins.includes(x.n))}</div>
 ${x.d?'<p>'+esc(x.d)+'</p>':''}${x.release?'<small>Collection · '+esc(x.release)+'</small>':''}
 ${!same?`<div class="between info"><span>${scope}${helpText(rows.length+' of '+x.src.length+' records match',rows.length+' de '+x.src.length+' registros coinciden')}</span>${btn('All sources','fullItem:'+k,'','accent')}</div>`:''}
 ${howTo(x,rows)}
 ${relatedItem(x)}
 <details class="personal"><summary>${ic('book',16)} ${state.notes[k]?'Your note':'Add a personal note'}</summary><textarea id="itemNote" maxlength="600" rows="3" aria-label="Item note" placeholder="Where you found it, badge requirements or your next stop…">${esc(state.notes[k]||'')}</textarea><div class="between"><small>Stored on this device</small>${btn('Save note','note:'+k,'check','chip')}</div></details>
 ${referenceLinks(x)}`,'stack bookDetails')
}
function itemInfo(n){
 let x=byItem[key(n)]
 if(!x)return dialog(n,`<p>We have no local item record for this term.</p>${wikiBtn(n)}`)
 dialog(x.n,`<div class="row">${itemPic(x)}<p>${esc(x.d||x.sub||x.cat)}</p></div>${btn('Open in item directory','fullItem:'+key(n),'book','btn primary')}${howTo(x,x.src,true)}${relatedItem(x)}${referenceLinks(x)}`)
}
function atlasFilters(){
 return `<div class="bookFilters"><label class="field entrySearch">Find an item or location<input id="catalogQ" placeholder="Leftovers, Route 12, Meowth…" type="search" value="${esc(atlas.q)}" autocomplete="off"></label>${select('Category','catalogCat',['All categories',...itemGroups],atlas.cat)}${select('Region','catalogRegion',['All regions',...regions],atlas.region)}${select('Method','catalogMethod',['All methods',...itemMethods,'Source unlisted'],atlas.method)}${sq('pin','onlyPins','Show bookmarked items',atlas.pinned)}</div>`
}
function itemDirectory(){
 return `<div class="stack">${atlasFilters()}<div class="bookGrid"><section class="card catalog" id="books">${listBook()}</section><div id="detail">${detailBook()}</div></div><small>${fmt(catalogCoverage)} of ${fmt(I.length)} entries have a method or lead. Includes older items and dated event releases. Stock, prices and routes can change.</small></div>`
}
function updateBooks(keep=false){
 let y=keep?$('catalogList').scrollTop:0
 $('books').innerHTML=listBook();$('catalogList').scrollTop=y
 $('detail').innerHTML=detailBook()
 rememberPage()
}
function visitEntry(k){
 if(!byItem[k])return
 atlas.chosen=k
 const x=byItem[k]
 if(state.history[wikiIdx]!==x.n){state.history=state.history.slice(0,wikiIdx+1).concat(x.n).slice(-80);wikiIdx=state.history.length-1;save()}
}
function fullEntry(k,placeId=''){
 atlas.placeId=placeId
 Object.assign(atlas,{cat:'All categories',region:'All regions',method:'All methods',q:byItem[k]?.n||'',pinned:false})
 wikiTab='Items';visitEntry(k);go('Wiki')
}
function wiki(){
 let current=state.history[wikiIdx]||D[id].name,p=byName(current),x=byItem[key(current)]
 return `<div class="between"><h1>Wiki</h1><div class="wrap"><span class="tag good">${ic('check',14)} Offline ready</span>${btn(helpText('Locations','Ubicaciones'),'go:Locations','map','chip')}${btn('Sources','sources','book','chip')}</div></div>${tabs(wikiTabs,'wikiTab',wikiTab)}
 ${wikiTab==='Items'?itemDirectory():wikiTab==='Alphapedia'?alphaView():lookupView()}`
}
function bookAction(k,v){
 switch(k){
 case 'wikiTab':wikiTab=v;go('Wiki');break
 case 'onlyPins':atlas.placeId='';atlas.pinned=!atlas.pinned;render();break
 case 'bookReset':atlas.chosen='';fullEntry('');break
 case 'readItem':atlas.placeId='';visitEntry(v);updateBooks(true);if(typeof matchMedia!=='undefined'&&matchMedia('(max-width:760px)').matches)$('detail').scrollIntoView({block:'start'});break
 case 'fullItem':fullEntry(v);break
 case 'starItem':toggle(state.pins,byItem[v].n);updateBooks(true);break
 case 'note':{let s=$('itemNote').value.trim().slice(0,600);if(s)state.notes[v]=s;else delete state.notes[v];save();$('detail').innerHTML=detailBook();toast(canSave?'Note saved locally':'Session only');break}
 case 'paint':{let quick=$('modal').open;paint(v);if(quick){themePop();$('modal').querySelector('[aria-pressed="true"]')?.focus()}break}
 case 'palette':themePop();break
 case 'refreshFeeds':syncFeeds();break
 case 'clearFeeds':clearFeeds();break
 case 'feedType':feedFilter=v;render();break
 }
}
