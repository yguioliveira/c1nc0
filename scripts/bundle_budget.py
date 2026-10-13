"""Installed runtime dependency closure + models, excluding bytecode as in Vercel."""
from importlib.metadata import distribution
from pathlib import Path
root=Path(__file__).resolve().parents[1]
files={file.resolve() for file in (root/'models').rglob('*') if file.is_file()}
for line in (root/'requirements-lock.txt').read_text(encoding='utf-8').splitlines():
    if not line or line.startswith('#'):
        continue
    name,version=line.split('==')
    package=distribution(name)
    if package.version!=version:
        raise SystemExit('Runtime package version mismatch: '+name)
    for item in package.files or []:
        file=Path(package.locate_file(item))
        if file.suffix=='.pyc' or '__pycache__' in file.parts:
            continue
        if file.is_file():
            files.add(file.resolve())
size=sum(file.stat().st_size for file in files)
print(f'Runtime package files + model size, without bytecode: {size/1024/1024:.1f} MiB')
if size>470*1024*1024:
    raise SystemExit('Review bundle size before deploying (500 MB Vercel Python limit).')
