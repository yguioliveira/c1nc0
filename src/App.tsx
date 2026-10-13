import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, FileText, Fingerprint, Link2, LoaderCircle, Orbit, ScanSearch, Shield, Sparkles, Waypoints, X } from 'lucide-react'
const AIVisualization = lazy(() => import('./components/AIVisualization'))
import AnalysisLoading from './components/AnalysisLoading'
import FeedbackWidget from './components/FeedbackWidget'
import TransparencyNotice from './components/TransparencyNotice'
import './naiveBayesResults.css'
import { analyzeNews } from '../services/analyzeNews'
import type { Evidence, NewsAnalysis, NaiveBayesResult } from './types'

function Header() { return <header className="site-header"><a href="#home" className="brand" aria-label="C1NC0 início"><span className="brand-mark"><span /><span /><span /><span /><span /></span><span>C1NC0</span></a><nav><a href="#metodo">Como funciona</a><a href="#sobre">Sobre</a></nav><div className="ai-status"><span className="status-dot" />LEITURA ASSISTIDA</div></header> }
function formatDateParts(raw: string) { const hasTime = /T\d{2}:\d{2}|\d{1,2}:\d{2}/.test(raw); let date: Date; const dateOnly = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/); if (dateOnly) date = new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])); else date = new Date(raw); if (Number.isNaN(date.getTime())) return { date: raw, time: '' }; const dateText = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(date).replace('.', ''); const timeText = hasTime ? new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(date) : ''; return { date: dateText, time: timeText } }
function formatDateEvidence(item: Evidence, text: string) { const prefix = 'Data que aparece na página: '; if (item.icon !== 'date' || !text.startsWith(prefix)) return text; const formatted = formatDateParts(text.slice(prefix.length).replace(/\.$/, '')); return `${prefix}${formatted.date}${formatted.time ? ` às ${formatted.time}` : ''}.` }
function checklistStorageKey(url: string) { let hash = 2166136261; for (let index = 0; index < url.length; index++) hash = Math.imul(hash ^ url.charCodeAt(index), 16777619); return `c1nc0-checklist-${(hash >>> 0).toString(36)}` }
function Hero() { return <section className="hero" id="home"><div className="hero-copy"><div className="kicker"><span className="kicker-line" /> FERRAMENTA DE LEITURA CRÍTICA <span className="kicker-id">Nº 001</span></div><h1>Informação merece<br />ser <span>investigada.</span></h1><p>Explore os indícios por trás de uma notícia.<br className="desktop-break" /> Uma leitura mais atenta começa com as perguntas certas.</p><a className="hero-link" href="#analisador">Começar análise <ArrowDown size={14} /></a></div><div className="hero-art"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-crosshair">+</div><Suspense fallback={<div className="ai-visual" aria-hidden="true" />}><AIVisualization /></Suspense><span className="art-caption"><span className="pulse-dot" /> NÚCLEO DE ANÁLISE <span>01 / 05</span></span></div><div className="hero-index">01 <span /> UMA CAMADA A MAIS</div></section> }
function URLAnalyzer({ onAnalyze, busy }: { onAnalyze: (url: string) => void; busy: boolean }) { const [url, setUrl] = useState(''); const [error, setError] = useState(''); const submit = (event: FormEvent) => { event.preventDefault(); try { const parsed = new URL(url.trim()); if (parsed.protocol !== 'https:' || !parsed.hostname.includes('.')) throw new Error(); setError(''); onAnalyze(parsed.toString()) } catch { setError('Insira um endereço completo, incluindo https://, para começar.') } }; return <section className="analyzer-wrap" id="analisador"><div className="section-marker"><span>01</span><span className="marker-rule" /> URL DA NOTÍCIA</div><div className="analyzer-head"><div><h2>Por onde começamos?</h2><p>Insira o link de uma matéria que você quer observar mais de perto.</p></div><span className="input-index">LINK_01</span></div><form className={`url-form ${error ? 'has-error' : ''}`} onSubmit={submit} noValidate><Link2 className="input-icon" size={18} /><label className="sr-only" htmlFor="news-url">URL da notícia</label><input id="news-url" type="url" placeholder="Cole aqui o link da notícia..." value={url} onChange={e => { setUrl(e.target.value); setError('') }} disabled={busy} aria-describedby={error ? 'url-error' : undefined} />{url && <button type="button" className="clear-button" onClick={() => setUrl('')} aria-label="Limpar endereço"><X size={15} /></button>}<button className="analyze-button" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={15} /> LENDO</> : <>ANALISAR <ArrowRight size={15} /></>}</button></form>{error && <p id="url-error" className="form-error" role="alert">{error}</p>}<div className="input-foot"><span><Shield size={13} /> Analisamos apenas informações públicas da página.</span><span>COLE O LINK DE UMA NOTÍCIA</span></div></section> }
const iconMap = { coherence: FileText, links: Link2, origin: Fingerprint, date: Clock3 }
const evidenceHelp = {
  coherence: ['Comparação de palavras, não de sentido.', 'Leia a matéria completa e veja se a manchete respeita as condições e ressalvas.'],
  links: ['Ter referências não comprova a afirmação.', 'Abra o documento ou declaração original e compare com o que a notícia diz.'],
  origin: ['É a autoria e o site declarados na página.', 'Confira quem responde pela publicação e se outras fontes fizeram apuração independente.'],
  date: ['Data da página não confirma quando o fato aconteceu.', 'Compare dia, ano e local. Procure atualizações ou correções.'],
}
function EvidenceCard({ item, index }: { item: Evidence; index: number }) { const [expanded, setExpanded] = useState(false); const Icon = iconMap[item.icon]; return <motion.article className={`evidence-card tone-${item.tone} ${expanded ? 'expanded' : ''}`} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: .45, delay: index * .08 }}><button className="card-main" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}><span className="card-topline"><span className="card-icon"><Icon size={16} /></span><span className="card-number">OBS. 0{index + 1}</span><ChevronDown className="expand-icon" size={15} /></span><span className="card-title">{item.title}</span><span className="card-detail">{item.detail}</span><span className="card-value">{item.value}<ArrowUpRight size={13} /></span></button><div className="evidence-action"><p>{evidenceHelp[item.icon][0]}</p><strong>O que fazer</strong><p>{evidenceHelp[item.icon][1]}</p></div><AnimatePresence initial={false}>{expanded && <motion.div className="card-notes" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><ul>{item.bullets.map(b => <li key={b}>{formatDateEvidence(item, b)}</li>)}</ul></motion.div>}</AnimatePresence></motion.article> }
function NewsSummary({ result }: { result: NewsAnalysis }) {
  const publication = formatDateParts(result.date)
  const [imageFailed, setImageFailed] = useState(false)
  return <motion.section className="summary-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
    <div className={`summary-image ${result.imageUrl && !imageFailed ? 'has-image' : ''}`}>
      {result.imageUrl && !imageFailed && <img className="summary-photo" src={result.imageUrl} alt={`Imagem principal da notícia: ${result.title}`} onError={() => setImageFailed(true)} />}
      <div className="image-grid" />
      <span className="image-tag"><ScanSearch size={12} /> {result.imageUrl && !imageFailed ? 'IMAGEM DA NOTÍCIA' : 'PÁGINA ANALISADA'}</span>
      {(!result.imageUrl || imageFailed) && <div className="image-center"><Orbit size={36} strokeWidth={1} /><span>c1 / scan</span></div>}
    </div>
    <div className="summary-content"><div className="summary-label"><span className="live-mark" /> RESUMO DA NOTÍCIA <span className="summary-demo">CONTEÚDO DA PÁGINA</span></div><h3>{result.title}</h3><p>{result.summary}</p><div className="summary-meta"><span><span className="meta-key">SITE</span>{result.domain}</span><span className="publication-meta"><span className="meta-key">PUBLICADA EM</span><span className="publication-values"><CalendarDays size={14} /><time dateTime={result.date}>{publication.date}</time>{publication.time && <span className="publication-time"><Clock3 size={13} /><time dateTime={result.date}>{publication.time}</time></span>}</span></span><span><span className="meta-key">AUTORIA</span>{result.author ?? 'Não localizada na página'}</span></div></div>
  </motion.section>
}
function EvidenceOverview({ result }: { result: NewsAnalysis }) { return <section className="results-section"><div className="results-heading"><div><div className="section-marker"><span>02</span><span className="marker-rule" /> LEITURA DOS ELEMENTOS</div><h2>O que encontramos<span className="heading-period">.</span></h2></div><span className="cards-hint">SELECIONE UM CARTÃO<br />PARA EXPLORAR OS DETALHES <ArrowDown size={13} /></span></div><NewsSummary result={result} /><div className="evidence-grid">{result.evidence.map((item, i) => <EvidenceCard key={item.title} item={item} index={i} />)}</div></section> }
const classLabel = (value: 'fake' | 'true') => value === 'fake' ? 'Padrões mais próximos de notícias marcadas como falsas' : 'Padrões mais próximos de notícias marcadas como verdadeiras'
const featureDirectionLabel = (value: 'fake' | 'true' | 'neutral') => value === 'fake' ? 'Mais próximo de notícias marcadas como falsas' : value === 'true' ? 'Mais próximo de notícias marcadas como verdadeiras' : 'Sem indicação para um dos lados'
const featureDescriptions: Record<string, string> = {
  'Links externos': 'Observa se o texto aponta para páginas fora do próprio site.',
  'Sites externos citados': 'Observa a variedade de sites apontados pela matéria.',
  'Palavras identificadas': 'Representa a extensão do conteúdo que pôde ser lido.',
  'Palavras no texto': 'Considera o volume de texto analisado junto ao título.',
  'Palavras diferentes': 'Observa a variedade de termos usados na matéria.',
  'Verbos': 'Observa como ações e acontecimentos são descritos.',
  'Substantivos e nomes': 'Considera a presença de pessoas, lugares e assuntos nomeados.',
  'Adjetivos': 'Observa palavras usadas para caracterizar pessoas, fatos ou situações.',
  'Advérbios': 'Considera palavras que dão circunstância ou intensidade às afirmações.',
  'Pronomes': 'Observa como pessoas e elementos são retomados no texto.',
  'Verbos de possibilidade ou ordem': 'Observa construções de hipótese, possibilidade ou orientação.',
  'Palavras em maiúsculas': 'Maiúsculas podem ser siglas ou ênfase. Não identificam mentira.',
  'Caracteres do texto': 'Representa a extensão total do conteúdo analisado.',
  'Palavras por frase, em média': 'Observa se as frases tendem a ser mais curtas ou mais longas.',
  'Letras por palavra, em média': 'Observa o comprimento médio das palavras usadas.',
  'Indicação de erros de escrita': 'Este aspecto não pôde ser medido nesta análise.',
  'Adjetivos e advérbios em relação a verbos e substantivos': 'Observa a proporção entre palavras descritivas e palavras que nomeiam ou indicam ações.',
  'Variedade de palavras': 'Descreve a escrita. Não mede precisão, qualidade das fontes ou veracidade.',
  'Palavras do título presentes no texto': 'Procura palavras iguais entre título e texto. Não entende significado, exagero ou verdade.',
}
function FeatureSignal({ item }: { item: NaiveBayesResult['featureEvidence'][number] }) {
  const state = item.available ? item.direction : 'unavailable'
  const resultLabel = item.available ? featureDirectionLabel(item.direction) : 'Não foi possível avaliar este aspecto'
  return <article className="nb-signal-row">
    <div className="nb-signal-copy"><strong>{item.name}</strong><p>{featureDescriptions[item.name] ?? 'Aspecto observado pelo modelo na matéria.'}</p></div>
    <span className={`nb-signal-result signal-result-${state}`}>{resultLabel}</span>
  </article>
}
function PracticalSignals({ result }: { result: NewsAnalysis }) {
  const metrics = result.naiveBayes.metricValues
  const signals = [
    { title: 'Fontes citadas', value: metrics ? `${metrics.externalLinks} links · ${metrics.externalDomains} sites` : 'Contagem indisponível', meaning: 'Ajuda a encontrar documentos, estudos ou declarações. Muitos sites podem repetir a mesma fonte.', action: 'Abra as referências da matéria. Procure o documento original e confira se ele sustenta a afirmação.', limit: 'Os links não foram abertos pelo programa; quantidade não mede confiabilidade.' },
    { title: 'Título e texto', value: metrics ? `${metrics.titleCoherence}% das palavras do título aparecem no texto` : 'Comparação indisponível', meaning: 'Mostra apenas palavras em comum. Serve como convite para comparar a manchete com a explicação completa.', action: 'Leia além do título e confira quem fez a afirmação, as condições e as ressalvas.', limit: 'Palavras repetidas não confirmam sentido, coerência ou veracidade.' },
    { title: 'Conteúdo disponível', value: metrics ? `${metrics.wordCount} palavras lidas` : 'Contagem indisponível', meaning: 'Mostra quanto texto entrou na análise. Uma captura curta pode deixar partes da notícia de fora.', action: 'Abra a publicação e compare com os trechos abaixo. Consulte a versão completa se faltar contexto.', limit: 'Comprimento de texto não é qualidade da informação.' },
  ]
  return <div className="practical-signals">{signals.map(signal => <article key={signal.title}><h3>{signal.title}</h3><p className="practical-value">{signal.value}</p><p>{signal.meaning}</p><h4>Como isso ajuda você</h4><p>{signal.action}</p><p className="signal-limit">{signal.limit}</p></article>)}</div>
}
function AttentionMenu({ points }: { points: NewsAnalysis['attentionPoints'] }) {
  return <details className="nb-attention-menu" open>
    <summary><span><small>PONTOS DE ATENÇÃO DA PÁGINA</small><strong>O que vale conferir nesta notícia</strong></span><ChevronDown size={16} /></summary>
    <p>Observações baseadas no conteúdo e nos links que a página apresenta. Elas não são um veredito sobre a notícia.</p>
    <ul>{points.map((point, index) => <li key={`${point.title}-${index}`}><span className="attention-marker">0{index + 1}</span><div><strong>{point.title}</strong><p>{point.detail}</p></div></li>)}</ul>
  </details>
}
function NaiveBayesOverview({ result }: { result: NewsAnalysis }) {
  const analysis = result.naiveBayes
  return <section className="distribution-section nb-section" id="metodo">
    <div className="distribution-copy"><div className="section-marker"><span>03</span><span className="marker-rule" /> PISTAS PARA INVESTIGAR</div><h2>Entenda a pista.<br /><span>Saiba o que fazer.</span></h2><p>Estas medidas ajudam a escolher onde olhar. A confirmação depende das fontes que você consultar.</p><div className="distribution-disclaimer"><CircleHelp size={20} /><span>Nenhuma contagem ou padrão de escrita comprova uma notícia.</span></div></div>
    <div className="distribution-chart nb-comparison">
      <PracticalSignals result={result} />
      <AttentionMenu points={result.attentionPoints} />
      <details className="technical-disclosure"><summary>Explorar os modelos e as 19 medidas de texto (opcional)</summary><p>São medidas estruturais, não 19 verificações dos fatos. Itens não medidos usam referências aprendidas no treinamento. Não transformamos essas saídas em chance de a notícia ser verdadeira.</p><div className="nb-reading-grid"><article><span>PADRÕES DO TEXTO</span><strong>{classLabel(analysis.textClass)}</strong></article>{analysis.pageClass && <article><span>PADRÕES DA ESTRUTURA</span><strong>{classLabel(analysis.pageClass)}</strong></article>}</div><p>{analysis.disclaimer}</p><div className="nb-signal-list">{analysis.featureEvidence.map(item => <FeatureSignal item={item} key={item.name} />)}</div></details>
    </div>
  </section>
}
function ReflectionSections({ result }: { result: NewsAnalysis }) {
  const storageKey = checklistStorageKey(result.sourceUrl)
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try { const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || '{}'); return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved as Record<string, boolean> : {} } catch { return {} }
  })
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(checked)) } catch { /* Keep checklist usable if browser storage is unavailable. */ } }, [storageKey, checked])
  const checkedCount = result.checklist.filter(item => checked[item.id]).length
  const progress = result.checklist.length ? checkedCount / result.checklist.length * 100 : 0
  return <section className="reflection-grid">
    <div className="unknowns article-review">
      <div className="reflection-top"><span className="reflection-symbol"><CircleHelp size={17} /></span><span>04 / INFORMAÇÕES DA MATÉRIA</span></div>
      <h3>Trechos para conferir<span>.</span></h3>
      <p>Selecionamos afirmações, números ou falas que você pode comparar com as fontes originais.</p>
      {result.keyPoints.length ? <ol className="article-points">{result.keyPoints.map((point, index) => <li key={`${index}-${point}`}><span>0{index + 1}</span><blockquote>{point}</blockquote></li>)}</ol> : <p className="no-points">Não foi possível extrair trechos suficientes desta página. Você ainda pode conferir os dados, as fontes e a data indicados nos cartões acima.</p>}
      <div className="review-limits"><h4>O que esta leitura não confirma</h4><ul>{result.unknowns.map(item => <li key={item}><span className="unknown-dash">—</span>{item}</li>)}</ul></div>
    </div>
    <div className="questions article-checklist">
      <div className="reflection-top"><span className="reflection-symbol"><Waypoints size={17} /></span><span>05 / SUA CONFERÊNCIA</span></div>
      <h3>Checklist da notícia<span>.</span></h3>
      <p>Marque cada item depois de conferir. As perguntas consideram o título, os trechos e os dados encontrados nesta matéria.</p>
      <div className="checklist-progress" aria-live="polite"><div><span>{checkedCount} de {result.checklist.length} conferidos</span><span>Etapas do seu roteiro</span></div><div className="checklist-track"><span style={{ width: `${progress}%` }} /></div></div>
      <ol className="checklist-list">{result.checklist.map((item, index) => <li key={item.id}><label><input type="checkbox" checked={Boolean(checked[item.id])} onChange={event => setChecked(current => ({ ...current, [item.id]: event.target.checked }))} /><span className="checklist-box"><Check size={13} /></span><span className="checklist-copy"><span className="checklist-index">{String(index + 1).padStart(2, '0')}</span>{item.text}</span></label></li>)}</ol>
      <div className="next-check" role="status"><strong>{checkedCount === result.checklist.length ? 'Revise as evidências antes de compartilhar' : 'Seu próximo passo'}</strong><p>{result.checklist.find(item => !checked[item.id])?.text ?? 'Concluir a lista não confirma os fatos. Revise se as fontes são independentes, atuais e sustentam exatamente a afirmação. Se houver dúvida, não compartilhe como fato.'}</p><a href={result.sourceUrl} target="_blank" rel="noopener noreferrer">Abrir a publicação original ↗</a></div>
      <p className="checklist-note">As marcações registram seu percurso, não a veracidade da notícia. Se uma fonte não sustentar a afirmação, espere antes de compartilhar.</p>
    </div>
  </section>
}
function Footer() { return <footer className="footer" id="sobre"><a href="#home" className="brand footer-brand"><span className="brand-mark"><span /><span /><span /><span /><span /></span><span>C1NC0</span></a><p>Ferramenta de apoio à avaliação<br />da confiabilidade da informação.</p><div className="footer-right"><span>TECNOLOGIA A SERVIÇO<br />DO PENSAMENTO CRÍTICO.</span><span className="footer-copy">© C1NC0 · 2025</span></div></footer> }

