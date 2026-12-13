import assert from 'node:assert/strict'
import test from 'node:test'
import { GoogleSheetsStore, leadSheetHeaders } from '../server/googleSheetsStore.mjs'

function fakeSheetsApi() {
  const rows = []
  let sheetCreated = false
  const sheetId = 32
  const fetchImpl = async (url, options = {}) => {
    assert.equal(options.headers.Authorization, 'Bearer test-token')
    const parsedUrl = new URL(url)
    const path = decodeURIComponent(parsedUrl.pathname)
    if (path.endsWith('/v4/spreadsheets/test-sheet')) {
      return Response.json({ sheets: sheetCreated ? [{ properties: { sheetId, title: 'Leads' } }] : [] })
    }
    if (path.endsWith(':batchUpdate')) {
      const request = JSON.parse(options.body).requests[0]
      if (request.addSheet) {
        sheetCreated = true
        rows.push([])
        return Response.json({ replies: [{ addSheet: { properties: { sheetId, title: 'Leads' } } }] })
      }
      if (request.deleteDimension) {
        const { startIndex, endIndex } = request.deleteDimension.range
        rows.splice(startIndex, endIndex - startIndex)
        return Response.json({ replies: [{}] })
      }
    }
    const marker = '/values/'
    const rangeStart = path.indexOf(marker)
    if (rangeStart < 0) return Response.json({ error: { message: 'Unexpected test request.' } }, { status: 404 })
    const suffix = path.slice(rangeStart + marker.length)
    const append = suffix.endsWith(':append')
    const range = append ? suffix.slice(0, -':append'.length) : suffix

    if (append && options.method === 'POST') {
      rows.push(JSON.parse(options.body).values[0])
      return Response.json({ updates: { updatedRows: 1 } })
    }

    const rowMatch = /!A(\d+):M(\d+)$/.exec(range)
    if (options.method === 'PUT' && rowMatch) {
      const rowNumber = Number(rowMatch[1])
      rows[rowNumber - 1] = JSON.parse(options.body).values[0]
      return Response.json({ updatedRows: 1 })
    }
    if (options.method === 'PUT') {
      rows[0] = JSON.parse(options.body).values[0]
      return Response.json({ updatedRows: 1 })
    }

    const startMatch = /!A(\d+):M(\d+)?$/.exec(range)
    if (!startMatch) return Response.json({ error: { message: `Unexpected range ${range}` } }, { status: 404 })
    const start = Number(startMatch[1]) - 1
    const end = startMatch[2] ? Number(startMatch[2]) : rows.length
    return Response.json({ values: rows.slice(start, end) })
  }
  return { fetchImpl, rows }
}

test('initializes one sheet and preserves lead create, duplicate, update, list and delete operations', async () => {
  const fake = fakeSheetsApi()
  const store = new GoogleSheetsStore({
    spreadsheetId: 'test-sheet',
    tokenProvider: async () => 'test-token',
    fetchImpl: fake.fetchImpl,
  })
  await store.initialize()
  assert.deepEqual(fake.rows[0], leadSheetHeaders)

  const lead = {
    submissionId: 'submission-1',
    name: 'Test customer',
    phone: '+91 91212 59407',
    email: '',
    projectCategory: 'Residential construction',
    projectLocation: 'Hyderabad',
    projectDetails: { additionalRequirements: ['Planning'] },
    sourcePage: '/',
  }
  const created = await store.createLead(lead)
  assert.equal(created.duplicate, false)
  assert.equal((await store.createLead(lead)).duplicate, true)
  assert.equal(fake.rows.length, 2)

  const updated = await store.updateLead(created.leadId, { status: 'Contacted', adminNotes: 'Follow up' })
  assert.equal(updated.status, 'Contacted')
  assert.equal(updated.adminNotes, 'Follow up')
  assert.equal((await store.getLead(created.leadId)).projectDetails.additionalRequirements[0], 'Planning')
  assert.equal((await store.listLeads()).length, 1)

  assert.equal(await store.deleteLead(created.leadId), true)
  assert.equal(await store.deleteLead(created.leadId), false)
  assert.deepEqual(await store.listLeads(), [])
})

test('rejects an existing sheet with a conflicting header row', async () => {
  const fake = fakeSheetsApi()
  fake.rows.push(['Different columns'])
  const store = new GoogleSheetsStore({
    spreadsheetId: 'test-sheet',
    tokenProvider: async () => 'test-token',
    fetchImpl: fake.fetchImpl,
  })
  await assert.rejects(store.initialize(), /unexpected headers/)
})
