import json
import re
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parent
manifest = json.loads((root / 'manifest.json').read_text(encoding='utf-8'))
name = manifest['toolpkg_id']
version = manifest['version']
if not re.fullmatch(r'[a-z][a-z0-9_.]*', name) or not re.fullmatch(r'\d+\.\d+\.\d+', version):
    raise ValueError('Invalid package id or version')

if sys.argv[1:] == ['--version-module']:
    (root / 'src/version.ts').write_text(f'export const PLUGIN_VERSION = "{version}";\n', encoding='utf-8')
    sys.exit(0)

files = ['manifest.json', 'LICENSE', 'package.json', 'package-lock.json', 'tsconfig.json', 'bundle.py']
for source in sorted((root / 'src').rglob('*.ts')):
    relative = source.relative_to(root / 'src')
    files.append('src/' + relative.as_posix())
    if not source.name.endswith('.d.ts'):
        files.append('dist/' + relative.with_suffix('.js').as_posix())
files.extend(['resources/logo.svg', 'resources/claude-avatar.png'])

output = root.parent / 'artifacts' / f'{name}-{version}.toolpkg'
output.parent.mkdir(exist_ok=True)
with ZipFile(output, 'w', compression=ZIP_DEFLATED) as archive:
    for entry in files:
        archive.write(root / entry, entry)

with ZipFile(output) as archive:
    built = json.loads(archive.read('manifest.json'))
    required = [built['main'], *(asset['path'] for asset in built['resources']), *files]
    for entry in required:
        if not archive.getinfo(entry).file_size:
            raise ValueError(f'Empty file: {entry}')
    print(f'{output} | {len(archive.namelist())} entries | {built["main"]} | {output.stat().st_size} bytes')
