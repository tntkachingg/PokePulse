const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

function fixtures(launcher=true,saved={}){
 const listeners={},windowListeners={},timers=new Map(),requests=[],imports=[],screens=[],writes=[]
 const fields=Object.fromEntries([
  'pulseVision','pvKind','pvStatus','pvNotice','pvDraft','pvImport','pvLatest','pvClear','pvMap',
  'pvLanguage','pvPeriod','pvRegion0','pvRegion1','pvRegion2','pvRegion3'
 ].map(id=>[id,{id,value:'',textContent:'',hidden:false,disabled:false,innerHTML:''}]))
 Object.assign(fields.pvLanguage,{value:'auto'})
 Object.assign(fields.pvPeriod,{value:'4000'})
 let timer=0,readerResets=0,readerInterrupts=0
 const lens=name=>({ingest(text,kind,automatic=false){
  imports.push({name,text,kind,automatic})
  return text!=='unrecognized'
 }})
 const ctx=vm.createContext({
  viaLauncher:launcher,
  page:'PulseVision',
  state:{language:'en',v2:{vision:saved}},
  helpText:(en,es)=>ctx.state.language==='es'?es:en,
  localStorage:{getItem:()=>null},
  document:{addEventListener(event,listener){(listeners[event]??=[]).push(listener)}},
  window:{addEventListener(event,listener){windowListeners[event]=listener}},
  AbortController,
  $:id=>id==='pulseVision'&&ctx.page!=='PulseVision'?null:fields[id],
  setTimeout(fn,ms){timers.set(++timer,{fn,ms});return timer},
  clearTimeout:id=>timers.delete(id),
  fetch:(url,options)=>new Promise(resolve=>requests.push({url,options,respond:body=>resolve({ok:true,json:async()=>body})})),
  render(){vm.runInContext('PulseVision.mounted()',ctx)},
  go(name){screens.push(name);ctx.page=name;ctx.render()},
  save(){writes.push(JSON.parse(JSON.stringify(ctx.state.v2.vision)))},
  title:(title,desc)=>`<h1>${title}</h1><p>${desc}</p>`,
  heading:(icon,label)=>`<h2>${label}</h2>`,
  card:content=>`<section>${content}</section>`,
  esc:text=>text.replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[x])),
  ShinyLens:{...lens('ShinyLens'),resetReader(){readerResets++},interruptReader(){readerInterrupts++}},
  MarketLens:lens('MarketLens'),
  BoxLens:lens('BoxLens'),
  Journey:lens('Journey'),
  BreedingLens:lens('BreedingLens')
 })
 for(const name of ['battle-capture.js','vision.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),ctx,{filename:name})
 const run=code=>vm.runInContext(code,ctx)
 const event=(name,target)=>listeners[name].forEach(handler=>handler({target}))
 const click=key=>event('click',{closest:()=>({dataset:{vision:key}})})
 const change=(id,value)=>{fields[id].value=value;event('change',fields[id])}
 const input=(id,value)=>{fields[id].value=value;event('input',fields[id])}
 const calibrate=rect=>rect.forEach((n,i)=>fields['pvRegion'+i].valueAsNumber=n)
 const reply=async(index,status,text='')=>{
  requests[index].respond({status,texts:status==='ok'?[text]:[]})
  await new Promise(resolve=>setImmediate(resolve))
 }
 const tick=()=>{
  const next=[...timers.entries()].find(([,x])=>x.ms===4000)
  assert(next,'repeated scan should use the selected interval')
  timers.delete(next[0])
  next[1].fn()
 }
 return {ctx,run,fields,click,change,input,calibrate,timers,requests,imports,screens,writes,reply,tick,windowListeners,get readerResets(){return readerResets},get readerInterrupts(){return readerInterrupts}}
}

async function check(){
 const f=fixtures(true,{kind:'market',period:4000,language:'auto',regions:{market:[11,12,30,40]},running:true})
 const {ctx,run,fields,requests,writes,click,change,input,calibrate,tick,reply,imports}=f
 assert.match(run('PulseVision.view()'),/GTL listings/)
 assert.match(run('PulseVision.view()'),/value="11"/)
 assert.equal(run('PulseVision.running'),false)
 assert.equal(requests.length,0,'restored scan settings should never opt in to capture')

 calibrate([0,0,100,100])
 click('once')
 assert.equal(requests.length,0)
 assert.match(fields.pvNotice.textContent,/whole percentages/)
 calibrate([11,12,30,40])

 run("PokeWindowReader.acquire('battle')")
 click('once')
 assert.equal(requests.length,0)
 assert.match(fields.pvNotice.textContent,/Stop BattleLens/)
 run("PokeWindowReader.release('battle')")

 click('once')
 assert.equal(requests.length,1)
 assert.equal(requests[0].url,'./battle/poll')
 assert.equal(requests[0].options.headers['X-PokePulse-Battle'],'vision-en|1100,1200,3000,4000')
 assert.equal(requests[0].options.credentials,'omit')
 await reply(0,'ok','Leppa Berry $1,250 <b>')
 assert.equal(run('PulseVision.running'),false)
 assert.equal(imports.length,0,'captured text should not import itself')
 assert.match(run('PulseVision.view()'),/&lt;b&gt;/)
 input('pvDraft','Leppa Berry | 1250 | 3')
 click('import')
 assert.deepEqual(imports.at(-1),{name:'MarketLens',text:'Leppa Berry | 1250 | 3',kind:'market',automatic:false})
 assert.deepEqual(f.screens,['MarketLens'])
 assert.deepEqual(writes[0],{kind:'market',period:4000,language:'auto',regions:{market:[11,12,30,40]}})

 ctx.go('PulseVision')
 change('pvKind','summary')
 calibrate([12,13,20,25])
 click('review')
 await reply(1,'ok','Breloom')
 input('pvDraft','unrecognized')
 tick()
 await reply(2,'ok','Pikachu')
 assert.equal(fields.pvDraft.value,'unrecognized','an edited draft must survive the next scan')
 click('import')
 assert.match(fields.pvNotice.textContent,/No usable data/)
 click('latest')
 assert.equal(fields.pvDraft.value,'Pikachu')
 tick()
 ctx.go('Journey')
 assert.equal(run('PulseVision.running'),false,'leaving the tab must stop scheduled review')
 assert.equal(requests[3].options.signal.aborted,true)
 await reply(3,'ok','Stale response')
 assert.equal(f.timers.size,0)
 ctx.go('PulseVision')
 assert.match(run('PulseVision.view()'),/Pikachu/)
 assert.doesNotMatch(run('PulseVision.view()'),/Stale response/)

 change('pvKind','wild')
 ctx.state.language='es'
 calibrate([5,70,42,25])
 assert.match(run('PulseVision.view()'),/Iniciar conteo automático/)
 click('wild')
 assert.equal(f.readerResets,1)
 assert.equal(requests[4].options.headers['X-PokePulse-Battle'],'vision-es|500,7000,4200,2500')
 await reply(4,'ok','Zubat salvaje')
 ctx.go('Journey')
 assert.equal(run('PulseVision.running'),true)
 tick()
 await reply(5,'minimized')
 assert.equal(imports.at(-1).text,'Zubat salvaje')
 assert.equal(f.readerInterrupts,1,'a missed capture breaks consecutive matching readings')
 tick()
 await reply(6,'ok','')
 assert.deepEqual(imports.at(-1),{name:'ShinyLens',text:'',kind:'wild',automatic:true})
 f.windowListeners.pagehide()
 assert.equal(run('PulseVision.running'),false)
 assert.equal(f.timers.size,0)
 assert.equal(run("PokeWindowReader.acquire('battle')"),true)

 const web=fixtures(false)
 assert.doesNotMatch(web.run('PulseVision.view()'),/Scan once/)
 assert.match(web.run('PulseVision.view()'),/paste text/)
 click('clear')
 for(const [kind,name] of [['wild','ShinyLens'],['box','BoxLens'],['summary','BoxLens'],['party','BoxLens'],['town','Journey'],['breeding','BreedingLens']]){
  web.ctx.go('PulseVision')
  web.change('pvKind',kind)
  web.input('pvDraft','manually reviewed data')
  web.click('import')
  assert.deepEqual(web.imports.at(-1),{name,text:'manually reviewed data',kind,automatic:false})
 }
 assert.equal(web.requests.length,0)

 const retry=fixtures(true,{kind:'market',regions:{market:[11,12,30,40]}})
 retry.calibrate([11,12,30,40])
 retry.click('once')
 await retry.reply(0,'ok','old listing')
 retry.click('once')
 await retry.reply(1,'no-window')
 assert.doesNotMatch(retry.run('PulseVision.view()'),/old listing/,'a failed new scan must not offer an older unedited result')
 retry.input('pvDraft','manually checked listing')
 retry.click('once')
 await retry.reply(2,'no-window')
 assert.match(retry.run('PulseVision.view()'),/manually checked listing/,'a failed scan must preserve manual edits')
 retry.click('clear')
 retry.click('once')
 await retry.reply(3,'ok','new listing')
 assert.match(retry.run('PulseVision.view()'),/new listing/,'a new scan after clearing the draft should populate it')

 retry.change('pvKind','summary')
 retry.input('pvDraft','before profile restore')
 retry.ctx.go('Journey')
 retry.ctx.state.v2={vision:{kind:'town',regions:{town:[8,9,10,11]}}}
 retry.ctx.go('PulseVision')
 const restored=retry.run('PulseVision.view()')
 assert.match(restored,/value="town" selected/)
 assert.match(restored,/id="pvRegion0" type="number" value="8"/)
 assert.doesNotMatch(restored,/before profile restore/)
 console.log('PulseVision consent, calibration, window-only request, scan lifecycle, bilingual review and Lens routing passed')
}
check().catch(error=>{console.error(error);process.exitCode=1})
