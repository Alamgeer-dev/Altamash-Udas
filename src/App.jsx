import React, { useEffect, useState, useRef } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { api } from './api.js'
import Admin from './pages/Admin.jsx'

function usePublicData() {
  const [data, setData] = useState({ poetry: [], books: [], settings: {} })
  const [loading, setLoading] = useState(true)
  const load = async () => {
    try {
      const d = await api.getPublic()
      setData(d)
    } catch (e) {
      // fallback so site still looks alive
      setData((prev) => ({ ...prev, _error: e.message }))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])
  return { ...data, loading, reload: load }
}

function Nav({ settings, onInstall, canInstall }) {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const isHome = loc.pathname === '/'
  const go = (id) => {
    setOpen(false)
    if (!isHome) { window.location.href = '/#' + id; return }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <header className="nav">
      <div className="nav-inner container">
        <button className="brand" onClick={() => go('top')} aria-label="Home">
          <span className="brand-mark">Ø§</span>
          <span className="brand-name">
            <span className="brand-ur">Ø§Ù„ØªÙ…Ø§Ø´ Ø§Ø¯Ø§Ø³</span>
            <span className="brand-en">Altamash Udas</span>
          </span>
        </button>
        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
          <span /><span /><span />
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <button onClick={() => go('ashaar')} className="nav-link">Ø§Ø´Ø¹Ø§Ø±</button>
          <button onClick={() => go('books')} className="nav-link">Ú©ØªØ§Ø¨ÛŒÚº</button>
          <button onClick={() => go('about')} className="nav-link">ØªØ¹Ø§Ø±Ù</button>
          {canInstall ? (
            <button onClick={onInstall} className="btn btn-primary btn-small">Ø§ÛŒÙ¾ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº</button>
          ) : settings.app_download_url ? (
            <a href={settings.app_download_url} className="btn btn-primary btn-small" target="_blank" rel="noreferrer">Ø§ÛŒÙ¾ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº</a>
          ) : (
            <button onClick={() => go('download')} className="btn btn-primary btn-small">Ø§ÛŒÙ¾ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº</button>
          )}
        </nav>
      </div>
    </header>
  )
}

