export const leadStatuses = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost']
export const projectCategories = [
  'Residential construction',
  'Villa construction',
  'Commercial construction',
  'Renovation',
  'Other services',
]

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const indianMobilePattern = /^[6-9]\d{9}$/
const internationalMobilePattern = /^\+[1-9]\d{7,14}$/

export function cleanText(value, maxLength, { multiline = false } = {}) {
  if (typeof value !== 'string') return null
  const cleaned = value
    .normalize('NFKC')
    .replace(multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, ' ')
    .trim()

  return cleaned.length > maxLength ? null : cleaned
}

export function isValidPhone(value) {
  const compact = value.trim().replace(/[\s()-]/g, '')
  if (compact.startsWith('+91')) return /^\+91[6-9]\d{9}$/.test(compact)
  if (compact.startsWith('+')) return internationalMobilePattern.test(compact)
  return indianMobilePattern.test(compact)
}

export function validateLead(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Submit a valid enquiry.' }
  }
  if (typeof body.website === 'string' && body.website.trim()) {
    return { error: 'We could not verify this enquiry. Please try again.' }
  }

  const submissionId = typeof body.submissionId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.submissionId)
    ? body.submissionId
    : null
  const name = cleanText(body.name, 120)
  const phone = cleanText(body.phone, 30)
  const email = body.email === '' || body.email === undefined || body.email === null
    ? ''
    : cleanText(body.email, 254)
  const projectCategory = projectCategories.includes(body.projectCategory) ? body.projectCategory : null
  const projectLocation = body.projectLocation
    ? cleanText(body.projectLocation, 120)
    : ''
  const sourcePage = typeof body.sourcePage === 'string'
    && (body.sourcePage === '/' || /^\/[a-zA-Z0-9._~!$&'()*+,;=:@/-]{1,199}$/.test(body.sourcePage))
    && !body.sourcePage.includes('..')
    && !body.sourcePage.includes('//')
    ? body.sourcePage
    : null

  if (!submissionId) return { error: 'Refresh the page and submit your enquiry again.' }
  if (!name) return { error: 'Enter a name of up to 120 characters.' }
  if (!phone || !isValidPhone(phone)) return { error: 'Enter a valid Indian mobile number or an international number with its + country code.' }
  if (email === null || (email && !emailPattern.test(email))) return { error: 'Enter a valid email address, or leave it blank.' }
  if (!projectCategory) return { error: 'Choose a project category.' }
  if (projectLocation === null) return { error: 'Project location must be 120 characters or fewer.' }
  if (!sourcePage) return { error: 'Refresh the page and submit your enquiry again.' }

  const rawDetails = body.projectDetails ?? {}
  if (!rawDetails || typeof rawDetails !== 'object' || Array.isArray(rawDetails)) {
    return { error: 'Project details must be valid.' }
  }

  const propertySize = rawDetails.propertySize ? cleanText(rawDetails.propertySize, 100) : ''
  const timeline = rawDetails.timeline ? cleanText(rawDetails.timeline, 100) : ''
  const planningSummary = rawDetails.planningSummary
    ? cleanText(rawDetails.planningSummary, 4000, { multiline: true })
    : ''
  const rawRequirements = rawDetails.additionalRequirements ?? []
  if (!Array.isArray(rawRequirements) || rawRequirements.length > 20) {
    return { error: 'Choose no more than 20 additional requirements.' }
  }
  const additionalRequirements = rawRequirements.map((item) => cleanText(item, 100))

  if (propertySize === null || timeline === null || planningSummary === null || additionalRequirements.includes(null)) {
    return { error: 'One or more project details are too long or invalid.' }
  }

  return {
    lead: {
      submissionId,
      name,
      phone,
      email,
      projectCategory,
      projectLocation,
      projectDetails: { propertySize, timeline, additionalRequirements, planningSummary },
      sourcePage,
    },
  }
}
