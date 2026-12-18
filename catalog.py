"""Rebuild catalog.gz from the two public reference archives. No network access."""
from pathlib import Path
from collections import Counter,defaultdict
import gzip, zipfile, csv, json, io, re, base64, unicodedata
downloads=Path.home()/'Downloads'
z=zipfile.ZipFile(downloads/'PokeMMO-Wiki-Database-main.zip')
assert z.comment==b'92375d6370a656da20f29da3c3750073b6ba963a', 'Review the updated source before generating.'
files={s.split('/')[-1]:s for s in z.namelist() if s.endswith(('.csv','.json'))}
def rd(f):return z.read(files[f]).decode('utf-8-sig')
def tbl(f):return list(csv.DictReader(io.StringIO(rd(f+'.csv'))))
def jsn(f):return json.loads(rd(f+'.json'))
base=zipfile.ZipFile(downloads/'pokemmo-data-main.zip')
def old(f):return json.loads(base.read('pokemmo-data-main/data/'+f+'.json'))
D,V,items,_=json.loads(gzip.decompress(Path('data.gz').read_bytes()))
def clean(n):return ' '.join(str(n or '').split())
def key(n):return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',n.lower()))
def valid(n):return key(n) not in ('','unknown','unknownitem','none','item','null','unused') and not n.startswith('STRING_') and '?' not in n
cats={'Poke Balls':'Poké Balls','TMs and HMs':'TM / HM','Items':'Items','Key Items':'Key items','Battle Items':'Battle items'}
index={}
def get(n,group='',sub='',desc=''):
 n=clean(n)
 if not valid(n):return
 k=key(n)
 x=index.setdefault(k,dict(n=n,ids=[],c=0,d='',cat='',sub='',src=[]))
 if group and not x['cat']:x['cat']=cats.get(group,group)
 if sub and not x['sub']:x['sub']=sub
 if not x['d'] and not desc.startswith('STRING_'):x['d']=clean(desc)
 return x
def add(x,m,r,loc,detail='',who=0):
 if not x:return
 row=[m,{'All':'All regions','All Regions':'All regions'}.get(r,r),clean(loc),clean(detail),who]
 if row not in x['src']:x['src'].append(row)
for x in items:
 d=get(x['n'])
 if d:d.update(x)
for x in jsn('items'):
 d=get(x['name'],desc=x['desc'])
 if not d:continue
 if x['id'] not in d['ids']:d['ids'].append(x['id'])
 if 'aid' not in d or 5000<=x['id']<6000:d['aid']=x['id']
 if 'img' not in d and x['icon_id']>0:
  try:d['img']=base64.b64encode(base.read('pokemmo-data-main/assets/itemicons/%s.png'%x['icon_id'])).decode()
  except KeyError:pass
for x in old('items'):
 if 1100<=x['id']<5000:
  d=get(x['name'],desc=x.get('description','') or '')
  if d and x['id'] not in d['ids']:d['ids'].append(x['id'])
for x in tbl('item_list'):
 d=get(x['English Name'],x['Main Category'],x['Item Type'],x['Description'])
 if not d:continue
 for k,currency in [('Buy RP','RP'),('Buy BP','BP'),('Buy Coin','coins')]:
  v=x[k].strip().replace(',','')
  if v.isdigit() and int(v)>0:d[currency]=int(v)
for x in tbl('shop_data'):
 n=clean(x['Item'])
 if not valid(n):continue
 if n=='TM Sword Dance':n='TM - Swords Dance'
 d=get(n,'Decorations' if key(n) not in index else '')
 p=clean(x['Price']).replace('PokéYen','').replace('$','').replace(',','').strip()
 if p.isdigit():p='¥'+format(int(p),',')
 if p in ('-','0','¥0'):p=''
 if p.endswith('BP') and p[:-2].strip().isdigit():p=format(int(p[:-2].strip()),',')+' BP'
 add(d,'BP exchange' if 'BP' in p else 'Shop',x['Region'],x['Location'],p)
