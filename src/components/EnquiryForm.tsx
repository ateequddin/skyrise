import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useLocation } from '../router'
import { makeWhatsAppUrl, readPlanningHandoff } from './PlanningTools'
import { ArrowIcon } from './SiteLayout'

const projectOptions = [
  'Residential construction',
  'Villa construction',
  'Commercial construction',
  'Renovation',
  'Other services',
] as const

const locationOptions = ['Hyderabad', 'Other location in Telangana', 'Outside Telangana'] as const
const sizeOptions = ['Under 1,000 sq. ft.', '1,000–2,000 sq. ft.', '2,001–4,000 sq. ft.', 'Over 4,000 sq. ft.', "I'm not sure"]
const timelineOptions = ['Immediately', 'Within 1–3 months', 'Within 3–6 months', 'Within 6–12 months', 'Just exploring']
const requirementOptions = ['Planning & design', 'Civil engineering', 'Structural works', 'Project management', 'Site supervision', 'Interior works']
type ProjectCategory = typeof projectOptions[number]

type EnquiryAnswers = {
  projectCategory: ProjectCategory | ''
  locationCategory: typeof locationOptions[number] | ''
  locality: string
  propertySize: string
  timeline: string
  additionalRequirements: string[]
  planningSummary: string
  name: string
  phone: string
  email: string
  website: string
}

