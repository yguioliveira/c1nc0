"""Only trusted, hash-checked project artifacts may be deserialized."""
from functools import lru_cache
from hashlib import sha256
from pathlib import Path
import json
import warnings
import joblib
from sklearn.exceptions import InconsistentVersionWarning
from .model_service import _vetor_features

ROOT = Path(__file__).resolve().parents[1]

@lru_cache(maxsize=1)
def models():
    manifest = json.loads((ROOT / "models/training_manifest.json").read_text(encoding="utf-8"))
    names = ("gaussian_nb_pipeline.joblib", "tfidf_vectorizer.joblib", "multinomial_nb.joblib")
    for name in names:
        path = ROOT / "models" / name
        expected = manifest["arquivos"]["models/" + name]["sha256"]
        if sha256(path.read_bytes()).hexdigest() != expected:
            raise RuntimeError("Model integrity check failed")
    with warnings.catch_warnings():
        warnings.simplefilter("error", InconsistentVersionWarning)
        return tuple(joblib.load(ROOT / "models" / name) for name in names)

def infer(article, features):
    gaussian, vectorizer, multinomial = models()
    vector = _vetor_features(features)
    steps = gaussian.named_steps
    structural = str(steps["nb"].predict(steps["scaler"].transform(steps["imputer"].transform(vector)))[0])
    text = f"{article.get('titulo', '')} {article.get('texto', '')}".strip()
    lexical = str(multinomial.predict(vectorizer.transform([text]))[0])
    return {"gaussian": structural, "multinomial": lexical, "agree": structural == lexical}
