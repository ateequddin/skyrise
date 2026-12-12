import { createHash, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { resolve } from 'node:path'
import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { openDatabase } from './database.mjs'
import { cleanText, isValidPhone, leadStatuses, projectCategories, validateLead } from './validation.mjs'

const scrypt = promisify(scryptCallback)
const app = express()
const database = openDatabase()
const isProduction = process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT || 4174)
const sessionCookie = isProduction ? '__Host-skyrise_admin' : 'skyrise_admin'
const sessionDurationMs = 8 * 60 * 60 * 1000
const dummySalt = Buffer.alloc(16, 7)
const dummyHash = Buffer.alloc(64)

function configuredOrigin() {
  const configured = process.env.PUBLIC_ORIGIN?.trim()
  if (!configured && isProduction) {
    throw new Error('PUBLIC_ORIGIN must be set to the verified HTTPS website origin in production.')
  }

  const value = configured || 'http://localhost:5173'
  let url
  try {
    url = new URL(value)
  } catch {
    throw new Error('PUBLIC_ORIGIN must be a valid HTTP(S) origin.')
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.origin !== value.replace(/\/$/, '')) {
    throw new Error('PUBLIC_ORIGIN must contain only an HTTP(S) origin, with no path, query, or hash.')
  }
  if (isProduction && url.protocol !== 'https:') {
    throw new Error('PUBLIC_ORIGIN must use HTTPS in production.')
  }
  return url.origin
}

const publicOrigin = configuredOrigin()
const allowedOrigins = new Set([publicOrigin])
if (!isProduction) {
  for (const host of ['localhost', '127.0.0.1']) {
    for (const devPort of [5173, 5174, 4173]) allowedOrigins.add(`http://${host}:${devPort}`)
  }
}

if (process.env.TRUST_PROXY?.trim()) {
  const trustProxy = process.env.TRUST_PROXY.trim()
  if (/^(true|1|all|\*)$/i.test(trustProxy)) {
    throw new Error('TRUST_PROXY cannot trust all proxies. Use only a specific trusted proxy address or range.')
  }
  app.set('trust proxy', trustProxy)
}

app.disable('x-powered-by')
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  strictTransportSecurity: isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
}))
app.use(express.json({ limit: '16kb', strict: true }))
app.use('/api', (_request, response, next) => {
  response.setHeader('Cache-Control', 'no-store')
  next()
})

const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many enquiries from this connection. Please try again later.' },
})
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many sign-in attempts. Please wait and try again.' },
})

function verifyOrigin(request, response, next) {
  const origin = request.get('origin')
  if (!origin || !allowedOrigins.has(origin)) {
    response.status(403).json({ error: 'This request origin is not allowed.' })
    return
  }
  next()
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

function readCookie(request, name) {
  const cookieHeader = request.headers.cookie
  if (!cookieHeader) return ''

  for (const part of cookieHeader.split(';')) {
    const [key, ...valueParts] = part.trim().split('=')
    if (key === name) {
      try {
        return decodeURIComponent(valueParts.join('='))
      } catch {
        return ''
      }
    }
  }
  return ''
}

function clearSessionCookie(response) {
  response.clearCookie(sessionCookie, {
    httpOnly: true,
    sameSite: 'strict',
    secure: isProduction,
    path: '/',
  })
}

function requireAdmin(request, response, next) {
  const token = readCookie(request, sessionCookie)
  if (!token || token.length > 128) {
    response.status(401).json({ error: 'Sign in to manage enquiries.' })
    return
  }

  const session = database.prepare(`
    SELECT admins.id, admins.username
    FROM admin_sessions
    JOIN admins ON admins.id = admin_sessions.admin_id
    WHERE admin_sessions.token_hash = ? AND admin_sessions.expires_at > ?
  `).get(hashToken(token), new Date().toISOString())

  if (!session) {
    database.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(token))
    clearSessionCookie(response)
    response.status(401).json({ error: 'Your admin session has expired. Sign in again.' })
    return
  }
  request.admin = session
  next()
}

function escapeCsv(value) {
  let safe = String(value ?? '')
  if (/^[\s]*[=+\-@]/.test(safe)) safe = `'${safe}`
  return `"${safe.replace(/"/g, '""')}"`
}

function selectedFilters(query) {
  const filters = []
  const values = []
  const search = typeof query.search === 'string' ? cleanText(query.search, 120) : ''
  const status = typeof query.status === 'string' ? query.status : ''
  const category = typeof query.category === 'string' ? query.category : ''

  if (search === null) return { error: 'Search must be 120 characters or fewer.' }
  if (status && !leadStatuses.includes(status)) return { error: 'Choose a valid lead status.' }
  if (category && !projectCategories.includes(category)) return { error: 'Choose a valid project category.' }
  if (search) {
    filters.push('(instr(lower(name), lower(?)) > 0 OR instr(lower(phone), lower(?)) > 0)')
    values.push(search, search)
  }
  if (status) {
    filters.push('status = ?')
    values.push(status)
  }
  if (category) {
    filters.push('project_category = ?')
    values.push(category)
  }

  return {
    where: filters.length ? `WHERE ${filters.join(' AND ')}` : '',
    values,
  }
}

