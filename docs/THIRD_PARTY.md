# Origem e reutilização

O usuário autorizou usar o projeto próprio `yguioliveira/Challenge` como base e enviar a versão adaptada para `yguioliveira/c1nc0`. Snapshot de origem: `3fe28f888685313258b569c150df82294adcd8a9`.

Os modelos e partes técnicas provêm de `Marcioalexs/ResidenciaIA`, com autorização do grupo confirmada pelo usuário. Nenhuma licença pública ampla foi identificada na auditoria anterior. Essa autorização não concede a terceiros permissão ampla de redistribuição. A ausência de uma licença explícita permanece documentada.

Os três joblibs usados pelo Challenge foram localizados na origem pública em `c1nc0-confiabilidade/models`, commit `ea265ce528be8bb8e0e2f9ee99d10f16df535944`. Os Git blob SHAs e tamanhos coincidem exatamente nas duas origens. São baixados no build desse commit fixado, com SHA-256 e tamanho verificados antes de carregar. Nenhum peso foi alterado e nenhum treinamento foi executado. A inferência herda os limites descritos no metadata e no código do Challenge.

O coletor HTTPS foi adaptado da implementação própria anterior do c1nc0 para preservar validação de endereços públicos, IP fixado por conexão, TLS, tamanho e orçamento de tempo. Os modelos GaussianNB/TF-IDF/MultinomialNB não representam probabilidade calibrada de veracidade.
