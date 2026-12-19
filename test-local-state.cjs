const assert = require('node:assert/strict')
const {webcrypto: crypto} = require('node:crypto')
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
const profileTools = ['pulse.js', 'sounds.js', 'transfer.js'].map(read).join('\n')

function windowFor({storage = new Map(), persist = () => true, tools = false, globals = {}} = {}) {
  const toasts = []
  const handlers = new Map()
  const elements = new Map()
  const localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => {
      if (!persist(key, value)) throw Error('storage unavailable')
      storage.set(key, value)
    },
    removeItem: key => storage.delete(key)
  }
  const document = {
    hidden: false,
    getElementById: id => elements.get(id),
    addEventListener(type, fn) {
      if (!handlers.has(type)) handlers.set(type, [])
      handlers.get(type).push(fn)
    }
  }
  const context = vm.createContext({localStorage, document, window: {}, Blob, toasts, crypto, confirm: () => true, ...globals})
  const run = code => vm.runInContext(code, context)
  run(base + languages + studio + restore + updater + `
    const themeList = ['Midnight'], trail = [], validGoal = () => true
    const sixValid = (values, valid) => Array.isArray(values) && values.length === 6 && values.every(valid)
    D = {25: {id:25}}
    P = Object.values(D)
    byItem = {}
    const translate = text => text
    const toast = text => toasts.push(text)
    const render = () => {}
  ` + (tools ? `
    const helpText = text => text, uiExtra = id => String(id), seenGuides = () => []
    const navs = {}, navClosed = () => []
    const PulseVision = {get running() {return false}}
    const Journey = {summary() {}}, BoxLens = Journey, MarketLens = Journey, BreedingLens = Journey
    const ShinyLens = {reset() {}}
    const BHistory = {transfer: data => data || []}
    ${profileTools}
  ` : 'const Pulse = {scheduleBackup() {}, restoreData: value => value || {}, checkImport() {}, beforeRestore() {}}'))
  const send = (type, target) => handlers.get(type)?.forEach(fn => fn({target}))
  return {run, storage, toasts, send, document, elements}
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

test('concurrent ShinyLens changes keep the chosen hunt, PP, counts and undo in sync',()=>{
  const storage=new Map()
  const left=windowFor({storage}),right=windowFor({storage})
  left.run('state.v2={shiny:{hunt:{counts:{25:1},total:1,undo:[25]},pp:20}};save()')
  right.run('state.v2={shiny:{hunt:{counts:{133:2},total:2,undo:[133,133]},pp:15}};save()')
  left.run('state.team=[25];save()')
  const data=JSON.parse(storage.get('project065-v1'))
  assert.deepEqual(data.v2.shiny,{hunt:{counts:{133:2},total:2,undo:[133,133]},pp:15})
  assert.deepEqual(data.team,[25])
})

