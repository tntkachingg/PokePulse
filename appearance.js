// Base, surface, accent, highlight and primary. Light palettes use dark ink.
const skins={
 'Midnight':'0b0e17 141926 ac95ff 749afe 6a4ade',
 'Emerald':'000000 0a100d 44ed92 26ce79 087542',
 'Light':'f3f5fb ffffff 5539bb 92b7ff 6245cd L',
 'Cyberpunk':'090719 17122d 45f5fa ff299d 9221af',
 'OLED':'000000 090a0e d1b6ff 7178da 6248c0',
 'High contrast':'000000 0b0b0b ffe282 ffffff 5134b3',
 'Mint':'e3f6ee f6fffc 096451 a8da73 0e7061 L',
 'Peach':'fff0dd fffbf6 97421c f3978d a74424 L',
 'Glacier':'e3edf8 f8fcff 254e9a 9990ee 3650a1 L',
 'Lemonade':'fdf6d6 fffef1 755311 93d9b0 795718 L',
 'Blossom':'fce9f1 fff8fb 9a3064 a6a4f8 9b366f L',
 'Cloud':'eaeafc fafaff 50419b 8ad8d2 5541ae L',
 'Sand':'f5eddc fffbf0 77522a d5ad7b 815535 L',
 'Ember':'140b0b 251416 ff947a f94523 ac3829',
 'Nebula':'11122b 1c1e3d a0aaff 7651ff 5653ce',
 'Rosewood':'200f16 301d23 ffab9e b54451 a63759',
 'Dusk':'151322 242238 dcb8fa 7b9bcb 7552aa',
 'Forest':'081915 132824 7ce2ba 81974b 15705c',
 'Lagoon':'071625 0d2635 66e3ff 236cce 116995',
 'Aurora':'081821 132635 46e6c4 c438ab 177569',
 'Sunset':'211126 351732 ffac61 c32773 a83c61',
 'Deep sea':'08152f 101f40 65bdfa 14b9a0 275ebe',
 'Coffee':'1e1610 30251c f2c284 a8773f 85522f',
 'Indigo':'0b0b24 17193d 9eafff 3346ee 4549cd'
}
const themeList=Object.keys(skins)
function tones(n){let [bg,panel,accent,glow,primary,mode]=skins[n].split(' ');return ['#'+bg,'#'+panel,'#'+accent,'#'+glow,'#'+primary,!!mode]}
function readableAccent(hex,background,light){
 let rgb=s=>s.slice(1).match(/../g).map(v=>parseInt(v,16))
 let lum=v=>v.reduce((total,b,i)=>{let c=b/255;return total+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)},.05)
 let base=lum(rgb(background)),t=rgb(hex)
 for(let i=0;i<24&&Math.max(lum(t)/base,base/lum(t))<5.4;i++)t=t.map(b=>Math.round(b*.88+(light?0:255)*.12))
 return '#'+t.map(b=>b.toString(16).padStart(2,'0')).join('')
}
function theme(){
 if(!Object.hasOwn(skins,state.theme))state.theme='Midnight'
 let [bg,panel,a,g,primary,light]=tones(state.theme),hc=state.theme==='High contrast',oled=['OLED','Emerald'].includes(state.theme)
 let ink=state.theme==='Emerald'?'#ffffff':light?'#1c2134':'#f5f6ff',mute=hc?'#eeeeee':light?'#4e576e':'#b0b9cf'
 let custom=/^#[0-9a-f]{6}$/i.test(state.accent)&&!hc?state.accent:a
 let mix=(x,y,p)=>'color-mix(in srgb,'+x+' '+p+'%,'+y+')'
 custom=readableAccent(custom,panel,light)
 const style={bg,panel,fg:ink,muted:mute,accent:custom,glow:g,violet:primary,
 side:oled?bg:mix(panel,bg,63),soft:mix(panel,hc?'#fff':custom,hc?89:light?94:92),
 line:hc?'#939393':mix(panel,ink,light?84:89),mint:hc?'#5dffca':light?'#076750':'#57d9b8'}
 for(let [k,v] of Object.entries(style))document.documentElement.style.setProperty('--'+k,v)
 document.body.className=[light?'paper':'night',state.compact?'compact':'',state.ignoreHelp?'quietHelp':'',hc?'hc':'',oled?'black':'',state.theme==='Cyberpunk'?'cyber':''].join(' ')
}
function paint(n){
 if(!Object.hasOwn(skins,n))return
 state.theme=n;state.accent=tones(n)[2];save();render()
}
function colorsHTML(){
 return '<div class="swatches">'+themeList.map(n=>{
 let [bg,panel,a,g,primary,light]=tones(n),active=n===state.theme
 return `<button class="swatch ${active?'chosen':''}" data-act="paint:${n}" aria-pressed="${active}" title="${n}"><span style="--sample:linear-gradient(132deg,${light?g:bg},${light?bg:primary} 56%,${light?panel:g})">${active?'<i>'+ic('check',15)+'</i>':''}</span><b>${n}</b></button>`
 }).join('')+'</div>'
}
function themeCard(){
 return `<div class="between">${heading('palette','Color themes')}<span class="tag">${state.theme}</span></div>${colorsHTML()}<div class="between"><div class="row">${field('Accent color','accent',state.accent,'color',state.theme=='High contrast'?'disabled':'')}${btn('Reset accent','paint:'+state.theme,'','chip')}</div><label class="row"><input id="compact" type="checkbox" ${state.compact?'checked':''}> Compact cards</label></div>`
}
function themePop(){dialog('Choose a theme',colorsHTML()+'<div class="between"><small>Applied immediately on this device</small>'+btn('Done','close','check','btn primary')+'</div>')}
function settings(){
 const head=`<div class="stack">${title('Settings','Appearance, shortcuts and local data.') }${SoundDesk.tabs()}`
 if(SoundDesk.active)return head+SoundDesk.view()+'</div>'
 return head+`${Transfer.card()}${card('<label for="language">'+translate('Language')+'</label>'+languageSelect('language')+languageNote(),'row languageLine')}${Pulse.settings()}${resumeCard()}${typeof PlayGame==='undefined'?'':PlayGame.settings()}${AutoLaunch.card()}${discordCard()}${updatesCard()}${helpSettings()}${card(themeCard(),'stack')}<div class="two">${card(heading('settings','Preferences')+field('Trainer name','name',state.name,'text','maxlength="32"')+select('Search key inside PokePulse','hotkey',['/','F2','F4'],state.hotkey)+'<p data-help>Use Ctrl + K for quick lookup. Press Esc to dismiss search or a dialog.</p>'+btn(esc(translate('Legal & FAQ')),'disclosure','shield')+btn('Sources & limits','sources','book')+ext('https://support.pokemmo.com/knowledgebase/article/how-to-use-mods-and-themes','Importing resource packs'),'stack')}
 ${card(heading('down','Offline and backup')+offlineDownload()+`<p>Keep the HTML file on your device. Items, locations, builds, illustrations and tools are bundled. Updates, external links and new Alphapedia reports need a connection.</p>${btn('Export local backup','backup','down')}<label class="field">Restore PokePulse backup<input type="file" accept=".json" id="restore"></label><small>Restore replaces your lists and preferences. Backups include personal item notes. Imported images and cached public reports stay separate.</small>`,'stack')}</div>${Support.cardView()}</div>`
}
function offlineDownload(){return typeof location!=='undefined'&&location.protocol!=='file:'?'<a href="'+esc(location.href)+'"  download="PokePulse.html" class="btn primary">'+ic('down')+'Save offline copy</a>':'<div class="row mint">'+ic('check')+'Offline copy on this device</div>'}
icons.palette='M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3c4 0 4-12-6-12M7 11h.1M10 7h.1M15 7h.1M18 11h.1'
icons.signal='M8 9a4 4 0 0 0 0 6m8-6a4 4 0 0 1 0 6M5 5a9 9 0 0 0 0 14M19 5a9 9 0 0 1 0 14M12 11a1 1 0 1 0 .01 0M12 14v7'
for(const n of themeList){let [bg,panel,a,g,primary,light]=tones(n);if(!Object.hasOwn(palettes,n))palettes[n]=[bg,panel,light?'#1c2134':'#f5f6ff',a,a,light?'#a43045':'#ff999f',light?'#076750':'#57d9b8',a,light?primary:g]}
