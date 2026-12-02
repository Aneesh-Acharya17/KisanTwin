import { CORE_COMPONENTS_L10N, KEY_DIFFERENTIATORS_L10N } from '../data/localizedContent'

export default function ArchitectureAndDiff({ t, siteLang }) {
  const a = t.arch
  const coreComponents = CORE_COMPONENTS_L10N[siteLang] || CORE_COMPONENTS_L10N.en
  const differentiators = KEY_DIFFERENTIATORS_L10N[siteLang] || KEY_DIFFERENTIATORS_L10N.en

  return (
    <section className="section" id="architecture">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">{a.eyebrow}</span>
          <h2>{a.title}</h2>
          <p>{a.subtitle}</p>
        </div>

        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{a.compTitle}</h3>
        <div className="data-table-wrap" style={{ marginBottom: '2.75rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                {a.headersComp.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {coreComponents.map((row) => (
                <tr key={row.component}>
                  <td>{row.component}</td>
                  <td>{row.method}</td>
                  <td>{row.output}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>{a.diffTitle}</h3>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {a.headersDiff.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {differentiators.map((row) => (
                <tr key={row.focus}>
                  <td>{row.focus}</td>
                  <td>{row.approach}</td>
                  <td>{row.matters}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
