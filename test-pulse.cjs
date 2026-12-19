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
 assert.equal(appVersion,'V2.3')
 assert.equal(page,'Dashboard')
 assert.equal(profileKey,'project065-v1')
 const groups=['Trainer','Explore','Lens Gallery','Resources','Toolkit']
 assert.deepEqual(Object.keys(navs),groups)
 assert.equal(navs['Lens Gallery'].BattleLens,'battle')
 assert.equal(navs.Explore.BattleLens,undefined)
 assert.equal(nav().split('data-act="go:BattleLens"').length,2)
 assert.deepEqual(Pulse.restoreData({collapsedNav:['Explore','Workshops','Lens Gallery']}).collapsedNav,['Explore','Lens Gallery'])
 assert.deepEqual(navClosed(['Workshops']),['Lens Gallery'])
 assert(!nav().includes('>Workshops<'))
 assert.match(nav(),/id="navPanel-LensGallery"[^>]*><button[^>]*data-act="go:BattleLens"/)
 const originalView=fields.view.innerHTML
 for(const [index,group] of groups.entries()){
  const button='navToggle-'+navGroupId(group),panel='navPanel-'+navGroupId(group)
  assert(nav().includes('data-act="navGroup:'+group+'" aria-expanded="true" aria-controls="'+panel+'"'))
  fields[button]={setAttribute(name,value){this[name]=value}}
  fields[panel]={hidden:false}
  act('navGroup:'+group)
  assert.equal(fields[button]['aria-expanded'],'false')
  assert.equal(fields[panel].hidden,true)
  assert(nav().includes('id="'+panel+'" hidden>'))
  assert.equal(fields.view.innerHTML,originalView)
  assert.deepEqual(JSON.parse(prefs.get(profileKey)).v2.collapsedNav,groups.slice(0,index+1))
 }
 assert.equal(trail.length,0)
 assert.equal(page,'Dashboard')
 const closedHTML=nav()
 assert.equal((closedHTML.match(/aria-expanded="false"/g)||[]).length,5)
 assert(closedHTML.includes('class="navtitle currentGroup"'))
 const footer=closedHTML.split('<div class="foot">')[1]
 assert(footer.includes('go:Settings')&&footer.includes('checkUpdates'))
 act('navGroup:__proto__')
 assert.deepEqual(Pulse.restoreData(Pulse.backup().data.v2).collapsedNav,groups)
 assert.deepEqual(Pulse.restoreData({collapsedNav:['Trainer','Trainer','bad',12]}).collapsedNav,['Trainer'])
 assert.deepEqual(Pulse.restoreData({collapsedNav:'Explore'}).collapsedNav,[])
 state.language='es'
 assert.deepEqual(groups.map(translate),['Entrenador','Explorar','Galería Lens','Recursos','Herramientas'])
 render()
 assert.equal((fields.side.innerHTML.match(/aria-expanded="false"/g)||[]).length,5)
 state.language='en'
 for(const group of [...groups].reverse()){
  act('navGroup:'+group)
  assert.equal(fields['navToggle-'+navGroupId(group)]['aria-expanded'],'true')
  assert.equal(fields['navPanel-'+navGroupId(group)].hidden,false)
 }
 assert.deepEqual(state.v2.collapsedNav,[])
 assert.equal((nav().match(/aria-expanded="true"/g)||[]).length,5)
 console.log('All five sidebar groups passed independent collapse, persistence, active view, accessibility, footer, backup and language checks')
 assert.equal(PulseVision.running,false)
 assert.equal(ShinyLens.odds({charm:0}),30000)
 assert.equal(ShinyLens.odds({donor:true,charm:0}),27000)
 assert.equal(ShinyLens.odds({donor:true,charm:100},10),24300)
 assert.equal(ShinyLens.odds({donor:false,charm:100},150),30000)
 ShinyLens.resetReader()
 const wild=text=>ShinyLens.ingest(text,'wild',true)
 assert(!wild('A wild Pikachu appeared!'))
 assert(wild('A wild Pikachu appeared!'))
 assert(!wild('A wild Pikachu appeared!'))
 assert(!wild('Pikachu used Thunderbolt'))
 assert(!wild('A wild Pikachu appeared!'))
 assert.equal(ShinyLens.summary().count,1)
 assert.equal(ShinyLens.summary().pp,20)
 wild('');wild('')
 const group='Wild Rattata x5'
 wild(group);assert(wild(group))
 assert.equal(ShinyLens.summary().count,6)
 assert.equal(ShinyLens.summary().pp,15)
 assert.equal(state.v2.shiny.hunt.counts[19],5)
 assert(Math.abs(ShinyLens.summary().probability-100*(1-(1-1/30000)**6))<1e-9)
 ShinyLens.undo()
 assert.equal(ShinyLens.summary().count,1)
 assert.equal(ShinyLens.summary().pp,20)
 assert.equal(ShinyLens.parse('Apareció un Pikachu variocolor salvaje').marker,true)
 assert.deepEqual(ShinyLens.parse('Pidgey Lv 4\nPidgey Lv 5\nRattata Lv 5').ids,[16,16,19])
 assert.equal(ShinyLens.parse('A wild horde of Pikachu appeared').reliable,false)
 ShinyLens.finish()
 assert.equal(ShinyLens.summary().count,0)
 assert.equal(state.v2.shiny.history[0].total,1)
 assert.equal(Journey.ingest('Route 1','town'),false)
 assert(Journey.ingest('Kanto Route 12','town'))
 act('mapFocus:'+Places.find('Kanto','Route 12').id)
 assert.equal(page,'Journey')
 assert.equal(Journey.summary().destination.region,'Kanto')
 act('jump:Journey:hidden')
 assert.equal(state.v2.journey.section,'hidden')
 act('jump:MarketLens:profit')
 assert.match(fields.view.innerHTML,/Profit/)
 assert.equal(MarketLens.ingest('Leppa Berry | 1,250 | 3','market'),true)
 assert.equal(MarketLens.summary().observations,0)
 assert.equal(BoxLens.ingest('Pikachu Lv. 25','party'),true)
 assert.equal(BoxLens.inventory().length,0)
 assert.equal(state.team.length,0)
 act('boxPlan:445:0')
 assert.equal(page,'BoxLens')
 assert.equal(BoxLens.summary().plans,1)
 assert.equal(BreedingLens.summary().ivCount,5)
 assert(BreedingLens.ingest('Gible | F | Jolly | 31/31/20/14/31/31 | HA | Thrash','breeding'))
 assert.equal(BreedingLens.summary().breeders,0)
 act('go:Dashboard')
 Pulse.action('right:0')
 assert.equal(state.v2.home.order[0],'ShinyLens')
 assert.equal(Pulse.search('GPS')[0][1],'jump:Journey:map')
 const data=Pulse.backup()
 assert.equal(data.data.desktopAlerts,false)
 const safe=Pulse.restoreData(data.data.v2)
 Pulse.checkImport({v2:safe})
 assert.equal(safe.shiny.history[0].total,1)
 assert.equal(safe.box.plans.length,1)
 assert.throws(()=>Pulse.restoreData({shiny:{hunt:{target:-9}}}))
 assert.equal(PulseVision.running,false)
 let action=false
 Pulse.shortcut({altKey:true,key:'3',target:{tagName:'DIV'},preventDefault(){action=true}})
 assert(action);assert.equal(page,'ShinyLens')
 assert(!Pulse.shortcut({altKey:true,key:'3',target:{tagName:'INPUT'}}))
 for(const language of ['es','en']){
  state.language=language
  for(const name of ['Dashboard','ShinyLens','Journey','BoxLens','MarketLens','BreedingLens','PulseVision','Settings']){
   act('go:'+name)
   assert.doesNotMatch(fields.view.innerHTML,/\bundefined\b|\bNaN\b|\[object Object\]/,name)
  }
 }
 assert.equal(requests,0)
 console.log('V2.3 integrated dashboard, Vision handoffs, map, profiles, backups, shiny encounters, PP, localization and search passed')
}
eval(js.slice(0,js.lastIndexOf('start().then'))+';('+check.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
