"""Exercise Windows and Portable package updates in temporary installations."""

from hashlib import sha256
from io import BytesIO
from pathlib import Path
import re
import runpy
import json
import time
from shutil import copy2
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from launcher import compile_windows


ROOT = Path(__file__).resolve().parent
NEXT_TAG = 'V4.12.3'
EXE = 'PokePulse.exe'
PAGE = 'PokePulse.html'
LENS = 'WikiLens.exe'
LABELS = 'PokePulse-Labels.zip'


def page(tag):
    return f'<!doctype html><title>PokePulse {tag} · PokeMMO companion</title>'.encode()


def labels(version):
    output = BytesIO()
    with ZipFile(output, 'w', compression=ZIP_DEFLATED) as archive:
        archive.writestr('info.xml', f'<resource name="PokePulse Starter Labels" author="PokePulse" version="{version}"/>')
    return output.getvalue()


def change_version(path, pattern, replacement, expected_count=1):
    source = path.read_text(encoding='utf8')
    source, count = re.subn(pattern, replacement, source)
    if count != expected_count:
        raise AssertionError(f'{path.name}: expected {expected_count} version fields, found {count}')
    path.write_text(source, encoding='utf8')


def build_launchers(work):
    future_source = work / 'future source'
    future_source.mkdir()
    for source in [*ROOT.glob('*.cs'), ROOT / 'PokePulse.ico', ROOT / 'launcher.py', ROOT / 'presence-catalog.json']:
        copy2(source, future_source / source.name)

    title_pattern = r'AssemblyTitle\("PokePulse (V[0-9.]+)"\)'
    current_tag = re.search(title_pattern, (ROOT / 'PokePulse.cs').read_text(encoding='utf8'))[1]
    change_version(future_source / 'PokePulse.cs', title_pattern, f'AssemblyTitle("PokePulse {NEXT_TAG}")')
    change_version(
        future_source / 'PokePulse.cs',
        r'(Assembly(?:File)?Version\(")[0-9.]+("\))',
        rf'\g<1>{NEXT_TAG[1:]}.0\2',
        expected_count=2,
    )
    change_version(
        future_source / 'AppUpdates.cs',
        r'Bundled\s*=\s*new Version\([0-9,\s]+\)',
        f'Bundled=new Version({NEXT_TAG[1:].replace(".", ",")})',
    )
    compile_future = runpy.run_path(str(future_source / 'launcher.py'))['compile_windows']

    binaries = {}
    for tag, compiler, test_updates in [(current_tag, compile_windows, True), (NEXT_TAG, compile_future, True)]:
        for edition in ('windows', 'portable'):
            directory = work / f'{tag} {edition}'
            directory.mkdir()
            payload = None
            if edition == 'portable':
                payload = directory / PAGE
                payload.write_bytes(page(tag))
            binaries[tag, edition] = compiler(directory, payload, test_updates=test_updates).read_bytes()
    return current_tag, binaries


def release_entries(tag, edition, binaries):
    entries = {EXE: binaries[tag, edition]}
    optional = 'Optional/' if edition == 'portable' else ''
    if edition == 'windows':
        entries[PAGE] = page(tag)
    entries[optional + LENS] = binaries[tag, 'windows']
    entries[optional + LABELS] = labels(tag)
    return entries


def archive_docs(edition):
    docs = {'README.md': b'Release readme', 'CHANGELOG.md': b'Release changelog'}
    if edition == 'portable':
        docs['Readme.txt'] = b'Release portable notes'
    else:
        docs['Start-here.md'] = b'Release instructions'
        docs['source/PokePulse.cs'] = b'Release source'
        docs['source/data.gz'] = b'Release data'
    return docs


def local_files(edition):
    files = {name: b'Local copy of ' + name.encode() for name in archive_docs(edition)}
    files.update({
        'backups/PokePulse.exe': b'Existing backup',
        'config/settings.json': b'{"theme":"custom"}',
        'data/local.txt': b'Local data',
    })
    return files


def write_installation(directory, files):
    directory.mkdir()
    for name, content in files.items():
        path = directory / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)


def write_package(path, files):
    with ZipFile(path, 'w', compression=ZIP_DEFLATED) as archive:
        for name, content in files.items():
            archive.writestr(name, content)
    return path


def verify_installation(directory, expected, previous_launcher=None):
    actual = {entry.relative_to(directory).as_posix(): entry.read_bytes()
              for entry in directory.rglob('*') if entry.is_file()}
    if previous_launcher is not None:
        # Windows keeps the original image mapped until the updating launcher exits.
        previous = [name for name in actual if re.fullmatch(r'\.pokepulse-[a-f0-9]{32}\.previous', name)]
        if previous and (len(previous) != 1 or actual.pop(previous[0]) != previous_launcher):
            raise AssertionError(f'{directory.name}: previous launcher backup is missing or incorrect')
    missing = sorted(expected.keys() - actual.keys())
    extra = sorted(actual.keys() - expected.keys())
    changed = sorted(name for name in actual.keys() & expected.keys() if actual[name] != expected[name])
    expected_dirs = {parent.as_posix() for name in expected for parent in Path(name).parents if parent != Path('.')}
    actual_dirs = {entry.relative_to(directory).as_posix() for entry in directory.rglob('*') if entry.is_dir()}
    if missing or extra or changed or actual_dirs != expected_dirs:
        raise AssertionError(
            f'{directory.name}: missing files {missing}, extra files {extra}, changed files {changed}, '
            f'unexpected directories {sorted(actual_dirs - expected_dirs)}'
        )


