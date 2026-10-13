import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CalendarDays, Clock3, Sparkles, X } from 'lucide-react'
import { Header, Hero, Footer } from './components/layout/SiteLayout'
import URLAnalyzer from './components/analysis/URLAnalyzer'
import EvidenceOverview from './components/analysis/EvidenceOverview'
import SignalsOverview from './components/analysis/SignalsOverview'
import ReflectionSections from './components/analysis/ReflectionSections'
import AnalysisLoading from './components/AnalysisLoading'
import FeedbackWidget from './components/FeedbackWidget'
import TransparencyNotice from './components/TransparencyNotice'
import { analyzeNews } from './services/analyzeNews'
import { formatDateParts } from './lib/date'
import type { NewsAnalysis } from './types'
import './styles/analysis.css'

export default function App() {
  const [phase, setPhase] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  )
  const [result, setResult] = useState<NewsAnalysis | null>(null)
  const [error, setError] = useState('')
  const [analyzerKey, setAnalyzerKey] = useState(0)
  const busy = phase === 'loading'
  const analyzedAt = formatDateParts(new Date().toISOString())
  useEffect(() => {
    let frame = 0
    const move = (event: MouseEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty(
          '--pointer-x',
          `${(event.clientX / window.innerWidth - 0.5) * 20}px`,
        )
        document.documentElement.style.setProperty(
          '--pointer-y',
          `${(event.clientY / window.innerHeight - 0.5) * 14}px`,
        )
      })
    }
    const scroll = () =>
      document.documentElement.style.setProperty(
        '--scroll-y',
        `${window.scrollY * 0.08}px`,
      )
    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('scroll', scroll)
    }
  }, [])
  const runAnalysis = async (url: string) => {
    setPhase('loading')
    setResult(null)
    setError('')
    try {
      const data = await analyzeNews(url)
      setResult(data)
      setPhase('success')
      window.setTimeout(
        () =>
          document
            .getElementById('analysis-results')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        100,
      )
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Não foi possível analisar essa página. Tente novamente.',
      )
      setPhase('error')
    }
  }
  // Errors stay visible until the reader starts another attempt.
  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="page-grid" />
      <Header />
      <main>
        <Hero />
        <div className="content-wrap">
          <URLAnalyzer key={analyzerKey} onAnalyze={runAnalysis} busy={busy} />
          {phase === 'error' && (
            <div className="global-error" role="alert">
              <X size={16} />
              {error}
            </div>
          )}
          <AnimatePresence mode="wait">
            {busy && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ opacity: 0 }}
              >
                <AnalysisLoading />
              </motion.div>
            )}
            {phase === 'success' && result && (
              <motion.div
                key="results"
                id="analysis-results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <EvidenceOverview result={result} />
                <SignalsOverview result={result} />
                <ReflectionSections result={result} />
                <div className="result-footer">
                  <Sparkles size={14} />
                  <span>ANÁLISE CONCLUÍDA</span>
                  <span className="analysis-timestamp">
                    <CalendarDays size={12} />
                    {analyzedAt.date}
                    <i /> <Clock3 size={12} />
                    {analyzedAt.time}
                  </span>
                  <button
                    onClick={() => {
                      setPhase('idle')
                      setResult(null)
                      setAnalyzerKey((key) => key + 1)
                      document
                        .getElementById('analisador')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }}
                  >
                    ANALISAR OUTRA URL <ArrowRight size={13} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {phase === 'idle' && (
            <div className="method-preview">
              <span className="method-label">NOSSA ABORDAGEM</span>
              <p>Informação não é um binário. É um convite à investigação.</p>
              <span className="method-steps">
                <i>OBSERVAR</i>
                <ArrowRight size={12} />
                <i>CONTEXTUALIZAR</i>
                <ArrowRight size={12} />
                <i>QUESTIONAR</i>
              </span>
              <TransparencyNotice compact />
            </div>
          )}
        </div>
      </main>
      <Footer />
      <FeedbackWidget />
    </div>
  )
}
