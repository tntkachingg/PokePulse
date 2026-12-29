const BreedingLens=(()=>{
 const stats=['HP','Atk','Def','SpA','SpD','Spe'];
 const statsES=['PS','Atq','Def','At. Esp.','Def. Esp.','Vel'];
 const powers=['Power Weight','Power Bracer','Power Belt','Power Lens','Power Band','Power Anklet'];
 const powersES=['Pesa Recia','Brazal Recio','Cinto Recio','Lente Recia','Banda Recia','Franja Recia'];
 const esNatures='Fuerte Solitaria Audaz Firme Pícara Osada Dócil Plácida Agitada Floja Miedosa Activa Seria Alegre Ingenua Modesta Afable Mansa Tímida Alocada Serena Amable Grosera Cauta Rara'.split(' ');
 const defaults={species:445,gender:'',nature:'Jolly',ivs:['31','31','31','low','31','31'],ha:false,moves:[],
  prices:[3000,7000,null,null,null,null,null],brace:10000,stone:5000,ditto:8000,natureFee:4000,haFee:12000,movesFee:5000,buy:null};
 const limit=6;
 const variableHatch=new Set([29,32,313,314]);
 const incenseBabies=new Set([298,360,406,433,438,439,440,446,458]);
 const validated=new WeakSet();
 const txt=typeof uiPair==='function'?uiPair:((en,es)=>state.language==='es'?es:en);
 const count=mask=>{let n=0;while(mask){mask&=mask-1;n++}return n};
 const bits=Array.from({length:64},(_,mask)=>Array.from({length:6},(_,i)=>1<<i).filter(bit=>mask&bit));
 const flags=mask=>bits[mask];
 const name=p=>p?.n||'';
 const money=value=>'¥'+Number(value).toLocaleString(state.language||'en');
 const scalar=value=>typeof value==='string'||typeof value==='number';
 const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
 const ivNumber=value=>scalar(value)&&/^\d{1,2}$/.test(String(value))&&Number(value)<=31?Number(value):null;
 const price=value=>!scalar(value)||value===''||!Number.isFinite(Number(value))?null:Math.min(1e9,Math.max(0,Math.round(Number(value))));
 const natName=n=>txt(n,esNatures[natureNames.indexOf(n)]||n);
 const readNature=n=>typeof n==='string'&&(natureNames.find((v,i)=>key(v)===key(n)||key(esNatures[i])===key(n))||'')||'';
 const speciesBy=s=>scalar(s)?P.find(p=>String(p.id)===String(s)||p.n.toLowerCase()===String(s).toLowerCase())
  || (key(s)&&P.find(p=>key(p.n)===key(s))):null;
 const cleanMoves=moves=>Array.isArray(moves)?moves.filter(s=>typeof s==='string').map(s=>s.trim().slice(0,55)).filter(Boolean).slice(0,4):[];
 const equipName=i=>i===-1?txt('Everstone','Piedra Eterna'):txt(powers[i],powersES[i]);
 function stored(){
  if(!object(state.v2))state.v2={};
  if(!object(state.v2.breeding))state.v2.breeding={};
  const b=state.v2.breeding;
  if(validated.has(b))return b;
  const c=object(b.config)?b.config:defaults;
  b.config={
   species:speciesBy(c.species)?.id||defaults.species,
   nature:readNature(c.nature??defaults.nature),
   gender:['F','M','X'].includes(c.gender)?c.gender:'',
   ivs:stats.map((_,i)=>{
    const v=Array.isArray(c.ivs)?c.ivs[i]:defaults.ivs[i];
    return v==='low'?'low':ivNumber(v)===null?'':String(ivNumber(v));
   }),
   ha:c.ha===true,moves:cleanMoves(c.moves),
   prices:defaults.prices.map((v,i)=>Array.isArray(c.prices)?price(c.prices[i]):v),
   brace:price(c.brace)??defaults.brace,stone:price(c.stone)??defaults.stone,
   ...Object.fromEntries(['ditto','natureFee','haFee','movesFee','buy'].map(k=>[k,price(Object.hasOwn(c,k)?c[k]:defaults[k])]))
  };
  const seen=new Set();
  b.inventory=(Array.isArray(b.inventory)?b.inventory:[]).slice(0,300).flatMap(row=>{
   if(!object(row)||typeof row.id!=='string'||!row.id.startsWith('local:')||row.id.length>90||seen.has(row.id))return [];
   const entry=normalizeRow(row,'local');
   if(!entry)return [];
   seen.add(row.id);
   return [{id:row.id,species:entry.p.id,gender:entry.gender,nature:entry.nature,ivs:entry.ivs,ha:entry.ha,moves:entry.moves,cost:entry.cost}];
  });
  b.draft=typeof b.draft==='string'?b.draft.slice(0,8000):'';
  b.steps=(Array.isArray(b.steps)?b.steps:[]).filter(v=>typeof v==='string'&&/^[a-z0-9]+:\d+$/.test(v)).slice(-180);
  b.selected=[...new Set((Array.isArray(b.selected)?b.selected:[]).filter(v=>typeof v==='string'&&v.length<120))].slice(0,limit);
  validated.add(b);
  return b;
 }
 const settings=()=>({...defaults,...stored().config});
 const speciesRoot=p=>{
  let root=D[p.base]||p;
  while(root.prev&&D[root.prev])root=D[root.prev];
  return root;
 };
 const canBreed=p=>p?.ob&&p.e?.length&&!p.e.includes('Cannot Breed');
 const sexChoices=p=>({0:['M'],254:['F'],255:['X']})[p.g]||['F','M'];
 const sexText=g=>({M:txt('Male','Macho'),F:txt('Female','Hembra'),X:txt('Genderless','Sin género'),D:'Ditto'})[g]||txt('Any','Cualquiera');
 const sexFee=(p,g)=>!g||sexChoices(p).length===1?0:({31:{F:21000,M:5000},63:{F:9000,M:5000},127:{F:5000,M:5000},191:{F:5000,M:9000}})[p.g]?.[g]||0;
 const splitMoves=s=>String(s||'').split(/[,;]+/).map(x=>x.trim()).filter(Boolean);
 const movesFor=p=>Object.entries(p?.m||{}).filter(([,sources])=>sources.includes('Egg')).map(([i])=>V[i]?.n).filter(Boolean);
 function chooseLine(p){
  if(!p||!p.ob||p.base===132)return null;
  const root=speciesRoot(p);
  if(variableHatch.has(root.id)||incenseBabies.has(p.id))return null;
  let stock=root;
  while(!canBreed(stock)){
   const evolutions=stock.evo.filter(v=>D[v.id]?.ob);
   if(evolutions.length!==1)return null;
   stock=D[evolutions[0].id];
  }
  return {egg:incenseBabies.has(root.id)?stock:root,stock,root};
 }
 function normalizeRow(row,origin){
  const p=speciesBy(row.species);
  if(!canBreed(p)||!sexChoices(p).includes(row.gender))return null;
  return {id:String(row.id),p,gender:row.gender,ivs:stats.map((_,i)=>ivNumber(row.ivs?.[i])),
   nature:readNature(row.nature),ha:row.ha===true,moves:cleanMoves(row.moves),cost:price(row.cost)||0,origin};
 }
 function allRows(b){
  const box=typeof BoxLens!=='undefined'&&BoxLens.breeders?BoxLens.breeders():[];
  return [...box.map(row=>normalizeRow({...row,id:'box:'+row.id},'box')),
   ...b.inventory.map(row=>normalizeRow(row,'local'))].filter(Boolean);
 }
 function parseGender(input){
  const s=String(input||'').trim();
  if(s==='♀'||/^(?:f|female|hembra)$/i.test(s))return 'F';
  if(s==='♂'||/^(?:m|male|macho)$/i.test(s))return 'M';
  if(/^(?:x|genderless|sin gé?nero)$/i.test(s))return 'X';
  return '';
 }
 const ivLine=/^([?\d]{1,2})\s*[/,]\s*([?\d]{1,2})\s*[/,]\s*([?\d]{1,2})\s*[/,]\s*([?\d]{1,2})\s*[/,]\s*([?\d]{1,2})\s*[/,]\s*([?\d]{1,2})$/;
 const validIVText=s=>s==='?'||ivNumber(s)!==null;
 function parseLine(line){
  const fields=line.split('|').map(x=>x.trim());
  if(fields.length>7)return null;
  const [s,g,n,v,ha='',moves='',cost='']=fields;
  const p=speciesBy(s),gender=parseGender(g),ivs=String(v||'').match(ivLine)?.slice(1);
  if(!p||!canBreed(p)||!sexChoices(p).includes(gender)||!ivs?.every(validIVText))return null;
  const nature=readNature(n);
  if(n&&n!=='?'&&!nature)return null;
  if(ha&&!/^(?:ha|ho|yes|no|si|sí|true|false)$/i.test(ha))return null;
  if(cost&&(!/^\d+$/.test(cost)||Number(cost)>1e9))return null;
  const knownMoves=splitMoves(moves);
  if(knownMoves.length>4)return null;
  return {species:p.id,gender,nature,ivs:ivs.map(ivNumber),ha:/^(?:ha|ho|yes|si|sí|true)$/i.test(ha),moves:knownMoves,cost:price(cost)};
 }
 function importLine(row){
  return [name(D[row.species]),row.gender,row.nature||'?',row.ivs.map(x=>x??'?').join('/'),
   row.ha?'HA':'',row.moves.join(', '),row.cost??''].join(' | ').trim();
 }
 function fromOCR(input){
  const raw=input.slice(0,8000).trim();
  if(!raw)return '';
  const rows=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(rows.every(parseLine))return rows.map(row=>importLine(parseLine(row))).join('\n');
  if(rows.some(row=>row.includes('|')))return '';
  const flat=' '+norm(raw)+' ';
  const p=P.filter(p=>canBreed(p)&&flat.includes(' '+norm(p.n)+' ')).sort((a,b)=>b.n.length-a.n.length)[0];
  if(!p)return '';
  const gender=parseGender(raw.match(/[♀♂]|\b(?:female|male|macho|hembra|genderless|sin gé?nero)\b/i)?.[0])
   ||(sexChoices(p).length===1?sexChoices(p)[0]:'');
  const readings=raw.match(/(?:[?\d]{1,2}\s*\/\s*){5}[?\d]{1,2}/)?.[0].match(ivLine)?.slice(1)||
   ['(?:hp|ps)','(?:atk|attack|atq|ataque)','(?:def|defense|defensa)','(?:sp\\.?\\s*(?:atk|attack)|spa|at\\.?\\s*esp\\.?)',
    '(?:sp\\.?\\s*(?:def|defense)|spd|def\\.?\\s*esp\\.?)','(?:speed|spe|velocidad|vel)'].map(re=>
    raw.match(new RegExp('^\\s*'+re+'\\s*(?:iv\\s*)?[:=]?\\s*(\\d{1,2})\\b','im'))?.[1]||'?');
  if(readings.filter(v=>ivNumber(v)!==null).length<2||!readings.every(validIVText))return '';
  const nature=natureNames.find((n,i)=>[n,esNatures[i]].some(value=>
   new RegExp('(?:nature|naturaleza)\\s*[:=]?\\s*'+norm(value)+'\\b').test(raw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''))));
  return [name(p),gender,nature||'?',readings.join('/'),'',''].join(' | ');
 }
 function ingest(text,kind){
  if(kind!=='breeding'||typeof text!=='string')return false;
  const draft=fromOCR(text);
  if(!draft)return false;
  stored().draft=draft;
  save();
  if(typeof page!=='undefined'&&page==='BreedingLens')refresh('breedImport',['breedGoal']);
  return true;
 }
 const meets=(iv,target)=>iv!==null&&(target==='low'?iv<31:iv===Number(target));
 const better=(a,b)=>!b||a.cost<b.cost||(a.cost===b.cost&&a.eggs<b.eggs);
 function prepare(config,rows){
  const target=D[config.species],line=chooseLine(target);
  if(!line)return {error:'species'};
  const {egg,stock,root}=line;
  if(config.gender&&!sexChoices(egg).includes(config.gender))return {error:'gender'};
  if(config.ha&&(!stock.a?.[2]||stock.a[2]==='--'))return {error:'ability'};
  const eggMoves=movesFor(egg);
  const moves=Array.from(new Set(config.moves));
  if(moves.length>4||moves.some(move=>!eggMoves.includes(move)))return {error:'moves'};
  const targetMask=stats.reduce((mask,_,i)=>config.ivs[i]===''?mask:mask|1<<i,0);
  const req={iv:targetMask,n:!!config.nature,h:!!config.ha,m:(1<<moves.length)-1};
  const traits=new Map(rows.map(row=>[row,{
   same:speciesRoot(row.p).id===root.id,
   grouped:row.p.e.some(g=>stock.e.includes(g)),
   iv:row.ivs.reduce((mask,iv,i)=>config.ivs[i]!==''&&meets(iv,config.ivs[i])?mask|1<<i:mask,0),
   m:moves.reduce((mask,move,i)=>row.moves.some(known=>key(known)===key(move))?mask|1<<i:mask,0)
  }]));
  const valid=(row,role,r)=>role==='D'?row.p.base===132:
   row.gender===role[0]&&(traits.get(row).same||(role==='M'&&!r.h&&traits.get(row).grouped));
  const rowFits=(row,role,r)=>{
   const t=traits.get(row);
   return valid(row,role,r)&&(role!=='D'||!r.m)&&(!r.n||row.nature===config.nature)&&
    (!r.h||row.ha&&t.same)&&!(r.m&~t.m)&&!(r.iv&~t.iv);
  };
  const roles=sexChoices(egg).includes('X')?[['X','X'],['X','D']]:
   sexChoices(egg).length===1?[[sexChoices(egg)[0]+'t','D']]:[['F','M'],['Ft','D'],['Mt','D']];
  const relevant=rows.filter(row=>roles.some(pair=>pair.some(role=>valid(row,role,{h:false}))));
   return {target,egg,stock,moves,req,relevant,roles,rowFits,traits};
 }

 function* searchRoutes(config,rows){
  const context=prepare(config,rows);
  if(context.error)return context;
  const {egg,stock,moves,req,relevant,roles,rowFits,traits}=context;
  const inventory=relevant.slice(0,limit);
  const listedMoves=inventory.reduce((mask,row)=>mask|traits.get(row).m,0);
  const exactMask=req.iv&config.ivs.reduce((mask,value,i)=>value==='low'?mask:mask|1<<i,0);
  const memo=new Map();
  const leafMemo=new Map();
  const splits=Array.from({length:1<<moves.length},(_,mask)=>{
   const owned=mask&listedMoves,market=mask&~listedMoves;
   const choices=[];
   // Market-only moves have a per-move price and do not use a held item.
   // They can share a single market source without changing cost.
   for(let ownedLeft=owned;;ownedLeft=(ownedLeft-1)&owned){
    if(market)choices.push(ownedLeft|market);
    choices.push(ownedLeft);
    if(!ownedLeft)break;
   }
   return choices;
  });
  const rank=r=>count(r.iv)+Number(r.n)+Number(r.h)+count(r.m);
  const roleIds={F:0,M:1,Mt:2,X:3,D:4};
  let iterations=0;
  const directRole=(role,r)=>role==='Ft'?'F':role==='M'&&r.h?'Mt':role;
  const specKey=(role,r)=>(roleIds[role]<<12)|(r.m<<8)|(Number(r.h)<<7)|(Number(r.n)<<6)|r.iv;
  const put=(options,node)=>{
   if(better(node,options.get(node.used)))options.set(node.used,node);
  };
  function best(options){return [...options.values()].reduce((a,b)=>better(b,a)?b:a,null)}
  function trim(options){
   for(const [used,node] of options){
    if(!used)continue;
    if(options.has(0)&&!better(node,options.get(0))){options.delete(used);continue}
    for(let subset=(used-1)&used;subset;subset=(subset-1)&used){
     if(options.has(subset)&&!better(node,options.get(subset))){options.delete(used);break}
    }
   }
   return options;
  }
  function leaves(role,r){
   role=directRole(role,r);
   if(role==='D'&&(r.h||r.m))return new Map();
   const cacheKey=specKey(role,r);
   if(leafMemo.has(cacheKey))return leafMemo.get(cacheKey);
   const options=new Map(),gender=role[0],isDitto=role==='D';
   const estimated=config.prices[count(r.iv&exactMask)];
   if(estimated!=null&&(!isDitto||!r.h&&!r.m&&config.ditto!=null)&&(!r.h||config.haFee!=null)&&
      (!r.n||config.natureFee!=null)&&(!r.m||config.movesFee!=null)){
    const cost=estimated+(isDitto?config.ditto:0)+(r.h?config.haFee:0)+(r.n?config.natureFee:0)+count(r.m)*(config.movesFee||0);
    put(options,{kind:'buy',cost,gender,p:isDitto?D[132]:stock,req:r,used:0,eggs:0});
   }
   inventory.forEach((row,i)=>{
    if(rowFits(row,role,r))put(options,{kind:'owned',cost:row.cost,gender,p:row.p,row,req:r,used:1<<i,eggs:0});
   });
   leafMemo.set(cacheKey,trim(options));
   return leafMemo.get(cacheKey);
  }
  function* build(role,r,leafOnly=false){
   role=directRole(role,r);
   if(role==='D'||leafOnly)return leaves(role,r);
   const cacheKey=specKey(role,r);
   if(memo.has(cacheKey))return memo.get(cacheKey);
   const options=new Map(leaves(role,r));
   if(options.get(0)?.cost===0)return options;
   yield* merge(options,role[0],r);
   memo.set(cacheKey,trim(options));
   return memo.get(cacheKey);
  }
  function* merge(options,gender,r,directOnly=false){
   const requiredRank=rank(r);
   const genderCost=sexFee(egg,gender);
   const baseCost=genderCost+(r.n?config.stone:0);
   for(const [lRole,rRole] of roles){
    for(const lBrace of [0,...flags(r.iv)])for(const rBrace of [0,...flags(r.iv&~lBrace)]){
     const shared=r.iv&~(lBrace|rBrace);
     const lIV=shared|lBrace,rIV=shared|rBrace;
     for(const nSide of r.n?['l','r']:['']){
      if(nSide==='l'&&lBrace||nSide==='r'&&rBrace)continue;
      for(const hSide of r.h?rRole==='D'?['l']:['l','r']:['']){
       for(const lMoves of splits[r.m]){
        if(++iterations%128===0)yield;
        const lReq={iv:lIV,n:nSide==='l',h:hSide==='l',m:lMoves};
        const rReq={iv:rIV,n:nSide==='r',h:hSide==='r',m:r.m&~lMoves};
        const left=yield* build(lRole,lReq,directOnly||rank(lReq)>=requiredRank);
        if(left.size){
         const right=yield* build(rRole,rReq,directOnly||rank(rReq)>=requiredRank);
         if(right.size){
          const ownCost=baseCost+(Number(!!lBrace)+Number(!!rBrace))*config.brace;
          for(const l of left.values())for(const rr of right.values()){
           if(l.used&rr.used)continue;
           const used=l.used|rr.used,cost=l.cost+rr.cost+ownCost,eggs=l.eggs+rr.eggs+1;
           const current=options.get(used),market=options.get(0);
           if(current&&(cost>current.cost||cost===current.cost&&eggs>=current.eggs)||
              used&&market&&(cost>market.cost||cost===market.cost&&eggs>=market.eggs))continue;
           options.set(used,{kind:'egg',gender,p:egg,req:r,parents:[l,rr],used,
            held:[lBrace?Math.log2(lBrace):nSide==='l'?-1:null,rBrace?Math.log2(rBrace):nSide==='r'?-1:null],
            ownCost,genderCost,cost,eggs});
          }
         }
        }
       }
      }
     }
    }
   }
  }
  const options=new Map();
  const finalGender=sexChoices(egg).length===1?sexChoices(egg)[0]:config.gender;
  yield* merge(options,finalGender,req,true);
  let route=best(options);
  if(!route||route.cost>sexFee(egg,finalGender)+(req.n?config.stone:0)){
   yield* merge(options,finalGender,req);
   route=best(options);
  }
  const already=relevant.filter(row=>rowFits(row,row.gender+'t',req)&&(!config.gender||row.gender===config.gender))
   .sort((a,b)=>a.cost-b.cost)[0];
  return {...context,route,already,moves};
 }

 function planner(config,rows){
  const search=searchRoutes(config,rows);
  let next=search.next();
  while(!next.done)next=search.next();
  return next.value;
 }
 let cachedKey='',cached,job=0;
 function result(q,b){
  const eligible=allRows(b).filter(row=>b.selected.includes(row.id));
  const serialized=JSON.stringify([q,eligible.map(row=>[row.id,row.p.id,row.gender,row.ivs,row.nature,row.ha,row.moves,row.cost])]);
  if(serialized!==cachedKey){
   cachedKey=serialized;
   const token=++job;
   if(typeof setTimeout!=='function'||q.moves.length<2||!eligible.length)cached=planner(q,eligible);
   else{
    cached={pending:true};
    const search=searchRoutes(q,eligible);
    const advance=()=>{
     if(token!==job)return;
     const deadline=performance.now()+12;
     do{
      const next=search.next();
      if(next.done){
       cached=next.value;
       const section=document.getElementById('breedRoute');
       if(section){
        const focused=document.activeElement===section;
        section.outerHTML=routeView(q,stored(),cached);
        if(focused)document.getElementById('breedRoute').focus({preventScroll:true});
       }
       return;
      }
     }while(performance.now()<deadline);
     setTimeout(advance,0);
    };
    setTimeout(advance,0);
   }
  }
  return cached;
 }


 const action=(label,id,cls='chip',data='')=>`<button type="button" class="${cls}" data-breed-action="${id}" ${data}>${esc(label)}</button>`;
 const option=(v,label,chosen)=>`<option value="${esc(v)}" ${String(v)===String(chosen)?'selected':''}>${esc(label)}</option>`;
 const input=(label,id,value)=>`<label class="field">${esc(label)}<input type="number" min="0" max="1000000000" step="1" name="${id}" value="${esc(value)}" inputmode="numeric" placeholder="—"></label>`;
 const statName=i=>txt(stats[i],statsES[i]);
 const ivLabel=value=>value==='low'?'≤30':value||txt('Any','Cualquiera');
 function tags(q,r,moves){
  return `<span class="breedTags">${flags(r.iv).map(bit=>{
   const i=Math.log2(bit);
   return `<span class="breedIV ${q.ivs[i]==='31'?'breedPerfect':''}">${statName(i)} <b>${ivLabel(q.ivs[i])}</b></span>`;
  }).join('')}${r.n?`<span class="breedTrait">${esc(natName(q.nature))}</span>`:''}${r.h?`<span class="breedTrait">${txt('Hidden Ability','Habilidad oculta')}</span>`:''}${flags(r.m).map(bit=>`<span class="breedTrait">${esc(moves[Math.log2(bit)])}</span>`).join('')}</span>`;
 }
 function eggMoveChoices(egg){
  const choices=movesFor(egg);
  return choices.length?`<small>${txt('Dex egg moves for ','Movimientos huevo de ')}${esc(name(egg))}</small><div class="wrap">${choices.map(move=>action(move,'move','chip',`data-move="${esc(move)}"`)).join('')}</div>`:'';
 }
 function goalForm(q){
  const p=D[q.species],line=chooseLine(p);
  return `<form id="breedGoal" class="card breedSection" data-breed-form="goal">
   <div class="breedSectionHeading"><h2>${txt('Breeding target','Objetivo de crianza')}</h2>${action(txt('Load Jolly Garchomp','Cargar Garchomp Alegre'),'example')}</div>
   <div class="breedFields">
    <label class="field">${txt('Final Pokémon','Pokémon final')}<input name="species" list="species" required value="${esc(name(p))}"></label>
    <label class="field">${txt('Nature','Naturaleza')}<select name="nature">${option('',txt('Any','Cualquiera'),q.nature)}${natureNames.map(n=>option(n,natName(n),q.nature)).join('')}</select></label>
    <label class="field">${txt('Final gender','Sexo final')}<select name="gender">${option('',txt('Any','Cualquiera'),q.gender)}${['F','M','X'].map(g=>option(g,sexText(g),q.gender)).join('')}</select></label>
   </div>
   <fieldset class="breedFrame"><legend>${txt('Target IVs','IV objetivo')}</legend><div class="breedStats">
    ${stats.map((_,i)=>`<label class="field">${statName(i)}<select name="iv${i}">${option('',txt('Any','Cualquiera'),q.ivs[i])}${option('31','31',q.ivs[i])}${option('low','≤30',q.ivs[i])}${Array.from({length:31},(_,v)=>option(v,String(v),q.ivs[i])).join('')}</select></label>`).join('')}
   </div></fieldset>
   <label class="breedCheck"><input type="checkbox" name="ha" ${q.ha?'checked':''}>${txt('Require Hidden Ability unlocked','Exigir habilidad oculta desbloqueada')} ${p?.a?.[2]&&p.a[2]!=='--'?`<small>${esc(p.a[2])}</small>`:''}</label>
   <label class="field">${txt('Egg moves (up to four, comma-separated)','Movimientos huevo (hasta cuatro, separados por comas)')}<input name="moves" value="${esc(q.moves.join(', '))}" placeholder="${txt('Optional','Opcional')}"></label>
   <div id="breedEggMoves" class="breedEggMoves">${eggMoveChoices(line?.egg)}</div>
   <details class="breedPrices" id="breedPrices"><summary>${txt('Price assumptions','Precios estimados')}</summary>
    <p>${txt('Enter current quotes. A blank breeder tier or premium leaves that purchase out of the search. The imperfect (≤30) filter carries no premium.','Introduce los precios actuales. Dejar en blanco una categoría o recargo excluye esa compra. El filtro imperfecto (≤30) no tiene recargo.')}</p>
    <div class="breedFields">${q.prices.map((price,i)=>input(i?txt(`${i} exact IV${i===1?'':'s'}`,`${i} IV exacto${i===1?'':'s'}`):txt('Base breeder','Criador base'),`price${i}`,price)).join('')}
    ${input(txt('Brace','Objeto recio'),'brace',q.brace)}${input(txt('Everstone','Piedra Eterna'),'stone',q.stone)}
    ${input(txt('Ditto premium','Recargo por Ditto'),'ditto',q.ditto)}${input(txt('Nature premium','Recargo por naturaleza'),'natureFee',q.natureFee)}
    ${input(txt('Hidden Ability premium','Recargo por habilidad oculta'),'haFee',q.haFee)}${input(txt('Premium per egg move','Recargo por movimiento huevo'),'movesFee',q.movesFee)}
    ${input(txt('Finished Pokémon quote','Precio del Pokémon final'),'buy',q.buy)}</div>
   </details>
   <button class="btn primary" type="submit">${txt('Find breeding route','Buscar ruta de crianza')}</button>
  </form>`;
 }
 function nameFor(node){
  return name(node.p)+(node.gender&&node.kind!=='buy'?' · '+sexText(node.gender):'');
 }
 function lookupSteps(node){
  const order=[];
  const visit=n=>{
   if(n.kind!=='egg')return;
   n.parents.forEach(visit);
   order.push(n);
  };
  visit(node);
  return order;
 }
 function routeKey(q,node){
  const parts=[];
  const visit=n=>{
   parts.push(n.kind,n.req.iv,n.req.m,n.req.h,n.req.n,n.p?.id,n.gender,n.row?.id,n.held?.join(','));
   n.parents?.forEach(visit);
  };
  if(node)visit(node);
  let hash=2166136261;
  for(const ch of [q.species,q.nature,q.ivs.join(','),q.moves.join(','),...parts].join('|')){
   hash=Math.imul(hash^ch.charCodeAt(0),16777619);
  }
  return (hash>>>0).toString(36);
 }
 function matLabel(n){
  return (n.gender==='D'?'':sexText(n.gender)+' ')+name(n.p);
 }
 function linesFor(route,steps){
  const purchases=new Map(),owned=[],materials=new Map();
  const add=(map,key,value)=>{
   const item=map.get(key)||{...value,count:0};
   item.count++;
   map.set(key,item);
  };
  const visit=n=>{
   if(n.kind==='egg'){
    n.held.filter(i=>i!==null).forEach(i=>add(materials,i,{label:equipName(i)}));
    n.parents.forEach(visit);
   }else if(n.kind==='buy'){
    const r=n.req;
    add(purchases,[n.gender,n.p.id,r.iv,+r.n,+r.h,r.m].join('.'),{n});
   }else{
    owned.push(n);
   }
  };
  visit(route);
  return {purchases:[...purchases.values()],owned,materials:[...materials.values()],fees:steps.reduce((value,n)=>value+n.genderCost,0)};
 }
 function treeView(n,order,q,moves,level=0){
  const body=`<span class="breedNodeLabel"><b>${esc(n.kind==='buy'?matLabel(n):nameFor(n))}</b><small>${n.kind==='egg'?txt('Egg','Huevo')+' '+(order.indexOf(n)+1):n.kind==='buy'?txt('Buy breeder','Comprar criador'):txt('Owned','En inventario')}</small></span>${tags(q,n.req,moves)}${n.kind==='egg'?'':`<span class="breedNodeCost">${money(n.cost)}</span>`}`;
  if(n.kind!=='egg')return `<div class="breedNode breedLeaf">${body}</div>`;
  return `<details class="breedNode" ${level<2?'open':''}><summary>${body}</summary><div class="breedBranches">${n.parents.map((node,i)=>
   `<div><div class="breedHold">${n.held[i]===null?txt('No held item','Sin objeto equipado'):esc(equipName(n.held[i]))}</div>${treeView(node,order,q,moves,level+1)}</div>`).join('')}</div></details>`;
 }
 function routeView(q,b,r){
  if(r.pending)return `<section id="breedRoute" tabindex="-1" class="card breedSection" aria-busy="true"><h2>${txt('Breeding route','Ruta de crianza')}</h2><p role="status">${txt('Comparing pairings, prices, and available breeders…','Comparando cruces, precios y criadores disponibles…')}</p></section>`;
  if(r.error){
   const reason={
    species:txt('This species has no supported egg route. Select a breedable family with a predictable hatch species.','Esta especie no tiene una ruta compatible. Elige una familia que produzca crías de especie predecible.'),
    moves:txt('Use up to four egg moves from the hatch species list.','Elige hasta cuatro movimientos huevo de la especie que nace.'),
    gender:txt('The hatch species cannot have that gender.','La cría no puede tener ese sexo.'),
    ability:txt('The local Pokédex has no Hidden Ability for this line.','La Pokédex local no indica una habilidad oculta para esta línea.')
   }[r.error];
   return `<section id="breedRoute" tabindex="-1" class="card breedSection"><h2>${txt('Breeding route','Ruta de crianza')}</h2><p role="status" class="warn">${reason}</p></section>`;
  }
  const {target,egg,stock,route,already,moves,req}=r;
  const routeID=routeKey(q,route);
  const done=b.steps.filter(step=>step.startsWith(routeID+':'));
  const order=route?lookupSteps(route):[];
  const bestBuy=route&&q.buy!=null&&q.buy<route.cost;
  const delta=route&&q.buy!=null?Math.abs(q.buy-route.cost):0;
  const purchase=route?linesFor(route,order):null;
  const discount=route&&q.buy===route.cost?txt('Same total','Mismo total'):bestBuy?txt('Buying saves','Comprar ahorra'):txt('Breeding saves','Criar ahorra');
  return `<section id="breedRoute" tabindex="-1" class="card breedSection breedRoute">
   <div class="breedSectionHeading"><div><h2>${txt('Lowest estimated breeding cost','Menor coste estimado de crianza')}</h2><p>${esc(name(egg))} ${egg.id!==target.id?'→ '+esc(name(target)):''} · ${esc(stock.e.join(' / '))}</p></div>${tags(q,req,moves)}</div>
   ${route&&canTransfer(q)?btn(ppLabel('applyCost'),'breedCost','check','chip'):''}
   <div class="breedMetrics">
    <div class="breedMetric"><small>${txt('Breed','Criar')}</small><b>${route?money(route.cost):'—'}</b></div>
    <div class="breedMetric"><small>${txt('Buy finished','Comprar final')}</small><b>${q.buy==null?'—':money(q.buy)}</b></div>
    <div class="breedMetric"><small>${q.buy!=null&&route?discount:txt('Eggs to hatch','Huevos por eclosionar')}</small><b>${q.buy!=null&&route?money(delta):route?.eggs??'—'}</b></div>
   </div>
   ${already?`<p role="status">${txt('Selected inventory already has a match in this evolution line','El inventario seleccionado ya tiene un ejemplar compatible en esta línea')}: <b>${esc(name(already.p))}</b>.</p>`:''}
   ${egg.id!==stock.id?`<p>${txt('Evolve each intermediate','Evoluciona cada')} ${esc(name(egg))} ${txt('to','a')} ${esc(name(stock))} ${txt('before its next pairing.','antes de su siguiente cruce.')}</p>`:''}
   ${egg.id!==target.id?`<p>${txt('Evolve the final','Evoluciona la cría final de')} ${esc(name(egg))} ${txt('to','a')} ${esc(name(target))}.</p>`:''}
   ${q.ha?`<p>${txt('Check the unlocked HA icon on the same-line parent and in the preview. The active ability can differ.','Comprueba el icono de habilidad oculta en el progenitor de la misma línea y en la vista previa. La habilidad activa puede ser distinta.')}</p>`:''}
   ${moves.length?`<p>${txt('Review each preview for the listed egg moves. Teach or relearn a move on the designated parent before trading it if necessary.','Comprueba los movimientos huevo en cada vista previa. Enséñalos o recuérdalos al progenitor indicado antes de entregarlo si hace falta.')}</p>`:''}
   ${route?`<div class="breedWork">
    <div class="breedSubsection"><h3>${txt('Shopping list','Lista de compras')}</h3>
     <ul class="breedShopping">${purchase.purchases.map(({n,count})=>`<li><b>${count} × ${esc(matLabel(n))}</b> ${tags(q,n.req,moves)} <span>${money(n.cost*count)}</span></li>`).join('')}
      ${purchase.materials.map(({label,count})=>`<li>${count} × ${esc(label)}</li>`).join('')}
      <li>${txt('Gender selection fees','Tarifas de selección de sexo')} <span>${money(purchase.fees)}</span></li>
      ${purchase.owned.length?`<li>${txt('Use from inventory','Usar del inventario')}<ul>${purchase.owned.map(n=>`<li>${esc(nameFor(n))} ${tags(q,n.req,moves)} <span>${money(n.cost)}</span></li>`).join('')}</ul></li>`:''}
     </ul>
    </div>
    <div class="breedSubsection"><div class="breedSectionHeading"><h3>${txt('Pairing steps','Pasos de cruce')}</h3><span>${done.length} / ${order.length}</span></div>
     <ol class="breedSteps">${order.map((n,i)=>{
      const step=routeID+':'+i;
      return `<li><label class="breedCheck"><input type="checkbox" data-breed-step="${step}" ${done.includes(step)?'checked':''}><b>${i+1}. ${esc(nameFor(n))}</b></label><span>${money(n.ownCost)}</span>
       <ul>${n.parents.map((parent,k)=>`<li>${parent.kind==='egg'?txt('Egg ','Huevo ')+(order.indexOf(parent)+1):esc(matLabel(parent))} ${tags(q,parent.req,moves)} · ${n.held[k]===null?txt('No held item','Sin objeto equipado'):esc(equipName(n.held[k]))}</li>`).join('')}</ul>
       ${n.genderCost?`<small>${txt('Select','Elige')} ${sexText(n.gender)} · ${money(n.genderCost)}</small>`:''}
       ${tags(q,n.req,moves)}
      </li>`;
     }).join('')}</ol>
    </div>
   </div>
   <div class="breedSubsection"><h3>${txt('Breeding tree','Árbol de crianza')}</h3>${treeView(route,order,q,moves)}</div>`:`<p role="status">${txt('No guaranteed route fits these prices and selected breeders. Check the goal, enable a breeder price tier, or add a compatible breeder.','No hay una ruta garantizada con estos precios y criadores. Revisa el objetivo, activa un precio o añade un criador compatible.')}</p>`}
  </section>`;
 }
 function inventoryView(q,b){
  const rows=allRows(b);
  const c=prepare(q,rows);
  const eligible=new Set(c.relevant?.map(row=>row.id));
  return `<section class="card breedSection" id="breedInventory"><div class="breedSectionHeading"><h2>${txt('Breeder inventory','Inventario de criadores')}</h2><span>${b.selected.length} / ${limit} ${txt('included','incluidos')}</span></div>
   <p>${txt('Select breeders to include in the search. Each selected Pokémon can be used once. Add a value to account for a breeder you could sell.','Selecciona qué criadores se incluirán en la búsqueda. Cada Pokémon se puede usar una vez. Indica su valor si podrías venderlo.')}</p>
   ${rows.length?`<div class="breedInventory">${rows.map(row=>`<div><label class="breedCheck"><input type="checkbox" data-breed-breeder="${esc(row.id)}" ${b.selected.includes(row.id)?'checked':''} ${!eligible.has(row.id)&&!b.selected.includes(row.id)?'disabled':''}><b>${esc(name(row.p))}</b> <small>${sexText(row.gender)} · ${esc(natName(row.nature))||'—'} · ${row.ivs.map(v=>v??'?').join('/')} ${row.ha?' · '+txt('HA','HO'):''} · ${money(row.cost)}</small></label>
   ${row.origin==='box'?'<small>BoxLens</small>':action(txt('Remove','Quitar'),'remove','chip',`data-id="${esc(row.id)}"`)}</div>`).join('')}</div>`:`<p>${txt('No breeders saved. Add one below or make an entry available in BoxLens.','No hay criadores guardados. Añade uno aquí o marca un ejemplar como disponible en BoxLens.')}</p>`}
   <form id="breedImport" tabindex="-1" data-breed-form="import" class="breedSection">
    <label class="field">${b.draft?txt('Review capture before adding','Revisar la captura antes de añadir'):txt('Add breeders','Añadir criadores')}
     <textarea name="rows" rows="3" spellcheck="false" placeholder="Gible | F | Jolly | 31/31/20/14/31/31 | HA | Thrash | 12000">${esc(b.draft)}</textarea>
    </label>
    <small>${txt('One per line: species | M/F/X | nature or ? | HP/Atk/Def/SpA/SpD/Spe | HA | moves | value. The last three fields are optional. Never add valuable Pokémon you intend to keep.','Uno por línea: especie | M/F/X | naturaleza o ? | PS/Atq/Def/AtEsp/DefEsp/Vel | HO | movimientos | valor. Los tres últimos campos son opcionales. Excluye los Pokémon valiosos que quieras conservar.')}</small>
    <div class="wrap"><button type="submit" class="btn">${txt('Save breeders','Guardar criadores')}</button>${b.draft?action(txt('Discard draft','Descartar borrador'),'discard'):''}</div>
   </form>
  </section>`;
 }
 function help(){
  return `<details class="card breedSection" id="breedHelp"><summary>${txt('How the estimate works','Cómo se calcula el coste')}</summary>
   <ul>
    <li>${txt('Two parents are consumed per egg. A brace locks one IV; the Everstone locks nature. When both parents satisfy an IV target, that target needs no brace.','Cada huevo consume dos progenitores. Un objeto recio fija un IV y la Piedra Eterna fija la naturaleza. Si ambos cumplen un objetivo de IV, no hace falta un objeto recio para ese IV.')}</li>
    <li>${txt('Check traits, sex, egg-group compatibility and price in the in-game preview. Intermediates with a required gender include selection fees. Check current fees before spending.','Comprueba las características, el sexo, los grupos huevo y el precio en el juego. Los cruces intermedios con sexo obligatorio incluyen la tarifa de selección. Verifica las tarifas antes de pagar.')}</li>
    <li>${txt('The planner searches guaranteed routes where each bred intermediate advances the goal. It uses same-line market stock, compatible selected male Pokémon, and market or selected Ditto. Eligible stock is assumed available at your entered prices. It excludes shiny/Alpha goals, chance-based upgrades, move-teaching costs and egg species that depend on special rules.','Se buscan rutas garantizadas en las que cada cruce intermedio avanza hacia el objetivo. Se usan compras de la misma línea, machos compatibles del inventario y Ditto comprados o seleccionados. Se asume disponibilidad a tus precios. Se excluyen objetivos variocolor o alfa, mejoras aleatorias, costes de enseñanza y reglas especiales para la especie del huevo.')}</li>
    <li>${txt('A same-line parent with Hidden Ability potential can pass it to the egg. Alpha status is separate. If a desired egg move is already on a breeder, list it under moves and confirm its inheritance in the preview.','Un progenitor de la misma línea con la habilidad oculta desbloqueada puede transmitirla. La condición alfa es independiente. Si un criador ya conoce un movimiento huevo, anótalo y comprueba la herencia en la vista previa.')}</li>
   </ul><div class="wrap">${ext('https://forums.pokemmo.com/index.php?/topic/49811-changelog-13012015/',txt('Breeding mechanics','Mecánica de crianza'))}${ext('https://forums.pokemmo.com/index.php?/topic/49440-the-breeding-guide/',txt('Breeding costs guide','Guía de costes'))}${ext('https://forums.pokemmo.com/index.php?/topic/147619-%F0%9F%92%8E-hidden-ability-breeding-guide/',txt('Hidden Ability guide','Guía de habilidad oculta'))}${ext('https://forums.pokemmo.com/index.php?/topic/142087-my-breeding-guide-revised-nov-2022/',txt('Egg moves guide','Guía de movimientos huevo'))}</div>
  </details>`;
 }
 function view(){
  const b=stored(),q=settings();
  return `<div id="breedLens" class="breedLens">
   <div class="breedHero"><div><h1>BreedingLens</h1><p>${txt('Plan guaranteed IVs, pairings, and costs before trading your breeders.','Planifica IV garantizados, cruces y costes antes de entregar tus criadores.')}</p></div><div class="breedHeroIcon" aria-hidden="true">${ic('spark',30)}</div></div>
   <p id="breedNotice" class="breedNotice" role="status" aria-live="polite"></p>
   <div class="breedLayout">${goalForm(q)}${routeView(q,b,result(q,b))}</div>${inventoryView(q,b)}${help()}
  </div>`;
 }
 function refresh(focus,preserve=[]){
  const lens=document.getElementById('breedLens');
  if(!lens)return;
  const opened=[...lens.querySelectorAll('details[open][id]')].map(el=>el.id);
  const fields=preserve.flatMap(id=>[...document.getElementById(id).elements]
   .filter(el=>el.name).map(el=>[id,el.name,el.type==='checkbox'?el.checked:el.value]));
  lens.outerHTML=view();
  opened.forEach(id=>{const details=document.getElementById(id);if(details)details.open=true});
  for(const [id,name,value] of fields){
   const field=document.getElementById(id).elements.namedItem(name);
   if(field.type==='checkbox')field.checked=value;
   else field.value=value;
  }
  if(preserve.includes('breedGoal')){
   const p=speciesBy(document.getElementById('breedGoal').elements.namedItem('species').value);
   document.getElementById('breedEggMoves').innerHTML=eggMoveChoices(chooseLine(p)?.egg);
  }
  const target=document.getElementById(focus);
  target?.focus({preventScroll:true});
  if(focus==='breedImport')target?.scrollIntoView({block:'center'});
 }
 function notice(message){
  document.getElementById('breedNotice').textContent=message;
  if(typeof toast==='function')toast(message);
 }
 function applyGoal(form,b){
  const data=new FormData(form),p=speciesBy(data.get('species'));
  if(!p){
   notice(txt('Choose a species from the Pokédex.','Elige una especie de la Pokédex.'));
   return;
  }
  const rawMoves=splitMoves(data.get('moves'));
  if(rawMoves.length>4){
   notice(txt('Enter up to four egg moves.','Introduce hasta cuatro movimientos huevo.'));
   return;
  }
  const available=movesFor(chooseLine(p)?.egg);
  const moves=rawMoves.map(move=>available.find(candidate=>key(candidate)===key(move))||move);
  const q=settings();
  b.config={species:p.id,nature:String(data.get('nature')||''),gender:String(data.get('gender')||''),
   ivs:stats.map((_,i)=>String(data.get('iv'+i)||'')),ha:data.has('ha'),moves,
   prices:q.prices.map((_,i)=>price(data.get('price'+i))),brace:price(data.get('brace'))??defaults.brace,
   stone:price(data.get('stone'))??defaults.stone,
   ...Object.fromEntries(['ditto','natureFee','haFee','movesFee','buy'].map(k=>[k,price(data.get(k))]))};
  save();
  refresh('breedRoute',['breedImport']);
 }
 function addRows(form,b){
  const data=new FormData(form);
  const typed=String(data.get('rows')||'').trim();
  if(!typed)return;
  const lines=typed.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  const rows=lines.map(parseLine);
  const invalid=rows.findIndex(row=>!row);
  if(invalid>=0){
   notice(txt('Check the breeder fields and use up to four moves on line ','Revisa los datos del criador y usa hasta cuatro movimientos en la línea ')+(invalid+1)+'.');
   return;
  }
  if(rows.length+b.inventory.length>300){
   notice(txt('The BreedingLens inventory can hold 300 entries.','El inventario de BreedingLens admite 300 entradas.'));
   return;
  }
  rows.forEach((row,i)=>{
   const id='local:'+Date.now().toString(36)+':'+i+':'+Math.random().toString(36).slice(2,8);
   b.inventory.push({...row,id});
  });
  b.draft='';
  save();
  refresh(undefined,['breedGoal']);
  notice(txt('Breeders saved. Select the ones to consider in the route.','Criadores guardados. Selecciona los que quieras incluir en la ruta.'));
 }
 document.addEventListener('submit',event=>{
  const form=event.target.closest('[data-breed-form]');
  if(!form)return;
  event.preventDefault();
  const b=stored();
  if(form.dataset.breedForm==='goal')applyGoal(form,b);
  if(form.dataset.breedForm==='import')addRows(form,b);
 });
 document.addEventListener('click',event=>{
  const el=event.target.closest('[data-breed-action]');
  if(!el)return;
  const b=stored();
  if(el.dataset.breedAction==='move'){
   const field=document.querySelector('#breedGoal [name="moves"]');
   const moves=splitMoves(field.value);
   if(moves.includes(el.dataset.move))field.value=moves.filter(move=>move!==el.dataset.move).join(', ');
   else if(moves.length<4)field.value=[...moves,el.dataset.move].join(', ');
   else notice(txt('Select up to four egg moves.','Elige hasta cuatro movimientos huevo.'));
   return;
  }
  if(el.dataset.breedAction==='example')b.config={...settings(),species:445,gender:'',nature:'Jolly',ivs:[...defaults.ivs],ha:false,moves:[]};
  if(el.dataset.breedAction==='remove'){
   b.inventory=b.inventory.filter(row=>row.id!==el.dataset.id);
   b.selected=b.selected.filter(id=>id!==el.dataset.id);
  }
  if(el.dataset.breedAction==='discard')b.draft='';
  save();
  const edited=el.dataset.breedAction;
  const preserve=[...(edited==='example'?[]:['breedGoal']),...(edited==='discard'?[]:['breedImport'])];
  refresh(edited==='example'?'breedRoute':undefined,preserve);
 });
 document.addEventListener('change',event=>{
  const el=event.target;
  if(el.name==='species'&&el.form?.id==='breedGoal'){
   document.getElementById('breedEggMoves').innerHTML=eggMoveChoices(chooseLine(speciesBy(el.value))?.egg);
  }
  if(el.dataset?.breedStep){
   const b=stored(),step=el.dataset.breedStep;
   b.steps=b.steps.filter(k=>k!==step);
   if(el.checked)b.steps.push(step);
   b.steps=b.steps.slice(-180);
   const section=el.closest('.breedSubsection');
   section.querySelector('.breedSectionHeading span').textContent=section.querySelectorAll('input:checked').length+' / '+section.querySelectorAll('input').length;
   save();
  }
  if(el.dataset?.breedBreeder){
   const b=stored(),id=el.dataset.breedBreeder;
   const known=new Set(allRows(b).map(row=>row.id));
   const selected=b.selected.filter(chosen=>chosen!==id&&known.has(chosen));
   if(el.checked&&selected.length>=limit){
    el.checked=false;
    notice(txt('Up to six breeders can be included in one search.','Cada búsqueda puede incluir hasta seis criadores.'));
    return;
   }
   b.selected=el.checked?[...selected,id]:selected;
   save();
   refresh(undefined,['breedGoal','breedImport']);
  }
 });
 function summary(){
  const q=settings(),b=stored();
  return {species:name(D?.[q.species]),nature:q.nature,ivCount:q.ivs.filter(v=>v==='31').length,breeders:allRows(b).length};
 }
 let linkedPlan=null
 function sameGoal(q){
  return JSON.stringify([q.species,q.nature,q.ivs,q.moves,q.ha])
 }
 function canTransfer(q){
  return linkedPlan?.owner===state.v2&&linkedPlan?.goal===sameGoal(q)
 }
 function sendCost(){
  const q=settings()
  if(!canTransfer(q))return
  const cost=result(q,stored()).route?.cost
  if(cost!=null)BoxLens.applyBreedPrice(linkedPlan.id,linkedPlan.role,q.species,cost)
 }
 function fromPlan(id,set,iv,plan,role){
  const line=chooseLine(D[id])
  if(!line)return toast(ppLabel('Unavailable'))
  if(!confirm(ppLabel('replaceGoal')))return
  const store=stored(),prior=store.config,egg=movesFor(line.egg)
  store.config={...settings(),species:id,gender:'',nature:set[1],ha:!!set[2]&&distinctHidden(D[id])===set[2],
   moves:set[5].map(n=>V[n]?.n).filter(n=>egg.includes(n)),ivs:iv.map(n=>n===null?'':String(n))}
  if(!save()){store.config=prior;return}
  linkedPlan={owner:state.v2,id:plan,role,goal:sameGoal(settings())}
  go('BreedingLens')
 }
 return {view,ingest,summary,fromPlan,sendCost};
})();
