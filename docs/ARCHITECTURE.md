# Arquitetura e API

## Fluxo

1. O React valida a entrada e envia `POST /api/analyze` no mesmo domínio.
2. A API valida o endereço público e usa o coletor HTTPS para obter HTML.
3. Beautiful Soup extrai metadados, parágrafos e contagens de links.
4. A inferência usa o título/texto com MultinomialNB + TF-IDF e as medidas disponíveis com GaussianNB.
5. A resposta inclui pistas, trechos, limites, perguntas e saídas experimentais. O frontend deixa os modelos em uma seção opcional.

`App.tsx` cuida do estado e da composição. Componentes de análise renderizam as seções; os serviços ficam em `frontend/src/services/`. Explicações técnicas ficam em `frontend/src/content/modelFeatures.ts`, para facilitar revisão do texto sem percorrer a tela inteira.

O globo usa uma importação dinâmica e não faz parte do arquivo inicial da aplicação. Nenhuma animação representa andamento confirmado da coleta ou confiança no resultado.

## API

### `GET /api/health`

Retorna `status`, `api_revision`, `model_ready`, `page_reading_ready` e `model`. Os campos de prontidão verificam a presença dos arquivos; não substituem uma análise real nem o teste de integridade durante o carregamento.

### `POST /api/analyze`

```json
{ "url": "https://site.example/noticia" }
```

A coleta exige HTTPS público. Principais campos da resposta:

| Campo                                          | Conteúdo                                                   |
| ---------------------------------------------- | ---------------------------------------------------------- |
| `title`, `summary`, `domain`, `date`, `author` | Dados extraídos da publicação                              |
| `sourceUrl`, `imageUrl`                        | Endereço final e imagem declarada, quando disponível       |
| `evidence`                                     | Pistas e detalhes explicativos                             |
| `keyPoints`                                    | Trechos selecionados para conferir                         |
| `attentionPoints`, `unknowns`                  | Lacunas e limites da leitura                               |
| `checklist`                                    | Perguntas adaptadas à matéria                              |
| `naiveBayes`                                   | Classes, medidas e distribuições experimentais dos modelos |

As distribuições permanecem no contrato da API para compatibilidade. A interface não as apresenta como probabilidade de veracidade. As porcentagens públicas de título/texto descrevem palavras em comum, sem compreender significado ou negação.

Erros usam o formato FastAPI `detail`. Destinos rejeitados e falhas de coleta retornam 422; conteúdo acima do limite retorna 413; problemas no carregamento dos modelos podem retornar 503.

## Coleta e privacidade

O coletor valida DNS a cada redirecionamento, rejeita endereços não públicos, fixa o IP da conexão e verifica TLS com o hostname original. Limites: 2 MB de HTML, até quatro saltos, orçamento de 10 segundos e timeout por operação de 4 segundos. A resolução DNS pode exceder o orçamento. O cliente aguarda até 30 segundos; cancelar a espera não necessariamente interrompe a API.

A API não usa banco para guardar notícias. As marcações da checklist ficam em localStorage, com chave derivada do endereço. A imagem da publicação pode ser carregada pelo navegador diretamente da fonte externa. Feedback é uma integração separada e opcional com Supabase; consulte a configuração e as políticas SQL.

## Modelos

`backend/models/integrity.json` fixa a origem, os tamanhos e hashes. `scripts/prepare_models.py` materializa os arquivos no preparo/build; `load_models` valida a integridade antes de `joblib.load` e conserva os objetos por processo.

São 11 medidas diretamente calculadas neste extrator e oito ausentes, incluindo classes gramaticais, ortografia e emotividade. Ausências são imputadas pelo pipeline existente. A extração atual não usa spaCy e não reproduz todas as medidas linguísticas do notebook original. Não houve alteração dos pesos ou novo treinamento.

Os scripts antigos de LOF/SVD, que não pertenciam à inferência Naive Bayes do site, foram retirados do runtime. O histórico Git mantém suas versões anteriores. Métricas e ressalvas do conjunto original ficam em `model_metadata.json` e na atribuição.

## Dependências

`requirements.txt` contém somente a lista de execução usada pelo deploy; `config/requirements-dev.txt` adiciona Uvicorn e HTTPX para desenvolvimento e testes. `pyproject.toml` mantém a versão Python e o entrypoint Vercel, com as mesmas dependências de execução. `package-lock.json` fixa a instalação npm.
