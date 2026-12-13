import { randomUUID } from 'node:crypto'
import { GoogleAuth } from 'google-auth-library'

export const leadSheetHeaders = [
  'Lead ID',
  'Submission ID',
  'Name',
  'Phone / WhatsApp',
  'Email',
  'Project type',
  'Project location',
  'Selected requirements (JSON)',
  'Source page',
  'Submitted at',
  'Lead status',
  'Admin notes',
  'Updated at',
]

function quoteSheetName(name) {
  return `'${name.replace(/'/g, "''")}'`
}

function sheetRange(name, cells) {
  return `${quoteSheetName(name)}!${cells}`
}

function text(value) {
  if (value === null || value === undefined) return ''
  return String(value)
}

function leadFromRow(row) {
  const id = text(row[0])
  let projectDetails
  try {
    projectDetails = JSON.parse(text(row[7]) || '{}')
  } catch {
    throw new Error(`Lead ${id || '(missing ID)'} has invalid project requirements in the Google Sheet.`)
  }
  if (!projectDetails || typeof projectDetails !== 'object' || Array.isArray(projectDetails)) {
    throw new Error(`Lead ${id || '(missing ID)'} has invalid project requirements in the Google Sheet.`)
  }
  return {
    id,
    submissionId: text(row[1]),
    name: text(row[2]),
    phone: text(row[3]),
    email: text(row[4]),
    projectCategory: text(row[5]),
    projectLocation: text(row[6]),
    projectDetails,
    sourcePage: text(row[8]),
    createdAt: text(row[9]),
    status: text(row[10]) || 'New',
    adminNotes: text(row[11]),
    updatedAt: text(row[12]) || text(row[9]),
  }
}

function leadToRow(lead) {
  return [
    lead.id,
    lead.submissionId,
    lead.name,
    lead.phone,
    lead.email ?? '',
    lead.projectCategory,
    lead.projectLocation ?? '',
    JSON.stringify(lead.projectDetails ?? {}),
    lead.sourcePage,
    lead.createdAt,
    lead.status,
    lead.adminNotes ?? '',
    lead.updatedAt ?? lead.createdAt,
  ]
}

