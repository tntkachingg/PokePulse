const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {gunzipSync} = require('node:zlib')
const {createContext, runInContext} = require('node:vm')

const read = name => readFileSync(join(__dirname, name))
const data = JSON.parse(gunzipSync(read('data.gz')))
data[2] = JSON.parse(gunzipSync(read('catalog.gz')))
const events = new Map()
let writes = 0
const document = {
  getElementById() { return null },
  addEventListener(type, fn) { events.set(type, fn) }
}
const context = createContext({
  document, sourceData: data, localStorage: {getItem() {}, setItem() {writes++}},
  Pulse: {scheduleBackup() {}}, console
})
const files = ['base', 'places-kanto-johto', 'places-hoenn-sinnoh', 'places-unova', 'places', 'journey']
const source = files.map(file => read(file + '.js').toString()).join('\n')
runInContext(source + '\n;[D, V, I, pics] = sourceData; P = Object.values(D); Places.init(); function helpText(en, es) {return state.language === "es" ? es : en} function translate(s) {return s}', context)
const use = expression => runInContext(expression, context)
const html = () => use('Journey.view()')
const trip = () => html().split('<div class="journey-trip">')[1].split('</div>')[0]
const journey = () => use('state.v2.journey')
const place = (region, name) => use('Places.find(' + JSON.stringify(region) + ',' + JSON.stringify(name) + ')')
const call = (text, kind = 'town') => use('Journey.ingest(' + JSON.stringify(text) + ',' + JSON.stringify(kind) + ')')
const focus = (region, name) => use('Journey.focus(' + JSON.stringify(place(region, name).id) + ')')
const click = (action, value = '') => events.get('click')({target: {closest(selector) {
  assert.equal(selector, '[data-journey-action]')
  return {dataset: {journeyAction: action, journeyValue: String(value)}}
}}})
const check = (action, value, checked = true) => events.get('change')({target: {
  dataset: {journeyCheck: action}, value: String(value), checked
}})

assert.equal(call('Route 1'), false)
assert.equal(call('Nuvema Town\nCastelia City'), false)
assert.equal(call('Pallet Town', 'inventory'), false)
assert.equal(call('You are in Pallet Town\nKanto'), true)
assert.equal(call('Kanto Route 1'), true)
assert.equal(journey().current, place('Kanto', 'Route 1').id)
assert.equal(call('Ubicación: Ciudad Carmín'), true)
assert.equal(journey().current, place('Kanto', 'Vermilion City').id)
assert.equal(call('Teselia\nRuta 1'), true)
assert.equal(journey().current, place('Unova', 'Route 1').id)
assert.equal(call('Kanto\nTeselia\nRuta 1'), false)
assert.equal(call('Unova Route 100'), false)
assert.equal(use('Journey.focus("bad-id")'), false)

function selectPlace(field, value) {
  let focused = false
  const dataset = {journeyField: field}
  const target = {dataset,value,matches:()=>false}
  const replacement = {dataset,value,focus(){focused=true}}
  document.getElementById = id => id === 'journey-view' ? {querySelectorAll:()=>[replacement]} : null
  try {
    const before = writes
    events.get('change')({target})
    assert.equal(focused,true)
    assert.equal(writes,before+1)
  } finally {
    document.getElementById = () => null
  }
}
use('page = "Journey"')
selectPlace('journey-destination', place('Kanto','Pallet Town').id)
assert.equal(journey().destination,place('Kanto','Pallet Town').id)
selectPlace('journey-current', place('Kanto','Pewter City').id)
assert.equal(journey().current,place('Kanto','Pewter City').id)

const samples = [
  ['Kanto','Pallet Town','Cerulean City','Mt. Moon','parcel'],
  ['Johto','Violet City','Azalea Town','Union Cave',''],
  ['Hoenn','Petalburg City','Rustboro City','Petalburg Woods',''],
  ['Sinnoh','Jubilife City','Floaroma Town','Ravaged Path',''],
  ['Unova','Nacrene City','Castelia City','Pinwheel Forest','skull']
]
for (const [region, start, end, via, milestone] of samples) {
  assert.equal(call(region + '\n' + start), true, region + ' current location')
  assert.equal(focus(region, end), true, region + ' destination')
  assert(html().includes('data-journey-region="' + region + '"'))
  assert(trip().includes(via), region + ' route via ' + via)
  if (milestone) check('milestone', milestone)
  assert.equal(use('Journey.summary().region'), region)
}

