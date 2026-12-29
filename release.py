import zipfile,hashlib,struct,xml.etree.ElementTree as ET,json,re
from pathlib import Path
out=Path('dist')
# V1.2.1 validates the full-edition page title in the first 4 KiB, before installation.
tag=re.search(r'AssemblyTitle\("PokePulse (V[0-9.]+)"\)',Path('PokePulse.cs').read_text('utf8'))[1]
page=(out/'PokePulse.html').read_bytes()
assert f'<title>PokePulse {tag} \u00b7 PokeMMO companion</title>'.encode('utf8') in page[:4096], 'Place the release title before the embedded icon'
assert f"const appVersion='{tag}'".encode() in page
def put(z,f,n=None):
 z.write(f,n or Path(f).name)
with zipfile.ZipFile(out/'PokePulse-Labels.zip') as z:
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
with zipfile.ZipFile(out/'PokePulse-Windows.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for f in ['Start-here.md','Feature-status.md','README.md','CHANGELOG.md','PokePulse.exe',out/'PokePulse.html',out/'PokePulse-Labels.zip']:put(z,f)
 put(z,'PokePulse.exe','WikiLens.exe')
 for f in ['app.html','presence-catalog.json','data.gz','catalog.gz','design.css','tutorial.css','planner-stratdex.css','places.css','box.css','breeding.css','journey.css','market.css','vision.css','pulse.css','sounds.css','legal.css','play-game.css','vault.css','GameLauncher.cs','AutoLaunch.cs','Desktop.cs',*sorted(Path('.').glob('battle*.css')),*sorted(Path('.').glob('test-*.cjs')),'BattleCapture.cs','trades.json','vanities.json','catalog.py','PokePulse.cs','AppUpdates.cs','PackageInstaller.cs','check-packages.py','check-update-ui.cjs','DiscordPresence.cs','CHANGELOG.md','launcher.py','PokePulse.ico','PokePulse-tab.png','Clemont.png','PokePulse-discord.png','Portable-readme.txt','package-portable.py','labels.ps1','release.py','labels.json','checks.cjs','results.txt','build.py','prepare.py','Start-here.md','Feature-status.md','README.md','Build-Windows.py','label-art.json',*sorted(Path('.').glob('*.js'))]:put(z,f,'source/'+Path(f).as_posix())
with zipfile.ZipFile(out/'PokePulse-Windows.zip') as z:
 assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
 assert z.read('PokePulse.html')==(out/'PokePulse.html').read_bytes()
 assert z.read('README.md')==Path('README.md').read_bytes()
 assert z.read('CHANGELOG.md')==Path('CHANGELOG.md').read_bytes()
 print(len(z.namelist()),'Windows files, all 180 IDs accounted for')
for f in [out/"PokePulse-Labels.zip",out/"PokePulse-Windows.zip",out/"PokePulse.html"]:
 print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
