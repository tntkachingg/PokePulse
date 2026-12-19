"""Compile the same source as a portable or external-page Windows launcher."""
from pathlib import Path
import os
import subprocess

def compile_windows(destination, payload=None, test_updates=False):
    root=Path(__file__).resolve().parent
    win=Path(os.environ['WINDIR'])
    fw=win/'Microsoft.NET/Framework64/v4.0.30319'
    metadata=win/'System32/WinMetadata'
    exe=destination/'PokePulse.exe'
    refs=[fw/(name+'.dll') for name in ('System.Runtime','System.Runtime.InteropServices.WindowsRuntime','System.Runtime.WindowsRuntime','System.Threading.Tasks')]
    refs.extend(metadata/('Windows.'+name+'.winmd') for name in ('Media','Foundation','Graphics','Storage','Globalization'))
    args=[str(fw/'csc.exe'),'/nologo','/target:winexe','/platform:anycpu','/optimize+','/debug-','/codepage:65001',
          '/out:'+str(exe),'/win32icon:'+str(root/'PokePulse.ico'),
          '/r:System.IO.Compression.dll','/r:System.Web.Extensions.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',*['/r:'+str(x) for x in refs]]
    if test_updates:
        args.append('/define:UPDATE_TEST')
    if payload is not None:
        args.extend(['/define:PORTABLE','/resource:'+str(payload)+',PokePulse.html,private'])
    subprocess.run([*args,str(root/'PokePulse.cs'),str(root/'AppUpdates.cs'),str(root/'PackageInstaller.cs'),str(root/'DiscordPresence.cs'),str(root/'BattleCapture.cs'),str(root/'AutoLaunch.cs')],cwd=root,check=True,timeout=90)
    return exe
