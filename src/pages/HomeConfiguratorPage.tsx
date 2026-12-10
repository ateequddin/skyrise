import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from '../router'
import { ArrowIcon, PageShell } from '../components/SiteLayout'
import { makeWhatsAppUrl, StepProgress, SummaryList, WizardControls, type PlanningHandoff, type SummaryItem } from '../components/PlanningTools'

const dwellingTypes = ['Independent house', 'Villa'] as const
const bedroomOptions = ['1', '2', '3', '4', '5', '6+', 'Not decided'] as const
const bathroomOptions = ['1', '2', '3', '4', '5+', 'Not decided'] as const
const kitchenOptions = ['Open kitchen', 'Enclosed kitchen', 'Kitchen with utility / pantry', 'Not decided'] as const
const livingOptions = ['Combined living and dining', 'Separate living and dining', 'More than one living area', 'Not decided'] as const
const parkingOptions = ['No parking planned', '1 car', '2 cars', 'More than 2 cars', 'Not decided'] as const
const floorsOptions = ['Ground floor', 'Ground + 1', 'Ground + 2', 'Ground + 3', 'Custom'] as const
const styles = ['Modern', 'Contemporary', 'Traditional', 'Minimal', 'Other / custom', 'Not decided'] as const
const requirements = ['Balcony', 'Terrace', 'Study', 'Pooja room', 'Utility space', 'Home office', 'Garden', 'Other'] as const
const additionalWorks = ['Interior work', 'Architectural planning', 'Renovation or extension'] as const
type AreaUnit = 'sq ft' | 'sq yd'
type ConfigAnswers = {
  dwelling: string
  location: string
  bedrooms: string
  bathrooms: string
  kitchen: string
  livingDining: string
  parking: string
  floors: string
  customFloors: string
  plotArea: string
  plotUnit: AreaUnit
  builtUpArea: string
  builtUpUnit: AreaUnit
  style: string
  otherStyle: string
  requirements: string[]
  otherRequirement: string
  additionalWorks: string[]
  comments: string
}

const initialAnswers: ConfigAnswers = {
  dwelling: '',
  location: '',
  bedrooms: '',
  bathrooms: '',
  kitchen: '',
  livingDining: '',
  parking: '',
  floors: '',
  customFloors: '',
  plotArea: '',
  plotUnit: 'sq yd',
  builtUpArea: '',
  builtUpUnit: 'sq ft',
  style: '',
  otherStyle: '',
  requirements: [],
  otherRequirement: '',
  additionalWorks: [],
  comments: '',
}

const maximumArea = 1_000_000

function isPositiveArea(value: string) {
  const area = Number(value)
  return value.trim() !== '' && Number.isFinite(area) && area > 0 && area <= maximumArea
}

