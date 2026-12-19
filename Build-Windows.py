"""Build and test PokePulse V2.3 using the bundled data snapshot."""
from pathlib import Path
import os
import subprocess
import sys
from launcher import compile_windows
from zipfile import ZipFile

root = Path(__file__).resolve().parent
os.chdir(root)
if sys.platform != 'win32':
    raise SystemExit("Windows is required for the EXE. Run python build.py for HTML.")
if not __debug__ or os.environ.get('PYTHONOPTIMIZE'):
    raise SystemExit("Enable Python assertions for release checks.")

def run(*args, **options):
    return subprocess.run(args, check=True, timeout=180, **options)

run(sys.executable, 'build.py')
run('node','check-update-ui.cjs')
for test in sorted(root.glob('test-*.cjs')):
    run('node',test.name)
run('node','test-locations.cjs','dist/PokePulse.html')
report = run('node', 'checks.cjs', stdout=subprocess.PIPE).stdout
if b'All checks passed' not in report:
    raise RuntimeError("Incomplete app checks")
Path('results.txt').write_bytes(report)
sys.stdout.buffer.write(report)
with ZipFile('dist/testout.zip') as test:
    assert test.testzip() is None and test.read('info.xml') == b'test'
launcher = compile_windows(root)
run(str(launcher), '--check-game-launcher', creationflags=subprocess.CREATE_NO_WINDOW)
run(str(launcher), '--check-startup', creationflags=subprocess.CREATE_NO_WINDOW)
run(str(launcher), '--check-battle', creationflags=subprocess.CREATE_NO_WINDOW)
run(str(launcher), '--check-discord', creationflags=subprocess.CREATE_NO_WINDOW)
print('Private Discord IPC simulation and local request validation passed')
run(str(launcher), '--check-updates', creationflags=subprocess.CREATE_NO_WINDOW)
print('Release metadata, version, address and request validation passed')
run(sys.executable, 'check-packages.py')
run(str(launcher), '--check', creationflags=subprocess.CREATE_NO_WINDOW)
run(sys.executable, 'release.py')
with ZipFile('dist/PokePulse-Windows.zip') as full:
    (root / 'dist/PokePulse.exe').write_bytes(full.read('PokePulse.exe'))
run(str(root / 'dist/PokePulse.exe'), '--check-page', creationflags=subprocess.CREATE_NO_WINDOW)
run(sys.executable, 'package-portable.py')
