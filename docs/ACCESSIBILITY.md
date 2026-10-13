# Acessibilidade e direção visual

Direção editorial: papel claro, verde profundo, serifas amplas nos títulos, texto de leitura sem serifas, um detalhe em verde suave. HTML, CSS, JS e ilustração vetorial novos. Orientação da skill Sites consultada antes da implementação; não havia skill dedicada de frontend/design no catálogo da sessão.

O projeto visa WCAG 2.2 AA. Uma avaliação parcial não equivale a certificação ou conformidade integral.

Implementado: idioma pt-BR; landmarks e hierarquia de títulos; link de salto; labels explícitos; campos e opções nativos; `<details>` para divulgação progressiva; erros associados aos campos e anunciados por alerta; andamento anunciado em status; foco levado ao resultado; navegação por teclado; foco visível; botões com área de toque mínima de 44 px; cor acompanhada por texto; respeito a movimento reduzido; imagens sem finalidade de prova; ausência de dependência de fontes externas.

Texto base 18 px; descrições de leitura aproximadamente 16 px; legendas menores usadas apenas como apoio. Layout sem rolagem horizontal em 320 e 390 px, com cards e formulário empilhados. Contraste medido: texto principal 10,9:1; descrição no painel 6,5:1. Erro anunciado e foco no campo inválido, alternância de modos e expansão das 19 medidas foram conferidos no navegador. É necessário validar ainda reflow de 400%, zoom de 200%, demais combinações de cores, foco não encoberto, NVDA/VoiceOver e usuários reais antes de declarar conformidade.

Cuidados de conteúdo: saídas ilustrativas identificadas; rótulos técnicos associados ao treinamento; ausência de barras/porcentagens de veracidade; evidências observáveis explicadas sem atribuir valor de prova; limites apresentados na entrada e no resultado.

## Checagem automatizada

Em 12/10/2026, axe-core 4.14.0 foi executado no navegador local com regras `wcag2a`, `wcag2aa`, `wcag21aa` e `wcag22aa`. Não foram encontradas violações na entrada inicial (25 verificações aprovadas) nem no exemplo com ambas as seções técnicas expandidas (27 verificações aprovadas). O [relatório resumido](accessibility-report.json) registra os resultados.

Nos dois estados, a ferramenta deixou parte da análise de contraste como inconclusiva, exigindo conferência manual. Os contrastes principais medidos estão registrados acima; a avaliação não cobre todos os estados, leitores de tela ou conformidade WCAG integral. A página de QA tinha um botão adicional para executar a checagem, não incluído na aplicação publicada.
