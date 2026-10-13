# Acessibilidade e direção visual

Direção tecnológica escolhida pelo usuário: tema escuro, iluminação em ciano/violeta e observatório inspirado em interfaces HUD, combinando as referências visuais Raycast e central de investigação. HTML, CSS, JS e ilustração vetorial próprios. Orientação da skill Sites consultada antes da implementação; não havia skill dedicada de frontend/design no catálogo da sessão.

O projeto visa WCAG 2.2 AA. Uma avaliação parcial não equivale a certificação ou conformidade integral.

Implementado: idioma pt-BR; landmarks e hierarquia de títulos; link de salto; labels explícitos; campos e opções nativos; `<details>` para divulgação progressiva; erros associados aos campos e anunciados por alerta; andamento anunciado em status; foco levado ao resultado; navegação por teclado; foco visível; botões com área de toque mínima de 44 px; cor acompanhada por texto; respeito a movimento reduzido; imagens sem finalidade de prova; ausência de dependência de fontes externas.

Texto base 18 px; descrições de leitura aproximadamente 16 px; legendas menores usadas apenas como apoio. Layout sem rolagem horizontal em 320 e 390 px, com cards e formulário empilhados. Contrastes calculados para as cores do novo tema: texto principal 17,6:1; descrição no painel 8,4:1; texto do botão principal 10,5:1; extremos ciano/violeta do título 13,8:1 e 8,5:1. A composição transparente/gradiente completa ainda requer inspeção manual. Erro anunciado e foco no campo inválido, alternância de modos e expansão das 19 medidas foram conferidos no navegador. É necessário validar ainda reflow de 400%, zoom de 200%, demais combinações de cores, foco não encoberto, NVDA/VoiceOver e usuários reais antes de declarar conformidade.

O observatório é decorativo e oculto das tecnologias assistivas. Sua varredura, brilho ambiente e movimento dos nós podem ser interrompidos pelo botão “Animações decorativas”, operável por teclado e com estado `aria-pressed`. Pausa e persistência da preferência foram verificadas no navegador; somente essa preferência é armazenada em localStorage. `prefers-reduced-motion` desativa animações e transições, incluindo rolagem suave; sua integração foi inspecionada no código, sem emulação da configuração do sistema nesta avaliação. A animação do botão de análise acompanha apenas o estado de espera real, sem fases ou percentuais simulados.

Cuidados de conteúdo: saídas ilustrativas identificadas; rótulos técnicos associados ao treinamento; ausência de barras/porcentagens de veracidade; evidências observáveis explicadas sem atribuir valor de prova; limites apresentados na entrada e no resultado.

## Checagem automatizada

Em 12/10/2026, axe-core 4.14.0 foi executado no novo tema escuro no navegador local com regras `wcag2a`, `wcag2aa`, `wcag21aa` e `wcag22aa`. Não foram encontradas violações na entrada inicial (24 verificações aprovadas) nem no exemplo com ambas as seções técnicas expandidas (27 verificações aprovadas). O [relatório resumido](accessibility-report.json) registra os resultados.

Nos dois estados, a ferramenta deixou parte da análise de contraste como inconclusiva, exigindo conferência manual. Os contrastes principais medidos estão registrados acima; a avaliação não cobre todos os estados, leitores de tela ou conformidade WCAG integral. A página de QA tinha um botão adicional para executar a checagem, não incluído na aplicação publicada.

## Revisão do roteiro — 12/10/2026

A interface agora inclui botão “Texto maior” (21 px na raiz), checklist com grupos de radio nativos, anotações rotuladas, instruções progressivas e retorno textual de próximo passo. As preferências de movimento e tamanho de texto são as únicas informações persistidas no navegador. A consulta aos modelos exige ação explícita, sem bloquear o roteiro. Informações faltantes usam texto neutro, sem códigos de cores de “verdade/falso”.

Axe-core 4.14.0: zero violações na entrada nova (27 verificações aprovadas) e no resultado de texto com primeiro passo e leitura detalhada expandidos (26 aprovadas). Contrast e aria-prohibited-attr ficaram inconclusivos no segundo estado e exigem revisão manual. A avaliação é parcial. Tela de 320 px com fonte ampliada não apresentou overflow horizontal. Navegador confirmou seleção de resposta, mudança do próximo passo e cópia com anotações e limites. Testes com leitores de tela e pessoas reais continuam pendentes.
