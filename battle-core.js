// One battle in memory. A calculated assumption never becomes a logged observation.
const BCore=(()=>{
 const clone=x=>JSON.parse(JSON.stringify(x)), t=helpText
 const zero=()=>Array(6).fill(0)
 const hitLifetime=8000
 function field(){
  const side=()=>({rocks:0,spikes:0,toxicSpikes:0,stickyWeb:0,reflect:0,lightScreen:0,tailwind:0,safeguard:0,mist:0,luckyChant:0})
  return {weather:'',weatherTurns:0,trickRoom:0,gravity:0,magicRoom:0,wonderRoom:0,sides:[side(),side()]}
 }
 function create(mode='PvP',doubles=false){
  return {teams:[[],[]],active:[[],[]],turn:1,field:field(),log:[],started:Date.now(),ended:false,mode,doubles,dirty:false,review:0,pendingHit:null}
 }
 function mon(id,side,preset=false,owned=false){
  const p=D[id],b=preset?builds(p)[0]:null,saved=owned?state.builds?.[id]?.map(n=>byMove[key(n)]?.id).filter(Boolean):null
  const moves=saved?.length?saved:preset?b[5]:[]
  const trained=owned&&sixValid(state.training?.[id],n=>Number.isInteger(n)&&n>=0&&n<=252)&&sum(state.training[id])<=510
  const iv=owned&&state.ivs?.[id]
  const unknownFoe=side===1&&!preset
  return {id:+id,side,level:50,hp:100,hpKnown:false,ev:trained&&!unknownFoe?[...state.training[id]]:preset?[...b[4]]:zero(),
   iv:unknownFoe?zero():zero().map((_,i)=>validIV(iv?.[i])?iv[i]:31),predictionLocked:side===1&&preset,
   nature:preset?b[1]:'Hardy',item:preset&&b[3]!=='No held item'?b[3]:'',ability:preset?b[2]:'',status:'',boosts:zero(),
   moves:uniq(moves.map(Number)).slice(0,4).map(m=>BPP.slot(m)).filter(Boolean),preset:preset&&!saved?.length,assumed:true,known:{item:false,ability:false},effects:{}}
 }
 function note(b,text,event){
  b.dirty=true
  const row={text,turn:b.turn,at:Date.now()}
  if(event)row.event=event
  b.log.push(row)
  if(b.log.length>500)b.log.shift()
 }
 function active(b,s){return b.active[s].map(i=>b.teams[s][i]).filter(m=>m&&m.hp>0)}
 function activate(b,s,i,pos=0){
  const indices=b.active[s],team=b.teams[s],cap=b.doubles?2:1
  if(!team[i]||!team[i].hp||pos<0||pos>=cap)return false
  const current=indices.indexOf(i)
  if(current===pos)return true
  if(current>=0){if(indices[pos]==null)return false; indices[current]=indices[pos]}
  else{
   const old=team[indices[pos]]
   if(old){old.boosts=zero();old.effects={};BPP.switchOut(old);delete old.lastMove}
  }
  indices[Math.min(pos,indices.length)]=i
  b.pendingHit=null
  return true
 }
 function add(b,m,activateFree=true){
  const s=m.side,a=b.teams[s]
  if(a.length>=6)return -1
  const i=a.push(m)-1
  const empty=b.active[s].findIndex(index=>!a[index]?.hp)
  if(activateFree&&(empty>=0||b.active[s].length<(b.doubles?2:1)))activate(b,s,i,empty>=0?empty:b.active[s].length)
  return i
 }
 function planned(b){
  const loaded=typeof Vault!=='undefined'?Vault.active():[]
  for(const [index,n] of state.team.entries())if(D[n]){
   const member=mon(n,0,true,true)
   add(b,loaded[index]?Vault.applySet(member,loaded[index]):member)
  }
  return b
 }
 function advance(b,to){
  const steps=to-b.turn
  if(!(steps>0&&Number.isInteger(to)&&to<=9999))return false
  b.turn=to
  for(const o of [b.field,...b.field.sides,...b.teams.flat().map(m=>m.effects)]){
   for(const k of Object.keys(o))if(typeof o[k]==='number'&&!Object.hasOwn(hazards,k)&&o[k]>0){
    o[k]=Math.max(0,o[k]-steps)
    if(k==='weatherTurns'&&!o[k])b.field.weather=''
   }
  }
  return true
 }
 const hazards={rocks:1,spikes:3,toxicSpikes:2,stickyWeb:1}
 const effects={reflect:5,lightScreen:5,tailwind:4,safeguard:5,mist:5,luckyChant:5,trickRoom:5,gravity:5,wonderRoom:5,magicRoom:5}
 function fieldEvent(b,e){
  const f=b.field,end=e.value==='end',n=e.name==='stealthRock'?'rocks':e.name
  if(!['start','end'].includes(e.value))return false
  const w={rain:'Rain',sun:'Sun',sand:'Sand',sandstorm:'Sand',hail:'Hail',snow:'Hail'}
  if(Object.hasOwn(w,n)||n==='weather'&&end){
   if(end&&(!f.weather||n!=='weather'&&f.weather!==w[n]))return false
   f.weather=end?'':w[n]
   f.weatherTurns=end?0:5
  }
  else if(Object.hasOwn(effects,n)&&Object.hasOwn(f,n))f[n]=end?0:effects[n]
  else if([0,1].includes(e.side)&&Object.hasOwn(f.sides[e.side],n)){
   const row=f.sides[e.side]
   row[n]=end?0:effects[n]||Math.min(hazards[n],row[n]+1)
  }else return false
  return true
 }
 function actorSide(b,e){
  if([0,1].includes(e.side))return e.side
  if(!e.id)return null
  if(e.kind!=='switch'||e.name==='out'){
   const on=[0,1].filter(s=>active(b,s).some(m=>m.id===e.id))
   if(on.length)return on.length===1?on[0]:null
  }
  const matches=[0,1].filter(s=>b.teams[s].some(m=>m.id===e.id))
  return matches.length===1?matches[0]:null
 }
 function find(b,e,s){
  if(s==null)return
  const on=active(b,s)
  if(!e.id)return on.length===1?on[0]:undefined
  const match=on.filter(m=>m.id===e.id)
  if(match.length===1)return match[0]
  const all=b.teams[s].filter(m=>m.id===e.id)
  return all.length===1?all[0]:undefined
 }
 function recentHit(b,e){
  const hit=b.pendingHit
  if(!hit)return null
  const age=Date.now()-hit.at
  const frameMatches=hit.frame===e.frame||Number.isSafeInteger(hit.frame)&&e.frame===hit.frame+1
  if(b.doubles||hit.turn!==b.turn||age<0||age>hitLifetime||!frameMatches)b.pendingHit=null
  return b.pendingHit
 }
 function queueHit(b,attacker,defender,move,e){
  if(!BPredict.canLearn(b,attacker,defender,move))return
  b.pendingHit={side:attacker.side,attacker:b.teams[attacker.side].indexOf(attacker),
   defender:b.teams[defender.side].indexOf(defender),move,turn:b.turn,at:Date.now(),frame:e.frame,crit:false}
 }
 function observeHit(b,hit,e,m,hp){
  if(!hit)return
  // An unchanged absolute read can arrive before the move's damage is displayed.
  if(e.kind==='hp'&&e.name!=='delta'&&m.hpKnown&&m.hp===hp)return
  b.pendingHit=null
  const defendingSide=1-hit.side
  const attacker=b.teams[hit.side][hit.attacker]
  if(e.evidence===false||!m.hp||!attacker?.hp||m!==b.teams[defendingSide][hit.defender]||
    b.active[hit.side][0]!==hit.attacker||b.active[defendingSide][0]!==hit.defender)return
  const loss=e.loss
  if(e.kind==='loss'){
   if(m.hpKnown&&m.side===0&&loss>=BMath.currentHP(m))return
   BPredict.observe(b,attacker,m,hit.move,{loss,crit:hit.crit})
   return
  }
  const delta=e.name==='delta'
  if(!hp||!delta&&!m.hpKnown)return
  const percent=delta?-e.value:m.hp-hp
  const tolerance=!delta||Number.isInteger(e.value)?1:0.1
  if(percent<=0||percent>=100)return
  // An absolute bar can combine direct damage with end-of-turn damage.
  if(e.source==='bar'&&(percent<=tolerance||['Sand','Hail'].includes(b.field.weather)||
    ['burn','poison','toxic'].includes(m.status)))return
  BPredict.observe(b,attacker,m,hit.move,{loss,percent,tolerance,crit:hit.crit})
 }
 function apply(b,e){
  if(!e||typeof e.kind!=='string'){b.pendingHit=null;return false}
  const hit=recentHit(b,e)
  if(e.kind==='critical'){
   if(b.ended)return false
   if(hit&&(e.side==null||e.side===1-hit.side))hit.crit=true
   else b.pendingHit=null
   return true
  }
  if(e.kind!=='hp'&&e.kind!=='loss')b.pendingHit=null
  if(e.kind==='barrier')return !b.ended
  if(e.kind==='start'){
   if(b.ended)return false
   if(!b.detected){
    b.detected=true
    if(b.turn===1&&!b.log.length)b.orderTurn=1
    note(b,t('Battle detected','Combate detectado'));return true
   }
   return false
  }
  if(b.ended)return false
  if(e.kind==='turn'){
   if(!advance(b,e.value||b.turn+1)){
    if(e.value===b.turn&&!b.log.some(row=>row.turn===b.turn&&row.event?.kind==='move'))b.orderTurn=b.turn
    return false
   }
   b.orderTurn=b.turn
   note(b,t('Turn','Turno')+' '+b.turn);return true
  }
  if(e.kind==='end'){
   b.ended=true
   if(['win','loss','draw'].includes(e.value))b.outcome=e.value
   BPredict.clear(b)
   note(b,t('Battle ended','Fin del combate'));return true
  }
  if(e.kind==='field'){
   if(!fieldEvent(b,e))return false
   note(b,e.name+' · '+e.value,{kind:'field'});return true
  }
  if(e.kind==='move'&&(!V[e.move]||e.move!==165&&!(V[e.move].pp>0)))return false
  const health=['hp','loss'].includes(e.kind)
  if(health){
   const delta=e.name==='delta'
   const hasLoss=e.kind==='loss'||e.loss!=null
   const badLoss=hasLoss&&(!Number.isSafeInteger(e.loss)||e.loss<1||e.loss>9999)
   const badPercent=e.kind==='hp'&&(!Number.isFinite(e.value)||Math.abs(e.value)>100||
    !delta&&e.value<0||hasLoss&&(!delta||e.value>=0))
   if(badLoss||badPercent){b.pendingHit=null;return false}
  }
  const s=actorSide(b,e)
  if(s===null){b.pendingHit=null;return false}
  const team=b.teams[s],activeIdx=b.active[s]
  const explicit=e.kind==='move'&&e.target!=null?b.teams[1-s][e.target]:null
  if(e.kind==='move'&&e.target!=null&&!active(b,1-s).includes(explicit))return false
  const cap=b.doubles?2:1
  const vacancy=activeIdx.findIndex(i=>!team[i]?.hp)
  const free=vacancy>=0?vacancy:activeIdx.length<cap?activeIdx.length:-1
  let m=find(b,e,s)
  if(!m&&e.id&&D[e.id]&&e.name!=='out'&&(health||['switch','move'].includes(e.kind))&&!team.some(p=>p.id===e.id)&&team.length<6){
   const place=e.kind==='switch'?e.pos??(b.doubles?free:0):free
   if(!Number.isInteger(place)||place<0||place>=cap){b.pendingHit=null;return false}
   m=mon(e.id,s);add(b,m,false)
  }
  if(!m||e.kind==='move'&&!m.hp){b.pendingHit=null;return false}
  const who=(s?t('Foe','Rival'):t('You','Tú'))+' · '+D[m.id].n+' · '
  const i=team.indexOf(m)
  if(e.kind==='switch'&&e.name==='out'){
   const pos=activeIdx.indexOf(i)
   if(pos<0)return false
   activeIdx[pos]=-1
   m.boosts=zero();m.effects={};BPP.switchOut(m);delete m.lastMove
   note(b,who+t('Switched out','Se retiró'),{side:s,id:m.id,kind:'switchOut'});return true
  }
  if(e.kind==='switch'||(!activeIdx.includes(i)&&(e.kind==='move'||health)&&free>=0)){
   if(!activeIdx.includes(i)){
    const place=e.kind==='switch'?e.pos??(b.doubles?free:0):free
    if(!Number.isInteger(place)||!activate(b,s,i,place))return false
   }
   if(e.level>=1&&e.level<=100&&e.level!==m.level){
    m.level=e.level;delete m.prediction
   }
   if(e.kind==='switch'){note(b,who+t('Switched in','Entró al combate'),{side:s,id:m.id,kind:'switch'});return true}
  }
  let desc='',detail={}
  switch(e.kind){
   case 'move':{
    if(!activeIdx.includes(i))return false
    const foes=active(b,1-s),list=BPP.moves(m),options={...e.options}
    const spends=e.move!==165&&!options.called&&!options.hit&&!options.blocked&&!options.continuation
    const slot=list.find(x=>x.id===e.move)
    if(spends&&!slot&&list.length>=4){
     const replace=list.findIndex(x=>m.preset&&!x.observed&&!x.uses)
     if(replace<0)return false
     list.splice(replace,1)
    }
    if(spends&&!b.detected)options.startUnknown??=true
    const mode=BPP.targetMode(m,e.move)
    const targets=mode==='single'&&explicit?[explicit]:BPP.targets(m,e.move,foes)
    if(!targets.length&&mode==='single'&&foes.length>1)options.possibleTargets=foes
    const result=BPP.use(m,e.move,targets,options),used=result?.slot
    if(used)used.observed=true
    if(result?.inconsistent)b.review++
    if(spends&&used&&!result.inconsistent&&targets.length===1)queueHit(b,m,targets[0],e.move,e)
    if(!b.doubles&&spends&&used&&!result.inconsistent&&b.orderTurn===b.turn){
     detail={order:true,priority:BMath.priority(m,e.move,b.field),trickRoom:!!b.field.trickRoom,
      modeledSpeed:BMath.speed(m,b.field),withoutItem:BMath.speed({...m,item:''},b.field),
      scarfSpeed:BMath.speed({...m,item:'Choice Scarf'},b.field)}
    }
    desc=V[e.move].n+(used?' · '+ppText(used)+' PP':'')
    if(result?.cost===0)desc+=' · '+t('No PP spent','Sin gasto de PP')
    break
   }
   case 'pp':{
    const list=BPP.moves(m),id=e.move||m.lastMove
    let slot=list.find(x=>x.id===id)
    if(e.name==='Leppa Berry'&&(e.value==='restored'||e.value>0)){
     if(e.move&&(!V[e.move]||e.move===165||!slot&&list.length>=4))return false
     if(slot?.lastReason==='Leppa Berry'&&m.lastConsumedItem==='Leppa Berry')return false
     slot=BPP.restore(m,e.move,'Leppa Berry',{observed:true,amount:Number.isInteger(e.value)?e.value:undefined})
     if(!slot)return false
     m.known.item=true
     m.itemEvidence={item:'Leppa Berry',kind:'consumed',turn:b.turn}
    }else{
     if(!slot&&(!e.move||!V[e.move]||e.move===165||list.length>=4))return false
     if(e.value==='empty')slot=BPP.grudge(m,id)
     else if(Number.isInteger(e.value))slot=BPP.adjust(m,id,e.value,e.name||'observed')
     else if(e.value==='restored'&&['Ether','Max Ether'].includes(e.name))slot=BPP.restore(m,id,e.name)
     else if(e.value==='restored'&&slot){desc=V[id].n+' · '+t('PP restored, amount unknown','PP recuperados, cantidad desconocida');break}
     else return false
     if(!slot)return false
    }
    slot.observed=true
    desc=V[slot.id].n+' · '+(e.name||'PP')+' · '+ppText(slot)+' PP';break
   }
   case 'hp':case 'faint':{
    const delta=e.name==='delta'&&e.kind!=='faint'
    const known=!delta||m.hpKnown===true
    const hp=e.kind==='faint'?0:Math.max(0,Math.min(100,(delta?m.hp:0)+e.value))
    if(e.kind==='hp')observeHit(b,b.pendingHit,e,m,hp)
    if(hp===m.hp&&known===m.hpKnown)return false
    m.hp=known?hp:Math.max(0.01,hp);m.hpKnown=known
    if(known)detail={hp:m.hp}
    if(!m.hp){m.boosts=zero();m.effects={};BPP.switchOut(m)}
    desc=delta&&!known?(e.value>0?'+':'')+e.value+'% HP':m.hp?m.hp+'% HP':t('Fainted','Debilitado');break
   }
   case 'loss':{
    observeHit(b,b.pendingHit,e,m)
    if(!m.hp)return false
    const maxHP=BMath.stats(m)?.[0]
    if(maxHP>0){
     m.hp=Math.max(0.01,Math.round((m.hp-e.loss/maxHP*100)*100)/100)
     m.hpKnown=false
    }
    desc='-'+e.loss+' '+t('HP','PS')+(maxHP>0?' · ≈'+m.hp+'% '+t('HP','PS'):'');break
   }
   case 'transform':
    delete m.prediction
    BPP.transform(m,[]);desc=t('Transformed · copied PP','Transformación · PP copiados');break
   case 'boost':
    if(!(e.stat>=1&&e.stat<=5&&Number.isInteger(e.value)))return false
    m.boosts[e.stat]=Math.max(-6,Math.min(6,m.boosts[e.stat]+e.value))
    detail={stat:e.stat,stage:m.boosts[e.stat]}
    desc=ST[e.stat]+' '+(m.boosts[e.stat]>0?'+':'')+m.boosts[e.stat];break
   case 'status':
    if(e.value==='confusion'||e.value==='clearConfusion')m.effects.confusion=e.value==='confusion'?-1:0
    else m.status=e.value==='clear'?'':e.value
    desc=e.value;break
   case 'item':case 'ability':{
    const gone=['consumed','removed','lost'].includes(e.name),value=gone?'':e.value
    if(typeof value!=='string'||m[e.kind]===value&&m.known[e.kind])return false
    if(e.kind==='item'&&e.name==='consumed')m.lastConsumedItem=e.value
    if(e.kind==='item'&&e.value)m.itemEvidence={item:e.value,kind:gone?e.name:'revealed',turn:b.turn}
    m[e.kind]=value;m.known[e.kind]=true;desc=(e.value||'-')+(e.name?' · '+e.name:'');break
   }
   default:return false
  }
  note(b,who+desc,{side:s,id:m.id,kind:e.kind==='loss'?'hp':e.kind,move:e.move||0,value:Number.isFinite(e.value)?e.value:null,...detail})
  return true
 }
 function ppText(x){return x.minPP!=null&&x.minPP!==x.pp?x.minPP+'–'+x.pp:String(x.pp)}
 function demo(){
  const b=create()
  for(const [s,id,moves,item,ability,nature,ev] of [
   [0,445,[89,444,337,424],'Choice Scarf','Rough Skin','Jolly',[4,252,0,0,0,252]],
   [0,227,[18,355,191,413],'Leftovers','Sturdy','Impish',[252,0,252,0,4,0]],
   [0,534,[183,409,8,339],'Flame Orb','Guts','Adamant',[252,252,0,0,4,0]],
   [1,130,[349,127],'','','Hardy',zero()],
   [1,212,[418,369],'','','Hardy',zero()],
   [1,598,[73,191],'','','Hardy',zero()]
  ]){
   const m=mon(id,s);Object.assign(m,{item,ability,nature,ev,assumed:!!s,hpKnown:!s,known:{item:!s,ability:!s},moves:moves.filter(x=>V[x]).map(x=>BPP.slot(x,!s))})
   add(b,m)
  }
  b.sample=true
  apply(b,{kind:'move',side:1,move:349})
  apply(b,{kind:'boost',side:1,stat:1,value:1})
  apply(b,{kind:'boost',side:1,stat:5,value:1})
  apply(b,{kind:'hp',side:1,value:76})
  apply(b,{kind:'turn',value:2})
  return b
 }
 return {clone,create,mon,add,activate,apply,active,planned,demo,note,ppText,field}
})()
