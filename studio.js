
const flags={braces:'Breeding braces',vitamins:'Vitamins & EV berries',heals:'Healing & PP',repels:'Repel steps',discs:'TM / HM type & category',nature:'Nature herbs',typing:'Defensive types',weak:'Type weaknesses',resist:'Resists & immunities',speed:'Base Speed',total:'Stat total',yield:'EV reward',wild:'Possible held item',danger:'Hunt risk symbol',shine:'High-contrast shiny star',glow:'Shiny glow border',egg:'Egg group on party icons'}
const presets={'Vanilla+':['braces','repels'],Beginner:['typing','weak','heals','braces','nature','repels'],Competitive:['typing','weak','resist','speed','total'],'Shiny Hunter':['shine','glow','danger'],Breeder:['braces','nature','egg'],Farmer:['wild','yield','repels','heals','vitamins'],Completionist:['typing','yield','wild','danger'],Accessibility:['shine','typing','danger','braces','heals'],'All-in-one':Object.keys(flags)}
let uploaded=new Map(),collisions=[],invalid=0,working=false
function preset(k){state.config={...Object.fromEntries(Object.keys(flags).map(f=>[f,presets[k].includes(f)])),scale:1,highlight:'#ffdc62',preset:k};save()}
const braces=['HP','Attack','Defense','Sp.Atk','Sp.Def','Speed'],shorts=['HP','ATK','DEF','SPA','SPD','SPE']
function badges(){let cfg=state.config,a=[]
for(let x of I){
let n=x.n,k=-1,d=null,u=null
if(cfg.braces&&n.startsWith('Brace - ')){k=braces.indexOf(n.slice(8));if(k>=0)d=[shorts[k],'IV',SC[k]]}
if(cfg.vitamins){k=['HP Up','Protein','Iron','Calcium','Zinc','Carbos'].indexOf(n);if(k>=0)d=[shorts[k],'+EV',SC[k]];k=['Pomeg','Kelpsy','Qualot','Hondew','Grepa','Tamato'].indexOf(n.replace(' Berry',''));if(k>=0)d=[shorts[k],'−EV',SC[k]]}
if(cfg.repels&&['Repel','Super Repel','Max Repel'].includes(n))d=[{'Repel':100,'Super Repel':200,'Max Repel':250}[n],'STEP','#a797ff']
if(cfg.heals){let t={'Potion':20,'Super Potion':60,'Hyper Potion':120,'Max Potion':'MAX','Ether':15,'Max Ether':'MAX','Elixir':10,'Max Elixir':'MAX','Leppa Berry':10}[n];if(t)d=[t,n.includes('Potion')?'HP':n.includes('Elixir')?'ALL PP':n=='Leppa Berry'?'BERRY':'PP',n.includes('Potion')?'#5de4bd':'#8ebaff']}
if(cfg.discs&&/^[TH]M - /.test(n)&&(u=byMove[key(n.slice(5))]))d=[(u.t=='Fighting'?'FGT':u.t.slice(0,3).toUpperCase()),u.c=='Status'?'STAT':u.c=='Special'?'SPEC':'PHYS',tc[u.t]]
if(cfg.nature&&n.endsWith(' Nature Herb')){let nn=n.split(' ')[0],j=natureNames.indexOf(nn),o=[1,2,5,3,4],f=o[Math.floor(j/5)],g=o[j%5];if(j>=0&&f!=g)d=['+'+shorts[f],'-'+shorts[g],SC[f]]}
if(d)for(let i of x.ids)if(i>=5000||n.startsWith('Brace -')||n.includes('Nature Herb'))a.push([i,...d,n])
}return a}
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function badge(t,b,c){let g=canvas(48);g.fillStyle='#10172a';g.beginPath();g.roundRect(1.5,1.5,45,45,10);g.fill();g.lineWidth=3;g.strokeStyle=c;g.stroke();g.textAlign='center';g.fillStyle=c;g.font='900 19px Arial';g.fillText(t,24,23,41);g.fillStyle='#fff';g.font='bold 13px Arial';g.fillText(b,24,39,39);return g.canvas}
const bytes=c=>Uint8Array.from(atob(c.toDataURL().split(',')[1]),s=>s.charCodeAt(0))
function studio(){if(!state.config.preset)preset('Beginner')
let a=badges(),cfg=state.config,demo=uniq(a.map(x=>x[4])).slice(0,12).map(n=>a.find(x=>x[4]==n))
let checks=(i,j)=>Object.entries(flags).slice(i,j).map(([k,n])=>`<label class="row line"><input type="checkbox" data-flag="${k}" ${cfg[k]?'checked':''}>${n}</label>`).join('')
return `<div class="stack">${title('Mod studio','Create an optional resource ZIP. Your installation stays untouched.')}<div class="wrap">${Object.keys(presets).map(k=>chip(k,'preset:'+k,cfg.preset==k)).join('')}</div><div class="grid"><div class="stack">${card('<h2>Original item labels</h2><p>Use the numeric item IDs from the archived data. Every label replaces its item icon.</p><div class="two">'+checks(0,6)+'</div>')}${card(`<h2>Personal sprite pack</h2><p>Select a folder of your own PNG or GIF resources. Use a sprites folder with battlesprites, itemicons or monstericons inside. Example · 445-front-n.png</p><input type="file" webkitdirectory multiple id="pack" class="full setpills"><div class="wrap">${uploaded.size} accepted · ${invalid} skipped ${btn('Clear','clearFiles','','chip')}</div>${collisions.length?'<p class="bad">Duplicate paths · '+esc(collisions.join(', '))+'. Clear files and resolve duplicates before export.</p>':''}<hr><h3>PNG annotations</h3><div class="two">${checks(6)}</div><hr><div class="two">${select('Battle image scale','scale',[1,1.25,1.5,2],cfg.scale)}${field('Shiny marker','highlight',cfg.highlight,'color')}</div><p class="small">GIFs pass through unchanged. PNG labels may affect alignment or appear in other views. Inspect in a private test before relying on them.</p>`)}</div><div class="stack">${card(`<div class="between"><h2>Package preview</h2><span class="tag">Experimental</span></div><p>${a.length} generated item files · ${uploaded.size} supplied resources</p><div class="wrap">${demo.map(([j,t,b,c,n])=>`<img width="43" height="43" alt="${esc(n)}" title="${esc(n)}" src="${badge(t,b,c).toDataURL()}">`).join('')}</div>${btn('Build resource ZIP','exportMod','down','btn primary full')}<div id="packStatus" class="small" aria-live="polite">${uploaded.size?'Only your selected images are included.':'Without supplied files, only item labels export. Choose an item option to build.'}</div>${btn('Save configuration','saveConfig','down')}<label class="field">Load a Project 065 configuration<input type="file" accept=".json" id="readConfig"></label>`,'stack')}${card('<h2>Installation</h2><p>On the login screen, open Mod Management → Import Mod and choose your ZIP. Enable and restart. Disable it if anything overlaps or appears incorrect.</p><hr><small>Archive structure checked against example_mod.zip. Current client compatibility and ID mappings need in-game testing. No ROMs, scripts or reference artwork are exported.</small>')}${extraStudio()}</div></div></div>`}
async function filesAdded(files){for(let f of files){
let path=(f.webkitRelativePath||f.name).toLowerCase().replace(/^.*\//,'')
let sub=(f.webkitRelativePath||'').split('/').at(-2)?.toLowerCase()
if(!({battlesprites:/^\d{1,4}-(front|back)-[ns](-[mf])?\.(gif|png)$/,monstericons:/^\d{1,4}-\d+\.png$/,itemicons:/^\d{1,6}\.png$/}[sub]?.test?.(path))||f.size>8000000){invalid++;continue}
let name='sprites/'+sub+'/'+path
if(uploaded.has(name))collisions.push(name);else uploaded.set(name,f)}
render()}
async function annotated(name,f){
let bytesIn=new Uint8Array(await f.arrayBuffer()),gif=name.endsWith('gif')
if(gif){if(!/^GIF8[79]a/.test(new TextDecoder().decode(bytesIn.slice(0,6))))throw Error('Invalid GIF · '+name);return bytesIn}
if(![137,80,78,71,13,10,26,10].every((x,i)=>bytesIn[i]==x))throw Error('Invalid PNG · '+name)
let p=D[parseInt(name.split('/').pop())],cfg=state.config
if(!p||name.includes('/itemicons/'))return bytesIn
let battle=name.includes('/battlesprites/'),tags=[],shiny=battle&&cfg.shine&&/-s[.-]/.test(name)
if(battle){
if(cfg.typing)tags.push(p.t.join('/'))
for(let n of [4,2,.5,.25,0])if(n>1?cfg.weak:cfg.resist){let a=types.filter(t=>eff(t,p.t)==n);if(a.length)tags.push(n+'x '+a.map(t=>t.slice(0,3)).join(' '))}
if(cfg.speed)tags.push('SPE '+p.s[5]);if(cfg.total)tags.push('BST '+sum(p.s));if(cfg.yield)tags.push(evText(p));if(cfg.wild&&p.h.length)tags.push('? '+p.h.join('/'));if(cfg.danger&&hazards(p).length)tags.unshift('! Check hunt risks')
}else if(cfg.egg)tags.push(p.e.map(x=>x.slice(0,3)).join('/'))
if(!tags.length&&!shiny&&!cfg.glow&&(!battle||cfg.scale==1))return bytesIn
let img=await createImageBitmap(f),w=Math.round(img.width*(battle?cfg.scale:1)),h=Math.round(img.height*(battle?cfg.scale:1))
if(w>2048||h>2048){img.close();throw Error('Image too large · '+name)}
let g=canvas(w,h);g.imageSmoothingEnabled=false;g.drawImage(img,0,0,w,h);img.close()
if(battle&&/-s[.-]/.test(name))shinyChoice(g,w,h,cfg);let size=Math.max(7,Math.min(16,Math.round(w/13))),y=0
for(let t of [...(shiny?['★ SHINY ★']:[]),...tags]){g.font='bold '+size+'px Arial';g.fillStyle='#0e1222e6';g.fillRect(0,y,w,size+3);g.fillStyle=shiny&&y==0?cfg.highlight:t.startsWith('!')?'#ff9b86':'#ffffff';g.textAlign='center';g.fillText(t,w/2,y+size,w-2);y+=size+3}
if(y>h*.55)throw Error('Too many labels for '+name+'. Reduce the selected annotations.')
return bytes(g.canvas)}
const utf=s=>new TextEncoder().encode(s)
function crc(a){let n=-1;for(let v of a){n^=v;for(let k=0;k<8;k++)n=(n>>>1)^((n&1)?0xedb88320:0)}return (n^-1)>>>0}
function zip(entries){let out=[],dir=[],offset=0,dsize=0
const pack=(...xs)=>{let a=[];for(let n of xs)if(Array.isArray(n)){let i=n[0];a.push(i&255,i>>>8&255,i>>>16&255,i>>>24&255)}else a.push(n&255,n>>>8&255);return new Uint8Array(a)}
for(let [name,b] of entries){let f=utf(name),shared=[20,0,0,0,33,[crc(b)],[b.length],[b.length],f.length,0],l=pack([0x04034b50],...shared),d=pack([0x02014b50],20,...shared,0,0,0,[0],[offset]);out.push(l,f,b);dir.push(d,f);offset+=l.length+f.length+b.length;dsize+=d.length+f.length}
return new Blob([...out,...dir,pack([0x06054b50],0,0,entries.size,entries.size,[dsize],[offset],0)],{type:'application/zip'})}
function download(name,blob){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function exportJSON(name,data){download(name,new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))}
async function buildZip(){if(working)return;working=true
try{let map=new Map(),a=badges();if(collisions.length)throw Error('Resolve duplicate resources first.');if(!uploaded.size&&!a.length)throw Error('Select item labels or supply your sprite folder.')
if(sum([...uploaded.values()].map(f=>f.size))>180000000)throw Error('Split your pack into smaller folders under 180 MB.')
let status=s=>{if($('packStatus'))$('packStatus').textContent=s}
map.set('info.xml',utf('<?xml version="1.0" encoding="UTF-8"?>\n<resource name="Project 065 Labels" version="1.0" description="Personal visual reference labels" author="Project 065"></resource>'));map.set('icon.png',bytes(badge('065','AIO','#42ec93')))
for(let [id,t,b,c] of a){let name='sprites/itemicons/'+id+'.png';if(map.has(name)||uploaded.has(name))throw Error('Conflict at '+name+'. Deselect that group or remove the duplicate.');map.set(name,bytes(badge(t,b,c)))}
for(let [n,f] of uploaded){status('Checking '+n);map.set(n,await annotated(n,f))}
let file=zip(map);download('Project065-Labels.zip',file);status('Created ZIP · '+(map.size-2)+' resources. Verify the result in Mod Management.')}catch(e){if($('packStatus'))$('packStatus').textContent=e.message;toast(e.message)}finally{working=false}}
