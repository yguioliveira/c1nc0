import { useEffect, useState } from 'react'
import { Check, CircleHelp, Waypoints } from 'lucide-react'
import type { NewsAnalysis } from '../../types'

function checklistStorageKey(url: string) {
  let hash = 2166136261
  for (let index = 0; index < url.length; index++)
    hash = Math.imul(hash ^ url.charCodeAt(index), 16777619)
  return `c1nc0-checklist-${(hash >>> 0).toString(36)}`
}
export default function ReflectionSections({
  result,
}: {
  result: NewsAnalysis
}) {
  const storageKey = checklistStorageKey(result.sourceUrl)
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(storageKey) || '{}',
      )
      return saved && typeof saved === 'object' && !Array.isArray(saved)
        ? (saved as Record<string, boolean>)
        : {}
    } catch {
      return {}
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checked))
    } catch {
      /* Keep checklist usable if browser storage is unavailable. */
    }
  }, [storageKey, checked])
  const checkedCount = result.checklist.filter(
    (item) => checked[item.id],
  ).length
  const progress = result.checklist.length
    ? (checkedCount / result.checklist.length) * 100
    : 0
  return (
    <section className="reflection-grid">
      <div className="unknowns article-review">
        <div className="reflection-top">
          <span className="reflection-symbol">
            <CircleHelp size={17} />
          </span>
          <span>04 / INFORMAÇÕES DA MATÉRIA</span>
        </div>
        <h3>
          Trechos para conferir<span>.</span>
        </h3>
        <p>
          Selecionamos afirmações, números ou falas que você pode comparar com
          as fontes originais.
        </p>
        {result.keyPoints.length ? (
          <ol className="article-points">
            {result.keyPoints.map((point, index) => (
              <li key={`${index}-${point}`}>
                <span>0{index + 1}</span>
                <blockquote>{point}</blockquote>
              </li>
            ))}
          </ol>
        ) : (
          <p className="no-points">
            Não foi possível extrair trechos suficientes desta página. Você
            ainda pode conferir os dados, as fontes e a data indicados nos
            cartões acima.
          </p>
        )}
        <div className="review-limits">
          <h4>O que esta leitura não confirma</h4>
          <ul>
            {result.unknowns.map((item) => (
              <li key={item}>
                <span className="unknown-dash">—</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="questions article-checklist">
        <div className="reflection-top">
          <span className="reflection-symbol">
            <Waypoints size={17} />
          </span>
          <span>05 / SUA CONFERÊNCIA</span>
        </div>
        <h3>
          Checklist da notícia<span>.</span>
        </h3>
        <p>
          Marque cada item depois de conferir. As perguntas consideram o título,
          os trechos e os dados encontrados nesta matéria.
        </p>
        <div className="checklist-progress" aria-live="polite">
          <div>
            <span>
              {checkedCount} de {result.checklist.length} conferidos
            </span>
            <span>Etapas do seu roteiro</span>
          </div>
          <div className="checklist-track">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
        <ol className="checklist-list">
          {result.checklist.map((item, index) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(checked[item.id])}
                  onChange={(event) =>
                    setChecked((current) => ({
                      ...current,
                      [item.id]: event.target.checked,
                    }))
                  }
                />
                <span className="checklist-box">
                  <Check size={13} />
                </span>
                <span className="checklist-copy">
                  <span className="checklist-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {item.text}
                </span>
              </label>
            </li>
          ))}
        </ol>
        <div className="next-check" role="status">
          <strong>
            {checkedCount === result.checklist.length
              ? 'Revise as evidências antes de compartilhar'
              : 'Seu próximo passo'}
          </strong>
          <p>
            {result.checklist.find((item) => !checked[item.id])?.text ??
              'Concluir a lista não confirma os fatos. Revise se as fontes são independentes, atuais e sustentam exatamente a afirmação. Se houver dúvida, não compartilhe como fato.'}
          </p>
          <a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">
            Abrir a publicação original ↗
          </a>
        </div>
        <p className="checklist-note">
          As marcações registram seu percurso, não a veracidade da notícia. Se
          uma fonte não sustentar a afirmação, espere antes de compartilhar.
        </p>
      </div>
    </section>
  )
}
