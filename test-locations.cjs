// Run with node test-locations.cjs, optionally passing a built PokePulse.html.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const {gzipSync, gunzipSync} = require('node:zlib')

const read = name => readFileSync(join(__dirname, name))
function sourceBundle() {
  const modules = read('build.py').toString().match(/for k in '([^']+)'\.split\(\)/)?.[1]
  assert(modules, 'Expected the script list in build.py')
  const data = JSON.parse(gunzipSync(read('data.gz')))
  data[2] = JSON.parse(gunzipSync(read('catalog.gz')))
  return {
    data: gzipSync(JSON.stringify(data)).toString('base64'),
    js: modules.split(/\s+/).map(name => read(name + '.js').toString()).join('\n')
  }
}
function builtBundle(file) {
  const html = readFileSync(file, 'utf8')
  return {
    data: html.match(/id="payload">([^<]+)<\/script>/)?.[1],
    js: html.match(/<script>([\s\S]*?)<\/script>/)?.[1]
  }
}

const bundle = process.argv[2] ? builtBundle(process.argv[2]) : sourceBundle()
const startup = bundle.js?.lastIndexOf('start().then(')
assert(bundle.data && startup >= 0, 'Expected the application payload and startup')

const actionsIn = html => Array.from(html.matchAll(/data-act="([^"]+)"/g), match => match[1])
const fields = {}
const listeners = new Map()
const prefs = new Map()
const document = {
  body: {},
  documentElement: {style: {setProperty() {}}},
  addEventListener(type, callback) { listeners.set(type, callback) },
  getElementById(id) { return fields[id] ?? null }
}
const localStorage = {
  getItem: key => prefs.get(key) ?? null,
  setItem: (key, value) => prefs.set(key, value),
  removeItem: key => prefs.delete(key)
}
const window = {URL, scrollY: 0, scrollTo(_left, top) { this.scrollY = top }}
const setInterval = () => 0
const setTimeout = () => 0
let requests = 0
const fetch = async () => { requests++; throw Error('Unexpected network request') }

function clickAction(action, html) {
  assert(actionsIn(html).includes(action), 'Expected rendered action ' + action)
  const button = {dataset: {act: action}}
  listeners.get('click')({target: {closest: selector => selector === '[data-act]' ? button : null}})
}

for (const id of ['view', 'side', 'bar', 'modal', 'moves', 'species', 'search', 'suggest', 'toast',
  'catalogList', 'books', 'detail', 'placeQ', 'placeRegion', 'placeResults', 'placeList',
  'placeDetail', 'placeFilter', 'placeRows']) {
  fields[id] = {
    id, innerHTML: '', value: '', open: false, dataset: {},
    classList: {remove() {},contains(){return false}},
    closest() { return null },
    focus() { this.focused = true },
    select() { this.selected = true },
    showModal() { this.open = true },
    close() { this.open = false },
    querySelectorAll() { return [] },
    get children() { return actionsIn(this.innerHTML).map(action => ({click: () => clickAction(action, this.innerHTML)})) }
  }
}
fields.payload = {textContent: bundle.data, remove() { delete fields.payload }}

