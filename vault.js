// Teams belong to a character. Activating one never overwrites species-wide training records.
const Vault=(()=>{
 const t=ppLabel
 let folder='',filter='',filterOwner
 let draft=null,name='',origin='',source='',opened=false,owner
 const canonical=raw=>PulseCode.encode(PulseCode.decode(raw))
 function clean(v){
  if(!v||!Array.isArray(v.teams)||v.teams.length>60)throw Error('Invalid team vault')
  const teams=v.teams.map(row=>{
   if(typeof row?.name!=='string'||!row.name.trim()||row.name.length>48||/[\u0000-\u001f]/.test(row.name))throw Error('Invalid team name')
   const code=canonical(row.code)
   const folder=row.folder??'',history=row.history??[]
   if(typeof folder!=='string'||folder.length>32||/[\u0000-\u001f]/.test(folder)||!Array.isArray(history)||history.length>10)throw Error('Invalid folder or history')
   const revisions=history.map(h=>{
    if(!Number.isSafeInteger(h?.at)||h.at<0||h.at>8640000000000000)throw Error('Invalid revision')
    return {code:canonical(h.code),at:h.at}
   })
   if(uniq([code,...revisions.map(h=>h.code)]).length!==1+revisions.length)throw Error('Duplicate revision')
   return {name:row.name.trim(),code,folder:folder.trim(),history:revisions}
  })
  if(uniq(teams.map(x=>x.code)).length!==teams.length)throw Error('Duplicate teams')
  if(uniq(teams.map(x=>x.name.toLowerCase())).length!==teams.length)throw Error('Duplicate names')
  return {teams,active:v.active==null||v.active===''?'':canonical(v.active)}
 }
 const store=()=>state.v2?.vault||{teams:[],active:''}
 function commit(teams,active=store().active,apply=false){
  const old=state.v2.vault,previous=state.team
  state.v2.vault={teams,active}
  // A revision can reorder the team as well as change its sets.
  if(apply||active&&active!==old?.active&&old?.active&&PulseCode.decode(old.active).map(m=>m.id).join(',')===previous.join(','))state.team=PulseCode.decode(active).map(m=>m.id)
  if(save(false,apply||active!==(old?.active||'')?'lineup':''))return true
  state.team=previous
  if(old)state.v2.vault=old
  else delete state.v2.vault
  return false
 }
 function active(){
  try{
   const team=store().active?PulseCode.decode(store().active):[]
   return team.length===state.team.length&&team.every((m,i)=>m.id===state.team[i])?team:[]
  }catch{return []}
 }
 function current(){
  const loaded=active()
  if(loaded.length)return loaded
  return state.team.map(id=>{
   const m=BCore.mon(id,0,true,true)
   return {id:+id,level:m.level,nature:m.nature,item:m.item,ability:m.ability,moves:m.moves.map(x=>+x.id),ev:m.ev,iv:m.iv}
  })
 }
 function syncLineup(){
  const v=store()
  if(!v.active)return
  const old=PulseCode.decode(v.active)
  const next=current().map(m=>old.find(p=>p.id===m.id)||m)
  v.active=next.length?PulseCode.encode(next):''
 }
 function applySet(mon,set){
  if(!set)return mon
  const {level,nature,item,ability,iv,ev,moves}=set
  return Object.assign(mon,{level,nature,item,ability,iv:[...iv],ev:[...ev],moves:moves.map(id=>BPP.slot(id)),preset:false,assumed:false,known:{item:true,ability:!!ability}})
 }
 const button=(word,key,icon='',cls='chip')=>btn(t(word),'vault:'+key,icon,cls)
 const strip=team=>`<span class="vtStrip">${team.map(m=>pic(D[m.id],'vtMon')).join('')}</span>`
 function defaults(){
  const used=new Set(store().teams.map(row=>row.name))
  let n=1
  while(used.has(t('Team')+' '+n))n++
  return t('Team')+' '+n
 }
 function view(){
  const {teams,active:code}=store()
  if(filterOwner!==state.v2){filterOwner=state.v2;filter='';opened=false}
  const folders=uniq(teams.map(r=>r.folder||''))
  if(filter&&!folders.includes(filter))filter=''
  const loaded=active(),row=loaded.length&&teams.find(x=>x.code===code)
  return `<section class="vtPanel stack tight" translate="no">
   <div class="between"><div class="row">${ic('team')}<h2>Team Vault</h2><span class="tag">${teams.length} / 60</span></div>
    <div class="wrap">${state.team.length?button('Save team','new','plus')+button('Share','share','up'):''}
    ${button('Import','import','down','btn primary')}</div></div>
   ${loaded.length?`<div class="row">${strip(loaded)}<b class="clip">${esc(row?.name||t('Custom team'))}</b>${button('Edit sets','new','settings')}${button('Use defaults','detach')}</div>`:''}
   ${state.team.length?TeamReview.panel(current())+`<div class="wrap">${button('Build this team','build','box')}${btn('TrainingLens','go:TrainingLens','chart','chip')}</div>`:''}
   ${teams.length?`<details ${opened?'open':''}><summary>${t('Saved teams')} · ${teams.length}</summary><div class="stack tight">
    <div class="wrap">${button('All','filter:-1','','chip'+(!filter?' on':''))}${folders.map((f,i)=>f?btn(esc(f),'vault:filter:'+i,'','chip'+(filter===f?' on':'')):'').join('')}</div>
    ${teams.map((r,i)=>{
    if(filter&&r.folder!==filter)return ''
    const a=PulseCode.decode(r.code)
    return `<div class="vtRow between"><div><b>${esc(r.name)}</b> <small>${esc(r.folder||t('Unfiled'))}</small>${strip(a)}</div><div class="wrap">${r.history?.length?button('History','history:'+i,'clock'):''}${button('Preview','see:'+i)}${button('Share','send:'+i,'up')}${button('Load','load:'+i,'check','btn primary')}${button('Delete','delete:'+i,'x')}</div></div>`
   }).join('')}</div></details>`:`<small>${t('vaultHint')}</small>`}
  </section>`
 }
 function popup(title,html){
  dialog(title,`<div class="stack vtDialog" translate="no">${html}<div id="vtError" class="warn" role="alert"></div></div>`)
 }
 function warn(k){const el=$('vtError');if(el)el.textContent=t(k);else toast(t(k))}
 const close=()=>{$('modal').close();draft=null;source='';origin='';render()}
 function start(team,title,prior=''){
  draft=team;name=title;origin=prior;owner=state.v2;folder=store().teams.find(r=>r.code===(prior||PulseCode.encode(team)))?.folder||''
  preview()
 }
 function recall(){if($('vtFolder'))folder=$('vtFolder').value.trim().slice(0,32);if($('vtName'))name=$('vtName').value.trim().slice(0,48)}
 function preview(){
  const existing=store().teams.find(r=>r.code===PulseCode.encode(draft))
  popup('Team Vault',`<label class="field">${t('Team name')}<input id="vtName" maxlength="48" value="${esc(name)}" autocomplete="off"></label>
   ${TeamReview.field(folder)}<small>${t('previewHint')}</small>
   ${TeamReview.panel(draft)}
   <div>${button('Build this team','buildDraft','box')}</div>
   ${draft.map((m,i)=>{
    const p=D[m.id]
    return `<article class="vtEntry"><div class="between"><div class="row">${pic(p,'vtMon')}<b>${esc(p.n)}</b><small>Lv. ${m.level}</small></div>
    <div class="wrap">${i?button('Move up','up:'+i,'up'):''}${button('Edit','edit:'+i,'settings')}</div></div>
    <small>${[m.nature,m.ability,m.item].filter(Boolean).map(esc).join(' · ')}</small>
    <div class="wrap">${m.moves.map(n=>`<span class="tag">${esc(V[n].n)}</span>`).join('')}</div>
    <div class="vtNumbers">${PulseCode.statNames.map((v,j)=>`<span><small>${v}</small><b>${m.ev[j]} / ${m.iv[j]}</b></span>`).join('')}</div></article>`
   }).join('')}
   ${existing?`<small>${t('Already saved')} · ${esc(existing.name)}</small>`:''}
   <div class="wrap vtActions">${button('Save team','save','check','btn primary')+button('Load','apply','team')+button('Share','output','up')}</div>`)
 }
 const opts=(a,v)=>a.map(n=>`<option value="${esc(n)}" ${v===n?'selected':''}>${esc(n||'—')}</option>`).join('')
 function editor(i){
  recall()
  const m=draft[i],p=D[m.id]
  popup(p.n,`<div class="vtGrid">
   <label class="field">${t('Level')}<input id="vtLevel" type="number" min="1" max="100" value="${m.level}" required></label>
   <label class="field">${t('Nature')}<select id="vtNature">${opts(natureNames,m.nature)}</select></label>
   <label class="field">${t('Ability')}<select id="vtAbility">${opts(['',...PulseCode.abilitiesOf(p)],m.ability)}</select></label>
   <label class="field">${t('Held item')}<input id="vtItem" list="vtItems" maxlength="64" value="${esc(m.item)}"></label>
   <datalist id="vtItems">${I.map(x=>`<option value="${esc(x.n)}"></option>`).join('')}</datalist>
   ${[0,1,2,3].map(j=>`<label class="field">${t('Move')} ${j+1}<input id="vtM${j}" list="moves" value="${esc(V[m.moves[j]]?.n||'')}" maxlength="60"></label>`).join('')}</div>
   <div class="vtStats"><b></b><b>EV · 510</b><b>IV · 31</b>${PulseCode.statNames.map((v,j)=>`<b>${v}</b>${['ev','iv'].map(k=>`<input type="number" min="0" max="${k==='ev'?252:31}" step="1" id="vt${k}${j}" aria-label="${v} ${k}" required value="${m[k][j]}">`).join('')}`).join('')}</div>
   <div class="wrap">${button('Apply','set:'+i,'check','btn primary')+button('Cancel','preview')}</div>`)
 }
 function edit(i){
  const num=id=>$(id).value.trim()===''?NaN:Number($(id).value)
  const moves=[0,1,2,3].map(j=>$('vtM'+j).value.trim()).filter(Boolean).map(s=>byMove[key(s)]?.id)
  const m={id:draft[i].id,level:num('vtLevel'),nature:$('vtNature').value,ability:$('vtAbility').value,item:$('vtItem').value.trim(),moves}
  for(const k of ['ev','iv'])m[k]=ST.map((_,j)=>num('vt'+k+j))
  try{PulseCode.encode([m])}catch{return warn('invalidSet')}
  draft[i]=m;preview()
 }
 function input(){
  popup(t('Import'),`<label class="field">PokePulse · PP-T1 &nbsp; / &nbsp; Pokémon Showdown<textarea id="vtInput" rows="7" maxlength="12000" placeholder="PP-T1-…" spellcheck="false" autocapitalize="off">${esc(source)}</textarea></label>
   <small>${t('importHint')}</small>${button('Preview','parse','right','btn primary')}`)
  $('vtInput')?.focus()
 }
 function output(team,back=false,plain=false){
  popup(t('Share'),`<div class="wrap">${button('PokePulse','code','','chip'+(!plain?' on':''))}${button('Showdown','text','','chip'+(plain?' on':''))}</div>
   <label class="field">${plain?'Pokémon Showdown':'PokePulse · PP-T1'}<textarea id="vtOutput" readonly rows="${plain?11:4}" spellcheck="false">${esc(plain?PulseCode.show(team):PulseCode.encode(team))}</textarea></label>
   <small>${t('shareHint')}</small><div class="wrap">${button('Copy','copy','copy','btn primary')}${back?button('Back','preview','left'):''}</div>`)
  source=back?'preview':''
 }
 function revisions(old,code){
  if(!old||old.code===code)return old?.history||[]
  return [{code:old.code,at:Date.now()},...(old.history||[]).filter(h=>h.code!==code)].slice(0,10)
 }
 async function action(v){
  const [op,x]=v.split(':'),i=Number(x),{teams}=store(),row=teams[i]
  if(op==='filter'){filter=uniq(teams.map(r=>r.folder||''))[i]||'';opened=true;return render()}
  if(op==='build'){owner=state.v2;draft=current();return TeamReview.build(draft)}
  if(op==='buildDraft'&&owner===state.v2){recall();return TeamReview.build(draft)}
  if(op==='create'&&owner===state.v2&&draft?.length)return BoxLens.buildAll(TeamReview.match(draft))
  if(op==='history'&&row){
   owner=state.v2;origin=row.code
   return popup(t('History')+' · '+row.name,`<small>${t('revisionNote')}</small>${(row.history||[]).map((h,j)=>`<article class="vtEntry"><div class="between"><b>${new Date(h.at).toLocaleString()}</b>${button('Restore','restore:'+i+':'+j,'left')}</div>
    <ul>${TeamReview.changes(row.code,h.code).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></article>`).join('')}`)
  }
  if(op==='restore'&&row&&owner===state.v2&&origin===row.code){
   const code=row.history?.[Number(v.split(':')[2])]?.code
   if(!code||teams.some(r=>r!==row&&r.code===code))return warn('Already saved')
   if(!confirm(t('replaceSaved')))return
   const replacement={...row,code,history:revisions(row,code)}
   if(commit(teams.map(r=>r===row?replacement:r),store().active===row.code?code:store().active))close()
   return
  }
  if(op==='import'){source='';owner=state.v2;return input()}
  if(op==='parse'){
   source=$('vtInput').value
   let a
   try{a=PulseCode.parse(source)}catch{return warn('invalidCode')}
   return start(a,teams.find(r=>r.code===PulseCode.encode(a))?.name||defaults())
  }
  if(op==='new'||op==='share'){
   if(!state.team.length)return
   draft=current();owner=state.v2
   if(op==='share')return output(draft)
   const code=PulseCode.encode(draft),r=teams.find(r=>r.code===code)
   return start(draft,r?.name||defaults(),r?.code||'')
  }
  if(op==='detach'){if(commit(teams,''))render();return}
  if(row&&['see','send','load','delete'].includes(op)){
   opened=true;owner=state.v2;draft=PulseCode.decode(row.code)
   if(op==='see')return start(draft,row.name,row.code)
   if(op==='send')return output(draft)
   if(op==='delete'){
    if(confirm(t('Delete')+' “'+row.name+'”?')&&commit(teams.filter(r=>r!==row)))render()
    return
   }
  }
  if(!draft||owner!==state.v2)return
  if(op==='edit')return editor(i)
  if(op==='set')return edit(i)
  if(op==='preview')return preview()
  if(op==='up'){recall();[draft[i-1],draft[i]]=[draft[i],draft[i-1]];return preview()}
  if(op==='output'){recall();return output(draft,true)}
  if(op==='code'||op==='text')return output(draft,source==='preview',op==='text')
  if(op==='copy'){
   const area=$('vtOutput');area.select()
   try{await navigator.clipboard.writeText(area.value);toast(t('Copied'))}
   catch{if(!document.execCommand?.('copy'))warn('manualCopy');else toast(t('Copied'))}
   return
  }
  const code=PulseCode.encode(draft)
  if(op==='apply'||op==='load'&&row){
   if(state.team.length&&!confirm(t('replaceTeam')))return
   if(commit(teams,code,true)){close();toast(t('Team loaded'))}
   return
  }
  if(op!=='save')return
  recall()
  if(!name||/[\u0000-\u001f]/.test(folder)||/[\u0000-\u001f]/.test(name))return warn('Team name')
  const same=teams.find(r=>r.code===code),prior=teams.find(r=>r.code===origin)
  if(same&&same.name===name&&(same.folder||'')===folder){close();return toast(t('Already saved'))}
  if(same&&prior&&same!==prior)return warn('Already saved')
  const old=same||prior&&prior.name.toLowerCase()===name.toLowerCase()&&prior
  if(old&&!confirm(t('replaceSaved')))return
  if(!old&&teams.length>=60)return warn('Vault full')
  if(teams.some(r=>r!==old&&r.name.toLowerCase()===name.toLowerCase()))return warn('duplicateName')
  if(commit([{name,code,folder,history:revisions(old,code)},...teams.filter(r=>r!==old)],old&&store().active===old.code?code:store().active)){
   opened=true;filter='';close();toast(t('Saved'))
  }
 }
 return {view,action,current,active,applySet,clean,syncLineup}
})()
