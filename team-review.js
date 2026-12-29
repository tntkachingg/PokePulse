// Review is advisory. A catalog hit is not a tier ruling or proof of simultaneous legality.
const TeamReview=(()=>{
 const t=ppLabel
 const folders=['OU','UU','NU','Doubles','Story','Farming']
 const field=(r)=>`<label class="field">${t('Folder')}<input id="vtFolder" maxlength="32" list="vtFolders" placeholder="${t('Unfiled')}" value="${esc(r)}"></label><datalist id="vtFolders">${uniq([...folders,...(state.v2.vault?.teams||[]).map(r=>r.folder).filter(Boolean)]).map(x=>`<option value="${esc(x)}"></option>`).join('')}</datalist>`
 function audit(m){
  const p=D[m.id],rows=[],push=(label,value,review=false)=>rows.push({label,value,review})
  push(p.n,p.ob?t('Listed'):t('Check availability'),!p.ob)
  const hidden=!!m.ability&&distinctHidden(p)===m.ability
  push(t('Ability'),m.ability?(hidden?m.ability+' · '+t('Hidden ability'):m.ability):t('Unset'),!m.ability||hidden||!p.a.includes(m.ability))
  if(m.item){
   const item=Object.hasOwn(byItem,key(m.item))?byItem[key(m.item)]:null
   push(m.item,!item?t('Not in catalog'):restricted(item)?t('Event only'):!item.src?.length?t('No source'):t('Listed'),!item||restricted(item)||!item.src?.length)
  }
  if(!m.moves.length)push(t('Move'),t('Unset'),true)
  for(const mid of m.moves){
   const stages=family(p).flatMap(s=>{
    const methods=(s.m[mid]||[]).filter(v=>v!=='Pre-evolution')
    return methods.length?[{name:s.n,methods}]:[]
   })
   const how=stages.map(s=>s.name+' · '+s.methods.join(', ')).join(' / ')
   const fallback=p.id===235?'Sketch · '+t('Check restrictions'):p.m[mid]?.includes('Pre-evolution')?t('Pre-evolution'):t('No source')
   push(V[mid].n,how||fallback,!stages.some(s=>s.methods.some(v=>!/^Special/.test(v)&&(!v.startsWith('Lv.')||Number(v.slice(3))<=m.level))))
  }
  return rows
 }
 function rate(team){
  const hits=team.flatMap(m=>m.moves.map(mid=>V[mid])).filter(v=>v.c!=='Status'&&v.p>0)
  const uncovered=types.filter(ty=>!hits.some(v=>eff(v.t,[ty])>1))
  const risky=types.filter(ty=>{
   const values=team.map(m=>eff(ty,D[m.id].t))
   return values.some(v=>v>1)&&!values.some(v=>v<1)
  })
  const count=re=>team.filter(m=>m.moves.some(x=>re.test(key(V[x].n)))).length
  const weather={swiftswim:'drizzle',chlorophyll:'drought',sandrush:'sandstream'}
  const speed=team.filter(m=>key(m.item)==='choicescarf'||D[m.id].s[5]>=105||m.moves.some(i=>V[i].r>0&&V[i].c!=='Status'||/^(tailwind|thunderwave|trickroom|icywind|agility|rockpolish|dragondance|quiverdance|stickyweb)$/.test(key(V[i].n)))||weather[key(m.ability)]&&team.some(x=>key(x.ability)===weather[key(m.ability)])).length
  const sets=count(/^(stealthrock|spikes|toxicspikes|stickyweb)$/),clears=count(/^(rapidspin|defog)$/)
  const recovery=team.filter(m=>['leftovers','blacksludge'].includes(key(m.item))||key(m.ability)==='regenerator'||m.moves.some(i=>/^(roost|recover|wish|rest|slackoff|softboiled|synthesis|morningsun|moonlight|gigadrain|drainpunch|leechseed|healorder|milkdrink|painsplit|aquaring)$/.test(key(V[i].n)))).length
  return [
   ['Attack coverage',types.length-uncovered.length,types.length,uncovered.join(', ')||'✓'],
   ['Defensive cover',types.length-risky.length,types.length,risky.join(', ')||'✓'],
   ['Speed control',speed,2,t('Fast or priority')+' · '+speed],
   ['Hazards',Number(!!sets)+Number(!!clears),2,t('Set')+' '+sets+' · '+t('Clear')+' '+clears],
   ['Recovery',recovery,3,t('Sustain options')+' · '+recovery]
  ]
 }
 function panel(team){
  const checks=team.map(audit),warnings=checks.flat().filter(x=>x.review).length
  return `<div class="labAssess"><details><summary>${t('Legality check')} <span class="${warnings?'warn':'good'}">${warnings?warnings+' · '+t('Review'):t('Listed')}</span></summary>
   <small>${t('checkNote')}</small>${checks.map((rows,i)=>`<article><b>${esc(D[team[i].id].n)}</b>${rows.map(r=>`<div class="labLine"><span>${esc(r.label)}</span><small class="${r.review?'warn':''}">${r.review?'⚠ ':''}${esc(r.value)}</small></div>`).join('')}</article>`).join('')}</details>
   <details><summary>${t('Team ratings')} · ${team.length}/6</summary><small>${t('scoreNote')}</small>
   ${rate(team).map(([name,n,goal,detail])=>`<div class="labMetric"><label>${t(name)} <b>${Math.min(goal,n)} / ${goal}</b></label><progress value="${Math.min(goal,n)}" max="${goal}"></progress><small>${esc(detail)}</small></div>`).join('')}</details></div>`
 }
 function gaps(m,row){
  const missing=[],p=D[m.id]
  if(!row)missing.push(p.n)
  if(row&&row.species!==p.id)missing.push(D[row.species].n+' → '+p.n)
  if(!row?.level||row.level<m.level)missing.push('Lv. '+m.level)
  for(const k of ['nature','ability','item'])if(m[k]&&searchFold(m[k])!==searchFold(row?.[k]))missing.push(m[k])
  if(!m.item&&row?.item)missing.push(t('Remove item')+' · '+row.item)
  for(const k of ['ev','iv']){
   const diff=ST.flatMap((s,i)=>m[k][i]===row?.[k+'s']?.[i]?[]:[s+' '+m[k][i]])
   if(diff.length)missing.push(k.toUpperCase()+' · '+diff.join(' / '))
  }
  for(const id of m.moves)if(!row?.moves.some(x=>key(x)===key(V[id].n)))missing.push(V[id].n)
  return missing
 }
 function match(team,inventory=BoxLens.inventory()){
  // At most six targets. Track the cheapest way to fill each subset of team slots.
  // A shared ancestor may be the only usable entry for a later branch.
  const lines=team.map(m=>new Set(family(D[m.id]).map(p=>p.id)))
  const choices=new Map([[0,{cost:0,rows:[]}]])
  for(const row of inventory){
   const candidates=team.flatMap((m,i)=>lines[i].has(row.species)?[{i,missing:gaps(m,row),prior:m.id!==row.species}]:[])
   if(!candidates.length)continue
   for(const [mask,best] of [...choices])for(const {i,missing,prior} of candidates){
    const bit=1<<i
    if(mask&bit)continue
    const next=mask|bit,cost=best.cost+missing.length+(prior?100:0)
    if(choices.has(next)&&choices.get(next).cost<=cost)continue
    const rows=best.rows.slice()
    rows[i]={row,missing}
    choices.set(next,{cost,rows})
   }
  }
  const size=x=>x.rows.filter(Boolean).length
  const result=[...choices.values()].sort((a,b)=>size(b)-size(a)||a.cost-b.cost)[0].rows
  return team.map((m,i)=>({m,...(result[i]||{row:null,missing:gaps(m,null)})}))
 }
 function build(team){
  const list=match(team)
  dialog(t('Build this team'),`<div class="stack" translate="no"><small>${t('buildNote')}</small>
   ${list.map(({m,row,missing})=>`<article class="vtEntry"><div class="row">${pic(D[m.id],'vtMon')}<b>${esc(D[m.id].n)}</b><span class="tag">${row?esc((row.name||D[row.species].n)+' · '+row.box):t('Missing')}</span></div>
    ${missing.length?`<ul>${missing.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:`<strong class="good">${t('Ready')}</strong>`}</article>`).join('')}
   ${btn(t('Create plans'),'vault:create','check','btn primary')}</div>`)
 }
 function changes(a,b){
  const before=PulseCode.decode(a),after=PulseCode.decode(b),rows=[]
  for(const m of before)if(!after.some(n=>n.id===m.id))rows.push('− '+D[m.id].n)
  for(const [i,m] of after.entries()){
   const j=before.findIndex(n=>n.id===m.id),n=before[j],name=D[m.id].n
   if(!n){rows.push('+ '+name);continue}
   if(i!==j)rows.push(name+' · #'+(j+1)+' → #'+(i+1))
   for(const [k,label] of Object.entries({item:'Held item',nature:'Nature',level:'Level',ability:'Ability',moves:'Move',iv:'IV',ev:'EV'})){
    const fmt=x=>k==='moves'?x.map(mid=>V[mid].n).join(', '):Array.isArray(x)?x.join('/'):x
    if(fmt(m[k])!==fmt(n[k]))rows.push(name+' · '+t(label)+' · '+(fmt(n[k])||'—')+' → '+(fmt(m[k])||'—'))
   }
  }
  return rows
 }
 return {audit,rate,panel,match,build,field,changes}
})()
