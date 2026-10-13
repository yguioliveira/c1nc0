import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  FileText,
  Fingerprint,
  Link2,
  Orbit,
  ScanSearch,
} from 'lucide-react'
import { formatDateParts } from '../../lib/date'
import type { Evidence, NewsAnalysis } from '../../types'

function formatDateEvidence(item: Evidence, text: string) {
  const prefix = 'Data que aparece na página: '
  if (item.icon !== 'date' || !text.startsWith(prefix)) return text
  const formatted = formatDateParts(
    text.slice(prefix.length).replace(/\.$/, ''),
  )
  return `${prefix}${formatted.date}${formatted.time ? ` às ${formatted.time}` : ''}.`
}
const iconMap = {
  coherence: FileText,
  links: Link2,
  origin: Fingerprint,
  date: Clock3,
}
const evidenceHelp = {
  coherence: [
    'Comparação de palavras, não de sentido.',
    'Leia a matéria completa e veja se a manchete respeita as condições e ressalvas.',
  ],
  links: [
    'Ter referências não comprova a afirmação.',
    'Abra o documento ou declaração original e compare com o que a notícia diz.',
  ],
  origin: [
    'É a autoria e o site declarados na página.',
    'Confira quem responde pela publicação e se outras fontes fizeram apuração independente.',
  ],
  date: [
    'Data da página não confirma quando o fato aconteceu.',
    'Compare dia, ano e local. Procure atualizações ou correções.',
  ],
}
function EvidenceCard({ item, index }: { item: Evidence; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const Icon = iconMap[item.icon]
  return (
    <motion.article
      className={`evidence-card tone-${item.tone} ${expanded ? 'expanded' : ''}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
    >
      <button
        className="card-main"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <span className="card-topline">
          <span className="card-icon">
            <Icon size={16} />
          </span>
          <span className="card-number">OBS. 0{index + 1}</span>
          <ChevronDown className="expand-icon" size={15} />
        </span>
        <span className="card-title">{item.title}</span>
        <span className="card-detail">{item.detail}</span>
        <span className="card-value">
          {item.value}
          <ArrowUpRight size={13} />
        </span>
      </button>
      <div className="evidence-action">
        <p>{evidenceHelp[item.icon][0]}</p>
        <strong>O que fazer</strong>
        <p>{evidenceHelp[item.icon][1]}</p>
      </div>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            className="card-notes"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <ul>
              {item.bullets.map((b) => (
                <li key={b}>{formatDateEvidence(item, b)}</li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}
function NewsSummary({ result }: { result: NewsAnalysis }) {
  const publication = formatDateParts(result.date)
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <motion.section
      className="summary-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div
        className={`summary-image ${result.imageUrl && !imageFailed ? 'has-image' : ''}`}
      >
        {result.imageUrl && !imageFailed && (
          <img
            className="summary-photo"
            src={result.imageUrl}
            alt={`Imagem principal da notícia: ${result.title}`}
            onError={() => setImageFailed(true)}
          />
        )}
        <div className="image-grid" />
        <span className="image-tag">
          <ScanSearch size={12} />{' '}
          {result.imageUrl && !imageFailed
            ? 'IMAGEM DA NOTÍCIA'
            : 'PÁGINA ANALISADA'}
        </span>
        {(!result.imageUrl || imageFailed) && (
          <div className="image-center">
            <Orbit size={36} strokeWidth={1} />
            <span>c1 / scan</span>
          </div>
        )}
      </div>
      <div className="summary-content">
        <div className="summary-label">
          <span className="live-mark" /> RESUMO DA NOTÍCIA{' '}
          <span className="summary-demo">CONTEÚDO DA PÁGINA</span>
        </div>
        <h3>{result.title}</h3>
        <p>{result.summary}</p>
        <div className="summary-meta">
          <span>
            <span className="meta-key">SITE</span>
            {result.domain}
          </span>
          <span className="publication-meta">
            <span className="meta-key">PUBLICADA EM</span>
            <span className="publication-values">
              <CalendarDays size={14} />
              <time dateTime={result.date}>{publication.date}</time>
              {publication.time && (
                <span className="publication-time">
                  <Clock3 size={13} />
                  <time dateTime={result.date}>{publication.time}</time>
                </span>
              )}
            </span>
          </span>
          <span>
            <span className="meta-key">AUTORIA</span>
            {result.author ?? 'Não localizada na página'}
          </span>
        </div>
      </div>
    </motion.section>
  )
}
export default function EvidenceOverview({ result }: { result: NewsAnalysis }) {
  return (
    <section className="results-section">
      <div className="results-heading">
        <div>
          <div className="section-marker">
            <span>02</span>
            <span className="marker-rule" /> LEITURA DOS ELEMENTOS
          </div>
          <h2>
            O que encontramos<span className="heading-period">.</span>
          </h2>
        </div>
        <span className="cards-hint">
          SELECIONE UM CARTÃO
          <br />
          PARA EXPLORAR OS DETALHES <ArrowDown size={13} />
        </span>
      </div>
      <NewsSummary result={result} />
      <div className="evidence-grid">
        {result.evidence.map((item, i) => (
          <EvidenceCard key={item.title} item={item} index={i} />
        ))}
      </div>
    </section>
  )
}
