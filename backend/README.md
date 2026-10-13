# Backend C1NC0

## Modelo usado pelo site

A API carrega os artefatos Naive Bayes já treinados em `backend/models/`; iniciar o site não executa treinamento. São usadas duas leituras da notícia:

- `multinomial_nb.joblib` e `tfidf_vectorizer.joblib`: comparam o título e o texto da matéria com os padrões de texto aprendidos.
- `gaussian_nb_pipeline.joblib`: observa 19 características de estrutura e linguagem da página. A implementação atual usa características extraídas diretamente do texto e dos links, sem exigir spaCy.

A leitura atual do texto e das características da página funciona sem spaCy. `requirements-page-analysis.txt` é um extra opcional para as rotinas de NLP legadas; não é necessário ao deploy atual.

`model_metadata.json` acompanha os artefatos. O painel apresenta as classes como padrões encontrados no conjunto de notícias, não como confirmação factual. A avaliação do notebook registra possível sobreposição de conteúdos entre exemplos, então os resultados devem ser interpretados como experimentais.

Os arquivos `.joblib` são baixados e verificados por `python scripts/prepare_models.py`. Preserve `integrity.json` e `model_metadata.json`. O pacote `pt_core_news_sm` não acompanha este repositório e não é necessário ao fluxo atual. Os artefatos vieram de `ResidenciaIA-feature-c1nc0-etapa-a-interface-web-v1.zip`.

## Instalação e execução

Na raiz do projeto, no PowerShell:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
python scripts/prepare_models.py
npm.cmd ci
npm.cmd run dev
```

Para instalar as rotinas legadas opcionais, execute também `.\.venv\Scripts\python.exe -m pip install -r backend\requirements-page-analysis.txt`. O script inicia a API em uma porta livre entre 8000 e 8010 e o Vite em `http://127.0.0.1:5173`.

As versões de scikit-learn e joblib em `requirements.txt` correspondem às usadas para empacotar os modelos. Se já houver uma `.venv` com versões diferentes, atualize as dependências antes de iniciar a API.

## Feedback e Supabase

O formulário grava respostas na tabela `public.site_feedback`, com RLS habilitado e apenas inserção anônima liberada. A configuração está em `supabase/feedback.sql`; instruções de conexão estão em `supabase/README.md`.
