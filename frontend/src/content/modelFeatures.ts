export const classLabel = (value: 'fake' | 'true') =>
  value === 'fake'
    ? 'Padrões mais próximos de notícias marcadas como falsas'
    : 'Padrões mais próximos de notícias marcadas como verdadeiras'
export const featureDirectionLabel = (value: 'fake' | 'true' | 'neutral') =>
  value === 'fake'
    ? 'Mais próximo de notícias marcadas como falsas'
    : value === 'true'
      ? 'Mais próximo de notícias marcadas como verdadeiras'
      : 'Sem indicação para um dos lados'
export const featureDescriptions: Record<string, string> = {
  'Links externos':
    'Observa se o texto aponta para páginas fora do próprio site.',
  'Sites externos citados':
    'Observa a variedade de sites apontados pela matéria.',
  'Palavras identificadas':
    'Representa a extensão do conteúdo que pôde ser lido.',
  'Palavras no texto': 'Considera o volume de texto analisado junto ao título.',
  'Palavras diferentes': 'Observa a variedade de termos usados na matéria.',
  Verbos: 'Observa como ações e acontecimentos são descritos.',
  'Substantivos e nomes':
    'Considera a presença de pessoas, lugares e assuntos nomeados.',
  Adjetivos:
    'Observa palavras usadas para caracterizar pessoas, fatos ou situações.',
  Advérbios:
    'Considera palavras que dão circunstância ou intensidade às afirmações.',
  Pronomes: 'Observa como pessoas e elementos são retomados no texto.',
  'Verbos de possibilidade ou ordem':
    'Observa construções de hipótese, possibilidade ou orientação.',
  'Palavras em maiúsculas':
    'Maiúsculas podem ser siglas ou ênfase. Não identificam mentira.',
  'Caracteres do texto': 'Representa a extensão total do conteúdo analisado.',
  'Palavras por frase, em média':
    'Observa se as frases tendem a ser mais curtas ou mais longas.',
  'Letras por palavra, em média':
    'Observa o comprimento médio das palavras usadas.',
  'Indicação de erros de escrita':
    'Este aspecto não pôde ser medido nesta análise.',
  'Adjetivos e advérbios em relação a verbos e substantivos':
    'Observa a proporção entre palavras descritivas e palavras que nomeiam ou indicam ações.',
  'Variedade de palavras':
    'Descreve a escrita. Não mede precisão, qualidade das fontes ou veracidade.',
  'Palavras do título presentes no texto':
    'Procura palavras iguais entre título e texto. Não entende significado, exagero ou verdade.',
}
