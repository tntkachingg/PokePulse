// PokePulse T1 is an offline team format. The check word detects transcription
// errors only. Treat every code as untrusted, including codes from local backups.
const PulseCode=(()=>{
 const prefix='PP-T1-',statNames=['HP','Atk','Def','SpA','SpD','Spe']
 function check(ok){if(!ok)throw Error('Invalid team')}
 const safe=s=>typeof s==='string'&&s.length<=64&&s.trim()===s&&!/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069<>]/.test(s)
 const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
 const spread=(a,max)=>Array.isArray(a)&&a.length===6&&a.every(v=>integer(v,0,max))
 const abilitiesOf=p=>[...new Set(p.a.filter(n=>n&&n!=='--'))]
 const member=m=>{
  const p=D[m?.id]
  check(integer(m?.id,1,65535)&&p&&integer(m.level,1,100)&&natureNames.includes(m.nature))
  check(!m.ability&&m.ability===''||abilitiesOf(p).includes(m.ability))
  check(safe(m.item)&&spread(m.ev,252)&&sum(m.ev)<=510&&spread(m.iv,31))
  check(Array.isArray(m.moves)&&m.moves.length<=4&&new Set(m.moves).size===m.moves.length&&m.moves.every(n=>integer(n,1,65535)&&V[n]))
 }
 function validate(a){
  check(Array.isArray(a)&&integer(a.length,1,6))
  for(const m of a)member(m)
  check(new Set(a.map(m=>m.id)).size===a.length)
  return a
 }
 function checksum(bytes){
  let crc=-1
  for(const b of bytes){
   crc^=b
   for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  return (crc^-1)>>>0
 }
 function encode(team){
  validate(team)
  const out=[team.length],word=n=>out.push(n>>>8,n&255)
  for(const m of team){
   const item=new TextEncoder().encode(m.item)
   word(m.id)
   out.push(m.level,natureNames.indexOf(m.nature),m.ability?D[m.id].a.indexOf(m.ability)+1:0,item.length,...item,m.moves.length)
   m.moves.forEach(word)
   out.push(...m.ev,...m.iv)
  }
  const crc=checksum(out)
  word(crc>>>16);word(crc&65535)
  return prefix+btoa(String.fromCharCode(...out)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
 }
 function decode(text){
  check(typeof text==='string'&&text.length<=3000)
  const s=text.replace(/\s/g,'')
  check(/^PP-T1-[a-zA-Z0-9_-]+$/.test(s))
  const body=s.slice(prefix.length).replace(/-/g,'+').replace(/_/g,'/')
  const bytes=Uint8Array.from(atob(body),x=>x.charCodeAt(0))
  const end=bytes.length-4
  check(end>0&&new DataView(bytes.buffer).getUint32(end)===checksum(bytes.subarray(0,end)))
  let i=0
  const byte=()=>{check(i<end);return bytes[i++]},word=()=>byte()*256+byte(),take=n=>Array.from({length:n},byte)
  const count=byte(),team=[]
  check(integer(count,1,6))
  for(let j=0;j<count;j++){
   const id=word(),level=byte(),nature=natureNames[byte()],slot=byte()
   const item=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(take(byte())))
   const n=byte();check(n<=4)
   const moves=Array.from({length:n},word)
   team.push({id,level,nature,ability:slot?D[id]?.a[slot-1]:'',item,moves,ev:take(6),iv:take(6)})
  }
  check(i===end&&encode(team)===s)
  return team
 }
 const speciesName=p=>p.id===29?'Nidoran-F':p.id===32?'Nidoran-M':p.n.replace(' · ','-').replace('Basculin-Blue','Basculin-Blue-Striped')
 function show(team){
  return validate(team).map(m=>{
   const values=(a,n)=>a.flatMap((v,i)=>v===n?[]:[v+' '+statNames[i]]).join(' / ')
   const ev=values(m.ev,0),iv=values(m.iv,31)
   return [speciesName(D[m.id])+(m.item?' @ '+m.item:''),m.ability&&'Ability: '+m.ability,'Level: '+m.level,
    ev&&'EVs: '+ev,m.nature+' Nature',iv&&'IVs: '+iv,...m.moves.map(id=>'- '+V[id].n)].filter(Boolean).join('\n')
  }).join('\n\n')
 }
 const lookup=(a,name)=>a.find(x=>key(x)===key(name))
 function parse(text){
  check(typeof text==='string'&&text.length<=12000)
  if(text.trim().startsWith('PP-'))return decode(text)
  const blocks=text.trim().replace(/\r\n?/g,'\n').split(/\n[ \t]*\n+/)
  check(blocks.length<=6)
  return validate(blocks.map(block=>{
   const [line,...rows]=block.trim().split('\n').map(x=>x.trim())
   const parts=line.split(/\s+@\s+/)
   check(parts.length<=2)
   const raw=parts[0].replace(/\s+\([MF]\)$/i,''),name=/\(([^()]+)\)$/.exec(raw)?.[1]||raw
   const p=P.find(v=>v.n.toLowerCase()===name.toLowerCase())||P.find(v=>key(speciesName(v))===key(name))||P.find(v=>key(v.n)===key(name))
   check(p)
   const m={id:p.id,ability:'',level:100,nature:'Hardy',item:parts[1]||'',moves:[],iv:Array(6).fill(31),ev:Array(6).fill(0)}
   const used=new Set()
   for(const line of rows){
    if(!line)continue
    if(/^(?:Shiny: (?:Yes|No)|Happiness: (?:[0-9]{1,2}|1[0-9]{2}|2[0-4][0-9]|25[0-5]))$/i.test(line))continue
    if(line.startsWith('- ')){
     const move=byMove[key(line.slice(2))]
     check(move);m.moves.push(move.id);continue
    }
    const match=/^(Ability|Level|EVs|IVs):\s*(.+)$/i.exec(line),nature=/^(\w+) Nature$/i.exec(line)
    const field=match?match[1].toLowerCase():nature?'nature':''
    check(field&&!used.has(field));used.add(field)
    const value=match?.[2]
    if(field==='nature')m.nature=lookup(natureNames,nature[1])
    else if(field==='ability')m.ability=lookup(abilitiesOf(p),value)
    else if(field==='level'){check(/^\d{1,3}$/.test(value));m.level=+value}
    else{
     const stats=new Set()
     for(const entry of value.split('/')){
      const pair=/^\s*(\d{1,3})\s+([a-z]+)\s*$/i.exec(entry)
      check(pair)
      const i=statNames.findIndex(v=>v.toLowerCase()===pair[2].toLowerCase())
      check(i>=0&&!stats.has(i));stats.add(i)
      m[field==='evs'?'ev':'iv'][i]=+pair[1]
     }
    }
   }
   return m
  }))
 }
 return {encode,decode,parse,show,statNames,abilitiesOf}
})()
