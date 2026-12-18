from pathlib import Path as P
import base64,gzip,json
raw=json.loads(gzip.decompress(P('data.gz').read_bytes()))
raw[2]=json.loads(gzip.decompress(P('catalog.gz').read_bytes()))
payload=gzip.compress(json.dumps(raw,ensure_ascii=False,separators=(',',':')).encode(),6,mtime=0)
s=P('app.html').read_text(encoding='utf8').replace('@@DATA@@',base64.b64encode(payload).decode())
js='\n'.join(P(k+'.js').read_text(encoding='utf8') for k in 'base builds dex reference calc studio extra lookup appearance atlas alphapedia filters planner notices locale tutorial navigation updates grades discord events'.split())
assert '</script' not in js
P('dist').mkdir(exist_ok=True)
P('dist/Project065.html').write_text(s.replace('@@THEME@@',P('design.css').read_text(encoding='utf8')+'\n'+P('tutorial.css').read_text(encoding='utf8')).replace('@@JS@@',js).replace('@@PROGRAM_ICON@@',base64.b64encode(P('Project065-tab.png').read_bytes()).decode('ascii')),encoding='utf8')
