import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

function Login({ onOk }) {
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setLoading(true)
    try {
      await api.login(password)
      onOk()
    } catch (e) {
      setErr(e.message || 'Login failed')
    } finally { setLoading(false) }
  }
  return (
    <div className="admin-login">
      <div className="admin-login-card">
        <div className="admin-login-mark">Ø§</div>
        <h1 className="admin-login-title">Admin Dashboard</h1>
        <p className="admin-login-sub">ÛŒÛ Ø­ØµÛ ØµØ±Ù Ù…Ù†ØªØ¸Ù… Ú©Û’ Ù„ÛŒÛ’ ÛÛ’</p>
        <form onSubmit={submit} className="admin-form">
          <label className="field">
            <span>Password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" required />
          </label>
          {err && <div className="form-error">{err}</div>}
          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : 'Login'}
          </button>
        </form>
        <p className="admin-login-hint">Password <code>.dev.vars</code> / Cloudflare secret <code>ADMIN_PASSWORD</code> mein set hota hai.</p>
      </div>
    </div>
  )
}

function PoetryManager({ onChange }) {
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ text: '', author: 'Altamash Udas', is_featured: true })
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    try { setItems((await api.listPoetry()).items || []) } catch (e) { setMsg(e.message) }
  }
  useEffect(() => { load() }, [])

  const reset = () => { setForm({ text: '', author: 'Altamash Udas', is_featured: true }); setEditing(null) }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    try {
      if (editing) {
        await api.updatePoetry(editing, form)
        setMsg('Sher update ho gaya.')
      } else {
        await api.createPoetry(form)
        setMsg('Naya sher add ho gaya.')
      }
      reset(); await load(); onChange?.()
    } catch (e) { setMsg('Error: ' + e.message) }
    finally { setBusy(false) }
  }

  const edit = (p) => {
    setEditing(p.id)
    setForm({ text: p.text, author: p.author || 'Altamash Udas', is_featured: !!p.is_featured })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const del = async (id) => {
    if (!confirm('Is sher ko delete karna hai?')) return
    try { await api.deletePoetry(id); await load(); onChange?.() } catch (e) { setMsg('Error: ' + e.message) }
  }

  return (
    <div className="admin-panel">
      <div className="panel-head">
        <h2>Poetry / Ashaar</h2>
        <p>Main page par "Rozana ka Sher" featured ashaar mein se rotate hota hai. Aap jitne chahen ashaar add karen.</p>
      </div>
      <form onSubmit={submit} className="admin-form admin-form-card">
        <h3>{editing ? 'Edit Sher' : 'Naya Sher Add Karein'}</h3>
        <label className="field">
          <span>Sher / Poetry (har misra nayi line mein)</span>
          <textarea rows={4} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder={"Ø§Ø¯Ø§Ø³ Ù„ÙØ¸ÙˆÚº Ù…ÛŒÚº Ø¨Ú¾ÛŒ Ø§ÛŒÚ© Ø­Ø³Ù† Ú†Ú¾Ù¾Ø§ Ø±ÛØªØ§ ÛÛ’\nØ¬Ùˆ Ø¯Ù„ Ø³Û’ Ù†Ú©Ù„Û’ ØªÙˆ Ø³Ø¯Ø§ Ø¨Ù†Ø§ Ø±ÛØªØ§ ÛÛ’"} required />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Writer Name</span>
            <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Altamash Udas" />
          </label>
          <label className="field field-check">
            <input type="checkbox" checked={!!form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
            <span>Featured (main page rotation mein dikhayein)</span>
          </label>
        </div>
        {msg && <div className="form-msg">{msg}</div>}
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving...' : (editing ? 'Update Sher' : 'Add Sher')}</button>
          {editing && <button type="button" className="btn btn-ghost" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <div className="admin-list">
        <h3>All Ashaar ({items.length})</h3>
        {items.length === 0 && <p className="muted">Abhi koi sher nahi hai.</p>}
        {items.map((p) => (
          <div className="admin-list-item" key={p.id}>
            <div className="admin-list-body">
              <div className="admin-list-text">{(p.text || '').split('\n').map((l,i) => <div key={i}>{l}</div>)}</div>
              <div className="admin-list-meta">
                <span>â€” {p.author || 'Altamash Udas'}</span>
                {p.is_featured ? <span className="badge badge-gold">Featured</span> : <span className="badge">Normal</span>}
              </div>
            </div>
            <div className="admin-list-actions">
              <button className="btn btn-ghost btn-small" onClick={() => edit(p)}>Edit</button>
              <button className="btn btn-danger btn-small" onClick={() => del(p.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function normalizePdfUrl(url) {
  const raw = (url || '').trim()
  if (!raw) return ''
  try {
    const u = new URL(raw)
    // Google Drive file link: https://drive.google.com/file/d/ID/view?...
    const m = u.pathname.match(/\/file\/d\/([^/]+)/)
    if (u.hostname.includes('drive.google.com') && m && m[1]) {
      return `https://drive.google.com/uc?export=download&id=${m[1]}`
    }
    // Google Drive open?id=ID
    const id = u.searchParams.get('id')
    if (u.hostname.includes('drive.google.com') && id) {
      return `https://drive.google.com/uc?export=download&id=${id}`
    }
  } catch {}
  return raw
}

function BooksManager({ onChange }) {
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ title: '', description: '', cover_url: '', file_url: '' })
  const [file, setFile] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    try { setItems((await api.listBooks()).items || []) } catch (e) { setMsg(e.message) }
  }
  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    try {
      const normalizedUrl = normalizePdfUrl(form.file_url)
      const fd = new FormData()
      fd.append('title', form.title)
      fd.append('description', form.description)
      fd.append('cover_url', form.cover_url)
      fd.append('file_url', normalizedUrl)
      if (file) fd.append('file', file)
      await api.createBook(fd)
      setMsg('Book add ho gayi.')
      setForm({ title: '', description: '', cover_url: '', file_url: '' })
      setFile(null)
      e.target.reset()
      await load(); onChange?.()
    } catch (err) { setMsg('Error: ' + err.message) }
    finally { setBusy(false) }
  }

  const del = async (id) => {
    if (!confirm('Is book ko delete karna hai?')) return
    try { await api.deleteBook(id); await load(); onChange?.() } catch (e) { setMsg('Error: ' + e.message) }
  }

  return (
    <div className="admin-panel">
      <div className="panel-head">
        <h2>Books / Kitaben</h2>
        <p>PDF books add karein. Aap PDF file direct upload kar sakte hain (ye database mein save hogi) ya phir external PDF URL de sakte hain.</p>
      </div>
      <form onSubmit={submit} className="admin-form admin-form-card">
        <h3>Nayi Book Add Karein</h3>
        <label className="field">
          <span>Book Title *</span>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Book ka naam" required />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Mukhtasar taaruf..." />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Cover Image URL (optional)</span>
            <input value={form.cover_url} onChange={(e) => setForm({ ...form, cover_url: e.target.value })} placeholder="https://..." />
          </label>
          <label className="field">
            <span>External PDF URL (Free method)</span>
            <input value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} placeholder="Google Drive / Archive.org / direct PDF link" />
            <small className="muted">Google Drive share link paste karein — system isay auto direct link mein convert kar dega.</small>
          </label>
        </div>
        <label className="field">
          <span>PDF File Upload Karein (Database mein save)</span>
          <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <small className="muted">Agar R2 configured nahi hai to PDF database (D1) mein save ho jayegi (abhi max ~4MB). Bohat bari files ke liye R2 best hai.</small>
        </label>
        {msg && <div className="form-msg">{msg}</div>}
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Uploading...' : 'Add Book'}</button>
        </div>
      </form>

      <div className="admin-list">
        <h3>All Books ({items.length})</h3>
        {items.length === 0 && <p className="muted">Abhi koi book nahi hai.</p>}
        {items.map((b) => (
          <div className="admin-list-item" key={b.id}>
            <div className="admin-list-body">
              <div className="admin-list-title">{b.title}</div>
              {b.description && <div className="admin-list-meta"><span>{b.description}</span></div>}
              <div className="admin-list-meta">
                {b.file_name && <span className="badge">PDF: {b.file_name}</span>}
                {b.file_url && <span className="badge">External URL</span>}
                {!b.file_name && !b.file_url && <span className="badge badge-warn">No file</span>}
              </div>
            </div>
            <div className="admin-list-actions">
              <button className="btn btn-danger btn-small" onClick={() => del(b.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsManager({ onChange }) {
  const [settings, setSettings] = useState({
    site_name: 'Altamash Udas',
    tagline: '',
    hero_sub: '',
    about_text: '',
    app_download_url: ''
  })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    try {
      const d = await api.getSettings()
      setSettings((s) => ({ ...s, ...(d.settings || {}) }))
    } catch (e) { setMsg(e.message) }
  }
  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg('')
    try {
      await api.saveSettings(settings)
      setMsg('Settings save ho gayi hain.')
      onChange?.()
    } catch (e) { setMsg('Error: ' + e.message) }
    finally { setBusy(false) }
  }

  const set = (k, v) => setSettings((p) => ({ ...p, [k]: v }))

  return (
    <div className="admin-panel">
      <div className="panel-head">
        <h2>Site Settings</h2>
        <p>Yahan se aap poori website ka main content control kar sakte hain.</p>
      </div>
      <form onSubmit={save} className="admin-form admin-form-card">
        <label className="field">
          <span>Site Name</span>
          <input value={settings.site_name} onChange={(e) => set('site_name', e.target.value)} />
        </label>
        <label className="field">
          <span>Hero Tagline (Urdu)</span>
          <input value={settings.tagline} onChange={(e) => set('tagline', e.target.value)} />
        </label>
        <label className="field">
          <span>Hero Sub Text</span>
          <input value={settings.hero_sub} onChange={(e) => set('hero_sub', e.target.value)} />
        </label>
        <label className="field">
          <span>About Text</span>
          <textarea rows={5} value={settings.about_text} onChange={(e) => set('about_text', e.target.value)} />
        </label>
        <label className="field">
          <span>App Download URL (APK / Play Store / etc.)</span>
          <input value={settings.app_download_url} onChange={(e) => set('app_download_url', e.target.value)} placeholder="https://..." />
          <small className="muted">Agar yeh khali ho to site PWA install prompt use karegi (supported browsers mein).</small>
        </label>
        {msg && <div className="form-msg">{msg}</div>}
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save Settings'}</button>
        </div>
      </form>
    </div>
  )
}

export default function Admin({ onDataChange }) {
  const [authed, setAuthed] = useState(false)
  const [checking, setChecking] = useState(true)
  const [tab, setTab] = useState('poetry')

  useEffect(() => {
    api.me().then((d) => setAuthed(!!d.authenticated)).catch(() => {}).finally(() => setChecking(false))
  }, [])

  const logout = async () => {
    await api.logout().catch(() => {})
    setAuthed(false)
  }

  if (checking) return <div className="admin-shell"><div className="admin-loading">Loading...</div></div>
  if (!authed) return <div className="admin-shell"><Login onOk={() => setAuthed(true)} /></div>

  return (
    <div className="admin-shell">
      <div className="admin-top container">
        <div>
          <p className="eyebrow eyebrow-right"><span className="eyebrow-line" /><span>Private</span></p>
          <h1 className="admin-title">Dashboard</h1>
          <p className="admin-sub">Altamash Udas website ka mukammal control yahan se karein.</p>
        </div>
        <button className="btn btn-ghost" onClick={logout}>Logout</button>
      </div>

      <div className="container admin-tabs">
        <button className={`admin-tab ${tab === 'poetry' ? 'active' : ''}`} onClick={() => setTab('poetry')}>Ashaar</button>
        <button className={`admin-tab ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')}>Books</button>
        <button className={`admin-tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>Settings</button>
      </div>

      <div className="container admin-content">
        {tab === 'poetry' && <PoetryManager onChange={onDataChange} />}
        {tab === 'books' && <BooksManager onChange={onDataChange} />}
        {tab === 'settings' && <SettingsManager onChange={onDataChange} />}
      </div>
    </div>
  )
}

