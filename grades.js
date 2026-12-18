// Compare progress against one build. Neither grade depends on the other.
const validIV=n=>Number.isInteger(n)&&n>=0&&n<=31
const validGoal=n=>[31,0,null].includes(n)
const sixValid=(a,valid)=>Array.isArray(a)&&a.length===6&&a.every(valid)
function letterGrade(points,total){
 const percent=Math.floor(100*points/total)
 return {points,total,percent,letter:points===total?'S':percent>=90?'A':percent>=80?'B':percent>=70?'C':percent>=60?'D':'F'}
}
function evGrade(values,target){
 if(!sixValid(values,n=>Number.isInteger(n)&&n>=0&&n<=252)||sum(values)>510||!sum(target))return null
 // Two leftover EVs on a 508-point plan do not reduce the grade.
 return letterGrade(sum(values.map((v,i)=>Math.min(v,target[i]))),sum(target))
}
function ivGrade(values,goals){
 if(!sixValid(goals,validGoal)||!goals.some(g=>g!==null))return null
 const active=values.map((v,i)=>goals[i]===null?0:validIV(v)?31-Math.abs(v-goals[i]):NaN)
 if(values.length!==6||!active.every(Number.isInteger))return null
 return letterGrade(sum(active),31*goals.filter(g=>g!==null).length)
}
function gradeInputs(prefix){
 return ST.map((_,i)=>{
  const el=$(prefix+i)
  return !el||el.value===''?null:Number(el.value)
 })
}
function readGrade(kind){
 const values=gradeInputs('g'+kind),goals=gradeInputs('goalIV')
 return kind==='EV'?evGrade(values,builds(D[id])[role][4]):ivGrade(values,goals)
}
function gradeResult(kind,g){
 const ev=kind==='EV'
 const hint=ev?helpText('Enter six whole numbers from 0 to 252, up to 510 in total.','Introduce seis enteros de 0 a 252, con un máximo de 510 en total.'):
  helpText('Enter 0–31 for each selected stat. Choose at least one target.','Introduce 0–31 para cada dato seleccionado. Elige al menos un objetivo.')
 return `<div class="gradeHead"><b>${kind} · ${ev?helpText('Build match','Ajuste al plan'):helpText('Target match','Ajuste al objetivo')}</b><strong class="accent">${g?g.letter:'—'}</strong></div>
  <div class="gradeMeter"><i style="width:${g?.percent||0}%"></i></div>
  <small>${g?g.percent+'% · '+g.points+' / '+g.total+helpText(' pts',' ptos'):hint}</small>`
}
function refreshGrades(){
 for(const kind of ['EV','IV']){
  const g=readGrade(kind)
  $('result'+kind).innerHTML=gradeResult(kind,g)
  $('save'+kind).disabled=!g
 }
}
function saveGrade(kind){
 if(!['EV','IV'].includes(kind)||!readGrade(kind))return
 const values=gradeInputs('g'+kind)
 if(kind==='EV'){
  state.training??={}
  state.training[id]=values
 }else{
  const goals=gradeInputs('goalIV')
  if(values.some(v=>v!==null&&!validIV(v)))return toast(helpText('IVs must be 0–31.','Los IV deben estar entre 0 y 31.'))
  state.ivs[id]=values
  state.ivGoals[id]=goals
 }
 save()
 if(canSave)toast(D[id].n+' · '+kind+' '+helpText('saved','guardados'))
}
function gradesView(p){
 const list=builds(p),b=list[role],ev=state.training?.[p.id]||[],iv=state.ivs[p.id]||[],goals=state.ivGoals[p.id]||ST.map(()=>31)
 const eg=evGrade(ev,b[4]),ig=ivGrade(iv,goals)
 const input=(k,i,v,max)=>`<input id="g${k}${i}" type="number" min="0" max="${max}" step="1" inputmode="numeric" value="${esc(v??'')}" placeholder="—" aria-label="${ST[i]} ${k}">`
 const saveButton=(k,g)=>`<button class="btn" id="save${k}" data-act="saveGrade:${k}" ${g?'':'disabled'}>${ic('check',16)}${helpText('Save ','Guardar ')}${k}</button>`
 return card(`<div class="between"><h2>${helpText('EV & IV grades','Notas de EV e IV')}</h2><b>${esc(p.n)}</b></div>
  <div class="wrap">${list.map((x,i)=>chip(x[0],'role:'+i,i===role)).join('')}</div>
  <div class="gradePair" aria-live="polite"><div id="resultEV">${gradeResult('EV',eg)}</div><div id="resultIV">${gradeResult('IV',ig)}</div></div>
  <div id="gradePanel" class="gradeGrid"><b>${helpText('Stat','Dato')}</b><b>EV</b><b>${helpText('Plan','Plan')}</b><b>IV</b><b>${helpText('Goal','Meta')}</b>
  ${ST.map((n,i)=>`<b><i style="background:${SC[i]}"></i>${n}</b>${input('EV',i,ev[i],252)}<span>${b[4][i]}</span>${input('IV',i,iv[i],31)}
  <select id="goalIV${i}" aria-label="${n} ${helpText('IV target','meta de IV')}">${[31,0,null].map(g=>`<option value="${g??''}" ${goals[i]===g?'selected':''}>${g??helpText('Skip','Omitir')}</option>`).join('')}</select>`).join('')}</div>
  <div class="gradeActions">${saveButton('EV',eg)}${saveButton('IV',ig)}</div>
  <p>${helpText('EVs earn credit up to each plan value. Saving EVs updates the training log. IVs start with a goal of 31. Choose 0 for a low stat or Skip to leave it out.','Los EV puntúan hasta el valor del plan. Guardarlos actualiza el registro de entrenamiento. La meta de cada IV es 31. Elige 0 para un valor bajo u Omitir para excluirlo.')}</p>
  <small>${helpText('S = 100% · A ≥ 90% · B ≥ 80% · C ≥ 70% · D ≥ 60% · F < 60%. Save each grade before leaving.','S = 100% · A ≥ 90% · B ≥ 80% · C ≥ 70% · D ≥ 60% · F < 60%. Guarda cada nota antes de salir.')}</small>`,'stack grades')
}
