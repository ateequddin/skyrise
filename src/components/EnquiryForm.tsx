import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation } from '../router'
import { makeWhatsAppUrl, readPlanningHandoff, type PlanningHandoffSource, type SummaryItem } from './PlanningTools'
import { ArrowIcon } from './SiteLayout'

type ProjectKind = 'house' | 'villa' | 'commercial' | 'renovation' | 'planning' | 'interior' | 'government' | 'other'

type EnquiryAnswers = {
  kind: ProjectKind | ''
  projectType: string
  city: string
  locality: string
  pincode: string
  landOwnership: string
  propertyStatus: string
  propertySize: string
  commercialUse: string
  floors: string
  builtUpArea: string
  requirements: string
  timeline: string
  name: string
  phone: string
  email: string
  planningContext: string
}

const projectOptions: { kind: ProjectKind; label: string; projectType: string }[] = [
  { kind: 'house', label: 'Build a new house', projectType: 'Residential House Construction' },
  { kind: 'villa', label: 'Build a villa', projectType: 'Villa Construction' },
  { kind: 'commercial', label: 'Commercial construction', projectType: 'Commercial Construction' },
  { kind: 'renovation', label: 'Renovation or remodelling', projectType: 'Renovation & Remodelling' },
  { kind: 'planning', label: 'Architectural planning and design', projectType: 'Architectural Planning & Design' },
  { kind: 'interior', label: 'Interior works', projectType: 'Interior Works' },
  { kind: 'government', label: 'Government or institutional project', projectType: 'Government & Institutional Projects' },
  { kind: 'other', label: 'Other construction requirement', projectType: 'Other construction requirement' },
]

const kindByProjectType: Record<string, ProjectKind> = {
  'Residential House Construction': 'house',
  'Villa Construction': 'villa',
  'Commercial Construction': 'commercial',
  'Renovation & Remodelling': 'renovation',
  'Architectural Planning & Design': 'planning',
  'Interior Works': 'interior',
  'Government & Institutional Projects': 'government',
  'Civil Engineering': 'other',
  'Structural Work': 'other',
  'Other construction requirement': 'other',
}

const legacyProjectTypes: Record<string, string> = {
  'Residential House': 'Residential House Construction',
  Villa: 'Villa Construction',
  'Commercial Building': 'Commercial Construction',
  'Renovation and Remodelling': 'Renovation & Remodelling',
  'Architectural Planning and Design': 'Architectural Planning & Design',
  'Government or Institutional Project': 'Government & Institutional Projects',
  Other: 'Other construction requirement',
}

const emptyAnswers: EnquiryAnswers = {
  kind: '',
  projectType: '',
  city: '',
  locality: '',
  pincode: '',
  landOwnership: '',
  propertyStatus: '',
  propertySize: '',
  commercialUse: '',
  floors: '',
  builtUpArea: '',
  requirements: '',
  timeline: '',
  name: '',
  phone: '',
  email: '',
  planningContext: '',
}

const timelineOptions = [
  'Immediately',
  'Within 1–3 months',
  'Within 3–6 months',
  'More than 6 months',
  'Just exploring options',
]

const constructionKinds: ProjectKind[] = ['house', 'villa', 'commercial', 'government']
const landOwnershipKinds: ProjectKind[] = ['house', 'villa', 'commercial']
const existingSpaceKinds: ProjectKind[] = ['renovation', 'interior']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function isValidPhone(value: string) {
  const compact = value.trim().replace(/[\s()-]/g, '')
  if (compact.startsWith('+91')) return /^\+91[6-9]\d{9}$/.test(compact)
  if (compact.startsWith('+')) return /^\+[1-9]\d{7,14}$/.test(compact)
  return /^[6-9]\d{9}$/.test(compact)
}

const planningSourceLabels: Record<PlanningHandoffSource, string> = {
  'construction-guide': 'Construction planning guide',
  'cost-estimator': 'Cost estimator',
  'home-configurator': 'Home configurator',
}

