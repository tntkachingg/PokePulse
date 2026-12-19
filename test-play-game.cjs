const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(path.join(__dirname,'play-game.js'),'utf8')
const tick=()=>new Promise(resolve=>setImmediate(resolve))
const game=String.raw`C:\Games & Tools\PokeMMO\PokeMMO.exe`
function build(native=true,language='en'){
 const els={},requests=[]
 let click
 const bridge=action=>new Promise((resolve,reject)=>requests.push({action,resolve,reject}))
 const ctx=vm.createContext({
  state:{language},window:native?{pokePulseGame:bridge}:{},
  document:{addEventListener(key,fn){if(key==='click')click=fn}},
  $:id=>els[id],card:html=>html
 })
 const ui=vm.runInContext(source+'\nPlayGame',ctx)
 function mount(settings=false){
  for(const key of Object.keys(els))delete els[key]
  const html=settings?ui.settings():ui.button()
  for(const [,id,action] of html.matchAll(/id="(playGame\w+)"(?: data-game-launch="(\w+)")?/g)){
   els[id]={id,dataset:{gameLaunch:action}}
  }
  ui.mounted()
  return html
 }
 const press=id=>click({target:{closest:q=>q==='button[data-game-launch]'?els[id]:null}})
 async function result(action,status,configured=false,file=''){
  const req=requests.shift()
  assert.equal(req?.action,action)
  if(status==='throw')req.reject(new Error('native unavailable'))
  else req.resolve({status,configured,path:file})
  await tick()
 }
 return {ui,els,press,mount,result,requests}
}
async function test(){
 for(const [lang,play] of Object.entries({en:'Play PokeMMO',es:'Jugar a PokeMMO','pt-BR':'Jogar PokeMMO',fr:'Jouer à PokeMMO',de:'PokeMMO spielen',it:'Gioca a PokeMMO','zh-CN':'启动 PokeMMO'})){
  const {ui,els,press,mount,result,requests}=build(true,lang)
  assert(mount().includes(play))
  await result('status','unconfigured')
  press('playGameDashboard')
  assert(els.playGameDashboard.disabled)
  press('playGameDashboard')
  await result('pick','picked',true,game)
  assert.equal(requests.length,0)
  assert(els.playGameHint.textContent.includes(play))
  assert(!els.playGameHint.textContent.includes(game))
  press('playGameDashboard')
  await result('play','started',true,game)
  assert(mount(true).includes(play))
  assert(!ui.settings().includes(game))
  assert.equal(els.playGamePath.textContent,game)
  assert(!els.playGameLaunch.hidden&&!els.playGameForget.hidden)
  press('playGameBrowse')
  await result('pick','cancelled',true,game)
  assert.equal(els.playGamePath.textContent,game)
  press('playGameBrowse')
  await result('pick','invalid',true,game)
  assert.equal(els.playGameStatus.dataset.issue,'true')
  press('playGameLaunch')
  await result('play','running',true,game)
  assert(els.playGameStatus.textContent.includes('PokeMMO'))
  press('playGameLaunch')
  await result('play','missing',true,game)
  assert(els.playGameLaunch.hidden)
  mount()
  press('playGameDashboard')
  await result('pick','cancelled',true,game)
  press('playGameDashboard')
  const newer='D:\\PokeMMO\\PokeMMO.exe'
  mount(true)
  await result('pick','picked',true,newer)
  assert.equal(els.playGamePath.textContent,newer)
  assert(!els.playGameLaunch.hidden)
  press('playGameForget')
  await result('forget','cleared')
  assert(els.playGamePath.hidden&&els.playGameForget.hidden&&els.playGameLaunch.hidden)
  assert.equal(els.playGamePath.textContent,'')
  press('playGameBrowse')
  await result('pick','throw')
  assert(!els.playGameBrowse.disabled&&els.playGameStatus.textContent)
  assert.equal(requests.length,0)
 }
 const saved=build()
 saved.mount()
 await saved.result('status','ready',true,game)
 saved.press('playGameDashboard')
 await saved.result('play','running',true,game)
 assert.equal(saved.requests.length,0)
 const web=build(false)
 assert.equal(web.mount(),'')
 assert.match(web.mount(true),/PokePulse\.exe/)
 assert.doesNotMatch(web.ui.settings(),/data-game-launch/)
 assert.equal(web.requests.length,0)
 console.log('Play PokeMMO passed · seven languages, picker, explicit launch, path changes, cancellation, missing files, duplicate clicks, error recovery and web fallback')
}
test().catch(e=>{console.error(e);process.exitCode=1})
