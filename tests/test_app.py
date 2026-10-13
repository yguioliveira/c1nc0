from unittest.mock import patch
from app import app
from ml.feature_extractor import FEATURES_META

def stub_features(article):
    result={key:0 for key in FEATURES_META}
    result.update(qtd_links_externos=None,qtd_dominios_externos=None,percentual_erros_ortograficos=float('nan'))
    return result

def test_home_and_headers():
    response=app.test_client().get('/')
    assert response.status_code==200
    assert 'frame-ancestors' in response.headers['Content-Security-Policy']
    assert 'lang="pt-BR"' in response.text

def test_validation():
    client=app.test_client()
    for payload in [None,[],{'mode':'bad'},{'mode':'text','text':123}]:
        assert client.post('/api/analyze',json=payload).status_code==400
    assert client.post('/api/analyze',json={'mode':'text','text':'curto'}).status_code==422
    assert client.post('/api/analyze',json={'mode':'url','url':'https://127.0.0.1'}).status_code==422
    assert client.post('/api/analyze',json={'mode':'text','text':'x'*130000}).status_code==413

def test_text_analysis_missing_metadata_and_no_truth_probability():
    with patch('app.calcular_features_url',side_effect=stub_features):
        response=app.test_client().post('/api/analyze',json={'mode':'text','text':'Pesquisadores brasileiros apresentaram resultados de um estudo sobre a qualidade da água. O relatório detalha os métodos e limites da pesquisa.'})
    assert response.status_code==200, response.text
    data=response.json
    assert len(data['technical'])==19
    assert data['observations'][2]['value']=='Não verificadas'
    assert data['technical'][0]['value'] is None
    assert data['technical'][15]['value'] is None
    assert set(data['predictions'])=={'gaussian','multinomial','agree'}
    assert 'probabilidade de veracidade' in data['warning']
    assert response.headers['Cache-Control']=='no-store'

def test_content_is_data():
    payload={'mode':'text','title':'<script>alert(1)</script>','text':'Um texto de exemplo para análise. '*8}
    with patch('app.calcular_features_url',side_effect=stub_features):
        response=app.test_client().post('/api/analyze',json=payload)
    assert response.status_code==200
    assert response.json['title']==payload['title']

def test_error_does_not_expose_internals():
    with patch('app.calcular_features_url',side_effect=stub_features),patch('app.infer',side_effect=RuntimeError('SECRET')):
        response=app.test_client().post('/api/analyze',json={'mode':'text','text':'Um texto de exemplo. '*10})
    assert response.status_code==503
    assert 'SECRET' not in response.text
