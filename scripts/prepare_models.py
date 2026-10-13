"""Materialize authorized model assets from an immutable upstream commit, then hash-check."""
from hashlib import sha256
import json
from pathlib import Path
import tempfile
from urllib.parse import quote
import requests

ROOT=Path(__file__).resolve().parents[1]
COMMIT='76889ab4de12586ae7b43a858bd90a64054cc3f0'
BASE=f'https://raw.githubusercontent.com/Marcioalexs/ResidenciaIA/{COMMIT}/c1nc0-confiabilidade/'

def prepare():
    manifest=json.loads((ROOT/'models/integrity.json').read_text(encoding='utf-8'))
    count=0
    for name,expected in manifest.items():
        relative=Path(name)
        if relative.is_absolute() or '..' in relative.parts or not name.startswith('models/'):
            raise ValueError('Invalid manifest path')
        target=ROOT/relative
        if target.exists() and sha256(target.read_bytes()).hexdigest()==expected['sha256']:
            continue
        target.parent.mkdir(parents=True,exist_ok=True)
        temporary=None
        try:
            with requests.get(BASE+quote(name,safe='/'),timeout=(10,30),stream=True) as response:
                response.raise_for_status()
                digest=sha256();size=0
                with tempfile.NamedTemporaryFile(dir=target.parent,delete=False) as output:
                    temporary=Path(output.name)
                    for chunk in response.iter_content(65536):
                        size+=len(chunk)
                        if size>expected['bytes']:
                            raise RuntimeError('Asset exceeds declared size: '+name)
                        digest.update(chunk);output.write(chunk)
            if size!=expected['bytes'] or digest.hexdigest()!=expected['sha256']:
                raise RuntimeError('Asset integrity check failed: '+name)
            temporary.replace(target);temporary=None;count+=1
        finally:
            if temporary is not None:
                temporary.unlink(missing_ok=True)
    print(f'Model assets verified; {count} downloaded from pinned upstream commit.')

if __name__=='__main__': prepare()
