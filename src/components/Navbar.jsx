import { useState } from 'react'
import { SITE_LANGUAGES } from '../data/translations'

export default function Navbar({ t, ui, siteLang, setSiteLang }) {
  const [open, setOpen] = useState(false)

  const links = [
    { href: '#problem', label: t.nav.problem },
    { href: '#methodology', label: t.nav.methodology },
    { href: '#simulator', label: t.nav.simulator },
    { href: '#architecture', label: t.nav.architecture },
    { href: '#impact', label: t.nav.impact },
  ]

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <a href="#top" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M12 22V12" />
                <path d="M12 12C12 7 7 4 3 4c0 5 3 9 9 8Z" />
                <path d="M12 12c0-5 5-8 9-8 0 5-3 9-9 8Z" />
                <circle cx="12" cy="5" r="1.5" fill="currentColor" />
              </svg>
            </span>
            <span>
              {ui.brandName}
              <span className="brand-sub">{t.brandSub}</span>
            </span>
          </a>

          <ul className="nav-links">
            {links.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>

          <div className="navbar-right">
            <div className="lang-bar" role="group" aria-label="Language switcher">
              {SITE_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  className={`lang-btn ${siteLang === lang.code ? 'active' : ''}`}
                  onClick={() => setSiteLang(lang.code)}
                  title={lang.label}
                >
                  {lang.short}
                </button>
              ))}
            </div>

            <a href="#simulator" className="btn btn-primary navbar-cta-desktop">
              {t.nav.cta} →
            </a>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {open && (
          <div className="mobile-drawer">
            {links.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                {item.label}
              </a>
            ))}
            <a href="#simulator" className="btn btn-primary" onClick={() => setOpen(false)}>
              {t.nav.cta} →
            </a>
          </div>
        )}
      </div>
    </header>
  )
}
