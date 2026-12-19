// Event sounds use short filtered noise impulses. No audio leaves the character's local store.
const SoundDesk=(()=>{
 const t=uiExtra
 const keys=['navigate','button','select','search','join','leave','save','remove','guide','battle','hunt','scan','timer','shiny','update','warning']
 const defaults=[0,3,1,0,2,5,6,4,0,3,2,1,6,2,4,5]
 const clips=new Map(), sources=new Map(), clipEdits=new Map()
 let context,activeTab='general',lastPlayed=-1,epoch=0
 const volume=(n,fallback)=>Number.isInteger(n)&&n>=0&&n<=100?n:fallback
 function clean(s={}){
  const result={enabled:s?.enabled===true,master:volume(s?.master,55),muted:s?.muted===true,alerts:s?.alerts!==false,events:{}}
  keys.forEach((id,i)=>{
   const v=s?.events?.[id]
   result.events[id]={on:v?.on!==false,volume:volume(v?.volume,i>=12?80:55),effect:Number.isInteger(v?.effect)&&v.effect>=0&&v.effect<8?v.effect:defaults[i]}
  })
  return result
 }
 const config=()=>clean(state.v2?.sounds)
 const persist=value=>{state.v2??={};state.v2.sounds=clean(value);save()}
 function edit(key,value,id){
  state.v2??={}
  const prefs={...state.v2.sounds}
  if(id)prefs.events={...prefs.events,[id]:{...prefs.events?.[id],[key]:value}}
  else prefs[key]=value
  state.v2.sounds=prefs
  save()
 }
 icons.speaker='M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14'
 function readClips(saved){
  clips.clear()
  for(const id of keys)if(saved?.[id] instanceof Blob)clips.set(id,saved[id])
 }
 async function load(){
  const begin=epoch
  const saved=await Pulse.loadKey(':sounds')
  if(begin!==epoch)return
  readClips(saved)
  if(!state.v2?.sounds&&!saved?.migrated&&!clips.size){
   const legacy=await Pulse.loadKey(':alert')
   if(begin!==epoch)return
   if(legacy instanceof Blob&&!state.v2?.sounds){
    const migrated={timer:legacy,shiny:legacy,migrated:true}
    const next=await Pulse.updateKey(':sounds',current=>{
     if(begin===epoch&&!state.v2?.sounds&&!current?.migrated&&!keys.some(id=>current?.[id] instanceof Blob))return migrated
    })
    if(begin!==epoch)return
    readClips(next)
    if(next===migrated&&!state.v2?.sounds){
     const cfg=clean()
     cfg.enabled=true
     for(const id of keys)cfg.events[id].on=false
     for(const id of ['timer','shiny'])cfg.events[id]={on:true,effect:7,volume:80}
     persist(cfg)
    }
   }
  }
  if($('audioDesk'))render()
 }
 function stop(keepAlerts=false){
  for(const [source,alert] of sources){
   if(keepAlerts&&alert)continue
   try{source.stop()}catch{}
   sources.delete(source)
  }
 }
 // A different attack, low-pass envelope and decay for each non-musical effect.
 function sample(index,rate){
  const [length,alpha,attack,decay,texture]=[
   [.055,.42,.001,85,.1],[.082,.82,.001,71,.5],[.109,.19,.004,43,.06],[.065,.30,.002,66,.2],
   [.225,.61,.033,14,.82],[.133,.054,.003,33,.12],[.154,.92,.002,40,.33]
  ][index]
  const pcm=new Float32Array(Math.ceil(rate*length))
  let low=0,peak=.00001,amp=1
  for(let i=0;i<pcm.length;i++){
   const s=i/rate
   if(i%Math.max(1,Math.floor(rate/570))===0)amp=1-Math.random()*texture
   low+=((Math.random()*2-1)-low)*alpha
   const tail=Math.min(1,(pcm.length-i)/(rate*.006))
   pcm[i]=low*Math.min(1,s/attack)*Math.exp(-decay*s)*tail*amp
   peak=Math.max(peak,Math.abs(pcm[i]))
  }
  for(let i=0;i<pcm.length;i++)pcm[i]*=.83/peak
  return pcm
 }
 let serial=0
 function silence(){serial++;stop()}
 const isAlert=id=>keys.indexOf(id)>=12
 function gain(id,preview=false,cfg=config()){
  const ev=cfg.events[id]
  if(!ev||!preview&&(!cfg.enabled||!ev.on))return 0
  if(cfg.muted&&document.hidden&&(preview||!isAlert(id)||!cfg.alerts))return 0
  return cfg.master*ev.volume/10000
 }
 async function play(id,preview=false){
  const factor=gain(id,preview)
  if(!factor){if(preview)toast(t(41));return}
  const now=Date.now()
  if(!preview&&keys.indexOf(id)<12&&now-lastPlayed<48)return
  if(preview)silence()
  const token=serial
  lastPlayed=now
  try{
   const ctx=context??=new AudioContext()
   if(ctx.state==='suspended')await ctx.resume()
   const i=keys.indexOf(id),effect=config().events[id].effect
   let buffer
   if(effect===7&&clips.has(id)){
    buffer=await ctx.decodeAudioData(await clips.get(id).arrayBuffer())
   }else{
    const pcm=sample(effect===7?defaults[i]:effect,ctx.sampleRate)
    buffer=ctx.createBuffer(1,pcm.length,ctx.sampleRate)
    buffer.copyToChannel(pcm,0)
   }
   if(token!==serial||!gain(id,preview))return
   const node=ctx.createBufferSource(),amp=ctx.createGain()
   node.buffer=buffer
   const duration=Math.min(5,buffer.duration)
   amp.gain.value=factor
   amp.gain.setValueAtTime(factor,ctx.currentTime+Math.max(0,duration-.012))
   amp.gain.linearRampToValueAtTime(0,ctx.currentTime+duration)
   node.connect(amp);amp.connect(ctx.destination)
   sources.set(node,!preview&&isAlert(id))
   node.onended=()=>{node.disconnect();amp.disconnect();sources.delete(node)}
   node.start(0,0,duration)
  }catch{if(preview)toast(t(40))}
 }
 function tabs(){
  return `<nav class="audioTabs" aria-label="${t(2)}" translate="no">${['general','sounds'].map((id,i)=>
   `<button type="button" class="chip ${activeTab===id?'on':''}" data-audio-tab="${id}" aria-pressed="${activeTab===id}">${ic(i?'speaker':'settings',16)}${t(i)}</button>`).join('')}</nav>`
 }
 const toggle=(id,label,on)=>`<label class="helpSwitch"><input type="checkbox" role="switch" data-audio="${id}" ${on?'checked':''}>${esc(label)}</label>`
 const slider=(key,value,label)=>`<label class="audioRange"><input type="range" min="0" max="100" value="${value}" aria-label="${esc(label)}" data-level="${key}"><output>${value}%</output></label>`
 function cardFor(id,cfg){
  const i=keys.indexOf(id),name=t(9+i),v=cfg.events[id],clip=clips.get(id)
  return `<div class="soundLine">
   ${toggle(id,name,v.on)}
   <select data-effect="${id}" aria-label="${t(56)} · ${name}">${Array.from({length:8},(_,j)=>`<option value="${j}" ${j===7&&!clip?'disabled':''} ${v.effect===j&&(j<7||clip)||v.effect===7&&!clip&&j===defaults[i]?'selected':''}>${t(25+j)}</option>`).join('')}</select>
   ${slider(id,v.volume,t(55)+' · '+name)}
   <div class="wrap"><button class="chip" data-listen="${id}" aria-label="${t(34)} · ${name}">${ic('speaker',15)}${t(34)}</button>
    <label class="chip audioUpload" title="${t(33)} · ${name}">${t(33)}<input type="file" aria-label="${t(33)} · ${name}" data-clip="${id}" accept="audio/wav,audio/x-wav,audio/mpeg,audio/ogg"></label></div>
   ${clip?`<div class="soundFile wrap"><small>${esc(clip.name||t(32))}</small><button class="chip" data-dropclip="${id}">${t(57)}</button></div>`:''}</div>`
 }
 function view(){
  const cfg=config()
  return `<div id="audioDesk" class="stack" translate="no">
   <div class="card stack tight"><div class="between"><h2>${t(2)}</h2>${toggle('enabled',t(3),cfg.enabled)}</div>
    <div class="between"><b>${t(4)}</b>${slider('master',cfg.master,t(4))}</div>
    <div class="wrap">${toggle('muted',t(5),cfg.muted)}${toggle('alerts',t(6),cfg.alerts)}</div>
    <p>${t(38)} ${t(39)}</p>
    <div class="wrap"><button class="chip" data-audio-stop>${t(35)}</button><button class="chip" data-audio-reset>${t(36)}</button></div>
   </div>
   ${[keys.slice(0,12),keys.slice(12)].map((group,i)=>`<section class="card stack tight"><h2>${t(7+i)}</h2>${group.map(id=>cardFor(id,cfg)).join('')}</section>`).join('')}
  </div>`
 }
 function classify(b){
  const op=b.dataset.act||''
  if(b.dataset.vision)return 'scan'
  if(/^tour|tutorial|moduleTour|blHelp/.test(op))return 'guide'
  if(/^bl/.test(op)||b.closest?.('.blRoot'))return 'battle'
  if(/^hunt:add/.test(op))return 'hunt'
  if(/^add:/.test(op))return state.team.includes(Number(op.slice(4)))?'leave':'join'
  if(/^(join|pickMember)/.test(op))return 'join'
  if(/remove|delete|undo|clear|reset/i.test(op))return 'remove'
  if(/save|export|backup|copy|bookmark|fav|startTimer/i.test(op))return 'save'
  if(/filter|find|search|lookup/i.test(op)||b.classList?.contains('suggest'))return 'search'
  if(/^(go|pk|tab|back|pageBack|navGroup|jump|guide|calc|loc|place|menu)/.test(op)||b.dataset.audioTab)return 'navigate'
  return 'button'
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button,a,[data-act]')
  if(!b||b.disabled)return
  const d=b.dataset
  if(d.audioTab){
   silence();activeTab=d.audioTab;render()
   document.querySelector('[data-audio-tab="'+activeTab+'"]')?.focus({preventScroll:true})
  }else if(b.closest('#audioDesk')){
   if(d.listen)return play(d.listen,true)
   if('audioStop' in d)return silence()
   if('audioReset' in d&&confirm(t(37))){silence();persist(clean());render()}
   if(d.dropclip)void changeClip(d.dropclip,null)
   return
  }
  play(classify(b))
 },true)
 async function changeClip(id,file){
  if(!keys.includes(id))return
  if(file&&(!/^audio\/(x-wav|wav|mpeg|ogg)$/i.test(file.type)||file.size>2000000||!file.size))return toast(helpText('Select an audio file under 2 MB.','Elige un archivo de audio de menos de 2 MB.'))
  const revision=Symbol()
  clipEdits.set(id,revision)
  const current=()=>clipEdits.get(id)===revision
  try{
   if(file){
    const ctx=context??=new AudioContext()
    await ctx.decodeAudioData(await file.arrayBuffer())
    if(!current())return
   }
   epoch++
   const saved=await Pulse.updateKey(':sounds',previous=>{
    if(!current())return
    const next={...previous,migrated:true}
    if(file)next[id]=file;else delete next[id]
    return next
   })
   if(!current())return
   silence();readClips(saved)
   edit('effect',file?7:defaults[keys.indexOf(id)],id)
   if($('audioDesk'))render()
  }catch{if(current())toast(file?t(40):helpText('Could not save this sound.','No se pudo guardar el sonido.'))}
  finally{if(current())clipEdits.delete(id)}
 }
 document.addEventListener('input',e=>{
  const el=e.target
  if(el.dataset?.level)el.nextElementSibling.textContent=el.value+'%'
 })
 document.addEventListener('change',e=>{
  const el=e.target,d=el.dataset||{}
  if(d.clip){const file=el.files?.[0];el.value='';if(file)void changeClip(d.clip,file);return}
  if(!d.level&&!d.effect&&!d.audio){
   if(el.tagName==='SELECT'||['radio','checkbox'].includes(el.type))play('select')
   return
  }
  silence()
  if(d.level==='master')edit('master',+el.value)
  else if(keys.includes(d.level))edit('volume',+el.value,d.level)
  else if(keys.includes(d.effect))edit('effect',+el.value,d.effect)
  else if(keys.includes(d.audio))edit('on',el.checked,d.audio)
  else if(['enabled','muted','alerts'].includes(d.audio))edit(d.audio,el.checked)
 })
 document.addEventListener('visibilitychange',()=>{
  const cfg=config()
  if(document.hidden&&cfg.muted)stop(cfg.alerts)
 })
 return {load,config,clean,tabs,view,play,silence,sample,gain,keys,classify,get active(){return activeTab==='sounds'}}
})()
