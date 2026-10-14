import { lazy, Suspense } from 'react'
import { ArrowDown } from 'lucide-react'
const AIVisualization = lazy(() => import('../AIVisualization'))

export function Header() {
  return (
    <header className="site-header">
      <a href="#home" className="brand" aria-label="C1NC0 início">
        <span className="brand-mark">
          <span />
          <span />
          <span />
          <span />
          <span />
        </span>
        <span>C1NC0</span>
      </a>
      <nav>
        <a href="#metodo">Como funciona</a>
        <a href="#sobre">Sobre</a>
      </nav>
      <div className="ai-status">
        <span className="status-dot" />
        LEITURA ASSISTIDA
      </div>
    </header>
  )
}
export function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-copy">
        <div className="kicker">
          <span className="kicker-line" /> FERRAMENTA DE LEITURA CRÍTICA{' '}
          <span className="kicker-id">Nº 001</span>
        </div>
        <h1>
          Informação merece
          <br />
          ser <span>investigada.</span>
        </h1>
        <p>
          Explore os indícios por trás de uma notícia.
          <br className="desktop-break" /> Uma leitura mais atenta começa com as
          perguntas certas.
        </p>
        <a className="hero-link" href="#analisador">
          Começar análise <ArrowDown size={14} />
        </a>
      </div>
      <div className="hero-art">
        <div className="art-orbit orbit-one" />
        <div className="art-orbit orbit-two" />
        <div className="art-crosshair">+</div>
        <Suspense fallback={<div className="ai-visual" aria-hidden="true" />}>
          <AIVisualization />
        </Suspense>
        <span className="art-caption">
          <span className="pulse-dot" /> NÚCLEO DE ANÁLISE <span>01 / 05</span>
        </span>
      </div>
      <div className="hero-index">
        01 <span /> UMA CAMADA A MAIS
      </div>
    </section>
  )
}
export function Footer() {
  return (
    <footer className="footer" id="sobre">
      <a href="#home" className="brand footer-brand">
        <span className="brand-mark">
          <span />
          <span />
          <span />
          <span />
          <span />
        </span>
        <span>C1NC0</span>
      </a>
      <p>
        Ferramenta de apoio à avaliação
        <br />
        da confiabilidade da informação.
      </p>
      <div className="footer-right">
        <span>
          TECNOLOGIA A SERVIÇO
          <br />
          DO PENSAMENTO CRÍTICO.
        </span>
        <span className="footer-copy">
          © C1NC0 · {new Date().getFullYear()}
        </span>
      </div>
    </footer>
  )
}
