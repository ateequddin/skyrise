import { useEffect, useState, type FormEvent } from 'react'

type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'
type Lead = {
  id: string
  name: string
  phone: string
  email: string | null
  projectCategory: string
  projectLocation: string | null
  projectDetails: {
    propertySize?: string
    timeline?: string
    additionalRequirements?: string[]
    planningSummary?: string
  }
  sourcePage: string
  status: LeadStatus
  adminNotes: string
  createdAt: string
  updatedAt: string
}
type LeadPreview = Pick<Lead, 'id' | 'name' | 'phone' | 'projectCategory' | 'projectLocation' | 'status' | 'createdAt'>
type DashboardSummary = {
  counts: Record<'total' | 'new' | 'contacted' | 'qualified' | 'converted' | 'lost', number>
  recent: LeadPreview[]
}

const statuses: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost']
const categories = [
  'Residential construction',
  'Villa construction',
  'Commercial construction',
  'Renovation',
  'Other services',
]

async function parseResponse<T>(response: Response): Promise<T> {
  const body = response.status === 204 ? null : await response.json() as { error?: string }
  if (!response.ok) throw new Error(body?.error || 'The request could not be completed.')
  return body as T
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })
  return parseResponse<T>(response)
}

function displayDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

function statusClass(status: LeadStatus) {
  return `admin-status admin-status-${status.toLowerCase()}`
}