async function check() {
  await start()
  const kanto = Places.find('Kanto', 'Route 1')
  const unova = Places.find('Unova', 'Route 1')
  const slateport = Places.find('Hoenn', 'Slateport City')
  const petalburg = Places.find('Hoenn', 'Petalburg City')
  assert(kanto && unova && slateport && petalburg, 'Both numbered routes and named cities are indexed')
  assert.notEqual(kanto.id, unova.id)
  assert.deepEqual(Places.list('Route 1').map(place => place.region).sort(), ['Kanto', 'Unova'])
  assert.deepEqual(Places.list('Ruta 1').map(place => place.region).sort(), ['Kanto', 'Unova'])
  assert.deepEqual(Places.list('Kanto Route 1').map(place => place.id), [kanto.id])
  assert.deepEqual(Places.list('Route 1', 'Unova').map(place => place.id), [unova.id])
  for (const [region, name] of [['Kanto', 'Route 10'], ['Kanto', 'Route 11'], ['Hoenn', 'Route 101']]) {
    assert(Places.find(region, name), name + ' is searchable as a separate location')
  }
  assert.equal(Places.find('Hoenn', 'Route 1'), null)
  assert.equal(Places.find('Kanto', 'ROUTE 1 (Day/Morning/SEASON3)').id, kanto.id)
  assert(kanto.encounters.some(({row}) => row[1].includes('SEASON3')), 'Keep seasonal encounter conditions')
  assert(kanto.encounters.some(({p}) => p.n === 'Pidgey') && !kanto.encounters.some(({p}) => p.n === 'Patrat'))
  assert(unova.encounters.some(({p}) => p.n === 'Patrat') && !unova.encounters.some(({p}) => p.n === 'Pidgey'))
  assert(slateport.items.some(({x, row}) => x.n === 'TM - False Swipe' && row[0] === 'Shop'))
  assert.equal(Places.find('Hoenn', 'Petalburg City · Poké Mart').id, petalburg.id)
  const indexed = Places.list('')
  assert.equal(new Set(indexed.map(place => place.id)).size, indexed.length, 'Location IDs are unique')
  assert.equal(indexed.length,445,'Bundled geography changed. Check region counts and docs.')
  assert.deepEqual([...new Set(indexed.map(p=>p.region))].sort(),['Hoenn','Johto','Kanto','Sinnoh','Unova'])
  for(const [region,n] of [['Kanto',5],['Johto',34]]){
    const name='Route '+n
    assert.equal(Places.find(region,name+' (Daycare)').name,name+' Day Care')
    assert.equal(Places.find(region,name).name,name)
  }
  assert.equal(Places.list('Rt12','Kanto')[0].name,'Route 12')
  assert.equal(Places.list('cafe sonata','Unova')[0].name,'Castelia City')
  let indexedItems=0,indexedEncounters=0
  for(const p of P)for(const row of p.l){
    const [r,s]=row, place=Places.find(r,s)
    if(!place){assert.deepEqual([r,s],['Sinnoh','Honey Tree']);continue}
    assert.equal(place.region,r)
    assert(place.encounters.some(e=>e.p===p&&e.row===row),r+' '+s+' lost '+p.n)
    indexedEncounters++
  }
  for(const x of I)for(const row of x.src){
    const [,r,s]=row, places=Places.targets(r,s)
    if(r==='All regions'){assert.equal(places.length,0);continue}
    if(!places.length){assert.match(s,/^(?:All Marts\b|Caves$|Honey Tree$|Phenomenon encounters$)/i);continue}
    for(const place of places){
      assert.equal(place.region,r)
      assert(place.items.some(e=>e.x===x&&e.row===row),r+' '+s+' lost '+x.n)
    }
    indexedItems++
  }
  console.log('Verified '+indexed.length+' sites, '+indexedEncounters+' encounter rows and '+indexedItems+' item source rows')
  for (const place of indexed) {
    assert(place.near.trim(),place.name+' is missing landmarks')
    assert.equal(typeof place.id, 'string')
    assert(Array.isArray(place.items) && Array.isArray(place.encounters))
  }
  for (const [region, name] of [
    ['All regions', 'Global Trade Link'],
    ['All regions', 'Gift Shop'],
    ['All regions', 'All Department Stores (After 8 Gym Badges)'],
    ['Unova', 'Castelia, Driftveil or Pokémon League Mart']
  ]) {
    assert.equal(Places.find(region, name), null, name + ' is not one concrete location')
    assert(!Places.list(name).some(place => place.name === name), name + ' is not a directory entry')
  }
  assert.deepEqual(Places.targets('Unova', 'Castelia, Driftveil or Pokémon League Mart').map(place => place.name).sort(),
    ['Castelia City', 'Driftveil City', 'Pokémon League'])

  clickAction('go:Locations', fields.side.innerHTML)
  assert.equal(page, 'Locations')
  assert.match(fields.view.innerHTML, /id="placeQ"/)
  assert.match(fields.view.innerHTML, /id="placeRegion"/)
  fields.placeQ.value = 'Route 1'
  listeners.get('input')({target: fields.placeQ})
  fields.placeRegion.value = 'Kanto'
  listeners.get('change')({target: fields.placeRegion})
  assert.equal(Places.state.q, 'Route 1')
  assert.equal(Places.state.region, 'Kanto')
  clickAction('place:' + kanto.id, Places.view())
  assert.match(Places.view(), /Pidgey/)
  assert.doesNotMatch(Places.view(), /Patrat/)
  assert(actionsIn(Places.view()).includes('place:' + Places.find('Kanto', 'Pallet Town').id))
  fields.placeFilter.value = 'Patrat'
  listeners.get('input')({target: fields.placeFilter})
  assert.match(fields.placeRows.innerHTML, /No matching records here/)
  fields.placeFilter.value = 'Pidgey'
  listeners.get('input')({target: fields.placeFilter})
  assert.match(fields.placeRows.innerHTML, /Pidgey/)
  assert.doesNotMatch(fields.placeRows.innerHTML, /Rattata/)

  clickAction('go:Wiki', fields.side.innerHTML)
  act('fullItem:tmfalseswipe')
  assert.match(fields.view.innerHTML, /Slateport City/)
  const wikiFilters = JSON.stringify(atlas)
  const wikiScroll = 375
  window.scrollY = wikiScroll
  fields.catalogList.scrollTop = 48
  clickAction('place:' + slateport.id, fields.view.innerHTML)
  assert.equal(page, 'Locations')
  assert.equal(Places.state.chosen, slateport.id)
  assert.match(Places.view(), /Slateport City/)
  clickAction('pageBack', fields.bar.innerHTML)
  assert.equal(page, 'Wiki')
  assert.equal(JSON.stringify(atlas), wikiFilters)
  assert.equal(window.scrollY, wikiScroll)
  assert.equal(fields.catalogList.scrollTop, 48)
  assert.match(fields.view.innerHTML, /TM - False Swipe/)

  clickAction('place:' + slateport.id, fields.view.innerHTML)
  clickAction('placePane:items', Places.view())
  clickAction('placeItem:tmfalseswipe', fields.placeDetail.innerHTML)
  assert.equal(page, 'Wiki')
  assert.match(fields.view.innerHTML, /Slateport City/)
  assert(!actionsIn(fields.view.innerHTML).includes('place:' + Places.find('Kanto', 'Vermilion City').id))
  assert.match(fields.view.innerHTML, /Hoenn · Slateport City · /)
  clickAction('fullItem:tmfalseswipe', fields.view.innerHTML)
  assert.equal(atlas.placeId, '')
  clickAction('pageBack', fields.bar.innerHTML)
  assert.equal(atlas.placeId, slateport.id)
  clickAction('pageBack', fields.bar.innerHTML)
  assert.equal(page, 'Locations')
  assert.equal(Places.state.chosen, slateport.id)
  assert.equal(Places.state.pane, 'items')

  act('fullItem:campingcap')
  assert.match(fields.view.innerHTML, /Petalburg City · Poké Mart/)
  clickAction('place:' + petalburg.id, fields.view.innerHTML)
  assert.equal(Places.state.chosen, petalburg.id)
  act('fullItem:pinkcatears')
  assert.match(fields.view.innerHTML, /Global Trade Link/)
  assert(!actionsIn(fields.view.innerHTML).some(action => action.startsWith('place:')))

  let prevented = false
  listeners.get('keydown')({key: 'k', ctrlKey: true, target: document.body, preventDefault() { prevented = true }})
  assert(prevented && fields.search.focused && fields.search.selected)
  fields.search.value = '065'
  listeners.get('input')({target: fields.search})
  assert.equal(actionsIn(fields.suggest.innerHTML)[0], 'pk:65')
  fields.search.value = 'pi'
  listeners.get('input')({target: fields.search})
  assert.match(actionsIn(fields.suggest.innerHTML)[0], /^pk:/)
  fields.search.value = 'Unova Route 1'
  listeners.get('input')({target: fields.search})
  assert.equal(actionsIn(fields.suggest.innerHTML)[0], 'place:' + unova.id)
  listeners.get('keydown')({key: 'Enter', target: fields.search})
  assert.equal(Places.state.chosen, unova.id)
  assert.match(Places.view(), /Patrat/)
  assert.doesNotMatch(Places.view(), /Pidgey/)

  clickAction('go:Field guide', fields.side.innerHTML)
  clickAction('guide:Locations', fields.view.innerHTML)
  clickAction('placeSearch:', fields.view.innerHTML)
  assert.equal(page, 'Locations')
  act('routes:Petalburg Woods')
  clickAction('placeSearch:Petalburg Woods', fields.view.innerHTML)
  assert.equal(page, 'Locations')
  assert.equal(Places.state.chosen, Places.find('Hoenn', 'Petalburg Woods').id)

  act('place:' + slateport.id)
  fields.placeQ.value = '<img id="location-test">'
  listeners.get('input')({target: fields.placeQ})
  assert.doesNotMatch(Places.view(), /<img id="location-test">/)
  assert.match(Places.view(), /&lt;img id=&quot;location-test&quot;&gt;/)
  assert(!prefs.get(lastPageKey).includes('location-test'))

  act('place:' + slateport.id)
  clickAction('placePane:encounters', Places.view())
  const beforePane = trail.length
  clickAction('placePane:items', Places.view())
  assert.equal(trail.length,beforePane+1)
  clickAction('placePane:items', Places.view())
  assert.equal(trail.length,beforePane+1)
  act('pageBack')
  assert.equal(page,'Locations')
  assert.equal(Places.state.chosen,slateport.id)
  assert.equal(Places.state.pane,'encounters')
  clickAction('placePane:items', Places.view())
  const saved = prefs.get(lastPageKey)
  assert.equal(JSON.parse(saved).page, 'Locations')
  Places.state.chosen = ''
  Places.state.q = ''
  act('go:Wiki')
  localStorage.setItem(lastPageKey, saved)
  restorePage()
  assert.equal(page, 'Locations')
  assert.equal(Places.state.chosen, slateport.id)
  assert.equal(Places.state.q, '')
  assert.equal(Places.state.pane, 'items')
  localStorage.setItem(lastPageKey, JSON.stringify({...JSON.parse(saved), placeId: '__proto__', placePane: 'bad'}))
  restorePage()
  assert.equal(page, 'Locations')
  assert.equal(Places.state.chosen, '')
  assert.equal(Places.state.pane, '')

  for (const lang of ['en', 'es']) {
    state.language = lang
    act('place:' + slateport.id)
    assert.equal(document.documentElement.lang, lang)
    const html = Places.view()
    const heading = lang === 'es' ? 'Ubicaciones' : 'Locations'
    assert(html.includes('<h1>' + heading + '</h1>'))
    assert.match(html, /Slateport City/)
    assert.doesNotMatch(html, /\bundefined\b|\bNaN\b|\[object Object\]/)
  }
  assert.equal(requests, 0)
  console.log('Offline location directory checks passed')
}

eval(bundle.js.slice(0, startup) + ';(' + check.toString() + ')().catch(error => { console.error(error); process.exitCode = 1 })')
