// Profiles cross storage boundaries only via an explicit, locally saved backup.
const Transfer=(()=>{
 const t=uiExtra,desktop=typeof window!=='undefined'&&window.pokePulseDesktop===true
 const oldTab=typeof launcherRoute!=='undefined'&&launcherRoute==='pokepulse'&&!desktop
 const keyFor=id=>'project065-v1'+(id?'-'+id:'')
 const battlesFor=id=>'pokepulse-battle-history-v1'+(id?'-'+id:'')
 const pageFor=id=>'project065-last-page'+(id?'-'+id:'')
 const blank=()=>({name:'Trainer',hotkey:'/',accent:'#ac95ff',theme:'Midnight',stars:[],team:[],history:[],pins:[],timers:[],config:{}})
 function exportData(){
  const index=readCharacters()
  const profiles=index.ids.map(id=>{
   const data=profileId===id?Pulse.backup().data:JSON.parse(localStorage.getItem(keyFor(id))||'null')
   if(!data&&id)return null
   const page=localStorage.getItem(pageFor(id))
   const battles=BHistory.transfer(JSON.parse(localStorage.getItem(battlesFor(id))||'[]'))
   return {data:{...blank(),...data,desktopAlerts:false},page,battles,active:id===index.active}
  }).filter(Boolean)
  return {pokePulseCharacters:1,profiles}
 }
 function importData(bundle){
  const batch=bundle?.pokePulseCharacters===1?bundle.profiles:[{data:validatedCharacter(bundle),active:true}]
  if(!Array.isArray(batch)||!batch.length||batch.length>500)throw Error()
  const valid=batch.map(row=>{
   if(!row?.data||typeof row.data.name!=='string')throw Error()
   const data=validatedCharacter({pokepulse:1,data:{...blank(),...row.data}})
   const src=row.data
   data.battleTourSeen=src.battleTourSeen===true
   if(Array.isArray(src.ev)&&src.ev.length===6&&src.ev.every(x=>Number.isInteger(x)&&x>=0&&x<=252))data.ev=src.ev
   const page=typeof row.page==='string'&&row.page.length<50000?row.page:null
   if(page)JSON.parse(page)
   return {data,page,battles:BHistory.transfer(row.battles),active:row.active===true}
  })
  if(!confirm(t(51)))return false
  const before=readCharacters(), next={ids:before.ids.slice(),active:before.active},created=[]
  try{
   let selected
   for(const row of valid){
    const id=Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('')
    if(next.ids.includes(id)||localStorage.getItem(keyFor(id))||localStorage.getItem(pageFor(id))||localStorage.getItem(battlesFor(id)))throw Error()
    created.push(keyFor(id),pageFor(id),battlesFor(id))
    localStorage.setItem(keyFor(id),JSON.stringify(row.data))
    if(row.page)localStorage.setItem(pageFor(id),row.page)
    if(row.battles.length)localStorage.setItem(battlesFor(id),JSON.stringify(row.battles))
    next.ids.push(id)
    if(!selected||row.active)selected=id
   }
   next.active=selected
   localStorage.setItem(profileIndex,JSON.stringify(next))
   return true
  }catch(e){for(const k of created)localStorage.removeItem(k);throw e}
 }
 const input=()=>`<label class="field">${t(46)}<input type="file" accept="application/json,.json" data-profile-import></label>`
 function buttons(){
  return `<div class="wrap">${btn(t(48),'desktopTransfer:export','down','chip')}${oldTab?btn(t(59),'desktopTransfer:desktop','window','btn primary'):''}${desktop?btn(t(60),'desktopTransfer:transfer','right','chip'):''}</div>`
 }
 function card(){
  return `<section class="card stack tight" translate="no"><h2>${t(62)}</h2>${oldTab?`<p>${t(50)}</p>`:''}${buttons()}${desktop?`<p>${t(61)}</p>`:''}${input()}<small>${t(54)}</small></section>`
 }
 function welcome(){
  if(oldTab&&(returningTrainer||location.hash==='#transfer')){
   dialog(t(44),`<div class="stack" translate="no"><p>${t(50)}</p>${buttons()}<small>${t(54)}</small></div>`)
   return true
  }
  return false
 }
 function tutorial(){
  return desktop&&!returningTrainer?`<details class="profileIntro"><summary>${t(44)}</summary><div class="stack tight"><p>${t(45)}</p>${input()}<button class="chip" data-transfer-page>${t(60)}</button><small>${t(61)} ${t(54)}</small></div></details>`:''
 }
 async function open(which){
  try{
   if(which==='export'){exportJSON('PokePulse-characters.json',exportData());return}
   if(!(which==='desktop'&&oldTab||which==='transfer'&&desktop))return
   const response=await fetch('./open-desktop',{method:'POST',headers:{'X-PokePulse-Desktop':which==='desktop'?'open':'transfer'},credentials:'omit',cache:'no-store',redirect:'error'})
   if(!response.ok)throw Error()
  }catch{toast(t(52))}
 }
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-transfer-page]'))open('transfer')})
 document.addEventListener('change',async e=>{
  if(!e.target.hasAttribute?.('data-profile-import'))return
  const file=e.target.files?.[0]
  if(!file)return
  e.target.value=''
  try{
   if(file.size>12000000)throw Error()
   const doc=JSON.parse(await file.text(),(k,v)=>['__proto__','prototype','constructor'].includes(k)?undefined:v)
   if(importData(doc)){window.pokePulseImportComplete=true;location.reload()}
  }catch{if($('tutorial')?.open)alert(t(52));else toast(t(52))}
 })
 return {exportData,importData,welcome,tutorial,open,card}
})()
