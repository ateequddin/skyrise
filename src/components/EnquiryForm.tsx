import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useLocation } from '../router'
import seo from '../data/seo.json'
import { makeWhatsAppUrl, readPlanningHandoff, type PlanningHandoffSource, type SummaryItem } from './PlanningTools'
import { ArrowIcon } from './SiteLayout'

type ProjectKind = 'house' | 'villa' | 'commercial' | 'renovation' | 'planning' | 'interior' | 'government' | 'other'
type ProjectLocation = 'Hyderabad' | 'Other location in Telangana' | 'Outside Telangana'

type EnquiryAnswers = {
  kind: ProjectKind | ''
  projectType: string
  projectLocation: ProjectLocation | ''
  locality: string
  landOwnership: string
  propertySize: string
  timeline: string
  additionalRequirements: string[]
  requirementsNote: string
  planningContext: string
  name: string
  phone: string
  email: string
}

const totalSteps = 8

const projectOptions: { kind: ProjectKind; label: string; projectType: string }[] = [
  { kind: 'house', label: 'Build a new house', projectType: 'Residential House Construction' },
  { kind: 'villa', label: 'Build a villa', projectType: 'Villa Construction' },
  { kind: 'commercial', label: 'Commercial construction', projectType: 'Commercial Construction' },
  { kind: 'renovation', label: 'Renovation or remodelling', projectType: 'Renovation & Remodelling' },
  { kind: 'planning', label: 'Architectural planning and design', projectType: 'Architectural Planning & Design' },
  { kind: 'interior', label: 'Interior works', projectType: 'Interior Works' },
  { kind: 'government', label: 'Government or institutional project', projectType: 'Government & Institutional Projects' },
  { kind: 'other', label: 'Other', projectType: 'Other construction requirement' },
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

const locationOptions: ProjectLocation[] = [
  'Hyderabad',
  'Other location in Telangana',
  'Outside Telangana',
]

const ownershipOptions = [
  'Yes, I own the plot',
  'I am purchasing a plot',
  'I am still looking for land',
  'Not applicable',
]

const sizeOptions = [
  'Under 1,000 sq. ft.',
  '1,000–2,000 sq. ft.',
  '2,001–4,000 sq. ft.',
  'Over 4,000 sq. ft.',
  "I'm not sure",
]

const timelineOptions = [
  'Immediately',
  'Within 1–3 months',
  'Within 3–6 months',
  'Within 6–12 months',
  'Just exploring',
]

const requirementOptionsByKind: Record<ProjectKind, string[]> = {
  house: ['Planning & design', 'Civil engineering', 'Structural works', 'Project management', 'Site supervision', 'Interior works'],
  villa: ['Planning & design', 'Civil engineering', 'Structural works', 'Project management', 'Site supervision', 'Interior works'],
  commercial: ['Planning & design', 'Civil engineering', 'Structural works', 'Project management', 'Site supervision', 'Interior fit-out'],
  renovation: ['Planning & design', 'Structural works', 'Project management', 'Site supervision', 'Interior works'],
  planning: ['Architectural planning', 'Design coordination', 'Civil engineering input', 'Structural input', 'Project management'],
  interior: ['Interior layout', 'Interior works', 'Planning & design', 'Site supervision', 'Project management'],
  government: ['Planning & design', 'Civil engineering', 'Structural works', 'Project management', 'Site supervision'],
  other: ['Planning & design', 'Civil engineering', 'Structural works', 'Project management', 'Site supervision', 'Interior works'],
}

const emptyAnswers: EnquiryAnswers = {
  kind: '',
  projectType: '',
  projectLocation: '',
  locality: '',
  landOwnership: '',
  propertySize: '',
  timeline: '',
  additionalRequirements: [],
  requirementsNote: '',
  planningContext: '',
  name: '',
  phone: '',
  email: '',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const planningSourceLabels: Record<PlanningHandoffSource, string> = {
  'construction-guide': 'Construction planning guide',
  'cost-estimator': 'Cost estimator',
  'home-configurator': 'Home configurator',
}

function isValidPhone(value: string) {
  const compact = value.trim().replace(/[\s()-]/g, '')
  if (compact.startsWith('+91')) return /^\+91[6-9]\d{9}$/.test(compact)
  if (compact.startsWith('+')) return /^\+[1-9]\d{7,14}$/.test(compact)
  return /^[6-9]\d{9}$/.test(compact)
}

function inferLocation(value: string | undefined) {
  const location = value?.trim() ?? ''
  if (!location) return { projectLocation: '' as const, locality: '' }

  const projectLocation: ProjectLocation | '' = /\bhyderabad\b/i.test(location)
    ? 'Hyderabad'
    : /\btelangana\b/i.test(location)
      ? 'Other location in Telangana'
      : ''
  const locality = projectLocation
    ? location
      .replace(/\bhyderabad\b|\btelangana\b/gi, '')
      .replace(/[,;|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    : location

  return { projectLocation, locality }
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
    .join('\n')
    .slice(0, 1200) ?? ''

  return {
    answers: {
      ...emptyAnswers,
      ...(kind ? { kind, projectType } : {}),
      ...inferLocation(handoff?.location),
      planningContext,
    },
    step: kind ? 2 : 1,
    planningSource: handoff?.source ?? '',
  }
}

type EnquiryFormProps = {
  id?: string
  ariaLabelledBy?: string
  className?: string
}

export function EnquiryForm({ id, ariaLabelledBy, className = '' }: EnquiryFormProps = {}) {
  const routeLocation = useLocation()
  const [initialState] = useState(() => getInitialState(routeLocation.state))
  const [answers, setAnswers] = useState<EnquiryAnswers>(initialState.answers)
  const [step, setStep] = useState(initialState.step)
  const [error, setError] = useState('')
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const mountedRef = useRef(false)
  const stepTransitionRef = useRef(false)
  const submissionStartedRef = useRef(false)
  const [submissionStarted, setSubmissionStarted] = useState(false)

  const locationSummary = [
    answers.projectLocation,
    answers.locality.trim(),
  ].filter(Boolean).join(' · ')

  const propertySummary = [
    answers.landOwnership,
    answers.propertySize,
  ].filter(Boolean).join(' · ')

  const summaryItems: SummaryItem[] = [
    { label: 'Project type', value: answers.projectType },
    { label: 'Project location', value: locationSummary },
    ...(propertySummary ? [{ label: 'Plot or property', value: propertySummary }] : []),
    { label: 'Expected start', value: answers.timeline },
    { label: 'Additional requirements', value: answers.additionalRequirements.join(', ') || 'None selected' },
    ...(answers.requirementsNote.trim() ? [{ label: 'Additional note', value: answers.requirementsNote.trim() }] : []),
    ...(answers.planningContext.trim() ? [{ label: 'Planning tool brief', value: answers.planningContext.trim() }] : []),
    { label: 'Name', value: answers.name.trim() },
    { label: 'WhatsApp / mobile', value: answers.phone.trim() },
    ...(answers.email.trim() ? [{ label: 'Email', value: answers.email.trim() }] : []),
  ]

  const whatsappUrl = makeWhatsAppUrl('CONSTRUCTION PROJECT ENQUIRY', summaryItems)

  useEffect(() => {
    stepTransitionRef.current = false
    if (mountedRef.current) stepHeadingRef.current?.focus()
    mountedRef.current = true
  }, [step])

  const moveToStep = (nextStep: number) => {
    if (stepTransitionRef.current || nextStep === step) return false
    stepTransitionRef.current = true
    setStep(nextStep)
    return true
  }

  const updateAnswer = <Key extends keyof EnquiryAnswers,>(key: Key, value: EnquiryAnswers[Key]) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const getStepValidationError = () => {
    if (step === 1 && !answers.kind) return 'Choose the type of project you are planning.'
    if (step === 2 && !answers.projectLocation) return 'Choose the area where your project is located.'
    if (step === 3 && !answers.landOwnership) return 'Choose the option that best describes your plot or property.'
    if (step === 4 && !answers.propertySize) return 'Choose an approximate size, or select “I’m not sure”.'
    if (step === 5 && !answers.timeline) return 'Choose a timeframe, or select “Just exploring”.'
    if (step === 7 && !answers.name.trim()) return 'Enter your name to continue.'
    if (step === 7 && !isValidPhone(answers.phone)) {
      return 'Enter a valid Indian mobile number, or an international number with its + country code.'
    }
    if (step === 7 && answers.email.trim() && !emailPattern.test(answers.email.trim())) {
      return 'Enter a valid email address, or leave it blank.'
    }
    return ''
  }

  const advanceStep = () => {
    if (stepTransitionRef.current) return false
    const validationError = getStepValidationError()
    if (validationError) {
      setError(validationError)
      return false
    }
    setError('')
    return step < totalSteps ? moveToStep(step + 1) : false
  }

  const toggleRequirement = (requirement: string) => {
    setAnswers((current) => ({
      ...current,
      additionalRequirements: current.additionalRequirements.includes(requirement)
        ? current.additionalRequirements.filter((item) => item !== requirement)
        : [...current.additionalRequirements, requirement],
    }))
    setError('')
  }

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLTextAreaElement)) return
    if (!event.ctrlKey && !event.metaKey) return
    event.preventDefault()
    advanceStep()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    advanceStep()
  }

  const availableRequirements = answers.kind
    ? requirementOptionsByKind[answers.kind]
    : requirementOptionsByKind.other
  const visibleRequirements = [
    ...availableRequirements,
    ...answers.additionalRequirements.filter((item) => !availableRequirements.includes(item)),
  ]

  return (
    <form
      aria-labelledby={ariaLabelledBy}
      className={`enquiry-form conversation-form${className ? ` ${className}` : ''}`}
      id={id}
      onKeyDown={handleKeyDown}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="conversation-progress">
        <div><span>Step {step} of {totalSteps}</span><span>{Math.round((step / totalSteps) * 100)}%</span></div>
        <progress value={step} max={totalSteps} aria-label={`Step ${step} of ${totalSteps}`} />
      </div>

      <div className="conversation-step" key={step}>
        {step === 1 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>What do you need?</h3>
            <p className="conversation-hint">Choose the closest fit. You can add useful details in a later step.</p>
            <div className="conversation-options" role="group" aria-label="Project type">
              {projectOptions.map((option) => (
                <button
                  aria-pressed={answers.kind === option.kind}
                  className={answers.kind === option.kind ? 'conversation-option is-selected' : 'conversation-option'}
                  key={option.kind}
                  onClick={() => {
                    updateAnswer('kind', option.kind)
                    updateAnswer('projectType', option.projectType)
                    moveToStep(2)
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
            <h3 ref={stepHeadingRef} tabIndex={-1}>Where is your project?</h3>
            <p className="conversation-hint">Choose the nearest location category. You can add the area or locality later if helpful.</p>
            <div className="conversation-options" role="group" aria-label="Project location">
              {locationOptions.map((option) => (
                <button
                  aria-pressed={answers.projectLocation === option}
                  className={answers.projectLocation === option ? 'conversation-option is-selected' : 'conversation-option'}
                  key={option}
                  onClick={() => {
                    updateAnswer('projectLocation', option)
                    moveToStep(3)
                  }}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>Do you own the plot?</h3>
            <p className="conversation-hint">This helps us understand where you are in the planning process.</p>
            <div className="conversation-options" role="group" aria-label="Plot ownership">
              {ownershipOptions.map((option) => (
                <button
                  aria-pressed={answers.landOwnership === option}
                  className={answers.landOwnership === option ? 'conversation-option is-selected' : 'conversation-option'}
                  key={option}
                  onClick={() => {
                    updateAnswer('landOwnership', option)
                    moveToStep(4)
                  }}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>What is the approximate plot or property size?</h3>
            <p className="conversation-hint">Choose a broad range only. This is for project context and is not a price estimate.</p>
            <div className="conversation-options" role="group" aria-label="Approximate property size">
              {sizeOptions.map((option) => (
                <button
                  aria-pressed={answers.propertySize === option}
                  className={answers.propertySize === option ? 'conversation-option is-selected' : 'conversation-option'}
                  key={option}
                  onClick={() => {
                    updateAnswer('propertySize', option)
                    moveToStep(5)
                  }}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>When are you planning to start?</h3>
            <p className="conversation-hint">A broad timeframe is enough. Select the closest option.</p>
            <div className="conversation-options" role="group" aria-label="Planned start timeframe">
              {timelineOptions.map((option) => (
                <button
                  aria-pressed={answers.timeline === option}
                  className={answers.timeline === option ? 'conversation-option is-selected' : 'conversation-option'}
                  key={option}
                  onClick={() => {
                    updateAnswer('timeline', option)
                    moveToStep(6)
                  }}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>Any additional requirements?</h3>
            <p className="conversation-hint">Optional. Select any areas you would like to discuss, then continue when ready.</p>
            <label className="conversation-field" htmlFor="enquiry-locality">Project area or locality <span>Optional</span></label>
            <input
              autoComplete="address-level3"
              id="enquiry-locality"
              maxLength={120}
              onChange={(event) => updateAnswer('locality', event.target.value)}
              placeholder="e.g. Upperpally"
              value={answers.locality}
            />
            <div className="conversation-tags" role="group" aria-label="Additional project requirements">
              {visibleRequirements.map((requirement) => (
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
            <label className="conversation-field" htmlFor="enquiry-requirements-note">Short note <span>Optional</span></label>
            <textarea
              className="conversation-note"
              id="enquiry-requirements-note"
              maxLength={500}
              onChange={(event) => updateAnswer('requirementsNote', event.target.value)}
              placeholder="Anything else you would like us to know?"
              rows={2}
              value={answers.requirementsNote}
            />
            {initialState.planningSource && (
              <>
                <p className="conversation-hint">A brief from the {planningSourceLabels[initialState.planningSource]} has been carried over. You can review or edit it.</p>
                <label className="conversation-field" htmlFor="enquiry-planning-context">Planning tool brief <span>Optional · editable</span></label>
                <textarea
                  className="conversation-note"
                  id="enquiry-planning-context"
                  maxLength={1200}
                  onChange={(event) => updateAnswer('planningContext', event.target.value)}
                  rows={3}
                  value={answers.planningContext}
                />
              </>
            )}
          </>
        )}

        {step === 7 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>Your contact details</h3>
            <p className="conversation-hint">Your WhatsApp or mobile number will be used to contact you about this project enquiry.</p>
            <label className="conversation-field" htmlFor="enquiry-name">Name <span>Required</span></label>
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
            <label className="conversation-field" htmlFor="enquiry-phone">WhatsApp or mobile number <span>Required</span></label>
            <input
              aria-invalid={Boolean(error && answers.phone.trim() && !isValidPhone(answers.phone))}
              aria-describedby={error && answers.phone.trim() && !isValidPhone(answers.phone) ? 'conversation-error' : undefined}
              autoComplete="tel"
              id="enquiry-phone"
              inputMode="tel"
              maxLength={30}
              onChange={(event) => updateAnswer('phone', event.target.value)}
              placeholder="Your mobile number"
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

        {step === 8 && (
          <>
            <h3 ref={stepHeadingRef} tabIndex={-1}>Review your enquiry.</h3>
            <p className="conversation-hint">Check your details. Use Back to edit an answer before opening WhatsApp.</p>
            <dl className="conversation-summary">
              {summaryItems.map(({ label, value }) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p className="conversation-privacy">Submit Enquiry opens a WhatsApp draft to {seo.name}. Review it there and tap Send to contact the team. Nothing is sent or stored by this website.</p>
          </>
        )}

        {error && <p className="conversation-error" id="conversation-error" role="alert">{error}</p>}
      </div>

      {step <= 5 && <p className="conversation-auto-advance-hint">Choose one option to continue automatically. Use Back to revise an earlier answer.</p>}
      <div className="conversation-controls">
        {step > 1 && (
          <button
            className="conversation-back"
            onClick={() => {
              setError('')
              moveToStep(Math.max(1, step - 1))
            }}
            type="button"
          >
            Back
          </button>
        )}
        {(step === 6 || step === 7) && (
          <button className="button button-dark conversation-continue" type="submit">
            Continue <ArrowIcon />
          </button>
        )}
        {step === totalSteps && (
          <a
            aria-disabled={submissionStarted}
            className="button button-dark conversation-submit"
            href={whatsappUrl}
            onClick={(event) => {
              if (submissionStartedRef.current) {
                event.preventDefault()
                return
              }
              submissionStartedRef.current = true
              setSubmissionStarted(true)
            }}
            rel="noreferrer"
            target="_blank"
          >
            {submissionStarted ? 'WhatsApp Draft Opened' : 'Submit Enquiry'} <ArrowIcon />
          </a>
        )}
      </div>
    </form>
  )
}
