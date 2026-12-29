from pathlib import Path as P
import base64,gzip,json
raw=json.loads(gzip.decompress(P('data.gz').read_bytes()))
raw[2]=json.loads(gzip.decompress(P('catalog.gz').read_bytes()))
payload=gzip.compress(json.dumps(raw,ensure_ascii=False,separators=(',',':')).encode(),6,mtime=0)
s=P('app.html').read_text(encoding='utf8').replace('@@DATA@@',base64.b64encode(payload).decode())
js='\n'.join(P(k+'.js').read_text(encoding='utf8') for k in 'base builds pp-labels pulse-code team-review vault insights expedition dex reference calc studio extra lookup appearance places-kanto-johto places-hoenn-sinnoh places-unova places atlas alphapedia filters strat-partners planner notices lang-source lang-pt lang-fr lang-de lang-it lang-zh lang-extras locale tutorial navigation updates grades discord battle-pp battle-math battle-read battle-threat battle-predict battle-core battle-strategy battle-capture battle-edit battle-float battle-wild battle-calcs battle-history battle-help battle auto-launch launch-session box breeding journey market shiny vision pulse sounds transfer game-presence play-game legal-copy legal support events'.split())
assert '</script' not in js
P('dist').mkdir(exist_ok=True)
P('dist/PokePulse.html.tmp').write_text(s.replace('@@THEME@@',P('design.css').read_text(encoding='utf8')+'\n'+'\n'.join(p.read_text(encoding='utf8') for p in [P('tutorial.css'),P('planner-stratdex.css'),P('places.css'),P('box.css'),P('breeding.css'),P('journey.css'),P('market.css'),P('vision.css'),P('pulse.css'),P('sounds.css'),P('legal.css'),P('play-game.css'),P('vault.css'),*sorted(P('.').glob('battle*.css'))])).replace('@@JS@@',js).replace('@@CLEMONT@@',base64.b64encode(P('Clemont.png').read_bytes()).decode('ascii')).replace('@@PROGRAM_ICON@@',base64.b64encode(P('PokePulse-tab.png').read_bytes()).decode('ascii')),encoding='utf8')

# Swap only when the complete offline page is available for readers.
P('dist/PokePulse.html.tmp').replace('dist/PokePulse.html')
