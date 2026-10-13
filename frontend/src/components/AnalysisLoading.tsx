export default function AnalysisLoading() {
  return (
    <div className="loading-panel" role="status" aria-live="polite">
      <span className="eyebrow">LEITURA EM ANDAMENTO</span>
      <h3>Aguardando a página…</h3>
      <p>
        O site consultado pode demorar ou bloquear a leitura. Quando ele
        responder, mostraremos as pistas e um roteiro para você conferir.
      </p>
    </div>
  )
}
