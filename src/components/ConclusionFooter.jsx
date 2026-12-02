import { TEAM_INFO_L10N } from '../data/localizedContent'

const ICONS = ['🛰️', '🧭', '🌾']

export default function ConclusionFooter({ t, siteLang }) {
  const c = t.conclusion
  const team = TEAM_INFO_L10N[siteLang] || TEAM_INFO_L10N.en

  return (
    <>
      <section className="section section-muted" id="conclusion">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">{c.eyebrow}</span>
            <h2>{c.title}</h2>
          </div>

          <div className="grid-3">
            {c.cards.map((card, idx) => (
              <div key={card.title} className="card">
                <div className="card-icon" aria-hidden="true">
                  {ICONS[idx]}
                </div>
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
                {team.shortTitle} — {team.teamName}
              </div>
              <p style={{ marginTop: '0.6rem', fontSize: '0.9rem', maxWidth: '46ch' }}>
                {team.projectTitle}
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>{c.membersLabel}</div>
              <ul style={{ margin: 0, paddingLeft: '1rem', fontSize: '0.9rem' }}>
                {team.members.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>{c.collegeLabel}</div>
              <p style={{ fontSize: '0.88rem' }}>{team.college}</p>
              <p style={{ fontSize: '0.82rem', color: '#86efac', marginTop: '0.4rem' }}>{team.topic}</p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>{c.footerNote}</span>
            <span>English • ಕನ್ನಡ • हिन्दी • मराठी • தமிழ்</span>
          </div>
        </div>
      </footer>
    </>
  )
}
