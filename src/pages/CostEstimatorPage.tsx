import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useRouter } from '../router'
import { ArrowIcon, PageShell } from '../components/SiteLayout'
import { makeWhatsAppUrl, StepProgress, SummaryList, WizardControls, type PlanningHandoff, type SummaryItem } from '../components/PlanningTools'
import {
  constructionCategoryLabels,
  constructionCategories,
  constructionPricing,
  specificationLabels,
  type ConstructionCategory,
  type SpecificationLevel,
} from '../data/constructionPricing'

type AreaUnit = 'sq ft' | 'sq yd'
type EstimateAnswers = {
  location: string
  plotArea: string
  plotUnit: AreaUnit
  builtUpArea: string
  builtUpUnit: AreaUnit
  floors: string
  category: ConstructionCategory | ''
  scope: string
  specification: SpecificationLevel | ''
  structuralRequirements: string
  additionalRequirements: string
}

const initialAnswers: EstimateAnswers = {
  location: '',
  plotArea: '',
  plotUnit: 'sq ft',
  builtUpArea: '',
  builtUpUnit: 'sq ft',
  floors: '',
  category: '',
  scope: '',
  specification: '',
  structuralRequirements: '',
  additionalRequirements: '',
}

const floorsOptions = ['1', '2', '3', '4', '5+']
const scopeOptions = [
  'Structural shell',
  'Structure and selected finishes',
  'Complete construction scope',
  'Not decided',
]
const maximumArea = 1_000_000

function isPositiveArea(value: string) {
  const area = Number(value)
  return value.trim() !== '' && Number.isFinite(area) && area > 0 && area <= maximumArea
}

function toSquareFeet(value: string, unit: AreaUnit) {
  return Number(value) * (unit === 'sq yd' ? 9 : 1)
}