choices={'Bicycle (Mach/Acro)':'Mach Bike|Acro Bike','Dome/Helix Fossil':'Dome Fossil|Helix Fossil','Cover OR Plume Fossil':'Cover Fossil|Plume Fossil','Water/Fire/Leaf Stone':'Water Stone|Fire Stone|Leaf Stone','Cheri OR Chesto OR Pecha OR Rawst OR Aspear':'Cheri Berry|Chesto Berry|Pecha Berry|Rawst Berry|Aspear Berry'}
skip={'Event','Random Berry','Random Item','Starter Pokemon','10 BP','Beldum','Chansey Egg','Dratini','Eevee','Klang','Larvesta Egg','Musharna','Porygon','Riolu Egg','Rotom','Spearow','Togepi Egg','Tyrogue','Wobbuffet Egg','Zekrom'}
for x in tbl('overworld_items'):
 n=clean(x['Item'])
 if n in skip:continue
 n=re.sub('HM[0-9]+-','HM - ',n)
 names=choices.get(n,n.replace(' OR ','|')).split('|')
 for name in names:
  d=get(name,'Key items' if key(name) not in index else '')
  s=[t for t in [x['Area'],x['Details']] if clean(t) not in ('','-','N/A')]
  if x['Amount'].isdigit() and int(x['Amount'])>1:s.append('×'+x['Amount'])
  if len(names)>1:s.append('Choice of '+', '.join(names))
  add(d,{'Overworld':'Field','NPC Gift':'NPC gift','Hidden':'Hidden','Gym':'Gym reward','Event':'Story event'}[x['Type']],x['Region'],x['Location'],' · '.join(dict.fromkeys(s)))
for x in tbl('pickup'):add(get(x['Item']),'Pickup',x['Region'],x['Location'])
for x in tbl('environmental'):add(get(x['Item']),x['Method'],x['Region'],x['Location'])
for x in tbl('crafting'):
 add(get(x['Crafted Item']),'Craft','Unova','Castelia, Driftveil or Pokémon League Mart',x['Berry Powder']+' Berry Powder + '+x['Other Ingredients'])
# Use the newer public field records for item carriers. Avoid assuming a held item is guaranteed.
monsters=[x for x in jsn('monsters') if str(x['id']) in D]
who={key(p['name']):p['id'] for p in reversed(monsters)}
carriers=defaultdict(set)
for x in tbl('held_items'):
 name=key(next(iter(x.values())))
 if name in who:carriers[who[name]].add(key(x['Held Item']))
for p in monsters:
 i=p['id']
 for h in p['held_items']:
  if valid(h['name']):carriers[i].add(key(get(h['name'])['n']))
 for k in carriers[i]:
  if k not in index:continue
  d=index[k]
  if not p['obtainable']:continue
  where=defaultdict(set)
  for loc in p['locations']:
   reg=loc['region_name']
   place=re.sub(r'\s*\(SEASON\d+\)','',loc['location'],flags=re.I)
   if place.isupper():place=place.title()
   typ=loc['type']+' · Lv. '+str(loc['min_level'])+('–'+str(loc['max_level']) if loc['min_level']!=loc['max_level'] else '')
   if loc['rarity']:typ+=' · '+loc['rarity']
   where[reg,place].add(typ)
  for (reg,place),types in where.items():
   add(d,'Wild hold',reg,place,' / '.join(sorted(types)),i)
  if not where:d.setdefault('holders',[]).append(i)
season={1:'Halloween',2:'Thanksgiving',3:'Christmas',4:'Lunar New Year',5:"Valentine’s Day",7:'Easter',8:"St. Patrick’s Day",10:'Anniversary'}
ids={t:x for x in index.values() for t in x['ids']}
for t in old('items-cosmetic'):
 for i in t['item_id']:
  d=ids.get(i)
  if not d:continue
  festival=season.get(t['festival'],'')
  year=t['year'] or ''
  if festival or year:d['release']=clean(str(festival)+' '+str(year))
  if t['limitation'] in [1,8] and festival and not d.get('RP'):
   d['release']=clean(festival+' '+str(year)+' · Seasonal or limited')
