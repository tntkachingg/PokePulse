// The date tracks review of this copy, independent of the app's version.
const LegalFAQ=(()=>{
 const reviewed='2026-12-19'
 const sections=[
  ['shield',['theft','developer','screen','images','storage','discord','network']],
  ['scope',['rules','bot','files','warning']],
  ['settings',['play','damage','stats','story','ocr','optional','updates','report']],
  ['book',['free','official','rights','download']]
 ]
 const repo='https://github.com/tntkachingg/PokePulse'
 const legal=[
  ['17 U.S.C. § 106','https://uscode.house.gov/us/usc/t17/s106/'],
  ['17 U.S.C. § 107','https://uscode.house.gov/us/usc/t17/s107/'],
  ['15 U.S.C. § 1125(a)','https://uscode.house.gov/us/usc/t15/s1125/']
 ]
 function references(copy,id){
  if(id==='rules')return [['https://pokemmo.com/en/code_of_conduct/',copy.links[0]],['https://pokemmo.com/en/tos/',copy.links[1]]]
  if(id==='rights')return legal.map(([cite,url],i)=>[url,cite+' · '+copy.refs[i]])
  if(id==='download')return [[repo,copy.links[2]],[repo+'/releases/latest',copy.links[3]]]
  return []
 }
 // Keep letters in all writing systems. The Pokédex key helper strips CJK.
 const fold=s=>String(s).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 function entries(copy){
  return sections.map(([icon,ids],i)=>{
   const name=copy.groups[i]
   const questions=ids.map(id=>{
    const [question,answer]=copy.items[id],links=references(copy,id)
    const label=id==='rights'?copy.links[4]:''
    const index=fold([name,question,answer,label,...links.map(l=>l[1])].join(' '))
    return {id,question,answer,links,label,index}
   })
   return {name,icon,questions}
  })
 }
 function match(groups,value){
  const terms=fold(value).split(' ').filter(Boolean)
  return groups.map(group=>group.questions.filter(q=>terms.every(term=>q.index.includes(term))).map(q=>q.id))
 }
 function questionHTML(q){
  const more=q.links.length?`<div class="faqLinks">${q.label?'<b>'+esc(q.label)+'</b>':''}${q.links.map(([url,text])=>ext(url,text)).join('')}</div>`:''
  return `<details class="faqItem" id="faq-${q.id}"${q.id==='theft'?' open':''}>
    <summary>${esc(q.question)}${ic('plus',16)}</summary>
    <div class="faqAnswer"><p>${esc(q.answer)}</p>${more}</div>
   </details>`
 }
 function render(language){
  const copy=legalCopy[language],groups=entries(copy)
  const date=new Date(reviewed+'T00:00:00Z').toLocaleDateString(language,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
  const total=groups.reduce((n,g)=>n+g.questions.length,0)
  return `<div id="legalFAQ" lang="${language}" translate="no">
   <div class="faqMeta"><small>PokePulse ${esc(appVersion)} · ${esc(copy.reviewed)} <time datetime="${reviewed}">${esc(date)}</time></small>
    <a class="chip" href="${repo}" target="_blank" rel="noopener noreferrer">${esc(copy.source)} ${ic('up',14)}</a>
   </div>
   <section class="faqNote">${ic('shield',23)}<div><h3>${esc(copy.summaryTitle)}</h3><p>${esc(copy.summary)}</p></div></section>
   <div class="faqTools">
    <div class="faqSearch">${ic('find')}<input id="faqSearch" type="search" maxlength="160" autocomplete="off" spellcheck="false" placeholder="${esc(copy.search)}" aria-label="${esc(copy.search)}" aria-controls="faqList">
     <button type="button" id="faqClear" class="square" title="${esc(copy.clear)}" aria-label="${esc(copy.clear)}" hidden>${ic('x',15)}</button>
    </div>
    <small id="faqCount" role="status" aria-live="polite" aria-atomic="true">${esc(copy.count)} · ${total}</small>
   </div>
   <div id="faqList">
    ${groups.map(({name,icon,questions},i)=>`<details class="faqGroup"${i===0?' open':''}>
     <summary>${ic(icon,18)}<span>${esc(name)}</span><small>${questions.length}</small>${ic('down',16)}</summary>
     ${questions.map(questionHTML).join('')}
    </details>`).join('')}
    <p id="faqEmpty" hidden>${esc(copy.empty)}</p>
   </div>
   <div class="faqEnd">${btn(esc(copy.limits),'sources','book','chip')}</div>
  </div>`
 }
 function bind(root,copy){
  const field=root.querySelector('#faqSearch'),clear=root.querySelector('#faqClear')
  const count=root.querySelector('#faqCount'),empty=root.querySelector('#faqEmpty')
  const groups=entries(copy),nodes=Array.from(root.querySelectorAll('.faqGroup'))
  let previous=null
  function filter(){
   const value=field.value,searching=!!value.trim()
   if(searching&&!previous)previous=new Map(Array.from(root.querySelectorAll('details'),node=>[node,node.open]))
   const results=match(groups,value)
   const total=results.reduce((n,r)=>n+r.length,0)
   nodes.forEach((section,i)=>{
    section.hidden=!results[i].length
    section.querySelector('summary small').textContent=results[i].length
    if(searching)section.open=!section.hidden
    for(const item of section.querySelectorAll('.faqItem')){
     item.hidden=!results[i].includes(item.id.slice(4))
     if(searching)item.open=!item.hidden
    }
   })
   if(!searching&&previous){
    for(const [node,open] of previous)node.open=open
    previous=null
   }
   clear.hidden=!value
   count.textContent=copy.count+' · '+total
   empty.hidden=!!total
  }
  function reset(){field.value='';filter();field.focus()}
  field.addEventListener('input',filter)
  field.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&field.value&&!e.isComposing){e.preventDefault();e.stopPropagation();reset()}
  })
  clear.addEventListener('click',reset)
 }
 function open(){
  const language=languageCode(state.language),copy=legalCopy[language]
  dialog(copy.title,render(language))
  const root=$('legalFAQ')
  if(root)bind(root,copy)
 }
 return {open,entries,match,render}
})()
function disclosure(){LegalFAQ.open()}
