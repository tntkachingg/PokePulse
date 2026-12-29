const MarketLens = (() => {
 const hour = 3600000
 const rematchHours = 18
 const maxMoney = 1e12
 const maxObservations = 1000
 const views = [
  ['prices', 'Prices', 'Precios', 'chart'], ['profit', 'Profit', 'Beneficio', 'calc'],
  ['gym', 'Gym reruns', 'Revancha de gimnasios', 'clock'], ['farming', 'Farming', 'Farmeo', 'map'],
  ['portfolio', 'Portfolio', 'Cartera', 'bag'], ['berries', 'Berry plots', 'Parcelas', 'spark'],
  ['pickup', 'Pickup', 'Recogida', 'find']
 ]
 const presets = [
  {id:'kanto', name:'Kanto', gyms:['Pewter City','Cerulean City','Vermilion City','Celadon City','Fuchsia City','Saffron City','Cinnabar Island','Viridian City']},
  {id:'hoenn', name:'Hoenn', gyms:['Rustboro City','Dewford Town','Mauville City','Lavaridge Town','Petalburg City','Fortree City','Mossdeep City','Sootopolis City']},
  {id:'sinnoh', name:'Sinnoh', gyms:['Oreburgh City','Eterna City','Veilstone City','Pastoria City','Hearthome City','Canalave City','Snowpoint City','Sunyshore City']},
  {id:'unova', name:'Unova', gyms:['Striaton City · Cilan','Striaton City · Chili','Striaton City · Cress','Nacrene City','Castelia City','Nimbasa City','Driftveil City','Mistralton City','Icirrus City','Opelucid City']},
  {id:'johto', name:'Johto', gyms:['Violet City','Azalea Town','Goldenrod City','Ecruteak City','Cianwood City','Olivine City','Mahogany Town','Blackthorn City']}
 ]
 const sourceLinks = {
  gtl:'https://support.pokemmo.com/knowledgebase/article/the-gtl-system',
  gym:'https://support.pokemmo.com/knowledgebase/article/trainer-and-gym-leader-rematches',
  teams:'https://mmobreeder.com/guides/money-making',
  berries:'https://www.pikammo.fr/Pokemmo/en/money/berries',
  pickup:'https://forums.pokemmo.com/index.php?/topic/106742-money-guide-community-pickup-guide-2nd-edition/'
 }
 let pane = 'prices'
 let draft = []
 let viewOwner
 const checkedMarkets = new WeakSet()
 let priceQuery = ''
 let historyFilter = ''
 let routeChoice = 'kanto'
 let berryChoice = 'Leppa Berry'
 let pickupChoice = ''
 let profit = null

 const t = typeof uiPair==='function'?uiPair:((en, es) => state.language === 'es' ? es : en)
 const plotsDue = n => n+' '+(n===1?t('plot due','parcela pendiente'):t('plots due','parcelas pendientes'))
 const money = amount => amount == null ? '—' : `¥${Number(amount).toLocaleString(t('en-US','es-ES'),{maximumFractionDigits:2})}`
 const when = ts => new Date(ts).toLocaleString(t('en-US','es-ES'),{dateStyle:'medium',timeStyle:'short'})
 const id = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
 const text = (value, limit = 100) => typeof value==='string' ? value.trim().slice(0,limit) : ''
 const nameKey = typeof displayNorm==='function'?displayNorm:n=>norm(n)
 const catalog = () => typeof I === 'undefined' ? [] : I
 const monCatalog = () => typeof P === 'undefined' ? [] : P

 const record = value => value!=null && typeof value==='object' && !Array.isArray(value)
 const stamp = value => integer(value,0,8.64e15)
 const amount = value => validNumber(value,0,maxMoney)
 const optionalAmount = value => value==null ? null : amount(value)
 const keyRecord = (input,parse) => Object.fromEntries(Object.entries(record(input)?input:{}).flatMap(([key,value])=>{
  if (!key || key.length>120 || !record(value)) return []
  const clean = parse(value)
  return clean ? [[key,clean]] : []
 }))
 const arrayRecords = (input,parse,limit=1000) => (Array.isArray(input)?input.slice(-limit):[]).flatMap(row=>{
  if (!record(row)) return []
  const clean = parse(row)
  return clean ? [clean] : []
 })

 function sanitize(input) {
  const raw = record(input)?input:{}
  const prices = arrayRecords(raw.prices,row=>{
   const {source} = row
   const name = text(row.name)
   const price = integer(row.price,1,maxMoney)
   const quantity = integer(row.quantity,1)
   const at = stamp(row.at)
   return nameKey(name) && ![price,quantity,at].includes(null) ? {name,price,quantity,at,source:['capture','paste'].includes(source)?source:'manual'} : null
  },maxObservations)
  const quantities = new Map()
  const trades = arrayRecords(raw.trades,row=>{
   const {side} = row
   const name = text(row.name)
   const k = nameKey(name)
   const price = amount(row.price)
   const quantity = integer(row.quantity,1)
   const fee = amount(row.fee)
   const at = stamp(row.at)
   if (!k||![ 'buy','sell' ].includes(side)||[price,quantity,fee,at].includes(null)) return null
   const next = (quantities.get(k)??0)+(side==='buy'?quantity:-quantity)
   if (next<0) return null
   quantities.set(k,next)
   return {name,price,quantity,fee,at,side}
  },Number.MAX_SAFE_INTEGER)
  const oldValues = keyRecord(raw.values,row=>{
   const name = text(row.name)
   const price = amount(row.price)
   return nameKey(name)&&price!=null ? {name,price} : null
  })
  const values=Object.fromEntries(Object.values(oldValues).map(row=>[nameKey(row.name),row]))
  const routes = arrayRecords(raw.routes,row=>{
   const name = text(row.name)
   const routeId = text(row.id)
   const gyms = Array.isArray(row.gyms)?row.gyms.slice(0,30).map(gym=>text(gym)).filter(gym=>nameKey(gym)):[]
   const minutes = validNumber(row.minutes,1,1440)
   const income = amount(row.income)
   const expenses = amount(row.expenses)
   if (!name||!routeId||presets.some(route=>route.id===routeId)||!gyms.length||[minutes,income,expenses].includes(null)) return null
   return {id:routeId,name,gyms,team:text(row.team,500),minutes,income,expenses}
  })
  const battles = integer(raw.battles,0,Number.MAX_SAFE_INTEGER)??0
  const wins = keyRecord(raw.wins,row=>{
   const at = stamp(row.at)
   const battle = integer(row.battle,0,battles)
   return at!=null&&battle!=null?{at,battle}:null
  })
  const run = record(raw.run)&&stamp(raw.run.start)!=null&&text(raw.run.name) ? {
   route:text(raw.run.route),name:text(raw.run.name),start:stamp(raw.run.start),
   wins:Array.isArray(raw.run.wins)?raw.run.wins.slice(0,30).map(value=>text(value)).filter(Boolean):[]
  }:undefined
  const sessions = arrayRecords(raw.sessions,row=>{
   const name = text(row.name)
   const duration = validNumber(row.duration,1000,8.64e15)
   const net = validNumber(row.net,-maxMoney,maxMoney)
   return name&&duration!=null&&net!=null?{id:text(row.id)||id(),name,duration,net,at:stamp(row.at)??0}:null
  })
  const farms = arrayRecords(raw.farms,row=>{
   const name = text(row.name)
   const minutes = validNumber(row.minutes,1,1440)
   const income = amount(row.income)
   const expenses = amount(row.expenses)
   const fees = amount(row.fees)
   return name&&![minutes,income,expenses,fees].includes(null)?{id:text(row.id)||id(),name,minutes,income,expenses,fees,...(row.actual===true?{actual:true,at:stamp(row.at)??0}:{})}:null
  })
  const plots = arrayRecords(raw.plots,row=>{
   const name = text(row.name)
   const berry = text(row.berry)
   const planted = stamp(row.planted)
   const grow = validNumber(row.grow,0.1,336)
   const first = validNumber(row.first,0,336)
   const interval = validNumber(row.interval,0.25,336)
   const yieldCount = validNumber(row.yield,0,999)
   const cost = amount(row.cost)
   const fee = amount(row.fee)
   if (!name||!berry||[planted,grow,first,interval,yieldCount,cost,fee].includes(null)) return null
   return {id:text(row.id)||id(),name,berry,planted,grow,first,interval,yield:yieldCount,cost,fee,
    price:optionalAmount(row.price),watered:stamp(row.watered),alerted:text(row.alerted),
    harvested:integer(row.harvested,0,999),harvestNet:validNumber(row.harvestNet,-2*maxMoney,1000*maxMoney)}
  })
  const pickup = keyRecord(raw.pickup,row=>{
   const minutes = validNumber(row.minutes,1,1440)
   const encounters = integer(row.encounters)
   const cash = amount(row.cash)
   const cost = amount(row.cost)
   if ([minutes,encounters,cash,cost].includes(null)) return null
   return {minutes,encounters,cash,cost,drops:keyRecord(row.drops,drop=>{
    const count = integer(drop.count)
    return count==null?null:{count,price:optionalAmount(drop.price)}
   })}
  })
  return {prices,trades,values,routes,battles,wins,run,sessions,farms,plots,pickup}
 }

 function model() {
  if (!record(state.v2)) state.v2 = {}
  if (!checkedMarkets.has(state.v2.market)) {
   state.v2.market = sanitize(state.v2.market)
   checkedMarkets.add(state.v2.market)
  }
  return state.v2.market
 }

 function activeModel() {
  const data = model()
  if (viewOwner===data) return data
  viewOwner = data
  draft = []
  profit = null
  historyFilter = ''
  priceQuery = ''
  routeChoice = availableRoutes(data).find(route=>route.id===data.run?.route)?.id ?? 'kanto'
  berryChoice = 'Leppa Berry'
  pickupChoice = ''
  return data
 }

 function validNumber(value, min=0, max=maxMoney) {
  if (typeof value!=='number' && typeof value!=='string') return null
  const raw = String(value ?? '').trim()
  const n = Number(raw)
  return raw && Number.isFinite(n) && n >= min && n <= max ? n : null
 }

 function integer(value, min=0, max=1000000) {
  const n = validNumber(value,min,max)
  return Number.isInteger(n) ? n : null
 }

 function parseAmount(value) {
  const raw = String(value).trim().replace(/(?:pok[eé]yen|yen)/gi,'').replace(/[$¥₽\s]/g,'')
  if (!/^(?:\d+|\d{1,3}(?:[.,]\d{3})+)$/.test(raw)) return null
  return integer(raw.replace(/[.,]/g,''),1,maxMoney)
 }

 function parseListings(source) {
  const rows = []
  const amount = String.raw`(?:[$¥₽]\s*)?(\d{1,3}(?:[.,\u00a0 ]\d{3})+|\d+)(?:\s*(?:Pok[eé]yen|yen))?`
  const priceLine = new RegExp(`^${amount}$`,'i')
  const direct = new RegExp(`^(.+?)\\s+(?:(\\d+)\\s*[×x]\\s*)?${amount}$`,'i')
  const prefixed = new RegExp(`^${amount}\\s+(.+)$`,'i')
  const ignore = /^(?:global trade link|gtl|listings?|anuncios|price|precio|item|objeto|quantity|cantidad|search|buscar|buy|comprar|sell|vender|page|p[áa]gina)(?:\s*[:#]?\s*\d+)?$/i
  const lines = String(source ?? '').slice(0,30000).split(/\r?\n/)
  let pending = ''
  for (const line of lines) {
   const clean = line.trim()
   if (!clean || ignore.test(clean)) { pending = ''; continue }
   const fields = clean.split(/\s*\|\s*|\t+/)
   const standalone = clean.match(priceLine)
   const front = clean.match(prefixed)
   const isLevel = /\b(?:lv\.?|lvl\.?|level|nivel|nv\.?)\s*\d{1,3}$/i.test(clean)
   const match = isLevel ? null : clean.match(direct)
   let name, price, quantity=1
   if (fields.length>=2&&fields.length<=3) {
    ;[name,price] = fields
    if (fields[2]) quantity = integer(fields[2].replace(/^[×x]\s{0,}/i,''),1)
   } else if (standalone && pending) {
    name = pending
    price = standalone[1]
   } else if (front && /^[$¥₽]/.test(clean)) {
    ;[,price,name] = front
   } else if (match) {
    ;[,name,,price] = match
    if (match[2]) quantity = integer(match[2],1)
   }
   name = text(name).replace(/\s+(?:[-–—:]|\$|¥|₽)$/,'').trim()
   const value = price == null ? null : parseAmount(price)
   if (name && /\p{L}/u.test(name) && value != null && quantity != null) {
    rows.push({name,price:value,quantity})
    pending = ''
   } else {
    pending = price == null && !standalone && /^[\p{L}][\p{L}\p{N}\s.'’()&+/-]{1,95}$/u.test(clean) ? clean : ''
   }
   if (rows.length === 50) break
  }
  return rows
 }

 function quote(data, name) {
  const k = nameKey(name)
  const override = data.values[k]
  if (override?.price != null) return override.price
  return data.prices.findLast(row => nameKey(row.name) === k)?.price ?? null
 }

 function tradeTotals(trades) {
  const holdings = new Map()
  let realized = 0
  for (const trade of trades) {
   const k = nameKey(trade.name)
   const holding = holdings.get(k) ?? {name:trade.name,quantity:0,cost:0}
   const amount = trade.price * trade.quantity
   if (trade.side === 'buy') {
    holding.quantity += trade.quantity
    holding.cost += amount + trade.fee
   } else {
    const cost = holding.quantity ? holding.cost * trade.quantity / holding.quantity : 0
    realized += amount - trade.fee - cost
    holding.quantity -= trade.quantity
    holding.cost = holding.quantity > 0 ? holding.cost - cost : 0
   }
   holdings.set(k,holding)
  }
  return {holdings,realized}
 }

 function profitTotals({qty,buy,sale,extra,fee,rate,minimum,cap}) {
  const revenue = sale*qty
  const listingFee = fee ?? Math.min(cap,Math.max(minimum,Math.ceil(revenue*rate/100)))
  const cost = buy*qty + extra
  return {revenue,listingFee,cost,net:revenue-listingFee-cost}
 }

 function gymState(data, gym) {
  const key = nameKey(gym)
  if (!Object.hasOwn(data.wins,key)) return {until:0,remaining:0,known:false}
  const win = data.wins[key]
  return {until:win.at+rematchHours*hour,remaining:Math.max(0,5-(data.battles-win.battle)),known:true}
 }

 function plotState(plot, now=Date.now()) {
  if (plot.harvested != null) return {kind:'harvested',until:0}
  const harvest = plot.planted + plot.grow * hour
  if (now >= harvest) return {kind:'harvest',until:harvest}
  const nextWater = plot.watered ? plot.watered + plot.interval * hour : plot.planted + plot.first * hour
  return nextWater < harvest ? {kind:'water',until:nextWater} : {kind:'growing',until:harvest}
 }

 function summary() {
  const data = model()
  const now = Date.now()
  const berries = data.plots.filter(plot => plot.harvested == null).map(plot => plotState(plot,now))
  const gyms = Object.keys(data.wins).map(gym => gymState(data,gym))
  const {holdings} = tradeTotals(data.trades)
  return {
   observations:data.prices.length,assets:[...holdings.values()].filter(holding=>holding.quantity>0).length,
   gymReady:gyms.filter(gym=>gym.until<=now&&!gym.remaining).length,
   berryDue:berries.filter(berry=>berry.until<=now).length,
   nextBerry:berries.filter(berry=>berry.until>now).sort((a,b)=>a.until-b.until)[0]?.until ?? null,
   nextGym:gyms.map(gym=>gym.until).filter(until=>until>now).sort((a,b)=>a-b)[0] ?? null
  }
 }

 const fieldInput = (label, name, value='', extra='') => `<label class="field"><span>${label}</span><input name="${name}" value="${esc(value)}" ${extra}></label>`
 const itemInput = (label,name,value='',required=true) => fieldInput(label,name,value,`list="marketItems" maxlength="100" ${required?'required':''}`)
 const number = (label,name,value='',min=0,max=maxMoney,step='any',required=false) => fieldInput(label,name,value,`type="number" min="${min}" max="${max}" step="${step}" ${required?'required':''}`)
 const selector = (label,name,options,value) => `<label class="field"><span>${label}</span><select name="${name}">${options.map(([val,label])=>`<option value="${esc(val)}" ${val===value?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`
 const textarea = (label,name,value,extra='') => `<label class="field"><span>${label}</span><textarea name="${name}" rows="3" ${extra}>${esc(value)}</textarea></label>`
 const button = (label,action,value='',cls='chip') => `<button type="button" class="${cls}" data-market-act="${action}" data-market-value="${esc(value)}">${label}</button>`
 const submit = label => `<button type="submit" class="btn primary">${label}</button>`
 const form = (name,content,submitLabel) => `<form class="mlForm" data-market-form="${name}">${content}<div class="mlActions">${submit(submitLabel)}</div></form>`
 const panel = (label,content) => `<section class="mlCard"><h2>${label}</h2>${content}</section>`
 const group = (...fields) => `<div class="mlFields">${fields.join('')}</div>`
 const empty = label => `<p class="mlEmpty">${label}</p>`
 const metric = (label,value,live='') => `<div class="mlMetric"><small>${label}</small><b ${live?`data-market-live="${live}"`:''}>${value}</b></div>`
 const metrics = (...values) => `<div class="mlMetrics">${values.join('')}</div>`
 const link = (key,label) => `<a href="${sourceLinks[key]}" target="_blank" rel="noreferrer">${label} ↗</a>`
 const table = (heads,rows) => `<div class="mlTable"><table><thead><tr>${heads.map(head=>`<th scope="col">${head}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
 const message = label => `<p class="mlHint">${label}</p>`

 function priceView(data) {
  const list = data.prices.filter(row=>!historyFilter||nameKey(row.name).includes(nameKey(historyFilter)))
  const latest = list.slice(-75).reverse()
  const active = historyFilter && list.at(-1)
  const series = active ? list.filter(row=>nameKey(row.name)===nameKey(active.name)).slice(-15) : []
  const peak = Math.max(1,...series.map(row=>row.price))
  const chart = series.length > 1 ? `<div class="mlChart" aria-hidden="true">${series.map(row=>`<span title="${esc(when(row.at)+' · '+money(row.price))}" style="--mlBar:${Math.max(3,row.price/peak*100)}%"></span>`).join('')}</div>` : ''
  const review = draft.length ? panel(t('Review visible GTL listings','Revisar anuncios visibles del GTL'),form('review',`
   ${message(t('Confirm the item or specimen, unit price, and quantity. Clear the checkbox to skip a row.','Confirma el objeto o ejemplar, el precio unitario y la cantidad. Desmarca la casilla para omitir una fila.'))}
   <div class="mlReview">${draft.map((row,index)=>`<div class="mlReviewRow">
    <label class="mlCheck"><input type="checkbox" name="include${index}" checked><span>${t('Keep','Guardar')}</span></label>
    ${itemInput(t('Listing name','Nombre del anuncio'),`name${index}`,row.name,false)}
    ${number(t('Unit price','Precio unitario'),`price${index}`,row.price,1,maxMoney,1)}
    ${number(t('Quantity','Cantidad'),`qty${index}`,row.quantity,1,1000000,1)}
   </div>`).join('')}</div>
   ${button(t('Dismiss review','Cerrar revisión'),'discard')}`,t('Save checked listings','Guardar anuncios marcados'))) : ''
  return `${review}<div class="mlColumns">
   ${panel(t('Add a price observation','Registrar un precio'),form('price',group(
    itemInput(t('Item or specimen','Objeto o ejemplar'),'name'),
    number(t('Unit price','Precio unitario'),'price','',1,maxMoney,1,true),
    number(t('Quantity listed','Cantidad en venta'),'qty',1,1,1000000,1,true)
   ),t('Save price','Guardar precio')))}
   ${panel(t('Paste visible listings','Pegar anuncios visibles'),form('import',
    textarea(t('One listing per line','Un anuncio por línea'),'source',priceQuery,'maxlength="30000" placeholder="Leppa Berry | 1,250 | 10"')+
    message(t('Use name | unit price | quantity, or import reviewed text from PulseVision.','Usa nombre | precio unitario | cantidad o importa el texto revisado desde PulseVision.'))+
    `<div class="mlActions">${link('gtl',t('GTL rules','Reglas del GTL'))}</div>`,t('Review listings','Revisar anuncios')))}
   </div>
   ${panel(t('Local price history','Historial local de precios'), `
    ${form('history', itemInput(t('Filter by name','Filtrar por nombre'),'filter',historyFilter,false),t('Apply filter','Aplicar filtro'))}
    ${active ? metrics(metric(t('Latest unit price','Último precio unitario'),money(active.price)),metric(t('Low · last 15','Mínimo · últimos 15'),money(Math.min(...series.map(row=>row.price)))),metric(t('High · last 15','Máximo · últimos 15'),money(peak)))+chart : ''}
    ${latest.length ? table([t('Listing','Anuncio'),t('Unit price','Precio unitario'),t('Quantity','Cantidad'),t('Observed','Observado'),t('Method','Método')],latest.map(row=>[
     button(esc(row.name),'history',row.name,'mlText'),money(row.price),row.quantity,esc(when(row.at)),row.source==='capture'?t('PulseVision','PulseVision'):row.source==='paste'?t('Pasted','Pegado'):t('Manual','Manual')
    ])) : empty(t('No matching observations.','No hay observaciones coincidentes.'))}
    ${message(t('Asking prices may differ from completed sales. Up to 1,000 observations stay on this device.','Los precios de oferta pueden diferir de las ventas. Se guardan hasta 1.000 observaciones en este dispositivo.'))}
   `)}`
 }

 function profitView() {
  const current = profit || {}
  const estimate = profit ? profitTotals(profit) : null
  return `<div class="mlColumns">
   ${panel(t('Calculate a trade','Calcular una operación'),form('profit',
    group(itemInput(t('Item for price lookup','Objeto para consultar el precio'),'name',current.name,false),
     number(t('Units','Unidades'),'qty',current.qty??1,1,1000000,1,true),
     number(t('Buy price per unit','Compra por unidad'),'buy',current.buy??0,0,maxMoney,1,true),
     number(t('Sell price per unit','Venta por unidad'),'sale',current.sale??'',0,maxMoney,1),
     number(t('Other costs · total','Otros gastos · total'),'extra',current.extra??0,0,maxMoney,1,true),
     number(t('Actual fee · optional','Comisión real · opcional'),'fee',current.fee??'',0,maxMoney,1))+
    `<details class="mlDetails"><summary>${t('Estimate the listing fee','Estimar la comisión de publicación')}</summary>
     ${group(number(t('Estimate rate (%)','Tasa estimada (%)'),'rate',current.rate??0,0,100),number(t('Minimum','Mínimo'),'minimum',current.minimum??0,0,maxMoney,1),number(t('Cap','Límite'),'cap',current.cap??25000,0,maxMoney,1))}
    </details>`+
    message(t('A blank sale price uses your latest local quote. Enter the exact fee from the GTL confirmation when available. The percentage model is your own estimate.','Si omites el precio de venta, se usa tu última cotización local. Introduce la comisión exacta que muestra el GTL. La tasa es una estimación personal.')),t('Calculate','Calcular')))}
   ${panel(t('Trade estimate','Estimación de la operación'),estimate ? metrics(
    metric(t('Net profit','Beneficio neto'),`<span class="${estimate.net<0?'bad':'mint'}">${money(estimate.net)}</span>`),
    metric(t('Gross sales','Venta bruta'),money(estimate.revenue)),
    metric(t('Cost before fee','Coste sin comisión'),money(estimate.cost)),
    metric(t('Listing fee','Comisión de publicación'),money(estimate.listingFee)))
    : empty(t('Enter a purchase and a planned sale to see net profit.','Introduce una compra y una venta prevista para ver el beneficio neto.')))}
  </div>`
 }

 function portfolioView(data) {
  const {holdings,realized} = tradeTotals(data.trades)
  const open = [...holdings.values()].filter(holding=>holding.quantity>0)
  const priced = open.filter(holding=>quote(data,holding.name)!=null)
  const valuation = priced.reduce((total,holding)=>total+quote(data,holding.name)*holding.quantity,0)
  const unrealized = priced.reduce((total,holding)=>total+quote(data,holding.name)*holding.quantity-holding.cost,0)
  return `${metrics(metric(t('Marked value','Valor estimado'),priced.length?money(valuation):'—'),
    metric(t('Realized profit','Beneficio realizado'),money(realized)),
    metric(t('Unrealized · priced assets','Latente · activos con precio'),priced.length?money(unrealized):'—'),
    metric(t('Assets without a price','Activos sin precio'),open.length-priced.length))}
  <div class="mlColumns">
   ${panel(t('Record a trade','Registrar una operación'),form('trade',group(
    selector(t('Side','Tipo'),'side',[['buy',t('Buy','Compra')],['sell',t('Sell','Venta')]],'buy'),
    itemInput(t('Asset','Activo'),'name'),
    number(t('Units','Unidades'),'qty',1,1,1000000,1,true),
    number(t('Price per unit','Precio unitario'),'price','',0,maxMoney,1,true),
    number(t('Fees · total','Comisiones · total'),'fee',0,0,maxMoney,1,true)
   ),t('Record trade','Guardar operación')))}
   ${panel(t('Override a valuation','Ajustar valoración'),form('valuation',group(
    itemInput(t('Asset','Activo'),'name'),
    number(t('Override per unit','Valor manual por unidad'),'price','',0,maxMoney,1)
   )+message(t('Leave price blank to resume using the latest local observation.','Deja el precio vacío para volver a la última observación local.')),t('Update valuation','Actualizar valoración')))}
  </div>
  ${panel(t('Open positions','Posiciones abiertas'),open.length ? table(
   [t('Asset','Activo'),t('Units','Unidades'),t('Average cost','Coste medio'),t('Latest mark','Valor unitario'),t('Position value','Valor de la posición')],
   open.map(holding=>{const mark=quote(data,holding.name); return [
    esc(holding.name),holding.quantity,money(holding.cost/holding.quantity),money(mark),money(mark==null?null:mark*holding.quantity)
   ]})) : empty(t('Record a buy to open a position.','Registra una compra para abrir una posición.')))}
  ${panel(t('Transaction ledger','Registro de operaciones'),data.trades.length ?
   table([t('Date','Fecha'),t('Side','Tipo'),t('Asset','Activo'),t('Units','Unidades'),t('Unit price','Precio unitario'),t('Fees','Comisiones')],
    data.trades.slice(-50).reverse().map(row=>[esc(when(row.at)),row.side==='buy'?t('Buy','Compra'):t('Sell','Venta'),esc(row.name),row.quantity,money(row.price),money(row.fee)]))+
    `<div class="mlActions">${button(t('Undo latest trade','Deshacer última operación'),'undo-trade')}</div>`
    : empty(t('No transactions recorded.','No hay operaciones registradas.')))}
  ${message(t('Weighted-average cost includes buy fees. Realized profit subtracts sale fees. Open position values use local asking prices or your override and exclude future listing fees.','El coste medio ponderado incluye comisiones de compra. El beneficio realizado descuenta comisiones de venta. Las posiciones usan ofertas locales o tu ajuste y excluyen comisiones futuras.'))}`
 }

 const availableRoutes = data => [...presets,...data.routes]
 const routeFor = data => availableRoutes(data).find(route=>route.id===routeChoice) || presets[0]
 const statusClock = ms => {
  const seconds = Math.max(0,Math.ceil(ms/1000))
  return [Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 function gymLabel(data,gym,now) {
  const info = gymState(data,gym)
  if (!info.known) return t('Check in game','Consultar en el juego')
  const clock = info.until>now ? statusClock(info.until-now) : ''
  const battles = info.remaining ? `${info.remaining} ${t('wins left','victorias pendientes')}` : ''
  return [clock,battles].filter(Boolean).join(' · ') || t('Ready','Disponible')
 }

 function gymView(data) {
  const route = routeFor(data)
  const run = data.run
  const inRun = run?.route===route.id
  const started = Date.now()
  const notes = route.team || t('Whimsicott (Prankster, Tailwind) + Torkoal (Drought), then two Typhlosion with Eruption. Bring a backup for awkward matchups.','Whimsicott (Bromista, Viento Afín) + Torkoal (Sequía), luego dos Typhlosion con Estallido. Lleva una alternativa para combates difíciles.')
  const history = data.sessions.slice(-8).reverse()
  return `<div class="mlColumns">
   ${panel(t('Gym route','Ruta de gimnasios'),`
    ${selector(t('Route','Ruta'),'routeChoice',availableRoutes(data).map(row=>[row.id,row.name]),route.id)}
    <div class="mlTeam"><b>${t('Team','Equipo')}</b><p>${esc(notes)}</p>${link('teams',t('Team guide','Guía de equipo'))}</div>
    ${route.minutes ? metrics(metric(t('Budgeted time','Tiempo previsto'),`${route.minutes} min`),metric(t('Target net per hour','Objetivo neto por hora'),money((route.income-route.expenses)*60/route.minutes))) : ''}
    <div class="mlRoute">${route.gyms.map(gym=>`<div class="mlStop"><div><b>${esc(gym)}</b>
     <small data-market-gym="${esc(gym)}">${esc(gymLabel(data,gym,started))}</small></div>
     ${button(t('Log win','Registrar victoria'),'gym-win',gym)}
    </div>`).join('')}</div>
    ${form('qualifying',group(number(t('Other eligible trainer wins','Otras victorias válidas'),'wins',1,1,100,1,true)),t('Log other wins','Registrar otras victorias'))}
    ${message(t('Defeat the regional Elite Four to unlock rematches. Both 18 hours and five other cooldown-eligible trainer wins are required. Each Striaton leader is tracked separately.','Derrota al Alto Mando regional para desbloquear las revanchas. Deben pasar 18 horas y debes ganar a otros cinco entrenadores con tiempo de espera. Cada líder de Ciudad Gres se registra por separado.'))}
    ${link('gym',t('Official rematch rules','Reglas oficiales de revancha'))}
   `)}
   <div class="mlStack">
    ${panel(t('Time a run','Cronometrar una ronda'),run ? `
      <div class="mlRun"><span>${esc(run.name)}</span><strong data-market-elapsed>${statusClock(started-run.start)}</strong>
      <small>${run.wins.length} ${t('gym wins logged','victorias registradas')}</small></div>
      ${form('finish',group(
       number(t('Actual earnings','Ingresos reales'),'income',inRun?route.income??'':'',0,maxMoney,1,true),
       number(t('Actual expenses','Gastos reales'),'expenses',inRun?route.expenses??0:0,0,maxMoney,1,true)),
       t('Finish and save run','Terminar y guardar ronda'))}
      ${button(t('Discard stopwatch','Descartar cronómetro'),'cancel-run')}`
      : `<div class="mlActions">${button(t('Start route timer','Iniciar cronómetro'),'start-run',route.id,'btn primary')}</div>`)}
    ${panel(t('Plan your own route','Planificar tu propia ruta'),form('route',
      fieldInput(t('Route name','Nombre de ruta'),'name',presets.includes(route)?'':route.name,'maxlength="100" required')+
      textarea(t('Gym names in order · one per line','Gimnasios en orden · uno por línea'),'gyms',route.gyms.join('\n'),'required maxlength="1800"')+
      textarea(t('Team, moves or travel notes','Equipo, movimientos o notas de viaje'),'team',route.team??'','maxlength="500"')+
      group(number(t('Budgeted minutes','Minutos previstos'),'minutes',route.minutes??60,1,1440,1,true),
       number(t('Expected earnings','Ingresos previstos'),'income',route.income??0,0,maxMoney,1,true),
       number(t('Expected expenses','Gastos previstos'),'expenses',route.expenses??0,0,maxMoney,1,true)),
      t('Save route','Guardar ruta')))}
   </div></div>
   ${panel(t('Recent timed runs','Rondas cronometradas'),history.length ? table(
    [t('Route','Ruta'),t('Time','Tiempo'),t('Net','Neto'),t('Net per hour','Neto por hora')],
    history.map(row=>[esc(row.name),statusClock(row.duration),money(row.net),money(row.net*hour/row.duration)]))
    : empty(t('Completed runs also appear in Farming.','Las rondas completadas aparecen también en Farmeo.')))}`
 }

 function farmingView(data) {
  const recorded = data.farms.map(row=>({...row,net:row.income-row.expenses-row.fees,duration:row.minutes*60000}))
  const gyms = data.sessions.map(row=>({...row,name:`${t('Gym','Gimnasios')} · ${row.name}`}))
  const pickup = pickupRates(data).filter(row=>row.modeled).map(row=>({...row,name:`${t('Pickup','Recogida')} · ${row.name}`,net:row.perHour,duration:hour}))
  const rows = [...recorded,...gyms,...pickup].sort((a,b)=>b.net/b.duration-a.net/a.duration)
  return `
   ${typeof Insights!=='undefined'?Insights.farm(recorded,gyms,pickup):''}
   ${panel(t('Compare net earnings per hour','Comparar beneficio neto por hora'),rows.length ? table(
    [t('Method or route','Método o ruta'),t('Time basis','Tiempo de referencia'),t('Net','Neto'),t('Net per hour','Neto por hora'),t('Action','Acción')],
    rows.map(row=>[esc(row.name),statusClock(row.duration),money(row.net),money(row.net*hour/row.duration),row.minutes?button(t('Remove','Eliminar'),'farm-remove',row.id):'—']))
    : empty(t('Log a farm session, finish a gym run, or model a Pickup spot to compare routes.','Registra una sesión, termina una ronda de gimnasios o estima una zona de Recogida para comparar rutas.')))}
   ${panel(t('Add a farm session or estimate','Añadir sesión o estimación'),form('farm',
    group(fieldInput(t('Method or route','Método o ruta'),'name','','maxlength="100" required'),
     number(t('Minutes incl. travel','Minutos con desplazamiento'),'minutes',60,1,1440,'any',true),
     number(t('Gross earnings','Ingresos brutos'),'income','',0,maxMoney,1,true),
     number(t('Supplies or travel','Suministros o viaje'),'expenses',0,0,maxMoney,1,true),
     number(t('Selling fees','Comisiones de venta'),'fees',0,0,maxMoney,1,true))+
     (typeof Insights==='undefined'?'':`<label class="helpSwitch" translate="no"><input type="checkbox" name="actual" value="1">${ppLabel('actualRun')}</label>`)+
    message(t('Use your own measurements for Pay Day, item hunts, Ditto catching, or berry batches. Include selling and travel time if comparing a full cycle.','Usa tus propias mediciones para Día de Pago, búsqueda de objetos, captura de Ditto o lotes de bayas. Incluye el tiempo de venta y viaje para comparar un ciclo completo.')),
    t('Add to comparison','Añadir a la comparación')))}
  `
 }

 const berryItems = () => catalog().filter(row=>Array.isArray(row.b)&&Number(row.b[0])>0).sort((a,b)=>a.n.localeCompare(b.n))
 function plotResult(data,plot) {
  const price = plot.price ?? quote(data,plot.berry)
  const yieldCount = plot.harvested ?? plot.yield
  return price==null ? null : yieldCount*price-plot.cost-plot.fee
 }
 function plotLabel(plot,now) {
  const status = plotState(plot,now)
  if (status.kind==='harvested') return `${t('Harvested','Cosechado')} · ${plot.harvested} ${t('berries','bayas')}`
  if (status.kind==='harvest') return t('Ready to harvest','Lista para cosechar')
  if (status.kind==='water' && status.until<=now) return t('Check moisture now','Revisa la humedad ahora')
  const label = status.kind==='water'?t('Watering check','Revisión de riego'):t('Harvest','Cosecha')
  return `${label} · ${when(status.until)}`
 }
 function berriesView(data) {
  const choices = berryItems()
  const berry = choices.find(row=>row.n===berryChoice) || choices[0]
  if (!berry) return empty(t('No berry recipes in the local catalog.','El catálogo local no incluye recetas de bayas.'))
  const [grow,low,high] = berry.b
  const active = data.plots.filter(plot=>plot.harvested==null)
  const total = active.reduce((sum,plot)=>sum+(plotResult(data,plot)??0),0)
  const now = Date.now()
  const recent = data.plots.filter(plot=>plot.harvested!=null).slice(-20).reverse()
  const localDate = new Date(now-new Date(now).getTimezoneOffset()*60000).toISOString().slice(0,16)
  return `${metrics(metric(t('Growing plots','Parcelas activas'),active.length),
   metric(t('Expected net · priced plots','Beneficio previsto · parcelas con precio'),active.some(plot=>plotResult(data,plot)!=null)?money(total):'—'),
   metric(t('Ready to harvest','Listas para cosechar'),active.filter(plot=>plotState(plot,now).kind==='harvest').length,'harvest'))}
  ${panel(t('Plant a plot','Registrar siembra'),form('plot',
   group(selector(t('Berry','Baya'),'berryChoice',choices.map(row=>[row.n,row.n]),berry.n),
    fieldInput(t('Location or plot label','Ubicación o parcela'),'name','','maxlength="100" required'),
    fieldInput(t('Planted at','Fecha y hora de siembra'),'planted',localDate,'type="datetime-local" required'),
    number(t('Growth hours','Horas de crecimiento'),'grow',grow,0.1,336,'any',true),
    number(t('First moisture check · hours','Primera revisión de humedad · h'),'first',grow<=20?6:7,0,336,'any',true),
    number(t('Later checks every · hours','Revisiones siguientes cada · h'),'interval',grow<=20?10:13,0.25,336,'any',true),
    number(t('Expected berries per plot','Bayas previstas por parcela'),'yield',(low+high)/2,0,999,'any',true),
    number(t('Planting cost per plot','Coste de siembra por parcela'),'cost',0,0,maxMoney,1,true),
    number(t('Selling fee per plot','Comisión de venta por parcela'),'fee',0,0,maxMoney,1,true),
    number(t('Sell price per berry · override','Precio manual por baya'),'price','',0,maxMoney,1),
    number(t('Number of plots','Número de parcelas'),'count',1,1,200,1,true))+
    message(`${esc(typeof seed==='function'?seed(berry):berry.n)} · ${low}–${high} ${t('berries in the local recipe','bayas según la receta local')} · ${link('berries',t('Watering guide','Guía de riego'))}`)+
    message(t('Check moisture in game at each reminder. Logging watering schedules the next check. Leave price blank to use local history.','Revisa la humedad en el juego en cada aviso. Registrar un riego programa la siguiente revisión. Deja el precio vacío para usar el historial local.')),
   t('Add plots','Añadir parcelas')))}
  ${panel(t('Active plots','Parcelas activas'),active.length ? `<div class="mlPlots">${active.map(plot=>`
    <div class="mlPlot"><div class="mlPlotHead"><div><h3>${esc(plot.name)}</h3><p>${esc(plot.berry)}</p></div><b>${money(plotResult(data,plot))}</b></div>
    <p data-market-plot="${esc(plot.id)}">${esc(plotLabel(plot,now))}</p><small>${t('Harvest at','Cosecha a las')} ${esc(when(plot.planted+plot.grow*hour))}</small>
    <div class="mlActions">${button(t('Log watering','Registrar riego'),'water',plot.id)}
     ${button(t('Remove plot','Eliminar parcela'),'plot-remove',plot.id)}</div>
    <form class="mlHarvest" data-market-form="harvest" data-market-id="${esc(plot.id)}">
     ${number(t('Actual yield','Cosecha real'),'count','',0,999,1,true)}${submit(t('Harvest','Cosechar'))}
    </form></div>`).join('')}</div>` : empty(t('Add a plot to track its watering and harvest.','Añade una parcela para llevar el control del riego y la cosecha.')))}
  ${recent.length ? panel(t('Recent harvests','Cosechas recientes'),table(
   [t('Plot','Parcela'),t('Berry','Baya'),t('Actual yield','Cosecha real'),t('Estimated net','Neto estimado')],
   recent.map(plot=>[esc(plot.name),esc(plot.berry),plot.harvested,money(plot.harvestNet)]))) : ''}
  `
 }

 let pickupCatalog
 let pickupCatalogItems
 function pickupLocations() {
  const items = catalog()
  if (pickupCatalogItems===items) return pickupCatalog
  pickupCatalogItems = items
  const places = new Map()
  for (const item of items) for (const [method,region,place,notes,rate] of item.src??[]) {
   if (method!=='Pickup' || !place || !region) continue
   const key = nameKey(`${region} ${place}`)
   if (!places.has(key)) places.set(key,{key,region,place,name:`${place} · ${region}`,drops:[]})
   const location = places.get(key)
   if (!location.drops.some(drop=>drop.name===item.n)) location.drops.push({name:item.n,notes,rate})
  }
  pickupCatalog = [...places.values()].sort((a,b)=>a.name.localeCompare(b.name))
  return pickupCatalog
 }
 function pickupValue(data,spot,settings={}) {
  const hours = (settings.minutes??0)/60
  const perHour = hours ? ((settings.cash??0)-(settings.cost??0))/hours : 0
  const rates = spot.drops.map(drop=>{
   const count = settings.drops?.[drop.name]?.count ?? 0
   const price = settings.drops?.[drop.name]?.price ?? quote(data,drop.name)
   return {name:drop.name,count,price,perHour:hours&&price!=null?count*price/hours:0}
  })
  return {perHour:perHour+rates.reduce((sum,drop)=>sum+drop.perHour,0),modeled:hours>0,rates}
 }
 function pickupRates(data) {
  return pickupLocations().filter(spot=>data.pickup[spot.key]).map(spot=>({...spot,...pickupValue(data,spot,data.pickup[spot.key])}))
 }
 function nearbyEncounters(spot) {
  const location = typeof Places==='undefined'?null:Places.find(spot.region,spot.place)
  const results = location?.encounters.length ? location.encounters.map(entry=>[entry.p.n,entry.row[2]])
   : monCatalog().flatMap(mon=>(mon.l??[]).filter(row=>row[0]===spot.region&&nameKey(row[1])===nameKey(spot.place)).map(row=>[mon.n,row[2]]))
  return {location,labels:[...new Set(results.map(([name,method])=>`${name} · ${method}`))]}
 }
 function pickupView(data) {
  const choices = pickupLocations()
  const spot = choices.find(row=>row.key===pickupChoice) || choices.find(row=>row.key==='unova undella town') || choices[0]
  if (!spot) return empty(t('No Pickup drops in the local catalog.','El catálogo local no contiene objetos de Recogida.'))
  const settings = data.pickup[spot.key]??{}
  const estimate = pickupValue(data,spot,settings)
  const {location,labels} = nearbyEncounters(spot)
  const rankings = pickupRates(data).sort((a,b)=>b.perHour-a.perHour)
  const unmatched = estimate.rates.some(drop=>drop.count>0&&drop.price==null)
  return `${panel(t('Pickup location and encounters','Lugar y encuentros de Recogida'),`
   ${selector(t('Location','Ubicación'),'pickupChoice',choices.map(row=>[row.key,row.name]),spot.key)}
   <div class="mlChips">${labels.slice(0,30).map(label=>`<span>${esc(label)}</span>`).join('')}</div>
   ${labels.length ? (location?`<button type="button" class="chip" data-act="place:${esc(location.id)}">${t('All local encounter records','Todos los encuentros locales')}</button>`:'') : message(t('No encounter records match this location in the snapshot.','La base local no incluye encuentros para esta ubicación.'))}
   ${message(t('Drops are community reports. Log counts, encounter speed, and fees from a sample of your own play.','Los objetos provienen de informes comunitarios. Registra cantidades, ritmo de encuentros y comisiones de una muestra propia.'))}
   ${link('pickup',t('Community Pickup guide','Guía comunitaria de Recogida'))}
  `)}
  ${panel(t('Measure a Pickup sample','Medir una muestra de Recogida'),form('pickup',`
   ${group(number(t('Sample minutes','Minutos de muestra'),'minutes',settings.minutes??30,1,1440,'any',true),
    number(t('Encounters','Encuentros'),'encounters',settings.encounters??0,0,1000000,1,true),
    number(t('Pay Day and other cash','Día de Pago y otros ingresos'),'cash',settings.cash??0,0,maxMoney,1,true),
    number(t('Expenses incl. fees','Gastos con comisiones'),'cost',settings.cost??0,0,maxMoney,1,true))}
   ${metrics(metric(t('Net per hour','Neto por hora'),estimate.modeled?money(estimate.perHour):'—'),
    metric(t('Encounters per hour','Encuentros por hora'),estimate.modeled?Math.round(settings.encounters*60/settings.minutes):'—'))}
   ${unmatched ? message(t('Your total excludes drops without a price.','El total excluye los objetos sin precio.')) : ''}
   <div class="mlDropRows">${estimate.rates.map((drop,index)=>`<div class="mlDrop">
    <div><b>${esc(drop.name)}</b><small>${t('Local value','Precio local')} ${money(quote(data,drop.name))}</small></div>
    ${number(t('Collected','Recogidos'),`count${index}`,drop.count,0,1000000,1)}
    ${number(t('Unit price override','Precio unitario manual'),`price${index}`,settings.drops?.[drop.name]?.price??'',0,maxMoney,1)}
    <b>${estimate.modeled?money(drop.perHour)+' / h':'—'}</b>
   </div>`).join('')}</div>`,t('Save sample and compare','Guardar muestra y comparar')))}
  ${rankings.length ? panel(t('Sample rankings','Clasificación de muestras'),table(
   [t('Location','Ubicación'),t('Net per hour','Neto por hora')],rankings.map(row=>[button(esc(row.name),'pickup-select',row.key,'mlText'),money(row.perHour)]))) : ''}
  `
 }

 function content(data) {
  return ({prices:priceView,profit:profitView,gym:gymView,farming:farmingView,portfolio:portfolioView,berries:berriesView,pickup:pickupView}[pane])(data)
 }

 function view() {
  const data = activeModel()
  const counts = summary()
  const itemNames = [...new Set([
   ...data.prices.map(row=>row.name),...data.trades.map(row=>row.name),
   ...catalog().filter(item=>!item.unavailable).map(item=>item.n)
  ])]
  return `<section id="marketLens" class="mlStack" translate="no">
   <div class="mlHero"><div class="mlHeroIcon">${ic('chart',28)}</div>
    <div><h1>MarketLens</h1><p>${t('Track GTL prices, plan runs, and compare what you earn.','Registra precios del GTL, planifica rutas y compara ingresos.')}</p></div>
    <div class="mlHeroStatus"><span>${counts.observations} ${counts.observations===1?t('price observation','precio registrado'):t('price observations','precios registrados')}</span><span data-market-live="due">${plotsDue(counts.berryDue)}</span></div>
   </div>
   <nav class="mlNav" aria-label="${t('MarketLens tools','Herramientas de MarketLens')}">
    ${views.map(([value,en,es,icon])=>`<button type="button" data-market-act="pane" data-market-value="${value}" ${pane===value?'aria-current="page"':''}>${ic(icon,16)}${t(en,es)}</button>`).join('')}
   </nav>
   <div id="marketBody" class="mlStack">${content(data)}</div>
   <datalist id="marketItems">${itemNames.map(name=>`<option value="${esc(name)}"></option>`).join('')}</datalist>
   <details class="mlCard mlHelp"><summary>${t('How MarketLens works','Cómo funciona MarketLens')}</summary>
    <p>${t('Start in Prices with an item name and unit price. Screen imports open an editable review, and confirmed rows become local observations. Portfolio uses those prices or your overrides.','Empieza en Precios con un nombre y un precio unitario. Las importaciones de pantalla abren una revisión editable y las filas confirmadas se guardan localmente. La Cartera usa esos precios o tus ajustes.')}</p>
    <p>${t('Record a gym win after each battle so the timer and qualifying win count stay aligned. Leave PokePulse running for berry alerts. Confirm moisture, harvest timing, and actual GTL fees in game.','Registra cada victoria de gimnasio después del combate para sincronizar el temporizador y el recuento de victorias. Deja PokePulse abierto para recibir avisos de bayas. Comprueba la humedad, la cosecha y las comisiones del GTL en el juego.')}</p>
   </details>
  </section>`
 }

 function redraw(focusPane=false) {
  const root = document.getElementById('marketLens')
  if (!root) return
  const help = root.querySelector('.mlHelp')?.open
  root.outerHTML = view()
  const updated = document.getElementById('marketLens')
  if (help) updated.querySelector('.mlHelp').open = true
  if (focusPane) updated.querySelector('[aria-current="page"]')?.focus()
 }
 const fail = () => toast(t('Check the required fields and enter valid values.','Revisa los campos obligatorios e introduce valores válidos.'))

 function savePrices(data,rows) {
  const now = Date.now()
  data.prices.push(...rows.map(row=>({...row,at:now})))
  if (data.prices.length>maxObservations) data.prices.splice(0,data.prices.length-maxObservations)
 }

 function stage(source, origin) {
  const rows = parseListings(source)
  if (!rows.length) return false
  activeModel()
  draft = rows.map(row=>({...row,source:origin}))
  pane = 'prices'
  redraw()
  return true
 }

 function ingest(source, kind='market') {
  return kind === 'market' && stage(source,'capture')
 }

 function submitAction(action, fields, source) {
  const data = activeModel()
  const val = key => fields.get(key)
  const blank = key => !String(val(key)??'').trim()
  const int = (key,min=0,max=maxMoney) => integer(val(key),min,max)
  const dec = (key,min=0,max=maxMoney) => validNumber(val(key),min,max)
  const name = text(val('name'))
  const qty = int('qty',1,1000000)
  const price = int('price')
  const fee = int('fee')
  const now = Date.now()
  switch (action) {
   case 'import':
    priceQuery = text(val('source'),30000)
    if (!stage(priceQuery,'paste')) toast(t('No listings recognized. Try name | unit price | quantity.','No se reconocieron anuncios. Prueba nombre | precio unitario | cantidad.'))
    return
   case 'review': {
    const rows = draft.flatMap((row,index)=>val(`include${index}`)?[{
     name:text(val(`name${index}`)),price:int(`price${index}`,1),quantity:int(`qty${index}`,1,1000000),source:row.source
    }]:[])
    if (!rows.length||rows.some(row=>!nameKey(row.name)||row.price==null||row.quantity==null)) return fail()
    savePrices(data,rows)
    draft = []
    priceQuery = ''
    break
   }
   case 'price':
    if (!nameKey(name)||!price||qty==null) return fail()
    savePrices(data,[{name,price,quantity:qty,source:'manual'}])
    historyFilter = name
    break
   case 'history':
    historyFilter = text(val('filter'))
    redraw()
    return
   case 'profit': {
    const sale = blank('sale') ? quote(data,name) : int('sale')
    const buy = int('buy')
    const extra = int('extra')
    const rate = blank('rate') ? 0 : dec('rate',0,100)
    const minimum = blank('minimum') ? 0 : int('minimum')
    const cap = blank('cap') ? 25000 : int('cap')
    if ([qty,sale,buy,extra,rate,minimum,cap].includes(null)||(!blank('fee')&&fee==null)||cap<minimum) return fail()
    profit = {name,qty,sale,buy,extra,fee,rate,minimum,cap}
    redraw()
    return
   }
   case 'trade': {
    const side = val('side')
    if (!nameKey(name)||qty==null||price==null||fee==null||!['buy','sell'].includes(side)) return fail()
    const available = tradeTotals(data.trades).holdings.get(nameKey(name))?.quantity??0
    if (side==='sell'&&qty>available) {
     return toast(t('Record the acquisition first. The sale exceeds your recorded units.','Registra primero la compra. La venta supera las unidades registradas.'))
    }
    data.trades.push({name,quantity:qty,price,fee,side,at:now})
    if(save()===false){data.trades.pop();return}
    return redraw()
   }
   case 'valuation':
    if (!nameKey(name)||(!blank('price')&&price==null)) return fail()
    if (price==null) delete data.values[nameKey(name)]
    else Object.defineProperty(data.values,nameKey(name),{value:{name,price},writable:true,configurable:true,enumerable:true})
    break
   case 'route': {
    const raw = text(val('gyms'),1800).split(/\r?\n/).map(line=>text(line)).filter(Boolean)
    const gyms = [...new Map(raw.filter(gym=>nameKey(gym)).map(gym=>[nameKey(gym),gym])).values()].slice(0,30)
    const team = text(val('team'),500)
    const minutes = int('minutes',1,1440)
    const income = int('income')
    const expenses = int('expenses')
    if (!name||!gyms.length||[minutes,income,expenses].includes(null)) return fail()
    const old = data.routes.find(route=>nameKey(route.name)===nameKey(name))
    routeChoice = old?.id??id()
    const route = {id:routeChoice,name,gyms,team,minutes,income,expenses}
    if (old) Object.assign(old,route)
    else data.routes.push(route)
    break
   }
   case 'qualifying': {
    const wins = int('wins',1,100)
    if (!wins) return fail()
    data.battles += wins
    break
   }
   case 'finish': {
    const income = int('income')
    const expenses = int('expenses')
    if (!data.run||income==null||expenses==null) return fail()
    const duration = now-data.run.start
    if (duration<1000) return toast(t('Let the route timer run for at least one second.','Deja correr el cronómetro al menos un segundo.'))
    data.sessions.push({id:id(),name:data.run.name,duration,net:income-expenses,at:now})
    delete data.run
    break
   }
   case 'farm': {
    const minutes = dec('minutes',1,1440)
    const income = int('income')
    const expenses = int('expenses')
    const fees = int('fees')
    if (!name||[minutes,income,expenses,fees].includes(null)) return fail()
    data.farms.push({id:id(),name,minutes,income,expenses,fees,...(val('actual')?{actual:true,at:now}:{})})
    break
   }
   case 'plot': {
    const berry = berryItems().find(row=>row.n===val('berryChoice'))
    const planted = new Date(String(val('planted'))).getTime()
    const grow = dec('grow',0.1,336)
    const first = dec('first',0,336)
    const interval = dec('interval',0.25,336)
    const yieldCount = dec('yield',0,999)
    const count = int('count',1,200)
    const cost = int('cost')
    if (!berry||!name||!Number.isFinite(planted)||planted>now||[grow,first,interval,yieldCount,count,cost,fee].includes(null)) return fail()
    if (data.plots.filter(row=>row.harvested==null).length+count>1000) return toast(t('Finish or remove active plots before adding more.','Cosecha o elimina parcelas activas antes de añadir más.'))
    while (data.plots.length+count>1000) data.plots.splice(data.plots.findIndex(row=>row.harvested!=null),1)
    for (let i=0;i<count;i++) data.plots.push({id:id(),name:count>1?`${name} #${i+1}`:name,berry:berry.n,planted,grow,first,interval,yield:yieldCount,price,cost,fee})
    break
   }
   case 'harvest': {
    const plot = data.plots.find(row=>row.id===source.dataset.marketId)
    const count = int('count',0,999)
    if (!plot||count==null||plot.harvested!=null) return fail()
    plot.harvested = count
    plot.harvestNet = plotResult(data,plot)
    break
   }
   case 'pickup': {
    const choices = pickupLocations()
    const spot = choices.find(row=>row.key===pickupChoice) || choices.find(row=>row.key==='unova undella town') || choices[0]
    const minutes = dec('minutes',1,1440)
    const encounters = int('encounters',0,1000000)
    const cash = int('cash')
    const cost = int('cost')
    if (!spot||[minutes,encounters,cash,cost].includes(null)) return fail()
    const drops = Object.fromEntries(spot.drops.map((drop,index)=>[drop.name,{
     count:int(`count${index}`,0,1000000)??0,price:int(`price${index}`)
    }]))
    data.pickup[spot.key] = {minutes,encounters,cash,cost,drops}
    break
   }
   default: return
  }
  save()
  redraw()
 }

 function clickAction(action,value) {
  const data = activeModel()
  switch (action) {
   case 'pane':
    if (!views.some(row=>row[0]===value)) return
    if(typeof trackPaneChange==='function')trackPaneChange(()=>{pane=value})
    else pane=value
    return redraw(true)
   case 'discard':
    draft = []
    return redraw()
   case 'history':
    historyFilter = value
    return redraw()
   case 'undo-trade':{
    const row=data.trades.pop()
    if(!row)return
    if(save()===false){data.trades.push(row);return}
    return redraw()
   }
   case 'gym-win': {
    const route = routeFor(data)
    if (!route.gyms.includes(value)) return
    const status = gymState(data,value)
    if (status.known && (status.until>Date.now() || status.remaining) &&
      !window.confirm(t('MarketLens shows a pending cooldown. Replace it with this recorded win?','MarketLens muestra una revancha pendiente. ¿La sustituyes por esta victoria?'))) return
    data.battles += 1
    Object.defineProperty(data.wins,nameKey(value),{value:{at:Date.now(),battle:data.battles},writable:true,configurable:true,enumerable:true})
    if (data.run?.route===route.id&&!data.run.wins.includes(value)) data.run.wins.push(value)
    break
   }
   case 'start-run': {
    const route = availableRoutes(data).find(route=>route.id===value)
    if (data.run||!route) return
    data.run = {route:route.id,name:route.name,start:Date.now(),wins:[]}
    break
   }
   case 'cancel-run':
    delete data.run
    break
   case 'farm-remove':
    data.farms = data.farms.filter(row=>row.id!==value)
    break
   case 'plot-remove':
    data.plots = data.plots.filter(row=>row.id!==value)
    break
   case 'water': {
    const plot = data.plots.find(row=>row.id===value)
    if (!plot || plot.harvested!=null || plotState(plot).kind==='harvest') return
    plot.watered = Date.now()
    break
   }
   case 'pickup-select':
    pickupChoice = value
    return redraw()
   default: return
  }
  save()
  redraw()
 }

 function tick(now=Date.now()) {
  if (!state.v2?.market) return
  const data = model()
  const due = {harvest:[],water:[]}
  for (const plot of data.plots) {
   const {kind,until} = plotState(plot,now)
   if (!Object.hasOwn(due,kind)||until>now||plot.alerted===`${kind}-${until}`) continue
   plot.alerted = `${kind}-${until}`
   due[kind].push(plot.name)
  }
  const alerts = []
  for (const [kind,names] of Object.entries(due)) {
   if (!names.length) continue
   const label = kind==='harvest'?t('Berry harvest','Cosecha de bayas'):t('Berry moisture check','Revisión de humedad')
   alerts.push(`${label} · ${names.length===1?names[0]:`${names.length} ${t('plots','parcelas')}`}`)
  }
  if (alerts.length) {
   save()
   if (typeof timerAlert==='function') timerAlert({name:alerts.join(' · '),until:now})
   else toast(alerts.join(' · '))
  }
  const root = document.getElementById('marketLens')
  if (!root) return
  const dueCount = root.querySelector('[data-market-live="due"]')
  const harvestCount = root.querySelector('[data-market-live="harvest"]')
  if (dueCount || harvestCount) {
   const statuses = data.plots.map(plot=>plotState(plot,now))
   const dueLabel = plotsDue(statuses.filter(status=>status.kind!=='harvested'&&status.until<=now).length)
   const harvestLabel = String(statuses.filter(status=>status.kind==='harvest').length)
   if (dueCount && dueCount.textContent!==dueLabel) dueCount.textContent = dueLabel
   if (harvestCount && harvestCount.textContent!==harvestLabel) harvestCount.textContent = harvestLabel
  }
  for (const node of root.querySelectorAll('[data-market-gym]')) {
   const label = gymLabel(data,node.dataset.marketGym,now)
   if (node.textContent!==label) node.textContent=label
  }
  for (const node of root.querySelectorAll('[data-market-plot]')) {
   const plot = data.plots.find(row=>row.id===node.dataset.marketPlot)
   if (!plot) continue
   const label = plotLabel(plot,now)
   if (node.textContent!==label) node.textContent=label
  }
  const clock = root.querySelector('[data-market-elapsed]')
  if (clock&&data.run) clock.textContent = statusClock(now-data.run.start)
 }

 document.addEventListener('click',event=>{
  const control = event.target.closest?.('#marketLens [data-market-act]')
  if (control) clickAction(control.dataset.marketAct,control.dataset.marketValue)
 })
 document.addEventListener('submit',event=>{
  const source = event.target.closest?.('#marketLens [data-market-form]')
  if (!source) return
  event.preventDefault()
  submitAction(source.dataset.marketForm,new FormData(source),source)
 })
 document.addEventListener('change',event=>{
  const control = event.target.closest?.('#marketLens select')
  if (!control) return
  activeModel()
  if (control.name==='routeChoice') routeChoice = control.value
  else if (control.name==='berryChoice') berryChoice = control.value
  else if (control.name==='pickupChoice') pickupChoice = control.value
  else return
  if (control.name==='berryChoice') {
   const berry = berryItems().find(row=>row.n===control.value)
   if (!berry) return
   const [grow,low,high] = berry.b
   for (const [name,value] of Object.entries({grow,first:grow<=20?6:7,interval:grow<=20?10:13,yield:(low+high)/2})) control.form.elements.namedItem(name).value = value
   const recipe = control.form.querySelector('.mlHint')
   if (recipe) recipe.innerHTML = `${esc(typeof seed==='function'?seed(berry):berry.n)} · ${low}–${high} ${t('berries in the local recipe','bayas según la receta local')} · ${link('berries',t('Watering guide','Guía de riego'))}`
   return
  }
  redraw()
 })

 function itinerary(){
  const data=model()
  return presets.flatMap(({id,name,gyms})=>gyms.map((gym,i)=>({id:id+'-'+i,region:name,gym,...gymState(data,gym)})))
 }
 function recordStop(stop){
  const row=itinerary().find(r=>r.id===stop)
  if(!row||row.remaining||row.until>Date.now())return false
  const data=model(),gym=row.gym,old=data.wins[nameKey(gym)],prior=data.run?.wins.slice()
  data.battles++
  data.wins[nameKey(gym)]={at:Date.now(),battle:data.battles}
  if(data.run&&availableRoutes(data).find(r=>r.id===data.run.route)?.gyms.includes(gym)&&!data.run.wins.includes(gym))data.run.wins.push(gym)
  if(save(false,{gym:nameKey(gym)}))return true
  data.battles--
  if(old)data.wins[nameKey(gym)]=old
  else delete data.wins[nameKey(gym)]
  if(prior)data.run.wins=prior
  return false
 }
 return {view,ingest,summary,tick,itinerary,recordStop,routeState:()=>[pane,historyFilter],sectionLabels:()=>views.map(([id,en,es])=>[id,t(en,es)]),lastPrice:name=>quote(model(),name),openSection(k,q=''){if(views.some(([id])=>k===id)){activeModel();pane=k;historyFilter=q}}}
})()