function leadRow(row) {
  let projectDetails = {}
  try {
    projectDetails = JSON.parse(row.project_details_json)
  } catch {
    projectDetails = {}
  }
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    projectCategory: row.project_category,
    projectLocation: row.project_location,
    projectDetails,
    sourcePage: row.source_page,
    status: row.status,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.post('/api/leads', leadLimiter, verifyOrigin, (request, response) => {
  const result = validateLead(request.body)
  if (result.error) {
    response.status(400).json({ error: result.error })
    return
  }

  const { lead } = result
  const existing = database.prepare('SELECT id FROM leads WHERE submission_id = ?').get(lead.submissionId)
  if (existing) {
    response.status(200).json({ leadId: existing.id, duplicate: true })
    return
  }

  const leadId = randomUUID()
  const now = new Date().toISOString()
  database.prepare(`
    INSERT INTO leads (
      id, submission_id, name, phone, email, project_category,
      project_location, project_details_json, source_page, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(submission_id) DO NOTHING
  `).run(
    leadId,
    lead.submissionId,
    lead.name,
    lead.phone,
    lead.email || null,
    lead.projectCategory,
    lead.projectLocation || null,
    JSON.stringify(lead.projectDetails),
    lead.sourcePage,
    now,
    now,
  )

  const saved = database.prepare('SELECT id FROM leads WHERE submission_id = ?').get(lead.submissionId)
  if (!saved) {
    response.status(500).json({ error: 'The enquiry could not be saved. Please try again.' })
    return
  }
  response.status(saved.id === leadId ? 201 : 200).json({
    leadId: saved.id,
    ...(saved.id !== leadId ? { duplicate: true } : {}),
  })
})

app.get('/api/admin/session', (request, response) => {
  const token = readCookie(request, sessionCookie)
  if (!token || token.length > 128) {
    response.json({ authenticated: false })
    return
  }
  const session = database.prepare(`
    SELECT admins.username
    FROM admin_sessions
    JOIN admins ON admins.id = admin_sessions.admin_id
    WHERE admin_sessions.token_hash = ? AND admin_sessions.expires_at > ?
  `).get(hashToken(token), new Date().toISOString())

  if (!session) {
    database.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(token))
    clearSessionCookie(response)
    response.json({ authenticated: false })
    return
  }
  response.json({ authenticated: true, username: session.username })
})

app.post('/api/admin/login', loginLimiter, verifyOrigin, async (request, response, next) => {
  try {
    const username = typeof request.body?.username === 'string' ? request.body.username.trim().toLowerCase() : ''
    const password = typeof request.body?.password === 'string' ? request.body.password : ''
    if (!/^[a-zA-Z0-9._-]{3,80}$/.test(username) || password.length > 256) {
      response.status(400).json({ error: 'Enter your admin username and password.' })
      return
    }

    const admin = database.prepare('SELECT id, username, password_salt, password_hash FROM admins WHERE username = ? COLLATE NOCASE').get(username)
    const salt = admin ? Buffer.from(admin.password_salt, 'hex') : dummySalt
    const expectedHash = admin ? Buffer.from(admin.password_hash, 'hex') : dummyHash
    const suppliedHash = await scrypt(password, salt, 64)
    const matches = timingSafeEqual(expectedHash, suppliedHash)
    if (!admin || !matches) {
      response.status(401).json({ error: 'The username or password is not correct.' })
      return
    }

    const token = randomBytes(32).toString('base64url')
    const now = new Date()
    const expiresAt = new Date(now.getTime() + sessionDurationMs).toISOString()
    database.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now.toISOString())
    database.prepare('INSERT INTO admin_sessions (token_hash, admin_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .run(hashToken(token), admin.id, now.toISOString(), expiresAt)
    response.cookie(sessionCookie, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: isProduction,
      path: '/',
      maxAge: sessionDurationMs,
    })
    response.json({ authenticated: true, username: admin.username })
  } catch (error) {
    next(error)
  }
})

app.post('/api/admin/logout', verifyOrigin, (request, response) => {
  const token = readCookie(request, sessionCookie)
  if (token) database.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(token))
  clearSessionCookie(response)
  response.status(204).end()
})

app.use('/api/admin', requireAdmin)

