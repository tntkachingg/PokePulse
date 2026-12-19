// Only a live battle (and its undo snapshots) owns these constraints. A row pairs
// a feasible unboosted stat with the maximum HP values that explain every hit.
const BPredict=(()=>{
 const blanks=()=>Array(6).fill(null)
 function clear(b){
  if(!b)return
  delete b.pendingHit
  for(const m of b.teams[1])delete m.prediction
 }
 function canLearn(b,atk,def,id){
  if(!b||b.ended||b.doubles||!atk||!def||atk.side+def.side!==1)return false
  if(![atk,def].every(m=>m.hp>0&&!m.transformedMoves&&b.teams[m.side]?.includes(m)))return false
  const foe=atk.side?atk:def,stat=BMath.learnStat(id,!!atk.side)
  if(!stat||!foe.assumed||foe.preset||foe.predictionLocked||foe.statLocks?.[stat])return false
  // Survival at 1 HP and unconfirmed HP thresholds can mimic an ordinary roll.
  const defense=key(def.ability),attack=key(atk.ability)
  if(def.hp>=99&&(['sturdy','multiscale','shadowshield'].includes(defense)||key(def.item)==='focussash'))return false
  if(!atk.hpKnown&&['blaze','torrent','overgrow','swarm','defeatist'].includes(attack))return false
  return !b.field.wonderRoom
 }

 // HP candidates are shared by physical and special defenses. For each HP and
 // nature, minima on the other stats let us enforce the full EV budget without
 // enumerating the Cartesian product of all six stats.
 function fit(foe,tables,hpEvidence){
  const indices=Object.keys(tables).map(Number)
  const hpRows=hpEvidence?BMath.statDomain(foe,0):[{value:null,costs:natureNames.map(()=>0)}]
  const domains=indices.map(i=>BMath.statDomain(foe,i).filter(r=>Object.hasOwn(tables[i],r.value)))
  const fixed=foe.ev.reduce((sum,ev,i)=>sum+(indices.includes(i)||i===0&&hpEvidence?0:ev),0)
  const feasible=ST.map(()=>new Set()),groups=[]
  for(const h of hpRows){
   const matching=domains.map((rows,k)=>rows.filter(r=>{
    const allowed=tables[indices[k]][r.value]
    return allowed===null||allowed.includes(h.value)
   }))
   if(matching.some(rows=>!rows.length))continue
   for(let n=0;n<natureNames.length;n++){
    if(h.costs[n]==null)continue
    const mins=matching.map(rows=>rows.reduce((best,r)=>Math.min(best,r.costs[n]??Infinity),Infinity))
    const room=510-fixed-h.costs[n]-mins.reduce((a,v)=>a+v,0)
    if(room<0)continue
    if(hpEvidence)feasible[0].add(h.value)
    matching.forEach((rows,k)=>{
     for(const r of rows)if(r.costs[n]!=null&&r.costs[n]<=mins[k]+room)feasible[indices[k]].add(r.value)
    })
    groups.push({h:h.value,n,matching,mins,room})
   }
  }
  if(!groups.length)return null
  // Use one jointly feasible example near the centers of the allowed sets.
  // Independent midpoints can violate either the EV cap or the common nature.
  const choices=feasible.map(s=>[...s].sort((a,b)=>a-b))
  const ranges=choices.map(a=>a.length?[a[0],a.at(-1)]:null)
  const center=choices.map(a=>a[Math.floor((a.length-1)/2)])
  const distance=(v,i)=>Math.abs(v-center[i])/Math.max(1,ranges[i][1]-ranges[i][0])
  let values,best=Infinity
  for(const g of groups){
   let cost=hpEvidence?distance(g.h,0):0,room=g.room
   if(cost>=best)continue
   const example=blanks()
   example[0]=g.h
   for(let k=0;k<indices.length;k++){
    const i=indices[k]
    let selected,delta=Infinity
    for(const row of g.matching[k]){
     if(row.costs[g.n]==null||row.costs[g.n]>room+g.mins[k])continue
     const d=distance(row.value,i)
     if(d<delta){selected=row;delta=d}
    }
    example[i]=selected.value
    room-=selected.costs[g.n]-g.mins[k]
    cost+=delta
   }
   if(cost<best){best=cost;values=example}
  }
  return {values,ranges}
 }

 function observe(b,atk,def,id,sample){
  if(!canLearn(b,atk,def,id)||!sample||sample.fainted)return false
  const {loss,percent,crit=false,tolerance=1}=sample
  if(loss==null&&percent==null||loss!=null&&(!Number.isInteger(loss)||loss<=0)||
    percent!=null&&(!Number.isFinite(percent)||percent<=0||percent>=100)||
    !Number.isFinite(tolerance)||tolerance<0||tolerance>2||typeof crit!=='boolean')return false
  const offense=atk.side===1,foe=offense?atk:def,index=BMath.learnStat(id,offense)
  const prior=foe.prediction,old=prior?.tables?.[index]
  const hpDomain=offense?[BMath.stats(def)[0]]:BMath.statDomain(foe,0).map(x=>x.value)
  const canFit=hp=>loss==null||loss<hp
  const learnHP=!offense&&(percent!=null||!canFit(hpDomain[0]))
  const hpEvidence=!!prior?.hpEvidence||learnHP
  const next={},domain=BMath.statDomain(foe,index)
  // Do not feed the previous point estimate into the next hit. Compare the
  // complete range of rolls using this hit's current field, boosts and items.
  const trial={...foe,prediction:{values:blanks()}}
  let supported=false
  for(const {value} of domain){
   if(old&&!Object.hasOwn(old,value))continue
   trial.prediction.values[index]=value
   const result=BMath.damage(offense?trial:atk,offense?def:trial,id,b.field,crit)
   if(!(result.max>0))continue
   supported=true
   if(loss!=null&&!result.rolls.includes(loss))continue
   const compatible=hp=>canFit(hp)&&(percent==null||
    (loss!=null?[loss]:result.rolls).some(roll=>roll<hp&&Math.abs(100*roll/hp-percent)<=tolerance+1e-8))
   if(offense&&!compatible(hpDomain[0]))continue
   const previous=old?.[value]??null
   const allowed=learnHP?(previous||hpDomain).filter(compatible):previous
   if(allowed===null||allowed.length)next[value]=allowed
  }
  if(!supported)return false
  const tables={...prior?.tables,[index]:next}
  const result=Object.keys(next).length&&fit(foe,tables,hpEvidence)
  if(!result){
   if(prior)prior.conflicts++
   else foe.prediction={count:0,values:blanks(),ranges:blanks(),conflicts:1}
   return false
  }
  foe.prediction={...result,tables,hpEvidence,count:(prior?.count||0)+1,conflicts:prior?.conflicts||0}
  return true
 }
 return {observe,clear,canLearn}
})()
