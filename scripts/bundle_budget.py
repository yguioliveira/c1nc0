"""Conservative installed-package budget, including models; fail before deploy."""
import site
from pathlib import Path
root=Path(__file__).resolve().parents[1]
paths=[root/'models',*(Path(p) for p in site.getsitepackages())]
files={file.resolve() for path in paths if path.exists() for file in path.rglob('*') if file.is_file()}
size=sum(file.stat().st_size for file in files)
print(f'Conservative installed package + model size: {size/1024/1024:.1f} MiB')
if size>480*1024*1024:
    raise SystemExit('Review bundle size before deploying (500 MB Vercel Python limit).')
