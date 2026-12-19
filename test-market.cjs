const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {gunzipSync} = require('node:zlib')
const vm = require('node:vm')

const read = file => readFileSync(join(__dirname,file))
const load = file => JSON.parse(gunzipSync(read(file)))
const [species] = load('data.gz')
const items = load('catalog.gz')
const events = new Map()
const alerts = []
const notices = []
const hour = 3600000
let now = new Date(2026,11,18,12).getTime()
let writes = 0
const state = {language:'en'}
class Clock extends Date { static now() { return now } }
const context = {
 state, Date:Clock, I:items, P:Object.values(species),
 esc:value=>String(value??'').replace(/[<>&"']/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[char])),
 norm:value=>String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),
 ic:()=>'', seed:()=>'', window:{confirm:()=>true}, save(){ writes++ },
 timerAlert:alert=>alerts.push(alert),toast:message=>notices.push(message),
 document:{addEventListener:(type,handler)=>events.set(type,handler),getElementById:()=>null},
 FormData:class {constructor(form){this.values=form.values} get(key){return this.values[key]??null}}
}
const market = vm.runInNewContext(`${read('market.js')}\nMarketLens`,context)
const submit = (action,values,plot='') => {
 let prevented = false
 events.get('submit')({target:{closest:()=>({dataset:{marketForm:action,marketId:plot},values})},preventDefault(){prevented=true}})
 assert(prevented)
}
const click = (action,value='') => events.get('click')({target:{closest:()=>({dataset:{marketAct:action,marketValue:value}})}})
const store = () => state.v2.market
const inspect = value => JSON.parse(JSON.stringify(value))

assert.equal(market.ingest('Leppa Berry | 1,250 | 3','wild'),false)
assert.equal(market.ingest('GTL\nListings\nPrice','market'),false)
assert.equal(market.ingest('GTL\nLeppa Berry | 1,250 | 3\nRare Candy 2x $10,000\nStar Piece\n¥20.000\n$750 Potion','market'),true)
assert.match(market.view(),/Review visible GTL listings/)
assert.match(market.view(),/name="price2" value="20000"/)
assert.match(market.view(),/name="name3" value="Potion"/)
assert.equal(writes,0)
assert.equal(market.summary().observations,0)
const beforePreview = state.v2
state.v2 = {market:{}}
assert.equal(market.summary().observations,0)
state.v2 = beforePreview
assert.match(market.view(),/Review visible GTL listings/)
submit('review',{include0:'on',name0:'Leppa Berry',price0:'1234',qty0:'3',include1:'on',name1:'Rare Candy',price1:'10000',qty1:'2'})
assert.equal(writes,1)
assert.equal(store().prices.length,2)
assert.deepEqual(inspect(store().prices[0]),{name:'Leppa Berry',price:1234,quantity:3,source:'capture',at:now})
assert.match(market.view(),/Local price history/)
click('history','Leppa Berry')
assert.match(market.view(),/Latest unit price/)
assert.doesNotMatch(market.view(),/<td>¥10,000/)

click('pane','profit')
submit('profit',{name:'Rare Candy',qty:'2',buy:'1000',sale:'',extra:'99',fee:'400'})
assert.match(market.view(),/¥17,501/)
submit('profit',{name:'Rare Candy',qty:'3',buy:'100',extra:'0',rate:'10',cap:'1200',minimum:'50'})
assert.match(market.view(),/¥28,500/)

submit('profit',{name:'Rare Candy',qty:'9',buy:'100',sale:'-1',extra:'0'})
assert.match(notices.at(-1),/Check the required fields/)
assert.match(market.view(),/28,500/)

click('pane','portfolio')
submit('trade',{name:'Leppa Berry',side:'buy',qty:'10',price:'500',fee:'500'})
submit('trade',{name:'Leppa Berry',side:'buy',qty:'10',price:'700',fee:'500'})
submit('trade',{name:'Leppa Berry',side:'sell',qty:'15',price:'1500',fee:'750'})
assert.match(market.view(),/¥12,000/)
assert.match(market.view(),/¥6,170/)
submit('trade',{name:'Leppa Berry',side:'sell',qty:'9',price:'1500',fee:'750'})
assert.equal(store().trades.length,3)
assert.match(notices.at(-1),/exceeds your recorded units/)
submit('valuation',{name:'Leppa Berry',price:'1500'})
assert.match(market.view(),/¥7,500/)
const valuationWrites = writes
submit('valuation',{name:'Leppa Berry',price:'-1'})
assert.equal(writes,valuationWrites)
assert.equal(store().values['leppa berry'].price,1500)
submit('valuation',{name:'Leppa Berry',price:''})
assert.equal(store().values['leppa berry'],undefined)
assert.equal(market.summary().assets,1)
click('undo-trade')
assert.equal(store().trades.length,2)

click('pane','gym')
click('start-run','kanto')
click('gym-win','Pewter City')
assert.match(market.view(),/18:00:00 · 5 wins left/)
now += 18*hour
assert.equal(market.summary().gymReady,0)
submit('qualifying',{wins:'5'})
assert.equal(market.summary().gymReady,1)
submit('finish',{income:'150000',expenses:'10000'})
assert.equal(store().sessions[0].net,140000)
submit('route',{name:'Quick gym',gyms:'Pewter City\nCerulean City',team:'Rain team',minutes:'15',income:'12000',expenses:'0'})
assert.match(market.view(),/Rain team/)
submit('route',{name:'Notes optional',gyms:'Pewter City',team:'',minutes:'15',income:'12000',expenses:'0'})
assert.match(market.view(),/name="name" value="Notes optional"/)
events.get('change')({target:{closest:()=>({name:'routeChoice',value:'hoenn'})}})
click('start-run','hoenn')
state.v2.market = inspect(store())
assert.match(market.view(),/value="hoenn" selected/)
click('gym-win','Rustboro City')
assert.deepEqual(inspect(store().run.wins),['Rustboro City'])
click('cancel-run')

click('pane','farming')
submit('farm',{name:'Pickup trial',minutes:'30',income:'50000',expenses:'3000',fees:'2000'})
assert.match(market.view(),/¥90,000/)
assert.match(market.view(),/Gym · Kanto/)

click('pane','berries')
assert.match(market.view(),/Leppa Berry/)
submit('plot',{berryChoice:'Leppa Berry',name:'Mistralton',planted:new Date(now).toISOString(),grow:'20',first:'6',
 interval:'10',yield:'6',price:'1500',cost:'3000',fee:'500',count:'2'})
assert.equal(store().plots.length,2)
assert.match(market.view(),/¥11,000/)
const plot = store().plots[0]
now += 6*hour
market.tick()
market.tick()
assert.equal(alerts.length,1)
assert.match(alerts[0].name,/moisture check · 2 plots/)
assert.equal(market.summary().berryDue,2)
click('water',plot.id)
assert.equal(market.summary().berryDue,1)
now += 14*hour
market.tick()
assert.equal(alerts.length,2)
assert.match(alerts[1].name,/Berry harvest/)
submit('harvest',{count:'5'},plot.id)
assert.equal(plot.harvestNet,4000)
assert.equal(market.summary().berryDue,1)

click('pane','pickup')
assert.match(market.view(),/Undella Town/)
assert.match(market.view(),/Dive Ball/)
const rows = [...market.view().matchAll(/class="mlDrop">\s*<div><b>(.+?)<\/b>/g)]
const target = rows.findIndex(match=>match[1]==='Dive Ball')
assert(target>=0)
submit('pickup',{minutes:'30',encounters:'20',cash:'1000',cost:'100',
 [`count${target}`]:'3',[`price${target}`]:'100'})
assert.match(market.view(),/¥2,400/)
assert.match(market.view(),/Sample rankings/)
click('pane','farming')
assert.match(market.view(),/Pickup · Undella Town/)

state.v2.market = {
 prices:[null,{name:'<img src=x>',price:700,quantity:1,at:now},{name:'Invalid',price:-3}],
 trades:[{name:'Not held',side:'sell',quantity:1,price:5,fee:0,at:now}],
 farms:'old',plots:[{},null]
}
click('pane','prices')
assert.equal(market.summary().observations,1)
assert.match(market.view(),/1 price observation</)
assert.equal(market.summary().assets,0)
assert.equal(store().plots.length,0)
assert.match(market.view(),/&lt;img src=x&gt;/)
assert.doesNotMatch(market.view(),/<img/)
state.language = 'es'
assert.match(market.view(),/Historial local de precios/)
assert.match(market.view(),/1 precio registrado</)
console.log('MarketLens capture review, prices, profit, portfolio, gym, farming, berries, Pickup and import checks passed.')

