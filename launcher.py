"""Compile the same source as a portable or external-page Windows launcher."""
from pathlib import Path
import os
import subprocess
import hashlib

# Microsoft.Web.WebView2 1.0.2365.46 (net462, x64). Use only these SDK redistributables.
def webview_files():
    sdk=Path(os.environ.get('WEBVIEW2_SDK', Path.home()/'.nuget/packages/microsoft.web.webview2/1.0.2365.46'))
    paths=[]
    for name,expected in [
        ('Microsoft.Web.WebView2.Core.dll','98fe2f435d4a3aaac4b96f4ef11915f12aaac5ba702214eca2154f575e3d9d10'),
        ('Microsoft.Web.WebView2.WinForms.dll','449579558f62144f0e884324bde96ca188c6ff2fbdbdc5aff5b82be0850d79f9'),
        ('WebView2Loader.dll','95a001a77b41c642b63d2d5a583cd868c9782c806f9cc03ff55ee95e46601a23')]:
        files=[sdk/name,sdk/'lib/net462'/name,sdk/'runtimes/win-x64/native'/name,sdk/'build/native/x64'/name]
        match=next((f for f in files if f.is_file() and hashlib.sha256(f.read_bytes()).hexdigest()==expected),None)
        if not match: raise RuntimeError('Install the pinned Microsoft.Web.WebView2 SDK or set WEBVIEW2_SDK. Missing or unexpected '+name)
        paths.append(match)
    return paths

def compile_windows(destination, payload=None, test_updates=False):
    root=Path(__file__).resolve().parent
    win=Path(os.environ['WINDIR'])
    fw=win/'Microsoft.NET/Framework64/v4.0.30319'
    metadata=win/'System32/WinMetadata'
    exe=destination/'PokePulse.exe'
    refs=[fw/(name+'.dll') for name in ('System.Runtime','System.Runtime.InteropServices.WindowsRuntime','System.Runtime.WindowsRuntime','System.Threading.Tasks')]
    refs.extend(metadata/('Windows.'+name+'.winmd') for name in ('Media','Foundation','Graphics','Storage','Globalization'))
    args=[str(fw/'csc.exe'),'/nologo','/target:winexe','/platform:x64','/optimize+','/debug-','/codepage:65001',
          '/out:'+str(exe),'/win32icon:'+str(root/'PokePulse.ico'),
          '/r:System.IO.Compression.dll','/r:System.Web.Extensions.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',*['/r:'+str(x) for x in refs]]
    core,forms,loader=webview_files()
    args.extend(['/r:'+str(core),'/r:'+str(forms)])
    args.extend('/resource:'+str(f)+','+f.name+',private' for f in (core,forms,loader))
    args.append('/resource:'+str(root/'presence-catalog.json')+',Presence.json,private')
    if test_updates:
        args.append('/define:UPDATE_TEST')
    if payload is not None:
        args.extend(['/define:PORTABLE','/resource:'+str(payload)+',PokePulse.html,private'])
    subprocess.run([*args,str(root/'PokePulse.cs'),str(root/'Desktop.cs'),str(root/'GameLauncher.cs'),str(root/'AppUpdates.cs'),str(root/'PackageInstaller.cs'),str(root/'DiscordPresence.cs'),str(root/'BattleCapture.cs'),str(root/'AutoLaunch.cs')],cwd=root,check=True,timeout=90)
    return exe
