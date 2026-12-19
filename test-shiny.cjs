const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {runInNewContext} = require('node:vm')

const D = {19:{id:19,n:'Rattata'},25:{id:25,n:'Pikachu'}}
const state = {}
let wallTime = 1700000000000
let elapsed = 0
const warnings = []
class Clock extends Date { static now(){return wallTime} }
const lens = runInNewContext(readFileSync(join(__dirname,'shiny.js'),'utf8') + '\nShinyLens', {
 state,D,P:Object.values(D),Date:Clock,performance:{now:()=>elapsed},
 helpText:en=>en,norm:text=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),
 document:{addEventListener(){}},$:()=>null,save(){},toast:warning=>warnings.push(warning),
 sum:values=>values.reduce((total,value)=>total+value,0)
})
const data = () => state.v2.shiny
const copy = value => JSON.parse(JSON.stringify(value))
const wild = text => lens.ingest(text,'wild',true)

assert.equal(lens.add([25,25,25,25,25]),true)
assert.equal(lens.summary().active,true)
assert.equal(data().pp,15)
assert.equal(data().hunt.ppSpent,5)
assert.equal(data().hunt.hordes,1)
assert(Math.abs(lens.summary().probability - 100*(1-(1-1/30000)**5)) < 1e-9)
lens.undo()
assert.equal(lens.summary().count,0)
assert.equal(data().pp,20)
assert.equal(data().hunt.ppSpent,0)
assert.equal(data().hunt.hordes,0)

data().pp=2
assert.equal(lens.add([19,19,19]),true)
assert.equal(data().pp,0)
assert.equal(data().hunt.ppSpent,2)
assert.match(warnings.at(-1),/Sweet Scent/)
const saved = copy(data())
assert.equal(lens.validate(saved),saved)
const invalid = copy(saved)
invalid.hunt.undo[0].ids=[25]
assert.throws(()=>lens.validate(invalid),/Invalid hunt data/)
invalid.hunt.undo[0].ids=[]
assert.throws(()=>lens.validate(invalid),/Invalid hunt data/)
invalid.hunt.undo[0].ids=[19]
invalid.hunt.undo[0].delta=1
assert.throws(()=>lens.validate(invalid),/Invalid hunt data/)
lens.undo()
assert.equal(data().pp,2)
assert.equal(data().hunt.ppSpent,0)
assert.equal(lens.summary().count,0)

assert.equal(wild('Wild Rattata Lv 12'),false)
lens.interruptReader()
assert.equal(wild('Wild Rattata Lv 12'),false)
assert.equal(wild('Wild Rattata Lv 12'),true)
assert.equal(wild(''),false)
lens.interruptReader()
assert.equal(wild(''),false)
assert.equal(wild('Wild Rattata Lv 12'),false)
assert.equal(lens.summary().count,1)

elapsed=2500
wallTime-=3600000
assert.equal(lens.checkpoint(),true)
assert.equal(lens.summary().seconds,2)
elapsed=3300
lens.finish()
assert.equal(lens.summary().active,false)
assert.equal(lens.summary().count,0)
assert.equal(data().history[0].seconds,3)
lens.validate(data())
console.log('ShinyLens PP undo, interrupted readings, timer and backup validation passed.')