call('Pallet Town')
focus('Kanto', 'Cinnabar Island')
assert.match(html(), /Before you leave[\s\S]*Soul Badge · Surf/)
click('tool', 'Kanto|surf')
check('badge', 4)
assert.doesNotMatch(html(), /Before you leave/)
assert.match(html(), /Route 21/)
call('Nuvema Town')
focus('Johto', 'Olivine City')
assert.match(html(), /Unlock region travel with four badges/)
check('badge', 0)
check('badge', 1)
check('badge', 2)
check('badge', 3)
assert.doesNotMatch(html(), /Unlock region travel with four badges/)
assert.match(html(), /Speak to the captain/)
focus('Unova', 'Challenger\'s Cave')
assert.match(html(), /no verified connection/)

click('section', 'story')
assert.match(html(), /Gym badges/)
assert.match(html(), /Level cap/)
click('section', 'dex')
click('caught', '25')
assert.equal(use('Journey.summary().caught'), 1)
click('ot', '25')
assert.equal(use('Journey.summary().ot'), 1)
assert.match(html(), /Collection optimizer/)
click('ot', '25')
assert.equal(use('Journey.summary().ot'), 0)
assert.equal(use('Journey.summary().caught'), 1)
click('caught', '25')
assert.equal(use('Journey.summary().caught'), 0)

click('section', 'hidden')
const hiddenInput = html().match(/data-journey-check="hidden" value="([^"]+)"/)[1]
const original = hiddenInput.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&')
check('hidden', original)
assert.equal(use('Journey.summary().hidden'), 1)
check('hidden', 'fake item')
assert.equal(use('Journey.summary().hidden'), 1)
check('hidden', original, false)
assert.equal(use('Journey.summary().hidden'), 0)

click('section', 'quests')
const questForm = {id: 'journey-quest-form', elements: {
  title: {value: 'Find <img src=x>'}, note: {value: 'Check the east entrance.'},
  'journey-quest-place': {value: place('Unova', 'Castelia City').id}
}}
events.get('submit')({target: questForm, preventDefault() {}})
assert.match(html(), /&lt;img src=x&gt;/)
assert.doesNotMatch(html(), /<img src=x>/)
assert.equal(use('Journey.summary().quests'), 1)
check('quest', journey().quests[0].id)
assert.equal(use('Journey.summary().quests'), 0)
click('removequest', journey().quests[0].id)
assert.equal(journey().quests.length, 0)

use('state.language = "es"')
click('section', 'map')
assert.match(html(), /Planificador de rutas/)
assert.match(html(), /Teselia/)
assert.equal(call('Ciudad Portual'), true)
assert.match(html(), /Ciudad Portual/)

use('globalThis.first = state.v2.journey; state.v2.journey = {"region":"missing","section":"__proto__","current":{},"dex":{"25":"ot","667":"ot","-1":"caught"},"hidden":{"made-up":true},"quests":[null,123,{"id":"evil","title":15}],"progress":{"Kanto":{"badges":{"2":1,"3":true}}}}')
assert.equal(use('Journey.summary().region'), 'Kanto')
assert.equal(use('Journey.summary().current'), null)
assert.equal(use('Journey.summary().caught'), 1)
assert.equal(use('Journey.summary().hidden'), 0)
assert.equal(use('Journey.summary().badges'), 1)
assert.equal(use('Journey.summary().quests'), 0)
assert.match(html(), /Mapa/)
use('state.v2.journey = first')
assert.equal(use('Journey.summary().region'), 'Hoenn')
assert.equal(use('Journey.summary().current.name'), 'Slateport City')

console.log('Journey routes, progression, town OCR handoff, collection and profile isolation verified.')
