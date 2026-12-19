"""Build the portable Windows package from the existing V2.2.1 release."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
from launcher import compile_windows
import struct
import subprocess
import tempfile
import time

root = Path(__file__).resolve().parent
out = root / "dist"
payload = out / "PokePulse.html"
archive = out / "PokePulse-Portable.zip"
with ZipFile(out / "PokePulse-Windows.zip") as z:
    assert z.read("PokePulse.html") == payload.read_bytes()
    assert z.read("source/PokePulse.cs") == (root / "PokePulse.cs").read_bytes()
    assert z.read("PokePulse-Labels.zip") == (out / "PokePulse-Labels.zip").read_bytes()
    lens = z.read("WikiLens.exe")
sha = hashlib.sha256(payload.read_bytes()).hexdigest().upper()
with tempfile.TemporaryDirectory(dir=root,prefix='package-') as d:
    ico=(root/'PokePulse.ico').read_bytes()
    assert struct.unpack_from('<HHH',ico)==(0,1,10)
    exe=compile_windows(Path(d),payload)
    assert exe.read_bytes()[:2]==b'MZ' and payload.read_bytes() in exe.read_bytes()
    binary=exe.read_bytes()
    for entry in range(10):
        length,start=struct.unpack_from('<II',ico,6+16*entry+8)
        assert ico[start:start+length] in binary
    assert ico[start:start+length]==(root/'PokePulse-discord.png').read_bytes()
    print("Verified all ten icon resources and the Discord PNG")
    with ZipFile(archive,'w',compression=ZIP_DEFLATED,compresslevel=7) as z:
        z.write(exe,'PokePulse.exe')
        z.write(root/'Portable-readme.txt','Readme.txt')
        z.write(root/'README.md','README.md')
        z.write(root/'CHANGELOG.md','CHANGELOG.md')
        z.writestr('Optional/WikiLens.exe',lens)
        z.write(out/'PokePulse-Labels.zip','Optional/PokePulse-Labels.zip')
with ZipFile(archive) as z:
    assert z.testzip() is None and len(set(z.namelist()))==6
    for name in ('README.md','CHANGELOG.md'):
        assert z.read(name)==(root/name).read_bytes()
    assert b'What is WikiLens?' in z.read('README.md')
    with tempfile.TemporaryDirectory(dir=root,prefix='extract test ') as d:
        z.extractall(d)
        extracted=Path(d)
        assert not list(extracted.rglob('*.html'))
        def check(f,flag):
            proc=subprocess.run([str(f),flag],cwd=d,timeout=40,creationflags=subprocess.CREATE_NO_WINDOW,check=True)
            print(f.name,flag,'exit',proc.returncode)
        check(extracted/'PokePulse.exe','--check-page')
        check(extracted/'PokePulse.exe','--check-startup')
        check(extracted/'Optional/WikiLens.exe','--check')
        with ZipFile(extracted/'Optional/PokePulse-Labels.zip') as labels:
            assert labels.testzip() is None and len(labels.namelist())==76
        with tempfile.TemporaryDirectory(dir=root,prefix='exe only ') as isolated:
            single=Path(isolated)/'PokePulse.exe'
            single.write_bytes(z.read('PokePulse.exe'))
            assert list(Path(isolated).iterdir())==[single]
            check(single,'--check-page')
            check(single,'--check-updates')
            check(single,'--check-discord')
            # Windows may briefly keep the completed test process's image mapped.
            for attempt in range(40):
                try:
                    single.unlink(missing_ok=True)
                    break
                except PermissionError:
                    if attempt==39: raise
                    time.sleep(.15)
    print(z.namelist())
print('Embedded HTML SHA256',sha)
print(archive,archive.stat().st_size)
