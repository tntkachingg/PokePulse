const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')

const read = name => fs.readFileSync(path.join(__dirname, name))
function loadBattle(){
 const files=['base','builds','grades','battle-pp','battle-read','battle-math','battle-predict','battle-core']
 const script=files.map(n=>read(n+'.js')).join('\n')
 const setup=`
  ;[D,V,I,pics]=payload
  I=catalog;P=Object.values(D);M=Object.entries(V).map(([id,move])=>Object.assign(move,{id:+id}))
  byMove=Object.fromEntries(M.map(move=>[key(move.n),move]))
  byItem=Object.fromEntries(I.map(item=>[key(item.n),item]))
  function helpText(en,es){return state.language==='es'?es:en}
  return {BMath,BPredict,BCore,BPP,BRead,D,V}
 `
 const payload=JSON.parse(zlib.gunzipSync(read('data.gz')))
 const catalog=JSON.parse(zlib.gunzipSync(read('catalog.gz')))
 return new Function('payload','catalog','localStorage',script+setup)(payload,catalog,{getItem(){return null}})
}
module.exports={loadBattle}

if(require.main===module){
 const {BRead}=loadBattle()
 const parse=(line,...events)=>assert.deepEqual(BRead.parse(line),events,line)
 parse('[18:51:02] [Battle] Wild PICHU appeared!',{kind:'start',side:null},{kind:'switch',side:1,id:172})
 parse('Go MAGIKARP!',{kind:'switch',side:0,id:129})
 parse('FOE PICHU used HIDDEN POWER!',{kind:'move',side:1,id:172,move:237})
 parse('MAGIKARP fainted!',{kind:'faint',side:null,id:129})
 parse('[18:51] [Combate] ¡El rival envió a Garchomp Nv. 50!',{kind:'switch',side:1,id:445,level:50})
 parse('¡Adelante, Nidoran♀! (Nv. 51)',{kind:'switch',side:0,id:29,level:51})
 parse('¡Garchomp rival ha usado Terremoto!',{kind:'move',side:1,id:445,move:89})
 parse('¡Breloom usó Espora!',{kind:'move',side:null,id:286,move:147})
 parse('¡Pikachu usó Impactrueno!',{kind:'move',side:null,id:25,move:84})
 parse('El rival retiró a Garchomp',{kind:'switch',side:1,id:445,name:'out'})
 const exact='The foe’s Garchomp lost 21 HP!'
 const percent='The foe’s Garchomp lost 17.5% of its health!'
 const combined=exact+' (17.5% of its health)'
 parse(combined,{kind:'hp',side:1,id:445,name:'delta',value:-17.5,loss:21})
 parse(exact,{kind:'loss',side:1,id:445,loss:21})
 parse(percent,{kind:'hp',side:1,id:445,name:'delta',value:-17.5})
 parse('¡Garchomp rival perdió 21 PS! (17,5 % de su salud)',{kind:'hp',side:1,id:445,name:'delta',value:-17.5,loss:21})
 parse('¡Tu Pikachu ha perdido 21 PS!',{kind:'loss',side:0,id:25,loss:21})
 parse('Pikachu restored 21 HP! (17.5% of its health)',{kind:'hp',side:null,id:25,name:'delta',value:17.5})
 parse('Pikachu lost 0 HP!')
 parse('The foe’s Garchomp is at 60% HP',{kind:'hp',side:1,id:445,value:60})
 parse('Garchomp rival perdió 12,5 % de su salud',{kind:'hp',side:1,id:445,name:'delta',value:-12.5})
 parse('Pikachu: HP 75%',{kind:'hp',side:null,id:25,value:75})
 parse("It reduced the PP of the foe's Garchomp's Earthquake by 4!",{kind:'pp',side:1,id:445,move:89,value:-4})
 parse('Los PP de Terremoto de Garchomp rival se redujeron en 4',{kind:'pp',side:1,id:445,move:89,value:-4})
 parse("Garchomp restored PP for Earthquake using its Leppa Berry!",{kind:'pp',side:null,id:445,move:89,value:'restored',name:'Leppa Berry'})
 parse('¡Pikachu se comió su Baya Zanama!',{kind:'item',side:null,id:25,value:'Leppa Berry',name:'consumed'})
 parse("The foe's Garchomp restored a little HP using its Leftovers!",{kind:'item',side:1,id:445,value:'Leftovers',name:'activated'})
 parse('[Battle] [The foe’s Garchomp’s Rough Skin]',{kind:'ability',side:1,id:445,value:'Rough Skin'})
 parse('La habilidad Piel Tosca de Garchomp rival se activó',{kind:'ability',side:1,id:445,value:'Rough Skin'})
 parse('¡Garchomp rival se quemó!',{kind:'status',side:1,id:445,value:'burn'})
 parse("The foe's Garchomp's Attack fell harshly!",{kind:'boost',side:1,id:445,stat:1,value:-2})
 parse('El Ataque Especial de Pikachu subió mucho',{kind:'boost',side:null,id:25,stat:3,value:2})
 parse('¡Empezó a llover!',{kind:'field',side:null,name:'rain',value:'start'})
 parse('The rain stopped.',{kind:'field',side:null,name:'rain',value:'end'})
 parse('Pointed stones float in the air around the opposing team!',{kind:'field',side:1,name:'stealthRock',value:'start'})
 parse('Reflect made your team stronger against physical moves!',{kind:'field',side:0,name:'reflect',value:'start'})
 parse('Pikachu fue envenenado',{kind:'status',side:null,id:25,value:'poison'})
 parse('Turno: 2',{kind:'turn',side:null,value:2})
 parse('¡Has ganado el combate!',{kind:'end',side:0,value:'win'})
 parse('SomeTrainer sent out Raichu!',{kind:'switch',side:null,id:26})
 const critical={kind:'critical',side:null},barrier={kind:'barrier',side:null}
 parse('A critical hit!',critical)
 parse('¡Un golpe crítico!',critical)
 for(const line of [
  'But it failed!', 'The attack missed!', 'Pikachu protected itself!', '¡Pikachu se protegió!',
  "It doesn't affect the opposing Pikachu!", "Pikachu's substitute took the damage!",
  'The opposing Garchomp was hurt by its burn!', 'Pointed stones dug into Pikachu!',
  '¡Pikachu sufrió daño por el veneno!', 'Hit 3 times!'
 ])parse(line,barrier)
 parse("The foe's Garchomp lost 21 HP from poison!",barrier,{kind:'loss',side:1,id:445,loss:21})
 parse("The opposing Pikachu used Thunderb0lt!",barrier)
 parse("[Battle] Pikachu used Thunderb0lt!",barrier)
 for(const line of [
  'WTS Pikachu or Garchomp', '[Global] Pikachu used Thunderbolt!', 'Allie: Pikachu used Thunderbolt!',
  '[12:34] [Trade] Go Pikachu!', 'Pikachu fainted! Can somebody sell me another?',
  'Go Nidoran!', 'Go 25!', 'Go Pikachu Lv. 800!', 'Pikachu lost 750% of its health!',
  'Pikachu used Thunderb0lt!', 'Someone just said it started to rain.', '<b>Pikachu used Thunderbolt!</b>',
  '[Global] A critical hit!', 'Trainer: But it failed!', "Trainer: The foe's Garchomp lost 21 HP!"
 ])parse(line)

 const t1='Turn 1', p1="Pikachu used Thunderbolt!", g1="The foe's Garchomp used Earthquake!"
 const t2='Turn 2', t3='Turn 3'
 const frame=(...lines)=>lines.join('\n')
 assert.deepEqual(BRead.fresh('',frame('[Global] Alice: Hi',t1,p1,p1,g1)),[t1,p1,g1])
 assert.deepEqual(BRead.fresh(frame(t1,p1,g1),frame(p1,g1,t2,p1)),[t2,p1])
 assert.deepEqual(BRead.fresh(frame(t1,p1),frame(t2,p1)),[t2,p1])
 assert.deepEqual(BRead.fresh(frame(t1,p1),frame(t1,'[Battle] PIKACHU used THUNDERBOLT!','[Global] hey')),[])
 assert.deepEqual(BRead.fresh(frame(t1,p1,g1,t2,p1),frame(t1,p1,g1)),[])
 assert.deepEqual(BRead.fresh(frame(t1,p1,g1,t2,p1),frame(g1,t2,p1,t3,p1)),[t3,p1])
 assert.deepEqual(BRead.fresh(frame(t1,p1,g1),frame('ocr noise',g1,t2)),[t2])
 assert.deepEqual(BRead.fresh(frame(t1,p1,g1),frame(t1,p1,'ocr noise',t2)),[t2])
 assert.equal(BRead.frameText(frame('[Global] chatter',t1,p1,p1)),frame(t1,p1))
 assert.equal(BRead.frameText(frame(t1,p1,percent,combined,exact)),frame(t1,p1,combined))
 assert.deepEqual(BRead.fresh(frame(t1,p1,exact),frame(t1,p1,combined,t2,g1)),[t2,g1])
 assert.deepEqual(BRead.fresh(frame(t1,p1,'But it failed!'),frame(g1,'But it failed!')),[g1,'But it failed!'])

 const capture=new Function('BRead','helpText','localStorage','document','window',
  read('battle-capture.js')+'\nreturn BCapture')(BRead,()=>'',{getItem(){return null}},{addEventListener(){}},{})
 const fromBar=(side,value,frame,extra={})=>({kind:'hp',side,value,source:'bar',frame,...extra})
 assert.deepEqual(capture.readFrame([t1,'100%','100%']),[
  {kind:'turn',side:null,value:1,frame:1},fromBar(0,100,1,{evidence:false}),fromBar(1,100,1,{evidence:false})
 ])
 assert.deepEqual(capture.readFrame([frame(t1,p1),'100%','82,5 %']),[
  {kind:'move',side:null,id:25,move:85,frame:2},fromBar(1,82.5,2)
 ])
 const absolute="The foe's Garchomp is at 60% HP"
 assert.deepEqual(capture.readFrame([frame(t1,p1,absolute),'100%','60%']),[{kind:'hp',side:1,id:445,value:60,frame:3}])
 const later=frame(t1,p1,absolute,t2,g1,p1,combined)
 assert.deepEqual(capture.readFrame([later,'100%','42%']).at(-1),fromBar(1,42,4,{evidence:false}))
 assert.deepEqual(capture.readFrame([later,'100%','42%']),[])
 assert.deepEqual(capture.readFrame([later,'95%','40%']),[
  fromBar(0,95,6,{evidence:false}),fromBar(1,40,6,{evidence:false})
 ])
 assert.deepEqual(capture.readFrame([later,'95%','40%'],true),[])
 const switched=frame(later,'The opponent sent out Raichu!')
 assert.deepEqual(capture.readFrame([switched,'95%','0%']).filter(e=>e.side===1),[
  {kind:'switch',side:1,id:26,frame:8}
 ])
 assert.deepEqual(capture.readFrame([switched,'95%','100%'])[0],fromBar(1,100,9,{evidence:false}))
 console.log('Battle log parsing and OCR frame deduplication passed')
}
