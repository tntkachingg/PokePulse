
const manualSets=[
[52,'Pay Day farmer','Adamant','Pickup','No held item',[6,168,252,206],'Leave the item slot empty for Pickup or Thief. Pay Day provides money and False Swipe keeps weak targets alive.'],
[55,'Damp support','Timid','Damp','Leftovers',[57,94,269,58],'Keep Damp on the field to prevent explosions. Taunt covers some escape moves. Bring a dedicated catcher.'],
[121,'Story coverage','Timid','Natural Cure','Mystic Water',[57,94,58,85],'Surf provides an option for hordes. The remaining attacks cover Poison, Ground, Flying and Water opponents.'],
[149,'Dragon Dance','Jolly','Multiscale','Lum Berry',[349,337,89,245],'Keep HP full to use Multiscale. ExtremeSpeed offers priority when setup is unsafe.'],
[400,'Field utility','Adamant','Simple','No held item',[15,57,70,127],'Carry Cut, Surf, Strength and Waterfall in one party slot. Confirm regional badge requirements.'],
[357,'Travel & hordes','Jolly','Chlorophyll','No held item',[19,230,15,249],'Fly between locations and use Sweet Scent to attract hordes. Cut and Rock Smash cover field obstacles.'],
[324,'Sun support','Bold','Drought','Heat Rock',[446,229,53,182],'Set sun on entry. Support a Fire attacker with hazard removal and use Protect in doubles.'],
[547,'Fast support','Timid','Prankster','Focus Sash',[241,269,369,113],'Set sun, deter setup with Taunt, and pivot out with U-turn.'],
[9,'Doubles utility','Modest','Torrent','Mystic Water',[252,503,58,182],'Fake Out offers early support. Scald avoids hitting a teammate.'],
[233,'Trace scout','Bold','Trace','Eviolite',[105,85,58,161],'Check the ability copied on entry and use Recover for longevity.'],
[65,'Special attacker','Timid','Magic Guard','Life Orb',[94,247,347,105],'Calm Mind boosts the two special stats. Magic Guard limits indirect damage.'],
[282,'Story support','Modest','Trace','Leftovers',[94,85,347,105],'Trace provides public battle information. Use Calm Mind when there is time to set up.'],
[635,'Special pivot','Timid','Levitate','Choice Scarf',[406,399,53,369],'Use Dragon Pulse and Dark Pulse for reliable damage. U-turn preserves momentum.'],
[230,'Rain offense','Modest','Swift Swim','Life Orb',[57,434,58,240],'Rain boosts Water damage and Swift Swim. Draco Meteor is strongest before its stat drop.'],
[279,'Rain support','Bold','Drizzle','Damp Rock',[503,369,58,182],'Drizzle sets rain as Pelipper enters. U-turn brings a rain attacker into play.'],
[448,'Physical sweeper','Jolly','Inner Focus','Life Orb',[14,370,245,8],'Use Swords Dance and priority ExtremeSpeed to finish weakened teams.'],
[373,'Dragon Dance','Jolly','Intimidate','Lum Berry',[349,337,89,424],'Intimidate reduces opposing physical pressure. Fire Fang covers Steel types that avoid Ground attacks.'],
[376,'Physical support','Adamant','Clear Body','Leftovers',[446,418,89,8],'Set entry hazards and keep Bullet Punch available for priority.'],
[260,'Hazard support','Relaxed','Torrent','Leftovers',[446,89,503,8],'Stealth Rock punishes switching. Scald can burn physical attackers. Watch for Grass moves.'],
[131,'Story coverage','Modest','Water Absorb','Leftovers',[57,58,85,94],'Switch into Water attacks for recovery and use strong neutral coverage in story battles.'],
[598,'Hazard stacking','Relaxed','Iron Barbs','Leftovers',[446,191,360,438],'Use either hazard as needed. Low Speed boosts Gyro Ball, so avoid Speed investment.']]
function moreBuilds(){
for(let [i,role,n,ability,item,moves,text] of manualSets){
 let ev=['Relaxed','Bold'].includes(n)?[252,0,252,0,4,0]:['Timid','Modest'].includes(n)?[4,0,0,252,0,252]:[4,252,0,0,0,252]
 sets[i]=[[role,n,ability,item,ev,moves,text,synergy(D[i])]]
}
}
const immune={Levitate:'Ground','Water Absorb':'Water','Storm Drain':'Water','Dry Skin':'Water','Volt Absorb':'Electric','Lightning Rod':'Electric',MotorDrive:'Electric','Motor Drive':'Electric','Sap Sipper':'Grass','Flash Fire':'Fire','Damp':'Explosion and Selfdestruct', 'Soundproof':'Sound moves', 'Insomnia':'Sleep', 'Vital Spirit':'Sleep','Limber':'Paralysis','Water Veil':'Burn','Immunity':'Poison status','Own Tempo':'Confusion','Magma Armor':'Freezing','Sturdy':'One-hit KO moves','Clear Body':'Opponent stat drops','Hyper Cutter':'Attack drops','Mold Breaker':'May bypass some defensive abilities','Overcoat':'Weather chip'}
function abilityHints(p){return uniq(p.a).filter(n=>immune[n]).map(n=>`<div class="info">${btn(esc(n),'wiki:'+n,'','accent')} · ${esc(immune[n])}${n=='Mold Breaker'?'':' protection'} if active</div>`).join('')}
const ballFacts={'Great Ball':'1.5× ordinary base multiplier','Ultra Ball':'2× ordinary base multiplier','Poké Ball':'1× reference ball','Premier Ball':'1× reference ball','Master Ball':'Reserve for a critical eligible encounter.','Net Ball':'Specializes in Water and Bug targets.','Quick Ball':'Use at the start of the encounter.','Timer Ball':'Improves as turns pass.','Dusk Ball':'Best at night or in a cave.'}
const fossils={'Helix Fossil':'Omanyte','Dome Fossil':'Kabuto','Old Amber':'Aerodactyl','Root Fossil':'Lileep','Claw Fossil':'Anorith','Skull Fossil':'Cranidos','Armor Fossil':'Shieldon','Cover Fossil':'Tirtouga','Plume Fossil':'Archen'}
function itemExtra(n){let parents=P.filter(p=>p.evo.some(e=>e.item_name==n));return (ballFacts[n]?'<div class="info">'+ballFacts[n]+'</div>':'')+(fossils[n]?btn('Revives '+fossils[n],'pk:'+byName(fossils[n])?.id,'spark'):'')+(n.endsWith(' Nature Herb')?'<b>'+nature(n.split(' ')[0])+'</b>':'')+(parents.length?'<h3>Evolution lines</h3><div class="wrap">'+parents.map(p=>chip(p.n,'loc:'+p.id)).join('')+'</div>':'')}
const palettes={Midnight:['#0b0e17','#141926','#f4f5fd','#a3aec7','#a3aec7','#ff8585','#52d8b7','#5bdaa0','#65adff'],OLED:['#000000','#08080c','#ffffff','#c1c6dd','#bfc3cd','#ff8680','#6beaaf','#5bdaa0','#84bfff'],'High contrast':['#000000','#101010','#ffffff','#fffdee','#ffffff','#ff8e78','#60faff','#42e9ff','#ffe887']}
const themeKeys=['deep','panel','text','dim','muted','danger','positive','hpHigh','exp']
function extraStudio(){return card(`<h2>Theme palette</h2><p>Make a modified copy of an editable theme’s options.xml. Use a separate custom theme and keep the default files intact.</p>${select('Preset','palette',Object.keys(palettes),state.theme)}<label class="field">Load a theme options.xml to save a recolored copy<input type="file" accept=".xml" id="optionsXML"></label><hr><h2>English text overrides</h2><p>Select an English XML file you can edit. Project 065 proposes shorter greetings and nature labels for matching entries. Review changes before export.</p><label class="field">English string table<input type="file" accept=".xml" id="stringsXML"></label><small>Advanced tools · Exports are individual XML files, separate from the icon ZIP. Matching depends on client version and file structure.</small>`,'stack')}
let pendingStrings=[]
async function editXML(f,themeMode){try{
if(!f||f.size>12000000)throw Error('Choose an XML file under 12 MB.')
let s=await f.text();if(/<!doctype|<!entity/i.test(s))throw Error('External declarations are unsupported.')
let doc=new DOMParser().parseFromString(s,'application/xml');if(doc.querySelector('parsererror'))throw Error('Invalid XML.')
if(themeMode){let n=0,pal=palettes[$('palette').value]
if(doc.documentElement.nodeName!='theme')throw Error('Select a theme options.xml file.')
for(let t of doc.querySelectorAll('constants > constant, constants_preset:first-child > constant')){
 let k=themeKeys.findIndex(x=>'ui.color.'+x==t.getAttribute('name'));if(k<0)continue
 if(t.hasAttribute('default_value'))t.setAttribute('default_value',pal[k]);else t.textContent=pal[k];n++
}
if(!n)throw Error('No compatible theme constants found.')
download('options.xml',new Blob([new XMLSerializer().serializeToString(doc)],{type:'application/xml'}));toast('Exported '+n+' palette entries.');return}
if(doc.documentElement.nodeName!='strings'||doc.documentElement.getAttribute('lang')!='en')throw Error('Choose an English strings file.')
pendingStrings=[]
for(let t of doc.querySelectorAll('string[id]')){
 let a=t.textContent.trim(),b='',id=t.getAttribute('id');if(!/^\d+$/.test(id)||t.children.length||/[{}%<>\\]/.test(a))continue
 if(natureNames.includes(a))b=a+' ('+nature(a)+')'
 else if(/^welcome to (?:our |the )?pok.mon cent(er|re)[.!]?$/i.test(a))b='Welcome!'
 else if(/^would you like (me|us) to (heal|restore) your pok.mon.*\?$/i.test(a))b='Heal your team?'
 else if(/^is there anything else (i|we) can (help you with|do for you)\?$/i.test(a))b='Anything else?'
 else if(/^would you like to take the egg\?$/i.test(a))b='Take the Egg?'
 if(b)pendingStrings.push([id,a,b])
}
if(!pendingStrings.length)throw Error('No matching text found. Nothing was changed.')
dialog('Review text changes','<div id="texts">'+pendingStrings.map(([i,a,b],k)=>`<label class="line row"><input id="text${k}" type="checkbox" checked><span>${esc(a)} → ${esc(b)}</span></label>`).join('')+'</div>'+btn('Export selected entries','saveStrings','down','btn primary'))
}catch(e){toast(e.message)}}
function textExport(){let lines=pendingStrings.filter((_,j)=>$('text'+j)?.checked).map(([n,a,b])=>'<string id="'+n+'">'+esc(b)+'</string>');if(!lines.length)return toast('No entries selected.');download('Project065_en.xml',new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n<strings lang="en" is_primary="0">\n'+lines.join('\n')+'\n</strings>'],{type:'application/xml'}))}
