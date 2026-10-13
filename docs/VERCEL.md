# Preparação para Vercel — sem deploy executado

Arquitetura: uma aplicação Flask com arquivos estáticos próprios. A Vercel oferece suporte nativo a Flask e runtime Python; não é necessário hospedar spaCy no navegador nem duplicar o backend em Node.

HTML em `public/index.html`, CSS/JS/ícone em `public/static/`, servidos pela CDN da Vercel. O servidor local expõe os mesmos caminhos. Cabeçalhos de segurança também estão em `vercel.json`, porque respostas da CDN não passam pelo middleware Flask.

Documentação consultada em 12/10/2026:
- https://vercel.com/docs/frameworks/backend/flask
- https://vercel.com/docs/functions/runtimes/python
- https://scikit-learn.org/stable/model_persistence.html

`requirements.txt` contém diretamente todas as dependências fixadas, sem inclusão `-r requirements-lock.txt`. O primeiro build com Vercel CLI 62.7.0 falhou ao resolver essa inclusão antes da instalação, embora o formato seja aceito pelo pip. A lista foi expandida sem mudar versões. `requirements-lock.txt` permanece como snapshot da resolução auditada; a instalação e o orçamento de tamanho usam `requirements.txt`.

A falha foi reproduzida localmente com `discoverPythonPackage` do pacote oficial `@vercel/python-analysis` 0.14.0, usado por `@vercel/python` 23.0.0 na CLI 62.7.0. A fixture com inclusão falhou na posição 0, mesmo com o arquivo incluído presente; a fixture com a lista expandida foi convertida corretamente. Essa verificação testa a etapa de leitura do manifesto, sem executar deploy ou comprovar o build completo na plataforma.

## Antes de publicar

1. Confirmar que o CI Linux do commit a publicar passou, incluindo `tests/test_nlp.py`, integridade e orçamento do bundle. Os 32 testes passaram no Linux, inclusive análise completa; nesta máquina Windows a biblioteca nativa spaCy está bloqueada.
2. Revisar atribuição, autorização e termos dos modelos em `THIRD_PARTY.md`.
3. Quando o usuário solicitar deploy, importar o repositório privado `yguioliveira/c1nc0` na Vercel, selecionar a branch revisada e diretório raiz do projeto. Framework Flask; Python 3.12 em `.python-version`; instalar `requirements.txt`. `buildCommand` executa `python scripts/prepare_models.py`, que baixa os binários autorizados do commit original fixado e verifica os hashes. Não há build command Node ou output directory de frontend.
4. Confirmar no build o tamanho real da função. Wheels Linux descompactadas + modelos: aproximadamente 421,1 MiB antes de metadados de instalação. `installCommand` usa `pip install --no-compile` e `excludeFiles` remove bytecode, testes/docs/scripts. A instalação inicial de CI com bytecode chegou a 516 MiB; o orçamento agora mede apenas as dependências de execução sem bytecode, com margem de segurança de 470 MiB. A Vercel documenta limite padrão de 500 MB descompactados para Python; a estimativa não comprova aprovação do bundle final. Se ultrapassar o limite, manter o frontend Vercel e mover o backend Python para serviço Linux separado; não remover funcionalidades linguísticas silenciosamente.
5. Habilitar proteção de tráfego/rate limiting na plataforma antes de acesso público. HTTPS público e coleta limitada não substituem proteção contra abuso de volume. Não há banco, segredos ou Supabase necessários.
6. Executar `/api/health`, análise de texto, análise de link público autorizado, bloqueio de IP privado e timeout. Conferir resultados em celular e desktop, teclado, leitor de tela e 200% de zoom. Logs não devem reter conteúdos enviados.

O caminho principal `/api/observe` não carrega spaCy nem os classificadores; essas importações ocorrem somente quando o usuário solicita `/api/experimental`. A plataforma e o site consultado ainda podem introduzir espera. O frontend espera até 15 s por pistas e até 60 s pela análise opcional. O cancelamento no cliente não interrompe necessariamente o processamento do servidor. O roteiro manual fica disponível durante a espera. Veja `docs/GUIDANCE.md` para medições locais e limitações.

O build depende da disponibilidade pública de `raw.githubusercontent.com` e do snapshot original. Se ele for removido, o build falha de forma explícita; não há fallback para a branch atual ou artefatos não verificados. Para independência futura, migrar os binários para armazenamento autorizado mantendo os mesmos hashes. Downloads só ocorrem na preparação/build; a função servindo o público não baixa modelos.

O CI Linux validou o empacotamento sem bytecode: 421,2 MiB de dependências de execução e modelos, abaixo do orçamento de 470 MiB. Essa medição não inclui o empacotamento final do provedor e não substitui a conferência no primeiro build Vercel.

Não há workflow de deploy neste repositório e nenhum projeto/deploy Vercel foi criado neste trabalho. Importar um repositório na Vercel costuma iniciar build/deploy; realizar essa etapa somente após pedido específico do usuário.

