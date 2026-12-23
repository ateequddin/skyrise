import { createSign } from 'node:crypto'

type VercelRequest = {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: unknown
}

type VercelResponse = {
  setHeader: (name: string, value: string) => void
  status: (code: number) => VercelResponse
  json: (data: unknown) => VercelResponse
}

const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets'
const SPREADSHEET_TITLE = 'The Sky Rise - Customer Enquiries'
const SHEET_TAB = 'Enquiries'
const HEADERS = [
  'Enquiry ID',
  'Submitted At',
  'Status',
  'Name',
  'Phone',
  'Email',
  'Project Category',
  'Project Location',
  'Property Size',
  'Timeline',
  'Additional Requirements',
  'Details / Message',
  'Source Page',
  'Submission ID',
]

const ALLOWED_CATEGORIES = new Set([
  'Residential construction',
  'Villa construction',
  'Commercial construction',
  'Renovation',
  'Other services',
])

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const RATE_LIMIT_MAX = 6
const ipHits = new Map<string, number[]>()
const recentSubmissions = new Map<string, string>()

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength)
}

function isValidPhone(value: string): boolean {
  const compact = value.trim().replace(/[\s()-]/g, '')
  if (compact.startsWith('+91')) return /^\+91[6-9]\d{9}$/.test(compact)
  if (compact.startsWith('+')) return /^\+[1-9]\d{7,14}$/.test(compact)
  return /^[6-9]\d{9}$/.test(compact)
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
}

function safeSheetCell(value: string): string {
  if (/^[\s]*[=+\-@]/.test(value)) return `'${value}`
  return value
}

function checkRateLimit(ip: string, now = Date.now()): boolean {
  const timestamps = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS)
  if (timestamps.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, timestamps)
    return false
  }
  timestamps.push(now)
  ipHits.set(ip, timestamps)
  return true
}

export function validateEnquiryPayload(body: Record<string, unknown>) {
  const website = cleanText(body.website, 200)
  if (website) {
    return { error: 'Spam detected.', isSpam: true as const }
  }

  const submissionId = cleanText(body.submissionId, 100)
  const name = cleanText(body.name, 120)
  const phone = cleanText(body.phone, 32)
  const email = cleanText(body.email, 160)
  const projectCategory = cleanText(body.projectCategory, 80)
  const projectLocation = cleanText(body.projectLocation, 160)
  const propertySize = cleanText(body.propertySize, 80)
  const timeline = cleanText(body.timeline, 80)
  const additionalRequirements = Array.isArray(body.additionalRequirements)
    ? body.additionalRequirements.map((item) => cleanText(item, 60)).filter(Boolean).slice(0, 10).join(', ')
    : cleanText(body.additionalRequirements, 300)
  const planningSummary = cleanText(body.planningSummary, 4000)
  const sourcePage = cleanText(body.sourcePage, 120) || '/'

  if (!name || name.length < 2) {
    return { error: 'Please enter your name (at least 2 characters).' }
  }
  if (!phone || !isValidPhone(phone)) {
    return { error: 'Please enter a valid Indian or international mobile number.' }
  }
  if (email && !isValidEmail(email)) {
    return { error: 'Please enter a valid email address or leave it blank.' }
  }
  if (!ALLOWED_CATEGORIES.has(projectCategory)) {
    return { error: 'Please choose a valid project category.' }
  }

  return {
    data: {
      submissionId,
      name,
      phone,
      email,
      projectCategory,
      projectLocation,
      propertySize,
      timeline,
      additionalRequirements,
      planningSummary,
      sourcePage,
    },
  }
}

function normalizePrivateKey(raw: string | undefined): string {
  if (!raw) return ''
  let key = raw.trim()
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) {
    key = key.slice(1, -1).trim()
  }
  key = key.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\r\n/g, '\n')
  if (!key.includes('-----BEGIN PRIVATE KEY-----') || !key.includes('-----END PRIVATE KEY-----')) {
    throw new Error('GOOGLE_PRIVATE_KEY is not in valid PEM format.')
  }
  return key
}

async function getAccessToken(): Promise<string> {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim()
  const privateKey = normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY)

  if (!clientEmail || !privateKey) {
    throw new Error('Google service account credentials are not configured.')
  }

  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url')
  const claimSet = Buffer.from(JSON.stringify({
    iss: clientEmail,
    scope: SHEETS_SCOPE,
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })).toString('base64url')

  const signingInput = `${header}.${claimSet}`
  const signature = createSign('RSA-SHA256').update(signingInput).sign(privateKey, 'base64url')
  const assertion = `${signingInput}.${signature}`

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth token exchange failed (${tokenRes.status})`)
  }
  const tokenData = (await tokenRes.json()) as { access_token?: string }
  if (!tokenData.access_token) {
    throw new Error('Google OAuth response did not include an access token.')
  }
  return tokenData.access_token
}

async function ensureSheetTab(spreadsheetId: string, token: string): Promise<void> {
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=sheets.properties.title`,
    { headers: { Authorization: `Bearer ${token}` } },
  )
  if (!metaRes.ok) {
    const errBody = await metaRes.text().catch(() => '')
    throw new Error(`Google Sheets metadata failed (${metaRes.status}): ${errBody.slice(0, 200)}`)
  }
  const metaData = (await metaRes.json()) as { sheets?: Array<{ properties?: { title?: string } }> }
  const exists = metaData.sheets?.some((s) => s.properties?.title === SHEET_TAB)
  if (!exists) {
    const createRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [{ addSheet: { properties: { title: SHEET_TAB } } }],
        }),
      },
    )
    if (!createRes.ok) {
      const errBody = await createRes.text().catch(() => '')
      throw new Error(`Google Sheets tab creation failed (${createRes.status}): ${errBody.slice(0, 200)}`)
    }
  }
}

