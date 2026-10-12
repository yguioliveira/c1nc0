"""Must pass on Linux CI before deployment; Windows policy may block spaCy."""
from ml.feature_extractor import calcular_features_url

def test_portuguese_pipeline():
    article={'titulo':'Pesquisa brasileira','texto':'Pesquisadores brasileiros apresentaram resultados de um estudo sobre a qualidade da água. O relatório descreve os métodos e os limites da pesquisa.'}
    features=calcular_features_url(article)
    assert len(features)==19
    assert features['num_verbos']>0
    assert features['num_substantivos']>0
    assert features['num_palavras']>20

def test_real_text_analysis_end_to_end():
    from app import app
    response=app.test_client().post('/api/analyze',json={'mode':'text','title':'Pesquisa brasileira','text':'Pesquisadores brasileiros apresentaram resultados de um estudo sobre a qualidade da água. O relatório descreve os métodos e os limites da pesquisa.'})
    assert response.status_code==200,response.text
    assert len(response.json['technical'])==19
    assert response.json['predictions']['gaussian'] in ('fake','true')
    assert response.json['predictions']['multinomial'] in ('fake','true')