for d in index.values():
 n=d['n']
 if re.match('^[TH]M - ',n):
  d['cat']='TM / HM'
  d['c']=3
  d['sub']='Technical Machine' if n.startswith('TM') else 'Hidden Machine'
 if d['sub']=='Poke Balls':d['sub']='Poké Balls'
 if d['sub']=='Useable Items':d['sub']='Usable items'
 if d.get('b'):
  d['cat']='Berries'
  parts=[]
  for val,taste in zip(d['b'][5:],['Spicy','Dry','Sweet','Bitter','Sour']):
   if val>=2:parts.append(('2× ' if val==4 else '')+'Very '+taste)
   if val%2:parts.append('Plain '+taste)
  for r,loc in [('Unova','Mistralton City'),('Unova','Abundant Shrine'),('Hoenn','Route 104')]:
   add(d,'Grow',r,loc,'Plant seeds · '+' + '.join(parts)+' · '+str(d['b'][0])+' h')
 if re.fullmatch('(Plain|Very) (Spicy|Dry|Sweet|Bitter|Sour) Seed',n):
  add(d,'Harvest','All regions','Use a Harvesting Tool','Extract seeds from a berry with the matching flavor. Seed strength can vary.')
 if n=='Harvesting Tool':
  for r,loc in [('Unova','Abundant Shrine'),('Hoenn','Route 104 · Flower shop')]:add(d,'Shop',r,loc)
 if n=='Berry Powder':add(d,'Harvest','All regions','Crush berries','Select a berry in your bag and choose the powder option.')
 if n.startswith('Brace - '):
  for r,loc in zip(['Kanto','Johto','Hoenn','Sinnoh','Unova'],['Route 5','Route 34','Route 117','Solaceon Town','Route 3']):add(d,'Shop',r,loc+' · Day Care','Ask the breeding supplies vendor for the matching stat brace.')
 if d.get('RP'):add(d,'Gift Shop','All regions','Reward Points',format(d['RP'],',')+' RP · Historical listing. Availability varies.')
 if n.startswith(('Goodie Bag (','Pumpking Goodie Bag (','Red Envelope (','Lucky Red Envelope (','Xmas Present (',"Santa's Present (")):
  event='Halloween' if 'Bag' in n else 'Christmas' if 'Present' in n else 'Lunar New Year'
  add(d,'Seasonal','All regions',event+' '+n[-5:-1],'Past event reward · Check trade eligibility for older editions.')
 if d.get('BP') and not any(s[0]=='BP exchange' for s in d['src']):add(d,'BP exchange','All regions','Battle Point vendor',format(d['BP'],',')+' BP · Specific counter unlisted')
 if d.get('coins') and not any('Coin' in s[3] for s in d['src']):add(d,'Shop','All regions','Game Corner',format(d['coins'],',')+' coins · Check the regional prize list.')
 if d['sub'] in ['Hats','Face Items','Back Items','Tops','Hairs','Legs','Shoes','Eyes','Gloves'] or 'cosmetic item' in d['d'].lower():d['cat']='Cosmetics'
 if not d['cat']:d['cat']='Items'
# Dated historical examples from the public Halloween 2026 changelog.
for r,loc in zip(['Kanto','Johto','Hoenn','Sinnoh','Unova'],['Lavender Town','Ecruteak City','Fallarbor Town','Solaceon Town','Driftveil City']):
 for n,tip in [('Goodie Bag (2026)','Challenge Pumpking with Special Candy.'),('Pumpking Goodie Bag (2026)','Defeat Pumpking on Hard Mode.')]:
  add(get(n,'Items','Event reward'),'Seasonal',r,'Near '+loc,'Halloween 2026 · '+tip)
add(get("Dragon King's Head",'Cosmetics','Hats'),'Seasonal','All regions','Gift Shop','Halloween 2026 · Limited release')
add(get('Mysterious Dusk Ball','Poké Balls'),'Seasonal','All regions','Halloween 2026','Bring swarm catches to the visiting class.')
add(get('Spooky Candy','Items'),'Seasonal','All regions','Halloween 2026','Defeat trick-or-treaters and Halloween spirits.')
for n in ['Puffy Witch Hat','Puffy Witch Dress','Blue Flaming Motorcycle','Orange Flaming Motorcycle']:
 add(get(n,'Cosmetics'),'Seasonal','All regions','Gift Shop','Halloween 2025 · Historical release')
