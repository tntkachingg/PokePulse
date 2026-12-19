// Exercise the same bundled HTML, globals and actions as the Windows page.
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/PokePulse.html','utf8')
const data=html.split('id="payload">')[1].split('</script>')[0]
const js=html.split('<script>')[1].split('</script>')[0]
const fields={payload:{textContent:data,remove(){}}},prefs=new Map()
const document={body:{},documentElement:{style:{setProperty(){}}},addEventListener(){},getElementById:id=>fields[id]||null}
const localStorage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)}
const window={scrollTo(){},URL},setInterval=()=>0,setTimeout=()=>0,confirm=()=>true
let requests=0
const fetch=async()=>{requests++;throw Error('Unexpected network request')}
for(const id of ['view','side','bar','modal','moves','species','search','suggest','toast']){
 fields[id]={value:'',innerHTML:'',open:false,showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return []}}
}

const check=async()=>{
 await start()
 assert.equal(appVersion,'V2.2.1')
 assert.equal(uiKeys.length,2110)
 assert.equal(Object.keys(uiPacks).length,5)
 const all=['en','es','pt-BR','fr','de','it','zh-CN']
 assert.deepEqual(Object.keys(uiLanguages),all)
 assert.equal(languageCode('__proto__'),'en')
 assert.equal(languageCode({}),'en')
 const box=fields.tutorial={open:false,showModal(){this.open=true},close(){this.open=false},replaceChildren(){this.innerHTML=''}}
 fields.tourNext=fields.tourLang={focus(){}}
 document.querySelector=()=>null
 document.body.classList={toggle(){}}
 showTour()
 assert.equal(box.open,true)
 let count=0
 for(const code of all){
  guideChange('tourLang',code)
  assert.equal(state.language,code)
  assert.equal(box.lang,code)
  assert.equal(extraRows[code].length,65)
  assert(extraRows[code].every(v=>typeof v==='string'&&v.trim()&&!v.includes('<')))
  if(uiPacks[code]){
   assert.equal(Object.keys(uiPacks[code]).length,2110,code)
   assert(uiKeys.every(k=>typeof uiPacks[code][k]==='string'&&uiPacks[code][k].trim()),code)
   assert.notEqual(translate('Settings'),'Settings',code)
  }
  for(const name of tourNames){
   guideChange('tourGuide',name)
   assert.equal(tourBook,name)
   for(const [i,step] of tourPages(name).entries()){
    guideChange('tourChapter',String(i))
    assert.equal(tourStep,i)
    for(const pair of [step.heading,step.body]){
     if(uiPacks[code])assert(Object.hasOwn(uiPacks[code],pair[0]),code+' '+pair[0])
     const value=uiPair(...pair)
     assert(box.innerHTML.includes(value))
    }
    count++
   }
  }
  assert.equal(JSON.parse(prefs.get(profileKey)).language,code)
  assert.equal((languageSelect('language').match(/<option /g)||[]).length,7)
  assert.equal((SoundDesk.view().match(/data-effect=/g)||[]).length,16)
  assert(SoundDesk.view().includes(uiExtra('Master volume')))
 }
 assert.equal(count,427)
 endTour()
 act('switchLanguage')
 assert.equal((fields.modal.innerHTML.match(/data-act="chooseLanguage:/g)||[]).length,7)
 act('chooseLanguage:fr')
 assert.equal(state.language,'fr')
 assert.equal(document.documentElement.lang,'fr')
 const s=SoundDesk.clean()
 assert.equal(s.enabled,false)
 assert.equal(SoundDesk.keys.length,16)
 assert.equal(SoundDesk.gain('shiny',false,s),0)
 assert(SoundDesk.gain('timer',true,s)>0)
 s.enabled=true;s.master=50;s.muted=true
 s.events.battle.volume=40
 assert.equal(SoundDesk.gain('battle',false,s),.2)
 document.hidden=true
 assert.equal(SoundDesk.gain('battle',false,s),0)
 assert(SoundDesk.gain('shiny',false,s)>0)
 s.alerts=false
 assert.equal(SoundDesk.gain('shiny',false,s),0)
 document.hidden=false
 s.events.shiny.on=false
 assert.equal(SoundDesk.gain('shiny',false,s),0)
 assert.deepEqual(SoundDesk.clean({enabled:1,master:-1,events:{timer:{volume:NaN,effect:999}}}),SoundDesk.clean())
 for(let k=0;k<7;k++)for(const rate of [44100,48000]){
  const samples=SoundDesk.sample(k,rate)
  assert(samples.length>rate*.03&&samples.length<rate*.26)
  assert(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<1))
  assert(samples.some(x=>Math.abs(x)>.6))
 }
 state.v2.sounds=s;state.team=[25];state.name='Alice';state.language='de';state.timers=[{name:'Rematch',until:Date.now()+999999}]
 save()
 const bob='abcdef0123456789'
 prefs.set(profileIndex,JSON.stringify({ids:['',bob],active:''}))
 prefs.set('project065-v1-'+bob,JSON.stringify({name:'Bob',language:'it',team:[445]}))
 prefs.set('pokepulse-battle-history-v1',JSON.stringify([{started:1000,ended:3000,turn:1,mode:'PvP',teams:[[],[]],outcome:'win'}]))
 const backup=Transfer.exportData()
 assert.equal(backup.profiles.length,2)
 assert.equal(backup.profiles[0].data.v2.sounds.master,50)
 const original=prefs.get(profileKey)
 assert(Transfer.importData(backup))
 const next=readCharacters()
 assert.equal(next.ids.length,4)
 assert.equal(next.active,next.ids[2])
 assert.equal(prefs.get(profileKey),original)
 const copy=JSON.parse(prefs.get('project065-v1-'+next.active))
 assert.equal(copy.language,'de')
 assert.equal(copy.timers[0].name,'Rematch')
 assert.deepEqual(copy.team,[25])
 assert.deepEqual(copy.v2.sounds,s)
 assert.equal(copy.desktopAlerts,false)
 assert.equal(JSON.parse(prefs.get('pokepulse-battle-history-v1-'+next.active))[0].outcome,'win')
 assert.throws(()=>BHistory.transfer([{turn:-1}]))
 assert.equal(JSON.parse(prefs.get('project065-v1-'+next.ids[3])).language,'it')
 assert.throws(()=>Transfer.importData({pokePulseCharacters:1,profiles:[{data:{name:'X',team:[999999]}}]}))
 const snapshot=new Map(prefs)
 const store=localStorage.setItem
 let writes=0
 localStorage.setItem=(k,v)=>{if(++writes===2)throw Error('quota');store(k,v)}
 assert.throws(()=>Transfer.importData(backup))
 assert.deepEqual(prefs,snapshot)
 localStorage.setItem=store
 assert(Transfer.importData({pokepulse:1,data:backup.profiles[0].data}))
 assert.equal(requests,0)
 console.log('Desktop UI passed 427 localized tutorial chapters, 16 sound events, volume, mute, effect bounds, single and multi-character transfers, rollback and storage checks')
}
eval(js.slice(0,js.lastIndexOf('start().then'))+';('+check.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