function getInitialState(routeState: unknown): {
  answers: EnquiryAnswers
  step: number
  planningSource: PlanningHandoffSource | ''
} {
  const handoff = readPlanningHandoff(routeState)
  const requestedProject = new URLSearchParams(window.location.search).get('project')?.trim() ?? ''
  const projectType = handoff?.projectType ?? legacyProjectTypes[requestedProject] ?? requestedProject
  const kind = kindByProjectType[projectType]
  const planningContext = handoff?.items
    .filter(({ value }) => value.trim() && !/^(not provided|not decided|none(?: selected yet)?|not specified)$/i.test(value.trim()))
    .map(({ label, value }) => `${label}: ${value}`)
    .join('\n') ?? ''

  return {
    answers: {
      ...emptyAnswers,
      ...(kind ? { kind, projectType } : {}),
      ...(handoff?.location ? { city: handoff.location } : {}),
      planningContext,
    },
    step: kind ? 2 : 1,
    planningSource: handoff?.source ?? '',
  }
}

export function EnquiryForm() {
  const routeLocation = useLocation()
  const [initialState] = useState(() => getInitialState(routeLocation.state))
  const [answers, setAnswers] = useState(initialState.answers)
  const [step, setStep] = useState(initialState.step)
  const [error, setError] = useState('')
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const mountedRef = useRef(false)
  const selectedOption = projectOptions.find((option) => option.kind === answers.kind)
  const asksLandOwnership = answers.kind !== '' && landOwnershipKinds.includes(answers.kind)
  const asksExistingProperty = answers.kind !== '' && existingSpaceKinds.includes(answers.kind)
  const asksBuildScope = answers.kind !== '' && constructionKinds.includes(answers.kind)
  const asksCommercialUse = answers.kind === 'commercial' || answers.kind === 'government'

  const location = [answers.city.trim(), answers.locality.trim(), answers.pincode.trim() ? `PIN ${answers.pincode.trim()}` : '']
    .filter(Boolean)
    .join(', ')
  const propertyDetails = [
    answers.landOwnership ? `Land ownership: ${answers.landOwnership}` : '',
    answers.propertyStatus ? `Property status: ${answers.propertyStatus}` : '',
    answers.propertySize.trim() ? `Plot/property size: ${answers.propertySize.trim()}` : '',
  ].filter(Boolean).join('; ')
  const requirements = [
    asksCommercialUse && answers.commercialUse ? `Intended use: ${answers.commercialUse}` : '',
    asksBuildScope && answers.floors ? `Floors: ${answers.floors}` : '',
    asksBuildScope && answers.builtUpArea.trim() ? `Approximate built-up area: ${answers.builtUpArea.trim()}` : '',
    answers.requirements.trim(),
  ].filter(Boolean).join('; ')
  const summaryItems: SummaryItem[] = [
    { label: 'Name', value: answers.name.trim() },
    { label: 'Phone', value: answers.phone.trim() },
    ...(answers.email.trim() ? [{ label: 'Email', value: answers.email.trim() }] : []),
    { label: 'Project Type', value: answers.projectType },
    { label: 'Location', value: location },
    ...(propertyDetails ? [{ label: 'Property Details', value: propertyDetails }] : []),
    ...(requirements ? [{ label: 'Requirements', value: requirements }] : []),
    ...(answers.planningContext.trim() ? [{ label: 'Planning tool summary', value: answers.planningContext.trim() }] : []),
    { label: 'Expected Start', value: answers.timeline },
  ]
  const whatsappUrl = makeWhatsAppUrl('CONSTRUCTION PROJECT ENQUIRY', summaryItems)

  useEffect(() => {
    if (mountedRef.current) stepHeadingRef.current?.focus()
    mountedRef.current = true
  }, [step])

  const updateAnswer = <Key extends keyof EnquiryAnswers,>(key: Key, value: EnquiryAnswers[Key]) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    let validationError = ''
    if (step === 1 && !answers.kind) validationError = 'Choose the type of project you are planning.'
    if (step === 2 && !answers.city.trim()) validationError = 'Enter the city where your project is located.'
    if (step === 2 && answers.pincode.trim() && !/^\d{6}$/.test(answers.pincode.trim())) {
      validationError = 'Enter a valid 6-digit PIN code, or leave it blank.'
    }
    if (step === 5 && !answers.timeline) validationError = 'Choose when you are planning to start, or select “Just exploring options”.'
    if (step === 6 && !answers.name.trim()) validationError = 'Enter your name to continue.'
    if (step === 6 && answers.name.trim() && !isValidPhone(answers.phone)) {
      validationError = 'Enter a valid Indian mobile number, or an international number with its + country code.'
    }
    if (step === 6 && answers.phone.trim() && answers.email.trim() && !emailPattern.test(answers.email.trim())) {
      validationError = 'Enter a valid email address, or leave it blank.'
    }

    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    if (step < 7) setStep((current) => current + 1)
  }

  return (
    <form className="enquiry-form conversation-form" onSubmit={handleSubmit} noValidate>
      <div className="conversation-progress">
        <div><span>Step {step} of 7</span><span>{Math.round((step / 7) * 100)}%</span></div>
        <progress value={step} max={7} aria-label={`Step ${step} of 7`} />
      </div>

      <div className="conversation-step" key={step}>
        {step === 1 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>What do you need?</h3>
            <p className="conversation-hint">Choose the closest fit. You can add more detail later.</p>
            <div className="conversation-options">
              {projectOptions.map((option) => (
                <button
                  aria-pressed={answers.kind === option.kind}
                  className={answers.kind === option.kind ? 'conversation-option is-selected' : 'conversation-option'}
                  key={option.kind}
                  onClick={() => {
                    setAnswers((current) => current.kind === option.kind
                      ? current
                      : {
                        ...current,
                        kind: option.kind,
                        projectType: option.projectType,
                        landOwnership: '',
                        propertyStatus: '',
                        propertySize: '',
                        commercialUse: '',
                        floors: '',
                        builtUpArea: '',
                        requirements: '',
                      })
                    setError('')
                  }}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>Where is your project located?</h3>
            <p className="conversation-hint">
              {answers.city
                ? 'We carried over the city or area you entered. Check it and add a locality if helpful; do not enter a full residential address.'
                : 'A city and locality are enough for now. Please do not enter a full residential address.'}
            </p>
            <label className="conversation-field" htmlFor="enquiry-city">City <span>Required</span></label>
            <input
              autoComplete="address-level2"
              aria-invalid={Boolean(error && !answers.city.trim())}
              aria-describedby={error && !answers.city.trim() ? 'conversation-error' : undefined}
              id="enquiry-city"
              maxLength={100}
              onChange={(event) => updateAnswer('city', event.target.value)}
              placeholder="e.g. Hyderabad"
              required
              value={answers.city}
            />
            <label className="conversation-field" htmlFor="enquiry-locality">Area or locality <span>Optional</span></label>
            <input
              autoComplete="address-level3"
              id="enquiry-locality"
              maxLength={120}
              onChange={(event) => updateAnswer('locality', event.target.value)}
              placeholder="e.g. Upperpally"
              value={answers.locality}
            />
            <label className="conversation-field" htmlFor="enquiry-pincode">PIN code <span>Optional</span></label>
            <input
              aria-describedby={error && answers.pincode.trim() ? 'conversation-error' : undefined}
              aria-invalid={Boolean(error && answers.pincode.trim() && !/^\d{6}$/.test(answers.pincode.trim()))}
              autoComplete="postal-code"
              id="enquiry-pincode"
              inputMode="numeric"
              maxLength={6}
              onChange={(event) => updateAnswer('pincode', event.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="6-digit PIN, if known"
              value={answers.pincode}
            />
          </>
        )}

        {step === 3 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>Tell us about your plot or property.</h3>
            <p className="conversation-hint">These details are optional. Share only what you know so far.</p>
            {asksLandOwnership && (
              <>
                <label className="conversation-field" htmlFor="enquiry-land-ownership">Do you own the land? <span>Optional</span></label>
                <select id="enquiry-land-ownership" onChange={(event) => updateAnswer('landOwnership', event.target.value)} value={answers.landOwnership}>
                  <option value="">Not decided / prefer not to say</option>
                  <option>Yes, I own it</option>
                  <option>No, not yet</option>
                  <option>Currently arranging</option>
                </select>
              </>
            )}
            {asksExistingProperty && (
              <>
                <label className="conversation-field" htmlFor="enquiry-property-status">What best describes the property? <span>Optional</span></label>
                <select id="enquiry-property-status" onChange={(event) => updateAnswer('propertyStatus', event.target.value)} value={answers.propertyStatus}>
                  <option value="">Choose if you know</option>
                  <option>Existing and occupied</option>
                  <option>Existing and vacant</option>
                  <option>Under renovation</option>
                  <option>Not sure</option>
                </select>
              </>
            )}
            {asksBuildScope && (
              <>
                <label className="conversation-field" htmlFor="enquiry-site-status">What best describes the site? <span>Optional</span></label>
                <select id="enquiry-site-status" onChange={(event) => updateAnswer('propertyStatus', event.target.value)} value={answers.propertyStatus}>
                  <option value="">Choose if you know</option>
                  <option>New plot / land</option>
                  <option>Existing building</option>
                  <option>Under renovation</option>
                  <option>Not sure</option>
                </select>
              </>
            )}
            <label className="conversation-field" htmlFor="enquiry-property-size">Plot or property size <span>Optional</span></label>
            <input
              id="enquiry-property-size"
              maxLength={100}
              onChange={(event) => updateAnswer('propertySize', event.target.value)}
              placeholder="e.g. 240 sq yd or 2,500 sq ft"
              value={answers.propertySize}
            />
          </>
        )}

        {step === 4 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>What are your requirements?</h3>
            <p className="conversation-hint">Add only the details that are useful to your project. You can leave optional fields blank.</p>
            {asksCommercialUse && (
              <>
                <label className="conversation-field" htmlFor="enquiry-commercial-use">
                  {answers.kind === 'government' ? 'Project or facility type' : 'Intended commercial use'} <span>Optional</span>
                </label>
                <select id="enquiry-commercial-use" onChange={(event) => updateAnswer('commercialUse', event.target.value)} value={answers.commercialUse}>
                  <option value="">Choose if known</option>
                  {answers.kind === 'government' ? (
                    <>
                      <option>Education</option>
                      <option>Healthcare</option>
                      <option>Civic or administrative</option>
                      <option>Other institutional use</option>
                    </>
                  ) : (
                    <>
                      <option>Office</option>
                      <option>Retail</option>
                      <option>Hospitality</option>
                      <option>Industrial or warehouse</option>
                      <option>Mixed use</option>
                      <option>Other</option>
                    </>
                  )}
                </select>
              </>
            )}
            {asksBuildScope && (
              <>
                <label className="conversation-field" htmlFor="enquiry-floors">Approximate number of floors <span>Optional</span></label>
                <select id="enquiry-floors" onChange={(event) => updateAnswer('floors', event.target.value)} value={answers.floors}>
                  <option value="">Not decided / not known</option>
                  <option>Ground floor</option>
                  <option>Ground + 1</option>
                  <option>Ground + 2</option>
                  <option>Ground + 3 or more</option>
                </select>
                <label className="conversation-field" htmlFor="enquiry-built-up-area">Approximate built-up area <span>Optional</span></label>
                <input
                  id="enquiry-built-up-area"
                  maxLength={100}
                  onChange={(event) => updateAnswer('builtUpArea', event.target.value)}
                  placeholder="e.g. 2,500 sq ft"
                  value={answers.builtUpArea}
                />
              </>
            )}
            <label className="conversation-field" htmlFor="enquiry-requirements">
              {answers.kind === 'renovation' ? 'What would you like to renovate or remodel?'
                : answers.kind === 'interior' ? 'Which spaces or interior works are you considering?'
                  : answers.kind === 'planning' ? 'What would you like help planning or designing?'
                    : answers.kind === 'commercial' || answers.kind === 'government' ? 'Project scope and requirements'
                      : answers.kind === 'house' || answers.kind === 'villa' ? 'Home requirements or special considerations'
                        : 'Project requirements or special considerations'}
              <span>Optional</span>
            </label>
            <textarea
              id="enquiry-requirements"
              maxLength={1200}
              onChange={(event) => updateAnswer('requirements', event.target.value)}
              placeholder="Share any important details or questions"
              rows={4}
              value={answers.requirements}
            />
            {initialState.planningSource && (
              <>
                <p className="conversation-hint">We carried over a summary from the {planningSourceLabels[initialState.planningSource]}. Review, edit or remove it before continuing.</p>
                <label className="conversation-field" htmlFor="enquiry-planning-context">Planning tool summary <span>Optional · editable</span></label>
                <textarea
                  id="enquiry-planning-context"
                  maxLength={2400}
                  onChange={(event) => updateAnswer('planningContext', event.target.value)}
                  rows={5}
                  value={answers.planningContext}
                />
              </>
            )}
          </>
        )}

        {step === 5 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>When are you planning to start?</h3>
            <p className="conversation-hint">A broad timeframe helps us understand where you are in the process.</p>
            <label className="conversation-field" htmlFor="enquiry-timeline">Expected start <span>Required</span></label>
            <select
              aria-invalid={Boolean(error && !answers.timeline)}
              aria-describedby={error ? 'conversation-error' : undefined}
              id="enquiry-timeline"
              onChange={(event) => updateAnswer('timeline', event.target.value)}
              required
              value={answers.timeline}
            >
              <option value="">Choose a timeframe</option>
              {timelineOptions.map((option) => <option key={option}>{option}</option>)}
            </select>
          </>
        )}

        {step === 6 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>How can we reach you?</h3>
            <p className="conversation-hint">Your contact details will be added to the WhatsApp draft for you to review.</p>
            <label className="conversation-field" htmlFor="enquiry-name">Full name <span>Required</span></label>
            <input
              aria-invalid={Boolean(error && !answers.name.trim())}
              aria-describedby={error && !answers.name.trim() ? 'conversation-error' : undefined}
              autoComplete="name"
              id="enquiry-name"
              maxLength={120}
              onChange={(event) => updateAnswer('name', event.target.value)}
              placeholder="Your name"
              required
              value={answers.name}
            />
            <label className="conversation-field" htmlFor="enquiry-phone">Phone number <span>Required</span></label>
            <input
              aria-invalid={Boolean(error && answers.phone.trim() && !isValidPhone(answers.phone))}
              aria-describedby={error && answers.phone.trim() && !isValidPhone(answers.phone) ? 'conversation-error' : undefined}
              autoComplete="tel"
              id="enquiry-phone"
              inputMode="tel"
              maxLength={30}
              onChange={(event) => updateAnswer('phone', event.target.value)}
              placeholder="+91 91212 59407"
              required
              type="tel"
              value={answers.phone}
            />
            <label className="conversation-field" htmlFor="enquiry-email">Email address <span>Optional</span></label>
            <input
              aria-invalid={Boolean(error && answers.email.trim() && !emailPattern.test(answers.email.trim()))}
              aria-describedby={error && answers.email.trim() && !emailPattern.test(answers.email.trim()) ? 'conversation-error' : undefined}
              autoComplete="email"
              id="enquiry-email"
              maxLength={254}
              onChange={(event) => updateAnswer('email', event.target.value)}
              placeholder="name@example.com"
              type="email"
              value={answers.email}
            />
          </>
        )}

        {step === 7 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>Review your enquiry.</h3>
            <p className="conversation-hint">Check your details. You can go back to edit any answer before opening WhatsApp.</p>
            <dl className="conversation-summary">
              {summaryItems.map(({ label, value }) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p className="conversation-privacy">Your answers remain in this page while you complete the form. This button opens a WhatsApp draft; review it there and tap Send to contact the team. Nothing is sent automatically.</p>
          </>
        )}

        {error && <p className="conversation-error" id="conversation-error" role="alert">{error}</p>}
      </div>

      <div className="conversation-controls">
        <button
          className="conversation-back"
          disabled={step === 1}
          onClick={() => {
            setStep((current) => Math.max(1, current - 1))
            setError('')
          }}
          type="button"
        >
          Back
        </button>
        {step < 7 ? (
          <button className="button button-dark" type="submit">
            Continue <ArrowIcon />
          </button>
        ) : (
          <a className="button button-dark" href={whatsappUrl} rel="noreferrer" target="_blank">
            Send Enquiry on WhatsApp <ArrowIcon />
          </a>
        )}
      </div>
      {selectedOption && <p className="visually-hidden">Selected project type: {selectedOption.projectType}</p>}
    </form>
  )
}
