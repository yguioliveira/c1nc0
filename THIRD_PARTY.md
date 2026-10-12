# Origem, autorização e atribuição

Fonte: https://github.com/Marcioalexs/ResidenciaIA
Branch: `feature/c1nc0-evidencias-limites-retrain-revc1nc0-v1`
Commit auditado: `76889ab4de12586ae7b43a858bd90a64054cc3f0`.

Em 12/10/2026, o usuário confirmou nesta conversa autorização do grupo para reutilizar pipelines, modelos joblib e serviços Python. Não foi encontrado arquivo LICENSE no snapshot auditado. Essa confirmação não é uma licença pública, nem documentação independente da titularidade. Preservar o repositório privado; antes de publicar ou relicenciar, obter registro escrito do grupo que cubra código e artefatos.

Reutilizados, com atribuição ao grupo ResidenciaIA:

- Três joblibs e metadados/manifesto de treinamento, sem retreinamento ou alteração. Os binários são baixados na preparação/build do commit fixado, conforme escolha expressa do usuário, e verificados por hashes; não estão versionados aqui.
- `feature_extractor.py`: mesma ordem e cálculo das 19 medidas; carregamento do spaCy por caminho local e validação de integridade adicionados.
- Auxiliares de parsing de `article_extractor.py`: coleta HTTP original substituída por coletor próprio.
- Conversão de valores e vetor de features de `model_service.py`; restante do serviço substituído por inferência mínima, sem percentuais de votos ou probabilidades.
- Snapshot do modelo linguístico `pt_core_news_sm` 3.8.0. Seus metadados indicam licença MIT e autores Explosion / spaCy. Origem oficial: https://github.com/explosion/spacy-models/releases/tag/pt_core_news_sm-3.8.0. A autorização do grupo não substitui os termos dos datasets usados pelo modelo linguístico.

Não reutilizados: templates, CSS, JavaScript e extensão do projeto original; Supabase, armazenamento de feedback e serviços de retreinamento em produção. Não incluídos os datasets nem documentos pessoais do projeto ChatGPT.

O código original novo deste repositório permanece sem licença pública declarada nesta etapa. As dependências conservam suas próprias licenças, distribuídas nos pacotes. Uma eventual licença futura não deve ser aplicada indiscriminadamente aos artefatos de terceiros.
