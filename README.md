# C1NC0 — Painel de Pensamento Crítico

Uma implementação própria para observar pistas em notícias e formular perguntas antes de compartilhar. Interface tecnológica original, em português, com tema escuro, observatório animado e entrada por link HTTPS ou texto colado. Não verifica fatos nem fornece probabilidade de veracidade.

## Executar

Python 3.12, preferencialmente em Linux:

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
python scripts/prepare_models.py
python -m pytest -q
python app.py
```

No Windows, ative `.venv\Scripts\Activate.ps1`. O painel local abre em http://127.0.0.1:5050. O exemplo ilustrativo usa dados fictícios e permanece acessível mesmo quando a inferência estiver indisponível.

## Arquitetura

- Front-end próprio: HTML semântico, CSS responsivo e JavaScript, sem copiar o front-end do grupo. Não exige build Node.
- Backend Flask: `POST /api/observe` entrega pistas sem carregar modelos. `POST /api/experimental` executa spaCy/GaussianNB/MultinomialNB apenas sob solicitação; `/api/analyze` mantém compatibilidade. Coleta HTTPS limitada, sem persistência de conteúdo. [Roteiro, seleção de medidas e desempenho](docs/GUIDANCE.md).
- Binários materializados no build a partir do commit original fixado, com verificação de tamanho e SHA-256 antes de qualquer carregamento. Não são versionados neste repositório. Modelos carregados uma vez por processo, após validação de hashes. Versionamento de dependências e rejeição de incompatibilidade de scikit-learn.
- As três observações públicas são autoria, data e referências externas. Os rótulos dos modelos e as 19 medidas são opcionais. Metadados ausentes são tratados como ausentes; o texto colado não inventa informações da página.
- O coletor valida cada redirecionamento antes de conectar, fixa o IP validado, verifica TLS com o hostname original e limita tempo, tamanho, esquema e porta. Não coleta imagens ou links extraídos.

## Estado de validação

38 testes Python locais e 5 testes Node do roteiro passaram: hashes, quatro casos de paridade dos classificadores, validação da API, rótulos sem probabilidade, limites e SSRF. A extração spaCy foi bloqueada pela política de Controle de Aplicativo do Windows desta máquina; no CI Linux os 32 testes passaram, incluindo extração real e análise completa de texto. `tests/test_nlp.py` continua obrigatório e não deve ser ignorado para liberar deploy. Consulte [a auditoria](docs/AUDIT.md) para distinguir paridade de inferência de paridade completa da coleta/extração.

O tema escuro combina iluminação em ciano/violeta com um observatório decorativo, varredura orbital e transições dos resultados. O controle “Animações decorativas” pausa os efeitos e conserva as preferências de movimento e tamanho de texto no navegador; a preferência de movimento reduzido do dispositivo também é respeitada. Nenhuma animação representa uma medição ou probabilidade.

O layout foi inspecionado em desktop, 390 e 320 px, incluindo exemplo e detalhes. Axe-core 4.14.0 não encontrou violações nas regras WCAG avaliadas na entrada e nos detalhes expandidos; parte da análise de contraste exige revisão manual. Não há certificação WCAG nem teste de usabilidade com pessoas reais. [Critérios e relatório de acessibilidade](docs/ACCESSIBILITY.md).

## Origem e publicação

Reutilização seletiva autorizada pelo usuário a partir de Marcioalexs/ResidenciaIA, commit `76889ab4de12586ae7b43a858bd90a64054cc3f0`. Veja [atribuição e escopo da autorização](THIRD_PARTY.md). Não há licença pública ampla concedida aos componentes do grupo.

O projeto está preparado para Vercel, sem deploy executado e sem automação de deploy. [Preparação para Vercel](docs/VERCEL.md).

