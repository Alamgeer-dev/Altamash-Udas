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
          <span className="brand-mark">ا</span>
          <span className="brand-name">
            <span className="brand-ur">التماش اداس</span>
            <span className="brand-en">Altamash Udas</span>
          </span>
        </button>
        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
          <span /><span /><span />
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <button onClick={() => go('ashaar')} className="nav-link">اشعار</button>
          <button onClick={() => go('books')} className="nav-link">کتابیں</button>
          <button onClick={() => go('about')} className="nav-link">تعارف</button>
          {canInstall ? (
            <button onClick={onInstall} className="btn btn-primary btn-small">ایپ ڈاؤن لوڈ کریں</button>
          ) : settings.app_download_url ? (
            <a href={settings.app_download_url} className="btn btn-primary btn-small" target="_blank" rel="noreferrer">ایپ ڈاؤن لوڈ کریں</a>
          ) : (
            <button onClick={() => go('download')} className="btn btn-primary btn-small">ایپ ڈاؤن لوڈ کریں</button>
          )}
        </nav>
      </div>
    </header>
  )
}

function Hero({ settings, poetry }) {
  const items = (poetry && poetry.length ? poetry : [
    { text: 'اداس لفظوں میں بھی ایک حسن چھپا رہتا ہے\nجو دل سے نکلے تو سدا بنا رہتا ہے', author: 'Altamash Udas' }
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
        <div className="hero-calligraphy" aria-hidden="true">اداس</div>
      </div>
      <div className="container hero-inner">
        <p className="eyebrow hero-eyebrow">
          <span className="eyebrow-line" />
          <span>خوش آمدید</span>
          <span className="eyebrow-line" />
        </p>
        <h1 className="hero-title">
          <span className="hero-title-ur">التماش اداس</span>
          <span className="hero-title-en">{settings.site_name || 'Altamash Udas'}</span>
        </h1>
        <p className="hero-tagline">{settings.tagline || 'لفظوں میں ڈوبی ہوئی روح کی آواز'}</p>

        <div className="sher-card">
          <div className="sher-card-top">
            <span className="sher-label">آج کا شعر</span>
            <span className="sher-ornament">❦</span>
          </div>
          <div className={`sher-body ${visible ? 'sher-visible' : 'sher-hidden'}`}>
            <div className="sher-text">
              {lines.map((l, i) => <p key={i} className="sher-line">{l}</p>)}
            </div>
            <p className="sher-author">— {current.author || 'Altamash Udas'}</p>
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
            اشعار پڑھیں
          </button>
          <button className="btn btn-ghost" onClick={() => document.getElementById('books')?.scrollIntoView({behavior:'smooth'})}>
            کتابیں دیکھیں
          </button>
        </div>
      </div>
      <div className="scroll-hint" aria-hidden="true">
        <span>نیچے سکرول کریں</span>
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
          <p className="eyebrow"><span className="eyebrow-line" /><span>کلام</span><span className="eyebrow-line" /></p>
          <h2 className="section-title">منتخب اشعار</h2>
          <p className="section-sub">دل سے نکلے ہوئے لفظ، جو سیدھے روح تک پہنچیں</p>
        </div>
        {list.length === 0 ? (
          <div className="empty-note">
            <span className="empty-ornament">❦</span>
            <p>اشعار جلد شامل کیے جائیں گے۔</p>
          </div>
        ) : (
          <div className="poetry-grid">
            {list.map((p, i) => (
              <article className="poetry-card" key={p.id || i} style={{animationDelay: `${Math.min(i * 0.05, 0.5)}s`}}>
                <div className="poetry-card-ornament">❝</div>
                <div className="poetry-card-text">
                  {(p.text || '').split('\n').map((l, j) => <p key={j}>{l}</p>)}
                </div>
                <div className="poetry-card-footer">
                  <span className="poetry-card-author">— {p.author || 'Altamash Udas'}</span>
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
          <p className="eyebrow"><span className="eyebrow-line" /><span>لائبریری</span><span className="eyebrow-line" /></p>
          <h2 className="section-title">کتابیں</h2>
          <p className="section-sub">مطالعہ کی دنیا — PDF کتابیں پڑھیں اور ڈاؤن لوڈ کریں</p>
        </div>
        {list.length === 0 ? (
          <div className="empty-note">
            <span className="empty-ornament">✦</span>
            <p>کتابیں جلد شامل کی جائیں گی۔</p>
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
                        <span className="book-cover-icon">📖</span>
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
                          <a className="btn btn-primary btn-small" href={href} target="_blank" rel="noreferrer">پڑھیں</a>
                          <a className="btn btn-ghost btn-small" href={href} download={b.file_name || true}>ڈاؤن لوڈ</a>
                        </>
                      ) : (
                        <span className="book-soon">جلد دستیاب</span>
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
              <span className="about-monogram">ا</span>
              <span className="about-name">Altamash<br/>Udas</span>
              <span className="about-ornament">❦</span>
            </div>
          </div>
        </div>
        <div className="about-content">
          <p className="eyebrow eyebrow-right"><span className="eyebrow-line" /><span>تعارف</span></p>
          <h2 className="section-title title-right">میرے بارے میں</h2>
          <p className="about-text">
            {settings.about_text || 'التماش اداس — اردو شاعری کا ایک احساس۔ یہاں لفظ صرف لکھے نہیں جاتے، محسوس کیے جاتے ہیں۔'}
          </p>
          <p className="about-text about-text-muted">
            یہ جگہ اُن دلوں کے لیے ہے جو خاموش رہ کر بھی بہت کچھ کہہ جاتے ہیں۔ میری شاعری اداسی، محبت، اور زندگی کے اُن لمحات کا عکس ہے جو لفظوں میں ڈھل کر امر ہو جاتے ہیں۔
          </p>
          <div className="about-signature">— التماش اداس</div>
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
          <p className="eyebrow eyebrow-right"><span className="eyebrow-line" /><span>موبائل ایپ</span></p>
          <h2 className="section-title title-right">ہمیشہ ساتھ رکھیں</h2>
          <p className="section-sub sub-right">التماش اداس کی ایپ ڈاؤن لوڈ کریں اور شاعری کو اپنے ساتھ رکھیں — کبھی بھی، کہیں بھی۔</p>
          <div className="download-actions">
            {canInstall ? (
              <button className="btn btn-primary" onClick={onInstall}>ابھی انسٹال کریں</button>
            ) : settings.app_download_url ? (
              <a className="btn btn-primary" href={settings.app_download_url} target="_blank" rel="noreferrer">ایپ ڈاؤن لوڈ کریں</a>
            ) : (
              <p className="download-note">ایپ کا ڈاؤن لوڈ لنک جلد دستیاب ہوگا۔ فی الحال آپ اس ویب سائٹ کو اپنے موبائل پر <strong>Home Screen</strong> پر شامل کر سکتے ہیں۔</p>
            )}
          </div>
        </div>
        <div className="download-visual" aria-hidden="true">
          <div className="phone-mock">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-brand">التماش اداس</div>
              <div className="phone-line" />
              <div className="phone-line short" />
              <div className="phone-sher">{`خاموشی بھی ایک زبان ہے\nبس سننے والا چاہیے`}</div>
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
          <span className="brand-mark">ا</span>
          <div>
            <div className="footer-name">التماش اداس</div>
            <div className="footer-tag">لفظوں میں ڈوبی ہوئی روح کی آواز</div>
          </div>
        </div>
        <div className="footer-links">
          <a href="#ashaar" onClick={(e) => { e.preventDefault(); document.getElementById('ashaar')?.scrollIntoView({behavior:'smooth'}) }}>اشعار</a>
          <a href="#books" onClick={(e) => { e.preventDefault(); document.getElementById('books')?.scrollIntoView({behavior:'smooth'}) }}>کتابیں</a>
          <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({behavior:'smooth'}) }}>تعارف</a>
          <Link to="/admin" className="footer-admin-link">Admin</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {settings.site_name || 'Altamash Udas'}. All rights reserved.</span>
        <span className="footer-made">محبت سے بنایا گیا</span>
      </div>
    </footer>
  )
}

function Home({ settings, poetry, books, onInstall, canInstall }) {
  return (
    <>
      <Hero settings={settings} poetry={poetry} />
      <div className="section-divider"><span>❦</span></div>
      <PoetrySection poetry={poetry} />
      <div className="section-divider"><span>✦</span></div>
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
