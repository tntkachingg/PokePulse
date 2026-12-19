const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

const project = __dirname
const read = name => fs.readFileSync(path.join(project, name), 'utf8')
const base = read('base.js').split('function toast(')[0]
const languages = read('lang-source.js')
const restore = read('events.js').split('function updateList(')[0]
const studio = read('studio.js').split('let uploaded=')[0]
const updater = read('updates.js')

function windowFor({storage = new Map(), persist = () => true} = {}) {
  const toasts = []
  const localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => {
      if (!persist()) throw Error('storage unavailable')
      storage.set(key, value)
    }
  }
  const context = vm.createContext({localStorage, Blob, toasts, confirm: () => true})
  const run = code => vm.runInContext(code, context)
  run(base + languages + studio + restore + updater + `
    const themeList = ['Midnight'], trail = [], validGoal = () => true
    D = {25: {id:25}}
    P = Object.values(D)
    byItem = {}
    const translate = text => text
    const toast = text => toasts.push(text)
    const render = () => {}
    const Pulse = {scheduleBackup() {}, restoreData: value => value || {}, checkImport() {}, beforeRestore() {}}
  `)
  return {run, storage, toasts}
}

test('two windows preserve changes to separate fields in the same character', () => {
  const storage = new Map()
  const left = windowFor({storage}), right = windowFor({storage})
  left.run('state.team.push(25);save()')
  right.run('state.timers.push({name:"rematch",until:1000});save()')
  const saved = JSON.parse(storage.get('project065-v1'))
  assert.deepEqual(saved.team, [25])
  assert.deepEqual(saved.timers, [{name:'rematch',until:1000}])
})

test('a full backup restores the default Mod Studio configuration with team data', async () => {
  const browser = windowFor()
  await browser.run(`
    state.team.push(25)
    const backup = new Blob([JSON.stringify({pokepulse:1,data:state})])
    state.team = []
    restore(backup,true)
  `)
  assert.deepEqual([...browser.run('state.team')], [25], browser.toasts.join(', '))
  assert.deepEqual(JSON.parse(browser.storage.get('project065-v1')).team, [25])
})

test('a failed storage write is not reported as a successful restore', async () => {
  const browser = windowFor({persist: () => false})
  await browser.run(`
    state.config = {scale:1,highlight:'#ffdc62',preset:'Beginner'}
    state.team.push(25)
    restore(new Blob([JSON.stringify({pokepulse:1,data:state})]),true)
  `)
  assert.equal(browser.storage.size, 0)
  assert.doesNotMatch(browser.toasts.at(-1), /imported successfully/i)
})

test('independent nested edits and updater preferences survive writes from stale windows', () => {
  const storage = new Map()
  const left = windowFor({storage}), right = windowFor({storage})
  left.run('state.v2 = {journey:{region:"Johto"}};save()')
  const latest = JSON.parse(storage.get('project065-v1'))
  storage.set('project065-v1', JSON.stringify({...latest, autoInstall:false}))
  right.run('state.v2 = {market:{prices:[{name:"Leppa Berry",price:900}]}};save()')
  const saved = JSON.parse(storage.get('project065-v1'))
  assert.equal(saved.autoInstall, false)
  assert.deepEqual(saved.v2, {journey:{region:'Johto'},market:{prices:[{name:'Leppa Berry',price:900}]}})
})

test('an updater preference written by another window stays set on the next regular save', () => {
  const storage = new Map()
  const left = windowFor({storage})
  left.run('save();state.autoInstall=false;saveUpdateFields("autoInstall")')
  const right = windowFor({storage})
  right.run('state.autoInstall=true;saveUpdateFields("autoInstall")')
  left.run('state.timers.push({name:"rematch",until:1000});save()')
  const saved = JSON.parse(storage.get('project065-v1'))
  assert.equal(saved.autoInstall, true)
  assert.deepEqual(saved.timers, [{name:'rematch',until:1000}])
})

test('an opt-out in a second window blocks automatic installs in an older window', () => {
  const storage = new Map()
  const left = windowFor({storage})
  left.run('save()')
  const right = windowFor({storage})
  assert.equal(left.run('canAutoInstall("V99.0")'), true)
  right.run('state.autoInstall=false;saveUpdateFields("autoInstall")')
  assert.equal(left.run('canAutoInstall("V99.0")'), false)
})

test('partial legacy characters receive valid defaults on save',()=>{
  const storage=new Map([['project065-v1',JSON.stringify({name:'Second',language:'fr'})]])
  const tab=windowFor({storage})
  tab.run('state.team.push(25);save()')
  const result=JSON.parse(storage.get('project065-v1'))
  assert.equal(result.hotkey,'/')
  assert.deepEqual(result.timers,[])
  assert.deepEqual(result.team,[25])
})
