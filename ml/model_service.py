"""Feature vector conversion adapted from ResidenciaIA's model_service.py."""
import math
import numpy as np
from .feature_extractor import FEATURES_META

def _valor_float(value):
    if value is None:
        return np.nan
    try:
        number = float(value)
    except (TypeError, ValueError):
        return np.nan
    return number if math.isfinite(number) else np.nan

def _vetor_features(features):
    return np.asarray([[_valor_float(features.get(key)) for key in FEATURES_META]], dtype=float)
