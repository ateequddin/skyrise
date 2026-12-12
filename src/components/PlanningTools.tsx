import type { ReactNode } from 'react'
import seo from '../data/seo.json'

const whatsappDestination = `https://wa.me/${seo.telephone.replace(/\D/g, '')}`

export type SummaryItem = { label: string; value: string }
export type PlanningHandoffSource = 'construction-guide' | 'cost-estimator' | 'home-configurator'
export type PlanningHandoff = {
  source: PlanningHandoffSource
  projectType?: string
  location?: string
  items: SummaryItem[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function readPlanningHandoff(state: unknown): PlanningHandoff | null {
  if (!isRecord(state) || !isRecord(state.planningHandoff)) return null

  const handoff = state.planningHandoff
  const source = handoff.source
  if (
    source !== 'construction-guide'
    && source !== 'cost-estimator'
    && source !== 'home-configurator'
  ) return null
  if (!Array.isArray(handoff.items)) return null

  const items = handoff.items.filter((item): item is SummaryItem => (
    isRecord(item) && typeof item.label === 'string' && typeof item.value === 'string'
  ))

  return {
    source,
    ...(typeof handoff.projectType === 'string' ? { projectType: handoff.projectType } : {}),
    ...(typeof handoff.location === 'string' ? { location: handoff.location } : {}),
    items,
  }
}

export function makeWhatsAppUrl(title: string, items: SummaryItem[]) {
  const message = [
    `Hello ${seo.name}, ${title}.`,
    '',
    ...items.map(({ label, value }) => `${label}: ${value || 'Not provided'}`),
    '',
    'Sent from the website. Please contact me to discuss the next steps.',
  ].join('\n')
  return `${whatsappDestination}?text=${encodeURIComponent(message)}`
}

export function StepProgress({ step, total }: { step: number; total: number }) {
  return (
    <div className="planning-progress">
      <div><span>Step {step} of {total}</span><span>{Math.round(step / total * 100)}%</span></div>
      <progress value={step} max={total} aria-label={`Step ${step} of ${total}`} />
    </div>
  )
}

export function WizardControls({
  step,
  firstStep = 1,
  lastStep = 7,
  lastLabel = 'Review requirements',
  onBack,
  error,
  children,
}: {
  step: number
  firstStep?: number
  lastStep?: number
  lastLabel?: string
  onBack: () => void
  error: string
  children?: ReactNode
}) {
  return (
    <>
      {error && <p className="planning-error" role="alert">{error}</p>}
      <div className="planning-controls">
        <button className="planning-back" disabled={step === firstStep} onClick={onBack} type="button">Back</button>
        {children ?? <button className="button button-dark" type="submit">{step === lastStep ? lastLabel : 'Continue'} <span aria-hidden="true">→</span></button>}
      </div>
    </>
  )
}

export function SummaryList({ items }: { items: SummaryItem[] }) {
  return (
    <dl className="planning-summary">
      {items.map(({ label, value }) => (
        <div key={label}><dt>{label}</dt><dd>{value || 'Not provided'}</dd></div>
      ))}
    </dl>
  )
}
