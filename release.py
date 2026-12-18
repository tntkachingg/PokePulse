import zipfile,hashlib,struct,xml.etree.ElementTree as ET,json,re
from pathlib import Path
out=Path('dist')
def put(z,f,n=None):
 z.write(f,n or Path(f).name)
with zipfile.ZipFile(out/'Project065-Labels.zip') as z:
 assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))==76
 info=ET.fromstring(z.read('info.xml'))
 assert info.tag=='resource' and info.get('version')=='1.0'
 assert all(z.read(n).startswith(b'\x89PNG') and struct.unpack('>II',z.read(n)[16:24])==(48,48) for n in z.namelist() if n.endswith('.png'))
r=Path('Feature-status.md').read_text(encoding='utf8')
ids=[]
for x in re.findall(r'^\| ([0-9–]+) \|',r,re.M):
 a,*b=map(int,x.split('–'));ids.extend(range(a,(b[0] if b else a)+1))
assert ids==list(range(1,181))
assert 'All checks passed' in Path('results.txt').read_text(encoding='utf8')
with zipfile.ZipFile(out/'Project065-Windows.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for f in ['Start-here.md','Feature-status.md','README.md','CHANGELOG.md','Project065.exe',out/'Project065.html',out/'Project065-Labels.zip']:put(z,f)
 put(z,'Project065.exe','WikiLens.exe')
 for f in ['app.html','data.gz','catalog.gz','design.css','tutorial.css','trades.json','vanities.json','catalog.py','Project065.cs','AppUpdates.cs','DiscordPresence.cs','CHANGELOG.md','launcher.py','Project065.ico','Project065-tab.png','Project065-discord.png','Portable-readme.txt','package-portable.py','labels.ps1','release.py','labels.json','checks.cjs','results.txt','build.py','prepare.py','Start-here.md','Feature-status.md','README.md','Build-Windows.py','label-art.json',*sorted(Path('.').glob('*.js'))]:put(z,f,'source/'+Path(f).as_posix())
with zipfile.ZipFile(out/'Project065-Windows.zip') as z:
 assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
 assert z.read('Project065.html')==(out/'Project065.html').read_bytes()
 assert z.read('README.md')==Path('README.md').read_bytes()
 assert z.read('CHANGELOG.md')==Path('CHANGELOG.md').read_bytes()
 print(len(z.namelist()),'Windows files, all 180 IDs accounted for')
for f in [out/"Project065-Labels.zip",out/"Project065-Windows.zip",out/"Project065.html"]:
 print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
