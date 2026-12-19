const BFloat=(()=>{
 const t=helpText
 let panel,pending=false,lastSnapshot=''
 const themeProperties=['--bg','--panel','--line','--fg','--muted','--accent','--mint']
 const style=`
  *{box-sizing:border-box} html{background:var(--bg,#0b0e17);color:var(--fg,#f4f5fd)}
  body{margin:0;padding:12px;font:13px/1.4 "Segoe UI",sans-serif;font-variant-numeric:tabular-nums}
  h1,h2,h3,p{margin:0} h1{font-size:17px} h2{color:var(--muted);font-size:12px} h3{font-size:13px;overflow-wrap:anywhere}
  header{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px}
  header small{display:block;color:var(--muted);font-size:11px} header p{color:var(--accent);font-size:11px;text-align:right}
  main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  section{display:grid;align-content:start;min-width:0;gap:6px} section>p{color:var(--muted)}
  article{min-width:0;border:1px solid var(--line);border-radius:9px;background:var(--panel);padding:6px 8px}
  .mon{display:flex;align-items:center;gap:4px}.mon img{width:27px;height:27px;object-fit:contain;image-rendering:pixelated}
  .hp{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:5px;margin:2px 0 4px}
  meter{appearance:none;width:100%;height:5px} meter::-webkit-meter-bar{height:5px;border:0;border-radius:3px;background:var(--line)}
  meter::-webkit-meter-optimum-value{border-radius:3px;background:var(--mint)}
  meter::-moz-meter-bar{background:var(--mint)} .hp span{font-size:11px;color:var(--muted)}
  ul{list-style:none;margin:0;padding:0} li{display:flex;justify-content:space-between;gap:6px;font-size:11px} li span:first-child{overflow-wrap:anywhere}
  li span:last-child{color:var(--muted);white-space:nowrap} li.empty{color:var(--muted)}
  @media(max-width:230px){main{grid-template-columns:minmax(0,1fr)}}
 `

 function element(doc,tag,label='',className=''){
  const node=doc.createElement(tag)
  if(label)node.textContent=label
  if(className)node.className=className
  return node
 }

 function pokemon(doc,mon){
  const p=D[mon.id],name=element(doc,'div','','mon'),article=element(doc,'article')
  if(pics[p.base]){
   const sprite=element(doc,'img')
   sprite.src=assetURL(pics[p.base]);sprite.alt='';name.append(sprite)
  }
  name.append(element(doc,'h3',p.n))
  const hp=element(doc,'div','','hp'),bar=element(doc,'meter'),value=Math.max(0,Math.min(100,Number(mon.hp)||0))
  const unit=t('HP','PS'),approx=mon.hpKnown===true?'':'~'
  bar.max=100;bar.value=value
  bar.setAttribute('aria-label',`${p.n} ${unit}`)
  hp.append(bar,element(doc,'span',`${approx}${value}% ${unit}`))
  const moves=element(doc,'ul')
  for(const slot of mon.moves){
   const move=V[slot.id]
   if(!move)continue
   const row=element(doc,'li'),possible=mon.preset&&!slot.observed&&!(slot.uses>0)
   row.append(element(doc,'span',`${move.n}${possible?' (?)':''}`),element(doc,'span',`${BCore.ppText(slot)} PP`))
   moves.append(row)
  }
  if(!moves.childElementCount)moves.append(element(doc,'li',t('No moves recorded','Sin movimientos registrados'),'empty'))
  article.append(name,hp,moves)
  return article
 }

 function refresh(){
  if(!panel||panel.closed){panel=null;return}
  let doc
  try{doc=panel.document}catch{panel=null;return}
  const battle=BL.current
  if(!battle)return
  const currentStyle=window.getComputedStyle(document.body)
  const colors=themeProperties.map(property=>currentStyle.getPropertyValue(property))
  const weather={Rain:t('Rain','Lluvia'),Sun:t('Sun','Sol'),Sand:t('Sand','Arena'),Hail:t('Hail','Granizo')}
  const field=weather[battle.field.weather]||t('Clear weather','Sin clima activo')
  const turn=battle.ended?t('Battle ended','Combate finalizado'):`${t('Turn','Turno')} ${battle.turn}`
  const tracking=BCapture.label(),colorScheme=currentStyle.colorScheme
  const sides=battle.active.map((indices,side)=>indices.map(index=>battle.teams[side][index]).filter(m=>m&&D[m.id]))
  const snapshot=JSON.stringify([state.language,colors,colorScheme,field,turn,tracking,sides])
  if(snapshot===lastSnapshot)return
  lastSnapshot=snapshot
  themeProperties.forEach((property,index)=>doc.documentElement.style.setProperty(property,colors[index]))
  doc.documentElement.style.colorScheme=colorScheme
  doc.documentElement.lang=state.language
  const head=element(doc,'header'),titles=element(doc,'div'),main=element(doc,'main')
  titles.append(element(doc,'h1','BattleLens'),element(doc,'small',`${turn} · ${field}`))
  head.append(titles,element(doc,'p',tracking))
  for(const side of [0,1]){
   const team=element(doc,'section'),active=sides[side]
   team.append(element(doc,'h2',side===0?t('Your side','Tu lado'):t('Opponent','Rival')))
   if(active.length)for(const mon of active)team.append(pokemon(doc,mon))
   else team.append(element(doc,'p',t('No active Pokémon','Sin Pokémon en combate')))
   main.append(team)
  }
  doc.body.replaceChildren(head,main)
 }

 async function open(){
  if(panel&&!panel.closed){panel.focus();return true}
  if(pending)return false
  pending=true
  try{
   let opened
   if(window.documentPictureInPicture?.requestWindow){
    try{opened=await window.documentPictureInPicture.requestWindow({width:390,height:355})}catch{}
   }
   opened??=window.open('about:blank','_blank','popup,width=390,height=355')
   if(!opened){toast(t('Allow pop-up windows to detach BattleLens.','Permite ventanas emergentes para separar BattleLens.'));return false}
   panel=opened
   lastSnapshot=''
   const doc=opened.document
   doc.title='BattleLens · PokePulse'
   doc.head.append(element(doc,'style',style))
   opened.addEventListener('pagehide',()=>{if(panel===opened)panel=null},{once:true})
   refresh()
   return true
  }finally{pending=false}
 }

 if(typeof window.addEventListener==='function')window.addEventListener('pagehide',()=>{panel?.close();panel=null})
 return {open,refresh}
})()
