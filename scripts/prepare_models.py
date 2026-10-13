"""Materialize the exact Challenge models from an immutable public source."""
import hashlib
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / 'backend/models'
manifest = json.loads((MODELS / 'integrity.json').read_text(encoding='utf-8'))


def verified(data, spec):
    return len(data) == spec['bytes'] and hashlib.sha256(data).hexdigest() == spec['sha256']


def main():
    for name, spec in manifest['files'].items():
        target = MODELS / name
        if target.is_file() and verified(target.read_bytes(), spec):
            continue
        url = f"https://raw.githubusercontent.com/{manifest['source_repository']}/{manifest['source_commit']}/{spec['source_path']}"
        with urllib.request.urlopen(url, timeout=30) as response:
            data = response.read(spec['bytes'] + 1)
        if not verified(data, spec):
            raise RuntimeError(f'Model integrity failed: {name}')
        temp = target.with_suffix('.part')
        temp.write_bytes(data)
        temp.replace(target)
    print('Three Challenge models verified')


if __name__ == '__main__':
    main()