for d in index.values():
 n=d['n']
 if n.startswith('TM - '):
  for r,loc in zip(['Kanto','Johto','Hoenn','Sinnoh','Unova'],['Celadon Department Store · 2F','Goldenrod Department Store','Lilycove Department Store · 4F','Veilstone Department Store · 3F','Shopping Mall Nine · Route 9']):
   add(d,'TM counter',r,loc,'General TM catalog · Try after earning eight regional badges. Check stock for this move.')
 if n.endswith(' Nature Herb'):
  add(d,'Harvest','Unova','Mistralton City or Abundant Shrine','Grow Gracideas in a berry plot. A successful harvest can yield a random nature herb.')
 if n=='Gracidea':add(d,'Harvest','Unova','Mistralton City or Abundant Shrine','Plant Gracideas in berry plots and harvest when mature.')
 if n=='Mysterious Gem':add(d,'Phenomena','Unova','Phenomenon encounters','Possible reward from a phenomenon battle.')
 if n.endswith(' Gem') and n.split()[0] in {v['t'] for v in V.values()}:
  add(d,'Craft','All regions','Combine in your bag','Use a Mysterious Gem with a matching '+n.split()[0]+' type-boosting item.')
 crown=re.fullmatch(r'(Gold|Silver|Bronze) (OU|UU|NU|Doubles|Randoms) Crown',n)
 if crown:add(d,'PvP reward','All regions',crown[2]+' ranked ladder','Finish #'+str(['Gold','Silver','Bronze'].index(crown[1])+1)+' at season end. Historical reward rules.')
 if d.get('release') and any(d['release'].startswith(v) for v in season.values()) and not d.get('RP'):
  add(d,'Seasonal','All regions',d['release'],'Historical collection · Exact reward or vendor unlisted.')
 if n.startswith('Donator Status Ticket') or 'Reward Point Voucher' in n:
  add(d,'Gift Shop','All regions','Reward Points','Check the in-game Gift Shop for this denomination.')
trades=json.loads(Path('trades.json').read_bytes())
assert len(trades)==1192 and all(key(n) in index for n in trades)
for n in trades:
 add(index[key(n)],'GTL','All regions','Global Trade Link','After your fourth badge, search Items by name. Listed in the Dec 18, 2026 snapshot. Availability and prices change.')
# Additional factual rows matched to the public Vanity Index, dated December 18, 2026.
aliases={"Paladon's Shield":"Paladin's Shield","Feenec Fox Ears":"Fennec Fox Ears","Propellor Cap":"Propeller Cap","Nutcracker Suit":"Nutcracke Suit","Red Wish Tag Earnings":"Red Wish Tag Earrings","Teal Wish Tag Earnings":"Teal Wish Tag Earrings","rudoph's antler's":"Rudolph's Antlers","santa's beard":"Santa Beard","christmas lights":"Chirstmas Light","christmas light":"Chirstmas Light","Squirrel Headband":"Squirrel Hairband","Star Headband":"Star Hairband","Forest Mushroom Hat":"Forest Mushroom Cap","Volcanic Beast Wings":"Volcano Beast Wings"}
for row in json.loads(Path('vanities.json').read_bytes()):
 name,kind,*info=row.split('|')
 name=name.split(' [')[0].replace('(Default) ','')
 name=aliases.get(name,name)
 d=get(name,'Cosmetics')
 if d['cat']!='Cosmetics':continue
 if kind=='mart':
  region,place,price=info
  place=place.replace('Cerrygrove','Cherrygrove').replace('Jublife','Jubilife')
  add(d,'Shop',region,place+' · Poké Mart' if 'Dept.' not in place else place,'¥'+price+' · Vanity index')
 elif kind=='rp' and not d.get('RP'):add(d,'Gift Shop','All regions','Reward Points',info[0]+' RP · Vanity index. Stock varies.')
 elif kind=='pumpking':add(d,'Seasonal','All regions','Halloween '+info[0],'Defeat Pumpking during this event.')
 elif kind=='pvp':add(d,'PvP reward','All regions','Seasonal matchmaking',info[0]+' matchmaking points during the original season.')
 elif kind=='default':add(d,'Stylist','All regions','Character customization','Default contact lens option.')
 elif kind=='box':add(d,'PvP reward','All regions','PvP Mystery Box','Possible reward in past boxes.')
 elif kind=='limited' and not d.get('release'):
  d['release']='Limited edition · '+info[0]
  add(d,'Seasonal','All regions','Limited release · '+info[0],'Vanity index · Source during the release is unspecified.')
