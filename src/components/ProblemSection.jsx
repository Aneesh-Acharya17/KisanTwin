const ICONS = ['🌦️', '🛠️', '🌬️', '🗣️']

export default function ProblemSection({ t }) {
  const p = t.problem

  return (
    <section className="section" id="problem">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">{p.eyebrow}</span>
          <h2>{p.title}</h2>
          <p>{p.subtitle}</p>
        </div>

        <div className="grid-4">
          {p.cards.map((card, idx) => (
            <article key={card.title} className="card">
              <div className="card-icon" aria-hidden="true">
                {ICONS[idx]}
              </div>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--accent-emerald)',
                  marginBottom: '0.4rem',
                }}
              >
                {card.tag}
              </div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </article>
          ))}
        </div>

        <div className="callout-banner">
          <div>
            <strong>{p.whoLabel}</strong> {p.whoText}
          </div>
          <div>
            <strong>{p.whyLabel}</strong> {p.whyText}
          </div>
        </div>
      </div>
    </section>
  )
}
