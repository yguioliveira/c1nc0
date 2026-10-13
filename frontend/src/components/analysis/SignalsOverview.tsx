import { ChevronDown, CircleHelp } from 'lucide-react'
import {
  classLabel,
  featureDirectionLabel,
  featureDescriptions,
} from '../../content/modelFeatures'
import type { NaiveBayesResult, NewsAnalysis } from '../../types'

function FeatureSignal({
  item,
}: {
  item: NaiveBayesResult['featureEvidence'][number]
}) {
  const state = item.available ? item.direction : 'unavailable'
  const resultLabel = item.available
    ? featureDirectionLabel(item.direction)
    : 'Não foi possível avaliar este aspecto'
  return (
    <article className="nb-signal-row">
      <div className="nb-signal-copy">
        <strong>{item.name}</strong>
        <p>
          {featureDescriptions[item.name] ??
            'Aspecto observado pelo modelo na matéria.'}
        </p>
      </div>
      <span className={`nb-signal-result signal-result-${state}`}>
        {resultLabel}
      </span>
    </article>
  )
}
function PracticalSignals({ result }: { result: NewsAnalysis }) {
  const metrics = result.naiveBayes.metricValues
  const signals = [
    {
      title: 'Fontes citadas',
      value: metrics
        ? `${metrics.externalLinks} links · ${metrics.externalDomains} sites`
        : 'Contagem indisponível',
      meaning:
        'Ajuda a encontrar documentos, estudos ou declarações. Muitos sites podem repetir a mesma fonte.',
      action:
        'Abra as referências da matéria. Procure o documento original e confira se ele sustenta a afirmação.',
      limit:
        'Os links não foram abertos pelo programa; quantidade não mede confiabilidade.',
    },
    {
      title: 'Título e texto',
      value: metrics
        ? `${metrics.titleCoherence}% das palavras do título aparecem no texto`
        : 'Comparação indisponível',
      meaning:
        'Mostra apenas palavras em comum. Serve como convite para comparar a manchete com a explicação completa.',
      action:
        'Leia além do título e confira quem fez a afirmação, as condições e as ressalvas.',
      limit:
        'Palavras repetidas não confirmam sentido, coerência ou veracidade.',
    },
    {
      title: 'Conteúdo disponível',
      value: metrics
        ? `${metrics.wordCount} palavras lidas`
        : 'Contagem indisponível',
      meaning:
        'Mostra quanto texto entrou na análise. Uma captura curta pode deixar partes da notícia de fora.',
      action:
        'Abra a publicação e compare com os trechos abaixo. Consulte a versão completa se faltar contexto.',
      limit: 'Comprimento de texto não é qualidade da informação.',
    },
  ]
  return (
    <div className="practical-signals">
      {signals.map((signal) => (
        <article key={signal.title}>
          <h3>{signal.title}</h3>
          <p className="practical-value">{signal.value}</p>
          <p>{signal.meaning}</p>
          <h4>Como isso ajuda você</h4>
          <p>{signal.action}</p>
          <p className="signal-limit">{signal.limit}</p>
        </article>
      ))}
    </div>
  )
}
function AttentionMenu({
  points,
}: {
  points: NewsAnalysis['attentionPoints']
}) {
  return (
    <details className="nb-attention-menu" open>
      <summary>
        <span>
          <small>PONTOS DE ATENÇÃO DA PÁGINA</small>
          <strong>O que vale conferir nesta notícia</strong>
        </span>
        <ChevronDown size={16} />
      </summary>
      <p>
        Observações baseadas no conteúdo e nos links que a página apresenta.
        Elas não são um veredito sobre a notícia.
      </p>
      <ul>
        {points.map((point, index) => (
          <li key={`${point.title}-${index}`}>
            <span className="attention-marker">0{index + 1}</span>
            <div>
              <strong>{point.title}</strong>
              <p>{point.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </details>
  )
}
export default function SignalsOverview({ result }: { result: NewsAnalysis }) {
  const analysis = result.naiveBayes
  return (
    <section className="distribution-section nb-section" id="metodo">
      <div className="distribution-copy">
        <div className="section-marker">
          <span>03</span>
          <span className="marker-rule" /> PISTAS PARA INVESTIGAR
        </div>
        <h2>
          Entenda a pista.
          <br />
          <span>Saiba o que fazer.</span>
        </h2>
        <p>
          Estas medidas ajudam a escolher onde olhar. A confirmação depende das
          fontes que você consultar.
        </p>
        <div className="distribution-disclaimer">
          <CircleHelp size={20} />
          <span>
            Nenhuma contagem ou padrão de escrita comprova uma notícia.
          </span>
        </div>
      </div>
      <div className="distribution-chart nb-comparison">
        <PracticalSignals result={result} />
        <AttentionMenu points={result.attentionPoints} />
        <details className="technical-disclosure">
          <summary>
            Explorar os modelos e as 19 medidas de texto (opcional)
          </summary>
          <p>
            São medidas estruturais, não 19 verificações dos fatos. Itens não
            medidos usam referências aprendidas no treinamento. Não
            transformamos essas saídas em chance de a notícia ser verdadeira.
          </p>
          <div className="nb-reading-grid">
            <article>
              <span>PADRÕES DO TEXTO</span>
              <strong>{classLabel(analysis.textClass)}</strong>
            </article>
            {analysis.pageClass && (
              <article>
                <span>PADRÕES DA ESTRUTURA</span>
                <strong>{classLabel(analysis.pageClass)}</strong>
              </article>
            )}
          </div>
          <p>{analysis.disclaimer}</p>
          <div className="nb-signal-list">
            {analysis.featureEvidence.map((item) => (
              <FeatureSignal item={item} key={item.name} />
            ))}
          </div>
        </details>
      </div>
    </section>
  )
}
