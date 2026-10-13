# Backend C1NC0

A API FastAPI coleta uma página HTTPS, extrai informações e organiza pistas, limites e uma checklist. A inferência usa os modelos Naive Bayes existentes, sem treinamento na inicialização.

- [Instalação e execução](../README.md#executar-localmente)
- [Arquitetura, endpoints e limites](../docs/ARCHITECTURE.md)
- [Configuração](../docs/CONFIGURATION.md)
- [Deploy](../docs/DEPLOYMENT.md)
- [Origem e autorização dos modelos](../docs/THIRD_PARTY.md)

Use `config/requirements-dev.txt` na raiz para desenvolvimento. Os modelos são preparados por `scripts/prepare_models.py` e verificados pelo manifesto em `models/integrity.json`. Seus binários ficam ignorados no Git.