const emptyAnswers: EnquiryAnswers = {
  projectCategory: '',
  locationCategory: '',
  locality: '',
  propertySize: '',
  timeline: '',
  additionalRequirements: [],
  planningSummary: '',
  name: '',
  phone: '',
  email: '',
  website: '',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function isValidPhone(value: string) {
  const compact = value.trim().replace(/[\s()-]/g, '')
  if (compact.startsWith('+91')) return /^\+91[6-9]\d{9}$/.test(compact)
  if (compact.startsWith('+')) return /^\+[1-9]\d{7,14}$/.test(compact)
  return /^[6-9]\d{9}$/.test(compact)
}

function categoryFromProjectType(projectType: string | undefined): ProjectCategory | '' {
  if (!projectType) return ''
  if (/villa/i.test(projectType)) return 'Villa construction'
  if (/commercial/i.test(projectType)) return 'Commercial construction'
  if (/renovat|remodell/i.test(projectType)) return 'Renovation'
  if (/residential|house/i.test(projectType)) return 'Residential construction'
  if (/construction|interior|planning|civil|structural|government/i.test(projectType)) return 'Other services'
  return ''
}

function locationCategoryFrom(value: string | undefined): EnquiryAnswers['locationCategory'] {
  if (!value) return ''
  if (/hyderabad/i.test(value)) return 'Hyderabad'
  if (/telangana/i.test(value)) return 'Other location in Telangana'
  return 'Outside Telangana'
}

function hasProvidedValue(value: string) {
  return value.trim() !== '' && !/^(not provided|not decided|none(?: selected yet)?|not specified)$/i.test(value.trim())
}

function initialAnswers(routeState: unknown): EnquiryAnswers {
  const handoff = readPlanningHandoff(routeState)
  const requestedProject = typeof window !== 'undefined' ? (new URLSearchParams(window.location.search).get('project')?.trim() ?? '') : ''
  const projectType = handoff?.projectType ?? requestedProject
  const summary = handoff?.items
    .filter(({ value }) => hasProvidedValue(value))
    .map(({ label, value }) => `${label}: ${value}`)
    .join('\n')
    .slice(0, 4000) ?? ''
  const sizeValue = handoff?.items.find(({ label, value }) => /plot area|built-up area|property size/i.test(label) && hasProvidedValue(value))?.value ?? ''
  const timeline = handoff?.items.find(({ label, value }) => /timeline|start timeframe/i.test(label) && hasProvidedValue(value))?.value ?? ''
  const requirements = handoff?.items.find(({ label, value }) => /additional requirements|additional work|additional spaces/i.test(label) && hasProvidedValue(value))?.value ?? ''
  const rawLocation = handoff?.location ?? handoff?.items.find(({ label, value }) => /project location|city or locality/i.test(label) && hasProvidedValue(value))?.value ?? ''
  const locationCategory = locationCategoryFrom(rawLocation)
  const locality = rawLocation
    .replace(/\bhyderabad\b|\btelangana\b/gi, '')
    .replace(/[,;|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return {
    ...emptyAnswers,
    projectCategory: categoryFromProjectType(projectType),
    locationCategory,
    locality,
    propertySize: sizeValue,
    timeline,
    additionalRequirements: requirements ? requirements.split(/,|;|\n/).map((item) => item.trim()).filter(Boolean).slice(0, 20) : [],
    planningSummary: summary,
  }
}

export type EnquiryFormProps = {
  id?: string
  ariaLabelledBy?: string
  className?: string
}

export function EnquiryForm({ id, ariaLabelledBy, className = '' }: EnquiryFormProps = {}) {
  const routeLocation = useLocation()
  const prefix = useId().replace(/:/g, '')
  const [answers, setAnswers] = useState(() => initialAnswers(routeLocation.state))
  const [step, setStep] = useState<1 | 2>(() => answers.projectCategory ? 2 : 1)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [savedLeadId, setSavedLeadId] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const submissionIdRef = useRef(
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  )

  useEffect(() => {
    headingRef.current?.focus()
  }, [step, savedLeadId])

  const updateAnswer = <Key extends keyof EnquiryAnswers,>(key: Key, value: EnquiryAnswers[Key]) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const toggleRequirement = (requirement: string) => {
    setAnswers((current) => ({
      ...current,
      additionalRequirements: current.additionalRequirements.includes(requirement)
        ? current.additionalRequirements.filter((item) => item !== requirement)
        : [...current.additionalRequirements, requirement],
    }))
  }

  const location = [answers.locationCategory, answers.locality.trim()].filter(Boolean).join(' · ')
  const summaryItems = [
    { label: 'Project category', value: answers.projectCategory },
    ...(location ? [{ label: 'Project location', value: location }] : []),
    ...(answers.propertySize ? [{ label: 'Approximate size', value: answers.propertySize }] : []),
    ...(answers.timeline ? [{ label: 'Planned start', value: answers.timeline }] : []),
    ...(answers.additionalRequirements.length ? [{ label: 'Selected requirements', value: answers.additionalRequirements.join(', ') }] : []),
    ...(answers.planningSummary ? [{ label: 'Project brief', value: answers.planningSummary }] : []),
    { label: 'Name', value: answers.name.trim() },
    { label: 'Mobile / WhatsApp', value: answers.phone.trim() },
    ...(answers.email.trim() ? [{ label: 'Email', value: answers.email.trim() }] : []),
  ]
  const whatsappUrl = makeWhatsAppUrl('CONSTRUCTION PROJECT ENQUIRY', summaryItems)

  const validateContact = () => {
    if (!answers.name.trim()) return 'Enter your name to continue.'
    if (!isValidPhone(answers.phone)) return 'Enter a valid Indian mobile number or an international number with its + country code.'
    if (answers.email.trim() && !emailPattern.test(answers.email.trim())) return 'Enter a valid email address, or leave it blank.'
    return ''
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting || savedLeadId) return

    if (step === 1) {
      if (!answers.projectCategory) {
        setError('Choose the type of project you are planning.')
        return
      }
      setStep(2)
      setError('')
      return
    }

    const validationError = validateContact()
    if (validationError) {
      setError(validationError)
      return
    }

    if (answers.website.trim()) {
      return
    }

    setIsSubmitting(true)
    setError('')
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: submissionIdRef.current,
          name: answers.name,
          phone: answers.phone,
          email: answers.email,
          projectCategory: answers.projectCategory,
          projectLocation: location,
          propertySize: answers.propertySize,
          timeline: answers.timeline,
          additionalRequirements: answers.additionalRequirements,
          planningSummary: answers.planningSummary,
          sourcePage: routeLocation.pathname,
          website: answers.website,
        }),
      })
      const result = (await response.json()) as { enquiryId?: string; error?: string }
      if (!response.ok || !result.enquiryId) {
        setError(result.error || 'We could not save your enquiry right now. Please try again or use WhatsApp below.')
        return
      }
      setSavedLeadId(result.enquiryId)
    } catch {
      setError('We could not reach the enquiry service. Please try again or send your enquiry via WhatsApp below.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      aria-labelledby={ariaLabelledBy}
      className={`enquiry-form conversation-form${className ? ` ${className}` : ''}`}
      id={id}
      onSubmit={handleSubmit}
      noValidate
    >
      {savedLeadId ? (
        <section aria-labelledby={`${prefix}-success`} className="conversation-success">
          <p className="eyebrow">ENQUIRY RECEIVED</p>
          <h3 id={`${prefix}-success`} ref={headingRef} tabIndex={-1}>Thank you, {answers.name.trim()}.</h3>
          <p>Your enquiry is saved. Reference: <strong>{savedLeadId}</strong>. The team can contact you at {answers.phone.trim()}.</p>
          <dl className="conversation-summary">
            {summaryItems.map(({ label, value }) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <a className="button button-dark conversation-submit" href={whatsappUrl} rel="noreferrer" target="_blank">
            Continue in WhatsApp <ArrowIcon />
          </a>
        </section>
      ) : (
        <>
          <div className="conversation-progress">
            <div><span>Step {step} of 2</span><span>{step === 1 ? '50%' : '100%'}</span></div>
            <progress value={step} max={2} aria-label={`Step ${step} of 2`} />
          </div>

          <div className="conversation-step" key={step}>
            {step === 1 ? (
              <>
                <h3 ref={headingRef} tabIndex={-1}>What are you planning?</h3>
                <p className="conversation-hint">Choose one option to continue. Add optional project details first if you already know them.</p>
                <details className="conversation-extra">
                  <summary>Add project details <span>Optional</span></summary>
                  <label className="conversation-field" htmlFor={`${prefix}-location`}>Project location</label>
                  <select
                    id={`${prefix}-location`}
                    onChange={(event) => updateAnswer('locationCategory', event.target.value as EnquiryAnswers['locationCategory'])}
                    value={answers.locationCategory}
                  >
                    <option value="">Choose if known</option>
                    {locationOptions.map((option) => <option key={option}>{option}</option>)}
                  </select>
                  <label className="conversation-field" htmlFor={`${prefix}-locality`}>City or locality <span>Optional</span></label>
                  <input
                    autoComplete="address-level3"
                    id={`${prefix}-locality`}
                    maxLength={80}
                    onChange={(event) => updateAnswer('locality', event.target.value)}
                    placeholder="e.g. Upperpally"
                    value={answers.locality}
                  />
                  <label className="conversation-field" htmlFor={`${prefix}-size`}>Approximate plot or property size</label>
                  <select id={`${prefix}-size`} onChange={(event) => updateAnswer('propertySize', event.target.value)} value={answers.propertySize}>
                    <option value="">Choose if known</option>
                    {answers.propertySize && !sizeOptions.includes(answers.propertySize) && <option value={answers.propertySize}>{answers.propertySize} · from your brief</option>}
                    {sizeOptions.map((option) => <option key={option}>{option}</option>)}
                  </select>
                  <label className="conversation-field" htmlFor={`${prefix}-timeline`}>Planned start</label>
                  <select id={`${prefix}-timeline`} onChange={(event) => updateAnswer('timeline', event.target.value)} value={answers.timeline}>
                    <option value="">Choose if known</option>
                    {timelineOptions.map((option) => <option key={option}>{option}</option>)}
                  </select>
                  <div className="conversation-tags" role="group" aria-label="Additional requirements">
                    {requirementOptions.map((requirement) => (
                      <button
                        aria-pressed={answers.additionalRequirements.includes(requirement)}
                        className={answers.additionalRequirements.includes(requirement) ? 'conversation-tag is-selected' : 'conversation-tag'}
                        key={requirement}
                        onClick={() => toggleRequirement(requirement)}
                        type="button"
                      >
                        {requirement}
                      </button>
                    ))}
                  </div>
                  {answers.planningSummary && (
                    <p className="conversation-hint">Your planning-tool brief will be included with this enquiry.</p>
                  )}
                </details>
                <div className="conversation-options" role="group" aria-label="Project category">
                  {projectOptions.map((option) => (
                    <button
                      aria-pressed={answers.projectCategory === option}
                      className={answers.projectCategory === option ? 'conversation-option is-selected' : 'conversation-option'}
                      key={option}
                      onClick={() => {
                        updateAnswer('projectCategory', option)
                        setStep(2)
                      }}
                      type="button"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h3 ref={headingRef} tabIndex={-1}>How can we contact you?</h3>
                <p className="conversation-hint">We’ll use your number to follow up about this enquiry. Your details go to the company’s lead system only when you submit.</p>
                <label className="conversation-field" htmlFor={`${prefix}-name`}>Name <span>Required</span></label>
                <input
                  aria-invalid={Boolean(error && !answers.name.trim())}
                  autoComplete="name"
                  id={`${prefix}-name`}
                  maxLength={120}
                  onChange={(event) => updateAnswer('name', event.target.value)}
                  placeholder="Your name"
                  required
                  value={answers.name}
                />
                <label className="conversation-field" htmlFor={`${prefix}-phone`}>Mobile / WhatsApp number <span>Required</span></label>
                <input
                  aria-invalid={Boolean(error && answers.phone.trim() && !isValidPhone(answers.phone))}
                  autoComplete="tel"
                  id={`${prefix}-phone`}
                  inputMode="tel"
                  maxLength={30}
                  onChange={(event) => updateAnswer('phone', event.target.value)}
                  placeholder="Your mobile number"
                  required
                  type="tel"
                  value={answers.phone}
                />
                <label className="conversation-field" htmlFor={`${prefix}-email`}>Email address <span>Optional</span></label>
                <input
                  aria-invalid={Boolean(error && answers.email.trim() && !emailPattern.test(answers.email.trim()))}
                  autoComplete="email"
                  id={`${prefix}-email`}
                  maxLength={254}
                  onChange={(event) => updateAnswer('email', event.target.value)}
                  placeholder="name@example.com"
                  type="email"
                  value={answers.email}
                />
                <p className="conversation-privacy">Your enquiry and contact details are stored by the website’s lead service for follow-up. No enquiry is recorded until you submit.</p>
              </>
            )}
            <input
              aria-hidden="true"
              autoComplete="off"
              className="conversation-honeypot"
              name="website"
              onChange={(event) => updateAnswer('website', event.target.value)}
              tabIndex={-1}
              value={answers.website}
            />
            {error && <p className="conversation-error" id={`${prefix}-error`} role="alert">{error}</p>}
          </div>

          <div className="conversation-controls">
            {step === 2 && (
              <button className="conversation-back" disabled={isSubmitting} onClick={() => { setError(''); setStep(1) }} type="button">
                Back
              </button>
            )}
            {step === 1 && (
              <span className="conversation-auto-advance-hint">Selecting a project type takes you to contact details.</span>
            )}
            {step === 2 && (
              <button className="button button-dark conversation-submit" disabled={isSubmitting} type="submit">
                {isSubmitting ? 'Saving enquiry…' : 'Submit enquiry'} <ArrowIcon />
              </button>
            )}
          </div>
        </>
      )}
    </form>
  )
}
