# Roteiro, pistas e desempenho

## O que mostrar ao público

As 19 features herdadas são medidas de linguagem e estrutura, não verificações independentes dos fatos. A primeira tela prioriza **autoria declarada, data declarada e links para referências**, sempre com limite e ação. Autoria e data são metadados adicionais, não duas das 19 features. Não são confirmação de identidade nem do acontecimento.

Das 19 medidas, links externos e domínios ajudam a **encontrar fontes**, sem pontuar sua confiabilidade. A coincidência de palavras entre título e texto só ajuda a orientar a leitura e fica em detalhes, com explicação de que não compreende significado ou exagero. Quantidade de palavras informa a cobertura da extração, não a qualidade da notícia. Não usamos emoção, ortografia, diversidade lexical ou distribuição gramatical para dar conselhos sobre veracidade. As 19 medidas e rótulos dos modelos continuam em seção opcional, calculada por botão explícito, e cada medida tem uma explicação própria.

## Percurso humano

1. Registrar uma afirmação específica, em vez de tentar confirmar a notícia inteira.
2. Conferir origem, data/contexto, apuração independente, evidência original e imagens/vídeos.
3. Registrar “ainda vou conferir”, “consegui conferir” ou “não consegui confirmar”; imagens permitem “não há imagem ou vídeo”.
4. Receber um próximo passo conforme a primeira lacuna. Falta de confirmação não equivale a falsidade; completar etapas não equivale a verdade.
5. Copiar ou baixar um roteiro em TXT com respostas, anotações e limitações.

Cada etapa tem pergunta, motivo, instruções e exemplo. Prints, mensagens curtas, sites bloqueados e indisponibilidade de modelos têm caminho manual sem rede. Exemplo ilustrativo é identificado e não inventa inferência. A frase, respostas e anotações permanecem na memória da página; recarregar ou iniciar outro roteiro as apaga. Somente preferências de animação e tamanho de texto ficam em localStorage. O texto destinado aos modelos é enviado ao backend apenas pelo botão opcional; a coleta/observação já exige enviar o link ou texto ao backend. Buscas externas só abrem por clique, com aviso de envio da frase ao Google.

## Caminho rápido

- `POST /api/observe`: coleta uma página HTTPS com proteções SSRF, extrai metadados, texto e referências, retorna pistas sem spaCy/numpy/sklearn/joblib. Não há consulta externa às fontes citadas.
- `POST /api/experimental`: recebe o trecho já obtido e contagens limitadas; nunca segue URLs. Carrega NLP e modelos somente nesta etapa. O resultado permanece em memória e o botão não calcula duas vezes após sucesso.
- `POST /api/analyze`: contrato anterior mantido para compatibilidade, com extração completa legada.
- Importações pesadas agora são tardias. A ausência de modelos não bloqueia a primeira resposta nem o roteiro manual.
- Leitura orientada à área `<article>` ou `<main>`, removendo menus, rodapés e anúncios estruturais quando possível. Na ausência dessas regiões, o painel explica a abrangência da página. Conteúdo por JavaScript, login e paredes de pagamento não é contornado.
- Coletor: orçamento de 10 s e timeout por operação de 4 s, até 4 redirecionamentos e 2 MB de HTML. O DNS do sistema pode exceder esse orçamento e o cancelamento do cliente não garante interrupção do servidor. Espera principal de 15 s no navegador, com saída manual sempre disponível; análise opcional de até 60 s.
- Cancelamento e número de requisição impedem uma resposta antiga de substituir um roteiro novo. Não há cache compartilhado de URLs/conteúdo, evitando retenção e notícias desatualizadas.

O foco da extração no caminho novo pode alterar contagens e texto em relação à coleta antiga. Não se alega paridade de toda coleta entre os modos. Os artefatos e o cálculo legado continuam os mesmos; os testes de paridade dos classificadores permanecem obrigatórios.

## Medição e limites

Em 12/10/2026, Windows/Python 3.12: importação fria da aplicação 226,8 ms; 100 chamadas locais Flask com texto de aproximadamente 2.700 caracteres: mediana 0,41 ms e p95 0,49 ms. Medição com `time.perf_counter`, sem rede, coleta externa, renderização ou inicialização Vercel. Não é uma promessa de tempo por URL nem um comparativo de produção. A redução estrutural foi verificada por subprocesso: importar a aplicação e executar `/api/observe` não importa numpy, sklearn, spaCy ou joblib.

38 testes Python passaram localmente, mais 5 testes Node do roteiro. Os 2 testes spaCy requerem Linux porque o Windows local bloqueia a DLL; seguem obrigatórios no CI. Não se removeu medição linguística silenciosamente.

Referências educacionais consultadas: [método do Comprova](https://projetocomprova.com.br/about/) e [busca por imagens do Google](https://support.google.com/websearch/answer/1325808?hl=pt-BR). As instruções são próprias, sem copiar textos dessas fontes. Não houve avaliação com pessoas reais nesta etapa.
