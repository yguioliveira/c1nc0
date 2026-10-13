"""Run with audited upstream checkout to persist original inference golden cases."""
import importlib.util
import json
import sys
import types
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
upstream=Path(sys.argv[1]).resolve()
package=types.ModuleType('upstream_ml');package.__path__=[str(upstream/'ml')]
sys.modules['upstream_ml']=package
# Feature names are static; avoid importing spaCy during classifier-only validation.
feature_module=types.ModuleType('upstream_ml.feature_extractor')
sys.path.insert(0,str(ROOT))
from ml.feature_extractor import FEATURES_META,NOMES_FEATURES
feature_module.FEATURES_META=FEATURES_META;feature_module.NOMES_FEATURES=NOMES_FEATURES
sys.modules['upstream_ml.feature_extractor']=feature_module
spec=importlib.util.spec_from_file_location('upstream_ml.model_service',upstream/'ml/model_service.py')
service=importlib.util.module_from_spec(spec);spec.loader.exec_module(service)
cases=[]
for index,text in enumerate([
    'Pesquisadores publicaram um estudo sobre a água. O relatório descreve os métodos e os limites dos resultados.',
    'URGENTE! Compartilhe agora esta notícia extraordinária. Uma descoberta surpreendente promete mudar tudo amanhã!',
    'A prefeitura informou que a reunião será na terça-feira. A ata e os documentos estão disponíveis no portal oficial.',
    '',
]):
    features={name:float((i+1)*(index+1)) for i,name in enumerate(FEATURES_META)}
    if index in (0,2): features['percentual_erros_ortograficos']=None
    if index==3: features={name:None for name in FEATURES_META}
    article={'titulo':['Pesquisa','URGENTE','Reunião',''][index],'texto':text}
    result=service.analisar_com_modelos(article,features)
    cases.append({'article':article,'features':features,'predictions':{'gaussian':result['gaussian']['classe_associada'],'multinomial':result['multinomial']['classe_associada'],'agree':result['modelos_concordaram']}})
(ROOT/'tests/parity_cases.json').write_text(json.dumps(cases,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Saved',len(cases),'upstream inference cases; fixed features, not NLP extraction.')
