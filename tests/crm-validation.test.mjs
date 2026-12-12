import assert from 'node:assert/strict'
import test from 'node:test'
import { isValidPhone, validateLead } from '../server/validation.mjs'

const validLead = {
  submissionId: '00000000-0000-4000-8000-000000000001',
  name: 'A project customer',
  phone: '+91 91212 59407',
  email: '',
  projectCategory: 'Villa construction',
  projectLocation: 'Hyderabad',
  projectDetails: {
    propertySize: '1,000–2,000 sq. ft.',
    timeline: 'Within 1–3 months',
    additionalRequirements: ['Planning & design'],
    planningSummary: '',
  },
  sourcePage: '/',
  website: '',
}

test('accepts valid Indian and international mobile numbers', () => {
  assert.equal(isValidPhone('+91 91212 59407'), true)
  assert.equal(isValidPhone('91212 59407'), true)
  assert.equal(isValidPhone('+14155552671'), true)
  assert.equal(isValidPhone('12345'), false)
})

test('validates a home-page lead and removes control characters', () => {
  const result = validateLead({ ...validLead, name: 'A project\u0000 customer' })
  assert.equal(result.error, undefined)
  assert.equal(result.lead.sourcePage, '/')
  assert.equal(result.lead.name, 'A project  customer')
  assert.deepEqual(result.lead.projectDetails.additionalRequirements, ['Planning & design'])
})

test('rejects invalid contact data, categories, sources, and honeypot submissions', () => {
  assert.match(validateLead({ ...validLead, phone: '12345' }).error, /mobile number/)
  assert.match(validateLead({ ...validLead, projectCategory: 'Unapproved category' }).error, /category/)
  assert.match(validateLead({ ...validLead, sourcePage: '//outside.example' }).error, /Refresh/)
  assert.match(validateLead({ ...validLead, website: 'spam' }).error, /verify/)
})