export class GoogleSheetsStore {
  constructor({ spreadsheetId, tabName = 'Leads', tokenProvider, fetchImpl = globalThis.fetch }) {
    if (!spreadsheetId) throw new Error('GOOGLE_SHEETS_SPREADSHEET_ID must be set.')
    if (!tabName || tabName.length > 100 || /[\[\]\*?\/\\:]/.test(tabName)) {
      throw new Error('GOOGLE_SHEETS_TAB must be a valid Google Sheets tab name of 1-100 characters.')
    }
    if (typeof tokenProvider !== 'function') throw new Error('A Google service-account token provider is required.')
    if (typeof fetchImpl !== 'function') throw new Error('A fetch implementation is required for the Google Sheets API.')
    this.spreadsheetId = spreadsheetId
    this.tabName = tabName
    this.tokenProvider = tokenProvider
    this.fetchImpl = fetchImpl
    this.apiBase = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}`
    this.sheetId = null
    this.writeQueue = Promise.resolve()
  }

  async request(url, method = 'GET', body) {
    const token = await this.tokenProvider()
    const response = await this.fetchImpl(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(15_000),
    })
    const responseText = await response.text()
    let result = {}
    if (responseText) {
      try {
        result = JSON.parse(responseText)
      } catch {
        throw new Error(`Google Sheets API returned an invalid response (HTTP ${response.status}).`)
      }
    }
    if (!response.ok) {
      const message = result.error?.message || 'Google Sheets request failed.'
      throw new Error(`Google Sheets API error (HTTP ${response.status}): ${message}`)
    }
    return result
  }

  async initialize() {
    const metadata = await this.request(`${this.apiBase}?fields=sheets(properties(sheetId,title))`)
    let sheet = metadata.sheets?.map(({ properties }) => properties).find(({ title }) => title === this.tabName)
    if (!sheet) {
      const created = await this.request(`${this.apiBase}:batchUpdate`, 'POST', {
        requests: [{ addSheet: { properties: { title: this.tabName } } }],
      })
      sheet = created.replies?.[0]?.addSheet?.properties
    }
    if (!Number.isInteger(sheet?.sheetId)) {
      throw new Error(`Could not find or create the "${this.tabName}" tab in the configured Google Sheet.`)
    }
    this.sheetId = sheet.sheetId

    const headerRange = encodeURIComponent(sheetRange(this.tabName, `A1:M1`))
    const headerResponse = await this.request(`${this.apiBase}/values/${headerRange}`)
    const headers = headerResponse.values?.[0] ?? []
    if (headers.length === 0 || headers.every((value) => !text(value).trim())) {
      await this.request(`${this.apiBase}/values/${headerRange}?valueInputOption=RAW`, 'PUT', {
        values: [leadSheetHeaders],
      })
    } else if (leadSheetHeaders.some((header, index) => headers[index] !== header)) {
      throw new Error(
        `The "${this.tabName}" tab has unexpected headers. Use a blank tab or set the required header row documented in README.md.`,
      )
    }
    return this
  }

  ensureInitialized() {
    if (!Number.isInteger(this.sheetId)) throw new Error('Google Sheets lead storage has not been initialized.')
  }

  async readRows() {
    this.ensureInitialized()
    const range = encodeURIComponent(sheetRange(this.tabName, 'A2:M'))
    const result = await this.request(`${this.apiBase}/values/${range}`)
    return (result.values ?? [])
      .map((row, index) => ({ rowNumber: index + 2, lead: leadFromRow(row) }))
      .filter(({ lead }) => lead.id)
  }

  serializeWrite(operation) {
    const result = this.writeQueue.then(operation)
    this.writeQueue = result.catch(() => {})
    return result
  }

  async createLead(lead) {
    return this.serializeWrite(async () => {
      const existing = (await this.readRows()).find(({ lead: row }) => row.submissionId === lead.submissionId)
      if (existing) return { leadId: existing.lead.id, duplicate: true }

      const now = new Date().toISOString()
      const row = {
        ...lead,
        id: randomUUID(),
        createdAt: now,
        updatedAt: now,
        status: 'New',
        adminNotes: '',
      }
      const range = encodeURIComponent(sheetRange(this.tabName, 'A:M'))
      await this.request(
        `${this.apiBase}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
        'POST',
        { values: [leadToRow(row)] },
      )
      return { leadId: row.id, duplicate: false }
    })
  }

  async listLeads() {
    return (await this.readRows()).map(({ lead }) => lead)
  }

  async getLead(id) {
    const row = (await this.readRows()).find(({ lead }) => lead.id === id)
    return row?.lead ?? null
  }

  async updateLead(id, changes) {
    return this.serializeWrite(async () => {
      const row = (await this.readRows()).find(({ lead }) => lead.id === id)
      if (!row) return null
      const updated = {
        ...row.lead,
        ...changes,
        updatedAt: new Date().toISOString(),
      }
      const range = encodeURIComponent(sheetRange(this.tabName, `A${row.rowNumber}:M${row.rowNumber}`))
      await this.request(`${this.apiBase}/values/${range}?valueInputOption=RAW`, 'PUT', {
        values: [leadToRow(updated)],
      })
      return updated
    })
  }

  async deleteLead(id) {
    return this.serializeWrite(async () => {
      const row = (await this.readRows()).find(({ lead }) => lead.id === id)
      if (!row) return false
      await this.request(`${this.apiBase}:batchUpdate`, 'POST', {
        requests: [{
          deleteDimension: {
            range: {
              sheetId: this.sheetId,
              dimension: 'ROWS',
              startIndex: row.rowNumber - 1,
              endIndex: row.rowNumber,
            },
          },
        }],
      })
      return true
    })
  }
}

export function createGoogleSheetsStoreFromEnv(env = process.env) {
  const rawCredentials = env.GOOGLE_SERVICE_ACCOUNT_JSON
  if (!rawCredentials) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON must be configured as a server-side secret.')
  }
  let credentials
  try {
    credentials = JSON.parse(rawCredentials)
  } catch {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON must contain valid service-account JSON.')
  }
  if (
    !credentials
    || typeof credentials !== 'object'
    || Array.isArray(credentials)
    || credentials.type !== 'service_account'
    || !credentials.client_email
    || !credentials.private_key
  ) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON must contain a service-account email and private key.')
  }
  const auth = new GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  })
  let clientPromise
  return new GoogleSheetsStore({
    spreadsheetId: env.GOOGLE_SHEETS_SPREADSHEET_ID,
    tabName: env.GOOGLE_SHEETS_TAB?.trim() || 'Leads',
    tokenProvider: async () => {
      clientPromise ??= auth.getClient()
      const tokenResponse = await (await clientPromise).getAccessToken()
      const token = typeof tokenResponse === 'string' ? tokenResponse : tokenResponse?.token
      if (!token) throw new Error('Google service-account authentication did not return an access token.')
      return token
    },
  })
}
