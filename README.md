<p align="center">
  <img src="docs/assets/banner.webp" width="100%" alt="C1NC0: o que conferir antes de compartilhar. Ao lado, o checklist da notícia gerado pela aplicação.">
</p>

# C1NC0, painel de pensamento crítico

O C1NC0 ajuda a ler uma notícia com mais atenção. Você cola o link, e ele mostra o que a página informa, o que falta e por onde começar a conferir.

**[Abrir a demo](https://c1nc0.vercel.app)** · [Como funciona](#como-funciona) · [Minha contribuição](#minha-contribuição) · [Executar](#executar-localmente) · [English summary](#english-summary)

> [!IMPORTANT]
> O C1NC0 não confirma fatos e não decide se uma notícia é verdadeira ou falsa. Autoria, data, links e padrões de escrita são pontos de partida para a investigação de quem lê.

## O problema

Uma manchete chega sem contexto, e conferir tudo dá trabalho. Um selo de "verdadeiro" ou "falso" gerado por um modelo daria uma certeza que ele não tem. A proposta aqui é outra: apontar o que observar e sugerir a próxima ação, deixando a conclusão com o leitor.

## O que a ferramenta mostra

<img src="docs/assets/resultado.webp" width="100%" alt="Resumo da notícia com título, site, data e autoria, seguido dos cartões sobre título e texto e sobre links citados.">

- **Dados da publicação:** título, resumo, site, data e autoria, quando a página os declara.
- **Pistas com limites:** links citados, palavras em comum entre título e texto e quanto texto foi capturado. Cada pista diz o que ela não prova.
- **Trechos para conferir:** afirmações, números e falas que podem ser comparados com a fonte original.
- **Checklist da notícia:** perguntas adaptadas à matéria, com o progresso salvo no navegador.
- **Modelos, para quem quiser ver:** as medidas de texto usadas pelos classificadores ficam em uma área opcional.

<img src="docs/assets/checklist.webp" width="100%" alt="Trechos selecionados para conferir e checklist com seis perguntas sobre a matéria.">

<sub>Imagens: demo pública analisando uma matéria da Agência Brasil. A foto da matéria foi ocultada.</sub>

## Como funciona

```mermaid
flowchart LR
  A[Link da notícia] --> B[Coleta segura<br>FastAPI]
  B --> C[Extração de título,<br>texto, data e links]
  C --> D[Pistas e checklist]
  C --> E[Classificadores<br>Naive Bayes]
  D --> F[Interface React]
  E -->|área opcional| F
```

**Processamento de linguagem natural (PLN)** transforma o texto em números: o TF-IDF dá mais peso às palavras que ajudam a distinguir um texto dos outros, e um segundo conjunto de medidas conta características como tamanho das frases e diversidade de vocabulário.

**Machine learning** entra com o Naive Bayes, um classificador que estima a qual grupo de exemplos um texto mais se parece, com base em notícias rotuladas vistas no treinamento. São dois modelos: um Multinomial, sobre o TF-IDF, e um Gaussiano, sobre as medidas do texto.

A semelhança com os exemplos não é uma checagem de fatos. Por isso a interface não apresenta o resultado dos modelos como probabilidade de a notícia ser verdadeira. A avaliação registrada e suas ressalvas estão em [`model_metadata.json`](backend/models/model_metadata.json) e no [repositório da equipe](https://github.com/GuiPreventi/C1NC0).

## Minha contribuição

No projeto da equipe, feito em um desafio de sete semanas da residência em IA:

- fiquei responsável pelo **Naive Bayes**, o classificador supervisionado escolhido para a versão final;
- participei da **integração** da interface em React com a API em Python;
- trabalhei na leitura guiada de autoria, datas e links.

Este repositório é a **minha versão**, com melhorias feitas depois da entrega: interface refeita, checklist adaptada à matéria, coleta de páginas com validações de segurança e testes automatizados.

## Equipe e origem

| Origem                                                                  | Papel                                                       |
| ----------------------------------------------------------------------- | ----------------------------------------------------------- |
| [GuiPreventi/C1NC0](https://github.com/GuiPreventi/C1NC0)               | Repositório do trabalho original em equipe                  |
| [Marcioalexs/ResidenciaIA](https://github.com/Marcioalexs/ResidenciaIA) | Componentes técnicos e arquivos dos modelos usados no build |
| Este repositório                                                        | Minha versão, com as melhorias posteriores                  |

Os detalhes de reutilização e os commits de origem estão em [docs/THIRD_PARTY.md](docs/THIRD_PARTY.md).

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

## Organização do código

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

## Limitações

- A coleta pode falhar em páginas com login, conteúdo carregado por JavaScript ou bloqueio de robôs.
- Metadados ausentes não indicam que a notícia é falsa, e os links encontrados não são abertos para confirmar o que dizem.
- Parte das medidas linguísticas do notebook original não é calculada pelo extrator atual e é preenchida por valores de referência do pipeline.
- Os rótulos do conjunto de treinamento podem estar errados, e um modelo pode errar muito fora dele.
- Não há certificação de acessibilidade nem validação com usuários registrada.

## Documentação

- [Arquitetura e API](docs/ARCHITECTURE.md)
- [Variáveis de ambiente e feedback](docs/CONFIGURATION.md)
- [Deploy na Vercel](docs/DEPLOYMENT.md)
- [Origem e reutilização](docs/THIRD_PARTY.md)
- [Backend](backend/README.md) e [Supabase](supabase/README.md)

## Licença e créditos

Não há licença pública declarada: os componentes do grupo foram reutilizados com autorização, e isso não concede a terceiros permissão de redistribuição.

## English summary

C1NC0 is a critical reading aid for news, with an interface in Portuguese. Paste a link and it shows the page metadata, cited links, excerpts worth checking and a reading checklist. It does not verify facts or label a story as true or false. Stack: React, TypeScript, FastAPI, scikit-learn (Gaussian and Multinomial Naive Bayes with TF-IDF). It started as a team project in an AI residency, where I owned the Naive Bayes classifier and helped integrate the interface with the API; this repository is my own version with later improvements.
