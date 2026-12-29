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
 for(const p of P){
  state.team=[p.id]
  const a=Vault.current()
  const code=PulseCode.encode(a)
  assert.deepEqual(PulseCode.decode(code),a,p.n)
  assert.deepEqual(PulseCode.parse(PulseCode.show(a)),a,p.n)
 }
 state.team=[445,227,130,29,32,660]
 state.name='Test Trainer 435';state.notes={secret:'PRIVATE-NOTE'}
 const a=Vault.current()
 a[0].item='Life Orb';a[0].ability='Rough Skin';a[0].iv=[1,31,0,20,30,31];a[0].level=75
 a[0].moves=[337,89];a[0].ev=[4,252,0,0,0,252]
 a[1].item='Poké Ball';a[1].moves=[];a[2].ability=''
 const code=PulseCode.encode(a)
 assert.match(code,/^PP-T1-[A-Za-z0-9_-]+$/)
 assert.equal(PulseCode.encode(PulseCode.parse(PulseCode.show(a))),code)
 assert.deepEqual(PulseCode.decode(' '+code.slice(0,40)+'\n'+code.slice(40)),a)
 assert(code.length<360)
 assert(!Buffer.from(code.slice(6),'base64url').toString().includes('PRIVATE-NOTE'))
 for(let i=0;i<code.length;i++){
  const wrong=code.slice(0,i)+(code[i]==='a'?'b':'a')+code.slice(i+1)
  assert.throws(()=>PulseCode.parse(wrong))
 }
 for(const invalid of ['',code.slice(0,-3),code+'AA','PP-T9-a','<img src=x>', 'Garchomp\nEVs: 512 Atk', 'Garchomp\nFoo: xyz','Garchomp\n- Earthquake\n- Earthquake','Garchomp\n\nGarchomp'])assert.throws(()=>PulseCode.parse(invalid))
 assert.throws(()=>PulseCode.encode([{...a[0],ev:Array(6).fill(252)}]))
 assert.throws(()=>PulseCode.encode([{...a[0],item:'<img>'}]))
 assert.throws(()=>PulseCode.encode(a.concat(a[0])))
 assert.equal(PulseCode.parse('Chomp (Garchomp) (M) @ Life Orb\nAbility: Rough Skin\nJolly Nature\n- Earthquake')[0].id,445)
 state.team=[25];act('go:Team planner')
 assert.match(fields.view.innerHTML,/Team Vault/)
 const action=cmd=>act('vault:'+cmd)
 await action('import')
 fields.vtInput={value:code}
 await action('parse')
 assert.deepEqual(state.team,[25])
 assert.match(fields.modal.innerHTML,/Life Orb/)
 fields.vtName={value:'Fast <team>'}
 await action('save')
 assert.equal(state.v2.vault.teams.length,1)
 assert.match(fields.view.innerHTML,/Fast &lt;team&gt;/)
 assert.deepEqual(state.team,[25])
 await action('load:0')
 assert.deepEqual(Vault.active(),a)
 const lineup=BCore.planned(BCore.create()).teams[0]
 assert.equal(lineup[0].level,75);assert.equal(lineup[0].item,'Life Orb')
 assert.deepEqual(lineup[0].moves.map(x=>x.id),a[0].moves)
 assert.deepEqual(lineup[0].iv,a[0].iv)
 lineup[0].iv[0]=31;assert.equal(Vault.active()[0].iv[0],1)
 act('add:660')
 assert.equal(Vault.active().length,5)
 assert.equal(Vault.active()[0].level,75)
 act('add:660')
 assert.equal(Vault.active()[1].item,'Life Orb')
 await action('load:0')
 act('vaultPlan:445')
 assert.equal(page,'BoxLens')
 assert.match(fields.view.innerHTML,/Development plan/)
 assert.match(fields.view.innerHTML,/1 \/ 31 \/ 0 \/ 20 \/ 30 \/ 31/)
 for(const [i,n] of [5000,2200,1500,0].entries())fields['vtCost'+i]={value:String(n),reportValidity:()=>true}
 act('project:cost')
 assert.deepEqual(state.v2.box.plans[0].budget,[5000,2200,1500,0])
 act('project:breed')
 assert.equal(page,'BreedingLens')
 assert.deepEqual(state.v2.breeding.config.ivs,['1','31','0','20','30','31'])
 assert.equal(state.v2.breeding.config.ha,true)
 const back=validatedCharacter(Pulse.backup())
 assert.equal(back.v2.vault.teams[0].code,code)
 assert.equal(back.v2.box.plans[0].custom,PulseCode.encode([a[0]]))
 const bad=Pulse.backup()
 bad.data.v2.vault.teams[0].code='broken'
 assert.throws(()=>validatedCharacter(bad))
 const arr=Insights.aggregate([{name:'Coins',kind:'Logged',duration:900000,net:10000},{name:'coins',kind:'Logged',duration:2700000,net:60000},{name:'Other',kind:'Logged',duration:10000,net:-200}],140000)
 assert.equal(arr[0].hourly,70000);assert.equal(arr[0].minutes,120);assert.equal(arr[1].minutes,null)
 act('jump:MarketLens:farming')
 assert.match(fields.view.innerHTML,/FarmLens/)
 const rec=(outcome,id,mode)=>({outcome,teams:[[{id:445}],[{id}]],events:[[1,0,445,'faint']],mode,started:1})
 const history=[rec('win',25,'PvP'),rec('loss',25,'PvP'),rec('draw',25,'PvE'),rec('unknown',2,'PvP')]
 const data=Insights.analysis(history)
 assert.equal(data.rate,'50%');assert.equal(data.foes[0].total,3)
 assert.equal(Insights.analysis(history,'PvE').rate,'—')
 assert.equal(Insights.analysis(history,'All',[445]).total,4)
 assert.equal(Insights.analysis(history,'All',[445,25]).total,0)
 assert.match(Insights.battles(history),/First ally faint/)
 act('go:Dashboard')
 act('pulse:play')
 const now=Date.now()
 state.v2.market.trades.push({at:now,side:'buy',quantity:3,price:1000,fee:500},{at:now,side:'sell',quantity:2,price:2500,fee:100})
 state.v2.market.farms.push({at:now,actual:true,income:10000,expenses:300,fees:100},{at:now,income:99999,expenses:1,fees:0})
 state.v2.market.sessions.push({at:now,net:3500})
 state.v2.journey.dex[445]='ot'
 state.v2.home.done.push('hunt')
 act('pulse:play')
 const r=state.v2.home.sessions[0].recap
 assert.equal(r.earned,15000);assert.equal(r.spent,4000);assert.equal(r.net,14500)
 assert.equal(r.caught,1);assert.equal(r.goals,1)
 assert.match(fields.modal.innerHTML,/Session recap/)
 act('pulse:stats');assert.match(fields.modal.innerHTML,/14,500/)
 for(const lang of ['en','es','pt-BR','fr','de','it','zh-CN']){
  state.language=lang
  for(const markup of [Vault.view(),Insights.recap(r),Insights.battles(history),Insights.farm([],[],[])]){
   assert.doesNotMatch(markup,/undefined|NaN|\[object Object\]/)
  }
 }
 assert.equal(requests,0)
 console.log('Vault: '+P.length+' species, code length '+code.length+', mutations, profiles, planner and five modules passed')
}
eval(js.slice(0,js.lastIndexOf('start().then'))+';('+check.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