export function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [loginUsername, setLoginUsername] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [pageError, setPageError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [statusDraft, setStatusDraft] = useState<LeadStatus>('New')
  const [notesDraft, setNotesDraft] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const previousTitle = document.title
    const existingRobots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const previousRobots = existingRobots?.content
    document.title = 'Admin | The Sky Rise Constructions'
    if (existingRobots) existingRobots.content = 'noindex,nofollow'
    else {
      const robots = document.createElement('meta')
      robots.name = 'robots'
      robots.content = 'noindex,nofollow'
      document.head.append(robots)
    }

    apiRequest<{ authenticated: boolean; username?: string }>('/api/admin/session')
      .then((result) => {
        setAuthenticated(result.authenticated)
        setUsername(result.username ?? '')
      })
      .catch((error: unknown) => setPageError(error instanceof Error ? error.message : 'Could not connect to the admin service.'))
      .finally(() => setAuthChecked(true))

    return () => {
      document.title = previousTitle
      const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
      if (previousRobots !== undefined) {
        if (robots) robots.content = previousRobots
      } else {
        robots?.remove()
      }
    }
  }, [])

  useEffect(() => {
    if (!authenticated) return
    const controller = new AbortController()
    const searchTimer = window.setTimeout(() => {
      const query = new URLSearchParams()
      if (search.trim()) query.set('search', search.trim())
      if (statusFilter) query.set('status', statusFilter)
      if (categoryFilter) query.set('category', categoryFilter)

      Promise.all([
        apiRequest<DashboardSummary>('/api/admin/summary', { signal: controller.signal }),
        apiRequest<{ leads: Lead[] }>(`/api/admin/leads${query.size ? `?${query}` : ''}`, { signal: controller.signal }),
      ])
        .then(([nextSummary, result]) => {
          setSummary(nextSummary)
          setLeads(result.leads)
          setPageError('')
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          setPageError(error instanceof Error ? error.message : 'Could not load enquiries.')
        })
    }, 120)

    return () => {
      window.clearTimeout(searchTimer)
      controller.abort()
    }
  }, [authenticated, search, statusFilter, categoryFilter, refreshKey])

  useEffect(() => {
    if (!selectedId || !authenticated) {
      setSelectedLead(null)
      return
    }
    const controller = new AbortController()
    apiRequest<{ lead: Lead }>(`/api/admin/leads/${encodeURIComponent(selectedId)}`, { signal: controller.signal })
      .then(({ lead }) => {
        setSelectedLead(lead)
        setStatusDraft(lead.status)
        setNotesDraft(lead.adminNotes)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setPageError(error instanceof Error ? error.message : 'Could not load this enquiry.')
      })
    return () => controller.abort()
  }, [selectedId, authenticated, refreshKey])

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setLoginError('')
    try {
      const result = await apiRequest<{ authenticated: boolean; username: string }>('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      })
      setAuthenticated(result.authenticated)
      setUsername(result.username)
      setLoginPassword('')
      setPageError('')
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    setBusy(true)
    try {
      await apiRequest<void>('/api/admin/logout', { method: 'POST' })
      setAuthenticated(false)
      setUsername('')
      setSummary(null)
      setLeads([])
      setSelectedId('')
      setSelectedLead(null)
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Could not sign out.')
    } finally {
      setBusy(false)
    }
  }

  const saveLead = async () => {
    if (!selectedLead) return
    setBusy(true)
    setPageError('')
    try {
      const result = await apiRequest<{ lead: Lead }>(`/api/admin/leads/${encodeURIComponent(selectedLead.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: statusDraft, adminNotes: notesDraft }),
      })
      setSelectedLead(result.lead)
      setStatusDraft(result.lead.status)
      setNotesDraft(result.lead.adminNotes)
      setRefreshKey((value) => value + 1)
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Could not update this enquiry.')
    } finally {
      setBusy(false)
    }
  }

  const deleteLead = async () => {
    if (!selectedLead || !window.confirm(`Delete the enquiry from ${selectedLead.name}? This cannot be undone.`)) return
    setBusy(true)
    setPageError('')
    try {
      await apiRequest<void>(`/api/admin/leads/${encodeURIComponent(selectedLead.id)}`, { method: 'DELETE' })
      setSelectedId('')
      setSelectedLead(null)
      setRefreshKey((value) => value + 1)
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Could not delete this enquiry.')
    } finally {
      setBusy(false)
    }
  }

  const exportCsv = async () => {
    setBusy(true)
    setPageError('')
    try {
      const query = new URLSearchParams()
      if (search.trim()) query.set('search', search.trim())
      if (statusFilter) query.set('status', statusFilter)
      if (categoryFilter) query.set('category', categoryFilter)
      const response = await fetch(`/api/admin/leads/export.csv${query.size ? `?${query}` : ''}`, { credentials: 'same-origin' })
      if (!response.ok) {
        const error = await response.json() as { error?: string }
        throw new Error(error.error || 'Could not export enquiries.')
      }
      const file = await response.blob()
      const url = URL.createObjectURL(file)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'sky-rise-leads.csv'
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      setPageError(error instanceof Error ? error.message : 'Could not export enquiries.')
    } finally {
      setBusy(false)
    }
  }

  if (!authChecked) {
    return <main className="admin-loading" role="status">Connecting to the admin service…</main>
  }

  if (!authenticated) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-panel" aria-labelledby="admin-login-heading">
          <a className="admin-wordmark" href="/">THE SKY RISE CONSTRUCTIONS</a>
          <p className="eyebrow">PRIVATE ADMIN AREA</p>
          <h1 id="admin-login-heading">Lead management</h1>
          <p>Sign in with an admin account created for this installation.</p>
          <form onSubmit={handleLogin}>
            <label htmlFor="admin-username">Username</label>
            <input autoComplete="username" id="admin-username" onChange={(event) => setLoginUsername(event.target.value)} required value={loginUsername} />
            <label htmlFor="admin-password">Password</label>
            <input autoComplete="current-password" id="admin-password" onChange={(event) => setLoginPassword(event.target.value)} required type="password" value={loginPassword} />
            {loginError && <p className="admin-error" role="alert">{loginError}</p>}
            {pageError && <p className="admin-error" role="alert">{pageError}</p>}
            <button className="button button-dark" disabled={busy} type="submit">{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <a className="admin-return-link" href="/">Return to website</a>
        </section>
      </main>
    )
  }

  const countCards = [
    { key: 'total', label: 'Total leads' },
    { key: 'new', label: 'New' },
    { key: 'contacted', label: 'Contacted' },
    { key: 'qualified', label: 'Qualified' },
    { key: 'converted', label: 'Converted' },
    { key: 'lost', label: 'Lost' },
  ] as const

  const renderRows = (rows: LeadPreview[]) => rows.length ? rows.map((lead) => (
    <tr key={lead.id}>
      <td><button className="admin-open-lead" onClick={() => setSelectedId(lead.id)} type="button">{lead.name}</button><small>{lead.phone}</small></td>
      <td>{lead.projectCategory}</td>
      <td>{lead.projectLocation || '—'}</td>
      <td><span className={statusClass(lead.status)}>{lead.status}</span></td>
      <td>{displayDate(lead.createdAt)}</td>
      <td><button className="admin-table-action" onClick={() => setSelectedId(lead.id)} type="button">View</button></td>
    </tr>
  )) : (
    <tr><td className="admin-table-empty" colSpan={6}>No enquiries match these filters.</td></tr>
  )

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <a className="admin-wordmark" href="/">THE SKY RISE CONSTRUCTIONS</a>
          <p className="eyebrow">PRIVATE LEAD MANAGEMENT</p>
          <h1>Enquiries</h1>
        </div>
        <div className="admin-session">
          <span>Signed in as <strong>{username}</strong></span>
          <button className="admin-quiet-button" disabled={busy} onClick={handleLogout} type="button">Sign out</button>
        </div>
      </header>

      {pageError && <p className="admin-error admin-page-error" role="alert">{pageError}</p>}

      <section aria-label="Lead totals" className="admin-count-grid">
        {countCards.map(({ key, label }) => (
          <article className="admin-count" key={key}>
            <span>{label}</span>
            <strong>{summary?.counts[key] ?? '—'}</strong>
          </article>
        ))}
      </section>

      <section aria-labelledby="admin-recent-heading" className="admin-section">
        <div className="admin-section-heading"><div><p className="eyebrow">LATEST ACTIVITY</p><h2 id="admin-recent-heading">Recent enquiries</h2></div></div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead><tr><th>Customer</th><th>Project</th><th>Location</th><th>Status</th><th>Received</th><th /></tr></thead>
            <tbody>{renderRows(summary?.recent ?? [])}</tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="admin-all-heading" className="admin-section">
        <div className="admin-section-heading">
          <div><p className="eyebrow">LEAD REGISTER</p><h2 id="admin-all-heading">All enquiries</h2></div>
          <button className="button button-dark admin-export" disabled={busy} onClick={exportCsv} type="button">Export CSV</button>
        </div>
        <div className="admin-filters">
          <label>Search name or mobile<input autoComplete="off" maxLength={120} onChange={(event) => setSearch(event.target.value)} placeholder="Search leads" type="search" value={search} /></label>
          <label>Lead status<select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}><option value="">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <label>Project category<select onChange={(event) => setCategoryFilter(event.target.value)} value={categoryFilter}><option value="">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        </div>
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead><tr><th>Customer</th><th>Project</th><th>Location</th><th>Status</th><th>Received</th><th /></tr></thead>
            <tbody>{renderRows(leads)}</tbody>
          </table>
        </div>
      </section>

      {selectedLead && (
        <section aria-labelledby="admin-detail-heading" className="admin-detail">
          <div className="admin-section-heading">
            <div><p className="eyebrow">LEAD DETAILS</p><h2 id="admin-detail-heading">{selectedLead.name}</h2></div>
            <button aria-label="Close lead details" className="admin-quiet-button" onClick={() => setSelectedId('')} type="button">Close</button>
          </div>
          <dl className="admin-detail-grid">
            <div><dt>Lead ID</dt><dd>{selectedLead.id}</dd></div>
            <div><dt>Mobile / WhatsApp</dt><dd><a href={`tel:${selectedLead.phone.replace(/[^\d+]/g, '')}`}>{selectedLead.phone}</a></dd></div>
            <div><dt>Email</dt><dd>{selectedLead.email || 'Not supplied'}</dd></div>
            <div><dt>Project category</dt><dd>{selectedLead.projectCategory}</dd></div>
            <div><dt>Project location</dt><dd>{selectedLead.projectLocation || 'Not supplied'}</dd></div>
            <div><dt>Received</dt><dd>{displayDate(selectedLead.createdAt)}</dd></div>
            <div><dt>Enquiry source</dt><dd>{selectedLead.sourcePage}</dd></div>
            <div><dt>Plot / property size</dt><dd>{selectedLead.projectDetails.propertySize || 'Not supplied'}</dd></div>
            <div><dt>Planned start</dt><dd>{selectedLead.projectDetails.timeline || 'Not supplied'}</dd></div>
            <div><dt>Selected requirements</dt><dd>{selectedLead.projectDetails.additionalRequirements?.join(', ') || 'Not supplied'}</dd></div>
          </dl>
          {selectedLead.projectDetails.planningSummary && (
            <div className="admin-planning-summary"><h3>Project brief</h3><pre>{selectedLead.projectDetails.planningSummary}</pre></div>
          )}
          <div className="admin-detail-controls">
            <label>Lead status<select onChange={(event) => setStatusDraft(event.target.value as LeadStatus)} value={statusDraft}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
            <label className="admin-notes-field">Internal notes<textarea maxLength={4000} onChange={(event) => setNotesDraft(event.target.value)} rows={4} value={notesDraft} /></label>
            <div className="admin-detail-actions">
              <button className="button button-dark" disabled={busy} onClick={saveLead} type="button">{busy ? 'Saving…' : 'Save updates'}</button>
              <button className="admin-delete-button" disabled={busy} onClick={deleteLead} type="button">Delete lead</button>
            </div>
          </div>
        </section>
      )}
      <footer className="admin-footer"><a href="/">The Sky Rise Constructions</a><span>Private administration</span></footer>
    </main>
  )
}
