// Keep the FAQ searchable offline and all navigation entry points consistent.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
const version=read('updates').match(/const appVersion='([^']+)'/)[1]
const source=['lang-source','lang-pt','lang-fr','lang-de','lang-it','lang-zh','lang-extras','locale','legal-copy','legal'].map(read).join('\n')
let lastTitle,lastHTML,mount=null
const ctx=vm.createContext({
 state:{language:'en'},appVersion:version,
 esc:s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),
 ext:(href,label)=>'<a href="'+href+'">'+label+'</a>',ic:()=>'',btn:(label,action)=>'<button data-act="'+action+'">'+label+'</button>',
 $:id=>id==='legalFAQ'?mount:null,dialog:(title,html)=>{lastTitle=title;lastHTML=html}
})
const api=vm.runInContext(source+'\n;({LegalFAQ,legalCopy,disclosure,translate,uiLanguages})',ctx)
const {LegalFAQ,legalCopy,disclosure,translate,uiLanguages}=api
assert.deepEqual(Object.keys(legalCopy).sort(),Object.keys(uiLanguages).sort())
assert.equal(Object.keys(legalCopy).length,7)
assert.equal((read('base').match(/data-act="disclosure"|'disclosure'/g)||[]).length,2)
assert.match(read('appearance'),/'disclosure'/)
for(const file of ['base','appearance','notices','locale','lang-source'])assert.doesNotMatch(read(file),/Free use &(?:amp;)? rights/i)
assert.match(legalCopy.en.items.theft[0],/Does this steal my game's data\?/)
assert.match(legalCopy.en.items.theft[1],/^No\./)
assert.match(legalCopy.es.items.free[0],/gratuito/i)
const translatedLookups={en:'screenshots',es:'credenciales','pt-BR':'capturas',fr:'identifiants',de:'Tastenanschläge',it:'credenziali','zh-CN':'窃取'}
for(const [lang,copy] of Object.entries(legalCopy)){
 ctx.state.language=lang
 assert.equal(translate('Legal & FAQ'),copy.title,lang)
 assert.notEqual(translate('Check for updates'),copy.title)
 const groups=LegalFAQ.entries(copy)
 assert.equal(groups.length,4)
 const questions=groups.flatMap(g=>g.questions)
 assert.equal(questions.length,23)
 assert.equal(new Set(questions.map(q=>q.id)).size,23)
 assert.equal(Object.keys(copy.items).length,23)
 for(const {id,question,answer} of questions){
  assert(question.trim().length>3&&answer.trim().length>15,lang+id)
  assert(LegalFAQ.match(groups,question).flat().includes(id),lang+id)
  assert(LegalFAQ.match(groups,answer.slice(0,30)).flat().includes(id),lang+id)
 }
 const find=s=>LegalFAQ.match(groups,s).flat()
 assert.equal(find('').length,23)
 assert(find(translatedLookups[lang]).includes('theft'),lang)
 assert(find('17 U.S.C. 107').includes('rights'))
 assert(find('PokeMMO.exe').includes('play'))
 assert.equal(find('zzzzq222NoMatch').length,0)
 disclosure()
 assert.equal(lastTitle,copy.title)
 assert(lastHTML.includes('PokePulse '+version))
 assert(lastHTML.includes('datetime="2026-12-19"'))
 assert(lastHTML.includes('id="faq-theft" open'))
 assert(lastHTML.includes('id="faq-play"'))
 assert.equal((lastHTML.match(/class="faqItem"/g)||[]).length,23)
 assert.equal((lastHTML.match(/class="faqGroup"/g)||[]).length,4)
 assert.match(lastHTML,/href="https:\/\/github\.com\/tntkachingg\/PokePulse"/)
 assert.match(lastHTML,/href="https:\/\/github\.com\/tntkachingg\/PokePulse\/releases\/latest"/)
 assert.match(lastHTML,/§ 107/)
 assert(!lastHTML.includes('undefined'))
}
ctx.state.language='en'
const input=()=>({value:'',listeners:{},focus(){this.focused=true},addEventListener(k,fn){this.listeners[k]=fn}})
const fields={'#faqSearch':input(),'#faqClear':input(),'#faqCount':{},'#faqEmpty':{}}
const sections=LegalFAQ.entries(legalCopy.en).map((g,i)=>{
 const children=g.questions.map(q=>({id:'faq-'+q.id,open:q.id==='updates'}))
 return {children,open:i===2,counter:{},querySelector(){return this.counter},querySelectorAll(){return children}}
})
const all=sections.flatMap(s=>[s,...s.children])
mount={querySelector:k=>fields[k],querySelectorAll:k=>k==='details'?all:sections}
disclosure()
const field=fields['#faqSearch'],clear=fields['#faqClear']
const search=s=>{field.value=s;field.listeners.input()}
search('launch PokeMMO.exe')
assert.equal(all.filter(n=>!n.hidden&&n.id).length,1)
assert(all.find(n=>n.id==='faq-play').open)
assert.equal(fields['#faqEmpty'].hidden,true)
search('zzzzz')
assert(fields['#faqEmpty'].hidden===false)
assert(sections.every(s=>s.hidden))
clear.listeners.click()
assert(field.focused&&field.value===''&&clear.hidden)
assert(all.every(n=>!n.hidden))
assert.equal(all.filter(n=>n.open).length,2)
assert(sections[2].open&&all.find(n=>n.id==='faq-updates').open)
search('ÉVS')
assert(all.find(n=>n.id==='faq-stats').open)
field.listeners.keydown({key:'Escape',preventDefault(){},stopPropagation(){}})
assert.equal(field.value,'')
console.log('Legal & FAQ passed all 161 translations, search, reset, shortcuts, link and version checks')
