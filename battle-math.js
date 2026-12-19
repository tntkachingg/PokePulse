// Standalone, singles battle estimates from the embedded PokeMMO data. No battle state is mutated.
const BMath=(()=>{
 const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
 const integer=(value,fallback,min,max)=>value==null||value===''||!Number.isFinite(+value)?fallback:clamp(Math.trunc(value),min,max);
 const level=mon=>integer(mon.level,50,1,100);
 const evAt=(mon,index)=>integer(mon.ev?.[index],0,0,252);
 const ivAt=(mon,index)=>integer(mon.iv?.[index],mon.side===1?0:31,0,31);
 const stageAt=(mon,index)=>integer(mon.boosts?.[index],0,-6,6);
 const stageStat=(value,stage)=>Math.floor(value*(2+Math.max(0,stage))/(2+Math.max(0,-stage)));
 const halfDown=value=>Math.ceil(value-.5);
 const sideOf=(mon,field)=>field?.sides?.[mon.side]||{};
 const goneItem=item=>!item||['none','noitem','nohelditem','unknown'].includes(item);
 const natureStats=[1,2,5,3,4];
 const natureIndices=new Map(natureNames.map((name,index)=>[key(name),index]));
 const natureIndexOf=nature=>natureIndices.get(key(nature))??-1;
 const fixedHP=(mon,dex,index)=>index===0&&(dex.base===292||+mon.id===292);
 const statuses={brn:'burn',burned:'burn',burnt:'burn',par:'paralysis',paralyzed:'paralysis',psn:'poison',poisoned:'poison',tox:'toxic',badlypoisoned:'toxic',slp:'sleep',asleep:'sleep',frz:'freeze',frozen:'freeze'};
 const majorStatus=mon=>statuses[key(mon.status)]||key(mon.status);
 const afflicted=status=>['burn','paralysis','poison','toxic','sleep','freeze'].includes(status);
 const poisoned=status=>status==='poison'||status==='toxic';
 const typeOf=value=>types.find(type=>key(type)===key(value));
 const moveOf=id=>V[id]||byMove[key(id)];
 const activeItem=(mon,field)=>field?.magicRoom||key(mon.ability)==='klutz'?'':key(mon.item);
 const weatherOf=(field,...mons)=>mons.some(mon=>['airlock','cloudnine'].includes(key(mon.ability)))?'':key(field?.weather);
 function currentHP(mon,maxHP=stats(mon)?.[0]){
  if(maxHP==null)return null;
  if(mon.hpValue!=null)return integer(mon.hpValue,maxHP,0,maxHP);
  if(mon.hp===0)return 0;
  const percent=clamp(Number.isFinite(+mon.hp)&&mon.hp!=null?+mon.hp:100,0,100);
  const limit=percent<100?maxHP-1:maxHP;
  return clamp(Math.round(maxHP*percent/100),1,limit);
 }

 function statValue(base,lv,index,natureIndex,combined){
  const stat=Math.floor((2*base+combined)*lv/100);
  if(!index)return stat+lv+10;
  if(natureIndex===-1)return stat+5;
  const boosted=natureStats[Math.floor(natureIndex/5)]===index;
  const lowered=natureStats[natureIndex%5]===index;
  return Math.floor((stat+5)*(10+Number(boosted)-Number(lowered))/10);
 }
 function rawStat(mon,index){
  const dex=D[mon?.id], base=dex?.s?.[index];
  if(!Number.isInteger(index)||!Number.isFinite(base))return null;
  if(fixedHP(mon,dex,index))return 1;
  const learned=mon.prediction?.values?.[index];
  if(mon.side===1&&mon.assumed!==false&&mon.statLocks?.[index]!==true&&Number.isInteger(learned)&&learned>0)return learned;
  return statValue(base,level(mon),index,index?natureIndexOf(mon.nature):-1,ivAt(mon,index)+Math.floor(evAt(mon,index)/4));
 }
 // Minimum EVs for each raw value and nature, before a shared EV budget is applied.
 function statDomain(mon,index){
  const dex=D[mon?.id], base=dex?.s?.[index];
  if(!Number.isInteger(index)||!Number.isFinite(base))return [];
  const lv=level(mon), configuredNature=natureIndexOf(mon.nature), locked=mon.statLocks?.[index]===true;
  const constant=fixedHP(mon,dex,index), ev=evAt(mon,index), combined=ivAt(mon,index)+Math.floor(ev/4);
  const valueFor=(nature,points)=>constant?1:statValue(base,lv,index,nature,points);
  const configuredValue=locked?valueFor(configuredNature,combined):null;
  const min=locked?combined:0, max=locked?combined:constant?0:94;
  const rows=new Map();
  for(let nature=0;nature<natureNames.length;nature++){
   if(mon.natureLocked===true&&nature!==configuredNature)continue;
   for(let points=min;points<=max;points++){
    const value=valueFor(nature,points);
    if(locked&&value!==configuredValue)continue;
    if(!rows.has(value))rows.set(value,{value,costs:Array(natureNames.length).fill(null)});
    // Spend up to 31 of the combined points on IVs and the remainder in EV increments of four.
    rows.get(value).costs[nature]??=locked?ev:Math.max(0,points-31)*4;
   }
  }
  return [...rows.values()].sort((a,b)=>a.value-b.value);
 }
 // HP, Attack, Defense, Special Attack, Special Defense, Speed. Speed's field effects use speed().
 function stats(mon){
  if(!D[mon?.id]?.s)return null;
  return D[mon.id].s.map((_,index)=>stageStat(rawStat(mon,index),index?stageAt(mon,index):0));
 }
 function speed(mon,field){
  if(!D[mon?.id]?.s)return null;
  const ability=key(mon.ability), item=activeItem(mon,field), status=majorStatus(mon);
  const weather=weatherOf(field,mon);
  let value=stageStat(rawStat(mon,5),stageAt(mon,5));
  if(item==='choicescarf')value=halfDown(value*1.5);
  if(['ironball','machobrace','poweranklet','powerband','powerbelt','powerbracer','powerlens','powerweight'].includes(item))value=Math.floor(value/2);
  if(ability==='quickfeet'&&afflicted(status))value=halfDown(value*1.5);
  else if(status==='paralysis')value=Math.floor(value/2);
  if((weather==='rain'&&ability==='swiftswim')||(weather==='sun'&&ability==='chlorophyll')||
     (weather==='sand'&&ability==='sandrush')||(['hail','snow'].includes(weather)&&['slushrush','snowplow'].includes(ability)))value*=2;
  if(ability==='unburden'&&mon.unburden)value*=2;
  if(ability==='slowstart'&&mon.slowStart)value=Math.floor(value/2);
  if(sideOf(mon,field).tailwind)value*=2;
  return Math.max(1,value);
 }
 const healingMoves=new Set([105,135,141,156,202,208,234,235,236,256,273,303,355,361,409,456,461,505,532]);
 function priority(mon,moveId,field){
  const move=moveOf(moveId);
  if(!move)return 0;
  const ability=key(mon.ability);
  if(ability==='prankster'&&move.c==='Status')return move.r+1;
  if(ability==='galewings'&&move.t==='Flying'&&currentHP(mon)===stats(mon)?.[0])return move.r+1;
  const id=move.id??+moveId;
  return move.r+(ability==='triage'&&healingMoves.has(id)?3:0);
 }
 function grounded(mon,field,ignoreAbility=false){
  if(field?.gravity||mon.grounded||activeItem(mon,field)==='ironball')return true;
  const ability=ignoreAbility?'':key(mon.ability);
  return !D[mon.id].t.includes('Flying')&&ability!=='levitate'&&activeItem(mon,field)!=='airballoon'&&!mon.magnetRise;
 }
 // Entry hazards are separate from damage(). status is the newly applied condition, if any.
 function entry(mon,field){
  if(!D[mon?.id]?.s)return {damage:0,status:'',grounded:false,absorbToxicSpikes:false,notes:['Unknown species.']};
  const side=sideOf(mon,field), dex=D[mon.id], ability=key(mon.ability), item=activeItem(mon,field);
  const onGround=grounded(mon,field), maxHP=rawStat(mon,0), notes=[];
  const spikes=integer(side.spikes,0,0,3), toxic=integer(side.toxicSpikes,0,0,2);
  const absorbToxicSpikes=Boolean(onGround&&toxic&&dex.t.includes('Poison'));
  let damage=0,status='';
  if(item!=='heavydutyboots'){
   if(ability!=='magicguard'){
    const rockEffect=side.rocks?eff('Rock',dex.t):0;
    if(rockEffect>0)damage+=Math.max(1,Math.floor(maxHP*rockEffect/8));
    if(onGround&&spikes)damage+=Math.max(1,Math.floor(maxHP/[0,8,6,4][spikes]));
   }
   if(onGround&&toxic&&!absorbToxicSpikes&&!dex.t.includes('Steel')&&!afflicted(majorStatus(mon))&&ability!=='immunity'&&ability!=='pastelveil')status=toxic===2?'toxic':'poison';
  }else if(side.rocks||spikes||toxic)notes.push('Heavy-Duty Boots prevents entry damage and status.');
  if(absorbToxicSpikes)notes.push('A grounded Poison type removes Toxic Spikes from its side.');
  const web=Boolean(onGround&&side.stickyWeb&&item!=='heavydutyboots'&&
   !['clearbody','whitesmoke','fullmetalbody','mirrorarmor'].includes(ability));
  return {damage,status,grounded:onGround,absorbToxicSpikes,speedStage:web?(ability==='contrary'?1:-1):0,notes};
 }

 const pairs=ids=>new Set(ids);
 const variableHits=pairs([3,4,31,42,131,140,154,198,292,331,333,350,541]);
 const twice=pairs([24,41,155,458,530,544]);
 const alwaysCritical=pairs([480,524]);
 const useDefense=pairs([473,540,548]);
 function damageStat(move,id,offense){
  const physical=move.c==='Physical';
  if(offense)return physical?1:3;
  return physical||useDefense.has(id)?2:4;
 }
 const stagePositive=mon=>(mon.boosts||[]).slice(1).reduce((sum,value)=>sum+Math.max(0,integer(value,0,-6,6)),0);
 const conditionalPower={
  76:'Solar Beam uses its ready-to-hit power.',
  130:'Skull Bash uses its ready-to-hit power.',
  205:'Rollout assumes its first hit and no Defense Curl.',
  210:'Fury Cutter assumes its first hit.',
  222:'Magnitude needs a known base power.',
  228:'Pursuit assumes a target staying in battle.',
  251:'Beat Up needs the full party and its status.',
  255:'Spit Up needs the Stockpile count.',
  279:'Revenge assumes the user has not been hit this turn.',
  301:'Ice Ball assumes its first hit and no Defense Curl.',
  362:'Brine doubles below or at half target HP.',
  371:'Payback assumes the user moves first.',
  372:'Assurance assumes the target has taken no earlier damage this turn.',
  374:'Fling needs the held item’s fling data.',
  419:'Avalanche assumes the user has not been hit this turn.',
  514:'Retaliate assumes no ally fainted last turn.',
  518:'This Pledge uses its uncombined power.',
  519:'This Pledge uses its uncombined power.',
  520:'This Pledge uses its uncombined power.'
 };
 const blockedConditional=pairs([119,222,251,255,363,374,449,485,507,546]);
 function movePower(id,move,atk,def,field,weather,item){
  let type=move.t, power=move.p, note=conditionalPower[id];
  const maxA=rawStat(atk,0),maxD=rawStat(def,0),hpA=currentHP(atk,maxA),hpD=currentHP(def,maxD);
  switch(id){
  case 67:case 447:case 484:case 535:
   return {note:'This move needs weight data for its base power.'};
  case 175:case 179:{
   const ratio=Math.floor(48*hpA/maxA);
   power=ratio<=1?200:ratio<=4?150:ratio<=9?100:ratio<=16?80:ratio<=32?40:20;
   break;
  }
  case 216:case 218:{
   const friendship=integer(atk.friendship,null,0,255);
   if(friendship==null)return {note:'This move needs the user’s exact friendship.'};
   power=Math.max(1,Math.floor((id===216?friendship:255-friendship)*2/5));
   break;
  }
  case 237:
   type=typeOf(atk.hiddenPowerType);
   if(!type||type==='Normal')return {note:'Hidden Power needs its selected type.'};
   break;
  case 263: if(['burn','paralysis','poison','toxic'].includes(majorStatus(atk)))power*=2; break;
  case 265: if(majorStatus(def)==='paralysis')power*=2; break;
  case 284:case 323: power=Math.max(1,Math.floor(move.p*hpA/maxA)); break;
  case 311:{
   const weatherType={rain:'Water',sun:'Fire',sand:'Rock',hail:'Ice',snow:'Ice'}[weather];
   if(weatherType){type=weatherType;power*=2;}
   break;
  }
  case 358: if(majorStatus(def)==='sleep')power*=2; break;
  case 360: power=Math.min(150,Math.floor(25*speed(def,field)/speed(atk,field))+1); break;
  case 362: if(hpD*2<=maxD)power*=2; break;
  case 376:{
   const pp=(atk.transformedMoves??atk.moves)?.find(m=>+m.id===id)?.pp;
   if(!Number.isInteger(pp)||pp<1)return {note:'Trump Card needs the user’s remaining PP before use.'};
   power=[200,80,60,50,40][Math.min(pp-1,4)];
   break;
  }
  case 378:case 462: power=Math.max(1,Math.floor(120*hpD/maxD)); break;
  case 386: power=Math.min(200,60+20*stagePositive(def)); break;
  case 474: if(poisoned(majorStatus(def)))power*=2; break;
  case 486:{
   const ratio=speed(atk,field)/speed(def,field);
   power=ratio>=4?150:ratio>=3?120:ratio>=2?80:ratio>=1?60:40;
   break;
  }
  case 500: power+=20*stagePositive(atk); break;
  case 506: if(afflicted(majorStatus(def)))power*=2; break;
  case 512: if(goneItem(key(atk.item))||item==='flyinggem')power*=2; break;
  default:
   if(blockedConditional.has(id)||power<=1)return {note:note||'This move needs battle information that is not available.'};
  }
  return {type,power,note};
 }

 const punching=pairs([4,5,7,8,9,146,183,223,264,309,325,327,359,409,418,612]);
 const jaw=pairs([44,158,242,305,422,423,424]);
 const pulse=pairs([352,396,399,406]);
 const slicing=pairs([15,75,163,210,314,332,348,400,403,404,427,533,534,548]);
 const sound=pairs([45,46,47,48,103,173,195,215,253,304,319,320,405,448,496,497,547,555]);
 const bullet=pairs([121,140,188,192,247,296,301,311,331,350,396,411,412,426,439,443,486,491,545]);
 const secondary=pairs([7,8,9,23,29,34,40,44,51,52,53,58,59,60,61,62,93,94,122,123,124,125,126,127,145,146,157,158,161,172,181,188,189,196,209,221,223,225,231,232,239,242,246,249,252,257,258,290,295,296,299,305,306,309,310,314,324,326,330,340,341,342,344,352,394,396,398,399,403,406,407,408,411,412,414,421,422,423,424,426,427,428,430,435,436,439,440,441,442,443,444,451,465,466,482,488,490,491,503,522,523,527,529,539,542,545,549,551,554,559]);
 const typeItems={
  charcoal:'Fire', flameplate:'Fire', mysticwater:'Water', splashplate:'Water', magnet:'Electric', zapplate:'Electric',
  miracleseed:'Grass', meadowplate:'Grass', nevermeltice:'Ice', icicleplate:'Ice', blackbelt:'Fighting', fistplate:'Fighting',
  poisonbarb:'Poison', toxicplate:'Poison', softsand:'Ground', earthplate:'Ground', sharpbeak:'Flying', skyplate:'Flying',
  twistedspoon:'Psychic', mindplate:'Psychic', silverpowder:'Bug', insectplate:'Bug', hardstone:'Rock', stoneplate:'Rock',
  spelltag:'Ghost', spookyplate:'Ghost', dragonfang:'Dragon', dracoplate:'Dragon', blackglasses:'Dark', dreadplate:'Dark',
  metalcoat:'Steel', ironplate:'Steel', silkscarf:'Normal', pinkbow:'Normal', polkadotbow:'Normal', seaincense:'Water',
  waveincense:'Water', oddincense:'Psychic', roseincense:'Grass', rockincense:'Rock'
 };
 const resistBerry={
  chilanberry:'Normal',occaberry:'Fire',passhoberry:'Water',wacanberry:'Electric',rindoberry:'Grass',yacheberry:'Ice',
  chopleberry:'Fighting',kebiaberry:'Poison',shucaberry:'Ground',cobaberry:'Flying',payapaberry:'Psychic',tangaberry:'Bug',
  chartiberry:'Rock',kasibberry:'Ghost',habanberry:'Dragon',colburberry:'Dark',babiriberry:'Steel'
 };
 const immunities={
  flashfire:'Fire',wellbakedbody:'Fire',waterabsorb:'Water',stormdrain:'Water',dryskin:'Water',
  voltabsorb:'Electric',lightningrod:'Electric',motordrive:'Electric',sapsipper:'Grass',eartheater:'Ground'
 };
 const fixedMoves=pairs([49,69,82,101,149,162,206,283,515]);
 const manuallyConditional={12:'One-hit knockout moves use a separate accuracy and level check.',32:'One-hit knockout moves use a separate accuracy and level check.',90:'One-hit knockout moves use a separate accuracy and level check.',329:'One-hit knockout moves use a separate accuracy and level check.'};
 const skipLearning=pairs([
  16,138,165,167,175,179,216,217,218,237,239,248,263,265,282,284,311,323,353,358,360,376,378,386,
  462,474,484,486,492,496,497,500,506,512,535,558,559
 ]);
 function learnStat(moveId,offense){
  const move=moveOf(moveId), id=move?.id??+moveId;
  if(!move||!['Physical','Special'].includes(move.c)||!Number.isFinite(move.p)||move.p<=1||
   fixedMoves.has(id)||variableHits.has(id)||twice.has(id)||blockedConditional.has(id)||
   manuallyConditional[id]||conditionalPower[id]||skipLearning.has(id))return null;
  return damageStat(move,id,offense);
 }
 const defaultNote='Singles estimate on a landed move. PokeMMO rounding and unmodeled effects can change the result.';
 const unavailable=(notes,type=null,effectiveness=null)=>({min:null,max:null,rolls:[],weights:[],ko:null,notes,type,effectiveness});
 function distResult(distribution,hp,notes,type,effectiveness){
  const rolls=[...distribution.keys()].sort((a,b)=>a-b), weights=rolls.map(roll=>distribution.get(roll));
  const ko=hp>0?clamp(rolls.reduce((sum,roll,index)=>sum+(roll>=hp?weights[index]:0),0),0,1):null;
  return {min:rolls[0],max:rolls.at(-1),rolls,weights,ko:ko!=null&&Math.abs(ko-1)<1e-12?1:ko,notes,type,effectiveness};
 }
 // sorted damage totals and matching probabilities conditional on a landed move.
 // options.hits restricts the distribution to an observed hit count.
 function damage(atk,def,moveId,field,crit=false,options={}){
  if(!D[atk?.id]?.s||!D[def?.id]?.s)return unavailable(['Select an attacker and a defender.']);
  const move=moveOf(moveId);
  if(!move)return unavailable(['Select a known move.']);
  const id=move.id??+moveId;
  if(move.c==='Status')return unavailable(['Status moves do not deal direct damage.'],move.t);
  if(manuallyConditional[id])return unavailable([manuallyConditional[id]],move.t);
  const attacker=D[atk.id], defender=D[def.id], notes=[defaultNote];
  const aAbility=key(atk.ability), aItem=activeItem(atk,field), dItem=activeItem(def,field);
  const breaksAbility=['moldbreaker','teravolt','turboblaze'].includes(aAbility);
  const dAbility=breaksAbility?'':key(def.ability), weather=weatherOf(field,atk,def);
  const hp=currentHP(def,rawStat(def,0)), fullHP=hp===rawStat(def,0);
  const aStatus=majorStatus(atk), dStatus=majorStatus(def), physical=move.c==='Physical';
  const model=fixedMoves.has(id)?{type:move.t,power:move.p}:movePower(id,move,atk,def,field,weather,aItem);
  if(!model.type)return unavailable([model.note],move.t);
  let {type,power}=model;
  if(model.note)notes.push(model.note);
  if(id===165)type='Typeless';
  if(aAbility==='normalize'&&id!==237&&id!==165){type='Normal';power*=1.2;}
  const skin={aerilate:'Flying',pixilate:'Fairy',refrigerate:'Ice',galvanize:'Electric'}[aAbility];
  if(type==='Normal'&&types.includes(skin)&&id!==237){type=skin;power*=1.2;}
  let dTypes=defender.t;
  if((aAbility==='scrappy'&&['Normal','Fighting'].includes(type)))dTypes=dTypes.filter(t=>t!=='Ghost');
  if(type==='Ground'&&grounded(def,field,breaksAbility))dTypes=dTypes.filter(t=>t!=='Flying');
  let effectiveness=type==='Typeless'?1:eff(type,dTypes);
  if(key(move.n)==='freezedry'&&dTypes.includes('Water'))effectiveness*=4;
  if(immunities[dAbility]===type||type==='Ground'&&!grounded(def,field,breaksAbility)||
     dAbility==='wonderguard'&&effectiveness<=1||dAbility==='soundproof'&&sound.has(id)||dAbility==='bulletproof'&&bullet.has(id)){
   effectiveness=0;
   notes.push('Target is immune through its current ability, item or field state.');
  }else if(!effectiveness)notes.push('Target type is immune.');
  const noDamage=()=>distResult(new Map([[0,1]]),hp,notes,type,effectiveness);
  if(!effectiveness)return noDamage();
  if(id===138&&dStatus!=='sleep'){
   notes.push('Dream Eater needs a sleeping target.');
   return noDamage();
  }
  const survival=!options.ignoreSurvival&&fullHP?(dItem==='focussash'?'Focus Sash':dAbility==='sturdy'?'Sturdy':''):'';
  if(survival)notes.push(`${survival} can leave a full-HP target at 1 HP on the first hit.`);
  if(fixedMoves.has(id)&&id!==206){
   const fixed={49:20,69:level(atk),82:40,101:level(atk),162:Math.max(1,Math.floor(hp/2)),283:Math.max(0,hp-currentHP(atk)),515:currentHP(atk)}[id];
   const rolls=id===149?Array.from({length:101},(_,i)=>Math.max(1,Math.floor(level(atk)*(i+50)/100))):[fixed];
   notes.push('This move’s HP loss does not use the offensive and defensive stats.');
   const distribution=new Map();
   for(const roll of rolls){
    const total=survival&&roll>=hp?hp-1:roll;
    distribution.set(total,(distribution.get(total)||0)+1/rolls.length);
   }
   return distResult(distribution,hp,notes,type,effectiveness);
  }
  if(field?.wonderRoom)return unavailable(['Wonder Room changes which defensive stats apply.'],type,effectiveness);
  if([aAbility,dAbility].some(ability=>['neutralizinggas','reactivegas'].includes(ability)))return unavailable(['The field ability suppresses other abilities.'],type,effectiveness);
  crit=Boolean(crit||alwaysCritical.has(id));
  if(crit&&(['battlearmor','shellarmor'].includes(dAbility)||sideOf(def,field).luckyChant)){
   crit=false;
   notes.push(sideOf(def,field).luckyChant?'Lucky Chant blocks critical hits.':'The target’s ability blocks critical hits.');
  }
  const aIndex=damageStat(move,id,true), dIndex=damageStat(move,id,false), aSource=id===492?def:atk;
  const aStage=dAbility==='unaware'?0:crit?Math.max(0,stageAt(aSource,aIndex)):stageAt(aSource,aIndex);
  const ignoreDefense=aAbility==='unaware'||id===498||key(move.n)==='sacredsword';
  const dStage=ignoreDefense?0:crit?Math.min(0,stageAt(def,dIndex)):stageAt(def,dIndex);
  let attack=stageStat(rawStat(aSource,aIndex),aStage), defense=stageStat(rawStat(def,dIndex),dStage);
  let aFactor=1, dFactor=1;
  if(physical&&(['hugepower','purepower'].includes(aAbility)))aFactor*=2;
  if(physical&&aAbility==='hustle')aFactor*=1.5;
  if(physical&&aAbility==='guts'&&afflicted(aStatus))aFactor*=1.5;
  if(physical&&aAbility==='slowstart'&&atk.slowStart)aFactor*=.5;
  if(!physical&&aAbility==='solarpower'&&weather==='sun')aFactor*=1.5;
  if(aAbility==='defeatist'&&currentHP(atk)*2<=rawStat(atk,0))aFactor*=.5;
  if((physical&&aItem==='choiceband')||(!physical&&aItem==='choicespecs'))aFactor*=1.5;
  if(aItem==='lightball'&&attacker.base===25)aFactor*=2;
  if(physical&&aItem==='thickclub'&&[104,105].includes(attacker.base))aFactor*=2;
  if(!physical&&aItem==='deepseatooth'&&attacker.base===366)aFactor*=2;
  if(physical&&aAbility==='flowergift'&&weather==='sun')aFactor*=1.5;
  if(dIndex===4&&weather==='sand'&&defender.t.includes('Rock'))dFactor*=1.5;
  if(dIndex===2&&weather==='snow'&&defender.t.includes('Ice'))dFactor*=1.5;
  if(dIndex===2&&dAbility==='marvelscale'&&afflicted(dStatus))dFactor*=1.5;
  if(dIndex===2&&dAbility==='furcoat')dFactor*=2;
  if(dIndex===4&&dAbility==='flowergift'&&weather==='sun')dFactor*=1.5;
  if(dIndex===4&&['assaultvest','assaultgear'].includes(dItem))dFactor*=1.5;
  if(dIndex===4&&dItem==='deepseascale'&&defender.base===366)dFactor*=2;
  if(dIndex===2&&dItem==='metalpowder'&&defender.base===132)dFactor*=2;
  if(dItem==='eviolite'&&defender.evo?.length)dFactor*=1.5;
  attack=Math.max(1,halfDown(attack*aFactor));
  defense=Math.max(1,halfDown(defense*dFactor));

  let powerFactor=1, weatherFactor=1, lastFactor=1;
  if(typeItems[aItem]===type)powerFactor*=1.2;
  if(aItem===key(type)+'gem')powerFactor*=1.5;
  if(physical&&aItem==='muscleband'||!physical&&aItem==='wiseglasses')powerFactor*=1.1;
  if(aItem==='souldew'&&[380,381].includes(attacker.base)&&['Dragon','Psychic'].includes(type))powerFactor*=1.2;
  if(aAbility==='technician'&&power<=60)powerFactor*=1.5;
  if(aAbility==='ironfist'&&punching.has(id))powerFactor*=1.2;
  if(aItem==='punchingglove'&&punching.has(id))powerFactor*=1.1;
  if(aAbility==='strongjaw'&&jaw.has(id))powerFactor*=1.5;
  if(aAbility==='megalauncher'&&pulse.has(id))powerFactor*=1.5;
  if(aAbility==='sharpness'&&slicing.has(id))powerFactor*=1.5;
  if(aAbility==='reckless'&&[26,36,38,66,136,413,452,457,528].includes(id))powerFactor*=1.2;
  if(aAbility==='sheerforce'&&secondary.has(id)){
   powerFactor*=1.3;
   notes.push('Sheer Force is applied from a maintained list of eligible moves.');
  }
  if(aAbility==='sandforce'&&weather==='sand'&&['Rock','Ground','Steel'].includes(type))powerFactor*=1.3;
  if({blaze:'Fire',torrent:'Water',overgrow:'Grass',swarm:'Bug'}[aAbility]===type&&currentHP(atk)*3<=rawStat(atk,0))powerFactor*=1.5;
  if(aAbility==='flashfire'&&atk.flashFire&&type==='Fire')powerFactor*=1.5;
  if(weather==='sun')weatherFactor=type==='Fire'?1.5:type==='Water'?.5:1;
  if(weather==='rain')weatherFactor=type==='Water'?1.5:type==='Fire'?.5:1;
  if(id===76&&['rain','sand','hail','snow'].includes(weather))powerFactor*=.5;
  const screens=sideOf(def,field);
  if(!crit&&aAbility!=='infiltrator'&&id!==280&&(screens.auroraVeil||(physical?screens.reflect:screens.lightScreen)))lastFactor*=.5;
  if(aItem==='lifeorb')lastFactor*=1.3;
  if(aItem==='expertbelt'&&effectiveness>1)lastFactor*=1.2;
  if(aAbility==='tintedlens'&&effectiveness<1)lastFactor*=2;
  if(['filter','solidrock','prismarmor'].includes(dAbility)&&effectiveness>1)lastFactor*=.75;
  if(dAbility==='thickfat'&&['Fire','Ice'].includes(type)||dAbility==='heatproof'&&type==='Fire')lastFactor*=.5;
  if(dAbility==='dryskin'&&type==='Fire')lastFactor*=1.25;
  if(dAbility==='fluffy'&&type==='Fire')lastFactor*=2;
  const burn=physical&&aStatus==='burn'&&aAbility!=='guts'&&id!==263;
  const stab=attacker.t.includes(type)?aAbility==='adaptability'?2:1.5:1;
  const critFactor=crit?aAbility==='sniper'?2.25:1.5:1;
  const berry=(resistBerry[dItem]===type&&(type==='Normal'||effectiveness>1)&&aAbility!=='unnerve')?.5:1;
  let hits=[[1,1]];
  if(twice.has(id))hits=[[2,1]];
  if(id===167)hits=[[3,1]];
  if(variableHits.has(id)){
   hits=aAbility==='skilllink'?[[5,1]]:aItem==='loadeddice'?[[4,.5],[5,.5]]:[[2,.35],[3,.35],[4,.15],[5,.15]];
   if(aItem==='loadeddice'&&aAbility!=='skilllink')notes.push('Loaded Dice estimates four and five hits with equal likelihood.');
  }
  if(options.hits!=null){
   if(id===167&&[1,2,3].includes(options.hits))hits=[[options.hits,1]];
   else if(!hits.some(([count])=>count===options.hits))return unavailable(['That hit count does not match this move and held item or ability.'],type,effectiveness);
   else hits=[[options.hits,1]];
  }
  if(hits[0][0]>1||hits.length>1)notes.push('Multi-hit estimates use independent damage rolls and the same critical setting for each hit.');
  if(id===167)notes.push('Triple Kick assumes all three kicks land unless a hit count is supplied.');
  if(id===206)notes.push('False Swipe leaves the target at 1 HP.');
  const distribution=new Map();
  let prior=new Map([[0,1]]);
  const hitWeights=new Map(hits);
  for(let hit=1;hit<=hits.at(-1)[0];hit++){
   const perHitPower=Math.max(1,halfDown(power*powerFactor*(id===167?hit:1)));
   const baseDamage=Math.floor(Math.floor((Math.floor(2*level(atk)/5)+2)*perHitPower*attack/defense)/50)+2;
   const base=halfDown(halfDown(baseDamage*weatherFactor)*critFactor);
   const next=new Map();
   for(const [previous,weight] of prior){
    for(let random=85;random<=100;random++){
     let roll=Math.floor(base*random/100);
     roll=Math.floor(halfDown(roll*stab)*effectiveness);
     if(burn)roll=Math.floor(roll/2);
     const multiscale=fullHP&&previous===0&&['multiscale','shadowshield'].includes(dAbility)?.5:1;
     roll=Math.max(1,halfDown(roll*lastFactor*multiscale*(hit===1?berry:1)));
     if((hit===1&&survival)||id===206)roll=Math.min(roll,Math.max(0,hp-1));
     const total=previous+roll;
     next.set(total,(next.get(total)||0)+weight/16);
    }
   }
   const hitWeight=hitWeights.get(hit);
   if(hitWeight)for(const [total,weight] of next)distribution.set(total,(distribution.get(total)||0)+weight*hitWeight);
   prior=next;
  }
  return distResult(distribution,hp,notes,type,effectiveness);
 }

 // Accepts exact HP damage after a landed move. A numeric observation is an ordinary hit.
 // An object may supply crit (boolean) and hits (known count). For a fainted target, supply
 // {damage: HP before hit, fainted: true} so overkill rolls can still match the observation.
 // Side is 'attack' or 'defense' (0/1 accepted for the same roles). It can also be
 // {side, natures, evMin, evMax, ivMin, ivMax} when the caller has more information.
 function infer(atk,def,moveId,field,observations,side='defense'){
  const result={stat:null,candidates:[],notes:[]};
  const fail=note=>({...result,notes:[note]});
  const config=side&&typeof side==='object'?side:{side};
  const offense=[0,'0','attack','offense','attacker'].includes(config.side);
  if(!offense&&![1,'1','defense','defence','defender'].includes(config.side))return fail('Choose the attacker or defender to infer.');
  const mon=offense?atk:def, move=moveOf(moveId);
  if(!move||!D[atk?.id]?.s||!D[def?.id]?.s)return fail('Select both combatants and a known move.');
  const id=move.id??+moveId;
  if(fixedMoves.has(id)&&id!==206)return fail('This move does not depend on the requested stat.');
  if(id===492)return fail('Foul Play uses the defender’s Attack and Defense together.');
  if(id===206)return fail('False Swipe caps damage at 1 remaining HP.');
  const samples=Array.isArray(observations)?observations.map(value=>typeof value==='number'?{damage:value}:value):[];
  if(samples.length>40)return fail('Enter up to 40 observations at once.');
  if(!samples.length||samples.some(sample=>!Number.isInteger(sample?.damage)||sample.damage<=0||
    (sample.hits!=null&&(!Number.isInteger(sample.hits)||sample.hits<1||sample.hits>5))||
    (sample.crit!=null&&typeof sample.crit!=='boolean')))return fail('Enter positive whole-number HP damage and a valid hit count for each observation.');
  const stat=damageStat(move,id,offense);
  result.stat=stat;
  const tested=mon.prediction?{...mon,prediction:{...mon.prediction,values:{...mon.prediction.values,[stat]:undefined}}}:mon;
  const initial=damage(offense?tested:atk,offense?def:tested,moveId,field,Boolean(samples[0].crit),{hits:samples[0].hits});
  if(initial.min==null||initial.effectiveness===0)return fail(initial.notes.at(-1));
  const knownNature=natureNames.find(name=>key(name)===key(mon.nature));
  const natures=Array.isArray(config.natures)?natureNames.filter(name=>config.natures.some(n=>key(n)===key(name))):knownNature?[knownNature]:natureNames;
  if(!natures.length)return fail('Enter valid nature assumptions.');
  const otherEVs=ST.reduce((sum,_,index)=>sum+(index===stat?0:evAt(mon,index)),0);
  const evMin=integer(config.evMin,0,0,252), evMax=Math.min(integer(config.evMax,252,0,252),510-otherEVs);
  const ivMin=integer(config.ivMin,0,0,31), ivMax=integer(config.ivMax,31,0,31);
  if(evMin>evMax||ivMin>ivMax)return fail('The requested intervals exceed the remaining EV budget or IV bounds.');
  const trials=new Map();
  for(const nature of natures){
   const candidate={...tested,nature,ev:ST.map((_,index)=>evAt(mon,index)),iv:ST.map((_,index)=>ivAt(mon,index))};
   for(let ev=evMin;ev<=evMax;ev++){
    candidate.ev[stat]=ev;
    for(let iv=ivMin;iv<=ivMax;iv++){
     candidate.iv[stat]=iv;
     const value=rawStat(candidate,stat), speedKey=[360,486].includes(id)?speed(candidate,field):0;
     const groupKey=value+':'+speedKey;
     if(!trials.has(groupKey))trials.set(groupKey,{value,candidate:{...candidate,ev:candidate.ev.slice(),iv:candidate.iv.slice()},combinations:[]});
     trials.get(groupKey).combinations.push({ev,iv,nature});
    }
   }
  }
  const byStat=new Map();
  for(const {value,candidate,combinations} of trials.values()){
   const passes=samples.every(sample=>{
    const {rolls}=damage(offense?candidate:atk,offense?def:candidate,moveId,field,Boolean(sample.crit),{hits:sample.hits});
    return sample.fainted?rolls.at(-1)>=sample.damage:rolls.includes(sample.damage);
   });
   if(!passes)continue;
   if(!byStat.has(value))byStat.set(value,{stat:value,evMin:252,evMax:0,ivMin:31,ivMax:0,combinations:[]});
   const row=byStat.get(value);
   for(const combination of combinations){
    row.evMin=Math.min(row.evMin,combination.ev);
    row.evMax=Math.max(row.evMax,combination.ev);
    row.ivMin=Math.min(row.ivMin,combination.iv);
    row.ivMax=Math.max(row.ivMax,combination.iv);
    row.combinations.push(combination);
   }
  }
  result.candidates=[...byStat.values()].sort((a,b)=>a.stat-b.stat);
  result.notes=[
   natures.length===1?`Nature held at ${natures[0]}.`:`Tested ${natures.length} nature assumptions.`,
   `Other EVs are held fixed at ${otherEVs} total. Candidate stats exclude battle stages.`,
   'Each candidate must match every observation under the same combatant and field assumptions.',
   'An EV or IV range can contain gaps. Only the enumerated combinations were feasible.'
  ];
  if(!result.candidates.length)result.notes.push('No combination matched these exact HP observations.');
  return result;
 }
 return {rawStat,stats,statDomain,learnStat,speed,priority,entry,damage,infer,currentHP};
})();