export function HomeConfiguratorPage() {
  const [answers, setAnswers] = useState(initialAnswers)
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [complete, setComplete] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [step, complete])

  const update = <Key extends keyof ConfigAnswers,>(key: Key, value: ConfigAnswers[Key]) => {
    setAnswers((current) => ({ ...current, [key]: value }))
    setError('')
  }

  const toggleRequirement = (item: string) => {
    setAnswers((current) => ({
      ...current,
      requirements: current.requirements.includes(item)
        ? current.requirements.filter((requirement) => requirement !== item)
        : [...current.requirements, item],
    }))
    setError('')
  }

  const toggleAdditionalWork = (item: string) => {
    setAnswers((current) => ({
      ...current,
      additionalWorks: current.additionalWorks.includes(item)
        ? current.additionalWorks.filter((work) => work !== item)
        : [...current.additionalWorks, item],
    }))
    setError('')
  }

  const validateStep = () => {
    if (step === 1 && !answers.dwelling) return 'Choose the type of home you are planning.'
    if (step === 4 && answers.plotArea.trim() && !isPositiveArea(answers.plotArea)) return `Enter a plot area between 0 and ${maximumArea.toLocaleString('en-IN')} in the selected unit, or leave it blank.`
    if (step === 5 && answers.builtUpArea.trim() && !isPositiveArea(answers.builtUpArea)) return `Enter a built-up area between 0 and ${maximumArea.toLocaleString('en-IN')} in the selected unit, or leave it blank.`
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
    if (step < 7) {
      setStep((current) => current + 1)
      return
    }
    setComplete(true)
  }

  const summaryItems: SummaryItem[] = useMemo(() => [
    { label: 'Home type', value: answers.dwelling || 'Not decided' },
    { label: 'Project location', value: answers.location.trim() || 'Not provided' },
    { label: 'Bedrooms', value: answers.bedrooms || 'Not decided' },
    { label: 'Bathrooms', value: answers.bathrooms || 'Not decided' },
    { label: 'Kitchen preference', value: answers.kitchen || 'Not decided' },
    { label: 'Living and dining', value: answers.livingDining || 'Not decided' },
    { label: 'Parking preference', value: answers.parking || 'Not decided' },
    { label: 'Number of floors', value: answers.floors === 'Custom' ? answers.customFloors.trim() || 'Not provided' : answers.floors || 'Not decided' },
    { label: 'Approximate plot area', value: answers.plotArea.trim() ? `${answers.plotArea} ${answers.plotUnit}` : 'Not provided' },
    { label: 'Approximate built-up area', value: answers.builtUpArea.trim() ? `${answers.builtUpArea} ${answers.builtUpUnit}` : 'Not provided' },
    { label: 'Preferred design style', value: answers.style === 'Other / custom' ? answers.otherStyle.trim() ? `Other: ${answers.otherStyle.trim()}` : 'Other / not specified' : answers.style || 'Not decided' },
    { label: 'Additional spaces', value: answers.requirements.length ? answers.requirements.map((item) => item === 'Other' ? answers.otherRequirement.trim() : item).filter(Boolean).join(', ') || 'Not specified' : 'Not specified' },
    { label: 'Additional work', value: answers.additionalWorks.length ? answers.additionalWorks.join(', ') : 'Not specified' },
    { label: 'Additional comments', value: answers.comments.trim() || 'None' },
  ], [answers])
  const whatsappUrl = makeWhatsAppUrl('I would like to discuss this home brief', summaryItems)
  const planningHandoff: PlanningHandoff = {
    source: 'home-configurator',
    projectType: answers.dwelling === 'Villa' ? 'Villa Construction' : answers.dwelling === 'Independent house' ? 'Residential House Construction' : undefined,
    location: answers.location.trim() || undefined,
    items: summaryItems,
  }

  const renderChoices = (name: string, legend: string, options: readonly string[], selected: string, onSelect: (value: string) => void) => (
    <fieldset className="config-choice-set">
      <legend className="visually-hidden">{legend}</legend>
      {options.map((option, index) => (
        <label className={selected === option ? 'config-choice is-selected' : 'config-choice'} key={option}>
          <input checked={selected === option} name={name} onChange={() => onSelect(option)} type="radio" value={option} />
          <span className="config-choice-index">{String(index + 1).padStart(2, '0')}</span>
          <span>{option}</span>
          <span aria-hidden="true" className="config-choice-mark">{selected === option ? '−' : '+'}</span>
        </label>
      ))}
    </fieldset>
  )

  return (
    <PageShell className="resource-page configurator-page">
      <header className="configurator-masthead">
        <p className="eyebrow">A BRIEF, BUILT AROUND YOU</p>
        <h1>Imagine the way<br /><em>you want to live.</em></h1>
        <p>Shape your priorities into a clear starting brief. This experience organises your requirements—it does not produce architectural drawings or engineering plans.</p>
        <span className="configurator-edition">HOME REQUIREMENTS / 2026</span>
      </header>
      <section className="configurator-layout section-pad">
        <aside className="configurator-aside">
          <p className="eyebrow">A CONSIDERED BRIEF</p>
          <h2>Seven small steps.<br /><em>A clearer brief.</em></h2>
          <p>Take your time. You can move back at any step, review every answer and decide whether to prepare a WhatsApp message.</p>
          <div className="configurator-aside-list">
            {['Home and location', 'Bedrooms and baths', 'Kitchen and living', 'Floors and plot', 'Built-up area', 'Style', 'Additional spaces'].map((item, index) => (
              <span className={step === index + 1 ? 'is-current' : ''} key={item}><i>{String(index + 1).padStart(2, '0')}</i>{item}</span>
            ))}
          </div>
        </aside>
        <div className="configurator-main">
          {!complete ? (
            <form onSubmit={handleSubmit} noValidate>
              <StepProgress step={step} total={7} />
              <div className="planning-step">
                {step === 1 && (
                  <>
                    <h2 id="configurator-heading" ref={headingRef} tabIndex={-1}>What are you planning?</h2>
                    <p className="planning-hint">Choose the broad type of home you have in mind.</p>
                    {renderChoices('home-type', 'What type of home are you planning?', dwellingTypes, answers.dwelling, (value) => update('dwelling', value))}
                    <label className="planning-field" htmlFor="config-location">Project city or area <span>Optional</span></label>
                    <input autoComplete="address-level2" id="config-location" maxLength={120} onChange={(event) => update('location', event.target.value)} placeholder="City or locality only" value={answers.location} />
                  </>
                )}
                {step === 2 && (
                  <>
                    <h2 id="configurator-heading" ref={headingRef} tabIndex={-1}>How many rooms do you have in mind?</h2>
                    <p className="planning-hint">These are early preferences only. Leave either selection undecided if you are not sure.</p>
                    <label className="planning-field" htmlFor="config-bedrooms">Bedrooms <span>Optional</span></label>
                    <select id="config-bedrooms" onChange={(event) => update('bedrooms', event.target.value)} value={answers.bedrooms}>
                      <option value="">Choose if known</option>
                      {bedroomOptions.map((option) => <option key={option}>{option}</option>)}
                    </select>
                    <label className="planning-field" htmlFor="config-bathrooms">Bathrooms <span>Optional</span></label>
                    <select id="config-bathrooms" onChange={(event) => update('bathrooms', event.target.value)} value={answers.bathrooms}>
                      <option value="">Choose if known</option>
                      {bathroomOptions.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  </>
                )}
                {step === 3 && (
                  <>
                    <h2 id="configurator-heading" ref={headingRef} tabIndex={-1}>How should the living spaces work?</h2>
                    <p className="planning-hint">Choose preferences if you have them; all are optional and need design review.</p>
                    <label className="planning-field" htmlFor="config-kitchen">Kitchen preference <span>Optional</span></label>
                    <select id="config-kitchen" onChange={(event) => update('kitchen', event.target.value)} value={answers.kitchen}>
                      <option value="">Choose if known</option>
                      {kitchenOptions.map((option) => <option key={option}>{option}</option>)}
                    </select>
                    <label className="planning-field" htmlFor="config-living">Living and dining <span>Optional</span></label>
                    <select id="config-living" onChange={(event) => update('livingDining', event.target.value)} value={answers.livingDining}>
                      <option value="">Choose if known</option>
                      {livingOptions.map((option) => <option key={option}>{option}</option>)}
                    </select>
                    <label className="planning-field" htmlFor="config-parking">Parking preference <span>Optional</span></label>
                    <select id="config-parking" onChange={(event) => update('parking', event.target.value)} value={answers.parking}>
                      <option value="">Choose if known</option>
                      {parkingOptions.map((option) => <option key={option}>{option}</option>)}
                    </select>
                  </>
                )}
                {step === 4 && (
                  <>
                    <h2 id="configurator-heading" ref={headingRef} tabIndex={-1}>What do you know about the site?</h2>
                    <p className="planning-hint">These are optional early notes, not a feasibility check. Plot area is the land area; built-up area is the combined covered floor area.</p>
                    <label className="planning-field" htmlFor="config-floors">Number of floors <span>Optional</span></label>
                    <select id="config-floors" onChange={(event) => update('floors', event.target.value)} value={answers.floors}>
                      <option value="">Choose if known</option>
                      {floorsOptions.map((option) => <option key={option}>{option}</option>)}
                    </select>
                    {answers.floors === 'Custom' && (
                      <>
                        <label className="planning-field" htmlFor="custom-floors">Custom floor configuration <span>Optional</span></label>
                        <input id="custom-floors" maxLength={100} onChange={(event) => update('customFloors', event.target.value)} placeholder="Describe what you are considering" value={answers.customFloors} />
                      </>
                    )}
                    <label className="planning-field" htmlFor="config-plot-area">Approximate plot area <span>Optional</span></label>
                    <div className="planning-input-row">
                      <input aria-label="Approximate plot area" id="config-plot-area" inputMode="decimal" max={maximumArea} min="0.01" onChange={(event) => update('plotArea', event.target.value)} placeholder="Leave blank if unknown" step="any" type="number" value={answers.plotArea} />
                      <select aria-label="Plot area unit" onChange={(event) => update('plotUnit', event.target.value as AreaUnit)} value={answers.plotUnit}><option>sq ft</option><option>sq yd</option></select>
                    </div>
                  </>
                )}
                {step === 5 && (
                  <>
                    <h2 id="configurator-heading" ref={headingRef} tabIndex={-1}>Do you know the built-up area?</h2>
                    <p className="planning-hint">This is optional. Leave it blank if it is not known yet.</p>
                    <label className="planning-field" htmlFor="config-built-area">Approximate built-up area <span>Optional</span></label>
                    <div className="planning-input-row">
                      <input aria-label="Approximate built-up area" id="config-built-area" inputMode="decimal" max={maximumArea} min="0.01" onChange={(event) => update('builtUpArea', event.target.value)} placeholder="Leave blank if unknown" step="any" type="number" value={answers.builtUpArea} />
                      <select aria-label="Built-up area unit" onChange={(event) => update('builtUpUnit', event.target.value as AreaUnit)} value={answers.builtUpUnit}><option>sq ft</option><option>sq yd</option></select>
                    </div>
                    {answers.builtUpArea.trim() && !isPositiveArea(answers.builtUpArea) && <p className="planning-inline-error">Enter an area greater than zero, or clear the field if it is not known.</p>}
                  </>
                )}
                {step === 6 && (
                  <>
                    <h2 id="configurator-heading" ref={headingRef} tabIndex={-1}>Which design style feels right?</h2>
                    <p className="planning-hint">A first impression is enough. Select “Not decided” or leave it blank; preferences can develop during design.</p>
                    {renderChoices('home-style', 'Which design style do you prefer?', styles, answers.style, (value) => update('style', value))}
                    {answers.style === 'Other / custom' && (
                      <>
                        <label className="planning-field" htmlFor="config-other-style">Other style preference <span>Optional</span></label>
                        <input id="config-other-style" maxLength={140} onChange={(event) => update('otherStyle', event.target.value)} placeholder="Describe the style you have in mind" value={answers.otherStyle} />
                      </>
                    )}
                  </>
                )}
                {step === 7 && (
                  <>
                    <h2 id="configurator-heading" ref={headingRef} tabIndex={-1}>What additional spaces or work matter to you?</h2>
                    <p className="planning-hint">These are preferences for discussion only. Comments and every selection below are optional.</p>
                    <fieldset className="config-requirements">
                      <legend>Additional spaces <span>Optional</span></legend>
                      {requirements.map((item) => (
                        <label className="config-check" key={item}>
                          <input checked={answers.requirements.includes(item)} onChange={() => toggleRequirement(item)} type="checkbox" />
                          <span>{item}</span>
                        </label>
                      ))}
                    </fieldset>
                    {answers.requirements.includes('Other') && (
                      <>
                        <label className="planning-field" htmlFor="config-other">Other space <span>Optional</span></label>
                        <input id="config-other" maxLength={160} onChange={(event) => update('otherRequirement', event.target.value)} placeholder="Add another feature" value={answers.otherRequirement} />
                      </>
                    )}
                    <fieldset className="config-requirements config-work-types">
                      <legend>Additional work to discuss <span>Optional</span></legend>
                      {additionalWorks.map((item) => (
                        <label className="config-check" key={item}>
                          <input checked={answers.additionalWorks.includes(item)} onChange={() => toggleAdditionalWork(item)} type="checkbox" />
                          <span>{item}</span>
                        </label>
                      ))}
                    </fieldset>
                    <label className="planning-field" htmlFor="config-comments">Additional comments <span>Optional</span></label>
                    <textarea id="config-comments" maxLength={1200} onChange={(event) => update('comments', event.target.value)} placeholder="Anything else you would like the team to know?" rows={3} value={answers.comments} />
                  </>
                )}
              </div>
              <WizardControls
                error={error}
                lastLabel="Review my brief"
                lastStep={7}
                onBack={() => { setError(''); setStep((current) => Math.max(1, current - 1)) }}
                step={step}
              />
            </form>
          ) : (
            <section aria-labelledby="brief-heading" className="configurator-result">
              <p className="eyebrow">THE SKY RISE CONSTRUCTIONS · HOME BRIEF</p>
              <h2 id="brief-heading" ref={headingRef} tabIndex={-1}>Your requirements,<br /><em>clearly gathered.</em></h2>
              <p className="brief-disclaimer">A conversation starter based on your selections—not architectural drawings, a structural assessment or a construction quotation.</p>
              <SummaryList items={summaryItems} />
              <div className="configurator-result-actions tool-print-hide">
                <button className="button button-dark" onClick={() => window.print()} type="button">Print this brief <ArrowIcon /></button>
                <a className="button button-light" href={whatsappUrl} rel="noreferrer" target="_blank">Prepare WhatsApp message <ArrowIcon /></a>
                <button className="planning-back" onClick={() => { setComplete(false); setStep(7) }} type="button">Back to edit</button>
              </div>
              <p className="planning-privacy">Your answers stay in this page while it is open. The next step carries this brief into the guided enquiry; nothing is sent automatically.</p>
              <Link className="button button-outline-dark tool-print-hide" to="/contact#site-visit" state={{ planningHandoff }}>Continue with this brief <ArrowIcon /></Link>
            </section>
          )}
        </div>
      </section>
      <section className="configurator-bottom">
        <p className="eyebrow">A USEFUL NEXT STEP</p>
        <h2>Read what to plan<br /><em>before construction.</em></h2>
        <Link className="underlined-link" to="/construction-guide">Open the construction planning guide <ArrowIcon /></Link>
      </section>
    </PageShell>
  )
}