function currency(amount: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

export function CostEstimatorPage() {
  const { pathname } = useRouter()
  const [answers, setAnswers] = useState<EstimateAnswers>(() => {
    const requestedCategory = new URLSearchParams(pathname.split('?')[1] ?? '').get('category')
    const category: ConstructionCategory | '' = constructionCategories.find((option) => option === requestedCategory) ?? ''
    return { ...initialAnswers, category }
  })
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [complete, setComplete] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [step, complete])

  const update = <Key extends keyof EstimateAnswers,>(key: Key, value: EstimateAnswers[Key]) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const validateStep = () => {
    if (step === 1 && answers.plotArea.trim() && !isPositiveArea(answers.plotArea)) return `Enter a plot area between 0 and ${maximumArea.toLocaleString('en-IN')} in the selected unit, or leave it blank.`
    if (step === 2 && answers.builtUpArea.trim() && !isPositiveArea(answers.builtUpArea)) return `Enter a built-up area between 0 and ${maximumArea.toLocaleString('en-IN')} in the selected unit, or leave it blank.`
    return ''
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const message = validateStep()
    if (message) {
      setError(message)
      return
    }
    setError('')
    if (step < 5) {
      setStep((current) => current + 1)
      return
    }
    setComplete(true)
  }

  const summaryItems: SummaryItem[] = [
    { label: 'Project location', value: answers.location.trim() },
    { label: 'Plot area', value: answers.plotArea.trim() ? `${answers.plotArea} ${answers.plotUnit}` : '' },
    { label: 'Approximate built-up area', value: answers.builtUpArea.trim() ? `${answers.builtUpArea} ${answers.builtUpUnit}` : '' },
    { label: 'Number of floors', value: answers.floors },
    { label: 'Project type', value: answers.category ? constructionCategoryLabels[answers.category] : '' },
    { label: 'Construction scope', value: answers.scope },
    { label: 'Finishing preference', value: answers.specification ? specificationLabels[answers.specification] : '' },
    { label: 'Structural requirements', value: answers.structuralRequirements.trim() },
    { label: 'Additional requirements', value: answers.additionalRequirements.trim() },
  ]
  const missingInformation = [
    !answers.location.trim() && 'Project location',
    !answers.plotArea.trim() && 'Plot area',
    !answers.builtUpArea.trim() && 'Built-up area',
    !answers.floors && 'Number of floors',
    !answers.category && 'Project type',
    !answers.scope && 'Construction scope',
    !answers.specification && 'Finishing preference',
  ].filter((item): item is string => Boolean(item))
  const rate = answers.category && answers.specification
    ? constructionPricing?.ratesPerSquareFoot[answers.category][answers.specification]
    : undefined
  const estimatedTotal = rate !== undefined && isPositiveArea(answers.builtUpArea)
    ? toSquareFeet(answers.builtUpArea, answers.builtUpUnit) * rate
    : null
  const whatsappUrl = makeWhatsAppUrl('I would like to discuss this construction project', [
    ...summaryItems,
    ...(estimatedTotal !== null && rate !== undefined ? [
      { label: 'Indicative calculation', value: `${answers.builtUpArea} ${answers.builtUpUnit} × ${currency(rate)} per sq ft = ${currency(estimatedTotal)} (not a quotation)` },
      { label: 'Pricing assumption source', value: constructionPricing?.source ?? '' },
    ] : []),
  ])
  const projectType = answers.category
    ? { 'independent-house': 'Residential House Construction', villa: 'Villa Construction', commercial: 'Commercial Construction' }[answers.category]
    : undefined
  const planningHandoff: PlanningHandoff = {
    source: 'cost-estimator',
    ...(projectType ? { projectType } : {}),
    ...(answers.location.trim() ? { location: answers.location.trim() } : {}),
    items: summaryItems,
  }

  return (
    <PageShell className="resource-page estimator-page">
      <header className="estimator-masthead">
        <div>
          <p className="eyebrow">A MORE USEFUL FIRST STEP</p>
          <h1>Estimate the scope.<br /><em>Not a made-up price.</em></h1>
          <p>Share a few project basics to create a clear requirement summary. Construction costs need confirmed scope, site conditions and specifications.</p>
        </div>
        <aside className="estimator-note">
          <span className="estimator-note-index">01 / 05</span>
          <p>Location, areas, scope and preferences help frame the conversation—without pretending to replace a project quotation.</p>
          <Link to="/construction-guide">Read the planning guide <ArrowIcon /></Link>
        </aside>
      </header>

      <section className="estimator-workspace section-pad" aria-labelledby="estimator-heading">
        <div className="estimator-context">
          <p className="eyebrow">PROJECT PLANNING TOOL</p>
          <h2>Start with<br /><em>what you know.</em></h2>
          <p>Approximate measurements are fine for this early summary. Confirm them with a qualified professional before design or construction decisions.</p>
          <span className="estimator-rule" />
          <p className="estimator-context-caption">NO VERIFIED RATES CONFIGURED</p>
        </div>
        <div className="estimator-panel">
          {!complete ? (
            <form onSubmit={handleSubmit} noValidate>
              <StepProgress step={step} total={5} />
              <div className="planning-step">
                {step === 1 && (
                  <>
                    <h2 id="estimator-heading" ref={headingRef} tabIndex={-1}>Where is the project, and what is the plot area?</h2>
                    <p className="planning-hint">Both details are optional. Plot area describes the land parcel; it is different from built-up area.</p>
                    <label className="planning-field" htmlFor="estimate-location">Project city or locality <span>Optional</span></label>
                    <input autoComplete="address-level2" id="estimate-location" maxLength={120} onChange={(event) => update('location', event.target.value)} placeholder="City or locality only" value={answers.location} />
                    <label className="planning-field" htmlFor="estimate-plot">Approximate plot area <span>Optional</span></label>
                    <div className="planning-input-row">
                      <input aria-label="Approximate plot area" id="estimate-plot" inputMode="decimal" max={maximumArea} min="0.01" onChange={(event) => update('plotArea', event.target.value)} placeholder="Leave blank if unknown" step="any" type="number" value={answers.plotArea} />
                      <select aria-label="Plot area unit" onChange={(event) => update('plotUnit', event.target.value as AreaUnit)} value={answers.plotUnit}><option>sq ft</option><option>sq yd</option></select>
                    </div>
                  </>
                )}
                {step === 2 && (
                  <>
                    <h2 id="estimator-heading" ref={headingRef} tabIndex={-1}>How much built-up area and how many floors?</h2>
                    <p className="planning-hint">Built-up area is the combined covered area across floors. Both fields are optional; estimates only organise your brief.</p>
                    <label className="planning-field" htmlFor="estimate-built-up">Approximate built-up area <span>Optional</span></label>
                    <div className="planning-input-row">
                      <input aria-label="Approximate built-up area" id="estimate-built-up" inputMode="decimal" max={maximumArea} min="0.01" onChange={(event) => update('builtUpArea', event.target.value)} placeholder="Leave blank if unknown" step="any" type="number" value={answers.builtUpArea} />
                      <select aria-label="Built-up area unit" onChange={(event) => update('builtUpUnit', event.target.value as AreaUnit)} value={answers.builtUpUnit}><option>sq ft</option><option>sq yd</option></select>
                    </div>
                    <label className="planning-field" htmlFor="estimate-floors">Number of floors <span>Optional</span></label>
                    <select id="estimate-floors" onChange={(event) => update('floors', event.target.value)} value={answers.floors}>
                      <option value="">Choose if known</option>
                      {floorsOptions.map((floor) => <option key={floor} value={floor}>{floor === '1' ? 'Ground floor' : `${floor} floors`}</option>)}
                    </select>
                  </>
                )}
                {step === 3 && (
                  <>
                    <h2 id="estimator-heading" ref={headingRef} tabIndex={-1}>What kind of build and scope are you considering?</h2>
                    <p className="planning-hint">These optional selections describe your current thinking. They are not a technical specification or price tier.</p>
                    <fieldset className="planning-choice-set">
                      <legend>Project type <span>Optional</span></legend>
                      {constructionCategories.map((value) => (
                        <label className="planning-choice" key={value}>
                          <input checked={answers.category === value} name="estimate-category" onChange={() => update('category', value)} type="radio" value={value} />
                          <span>{constructionCategoryLabels[value]}</span>
                        </label>
                      ))}
                    </fieldset>
                    <label className="planning-field" htmlFor="estimate-scope">Construction scope <span>Optional</span></label>
                    <select id="estimate-scope" onChange={(event) => update('scope', event.target.value)} value={answers.scope}>
                      <option value="">Choose if known</option>
                      {scopeOptions.map((scope) => <option key={scope}>{scope}</option>)}
                    </select>
                  </>
                )}
                {step === 4 && (
                  <>
                    <h2 id="estimator-heading" ref={headingRef} tabIndex={-1}>What finishing and technical needs should be noted?</h2>
                    <p className="planning-hint">These are discussion prompts only; structural design and material specifications need qualified project review.</p>
                    <fieldset className="planning-choice-set">
                      <legend>Finishing preference <span>Optional</span></legend>
                      <p className="planning-hint">A broad preference only. Specific materials and finishes need separate agreement.</p>
                      {Object.entries(specificationLabels).map(([value, label]) => (
                        <label className="planning-choice" key={value}>
                          <input checked={answers.specification === value} name="estimate-specification" onChange={() => update('specification', value as SpecificationLevel)} type="radio" value={value} />
                          <span>{label}</span>
                        </label>
                      ))}
                    </fieldset>
                    <label className="planning-field" htmlFor="estimate-structural">Structural requirements or known site considerations <span>Optional</span></label>
                    <textarea id="estimate-structural" maxLength={600} onChange={(event) => update('structuralRequirements', event.target.value)} placeholder="Share known requirements or leave blank for discussion" rows={3} value={answers.structuralRequirements} />
                    <label className="planning-field" htmlFor="estimate-additional">Additional requirements <span>Optional</span></label>
                    <textarea id="estimate-additional" maxLength={600} onChange={(event) => update('additionalRequirements', event.target.value)} placeholder="Any other scope or needs to discuss" rows={3} value={answers.additionalRequirements} />
                  </>
                )}
                {step === 5 && (
                  <>
                    <h2 id="estimator-heading" ref={headingRef} tabIndex={-1}>Review your project requirements.</h2>
                    <p className="planning-hint">Missing details are identified below. You can go back and edit any answer; unknown details can remain blank.</p>
                    <SummaryList items={summaryItems} />
                    {missingInformation.length > 0 && (
                      <p className="planning-hint">Still to confirm, if known: {missingInformation.join(', ')}.</p>
                    )}
                    <p className="pricing-disclaimer">This tool does not provide a construction price. Actual cost depends on site conditions, design, structural requirements, materials and specifications, applicable approvals and agreed scope. A project-specific discussion needs confirmed information.</p>
                  </>
                )}
              </div>
              <WizardControls
                error={error}
                lastLabel="Create project summary"
                lastStep={5}
                onBack={() => { setError(''); setStep((current) => Math.max(1, current - 1)) }}
                step={step}
              />
            </form>
          ) : (
            <section aria-labelledby="estimator-heading" className="estimator-result">
              <p className="eyebrow">YOUR PROJECT OUTLINE</p>
              <h2 id="estimator-heading" ref={headingRef} tabIndex={-1}>A clearer brief.<br /><em>A better conversation.</em></h2>
              <SummaryList items={summaryItems} />
              {estimatedTotal !== null && rate !== undefined ? (
                <div className="configured-estimate">
                  <p className="eyebrow">INDICATIVE CALCULATION · NOT A QUOTATION</p>
                  <p>{answers.builtUpArea} {answers.builtUpUnit} × {currency(rate)} per sq ft</p>
                  <strong>{currency(estimatedTotal)}</strong>
                  <p>Rate source: {constructionPricing?.source}. Reviewed: {constructionPricing?.reviewedOn}. {constructionPricing?.exclusions.join(' ')}</p>
                </div>
              ) : (
                <div className="no-pricing-note">
                  <p className="eyebrow">NO VERIFIED PRICE SHOWN</p>
                  <p>Current, company-approved construction rates are not configured. This summary describes your requirements only; it is not a cost estimate or quotation. Actual cost depends on site conditions, design, structural requirements, materials and specifications, applicable approvals and agreed scope.</p>
                </div>
              )}
              {missingInformation.length > 0 && (
                <p className="planning-hint">Still to confirm, if known: {missingInformation.join(', ')}.</p>
              )}
              <div className="estimator-result-actions tool-print-hide">
                <Link className="button button-dark" to="/contact#site-visit" state={{ planningHandoff }}>Continue with this summary <ArrowIcon /></Link>
                <a className="button button-outline-dark" href={whatsappUrl} rel="noreferrer" target="_blank">Prepare WhatsApp draft <ArrowIcon /></a>
                <button className="planning-back" onClick={() => { setComplete(false); setStep(5) }} type="button">Edit answers</button>
              </div>
              <p className="planning-privacy">Your answers stay in this page while it is open. The guided enquiry can carry this brief forward; WhatsApp opens only when you choose a draft action.</p>
            </section>
          )}
        </div>
      </section>
      <section className="estimator-bottom">
        <p className="eyebrow eyebrow-light">READY FOR A SITE CONVERSATION?</p>
        <h2>A good plan starts<br /><em>with the right questions.</em></h2>
        <Link className="button button-light" to="/contact#site-visit">Request a site visit <ArrowIcon /></Link>
      </section>
    </PageShell>
  )
}
