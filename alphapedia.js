const alphaWeb='https://alpha.pokemmotools.org',feedStore='project065-community-1'
const topics={alphapings:'Alpha',swarmpings:'Swarm'}
let reports=[],fetchTimes={},feedBusy=false,feedFilter='All',feedNotice='',cacheOK=true,requestLimit=0
function cleanPing(t,topic){
 let valid=typeof t.message==='string'&&t.message.trim()&&t.event==='message'&&t.topic===topic&&Object.hasOwn(topics,topic)&&Number.isInteger(t.time)&&t.time>0&&t.time<=Date.now()/1000+300
 if(!valid)return null
 return {event:'message',topic,time:t.time,title:typeof t.title=='string'?t.title.trim().slice(0,160):'',message:t.message.trim().slice(0,800)}
}
function parseFeed(s,topic){
 if(s.length>1500000)throw Error('Too much data')
 let rows=s.split(/\r?\n/).filter(x=>x.trim()).map(x=>cleanPing(JSON.parse(x),topic)).filter(Boolean)
 if(!rows.length&&s.trim())throw Error('Unexpected response')
 return rows
}
function uniqueFeed(a){
 let o=new Map();for(let row of a)o.set(JSON.stringify(row),row)
 let all=Array.from(o.values()).sort((a,b)=>b.time-a.time)
 return Object.keys(topics).flatMap(t=>all.filter(x=>x.topic===t).slice(0,36)).sort((a,b)=>b.time-a.time)
}
try{
 let tmp=JSON.parse(localStorage.getItem(feedStore)||localStorage.getItem(oldKey+"-community-1")||'{}')
 reports=uniqueFeed((tmp.rows||[]).map(x=>cleanPing(x,x.topic)).filter(Boolean))
 for(let k of Object.keys(topics))if(Number.isSafeInteger(tmp.times?.[k]))fetchTimes[k]=tmp.times[k]
}catch{}
const prettyDate=ms=>new Date(ms).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})
function redrawFeeds(){if(page==='Wiki'&&wikiTab==='Alphapedia'&&$('feedContent'))$('feedContent').innerHTML=feedBody()}
async function syncFeeds(){
 if(feedBusy)return
 if(typeof navigator!=='undefined'&&navigator.onLine===false){feedNotice='Offline. Last saved reports remain available.';redrawFeeds();return}
 if(Date.now()<requestLimit){toast('Please wait a few seconds before refreshing again.');return}
 feedBusy=true;feedNotice='';redrawFeeds();requestLimit=Date.now()+15000
 let failed=[],count=0
 await Promise.all(Object.keys(topics).map(async t=>{
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
  try{
   const r=await fetch('https://ntfy.pokemmotools.org/'+t+'/json?poll=1&since=24h',{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal})
   if(!r.ok)throw Error('Unavailable')
   let next=parseFeed(await r.text(),t)
   reports=uniqueFeed([...reports,...next]);fetchTimes[t]=Date.now();count+=next.length
  }catch{failed.push(topics[t])}finally{clearTimeout(timer)}
 }))
 if(failed.length<2){
  try{localStorage.setItem(feedStore,JSON.stringify({times:fetchTimes,rows:reports}));cacheOK=true}catch{cacheOK=false}
 }
 feedNotice=failed.length?failed.join(' and ')+' unavailable. The reports below include any earlier saved data. Check the public links if the connection or browser blocks this feed.':(count?'Updated both channels.':'No reports returned for the last day. Older reports are retained.')
 feedBusy=false;redrawFeeds()
}
function clearFeeds(){
 if(feedBusy)return
 reports=[];fetchTimes={};feedNotice='Saved reports cleared.'
 try{localStorage.removeItem(feedStore);localStorage.removeItem(oldKey+"-community-1")}catch{feedNotice='Could not clear browser storage.'}
 redrawFeeds()
}
function reportHTML(row){
 let topic=topics[row.topic],body=row.message.replace(/https?:\/\/[^\s]+/gi,'').trim()
 let clue=norm([row.title,body].join(' ')),p=P.find(p=>p.id<=649&&(' '+clue+' ').includes(' '+norm(p.name)+' ')&&p.name.length>=3)
 return `<article class="line report"><div class="between"><div class="row">${p?pic(p):ic('signal',28)}<div><span class="tag ${topic==='Swarm'?'good':''}">${topic}</span><h3 translate="no">${esc(row.title||p?.name||topic+' report')}</h3></div></div><small>${esc(prettyDate(row.time*1000))} · reported</small></div><p class="clip" translate="no">${esc(body||'See the channel for details.')}</p>${p?btn('Local Pokédex · '+esc(p.n),'pk:'+p.id,'dex','chip'):''}</article>`
}
function feedBody(){
 let filtered=reports.filter(r=>feedFilter==='All'||topics[r.topic]===feedFilter)
 return `<div class="stack"><div class="between"><div class="wrap">${['All','Alpha','Swarm'].map(t=>chip(t,'feedType:'+t,t===feedFilter)).join('')}</div><button data-act="refreshFeeds" class="btn primary" ${feedBusy?'disabled':''}>${ic('signal')} ${feedBusy?'Checking reports…':'Refresh reports'}</button></div>
 <div class="two">${Object.entries(topics).map(([t,n])=>`<div class="tile"><div class="between"><b>${n}</b><small>${reports.filter(r=>r.topic===t).length} saved</small></div><small>${fetchTimes[t]?'Checked '+esc(prettyDate(fetchTimes[t])):'No successful refresh yet'}</small></div>`).join('')}</div>
 <div role="status">${feedNotice?'<p class="info">'+esc(feedNotice)+'</p>':''}${cacheOK?'':'<p>Browser storage is unavailable. New reports will only last until you close this page.</p>'}</div>
 ${filtered.length?'<div>'+filtered.map(reportHTML).join('')+'</div>':'<div class="empty">'+ic('signal',36)+'<h3>No saved reports here</h3><p>Refresh online to check the last 24 hours.</p></div>'}
 ${reports.length&&!feedBusy?btn('Clear saved reports','clearFeeds','','chip'):''}</div>`
}
function alphaView(){
 return `<div class="grid"><div class="card stack"><div>${heading('signal','Alphapedia reports')}<p>Community sightings are timestamped in your local time. A report does not mean a spawn is still active.</p></div><div id="feedContent">${feedBody()}</div></div>
 <div class="stack">${card(`${heading('book','Alphapedia online')}${ext(alphaWeb+'/','Dashboard')}${ext(alphaWeb+'/alpha-list','Alpha history')}${ext(alphaWeb+'/swarm-list','Swarm history')}${ext(alphaWeb+'/pheno-list','Phenomena')}${ext(alphaWeb+'/help','Notification guide')}`,'stack')}
 ${card(`${heading('down','Offline access')}<p>Refresh reads the public Alpha and Swarm channels only when you ask. Project 065 keeps up to 36 recent messages per channel in this browser, including after a failed refresh.</p><p>No sign-in, game client access or background polling. Your team and searches stay here.</p>${offlineDownload()}<small>Alphapedia by FlaProGmr &amp; Lorddusk</small>`,'stack')}</div></div>`
}