def check_transaction(directory, package, before, after, *, tag=NEXT_TAG, digest=None, fail=False, retry=False):
    write_installation(directory, before)
    if digest is None:
        digest = sha256(package.read_bytes()).hexdigest()
    arguments = [str(directory / EXE), '--test-retry' if retry else '--test-package', str(package), tag, digest]
    if fail:
        arguments.append('fail')
    result = subprocess.run(
        arguments, cwd=package.parent, timeout=60, creationflags=subprocess.CREATE_NO_WINDOW,
        stderr=subprocess.PIPE,
    )
    if (result.returncode == 0) != (after is not None):
        detail = result.stderr.decode(errors='replace').strip()
        raise AssertionError(f'{directory.name}: unexpected updater exit {result.returncode}\n{detail}')
    if after is None:
        verify_installation(directory, before)
    else:
        verify_installation(directory, after, previous_launcher=before[EXE])
    print(f'Passed {directory.name}')


def check_handoff(directory, package, before, after, edition):
    write_installation(directory, before)
    digest = sha256(package.read_bytes()).hexdigest()
    subprocess.run([str(directory / EXE), '--test-handoff', str(package), NEXT_TAG, digest],
                   cwd=package.parent, timeout=45, creationflags=subprocess.CREATE_NO_WINDOW, check=True)
    marker = directory / 'handoff-test.json'
    deadline = time.monotonic() + 14
    while not marker.is_file() and time.monotonic() < deadline:
        time.sleep(.1)
    if not marker.is_file():
        raise AssertionError('New launcher did not complete the handoff')
    result = json.loads(marker.read_text(encoding='utf8'))
    assert result == dict(edition=edition, version=NEXT_TAG, status='idle')
    verify_installation(directory, after | {marker.name: marker.read_bytes()})
    print(f'Passed {edition} executable handoff, endpoint and old image cleanup')


def check_packages(work):
    current_tag, binaries = build_launchers(work)
    packages = work / 'downloads and working directory'
    packages.mkdir()

    for edition in ('windows', 'portable'):
        current = release_entries(current_tag, edition, binaries)
        future = release_entries(NEXT_TAG, edition, binaries)
        docs = archive_docs(edition)
        archive = write_package(packages / f'{edition}.zip', future | docs)
        before = local_files(edition) | current
        check_handoff(work / f'{edition} handoff', archive, before, before | future, edition)
        traversal = write_package(packages / f'{edition} unsafe.zip', future | {'../extra.txt': b'not a safe path'})
        check_transaction(work / f'{edition} unsafe archive', traversal, before, None)
        check_transaction(work / f'{edition} with optional files', archive, before, before | future)
        base = {EXE} if edition == 'portable' else {EXE, PAGE}
        check_transaction(
            work / f'{edition} without optional files', archive,
            {name: current[name] for name in base}, {name: future[name] for name in base},
        )
        partial = before.copy()
        optional_labels = 'Optional/' + LABELS if edition == 'portable' else LABELS
        check_transaction(work / f'{edition} locked file and offline retry', archive, before, before | future, retry=True)
        custom = BytesIO()
        with ZipFile(custom, 'w') as mod:
            mod.writestr('info.xml', '<resource name="PokePulse Labels" author="PokePulse" description="Personal visual reference labels"/>')
            mod.writestr('personal.png', b'user data')
        original = {optional_labels: custom.getvalue()}
        check_transaction(work / f'{edition} preserve custom labels', archive, before | original, before | future | original)
        wrong = write_package(packages / f'{edition} unexpected labels.zip', future | original)
        check_transaction(work / f'{edition} reject non-starter release labels', wrong, before, None)
        del partial[optional_labels]
        check_transaction(
            work / f'{edition} without labels', archive, partial,
            partial | {name: content for name, content in future.items() if name in partial},
        )
        check_transaction(work / f'{edition} bad digest', archive, before, None, digest='0' * 64)
        same_version = write_package(packages / f'{edition} current.zip', current | docs)
        check_transaction(work / f'{edition} current tag', same_version, before, None, tag=current_tag)
        check_transaction(work / f'{edition} invalid tag', archive, before, None, tag=NEXT_TAG + '-beta')

        mismatched = write_package(packages / f'{edition} version mismatch.zip', future | {EXE: current[EXE]})
        check_transaction(work / f'{edition} mismatched launcher version', mismatched, before, None)

        other = 'windows' if edition == 'portable' else 'portable'
        mixed = write_package(packages / f'{edition} wrong edition.zip', future | {EXE: binaries[NEXT_TAG, other]})
        check_transaction(work / f'{edition} wrong launcher edition', mixed, before, None)

        # Two different spellings cannot identify distinct Windows destination files.
        ambiguous = write_package(packages / f'{edition} ambiguous.zip', future | {'POKEPULSE.EXE': current[EXE]})
        check_transaction(work / f'{edition} ambiguous managed filename', ambiguous, before, None)

        damaged = packages / f'{edition} truncated.zip'
        contents = archive.read_bytes()
        damaged.write_bytes(contents[:len(contents) // 2])
        check_transaction(work / f'{edition} truncated zip', damaged, before, None)
        check_transaction(work / f'{edition} forced rollback', archive, before, None, fail=True)


if __name__ == '__main__':
    if sys.platform != 'win32':
        raise SystemExit('Windows is required to compile and run the package update checks.')
    with TemporaryDirectory(prefix='package-check-', dir=Path.cwd()) as temporary:
        check_packages(Path(temporary))
