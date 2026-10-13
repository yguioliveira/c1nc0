import { useState, type FormEvent } from 'react'
import { ArrowRight, Link2, LoaderCircle, Shield, X } from 'lucide-react'

export default function URLAnalyzer({
  onAnalyze,
  busy,
}: {
  onAnalyze: (url: string) => void
  busy: boolean
}) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    try {
      const parsed = new URL(url.trim())
      if (parsed.protocol !== 'https:' || !parsed.hostname.includes('.'))
        throw new Error()
      setError('')
      onAnalyze(parsed.toString())
    } catch {
      setError('Insira um endereço completo, incluindo https://, para começar.')
    }
  }
  return (
    <section className="analyzer-wrap" id="analisador">
      <div className="section-marker">
        <span>01</span>
        <span className="marker-rule" /> URL DA NOTÍCIA
      </div>
      <div className="analyzer-head">
        <div>
          <h2>Por onde começamos?</h2>
          <p>
            Insira o link de uma matéria que você quer observar mais de perto.
          </p>
        </div>
        <span className="input-index">LINK_01</span>
      </div>
      <form
        className={`url-form ${error ? 'has-error' : ''}`}
        onSubmit={submit}
        noValidate
      >
        <Link2 className="input-icon" size={18} />
        <label className="sr-only" htmlFor="news-url">
          URL da notícia
        </label>
        <input
          id="news-url"
          type="url"
          placeholder="Cole aqui o link da notícia..."
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setError('')
          }}
          disabled={busy}
          aria-describedby={error ? 'url-error' : undefined}
        />
        {url && (
          <button
            type="button"
            className="clear-button"
            onClick={() => setUrl('')}
            aria-label="Limpar endereço"
          >
            <X size={15} />
          </button>
        )}
        <button className="analyze-button" disabled={busy}>
          {busy ? (
            <>
              <LoaderCircle className="spin" size={15} /> LENDO
            </>
          ) : (
            <>
              ANALISAR <ArrowRight size={15} />
            </>
          )}
        </button>
      </form>
      {error && (
        <p id="url-error" className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="input-foot">
        <span>
          <Shield size={13} /> Analisamos apenas informações públicas da página.
        </span>
        <span>COLE O LINK DE UMA NOTÍCIA</span>
      </div>
    </section>
  )
}
