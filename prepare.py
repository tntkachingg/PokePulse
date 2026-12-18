import pathlib,zipfile,json
z=zipfile.ZipFile(pathlib.Path.home()/'Downloads/pokemmo-data-main.zip')
read=lambda x:json.loads(z.read('pokemmo-data-main/data/'+x+'.json'))
m=read('monster');v=read('moves');b=read('items-berry');i=read('items')
import base64,re,gzip
from pathlib import Path
art=zipfile.ZipFile(Path.home()/'Downloads/pokemon.json-master.zip')
enc=lambda d:base64.b64encode(d).decode()
def getpic(id):
 name='images' if id in [1,3,6,9,25,52,54,65,68,94,130,132,143,149,150,157,197,212,235,248,254,257,260,279,282,285,286,306,350,373,376,392,445,448,461,468,479,497,530,571,598,609,635,637] else 'thumbnails'
 return enc(art.read('pokemon.json-master/%s/%03d.png'%(name,id)))
pics={n:getpic(n) for n in range(1,650)}
V={h['id']:dict(n=h['name'],t=h['type'].title(),p=h['base_power'],a=h['base_accuracy'],pp=h['base_pp'],c=h['skill_damage_type'].title(),r=h['priority']) for h in v}
stats='hp attack defense sp_attack sp_defense speed'.split()
D={}
for d in sorted(m,key=lambda t:t['id']):
 id=d['id']
 base=next((k for k,x in D.items() if x['name']==d['name']),id)
 forms={650:'Attack',651:'Defense',652:'Speed',653:'Sandy',654:'Trash',655:'Sky',656:'Origin',657:'Heat',658:'Wash',659:'Frost',660:'Fan',661:'Mow',662:'Sunny',663:'Rainy',664:'Snowy',665:'Blue',666:'Zen',667:'Pirouette'}
 name=d['name']
 if id in (29,32):name='Nidoran'+('♀' if id==29 else '♂')
 loc=[[x['region_name'],x['location'].title() if x['location'].isupper() else x['location'],x['type'],x['min_level'],x['max_level'],x['rarity']] for x in d['locations']]
 moves={}
 for h in d['moves']:
  how={'level':'Lv. '+str(h.get('level','')),'move_learner_tools':'TM / HM','move_tutor':'Tutor','egg_moves':'Egg','on_evolution':'On evolution','special_moves':'Special','prevo_moves':'Pre-evolution','special_egg':'Special egg'}[h['type']]
  l=moves.setdefault(h['id'],[])
  if how not in l:l.append(how)
 D[id]=dict(id=id,base=base,name=name,n=name+(' · '+forms[id] if id in forms else ''),t=list(dict.fromkeys(t.title() for t in d['types'])),s=[d['stats'][k] for k in stats],y=[d['yields']['ev_'+k] for k in stats],a=[h['name'] for h in d['abilities']],g=d['gender_ratio'],e=[x.title() for x in d['egg_groups']],evo=d['evolutions'],m=moves,l=loc,h=[h['name'] for h in d['held_items']],ob=d['obtainable'])
for d in D.values():
 for e in d['evo']:
  if e['id'] in D:D[e['id']]['prev']=d['id']
B={}
for x in b:
 for k in x['items']:B[k]=[x[u] for u in 'grow_time min_harvest max_harvest first_water_time other_water_time spicy_degree dry_degree sweet_degree bitter_degree sour_degree'.split()]
I={}
for x in i:
 k=x['id'];name=x['name'].strip()
 if not name or '?' in name or name in ('None','unknown') or (1100<=k<5000 and not 'Nature Herb' in name):continue
 h=I.setdefault(name,dict(n=name,ids=[],c=x['type'],d=''))
 h['ids'].append(k)
 if k in B:h['b']=B[k]
 if not h.get('img') or 5000<=k<6000:
  try:h['img']=enc(z.read('pokemmo-data-main/assets/itemicons/%d.png'%k))
  except KeyError:pass
 desc=' '.join((x.get('description') or '').split())
 if desc and (not h['d'] or 5000<=k<6000):h['d']=desc
print(len(D),len(V),len(I),sum('img' in x for x in I.values()),len(pics),len([x for x in D.values() if x['ob']]))
print([(x['n'],x['ids']) for x in I.values() if x['n'].startswith('Brace -')])
print([(h['n'],h['d'][:40]) for h in I.values() if h['n'].startswith('TM - ')][:5])
raw=json.dumps([D,V,list(I.values()),pics],ensure_ascii=False,separators=(',',':')).encode()
Path('data.gz').write_bytes(gzip.compress(raw,6,mtime=0))
print(len(raw),Path('data.gz').stat().st_size)
