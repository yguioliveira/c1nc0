import json
import subprocess
import sys
from unittest.mock import patch
from app import app
from ml.article_extractor import parse_article
from ml.observations import build_observations


def test_fast_path_does_not_load_models_or_nlp():
    code = "import sys; from app import app; r=app.test_client().post('/api/observe',json={'mode':'text','text':'Mensagem curta para conferir.'}); assert r.status_code==200; assert not ({'numpy','sklearn','spacy','joblib'} & set(sys.modules))"
    subprocess.run([sys.executable, '-c', code], check=True, timeout=20)


def test_observe_short_text_keeps_metadata_unknown():
    with patch('app.infer', side_effect=AssertionError('model must not run')):
        response = app.test_client().post('/api/observe', json={'mode':'text','text':'Aulas suspensas amanhã.'})
    assert response.status_code == 200
    assert all(o['status'] == 'unknown' for o in response.json['observations'])
    assert response.json['coverage']['limited']
    assert response.json['experimental_input']['qtd_links_externos'] is None
    assert 'predictions' not in response.json
    assert response.headers['Cache-Control'] == 'no-store'


def test_url_sparse_content_still_provides_guide():
    with patch('app.coletar_noticia', return_value={'texto':'','titulo':'Uma notícia','dominio':'example.com'}) as collect:
        response=app.test_client().post('/api/observe',json={'mode':'url','url':'https://example.com/news'})
    collect.assert_called_once_with('https://example.com/news',focused=True)
    assert response.status_code==200
    assert response.json['coverage']['words']==0
    assert response.json['coverage']['limited']


def test_focused_parser_excludes_navigation_and_preserves_legacy():
    html='<title>Pesquisa</title><meta name="author" content="Ana"><nav><p>Notícias e publicidade que não fazem parte da matéria publicada.</p><a href="https://ad.example">Ad</a></nav><article><p>Uma pesquisa apresentou resultados e limitações que precisam ser lidos.</p><a href="https://study.example/doc">Estudo</a></article>'
    focused=parse_article(html,'https://example.com/news',focused=True)
    legacy=parse_article(html,'https://example.com/news')
    assert focused['links_externos']==['https://study.example/doc']
    assert focused['reference_scope']=='article'
    assert 'publicidade' not in focused['texto']
    assert 'publicidade' in legacy['texto']
    assert legacy['qtd_links_externos']==2
    assert focused['autor']=='Ana'


def test_observation_links_are_data_and_safe_to_open():
    article={'titulo':'<script>alert(1)</script>','texto':'Texto de exemplo','links_externos':['javascript:alert(1)','https://127.0.0.1','https://localhost/','https://user:pass@example.com','https://study.example/doc','https://study.example/doc']}
    result=build_observations(article,'url')
    assert result['title']==article['titulo']
    assert result['references']==[{'url':'https://study.example/doc','domain':'study.example'}]
    assert 'probability' not in json.dumps(result)


def test_experimental_never_fetches_and_counts_are_not_invented():
    payload={'titulo':'Teste','texto':'Uma mensagem longa o suficiente para verificar o contrato da análise opcional. '*3,'url':'https://127.0.0.1','qtd_links_externos':True,'qtd_dominios_externos':-1}
    with patch('app.coletar_noticia',side_effect=AssertionError('no fetch')),patch('app.experimental_result',return_value={'technical':[],'predictions':{}}) as calculate:
        response=app.test_client().post('/api/experimental',json=payload)
    assert response.status_code==200
    article=calculate.call_args.args[0]
    assert 'url' not in article
    assert article['qtd_links_externos'] is None
    assert article['qtd_dominios_externos'] is None


def test_experimental_failure_does_not_break_observation():
    client=app.test_client()
    with patch('app.experimental_result',side_effect=RuntimeError('SECRET')):
        response=client.post('/api/experimental',json={'texto':'Mensagem de exemplo. '*10})
    assert response.status_code==503 and 'SECRET' not in response.text
    assert client.post('/api/observe',json={'mode':'text','text':'Aulas suspensas amanhã.'}).status_code==200


def test_fast_api_validation_and_ssrf():
    client=app.test_client()
    for payload in [[],{'mode':'other'},{'mode':'text','text':123},{'mode':'text','text':'x'*30001}]:
        assert client.post('/api/observe',json=payload).status_code==400
    assert client.post('/api/observe',json={'mode':'url','url':'https://127.0.0.1'}).status_code==422
    assert client.post('/api/experimental',json={'texto':'short'}).status_code==422
