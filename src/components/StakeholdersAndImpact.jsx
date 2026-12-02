import { useState } from 'react'
import { STAKEHOLDERS_L10N } from '../data/localizedContent'

export default function StakeholdersAndImpact({ t, siteLang }) {
  const [selectedId, setSelectedId] = useState('farmers')
  const stakeholders = STAKEHOLDERS_L10N[siteLang] || STAKEHOLDERS_L10N.en
  const active = stakeholders.find((s) => s.id === selectedId) || stakeholders[0]
  const imp = t.impact

  return (
    <section className="section section-forest" id="impact">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow eyebrow-dark">{imp.eyebrow}</span>
          <h2>{imp.title}</h2>
          <p>{imp.subtitle}</p>
        </div>

        <div className="stakeholder-layout">
          <div className="stakeholder-nav" role="tablist" aria-label="Stakeholder Groups">
            {stakeholders.map((item) => {
              const isSelected = item.id === active.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`stakeholder-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span>{item.label}</span>
                  <span>→</span>
                </button>
              )
            })}
          </div>

          <div
            className="card"
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              borderColor: 'rgba(255, 255, 255, 0.14)',
              color: '#f8fafc',
            }}
          >
            <div
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: '#86efac',
                marginBottom: '0.45rem',
              }}
            >
              {active.label}
            </div>
            <h3 style={{ fontSize: '1.45rem', marginBottom: '1rem', color: '#fff' }}>
              {active.headline}
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.65rem' }}>
              {active.benefits.map((b) => (
                <li key={b} style={{ color: 'rgba(247,250,248,0.88)', fontSize: '0.97rem' }}>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="impact-cards">
          <div className="impact-card">
            <strong className="tabular">{t.hero.kpi1Val}</strong>
            <div style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{imp.kpi1}</div>
          </div>
          <div className="impact-card">
            <strong className="tabular">{t.hero.kpi3Val}</strong>
            <div style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{imp.kpi2}</div>
          </div>
          <div className="impact-card">
            <strong className="tabular">{t.hero.kpi2Val}</strong>
            <div style={{ fontWeight: 700, marginBottom: '0.35rem' }}>{imp.kpi3}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
