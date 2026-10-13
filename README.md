# C1NC0

Aplicação React 19 + Vite 6 + TypeScript com API FastAPI e modelos Naive Bayes já treinados. O frontend chama `/api/analyze` no mesmo domínio. O feedback usa Supabase, opcionalmente.

## Ambiente local (Windows / PowerShell)

Use Node.js 24 e Python 3.12 (as versões do deploy).

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
python scripts/prepare_models.py
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

A API inicia entre as portas 8000 e 8010; o Vite mostra seu endereço no terminal. Preencha `.env.local` apenas se quiser habilitar o feedback. Variáveis `VITE_*` são públicas e entram no bundle: nunca use chave Supabase `service_role` ou secret key.

`C1NC0_API_TARGET` é uma variável do processo que executa o Vite, usada ao iniciar a API separadamente. `npm run dev` a define automaticamente. `C1NC0_ALLOWED_ORIGINS` é uma variável do processo Python; para origens adicionais no desenvolvimento, defina `$env:C1NC0_ALLOWED_ORIGINS` antes de iniciar a API. O arquivo `.env.local` é carregado pelo Vite, não pelo backend.

O build usa o carregador nativo de configuração do Vite (`--configLoader native`), suportado pelo Node.js 24 para carregar `vite.config.ts` diretamente. Isso evita a etapa de empacotamento da configuração que foi bloqueada pelo ambiente restrito de validação.

## Verificações

```powershell
npm.cmd run typecheck
npm.cmd run build
.\.venv\Scripts\python.exe -m pip check
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v
```

`npm run preview` serve somente o frontend compilado. Para testar frontend e API juntos após o build:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Abra `http://127.0.0.1:8000` e `http://127.0.0.1:8000/api/health`.

## Deploy na Vercel

1. Importe o repositório `yguioliveira/c1nc0` na conta/equipe correta.
2. Use a raiz do repositório como Root Directory e **FastAPI** como Framework Preset. Não selecione Vite: o mesmo projeto deve servir a API e o frontend.
3. Mantenha o Build Command definido em `vercel.json`: `python scripts/prepare_models.py && npm ci && npm run build`. Não configure Output Directory como `dist`; deixe o padrão do preset FastAPI. O backend monta `dist` e a Vercel reconhece os arquivos estáticos.
4. Use Node.js 24.x. Python 3.12 está definido em `pyproject.toml`; o entrypoint é `backend.app:app`. Os três modelos do Challenge são materializados no build, com SHA-256 e tamanho conferidos, a partir do commit público fixado do grupo. Os binários não são versionados; entram no pacote da função após o download verificado.
5. Para feedback, execute `supabase/feedback.sql` no projeto Supabase correto e configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` nas variáveis da Vercel para os ambientes desejados. A alternativa legada é `VITE_SUPABASE_ANON_KEY`. Sem essas variáveis o feedback fica desabilitado. Mudanças exigem novo build.
6. `C1NC0_ALLOWED_ORIGINS` só é necessário se um frontend em outro domínio chamar a API. Informe origens separadas por vírgula, sem barra final. No mesmo domínio nenhuma configuração adicional é necessária.
7. Após publicar, verifique `/`, um arquivo em `/assets/`, `/api/health` (model_ready e page_reading_ready devem estar true), a análise de uma notícia pública e o feedback, se configurado.

O build local não valida o empacotamento Linux da Vercel, a conta/equipe, cotas ou permissões do Supabase. Confira os logs do primeiro deploy e o funcionamento da análise em produção. A função tem duração máxima configurada de 60 segundos; a interface aguarda até 30 segundos. Sites externos podem bloquear a leitura automática.

Referência: https://vercel.com/docs/frameworks/backend/fastapi

## Commit e envio

Revise `git status` e `git diff` antes de commitar. Arquivos de ambiente, dependências, ambiente Python, build e metadados locais da Vercel ficam ignorados. `.env.example` é o único exemplo público. Preserve o manifesto backend/models/integrity.json e a preparação dos modelos no build.

Confira `git remote -v`: o destino solicitado é `https://github.com/yguioliveira/c1nc0.git`. O remoto antigo pode ser mantido como `previous-origin`. Antes de enviar, confirme a conta autenticada, o destino e a branch. O push pode acionar deploy automático em projetos já conectados.

```powershell
git status
git diff --check
git log -1 --oneline
git remote -v
# Depois de revisar o commit e autorizar o envio:
git push -u origin main
```

Se o remoto já tiver histórico, faça fetch e compare antes de enviar. Não use force push.

## Base e leitura dos resultados

Esta versão usa `yguioliveira/Challenge`, commit `3fe28f888685313258b569c150df82294adcd8a9`, como base, por solicitação do usuário. O destino das alterações é `yguioliveira/c1nc0`. O histórico anterior continua no Git; a aplicação Flask anterior foi substituída por React/Vite + FastAPI.

Textos de leitura usam aproximadamente 17–20 px, e cartões ficam empilhados no celular. Autoria e data são pistas declaradas pela página. As medidas escolhidas para a leitura principal são referências externas, coincidência de palavras do título e quantidade de conteúdo capturado. Cada uma apresenta limite e ação prática. As 19 medidas e rótulos dos modelos ficam opcionais. Não há gráfico de probabilidade de veracidade nem votação por feature na tela principal. A checklist mostra a primeira etapa ainda não conferida; completá-la não confirma os fatos.

O globo decorativo agora carrega separadamente: bundle inicial de aproximadamente 394 KB (125 KB gzip), contra 877 KB (247 KB gzip) na base. Essa medição não promete tempo de produção. O coletor HTTPS fixa o IP validado e limita a coleta a 2 MB, com orçamento de 10 s e timeout por operação de 4 s; DNS pode exceder o orçamento e cancelamento no cliente não necessariamente interrompe o servidor. O estado de espera não simula fases concluídas.

As contagens linguísticas não disponíveis continuam ausentes e são imputadas pelo pipeline herdado; não houve treinamento ou alteração de pesos. Os três blobs são exatamente os do Challenge e da origem pública do grupo. O manifesto documenta hashes e versões de origem. Ainda há limites experimentais e possível sobreposição de conteúdos na avaliação do modelo. Uma classe do treinamento não é confirmação dos fatos.

Validação local: build/TypeScript aprovados e 9 testes de API, modelos reais e coleta segura passaram. Navegador conferido em 320 px, com respostas e checklist. Não há certificação WCAG nem testes com usuários reais nesta etapa. Nenhum deploy foi executado.