export default function App() { const [phase, setPhase] = useState<'idle' | 'loading' | 'success' | 'error'>('idle'); const [result, setResult] = useState<NewsAnalysis | null>(null); const [error, setError] = useState(''); const [analyzerKey, setAnalyzerKey] = useState(0); const busy = phase === 'loading'; const analyzedAt = formatDateParts(new Date().toISOString());
  useEffect(() => { let frame = 0; const move = (event: MouseEvent) => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { document.documentElement.style.setProperty('--pointer-x', `${(event.clientX / window.innerWidth - .5) * 20}px`); document.documentElement.style.setProperty('--pointer-y', `${(event.clientY / window.innerHeight - .5) * 14}px`) }) }; const scroll = () => document.documentElement.style.setProperty('--scroll-y', `${window.scrollY * .08}px`); window.addEventListener('mousemove', move, { passive: true }); window.addEventListener('scroll', scroll, { passive: true }); return () => { cancelAnimationFrame(frame); window.removeEventListener('mousemove', move); window.removeEventListener('scroll', scroll) } }, [])
  const runAnalysis = async (url: string) => { setPhase('loading'); setResult(null); setError(''); try { const data = await analyzeNews(url);  setResult(data); setPhase('success'); window.setTimeout(() => document.getElementById('analysis-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100) } catch (reason) { setError(reason instanceof Error ? reason.message : 'Não foi possível analisar essa página. Tente novamente.'); setPhase('error') } }
  // Errors stay visible until the reader starts another attempt.
  return <div className="app-shell"><div className="ambient ambient-one" /><div className="ambient ambient-two" /><div className="page-grid" /><Header /><main><Hero /><div className="content-wrap"><URLAnalyzer key={analyzerKey} onAnalyze={runAnalysis} busy={busy} />{phase === 'error' && <div className="global-error" role="alert"><X size={16} />{error}</div>}<AnimatePresence mode="wait">{busy && <motion.div key="loading" initial={{ opacity: 0, height: 0 }} animate={{ height: 'auto' }} exit={{ opacity: 0 }}><AnalysisLoading /></motion.div>}{phase === 'success' && result && <motion.div key="results" id="analysis-results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .5 }}><EvidenceOverview result={result} /><NaiveBayesOverview result={result} /><ReflectionSections result={result} /><div className="result-footer"><Sparkles size={14} /><span>ANÁLISE CONCLUÍDA</span><span className="analysis-timestamp"><CalendarDays size={12} />{analyzedAt.date}<i /> <Clock3 size={12} />{analyzedAt.time}</span><button onClick={() => { setPhase('idle'); setResult(null); setAnalyzerKey(key => key + 1); document.getElementById('analisador')?.scrollIntoView({ behavior: 'smooth' }) }}>ANALISAR OUTRA URL <ArrowRight size={13} /></button></div></motion.div>}</AnimatePresence>{phase === 'idle' && <div className="method-preview"><span className="method-label">NOSSA ABORDAGEM</span><p>Informação não é um binário. É um convite à investigação.</p><span className="method-steps"><i>OBSERVAR</i><ArrowRight size={12} /><i>CONTEXTUALIZAR</i><ArrowRight size={12} /><i>QUESTIONAR</i></span><TransparencyNotice compact /></div>}</div></main><Footer /><FeedbackWidget /></div>
}
