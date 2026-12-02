export default function MethodologyStepper({ t, activeStepTab, onSelectStep }) {
  const m = t.methodology

  return (
    <section className="section section-muted" id="methodology">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">{m.eyebrow}</span>
          <h2>{m.title}</h2>
          <p>{m.subtitle}</p>
        </div>

        <div className="method-pipeline">
          {m.steps.map((item) => {
            const isActive = activeStepTab === item.tabId
            return (
              <button
                key={item.step}
                type="button"
                className={`method-step-btn ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectStep(item.tabId)
                  const el = document.getElementById('simulator')
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              >
                <span className="method-step-num">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.shortDesc}</p>
                <div
                  style={{
                    marginTop: '0.85rem',
                    paddingTop: '0.7rem',
                    borderTop: isActive
                      ? '1px solid rgba(255,255,255,0.18)'
                      : '1px solid var(--border-subtle)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: isActive ? '#bbf7d0' : 'var(--accent-emerald)',
                  }}
                >
                  {m.outputPrefix} {item.output}
                </div>
              </button>
            )
          })}
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: '0.75rem' }}>{m.aimTitle}</h3>
            <p>{m.aimText}</p>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '0.75rem' }}>{m.objTitle}</h3>
            <ul style={{ margin: 0, paddingLeft: '1.15rem', color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              {m.objectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
