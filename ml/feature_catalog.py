"""Plain-language explanations of the original 19 structural features."""
EXPLANATIONS = {
    "qtd_links_externos": "Links encontrados que levam a outros sites. Podem ser referências, menus ou anúncios; quantidade não mede confiabilidade.",
    "qtd_dominios_externos": "Endereços de sites diferentes citados nos links. Sites distintos podem repetir a mesma fonte e não ser independentes.",
    "num_tokens": "Contagem aproximada de unidades do texto. Neste extrator, equivale à contagem de palavras.",
    "num_palavras": "Quantidade aproximada de palavras no título e no trecho usado pelo modelo. Ajuda a descrever o tamanho do conteúdo.",
    "num_types": "Quantidade de palavras diferentes, desconsiderando maiúsculas. Repetição ou variedade não prova veracidade.",
    "num_verbos": "Quantidade estimada de verbos. É uma medida gramatical, não uma checagem de fatos.",
    "num_substantivos": "Quantidade estimada de substantivos e nomes próprios. Não confirma a identidade das pessoas citadas.",
    "num_adjetivos": "Quantidade estimada de adjetivos. Um texto descritivo ou opinativo não é automaticamente falso.",
    "num_adverbios": "Quantidade estimada de advérbios. Essa medida descreve a escrita, não a validade da informação.",
    "num_pronomes": "Quantidade estimada de pronomes. É uma medida gramatical, sem valor de prova.",
    "num_verbos_subjuntivo_imperativo": "Verbos estimados nos modos subjuntivo ou imperativo, como hipóteses e pedidos. Não identifica intenção de enganar.",
    "num_palavras_maiusculas": "Palavras escritas inteiramente em maiúsculas. Podem ser siglas ou ênfase; não são prova de mentira.",
    "num_caracteres": "Tamanho do título e do texto usados pelo modelo, incluindo espaços e pontuação.",
    "comprimento_medio_sentenca": "Estimativa da quantidade média de palavras por frase, usando pontuação para separar frases.",
    "comprimento_medio_palavra": "Estimativa do tamanho médio das palavras. Não mede a qualidade das fontes.",
    "percentual_erros_ortograficos": "Não é calculado neste servidor. O modelo usa um valor de referência aprendido no treinamento; ele não revisou a ortografia desta notícia.",
    "emotividade": "Relação entre adjetivos/advérbios e substantivos/verbos. Apesar do nome, não mede emoção real nem identifica mentira.",
    "diversidade_lexical": "Variedade estimada de palavras de conteúdo, agrupando algumas formas da mesma palavra. Não mede a precisão dos fatos.",
    "coerencia_titulos_pct": "Percentual de palavras diferentes do título também presentes no texto. Mede sobreposição de palavras, não coerência factual ou veracidade.",
}

UNITS = {"coerencia_titulos_pct": "%", "percentual_erros_ortograficos": "%"}
