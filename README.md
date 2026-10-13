# C1NC0 — Painel de Pensamento Crítico

**Uma pausa antes de compartilhar.** O C1NC0 ajuda a ler uma notícia com mais atenção: reúne pistas da página, explica seus limites e oferece um roteiro para consultar as fontes.

[Acessar o site](https://c1nc0.vercel.app/) · [Executar localmente](#executar-localmente) · [Arquitetura](docs/ARCHITECTURE.md) · [Deploy](docs/DEPLOYMENT.md)

> O C1NC0 não confirma os fatos nem calcula a chance de uma notícia ser verdadeira. Autor, data, links e padrões de escrita são pontos de partida para uma investigação humana.

## O que você pode fazer

- Enviar o link HTTPS de uma notícia pública.
- Consultar o título, resumo, data, site e autoria encontrados na página.
- Entender referências externas, palavras em comum entre título e texto e quantidade de conteúdo capturado.
- Ler uma ação prática e uma limitação para cada pista.
- Seguir uma checklist adaptada aos trechos da notícia, com indicação do próximo passo.
- Explorar, opcionalmente, as 19 medidas e os padrões associados aos modelos experimentais.
- Enviar feedback, quando a integração opcional com Supabase estiver configurada.

As marcações da checklist ficam no navegador. Concluir a lista registra seu percurso; não certifica a notícia.

## Tecnologias

| Camada                   | Ferramentas                                                  |
| ------------------------ | ------------------------------------------------------------ |
| Interface                | React 19, TypeScript, Vite 6                                 |
| Interação e visualização | Framer Motion, Lucide, Three.js carregado separadamente      |
| API                      | FastAPI, Python 3.12                                         |
| Leitura da página        | Beautiful Soup e coletor HTTPS com limites                   |
| Modelos                  | GaussianNB e MultinomialNB + TF-IDF, via scikit-learn/joblib |
| Feedback opcional        | Supabase                                                     |
| Publicação               | Vercel, frontend e API no mesmo projeto                      |

## Executar localmente

### Pré-requisitos

- **Node.js 24** e npm.
- **Python 3.12**.
- Acesso à internet para instalar dependências e preparar os modelos.

Não é preciso configurar banco ou chaves para analisar notícias. O Supabase é usado somente pelo feedback opcional.

### Windows / PowerShell

```powershell
git clone https://github.com/yguioliveira/c1nc0.git
cd c1nc0
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r config/requirements-dev.txt
.\.venv\Scripts\python.exe scripts/prepare_models.py
npm.cmd ci
Copy-Item config/.env.example .env.local
npm.cmd run dev
```

O repositório é privado: o clone requer uma conta com acesso.

### Linux / macOS

```sh
git clone https://github.com/yguioliveira/c1nc0.git
cd c1nc0
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r config/requirements-dev.txt
python scripts/prepare_models.py
npm ci
cp config/.env.example .env.local
npm run dev
```

Abra o endereço mostrado pelo Vite. O script inicia a API em uma porta disponível entre **8000 e 8010** e configura o proxy automaticamente. `.env.local` pode manter os campos de feedback vazios.

## Comandos úteis

| Comando                                           | Uso                                                 |
| ------------------------------------------------- | --------------------------------------------------- |
| `npm run dev`                                     | Interface e API locais                              |
| `npm run dev:web`                                 | Só a interface; exige API separada                  |
| `npm run check:dev`                               | Conferir os caminhos do servidor de desenvolvimento |
| `npm run typecheck`                               | Verificação de tipos                                |
| `npm run build`                                   | Build de produção da interface                      |
| `npm run preview`                                 | Prévia estática do build, sem iniciar a API         |
| `npm run format`                                  | Formatar arquivos compatíveis com Prettier          |
| `npm run format:check`                            | Conferir formatação sem editar                      |
| `python scripts/prepare_models.py`                | Baixar ou verificar os modelos                      |
| `python -m unittest discover -s backend/tests -v` | Testes da API e dos modelos                         |

Os comandos `python` acima pressupõem o ambiente virtual ativado. No PowerShell, também é possível usar diretamente `.\.venv\Scripts\python.exe`.

Para testar o frontend compilado junto com a API:

```sh
npm run build
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
```

Abra `http://127.0.0.1:8000` e `http://127.0.0.1:8000/api/health`.

## Organização

```text
frontend/
  index.html               # Entrada da interface
  src/
    App.tsx                # Estado e fluxo da aplicação
    components/
      layout/              # Cabeçalho, apresentação e rodapé
      analysis/            # Entrada, pistas, modelos e checklist
    content/               # Explicações das medidas técnicas
    lib/                   # Utilitários compartilhados
    services/              # Comunicação com API e feedback
    styles/                # Tema e layout responsivo
backend/                   # API, coleta, inferência e testes
config/                    # Vite, TypeScript, ambiente de exemplo e requisitos dev
scripts/                   # Desenvolvimento e preparação de modelos
docs/                      # Arquitetura, configuração, deploy e atribuição
supabase/                  # SQL e instruções do feedback opcional
```

Os arquivos de descoberta automática continuam na raiz: npm usa `package.json` e o lockfile; Vercel usa `vercel.json`, `pyproject.toml` e `requirements.txt`; Git e editores usam os arquivos de regras. A configuração do Prettier está no próprio `package.json`. O ambiente real `.env.local` fica na raiz e não é versionado.

## Modelos e limites

Os modelos já vêm treinados. **Iniciar ou publicar o site não executa treinamento.** Os três joblibs são baixados de um commit fixado da origem do grupo, com tamanho e SHA-256 conferidos no preparo e antes do carregamento. Não há download de modelos durante uma requisição de análise.

As medidas linguísticas não disponíveis usam referências aprendidas pelo pipeline. Portanto, as 19 entradas do modelo não representam 19 medições completas nem 19 checagens dos fatos. O rótulo `fake` ou `true` pertence ao conjunto de treinamento e pode estar errado para uma notícia nova.

A coleta pode falhar em páginas com login, conteúdo carregado por JavaScript ou bloqueio de robôs. Metadados ausentes não provam falsidade; links encontrados não foram abertos para confirmar o que dizem. O texto extraído também pode incluir elementos além da matéria.

O projeto tem testes de build, API, modelos reais e coleta segura. Não há certificação WCAG ou validação com pessoas reais registrada nesta etapa.

## Documentação

- [Arquitetura e API](docs/ARCHITECTURE.md)
- [Variáveis de ambiente e feedback](docs/CONFIGURATION.md)
- [Deploy na Vercel e diagnóstico](docs/DEPLOYMENT.md)
- [Origem, autorização e reutilização](docs/THIRD_PARTY.md)
- [Configuração do Supabase](supabase/README.md)

## Desenvolvimento

Antes de abrir um PR, execute `npm run format:check`, `npm run build` e os testes Python. O CI repete essas verificações no Linux e verifica o download dos modelos.

Não versione `.env.local`, chaves, dependências, `dist/` ou binários dos modelos. Preserve o manifesto de integridade. Mudanças nas configurações da Vercel ou nas variáveis do frontend exigem novo build.

## Origem e autorização

Esta implementação usa a base do projeto próprio `yguioliveira/Challenge` e componentes técnicos do grupo `Marcioalexs/ResidenciaIA`, com reutilização autorizada pelo usuário. A atribuição e os commits de origem estão em [THIRD_PARTY.md](docs/THIRD_PARTY.md).

Não há uma licença pública ampla declarada para os componentes do grupo. A autorização deste projeto não concede automaticamente permissão de redistribuição a terceiros.
