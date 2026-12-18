"""Compile the same source as a portable or external-page Windows launcher."""
from pathlib import Path
import os
import subprocess

def compile_windows(destination, payload=None):
    root=Path(__file__).resolve().parent
    win=Path(os.environ['WINDIR'])
    fw=win/'Microsoft.NET/Framework64/v4.0.30319'
    metadata=win/'System32/WinMetadata'
    exe=destination/'Project065.exe'
    refs=[fw/(name+'.dll') for name in ('System.Runtime','System.Runtime.InteropServices.WindowsRuntime','System.Runtime.WindowsRuntime','System.Threading.Tasks')]
    refs.extend(metadata/('Windows.'+name+'.winmd') for name in ('Media','Foundation','Graphics','Storage','Globalization'))
    args=[str(fw/'csc.exe'),'/nologo','/target:winexe','/platform:anycpu','/optimize+','/debug-','/codepage:65001',
          '/out:'+str(exe),'/win32icon:'+str(root/'Project065.ico'),
          '/r:System.Web.Extensions.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',*['/r:'+str(x) for x in refs]]
    if payload is not None:
        args.extend(['/define:PORTABLE','/resource:'+str(payload)+',Project065.html,private'])
    subprocess.run([*args,str(root/'Project065.cs'),str(root/'AppUpdates.cs'),str(root/'DiscordPresence.cs')],cwd=root,check=True,timeout=90)
    return exe
