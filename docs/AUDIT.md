# Auditoria técnica — 12/10/2026

## Snapshot e integridade

Auditado commit `76889ab4de12586ae7b43a858bd90a64054cc3f0`, branch solicitada do ResidenciaIA. Os hashes SHA-256 calculados coincidem com `training_manifest.json`:

| Artefato | SHA-256 |
| --- | --- |
| GaussianNB pipeline | `c93e5a839ceefec8ea93f1ad5d70765a361cb23f052daf2a7700a216c978335a` |
| TF-IDF | `d48cdea08494aa7c969c9cc154b9f98b1e3f972c7be5f231622953ff0ff07580` |
| MultinomialNB | `a6dc717e40ccf86e135c11d7008c7aed2b82d7a1b5360bc2e5e1055a9e8697ab` |

`models/integrity.json` registra tamanho e SHA-256 do restante do snapshot, inclusive spaCy. Integridade significa consistência com este snapshot; não prova ausência de código malicioso. Joblib usa desserialização capaz de executar código. O usuário aprovou especificamente o carregamento destes três artefatos. Não receber uploads de modelos nem carregar joblibs de usuários.

O clone Windows aplicou CRLF aos arquivos de texto. Os hashes de metadados no manifesto original correspondem a CRLF, enquanto os blobs Git publicados usam LF. Para o build reproduzível, restauramos todos os arquivos a partir dos blobs do commit, preservando os bytes canônicos do Git e o conteúdo dos metadados. Os três joblibs permanecem byte a byte iguais e coincidem com o manifesto original. Para JSON e arquivos textuais do spaCy, `integrity.json` usa o SHA-256 canônico dos blobs, que pode diferir do manifesto de treinamento por essa normalização de fim de linha.

## Versões e paridade

Python 3.12.14 local, numpy 2.5.3, scikit-learn 1.9.1, joblib 1.6.0, spaCy 3.8.16; modelo português 3.8.0. Pacotes resolvidos foram fixados em `requirements-lock.txt`; wheels Linux CPython 3.12 foram encontrados e seus hashes registrados em `linux-dependencies.json`.

Os joblibs carregaram sem `InconsistentVersionWarning` no ambiente informado. Não há comprovação independente de todo o ambiente de treinamento original; versões declaradas no requirements e versões contidas nos objetos não constituem um histórico completo.

Quatro casos com textos diferentes e vetores estruturais fixos (incluindo valores ausentes e todos ausentes) foram executados no serviço original auditado e registrados em `tests/parity_cases.json`. Os classificadores da implementação nova produziram os mesmos rótulos. Isso verifica inferência, montagem título + espaço + texto e conversão de valores; não constitui validação científica, cobertura ampla ou paridade ponta a ponta.

O spaCy nativo foi bloqueado pelo Controle de Aplicativo do Windows. No CI Linux Ubuntu 24.04 / Python 3.12.15, os 32 testes passaram, incluindo extração linguística real e análise completa pela API. Esses testes não usam mock do spaCy. A paridade completa da coleta e das features contra o ambiente de treinamento ainda não foi medida; os quatro casos de paridade usam features fixas. Os testes de contrato da API simulam apenas as features; os classificadores são reais.

## Coleta e SSRF

Original: `requests.get(..., allow_redirects=True)` antes da validação da URL final. A validação pós-resposta chega tarde: a conexão pode já ter alcançado rede privada. A resolução DNS da validação também é independente daquela usada por requests, permitindo troca de IP entre as etapas. Não há limite de corpo na coleta original.

Novo: somente HTTPS público na porta 443; sem credenciais na URL, caracteres de controle ou barra invertida. Rejeita todos os endereços não públicos retornados pelo DNS, inclusive resposta mista, multicast e IPv4 mapeado em IPv6. Cada redirecionamento é revalidado antes do acesso. A conexão usa o IP verificado, preservando SNI e validação do certificado pelo hostname. No máximo quatro redirecionamentos, 2 MB de HTML, 6 s por operação e orçamento de 20 s de rede. DNS depende dos limites do resolvedor do sistema; não é uma garantia estrita de 20 s totais. Compressão e conteúdo não HTML são rejeitados. Links/imagens/canonical são metadados e não causam requisições adicionais.

Testados bloqueio de IPs internos, DNS misto, redirecionamento antes da segunda conexão, conexão ao IP fixado com hostname TLS original e limites de corpo/tipo/compressão. Ainda é necessário teste operacional em rede Linux e a proteção de tráfego do provedor para abuso de volume. Não há proteção distribuída de taxa nesta implementação.

## Limitações de interpretação

O manifesto informa 33.899 registros elegíveis, agrupamento por conteúdo exato e 6.780 no teste. Acurácia reportada: GaussianNB 53,1268%; MultinomialNB 83,3776%. Não reproduzimos treinamento ou métricas porque o dataset completo não faz parte deste pacote. Métricas são declarações dos metadados, não medições novas.

Há risco de mudança de domínio/tempo, republicações semanticamente similares e vieses das fontes. Não houve validação de uso com pessoas reais. A feature de erros ortográficos é ausente e imputada. “Coerência” é sobreposição lexical de título/texto. Links podem vir de menus e anúncios; a coleta mantém a estratégia original de parágrafos com pelo menos 30 caracteres. Metadados podem ser incorretos ou manipulados. Nem presença nem ausência prova veracidade.

## Resultado local

30 testes locais passaram, seis alertas esperados de nomes de features: o imputer foi treinado com nomes e recebe vetor numpy na ordem original. Nenhum alerta de versão de desserialização. A execução nativa NLP local foi bloqueada por política do sistema; todos os 32 testes passaram no Linux, com sete alertas de nomes de features. A conferência visual incluiu desktop, 390 e 320 px, exemplo e divulgação progressiva. Revisão de acessibilidade com leitores de tela reais permanece necessária.

A primeira medição de instalação no CI chegou a 516 MiB por incluir bytecode e ferramentas fora das dependências de execução. A instalação foi ajustada para `--no-compile`; o CI não gera bytecode. A medição do pacote de execução considera os arquivos registrados das versões exatas de `requirements-lock.txt` e os modelos, excluindo bytecode conforme `excludeFiles`. O tamanho final do bundle Vercel ainda depende do build do provedor, não realizado nesta tarefa.

A repetição no commit `bf324a05ecf98ef93675a7356a8fd6aab5dfecad` passou por completo: 32 testes, preparação dos artefatos e orçamento de 421,2 MiB de dependências de execução + modelos. Execução: https://github.com/yguioliveira/c1nc0/actions/runs/38308172750. A checagem axe-core 4.14.0 não apontou violações nos dois estados avaliados, com contraste parcialmente inconclusivo; consulte `ACCESSIBILITY.md`.