function Hero({ settings, poetry }) {
  const items = (poetry && poetry.length ? poetry : [
    { text: 'Ø§Ø¯Ø§Ø³ Ù„ÙØ¸ÙˆÚº Ù…ÛŒÚº Ø¨Ú¾ÛŒ Ø§ÛŒÚ© Ø­Ø³Ù† Ú†Ú¾Ù¾Ø§ Ø±ÛØªØ§ ÛÛ’\nØ¬Ùˆ Ø¯Ù„ Ø³Û’ Ù†Ú©Ù„Û’ ØªÙˆ Ø³Ø¯Ø§ Ø¨Ù†Ø§ Ø±ÛØªØ§ ÛÛ’', author: 'Altamash Udas' }
  ])
  const [idx, setIdx] = useState(0)
  const [visible, setVisible] = useState(true)
  const timer = useRef(null)

  useEffect(() => { setIdx(0) }, [items.length])

  useEffect(() => {
    timer.current = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setIdx((i) => (i + 1) % items.length)
        setVisible(true)
      }, 600)
    }, 5200)
    return () => clearInterval(timer.current)
  }, [items.length])

  const current = items[idx % items.length]
  const lines = (current.text || '').split('\n')

  return (
    <section className="hero" id="top">
      <div className="hero-bg">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="grain" />
        <div className="hero-calligraphy" aria-hidden="true">Ø§Ø¯Ø§Ø³</div>
      </div>
      <div className="container hero-inner">
        <p className="eyebrow hero-eyebrow">
          <span className="eyebrow-line" />
          <span>Ø®ÙˆØ´ Ø¢Ù…Ø¯ÛŒØ¯</span>
          <span className="eyebrow-line" />
        </p>
        <h1 className="hero-title">
          <span className="hero-title-ur">{settings.site_name || 'Ø§Ù„ØªÙ…Ø§Ø´ Ø§Ø¯Ø§Ø³'}</span>
        </h1>
        <p className="hero-tagline">{settings.tagline || 'Ù„ÙØ¸ÙˆÚº Ù…ÛŒÚº ÚˆÙˆØ¨ÛŒ ÛÙˆØ¦ÛŒ Ø±ÙˆØ­ Ú©ÛŒ Ø¢ÙˆØ§Ø²'}</p>

        <div className="sher-card">
          <div className="sher-card-top">
            <span className="sher-label">Ø¢Ø¬ Ú©Ø§ Ø´Ø¹Ø±</span>
            <span className="sher-ornament">â¦</span>
          </div>
          <div className={`sher-body ${visible ? 'sher-visible' : 'sher-hidden'}`}>
            <div className="sher-text">
              {lines.map((l, i) => <p key={i} className="sher-line">{l}</p>)}
            </div>
            <p className="sher-author">â€” {current.author || 'Altamash Udas'}</p>
          </div>
          <div className="sher-dots">
            {items.slice(0, 12).map((_, i) => (
              <button
                key={i}
                className={`dot ${i === (idx % items.length) ? 'active' : ''}`}
                onClick={() => { setVisible(false); setTimeout(() => { setIdx(i); setVisible(true) }, 250) }}
                aria-label={`sher ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => document.getElementById('ashaar')?.scrollIntoView({behavior:'smooth'})}>
            Ø§Ø´Ø¹Ø§Ø± Ù¾Ú‘Ú¾ÛŒÚº
          </button>
          <button className="btn btn-ghost" onClick={() => document.getElementById('books')?.scrollIntoView({behavior:'smooth'})}>
            Ú©ØªØ§Ø¨ÛŒÚº Ø¯ÛŒÚ©Ú¾ÛŒÚº
          </button>
        </div>
      </div>
      <div className="scroll-hint" aria-hidden="true">
        <span>Ù†ÛŒÚ†Û’ Ø³Ú©Ø±ÙˆÙ„ Ú©Ø±ÛŒÚº</span>
        <span className="scroll-mouse"><span className="scroll-wheel" /></span>
      </div>
    </section>
  )
}

function PoetrySection({ poetry }) {
  const list = poetry && poetry.length ? poetry : []
  return (
    <section className="section section-poetry" id="ashaar">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow"><span className="eyebrow-line" /><span>Ú©Ù„Ø§Ù…</span><span className="eyebrow-line" /></p>
          <h2 className="section-title">Ù…Ù†ØªØ®Ø¨ Ø§Ø´Ø¹Ø§Ø±</h2>
          <p className="section-sub">Ø¯Ù„ Ø³Û’ Ù†Ú©Ù„Û’ ÛÙˆØ¦Û’ Ù„ÙØ¸ØŒ Ø¬Ùˆ Ø³ÛŒØ¯Ú¾Û’ Ø±ÙˆØ­ ØªÚ© Ù¾ÛÙ†Ú†ÛŒÚº</p>
        </div>
        {list.length === 0 ? (
          <div className="empty-note">
            <span className="empty-ornament">â¦</span>
            <p>Ø§Ø´Ø¹Ø§Ø± Ø¬Ù„Ø¯ Ø´Ø§Ù…Ù„ Ú©ÛŒÛ’ Ø¬Ø§Ø¦ÛŒÚº Ú¯Û’Û”</p>
          </div>
        ) : (
          <div className="poetry-grid">
            {list.map((p, i) => (
              <article className="poetry-card" key={p.id || i} style={{animationDelay: `${Math.min(i * 0.05, 0.5)}s`}}>
                <div className="poetry-card-ornament">â</div>
                <div className="poetry-card-text">
                  {(p.text || '').split('\n').map((l, j) => <p key={j}>{l}</p>)}
                </div>
                <div className="poetry-card-footer">
                  <span className="poetry-card-author">â€” {p.author || 'Altamash Udas'}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function BooksSection({ books }) {
  const list = books && books.length ? books : []
  return (
    <section className="section section-books" id="books">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow"><span className="eyebrow-line" /><span>Ù„Ø§Ø¦Ø¨Ø±ÛŒØ±ÛŒ</span><span className="eyebrow-line" /></p>
          <h2 className="section-title">Ú©ØªØ§Ø¨ÛŒÚº</h2>
          <p className="section-sub">Ù…Ø·Ø§Ù„Ø¹Û Ú©ÛŒ Ø¯Ù†ÛŒØ§ â€” PDF Ú©ØªØ§Ø¨ÛŒÚº Ù¾Ú‘Ú¾ÛŒÚº Ø§ÙˆØ± ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº</p>
        </div>
        {list.length === 0 ? (
          <div className="empty-note">
            <span className="empty-ornament">âœ¦</span>
            <p>Ú©ØªØ§Ø¨ÛŒÚº Ø¬Ù„Ø¯ Ø´Ø§Ù…Ù„ Ú©ÛŒ Ø¬Ø§Ø¦ÛŒÚº Ú¯ÛŒÛ”</p>
          </div>
        ) : (
          <div className="books-grid">
            {list.map((b) => {
              const href = b.file_url || (b.file_key ? `/api/books/file/${b.id}` : '')
              return (
                <article className="book-card" key={b.id}>
                  <div className="book-cover">
                    {b.cover_url ? (
                      <img src={b.cover_url} alt={b.title} loading="lazy" />
                    ) : (
                      <div className="book-cover-fallback">
                        <span className="book-cover-icon">ðŸ“–</span>
                        <span className="book-cover-title">{b.title}</span>
                      </div>
                    )}
                  </div>
                  <div className="book-body">
                    <h3 className="book-title">{b.title}</h3>
                    {b.description && <p className="book-desc">{b.description}</p>}
                    <div className="book-actions">
                      {href ? (
                        <>
                          <a className="btn btn-primary btn-small" href={href} target="_blank" rel="noreferrer">Ù¾Ú‘Ú¾ÛŒÚº</a>
                          <a className="btn btn-ghost btn-small" href={href} download={b.file_name || true}>ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ</a>
                        </>
                      ) : (
                        <span className="book-soon">Ø¬Ù„Ø¯ Ø¯Ø³ØªÛŒØ§Ø¨</span>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

function AboutSection({ settings }) {
  return (
    <section className="section section-about" id="about">
      <div className="container about-layout">
        <div className="about-visual">
          <div className="about-frame">
            <div className="about-frame-inner">
              <span className="about-monogram">Ø§</span>
              <span className="about-name">Altamash<br/>Udas</span>
              <span className="about-ornament">â¦</span>
            </div>
          </div>
        </div>
        <div className="about-content">
          <p className="eyebrow eyebrow-right"><span className="eyebrow-line" /><span>ØªØ¹Ø§Ø±Ù</span></p>
          <h2 className="section-title title-right">Ù…ÛŒØ±Û’ Ø¨Ø§Ø±Û’ Ù…ÛŒÚº</h2>
          <p className="about-text">
            {settings.about_text || 'Ø§Ù„ØªÙ…Ø§Ø´ Ø§Ø¯Ø§Ø³ â€” Ø§Ø±Ø¯Ùˆ Ø´Ø§Ø¹Ø±ÛŒ Ú©Ø§ Ø§ÛŒÚ© Ø§Ø­Ø³Ø§Ø³Û” ÛŒÛØ§Úº Ù„ÙØ¸ ØµØ±Ù Ù„Ú©Ú¾Û’ Ù†ÛÛŒÚº Ø¬Ø§ØªÛ’ØŒ Ù…Ø­Ø³ÙˆØ³ Ú©ÛŒÛ’ Ø¬Ø§ØªÛ’ ÛÛŒÚºÛ”'}
          </p>
          <p className="about-text about-text-muted">
            ÛŒÛ Ø¬Ú¯Û Ø§ÙÙ† Ø¯Ù„ÙˆÚº Ú©Û’ Ù„ÛŒÛ’ ÛÛ’ Ø¬Ùˆ Ø®Ø§Ù…ÙˆØ´ Ø±Û Ú©Ø± Ø¨Ú¾ÛŒ Ø¨ÛØª Ú©Ú†Ú¾ Ú©ÛÛ Ø¬Ø§ØªÛ’ ÛÛŒÚºÛ” Ù…ÛŒØ±ÛŒ Ø´Ø§Ø¹Ø±ÛŒ Ø§Ø¯Ø§Ø³ÛŒØŒ Ù…Ø­Ø¨ØªØŒ Ø§ÙˆØ± Ø²Ù†Ø¯Ú¯ÛŒ Ú©Û’ Ø§ÙÙ† Ù„Ù…Ø­Ø§Øª Ú©Ø§ Ø¹Ú©Ø³ ÛÛ’ Ø¬Ùˆ Ù„ÙØ¸ÙˆÚº Ù…ÛŒÚº ÚˆÚ¾Ù„ Ú©Ø± Ø§Ù…Ø± ÛÙˆ Ø¬Ø§ØªÛ’ ÛÛŒÚºÛ”
          </p>
          <div className="about-signature">â€” Ø§Ù„ØªÙ…Ø§Ø´ Ø§Ø¯Ø§Ø³</div>
        </div>
      </div>
    </section>
  )
}

function DownloadSection({ settings, onInstall, canInstall }) {
  return (
    <section className="section section-download" id="download">
      <div className="container download-card">
        <div className="download-copy">
          <p className="eyebrow eyebrow-right"><span className="eyebrow-line" /><span>Ù…ÙˆØ¨Ø§Ø¦Ù„ Ø§ÛŒÙ¾</span></p>
          <h2 className="section-title title-right">ÛÙ…ÛŒØ´Û Ø³Ø§ØªÚ¾ Ø±Ú©Ú¾ÛŒÚº</h2>
          <p className="section-sub sub-right">Ø§Ù„ØªÙ…Ø§Ø´ Ø§Ø¯Ø§Ø³ Ú©ÛŒ Ø§ÛŒÙ¾ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº Ø§ÙˆØ± Ø´Ø§Ø¹Ø±ÛŒ Ú©Ùˆ Ø§Ù¾Ù†Û’ Ø³Ø§ØªÚ¾ Ø±Ú©Ú¾ÛŒÚº â€” Ú©Ø¨Ú¾ÛŒ Ø¨Ú¾ÛŒØŒ Ú©ÛÛŒÚº Ø¨Ú¾ÛŒÛ”</p>
          <div className="download-actions">
            {canInstall ? (
              <button className="btn btn-primary" onClick={onInstall}>Ø§Ø¨Ú¾ÛŒ Ø§Ù†Ø³Ù¹Ø§Ù„ Ú©Ø±ÛŒÚº</button>
            ) : settings.app_download_url ? (
              <a className="btn btn-primary" href={settings.app_download_url} target="_blank" rel="noreferrer">Ø§ÛŒÙ¾ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ú©Ø±ÛŒÚº</a>
            ) : (
              <p className="download-note">Ø§ÛŒÙ¾ Ú©Ø§ ÚˆØ§Ø¤Ù† Ù„ÙˆÚˆ Ù„Ù†Ú© Ø¬Ù„Ø¯ Ø¯Ø³ØªÛŒØ§Ø¨ ÛÙˆÚ¯Ø§Û” ÙÛŒ Ø§Ù„Ø­Ø§Ù„ Ø¢Ù¾ Ø§Ø³ ÙˆÛŒØ¨ Ø³Ø§Ø¦Ù¹ Ú©Ùˆ Ø§Ù¾Ù†Û’ Ù…ÙˆØ¨Ø§Ø¦Ù„ Ù¾Ø± <strong>Home Screen</strong> Ù¾Ø± Ø´Ø§Ù…Ù„ Ú©Ø± Ø³Ú©ØªÛ’ ÛÛŒÚºÛ”</p>
            )}
          </div>
        </div>
        <div className="download-visual" aria-hidden="true">
          <div className="phone-mock">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-brand">Ø§Ù„ØªÙ…Ø§Ø´ Ø§Ø¯Ø§Ø³</div>
              <div className="phone-line" />
              <div className="phone-line short" />
              <div className="phone-sher">{"Ø®Ø§Ù…ÙˆØ´ÛŒ Ø¨Ú¾ÛŒ Ø§ÛŒÚ© Ø²Ø¨Ø§Ù† ÛÛ’\nØ¨Ø³ Ø³Ù†Ù†Û’ ÙˆØ§Ù„Ø§ Ú†Ø§ÛÛŒÛ’"}</div>
              <div className="phone-line" />
              <div className="phone-line short" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer({ settings }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <span className="brand-mark">Ø§</span>
          <div>
            <div className="footer-name">Ø§Ù„ØªÙ…Ø§Ø´ Ø§Ø¯Ø§Ø³</div>
            <div className="footer-tag">Ù„ÙØ¸ÙˆÚº Ù…ÛŒÚº ÚˆÙˆØ¨ÛŒ ÛÙˆØ¦ÛŒ Ø±ÙˆØ­ Ú©ÛŒ Ø¢ÙˆØ§Ø²</div>
          </div>
        </div>
        <div className="footer-links">
          <a href="#ashaar" onClick={(e) => { e.preventDefault(); document.getElementById('ashaar')?.scrollIntoView({behavior:'smooth'}) }}>Ø§Ø´Ø¹Ø§Ø±</a>
          <a href="#books" onClick={(e) => { e.preventDefault(); document.getElementById('books')?.scrollIntoView({behavior:'smooth'}) }}>Ú©ØªØ§Ø¨ÛŒÚº</a>
          <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({behavior:'smooth'}) }}>ØªØ¹Ø§Ø±Ù</a>
          <Link to="/admin" className="footer-admin-link">Admin</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>Â© {new Date().getFullYear()} {settings.site_name || 'Altamash Udas'}. All rights reserved.</span>
        <span className="footer-made">Ù…Ø­Ø¨Øª Ø³Û’ Ø¨Ù†Ø§ÛŒØ§ Ú¯ÛŒØ§</span>
      </div>
    </footer>
  )
}

function Home({ settings, poetry, books, onInstall, canInstall }) {
  return (
    <>
      <Hero settings={settings} poetry={poetry} />
      <div className="section-divider"><span>â¦</span></div>
      <PoetrySection poetry={poetry} />
      <div className="section-divider"><span>âœ¦</span></div>
      <BooksSection books={books} />
      <AboutSection settings={settings} />
      <DownloadSection settings={settings} onInstall={onInstall} canInstall={canInstall} />
    </>
  )
}

export default function App() {
  const { poetry, books, settings, loading, reload } = usePublicData()
  const [installPrompt, setInstallPrompt] = useState(null)

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const onInstall = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    try { await installPrompt.userChoice } catch {}
    setInstallPrompt(null)
  }

  return (
    <div className="app">
      <Nav settings={settings} onInstall={onInstall} canInstall={!!installPrompt} />
      <main>
        <Routes>
          <Route path="/" element={<Home settings={settings} poetry={poetry} books={books} onInstall={onInstall} canInstall={!!installPrompt} />} />
          <Route path="/admin" element={<Admin onDataChange={reload} />} />
        </Routes>
      </main>
      <Footer settings={settings} />
      {loading && <div className="loading-bar" aria-hidden="true"><span /></div>}
    </div>
  )
}

