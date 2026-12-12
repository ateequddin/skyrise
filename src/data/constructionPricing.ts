export type ConstructionCategory = 'independent-house' | 'villa' | 'commercial'
export type SpecificationLevel = 'essential' | 'considered' | 'bespoke'

export type PricingConfiguration = {
  currency: 'INR'
  source: string
  reviewedOn: string
  ratesPerSquareFoot: Record<ConstructionCategory, Partial<Record<SpecificationLevel, number>>>
  exclusions: string[]
}

// Keep null until the company supplies approved, current rates and their assumptions.
export const constructionPricing: PricingConfiguration | null = null

export const constructionCategories: ConstructionCategory[] = ['independent-house', 'villa', 'commercial']

export const constructionCategoryLabels: Record<ConstructionCategory, string> = {
  'independent-house': 'Independent house',
  villa: 'Villa',
  commercial: 'Commercial construction',
}

export const specificationLabels: Record<SpecificationLevel, string> = {
  essential: 'Essential',
  considered: 'Considered',
  bespoke: 'Bespoke',
}