for d in index.values():
 n=d['n']
 if n.startswith('Ability Patch'):
  add(d,'NPC gift','All regions','Regional Pokémon lab','Finish that region’s Original Trainer Pokédex, then talk to the lab assistant. Patch type depends on your regional starter.')
 if d['sub']=='Eyes' or (d['sub']=='Hairs' and (n.endswith(('(F)','(M)')) or n=='Default Hair')):
  add(d,'Stylist','All regions','Poké Mart · Stylist','Check the basic appearance choices for this style.')
 if 'pokeblock' in key(n) and 'case' not in key(n):
  add(d,'Craft','Hoenn','Lilycove City · Contest Hall','Use a blender on the right with 2–4 berries. Flavor balance determines the result. Ask for a Pokéblock Case at the desk.')
 if 'Zodiac Tablet' in n or n=='Mysterious Cherish Ball':
  add(d,'Seasonal','All regions','Lunar New Year 2026','Deliver swarm catches to the elderly woman near the Shrine Maiden. Individual rewards vary.')
 if n=='Lunar New Year Mystery Box':add(d,'Seasonal','All regions','Lunar New Year 2026','Win matches in Lunar New Year Randoms.')
 if n=='Safari Ball':
  for r,loc in [('Kanto','Fuchsia City'),('Hoenn','Route 121')]:add(d,'NPC gift',r,loc+' · Safari Zone','Receive a temporary supply on entry. Only usable inside the Safari Zone.')
 if n=='Idol Hairstyle':add(d,'Gift Shop','All regions','Reward Points','1,000 RP · Historical listing')
 if n=='Special Candy':add(d,'Seasonal','All regions','Halloween · Pumpking','Event currency for challenging Pumpking. Check that year’s event rules for the source.')
 if n=='Oak\'S Parcel':d['n']="Oak's Parcel"
 if n=='Nutcracke Suit':d['n']='Nutcracker Suit'
 if n=='Chirstmas Light':d['n']='Christmas Light'
 if n=='Nutcracke Hat':d['n']='Nutcracker Hat'
 if n=='Frie Elfbot Outfit':d['n']='Fire Elfbot Outfit'
# Fold spelling variants, keeping all recorded IDs and acquisition methods.
merged={}
for d in index.values():
 name=re.sub(r'^Rm\. (\d) Key',r'Room \1 Key',d['n']).replace('Paralyze Heal','Parlyz Heal')
 d['n']=name
 dest=merged.setdefault(key(name),d)
 if dest is d:continue
 for s in d['src']:add(dest,*s)
 dest['ids']=sorted(set(dest['ids']+d['ids']))
 for field in ('img','aid','release'):
  if field in d:dest.setdefault(field,d[field])
index=dict(sorted(merged.items(),key=lambda it:it[0]))
print(len(index),'items',sum(bool(x['src']) for x in index.values()),'with locations',sum(len(x['src']) for x in index.values()),'rows',sum('img' in x for x in index.values()),'images')
print(Counter(x['cat'] for x in index.values() if not x['src']))
print(Counter(s[0] for x in index.values() for s in x['src']))
print('unmapped', [x['n'] for x in index.values() if not x['src'] and x['cat'] not in ['Cosmetics','Items']][:75])
print('absent', [x['n'] for x in index.values() if not x['src'] and x['cat']=='Items'][:85])
print('examples',[(k,index[k]['n'],index[k].get('aid'),len(index[k]['src'])) for k in ['leftovers','tmfalseswipe','masterball','amuletcoin','leppaberry']])
Path('catalog.gz').write_bytes(gzip.compress(json.dumps(list(index.values()),ensure_ascii=False,separators=(',',':')).encode(),6,mtime=0))