test('a full backup restores the default Mod Studio configuration with team data', async () => {
  const browser = windowFor()
  await browser.run(`
    state.team.push(25)
    state.ev = [252, 0, 0, 0, 4, 252]
    state.battleTourSeen = true
    const backup = new Blob([JSON.stringify({pokepulse:1,data:state})])
    state.team = []
    state.ev = [0, 0, 0, 0, 0, 0]
    state.battleTourSeen = false
    restore(backup,true)
  `)
  assert.deepEqual([...browser.run('state.team')], [25], browser.toasts.join(', '))
  const saved = JSON.parse(browser.storage.get('project065-v1'))
  assert.deepEqual(saved.team, [25])
  assert.deepEqual(saved.ev, [252, 0, 0, 0, 4, 252])
  assert.equal(saved.battleTourSeen, true)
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

test('single-character import preserves the same fields as a combined transfer', () => {
  const browser = windowFor({tools: true})
  browser.run('state.ev=[252,0,0,0,4,252];state.battleTourSeen=true;Transfer.importData(Pulse.backup())')
  const active = browser.run('readCharacters().active')
  const saved = JSON.parse(browser.storage.get('project065-v1-' + active))
  assert.deepEqual(saved.ev, [252, 0, 0, 0, 4, 252])
  assert.equal(saved.battleTourSeen, true)
})

test('combined export includes the legacy primary character while a later character is open', () => {
  const id = '1234567890abcdef'
  const storage = new Map([
    ['pokepulse-characters-v2', JSON.stringify({ids: ['', id], active: id})],
    ['vesper-v1', JSON.stringify({name: 'Original trainer', team: [25]})],
    ['project065-v1-' + id, JSON.stringify({name: 'Second trainer'})]
  ])
  const result = windowFor({storage, tools: true}).run('Transfer.exportData()')
  assert.equal(result.profiles[0].data.name, 'Original trainer')
  assert.deepEqual([...result.profiles[0].data.team], [25])
  assert.equal(result.profiles[1].active, true)
})

test('creating a character rolls back its data if the character index write fails', () => {
  const browser = windowFor({tools: true, persist: key => key !== 'pokepulse-characters-v2'})
  browser.elements.set('ppName', {value: 'Second trainer'})
  browser.run('Pulse.action("switch:new")')
  assert.deepEqual([...browser.storage.keys()], ['project065-v1'])
  assert.match(browser.toasts.at(-1), /Could not switch/)
})

function memoryIndexedDB() {
  const records = new Map()
  let transactions = Promise.resolve()
  return {open() {
    const request = {result: {
      close() {},
      transaction() {
        const operations = []
        const tx = {objectStore: () => ({
          get(key) {
            const read = {}
            operations.push(() => {
              read.result = records.get(key)
              read.onsuccess?.()
            })
            return read
          },
          put(value, key) {
            operations.push(() => records.set(key, value))
            return {}
          }
        })}
        transactions = transactions.then(() => {
          for (const operation of operations) operation()
          tx.oncomplete()
        })
        return tx
      }
    }}
    queueMicrotask(() => request.onsuccess())
    return request
  }}
}

test('startup recovery and a simultaneous pre-restore snapshot both survive', async () => {
  const storage = new Map([['project065-v1', JSON.stringify({name: 'Trainer'})]])
  const indexedDB = memoryIndexedDB()
  const globals = {indexedDB}
  const left = windowFor({storage, tools: true, globals}), right = windowFor({storage, tools: true, globals})
  left.run('Pulse.init();state.name="Before restore";Pulse.beforeRestore()')
  right.run('state.name="Other window";Pulse.beforeRestore()')
  const history = await left.run('Pulse.loadKey(":history")')
  assert.deepEqual(Array.from(history, entry => JSON.parse(entry.doc).data.name), ['Other window', 'Before restore', 'Trainer'])
})

test('first sound preference edits in separate windows survive together', () => {
  const storage = new Map()
  const left = windowFor({storage, tools: true}), right = windowFor({storage, tools: true})
  left.send('change', {dataset: {level: 'master'}, value: '27'})
  right.send('change', {dataset: {audio: 'enabled'}, checked: true})
  const prefs = JSON.parse(storage.get('project065-v1')).v2.sounds
  assert.equal(prefs.master, 27)
  assert.equal(prefs.enabled, true)
})

test('uploads to separate sound events keep all clips in overlapping windows', async () => {
  const storage = new Map()
  const globals = {indexedDB: memoryIndexedDB(), AudioContext: class {async decodeAudioData() {}}}
  const left = windowFor({storage, tools: true, globals}), right = windowFor({storage, tools: true, globals})
  const upload = (window, id) => window.send('change', {dataset: {clip: id}, files: [new Blob([id], {type: 'audio/wav'})]})
  upload(left, 'button')
  upload(left, 'timer')
  upload(right, 'shiny')
  await new Promise(setImmediate)
  const clips = await left.run('Pulse.loadKey(":sounds")')
  assert.deepEqual(await Promise.all(['button', 'timer', 'shiny'].map(id => clips?.[id]?.text())), ['button', 'timer', 'shiny'])
  const prefs = JSON.parse(storage.get('project065-v1')).v2.sounds
  assert.deepEqual(prefs.events, {button: {effect: 7}, timer: {effect: 7}, shiny: {effect: 7}})
})

test('minimizing stops an active interface sound and leaves active alerts audible', async () => {
  const stopped = []
  let nextSource = 0
  class AudioContext {
    sampleRate = 1000
    currentTime = 0
    createBuffer() {return {duration: 0.1, copyToChannel() {}}}
    createBufferSource() {
      const id = nextSource++
      return {connect() {}, start() {}, stop() {stopped.push(id)}}
    }
    createGain() {return {gain: {setValueAtTime() {}, linearRampToValueAtTime() {}}, connect() {}}}
  }
  const browser = windowFor({tools: true, globals: {AudioContext}})
  browser.run('state.v2={sounds:{enabled:true,muted:true,alerts:true}}')
  await browser.run('SoundDesk.play("button")')
  await browser.run('SoundDesk.play("timer")')
  assert.equal(nextSource, 2)
  browser.document.hidden = true
  browser.send('visibilitychange')
  assert.deepEqual(stopped, [0])
})
