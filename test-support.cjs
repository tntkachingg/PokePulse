// Verify the distributable and the public handoff without submitting an issue.
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/PokePulse.html','utf8')
const data=html.split('id="payload">')[1].split('</script>')[0]
const js=html.split('<script>')[1].split('</script>')[0]
const fields={payload:{textContent:data,remove(){}}},prefs=new Map()
const document={body:{},documentElement:{style:{setProperty(){}}},addEventListener(){},getElementById:id=>fields[id]||null}
const localStorage={getItem:k=>prefs.get(k)||null,setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)}
const window={scrollTo(){},URL},setInterval=()=>0,setTimeout=()=>0,confirm=()=>true
let requests=0
const fetch=async()=>{requests++;throw Error('Unexpected network request')}
for(const id of ['view','side','bar','modal','moves','species','search','suggest','toast','developerKey','keyError','developerUnlock']){
 fields[id]={value:'',innerHTML:'',open:false,focus(){},showModal(){this.open=true},close(){this.open=false},querySelectorAll(){return []}}
}
const check=async()=>{
 await start()
 assert(!html.includes('@@CLEMONT@@'))
 assert(html.includes(fs.readFileSync('Clemont.png').toString('base64')))
 assert(!Support.active)
 assert(!bar().includes('devPortrait'))
 assert.equal(nextSuggestion(-1,5,'ArrowUp'),4)
 assert.equal(nextSuggestion(-1,5,'ArrowDown'),0)
 assert.equal(nextSuggestion(4,5,'ArrowDown'),0)
 assert.equal(nextSuggestion(0,5,'ArrowUp'),4)
 assert.equal(nextSuggestion(0,0,'ArrowUp'),-1)
 state.name='SENSITIVE_TEST_VALUE'
 state.notes={test:'SENSITIVE_TEST_VALUE'}
 let cases=0
 for(const lang of Object.keys(uiLanguages)){
  state.language=lang
  const sidebar=nav()
  assert(sidebar.indexOf('support:report')>sidebar.indexOf('go:Settings'))
  assert(!sidebar.includes('support:tools'))
  const general=settings()
  assert(general.includes('type="password" id="developerKey"'))
  assert(general.indexOf('developerKey')>general.indexOf('id="restore"'))
  act('support:report')
  assert(fields.modal.open)
  assert.match(fields.modal.innerHTML,/id="reportLink".*rel="noopener noreferrer"/)
  assert(!fields.modal.innerHTML.includes('SENSITIVE_TEST_VALUE'))
  for(const section of [...Support.sections(),'SENSITIVE_TEST_VALUE','constructor','?body=xx&title=yy',null]){
   const link=new URL(Support.draft(section))
   assert.equal(link.origin+link.pathname,'https://github.com/tntkachingg/PokePulse/issues/new')
   assert.deepEqual([...link.searchParams.keys()],['title','body'])
   assert(link.searchParams.get('title').startsWith('[Bug] '))
   assert(link.searchParams.get('body').startsWith('PokePulse '+appVersion+' · '))
   assert(!/SENSITIVE_TEST_VALUE|constructor|body=xx/.test(decodeURIComponent(link.href)))
   assert(link.href.length<1500)
   cases++
  }
 }
 act('support:tools')
 assert(!fields.modal.open)
 assert(!Support.active)
 const before=JSON.stringify([...prefs])
 for(const input of ['','bad','12345678']){
  fields.developerKey.value=input
  await act('support:unlock')
  assert(!Support.active)
  assert(fields.keyError.textContent)
  assert.equal(fields.developerKey.value,'')
 }
 // Exercise unlock using a locally supplied code without embedding it in tests.
 const secret=process.env.POKEPULSE_QA_CODE
 if(secret){
  assert(!html.includes(secret))
  fields.developerKey.value=secret
  await act('support:unlock')
  assert(Support.active&&fields.modal.open)
  assert.equal(fields.developerKey.value,'')
  assert(bar().includes('devPortrait'))
  assert(nav().includes('support:tools'))
  assert(fields.modal.innerHTML.includes('is%3Aopen'))
  assert(fields.modal.innerHTML.includes('is%3Aclosed'))
  assert(!JSON.stringify(Pulse.backup()).includes(secret))
  act('support:lock')
  assert(!Support.active&&!fields.modal.open)
  assert(!bar().includes('devPortrait'))
  assert(!nav().includes('support:tools'))
  console.log('Verified local developer unlock, portrait, absence from backup and relock')
 }
 assert.equal(JSON.stringify([...prefs]),before)
 assert.equal(requests,0)
 console.log('Passed '+cases+' report draft cases, privacy, local key rejection, localization and keyboard navigation')
}
eval(js.slice(0,js.lastIndexOf('start().then'))+';('+check.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
