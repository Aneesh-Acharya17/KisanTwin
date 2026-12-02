export default function Hero({ t, ui, activeFarm, waterModel, radarModel, mandiModel }) {
  const h = t.hero

  return (
    <section className="hero" id="top">
      <div className="container">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">{h.eyebrow}</span>

            <h1 className="hero-title">
              {h.titleStart}
              <span className="highlight">{h.titleHighlight}</span>
              {h.titleEnd}
            </h1>

            <p className="hero-lead">{h.lead}</p>

            <div className="hero-actions">
              <a href="#simulator" className="btn btn-primary">
                {h.ctaPrimary}
              </a>
              <a href="#methodology" className="btn btn-secondary">
                {h.ctaSecondary}
              </a>
            </div>

            <div className="hero-kpi-strip">
              <div className="kpi-pill">
                <strong className="tabular">{h.kpi1Val}</strong>
                <span>{h.kpi1Label}</span>
              </div>
              <div className="kpi-pill">
                <strong className="tabular">{h.kpi2Val}</strong>
                <span>{h.kpi2Label}</span>
              </div>
              <div className="kpi-pill">
                <strong className="tabular">{h.kpi3Val}</strong>
                <span>{h.kpi3Label}</span>
              </div>
            </div>
          </div>

          <aside className="hero-twin-card" aria-label="Live Virtual Farm Twin Preview">
            <div className="twin-card-top">
              <div>
                <div className="live-dot">{h.cardLive}</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, marginTop: '0.25rem' }}>
                  {activeFarm.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(247,250,248,0.68)' }}>
                  {activeFarm.region} • {activeFarm.crop}
                </div>
              </div>
              <span
                style={{
                  background: 'rgba(34, 197, 94, 0.18)',
                  color: '#86efac',
                  padding: '0.32rem 0.7rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                }}
              >
                {h.cardZero}
              </span>
            </div>

            <div className="twin-mini-grid">
              <div className="twin-mini-tile">
                <small>{h.tileMoisture}</small>
                <strong className="tabular">{waterModel.moisturePct}%</strong>
              </div>
              <div className="twin-mini-tile">
                <small>{h.tileCrop}</small>
                <strong>{activeFarm.crop}</strong>
              </div>
              <div className="twin-mini-tile">
                <small>{h.tileAlert}</small>
                <strong className="tabular">
                  {radarModel.highCount + radarModel.medCount} {h.farmsLabel}
                </strong>
              </div>
              <div className="twin-mini-tile">
                <small>{h.tileMandi}</small>
                <strong className="tabular">₹{activeFarm.mandiPricePerQuintal}{ui.qtlUnit}</strong>
              </div>
            </div>

            <div className="twin-voice-preview">
              <div className="twin-voice-preview-head">
                <span>{h.voiceHead}</span>
                <span>EN • ಕನ್ನಡ • हिन्दी • मराठी • தமிழ்</span>
              </div>
              <p>{mandiModel.vernacularText}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
