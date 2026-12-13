import { randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import express from 'express'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import {
  createAdminSession,
  loadAdminCredentials,
  loadAdminSessionSecret,
  verifyAdminPassword,
  verifyAdminSession,
  adminSessionDurationMs,
} from './adminAuth.mjs'
import { createGoogleSheetsStoreFromEnv } from './googleSheetsStore.mjs'
import { cleanText, isValidPhone, leadStatuses, projectCategories, validateLead } from './validation.mjs'

const app = express()
const isProduction = process.env.NODE_ENV === 'production'
const port = Number(process.env.PORT || 4174)
const sessionCookie = isProduction ? '__Host-skyrise_admin' : 'skyrise_admin'
const adminCredentials = loadAdminCredentials()
const sessionSecret = loadAdminSessionSecret(process.env, isProduction)
const sessionInstanceId = randomUUID()
const revokedSessions = new Map()
const sheetsStore = createGoogleSheetsStoreFromEnv()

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

await sheetsStore.initialize()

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
  const session = verifyAdminSession(token, adminCredentials, sessionSecret, sessionInstanceId, revokedSessions)
  if (!session) {
    if (token) clearSessionCookie(response)
    response.status(401).json({
      error: token ? 'Your admin session has expired. Sign in again.' : 'Sign in to manage enquiries.',
    })
    return
  }
  request.admin = { username: session.username }
  next()
}

function escapeCsv(value) {
  let safe = String(value ?? '')
  if (/^[\s]*[=+\-@]/.test(safe)) safe = `'${safe}`
  return `"${safe.replace(/"/g, '""')}"`
}

function selectedFilters(query) {
  const search = typeof query.search === 'string' ? cleanText(query.search, 120) : ''
  const status = typeof query.status === 'string' ? query.status : ''
  const category = typeof query.category === 'string' ? query.category : ''

  if (search === null) return { error: 'Search must be 120 characters or fewer.' }
  if (status && !leadStatuses.includes(status)) return { error: 'Choose a valid lead status.' }
  if (category && !projectCategories.includes(category)) return { error: 'Choose a valid project category.' }
  return { search, status, category }
}

function filterLeads(leads, filters) {
  const search = filters.search.toLowerCase()
  return leads
    .filter((lead) => (
      (!search || lead.name.toLowerCase().includes(search) || lead.phone.toLowerCase().includes(search))
      && (!filters.status || lead.status === filters.status)
      && (!filters.category || lead.projectCategory === filters.category)
    ))
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.post('/api/leads', leadLimiter, verifyOrigin, async (request, response) => {
  const result = validateLead(request.body)
  if (result.error) {
    response.status(400).json({ error: result.error })
    return
  }

  const saved = await sheetsStore.createLead(result.lead)
  response.status(saved.duplicate ? 200 : 201).json(saved)
})

app.get('/api/admin/session', (request, response) => {
  const token = readCookie(request, sessionCookie)
  const session = verifyAdminSession(token, adminCredentials, sessionSecret, sessionInstanceId, revokedSessions)
  if (!session) {
    if (token) clearSessionCookie(response)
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

    const admin = await verifyAdminPassword(username, password, adminCredentials)
    if (!admin) {
      response.status(401).json({ error: 'The username or password is not correct.' })
      return
    }

    const token = createAdminSession(admin, sessionSecret, sessionInstanceId)
    response.cookie(sessionCookie, token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: isProduction,
      path: '/',
      maxAge: adminSessionDurationMs,
    })
    response.json({ authenticated: true, username: admin.username })
  } catch (error) {
    next(error)
  }
})

app.post('/api/admin/logout', verifyOrigin, (request, response) => {
  const token = readCookie(request, sessionCookie)
  const session = verifyAdminSession(token, adminCredentials, sessionSecret, sessionInstanceId, revokedSessions)
  if (session) revokedSessions.set(session.id, session.expiresAt)
  clearSessionCookie(response)
  response.status(204).end()
})

app.use('/api/admin', requireAdmin)

app.get('/api/admin/summary', async (_request, response) => {
  const leads = await sheetsStore.listLeads()
  const counts = {
    total: leads.length,
    new: 0,
    contacted: 0,
    qualified: 0,
    converted: 0,
    lost: 0,
  }
  for (const lead of leads) {
    const status = lead.status.toLowerCase()
    if (Object.hasOwn(counts, status)) counts[status] += 1
  }
  const recent = filterLeads(leads, { search: '', status: '', category: '' }).slice(0, 8)
  response.json({
    counts,
    recent: recent.map((lead) => ({
      id: lead.id,
      name: lead.name,
      phone: lead.phone,
      projectCategory: lead.projectCategory,
      projectLocation: lead.projectLocation,
      status: lead.status,
      createdAt: lead.createdAt,
    })),
  })
})

app.get('/api/admin/leads', async (request, response) => {
  const filters = selectedFilters(request.query)
  if (filters.error) {
    response.status(400).json({ error: filters.error })
    return
  }
  const leads = filterLeads(await sheetsStore.listLeads(), filters)
  response.json({ leads })
})

app.get('/api/admin/leads/export.csv', async (request, response) => {
  const filters = selectedFilters(request.query)
  if (filters.error) {
    response.status(400).json({ error: filters.error })
    return
  }
  const leads = filterLeads(await sheetsStore.listLeads(), filters)
  const headers = [
    'Lead ID', 'Customer name', 'Mobile / WhatsApp', 'Email', 'Project category',
    'Project location', 'Project details', 'Enquiry source', 'Received at',
    'Status', 'Admin notes',
  ]
  const csvRows = leads.map((lead) => [
    lead.id, lead.name, lead.phone, lead.email, lead.projectCategory,
    lead.projectLocation, JSON.stringify(lead.projectDetails), lead.sourcePage,
    lead.createdAt, lead.status, lead.adminNotes,
  ])
  response.setHeader('Content-Type', 'text/csv; charset=utf-8')
  response.setHeader('Content-Disposition', 'attachment; filename="sky-rise-leads.csv"')
  response.setHeader('Cache-Control', 'no-store')
  response.send([headers, ...csvRows].map((row) => row.map(escapeCsv).join(',')).join('\r\n'))
})

app.get('/api/admin/leads/:id', async (request, response) => {
  const lead = await sheetsStore.getLead(request.params.id)
  if (!lead) {
    response.status(404).json({ error: 'Lead not found.' })
    return
  }
  response.json({ lead })
})

app.patch('/api/admin/leads/:id', verifyOrigin, async (request, response) => {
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
  const changes = {}
  if (hasStatus) changes.status = body.status
  if (hasNotes) changes.adminNotes = notes
  const updated = await sheetsStore.updateLead(request.params.id, changes)
  if (!updated) {
    response.status(404).json({ error: 'Lead not found.' })
    return
  }
  response.json({ lead: updated })
})

app.delete('/api/admin/leads/:id', verifyOrigin, async (request, response) => {
  if (!await sheetsStore.deleteLead(request.params.id)) {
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
      process.exit(0)
    })
  })
}
