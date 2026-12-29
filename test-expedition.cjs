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
 state.ignoreHelp=true
 // All runs are in memory. No live profile, clipboard or launcher access.
 const e=Expedition,zero=()=>[0,0,0,0,0,0]
 const named=(id,moves=[])=>({id,moves,level:50,nature:'Hardy',ability:'',iv:[31,31,31,31,31,31],ev:zero(),item:''})
 const entry=(m,id)=>({id:'entry-'+id,species:m.id,level:m.level,nature:m.nature,moves:m.moves.map(mid=>V[mid].n),ability:m.ability,ivs:m.iv,evs:m.ev,item:'',name:'Trial',box:'PC'})
 const first=named(445,[89]),second=named(227,[355])
 const sample=PulseCode.encode([first,second])
 const alt=PulseCode.encode([second,first])
 const a=TeamReview.audit(named(11,[33,89]))
 assert(a.some(x=>x.label==='Tackle'&&x.value.includes('Caterpie')&&!x.review))
 assert(a.some(x=>x.label==='Earthquake'&&x.review))
 assert.equal(TeamReview.rate([first,second]).length,5)
 for(const p of P)for(const ability of p.a.slice(0,2).filter(a=>a!=='--')){
  assert(!TeamReview.audit({...named(p.id),ability}).find(r=>r.label==='Ability').review,p.n)
 }
 const matches=TeamReview.match([named(267),named(269)],[entry(named(265),1),entry(named(266),2)])
 assert.deepEqual(matches.map(x=>x.row.species),[266,265])
 const inventoryRow=entry(first,3)
 inventoryRow.level=49
 state.v2.box={entries:[inventoryRow]}
 state.team=[445,227]
 const original={teams:[{name:'Rain',folder:'OU',code:sample}],active:sample}
 state.v2.vault=Vault.clean(original)
 assert.throws(()=>Vault.clean({teams:[...original.teams,{name:'Another',code:sample+'\n'}]}))
 assert.throws(()=>Vault.clean({teams:[...original.teams,{name:'rain',code:alt}]}))
 const op=v=>act('vault:'+v)
 act('go:Team planner')
 await op('see:0')
 fields.vtName={value:'Rain'}
 fields.vtFolder={value:'<Doubles>'}
 await op('up:1')
 await op('save')
 assert.deepEqual(state.team,[227,445]);assert.equal(Vault.active()[0].id,227)
 assert.equal(state.v2.vault.teams[0].history[0].code,sample)
 assert.match(fields.view.innerHTML,/&lt;Doubles&gt;/)
 await op('history:0')
 await op('restore:0:0')
 assert.deepEqual(state.team,[445,227]);assert.equal(Vault.active()[0].id,445)
 await op('build');assert.match(fields.modal.innerHTML,/Lv\. 50/)
 await op('create')
 assert.equal(page,'BoxLens');assert.equal(BoxLens.summary().plans,2)
 assert.equal(BoxLens.summary().ready,0)
 state.v2.box.entries[0].level=50
 assert.equal(BoxLens.summary().ready,1)
 act('go:Team planner');await op('build');await op('create')
 assert.equal(BoxLens.summary().plans,2)
 act('go:DexLens')
 act('exp:catch:25');assert.equal(Journey.collection()[25],'caught')
 act('exp:catch:25');assert.equal(Journey.collection()[25],undefined)
 Journey.collection()[445]='ot'
 act('exp:sync');assert.equal(Journey.collection()[445],'ot')
 const ids=e.hunt(P.filter(p=>p.id===p.base),'Kanto').flatMap(s=>s.ids)
 assert.equal(ids.length,new Set(ids).size);assert(ids.length>0)
 assert(ids.every(id=>D[id].l.some(r=>r[0]==='Kanto')))
 const before=e.clean({})
 const checks=e.routeInfo(before)
 assert.equal(checks.list.length,42)
 assert.equal(new Set(checks.list.map(s=>s.region)).size,5)
 assert.equal(checks.swaps,4)
 act('go:RouteLens')
 act('exp:down:0');act('exp:skip:0')
 const ri=state.v2.expedition
 assert.deepEqual(ri.skip,[checks.list[1].id])
 const routeData=e.routeInfo({...ri,config:[5,8000,200,2]})
 assert.equal(routeData.minutes,41*5+4*2)
 assert.equal(routeData.net,41*7800)
 act('exp:win:0');assert(!e.routeInfo(ri).list[0].known)
 act('exp:win:1');assert(e.routeInfo(ri).list[1].blocked)
 assert.equal(e.routeInfo({...ri,hide:true}).active.length,40)
 const entryPlan=e.seed(first)
 entryPlan.to=[1,252,0,0,0,252]
 const cost=e.trainingMath(entryPlan)
 assert.equal(cost.need,156250);assert.equal(cost.steps[0].remainder,0)
 assert.equal(cost.steps[0].finishCount,1)
 for(const step of cost.steps){
  assert.equal(step.need,step.ko*step.gain+step.remainder+(step.finish?.value||0)*step.finishCount)
  if(step.singles)assert(!step.single.horde)
 }
 const together={battles:1,wins:{}}
 mergeGymProgress({battles:0},{battles:1,wins:{pewter:{battle:1,at:10}}},{battles:1},together)
 assert.equal(together.battles,2)
 assert.equal(together.wins.pewter.battle,2)
 assert.equal(mergeProfile(undefined,'caught','ot','v2.journey.dex.25'),'ot')
 const old=[{name:'First',code:'a'}],local=[{name:'Local',code:'b'},...old],remote=[{name:'Other',code:'c'},...old]
 assert.deepEqual(mergeSavedTeams(old,local,remote).map(r=>r.name),['Local','Other','First'])
 assert.throws(()=>mergeSavedTeams(old,[{name:'First',code:'b'}],[{name:'First',code:'c'}]))
 assert.deepEqual(mergeObservations([1],[1,2],[1,3]),[1,3,2])
 const reminder={name:'A',until:10},otherReminder={name:'B',until:12}
 assert.deepEqual(mergeTimers([reminder],[{...reminder,seen:true}],[reminder,otherReminder]),[{...reminder,seen:true},otherReminder])
 for(const region of regions){
  const plan=e.trainingMath({...entryPlan,size:1,region})
  assert(!plan.steps.some(s=>[s.pick,s.finish].some(x=>x&&/^(Safari Zone$|Great Marsh)/.test(x.name))))
 }
 const purchase={name:'Pearl',side:'buy',at:1,price:100,fee:0,quantity:1}
 const later={...purchase,name:'Star Piece',at:2}
 assert.deepEqual(mergeTrades([purchase],[],[purchase,later]),[later])
 assert.throws(()=>mergeProfile([purchase],[],[purchase,{...purchase,side:'sell'}],'v2.market.trades'))
 const thresholds=new Set()
 for(const p of P){
  let last=-1
  for(let i=1;i<=100;i++){const xp=e.exp(p.id,i);assert(Number.isSafeInteger(xp)&&xp>last,p.n+' '+i);last=xp}
  thresholds.add(last)
 }
 assert.equal(thresholds.size,6)
 assert.throws(()=>e.clean({training:{...entryPlan,start:100,target:100,progress:1}}))
 assert.throws(()=>e.clean({training:{...entryPlan,to:[252,252,252,0,0,0]}}))
 act('go:TrainingLens')
 act('exp:target:445')
 const backup=Pulse.backup()
 const restored=validatedCharacter(backup)
 assert.deepEqual(restored.v2.expedition,state.v2.expedition)
 assert.equal(restored.v2.journey.dex[445],'ot')
 assert.deepEqual(restored.v2.vault,state.v2.vault)
 const merged=mergeProfile(undefined,{...e.defaults(),training:entryPlan},{...e.defaults(),config:[1,500,200,0]},'v2.expedition')
 assert.deepEqual(merged.config,[1,500,200,0])
 assert.deepEqual(merged.training,entryPlan)
 for(const lang of ['en','es','pt-BR','fr','de','it','zh-CN']){
  state.language=lang
  for(const name of ['DexLens','TrainingLens','RouteLens','Team planner']){
   act('go:'+name)
   assert.doesNotMatch(fields.view.innerHTML,/undefined|NaN|\[object Object\]/)
   assert(discordSections[name])
  }
  assert(Pulse.search(translate('Settings')).some(x=>x[1]==='go:Settings'))
 }
 assert.notEqual(displayNorm('珍珠 lab'),displayNorm('紫晶 lab'))
 assert.equal(requests,0)
 console.log('Seven planning features, six growth curves, 667 forms, 42 stops, seven languages and restore checks passed')
}
eval(js.slice(0,js.lastIndexOf('start().then'))+';('+check.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