app.get('/api/admin/summary', (_request, response) => {
  const counts = database.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(status = 'New') AS new,
      SUM(status = 'Contacted') AS contacted,
      SUM(status = 'Qualified') AS qualified,
      SUM(status = 'Converted') AS converted,
      SUM(status = 'Lost') AS lost
    FROM leads
  `).get()
  const recent = database.prepare(`
    SELECT id, name, phone, project_category, project_location, status, created_at
    FROM leads ORDER BY created_at DESC LIMIT 8
  `).all()
  response.json({
    counts: Object.fromEntries(Object.entries(counts).map(([key, value]) => [key, Number(value || 0)])),
    recent: recent.map((row) => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      projectCategory: row.project_category,
      projectLocation: row.project_location,
      status: row.status,
      createdAt: row.created_at,
    })),
  })
})

app.get('/api/admin/leads', (request, response) => {
  const filters = selectedFilters(request.query)
  if (filters.error) {
    response.status(400).json({ error: filters.error })
    return
  }
  const rows = database.prepare(`
    SELECT * FROM leads ${filters.where} ORDER BY created_at DESC
  `).all(...filters.values)
  response.json({ leads: rows.map(leadRow) })
})

app.get('/api/admin/leads/export.csv', (request, response) => {
  const filters = selectedFilters(request.query)
  if (filters.error) {
    response.status(400).json({ error: filters.error })
    return
  }
  const rows = database.prepare(`
    SELECT * FROM leads ${filters.where} ORDER BY created_at DESC
  `).all(...filters.values)
  const headers = [
    'Lead ID', 'Customer name', 'Mobile / WhatsApp', 'Email', 'Project category',
    'Project location', 'Project details', 'Enquiry source', 'Received at',
    'Status', 'Admin notes',
  ]
  const csvRows = rows.map((row) => [
    row.id, row.name, row.phone, row.email, row.project_category,
    row.project_location, row.project_details_json, row.source_page,
    row.created_at, row.status, row.admin_notes,
  ])
  response.setHeader('Content-Type', 'text/csv; charset=utf-8')
  response.setHeader('Content-Disposition', 'attachment; filename="sky-rise-leads.csv"')
  response.setHeader('Cache-Control', 'no-store')
  response.send([headers, ...csvRows].map((row) => row.map(escapeCsv).join(',')).join('\r\n'))
})

app.get('/api/admin/leads/:id', (request, response) => {
  const row = database.prepare('SELECT * FROM leads WHERE id = ?').get(request.params.id)
  if (!row) {
    response.status(404).json({ error: 'Lead not found.' })
    return
  }
  response.json({ lead: leadRow(row) })
})

app.patch('/api/admin/leads/:id', verifyOrigin, (request, response) => {
  const body = request.body
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    response.status(400).json({ error: 'Submit valid lead changes.' })
    return
  }
  const hasStatus = Object.hasOwn(body, 'status')
  const hasNotes = Object.hasOwn(body, 'adminNotes')
  if (!hasStatus && !hasNotes) {
    response.status(400).json({ error: 'Choose a status or enter admin notes.' })
    return
  }
  if (hasStatus && !leadStatuses.includes(body.status)) {
    response.status(400).json({ error: 'Choose a valid lead status.' })
    return
  }
  const notes = hasNotes ? cleanText(body.adminNotes, 4000, { multiline: true }) : null
  if (hasNotes && notes === null) {
    response.status(400).json({ error: 'Admin notes must be 4,000 characters or fewer.' })
    return
  }
  const existing = database.prepare('SELECT id FROM leads WHERE id = ?').get(request.params.id)
  if (!existing) {
    response.status(404).json({ error: 'Lead not found.' })
    return
  }
  if (hasStatus) {
    database.prepare('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?')
      .run(body.status, new Date().toISOString(), request.params.id)
  }
  if (hasNotes) {
    database.prepare('UPDATE leads SET admin_notes = ?, updated_at = ? WHERE id = ?')
      .run(notes, new Date().toISOString(), request.params.id)
  }
  const updated = database.prepare('SELECT * FROM leads WHERE id = ?').get(request.params.id)
  response.json({ lead: leadRow(updated) })
})

app.delete('/api/admin/leads/:id', verifyOrigin, (request, response) => {
  const result = database.prepare('DELETE FROM leads WHERE id = ?').run(request.params.id)
  if (!result.changes) {
    response.status(404).json({ error: 'Lead not found.' })
    return
  }
  response.status(204).end()
})

if (isProduction) {
  app.use((request, response, next) => {
    if (request.path === '/admin' || request.path.startsWith('/admin/')) {
      response.setHeader('X-Robots-Tag', 'noindex, nofollow')
    }
    next()
  })
  const distPath = resolve(import.meta.dirname, '..', 'dist')
  app.use(express.static(distPath, { index: false, maxAge: '1h' }))
  app.use((request, response, next) => {
    if (request.method !== 'GET' || request.path.startsWith('/api/')) {
      next()
      return
    }
    response.sendFile(resolve(distPath, 'index.html'))
  })
}

app.use((error, _request, response, _next) => {
  console.error('Request failed:', error.message)
  if (response.headersSent) return
  const status = error.status === 413 ? 413 : 500
  response.status(status).json({
    error: status === 413 ? 'The submitted data is too large.' : 'The request could not be completed. Please try again.',
  })
})

const host = process.env.HOST || (isProduction ? '0.0.0.0' : '127.0.0.1')
const server = app.listen(port, host, () => {
  console.info(`Sky Rise CRM API listening on http://127.0.0.1:${port}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      database.close()
      process.exit(0)
    })
  })
}