async function ensureSheetHeaders(spreadsheetId: string, token: string): Promise<void> {
  await ensureSheetTab(spreadsheetId, token)
  const range = encodeURIComponent(`${SHEET_TAB}!A1:N1`)
  const checkRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}`,
    { headers: { Authorization: `Bearer ${token}` } },
  )
  if (!checkRes.ok) {
    const errBody = await checkRes.text().catch(() => '')
    throw new Error(`Google Sheets read failed (${checkRes.status}): ${errBody.slice(0, 200)}`)
  }
  const checkData = (await checkRes.json()) as { values?: string[][] }
  if (!checkData.values || checkData.values.length === 0) {
    const updateRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [HEADERS] }),
      },
    )
    if (!updateRes.ok) {
      throw new Error(`Google Sheets header write failed (${updateRes.status})`)
    }
  }
}

async function saveToGoogleSheets(enquiry: ReturnType<typeof validateEnquiryPayload>['data']): Promise<string> {
  if (!enquiry) throw new Error('Invalid enquiry data.')
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID?.trim()
  if (!spreadsheetId) {
    throw new Error('GOOGLE_SPREADSHEET_ID is not configured.')
  }

  const token = await getAccessToken()
  await ensureSheetHeaders(spreadsheetId, token)

  const enquiryId = `SKY-${Date.now().toString(36).toUpperCase()}`
  const submittedAt = new Date().toISOString()
  const row = [
    enquiryId,
    submittedAt,
    'New',
    safeSheetCell(enquiry.name),
    safeSheetCell(enquiry.phone),
    safeSheetCell(enquiry.email),
    safeSheetCell(enquiry.projectCategory),
    safeSheetCell(enquiry.projectLocation),
    safeSheetCell(enquiry.propertySize),
    safeSheetCell(enquiry.timeline),
    safeSheetCell(enquiry.additionalRequirements),
    safeSheetCell(enquiry.planningSummary),
    safeSheetCell(enquiry.sourcePage),
    safeSheetCell(enquiry.submissionId),
  ]

  const range = encodeURIComponent(`${SHEET_TAB}!A:N`)
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [row] }),
    },
  )

  if (!appendRes.ok) {
    throw new Error(`Google Sheets append failed (${appendRes.status})`)
  }

  return enquiryId
}

async function sendOwnerNotification(enquiryId: string, enquiry: NonNullable<ReturnType<typeof validateEnquiryPayload>['data']>): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const notifyEmail = process.env.ENQUIRY_NOTIFY_EMAIL?.trim()
  const fromEmail = process.env.ENQUIRY_FROM_EMAIL?.trim() || 'Sky Rise Enquiries <onboarding@resend.dev>'

  if (!apiKey || !notifyEmail) return

  const lines = [
    `New Enquiry Received (${enquiryId})`,
    `Spreadsheet: ${SPREADSHEET_TITLE}`,
    '',
    `Name: ${enquiry.name}`,
    `Phone: ${enquiry.phone}`,
    enquiry.email ? `Email: ${enquiry.email}` : null,
    `Project Category: ${enquiry.projectCategory}`,
    enquiry.projectLocation ? `Location: ${enquiry.projectLocation}` : null,
    enquiry.propertySize ? `Property Size: ${enquiry.propertySize}` : null,
    enquiry.timeline ? `Timeline: ${enquiry.timeline}` : null,
    enquiry.additionalRequirements ? `Requirements: ${enquiry.additionalRequirements}` : null,
    enquiry.planningSummary ? `Details:\n${enquiry.planningSummary}` : null,
    `Source Page: ${enquiry.sourcePage}`,
  ].filter(Boolean)

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [notifyEmail],
      subject: `New Construction Enquiry: ${enquiry.name} (${enquiry.projectCategory})`,
      text: lines.join('\n'),
    }),
  })
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ error: 'Method not allowed.' })
  }

  const forwarded = request.headers['x-forwarded-for']
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim() || 'unknown'
  if (!checkRateLimit(ip)) {
    return response.status(429).json({ error: 'Too many enquiries from this connection. Please try again in a few minutes.' })
  }

  const body = (typeof request.body === 'object' && request.body !== null ? request.body : {}) as Record<string, unknown>
  const validated = validateEnquiryPayload(body)

  if ('isSpam' in validated && validated.isSpam) {
    return response.status(400).json({ error: 'Unable to process this submission.' })
  }
  if ('error' in validated || !validated.data) {
    return response.status(400).json({ error: validated.error || 'Invalid enquiry data.' })
  }

  const { data } = validated
  if (data.submissionId && recentSubmissions.has(data.submissionId)) {
    return response.status(200).json({
      enquiryId: recentSubmissions.get(data.submissionId),
      duplicate: true,
    })
  }

  try {
    const enquiryId = await saveToGoogleSheets(data)
    if (data.submissionId) {
      recentSubmissions.set(data.submissionId, enquiryId)
      if (recentSubmissions.size > 500) {
        const firstKey = recentSubmissions.keys().next().value
        if (firstKey) recentSubmissions.delete(firstKey)
      }
    }

    try {
      await sendOwnerNotification(enquiryId, data)
    } catch (notifyError) {
      console.error('Owner email notification failed:', notifyError)
    }

    return response.status(201).json({ enquiryId })
  } catch (storageError) {
    console.error('Enquiry storage failed:', storageError)
    return response.status(503).json({
      error: 'We could not save your enquiry right now. Please try again or use WhatsApp below.',
    })
  }
}
