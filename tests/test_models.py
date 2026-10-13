import json
from hashlib import sha256
from pathlib import Path
import numpy as np
from ml.inference import models,infer
from ml.feature_extractor import calcular_features_url,FEATURES_META

ROOT=Path(__file__).resolve().parents[1]

def test_hashes():
    manifest=json.loads((ROOT/'models/training_manifest.json').read_text(encoding='utf-8'))
    for name in ['gaussian_nb_pipeline.joblib','tfidf_vectorizer.joblib','multinomial_nb.joblib']:
        assert sha256((ROOT/'models'/name).read_bytes()).hexdigest()==manifest['arquivos']['models/'+name]['sha256']
    integrity=json.loads((ROOT/'models/integrity.json').read_text(encoding='utf-8'))
    for name,expected in integrity.items():
        assert sha256((ROOT/name).read_bytes()).hexdigest()==expected['sha256']

def test_upstream_golden_parity():
    cases=json.loads((ROOT/'tests/parity_cases.json').read_text(encoding='utf-8'))
    for case in cases:
        features=case['features']
        assert infer(case['article'],features)==case['predictions']

def test_model_shape_and_classes():
    gaussian,vectorizer,multinomial=models()
    assert gaussian.named_steps['nb'].n_features_in_==19==len(FEATURES_META)
    assert len(vectorizer.vocabulary_)==100000
    assert list(multinomial.classes_)==['fake','true']
