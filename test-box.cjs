const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const { gunzipSync } = require('node:zlib')

const data = JSON.parse(gunzipSync(fs.readFileSync('data.gz')))
const catalogData = JSON.parse(gunzipSync(fs.readFileSync('catalog.gz')))
const handlers = {}
const fields = {
  boxLens: { innerHTML: '', querySelector() {} },
  boxBudget: { innerHTML: '' },
  modal: { innerHTML: '', open: false, showModal() { this.open = true }, close() { this.open = false } },
  toast: {}
}
const storage = new Map()
const context = vm.createContext({
  assert, data, catalogData, fields, storage,
  document: {
    addEventListener(name, handler) { (handlers[name] ??= []).push(handler) },
    getElementById(id) { return fields[id] }
  },
  localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  FormData: class { constructor(form) { return new Map(Object.entries(form.values)) } },
  window: {}, setTimeout() {}, clearTimeout() {},
  fire(type, target) { handlers[type].forEach(fn => fn({ target, preventDefault() {} })) }
})
const source = ['base', 'builds', 'dex', 'reference', 'locale', 'box'].map(name => fs.readFileSync(name + '.js', 'utf8')).join('\n')
vm.runInContext(source + String.raw`
;[D,V]=data
pics={}
P=Object.values(D)
M=Object.entries(V).map(([n,x])=>Object.assign(x,{id:+n}))
byItem=Object.fromEntries(catalogData.map(item=>[key(item.n),item]))
const Pulse={scheduleBackup(){}}
const Places={find(){return null}}
render=()=>{fields.boxLens.innerHTML=BoxLens.view()}
const click=(action,ref='')=>fire('click',{closest:()=>({dataset:{boxAction:action,boxRef:ref}})})
const change=(id,value)=>fire('change',{id,value,dataset:{}})
const top=()=>JSON.parse(storage.get('project065-v1'))
function submitBox(name,values,ref=''){
 const error={textContent:''}
 fire('submit',{dataset:{boxForm:name,boxRef:ref},values,querySelector:()=>error})
 return error.textContent
}
const equal=(actual,expected)=>assert.equal(JSON.stringify(actual),JSON.stringify(expected))

state.team=[445,25]
assert.equal(BoxLens.ingest('unrecognized words','party'),false)
assert.equal(BoxLens.ingest('1. Breloom Lv. 50 | IVs: 31/31/—/0/—/31\n2. Pikachu\n3. Breloom\nUnclear OCR', 'party'),true)
assert.equal(page,'BoxLens')
assert.match(fields.boxLens.innerHTML,/Review captured Pokémon/)
assert.match(fields.boxLens.innerHTML,/31\/31\/\/0\/\/31/)
assert.match(fields.boxLens.innerHTML,/Unclear OCR/)
assert.equal(BoxLens.inventory().length,0)
equal(state.team,[445,25])
assert.match(submitBox('import',{keep0:'on','0_species':'Breloom','0_box':'Party','0_evs':'252/252/0/252/0/252'}),/510/)
assert.equal(BoxLens.inventory().length,0)
assert.equal(submitBox('import',{keep0:'on','0_species':'Breloom','0_box':'Party','0_ivs':'31/31//0//31','0_level':'50',keep1:'on','1_species':'Pikachu','1_box':'Party',keep2:'on','2_species':'Breloom','2_box':'Party'}),'')
equal(BoxLens.inventory()[0].ivs,[31,31,null,0,null,31])
assert.equal(BoxLens.summary().party,3)
assert.equal(top().v2.box.entries.length,3)
equal(state.team,[445,25])
click('sync')
assert.match(fields.modal.innerHTML,/Breloom, Pikachu/)
assert.match(fields.modal.innerHTML,/up to six distinct species/)
equal(state.team,[445,25])
click('syncApply')
equal(state.team,[286,25])
const originalParty=BoxLens.inventory()[0]
assert.equal(BoxLens.ingest('Species: Breloom Lvl. 50 (M)\nIV | EV\nHP 31 4\nAtk 31 252\nSpeed 31 252', 'summary'),true)
assert.match(fields.boxLens.innerHTML,/value="4\/252\/\/\/\/252"/)
assert.match(fields.boxLens.innerHTML,/Save to/)
assert.equal(submitBox('import',{keep0:'on','0_species':'Breloom','0_ivs':'31/31////31','0_evs':'4/252////252','0_ability':'Poison Heal','0_destination':originalParty.id}),'')
assert.equal(BoxLens.inventory().length,3)
assert.equal(BoxLens.inventory()[0].box,'Party')
assert.equal(BoxLens.inventory()[0].ability,'Poison Heal')
equal(BoxLens.inventory()[0].evs,[4,252,null,null,null,252])

assert.equal(BoxLens.ingest('Punchy (Shroomish) (F) @ Oran Berry\nLevel: 30\nAbility: Poison Heal\nIVs: 31 Atk / 31 Spe\nAdamant Nature\n- Tackle','summary'),true)
assert.match(fields.boxLens.innerHTML,/value="Punchy"/)
assert.match(fields.boxLens.innerHTML,/value="Oran Berry"/)
assert.match(fields.boxLens.innerHTML,/value="\/31\/\/\/\/31"/)
assert.match(fields.boxLens.innerHTML,/value="Tackle"/)
click('discard')
assert.equal(submitBox('entry',{species:'Shroomish',name:'<b>Punchy</b>',gender:'F',nature:'Adamant',ability:'Poison Heal',ivs:'31 Atk / 31 Spe',evs:'100/100/50/50/50/50',breeder:'on'}),'')
const sourceRow=BoxLens.inventory().at(-1)
assert.equal(BoxLens.breeders().at(-1).species,285)
assert.match(fields.boxLens.innerHTML,/&lt;b&gt;Punchy&lt;\/b&gt;/)
assert.doesNotMatch(fields.boxLens.innerHTML,/<b>Punchy<\/b>/)
sourceRow.ivs[1]=0
assert.equal(BoxLens.inventory().at(-1).ivs[1],31)

assert.equal(BoxLens.openPlan(286),true)
assert.match(fields.boxLens.innerHTML,/Keep Shroomish unevolved until it learns Spore at Lv\. 40/)
assert.ok(fields.boxLens.innerHTML.indexOf('Keep Shroomish')<fields.boxLens.innerHTML.indexOf('Shroomish → Breloom'))
assert.match(fields.boxLens.innerHTML,/False Swipe/)
assert.match(fields.boxLens.innerHTML,/Route 119/)
change('boxPlanSource',sourceRow.id)
assert.match(fields.boxLens.innerHTML,/Remove excess EVs/)
assert.match(fields.boxLens.innerHTML,/Qualot Berry/)
assert.match(fields.boxLens.innerHTML,/Key IVs for this build/)
change('boxRegion','Unova')
assert.match(fields.boxLens.innerHTML,/Bouffalant/)
assert.match(fields.boxLens.innerHTML,/Dark grass · winter/)
change('boxMultiplier','2')
assert.match(fields.boxLens.innerHTML,/20 EV/)
const rowID=sourceRow.id
assert.equal(submitBox('entry',{species:'Breloom',gender:'F',nature:'Adamant',ability:'Poison Heal',item:'Toxic Orb',ivs:'31/31/31/0/31/31',evs:'18/252/0/0/0/240',moves:'False Swipe, Spore, Substitute, Rock Slide',breeder:'on'},rowID),'')
assert.equal(BoxLens.summary().ready,1)
state.language='es'
render()
assert.match(fields.boxLens.innerHTML,/Lista de preparación/)
assert.match(fields.boxLens.innerHTML,/En inventario/)

click('panel','cost')
assert.match(fields.boxLens.innerHTML,/Coste del equipo/)
assert.equal(submitBox('costs',{'286_0':'1000','286_1':'500','286_2':'0','25_2':'50'}),'')
equal(top().v2.box.costs[286],[1000,500,0,null])
assert.match(fields.boxLens.innerHTML,/¥1[.\s]?550/)
assert.match(fields.boxLens.innerHTML,/4 \/ 8/)

state.v2={box:{entries:[null,{species:'invalid'}, {id:'entry-1',species:25,ivs:[999,31],evs:[252,252,252],moves:['<evil>'],level:-100}],plans:[false,{id:'plan-2',species:286,role:-1,entryId:'entry-1',done:{}}],costs:{25:[-1]},serial:'bad'}}
assert.equal(BoxLens.inventory().length,1)
equal(BoxLens.inventory()[0].ivs,[null,31,null,null,null,null])
equal(BoxLens.inventory()[0].evs,[null,null,null,null,null,null])
assert.equal(BoxLens.inventory()[0].level,null)
assert.equal(BoxLens.summary().plans,1)
assert.equal(state.v2.box.plans[0].entryId,'')
assert.equal(state.v2.box.serial,2)

assert.equal(BoxLens.ingest('Pikachu', 'party'),true)
assert.match(fields.boxLens.innerHTML,/id="boxReview"/)
const beforePreview=state.v2
state.v2={box:{}}
assert.equal(BoxLens.summary().owned,0)
state.v2=beforePreview
render()
assert.match(fields.boxLens.innerHTML,/id="boxReview"/)
state.v2.box=JSON.parse(JSON.stringify(state.v2.box))
assert.equal(submitBox('import',{keep0:'on','0_species':'Pikachu','0_box':'Party'}),'')
assert.equal(BoxLens.inventory().length,1,'A staged review cannot be saved into restored data')
render()
assert.doesNotMatch(fields.boxLens.innerHTML,/id="boxReview"/)
click('edit','entry-1')
assert.match(fields.boxLens.innerHTML,/id="boxEdit"/)
state.v2.box=JSON.parse(JSON.stringify(state.v2.box))
render()
assert.doesNotMatch(fields.boxLens.innerHTML,/id="boxEdit"/)
`, context)
console.log('BoxLens inventory, staged import, party sync, build prep, costs and backup validation passed')
