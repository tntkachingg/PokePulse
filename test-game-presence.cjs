// Synthetic game text and a fake launcher only. Never open a Discord account.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const src=['base','places-kanto-johto','places-hoenn-sinnoh','places-unova','places','journey','discord','game-presence'].map(f=>read(f+'.js')).join('\n')+
 '\n'+read('battle-capture.js').split('// Tracking is per-session')[0]+
 '\nfunction helpText(a,b){return state.language==="es"?b:a}function translate(s){return s}P=[];I=[];Places.init();state.v2={};page="Settings";'
const settled=()=>new Promise(r=>setImmediate(r))
function fixture(prefs=new Map(),viaLauncher=true){
 let clock=Math.max(1800000000000,JSON.parse(prefs.get('pokepulse-last-story')||'{}').at||0),tid=0
 const timers=new Map(),nodes={gpQuickStop:{}},scans=[],sent=[],events={},win={},responses=[]
 const listen=(map)=>(k,fn)=>(map[k]??=[]).push(fn)
 const ctx=vm.createContext({
  viaLauncher,AbortController,console,Date:class extends Date{static now(){return clock}},
  window:{addEventListener:listen(win)},document:{getElementById:id=>nodes[id]||null,addEventListener:listen(events)},
  localStorage:{getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)},
  crypto:{getRandomValues:a=>a.fill(1)},setInterval(){},setTimeout:(fn,ms)=>{timers.set(++tid,{fn,at:clock+ms});return tid},clearTimeout:i=>timers.delete(i),
  fetch:async(url,o)=>{
   if(url==='./battle/poll'){
    scans.push(o.headers['X-PokePulse-Battle'])
    const data=responses.shift()||{status:'no-window'}
    return {ok:true,json:async()=>await data}
   }
   assert.match(url,/^\.\/discord\/[a-f0-9]{24}\/[a-zA-Z0-9.-]+$/)
   sent.push(url.split('/').at(-1))
   return {ok:true,text:async()=>'active'}
  }
 })
 const run=s=>vm.runInContext(s,ctx)
 run(src)
 const html=run('GamePresence.view()')
 for(const [,id] of html.matchAll(/id="(gp[-\w]+)"/g))nodes[id]={id,dataset:{}}
 const go=async(ms)=>{
  const end=clock+ms
  await settled()
  while(true){
   const next=[...timers.entries()].sort((a,b)=>a[1].at-b[1].at)[0]
   if(!next||next[1].at>end)break
   clock=next[1].at;timers.delete(next[0]);next[1].fn();await settled()
  }
  clock=end
 }
 const ev=(type,id,extra={})=>events[type].at(-1)({target:{id,...extra}})
 const change=(id,checked)=>ev('change',id,{checked})
 const click=id=>ev('click',id)
 const frame=(...texts)=>responses.push({status:'ok',texts})
 return {go,run,nodes,scans,sent,click,change,frame,responses,win,ev,prefs}
}
async function test(){
 const a=fixture()
 const catalog=JSON.parse(a.run('JSON.stringify({activities:GamePresence.activities,places:Object.fromEntries(Places.list().map(p=>[p.id,p.name+" · "+p.region]))})'))
 const file='presence-catalog.json'
 if(process.argv.includes('--generate'))fs.writeFileSync(__dirname+'/'+file,JSON.stringify(catalog,null,2)+'\n')
 assert.deepEqual(JSON.parse(read(file)),catalog)
 assert.equal(Object.keys(catalog.places).length,445)
 for(const [id,name] of Object.entries(catalog.places)){
  assert.match(id,/^[A-Za-z0-9-]+$/)
  assert.ok(name.length<100)
  assert.equal(a.run('GamePresence.describe("live.wild.'+id+'")[1]'),name)
 }
 const find=(s,r='')=>a.run('GamePresence.locate('+JSON.stringify(s)+','+JSON.stringify(r)+')?.id')
 assert.equal(find('Route 12'),undefined)
 assert.equal(find('Route 12','Kanto'),'Kanto-route12')
 assert.equal(find('Ruta 012, Teselia','Kanto'),'Unova-route12')
 assert.equal(find('Kanto\nRoute 12\nUnova'),undefined)
 assert.equal(find('Ciudad Plateada'),'Kanto-pewtercity')
 assert.equal(find('Pewter Gym'),'Kanto-pewtercity')
 assert.equal(find('Gimnasio de Ciudad Plateada'),'Kanto-pewtercity')
 assert.equal(a.run("Journey.storyAt(Places.get('Kanto-pewtercity'),'Pewter Gym')"),'gym0')
 assert.equal(a.run("Journey.storyAt(Places.get('Kanto-pewtercity'),'Gym Leader Misty')"),null)
 assert.equal(a.run("Journey.storyAt(Places.get('Kanto-pewtercity'),'[Global] Gym Leader Brock')"),null)
 assert.equal(find('Pallet Town\nPewter City'),undefined)
 assert.equal(find('[Trade] Ari: Route 12','Kanto'),undefined)
 const activity=(s,hunt=false)=>a.run('GamePresence.classify('+JSON.stringify(s)+',null,'+hunt+')')
 for(const [input,value] of [
  ['Wild Pidgey appeared!','wild'],['¡Ha aparecido un Rattata salvaje!','wild'],['Elite Four Lorelei\nFight Bag Pokémon Run','league'],
  ['Turn 5','battle'],['Ranked Battle','pvp'],['Trainer Ben would like to battle!','trainer'],['Global Trade Link','market'],
  ['Box 4\nParty','box'],['Guardería Pokémon','breed'],['Pokémon Summary','summary'],['Oh! A bite!','fish'],
  ['[Global] MyUser: Global Trade Link','play'],['Whisper: Ranked Battle','play'],['whatever','play']
 ])assert.equal(activity(input),value,input)
 assert.equal(activity('Wild Pidgey appeared!',true),'hunt')
 for(const lang of ['en','es','pt-BR','it','de','fr','zh-CN']){
  const html=a.run('state.language="'+lang+'"; GamePresence.view()')
  assert(!html.includes('undefined'));assert.equal(html.match(/type="number"/g).length,12)
 }
 a.run('state.language="en";startDiscord()');await a.go(3000)
 assert.equal(a.scans.length,0)
 a.frame('Kanto Route 12','A wild Pikachu appeared!','');a.frame('Kanto Route 12','A wild Pikachu appeared!','')
 a.click('gpTrial');await a.go(2100)
 assert.equal(a.nodes.gpDetails.textContent,'Battling a wild Pokémon')
 assert.equal(a.nodes.gpState.textContent,'Route 12 · Kanto')
 assert.deepEqual(a.sent,[]);assert.equal(a.prefs.size,0)
 await a.go(28000);const limit=a.scans.length;await a.go(4000);assert.equal(a.scans.length,limit)
 a.click('gpTrial');a.run('page="Journey";GamePresence.reconcile()');await a.go(100)
 assert.equal(a.nodes.gpStatus.textContent,'Reader off')
 a.run('page="Settings"; toggleDiscord(true)');await settled()
 a.frame('Ranked Battle','');a.frame('Ranked Battle','');a.change('gpActivity',true)
 await a.go(200)
 assert.equal(a.run('GamePresence.code()'),'live.play')
 await a.go(2000);assert.equal(a.sent.at(-1),'live.pvp')
 assert.match(a.scans.at(-1),/^live2-en\|/);assert(!a.scans.at(-1).includes('0,0,3800,1400'))
 const sample=()=>a.frame('Route 12, Kanto','A wild Pikachu appeared!\n[Trade] Ari: password','')
 sample();sample();a.change('gpLocation',true);await a.go(2100)
 assert.equal(a.sent.at(-1),'live.wild.Kanto-route12')
 assert(!JSON.stringify([a.sent,[...a.prefs]]).match(/Pikachu|Ari|Trade|password/))
 a.frame('','','');await a.go(2000);assert.equal(a.sent.at(-1),'live.play')
 for(const status of ['minimized','ambiguous','ocr-unavailable','capture-unavailable','busy','no-window','bogus']){
  a.responses.push({status});await a.go(2000);assert.equal(a.sent.at(-1),'general')
 }
 a.frame('Pewter City');a.frame('Pewter City');a.change('gpActivity',false);await a.go(2100)
 assert.match(a.scans.at(-1),/^live1-en\|0,0,3800,1400$/)
 assert.equal(a.sent.at(-1),'live.play.Kanto-pewtercity')
 let release
 a.responses.push(new Promise(resolve=>release=resolve));await a.go(2000)
 a.change('gpLocation',false);release({status:'ok',texts:['Pallet Town']});await settled()
 assert.equal(a.sent.at(-1),'settings');assert.equal(a.run('GamePresence.code()'),'')
 a.run('toggleDiscord(false)');await settled();assert.equal(a.sent.at(-1),'off')
 const n=a.sent.length
 const gym=()=>a.frame('Pewter City','Gym Leader Brock sent out Geodude!','')
 gym();gym();a.change('gpStory',true);await a.go(2100)
 assert.equal(a.sent.length,n)
 assert.equal(a.nodes.gpQuickStop.hidden,false)
 assert.equal(a.nodes.gpQuickStop.textContent,'OCR')
 assert.match(a.run('GamePresence.storySlot()'),/Gym challenge · Brock/)
 assert.equal(a.run('state.v2.journey'),undefined)
 const saved=JSON.parse(a.prefs.get('pokepulse-last-story'))
 assert.deepEqual(Object.keys(saved).sort(),['at','place','stage'])
 assert.equal(saved.stage,'gym0');assert.equal(saved.place,'Kanto-pewtercity')
 assert(!JSON.stringify([...a.prefs]).includes('Geodude'))
 const b=fixture(new Map(a.prefs))
 assert.match(b.run('GamePresence.storySlot()'),/Pewter City/)
 b.run('state.v2.journey={progress:{Kanto:{badges:{0:true}}}}')
 assert(!b.run('GamePresence.storySlot()').includes('Brock'))
 a.frame('Pallet Town','Global Trade Link','');await a.go(2000)
 assert.match(a.run('GamePresence.storySlot()'),/Brock/)
 a.click('gpForget');gym();gym();await a.go(4000)
 assert(!a.prefs.has('pokepulse-last-story'))
 a.frame("Professor Oak's Lab",'','');a.frame("Professor Oak's Lab",'','');await a.go(4000)
 assert.equal(JSON.parse(a.prefs.get('pokepulse-last-story')).stage,'parcel')
 a.click('gpQuickStop');await a.go(100)
 assert.equal(a.nodes.gpQuickStop.hidden,true)
 assert.equal(a.nodes.gpStatus.textContent,'Reader off')
 a.run('PokeWindowReader.acquire("vision"); toggleDiscord(true)');a.change('gpActivity',true)
 a.frame('Lens only','Wild Rattata appeared!','')
 const result=await a.run('PokeWindowReader.read("vision","es",[[0,0,20,20]])')
 assert.deepEqual([...result.texts],['Lens only']);assert.match(a.scans.at(-1),/^live2-vision-es\|/)
 await a.go(2000)
 a.run('PokeWindowReader.release("vision");PokeWindowReader.acquire("battle")')
 a.frame('Move text','Wild Rattata appeared!','')
 assert.equal((await a.run('PokeWindowReader.read("battle","en",[[4,65,45,35]])')).texts.length,1)
 assert.match(a.scans.at(-1),/^live2-en\|/);await a.go(10000)
 assert.equal(a.run('GamePresence.code()'),'general')
 a.run('state.v2.privatePresence=true;GamePresence.masterOff();syncDiscord(true)');await settled()
 assert.equal(a.sent.at(-1),'general')
 a.win.pagehide.forEach(fn=>fn());await settled();assert.equal(a.sent.at(-1),'close')
 // Story tracking requests local location OCR but cannot leak it in activity-only mode.
 const privateStory=fixture()
 privateStory.run('startDiscord();toggleDiscord(true)');await settled()
 privateStory.change('gpStory',true);await settled()
 for(let i=0;i<2;i++)privateStory.frame('Pewter City','Fight Bag Pokémon Run','Gym Leader Brock')
 privateStory.change('gpActivity',true);await privateStory.go(2100)
 assert.equal(privateStory.sent.at(-1),'live.trainer')
 assert(!privateStory.sent.some(x=>x.includes('pewter')))
 assert.match(privateStory.run('GamePresence.storySlot()'),/Brock/)
 privateStory.run('toggleDiscord(false)');await settled()
 assert.equal(privateStory.sent.at(-1),'off')
 assert.equal(privateStory.nodes.gpQuickStop.textContent,'OCR')
 privateStory.click('gpStop')
 const c=fixture(new Map(a.prefs),false)
 c.run('startDiscord()');c.click('gpTrial');c.change('gpStory',true);await c.go(5000);assert.equal(c.scans.length,0)
 console.log('Live activity passed · catalog, privacy, confidence, stale and delayed frames, seven languages, 30s trial, story, Lens coordination and shutdown')
}
test().catch(e=>{console.error(e);process.exitCode=1})

