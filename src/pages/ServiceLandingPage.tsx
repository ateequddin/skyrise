import { ArrowIcon, PageIntro, PageShell } from '../components/SiteLayout'
import { EnquiryForm } from '../components/EnquiryForm'
import { Link } from '../router'
import seo from '../data/seo.json'

export type ServiceLandingKey =
  | '/house-construction-in-hyderabad'
  | '/villa-construction-in-hyderabad'
  | '/commercial-building-construction-in-hyderabad'
  | '/home-renovation-in-hyderabad'

interface ServiceLandingContent {
  index: string
  label: string
  title: string
  titleEmphasis: string
  description: string
  image: string
  imageAlt: string
  overviewHeading: string
  overviewBody: string
  scopeItems: { title: string; detail: string }[]
  costFactors: string[]
  timelineNote: string
  materialNote: string
  relatedLinks: { label: string; to: string }[]
}

const landingContent: Record<ServiceLandingKey, ServiceLandingContent> = {
  '/house-construction-in-hyderabad': {
    index: '01',
    label: 'HOUSE CONSTRUCTION · HYDERABAD',
    title: 'Independent House Construction',
    titleEmphasis: 'in Hyderabad.',
    description:
      'From plot evaluation and architectural planning to structural execution and handover, The Sky Rise Constructions builds durable independent houses across Hyderabad.',
    image: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Residential.png',
    imageAlt: 'Illustrative residential house architecture in Hyderabad',
    overviewHeading: 'Thoughtful residential construction shaped around your plot and family needs',
    overviewBody:
      'Building an independent house in Hyderabad requires coordinating plot dimensions, local setback norms, soil conditions, structural engineering, and finishing selections. We work closely with homeowners from early planning through site supervision so every stage is clear and accountable.',
    scopeItems: [
      { title: 'Plot & Feasibility Review', detail: 'Site inspection, level checks, and practical discussion of floor area, setbacks, and access.' },
      { title: 'Architectural & Structural Coordination', detail: 'Floor plans, structural drawings, and elevation coordination aligned with your requirements.' },
      { title: 'Civil & Turnkey Execution', detail: 'Foundation, RCC framing, brickwork, plastering, waterproofing, MEP, and finishing works.' },
      { title: 'Site Supervision & Handover', detail: 'Regular stage-wise quality checks and transparent communication through to completion.' },
    ],
    costFactors: [
      'Total built-up area (sq. ft.) and number of floors',
      'Soil condition and foundation depth requirements',
      'Structural design complexity and span requirements',
      'Selection of cement, steel, flooring, sanitaryware, and electrical fittings',
      'Boundary wall, sump, overhead tank, and external development scope',
    ],
    timelineNote:
      'Independent house timelines depend on built-up area, number of floors, approval readiness, and material lead times. A clear schedule is discussed after reviewing your plot and drawings.',
    materialNote:
      'We discuss cement, reinforcement steel, aggregates, waterproofing systems, and finishing specifications upfront so quality expectations are aligned before work begins.',
    relatedLinks: [
      { label: 'View Construction Packages (Starting at ₹1,699 / sq. ft.)', to: '/#construction-packages' },
      { label: 'Read the Construction Planning Guide', to: '/construction-guide' },
      { label: 'Organise Requirements in the Cost Estimator', to: '/construction-cost-estimator' },
      { label: 'Build Your Home Brief in the Configurator', to: '/home-configurator' },
      { label: 'Explore Villa Construction in Hyderabad', to: '/villa-construction-in-hyderabad' },
    ],
  },
  '/villa-construction-in-hyderabad': {
    index: '02',
    label: 'VILLA CONSTRUCTION · HYDERABAD',
    title: 'Custom Villa Construction',
    titleEmphasis: 'in Hyderabad.',
    description:
      'Bespoke villa construction in Hyderabad with coordinated architectural design, structural engineering, and disciplined site execution.',
    image: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/WhatsApp%20Image%202026-12-11%20at%206.02.45%20PM.jpeg',
    imageAlt: 'Illustrative villa architectural design in Hyderabad',
    overviewHeading: 'Custom villas built with engineering rigour and architectural clarity',
    overviewBody:
      'Villa projects often involve larger spans, double-height spaces, landscaped setbacks, and custom interior finishes. The Sky Rise Constructions coordinates structural engineering, civil execution, and finishing teams to deliver villas across Hyderabad.',
    scopeItems: [
      { title: 'Design & Space Planning', detail: 'Coordinating living zones, natural light, ventilation, and outdoor transitions.' },
      { title: 'Structural Engineering', detail: 'RCC design tailored for wider spans, cantilevers, and multi-level villa layouts.' },
      { title: 'MEP & Waterproofing', detail: 'Concealed plumbing, electrical load planning, and terrace/wet-area waterproofing.' },
      { title: 'Bespoke Finishes', detail: 'Stone, wood, facade treatments, and interior works executed to agreed specifications.' },
    ],
    costFactors: [
      'Built-up area, plot size, and landscape/external works',
      'Architectural features such as double-height volumes or cantilevers',
      'Facade materials, fenestration, and custom joinery',
      'HVAC, home automation, and specialized MEP provisions',
    ],
    timelineNote:
      'Villa construction schedules vary with design complexity, custom material procurement, and site conditions. We establish stage milestones during project onboarding.',
    materialNote:
      'Material samples and brand specifications for structural and finishing items are reviewed and confirmed with the homeowner prior to procurement.',
    relatedLinks: [
      { label: 'View Construction Packages (Starting at ₹1,699 / sq. ft.)', to: '/#construction-packages' },
      { label: 'Explore House Construction in Hyderabad', to: '/house-construction-in-hyderabad' },
      { label: 'Build Your Home Brief in the Configurator', to: '/home-configurator' },
      { label: 'Read Construction FAQs', to: '/faqs' },
      { label: 'View All Construction Services', to: '/services' },
    ],
  },
  '/commercial-building-construction-in-hyderabad': {
    index: '03',
    label: 'COMMERCIAL CONSTRUCTION · HYDERABAD',
    title: 'Commercial Building Construction',
    titleEmphasis: 'in Hyderabad.',
    description:
      'Reliable civil and structural execution for commercial buildings, offices, and retail spaces across Hyderabad.',
    image: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Commercial.png',
    imageAlt: 'Illustrative commercial building architecture in Hyderabad',
    overviewHeading: 'Functional commercial spaces built for durability and operational clarity',
    overviewBody:
      'Commercial construction demands disciplined scheduling, structural load planning, and practical coordination of utilities, parking, and circulation. We work with property owners and businesses in Hyderabad to execute commercial buildings with clear milestones.',
    scopeItems: [
      { title: 'Site & Load Planning', detail: 'Evaluating plot access, parking layout, and structural load requirements for commercial use.' },
      { title: 'RCC & Structural Works', detail: 'Column-beam framing, slabs, staircases, and lift-shaft civil works.' },
      { title: 'Services & Utilities', detail: 'Coordination of electrical capacity, plumbing risers, drainage, and fire-safety provisions.' },
      { title: 'Facade & Interior Readiness', detail: 'Glazing, external cladding, flooring, and warm-shell or turnkey finishing.' },
    ],
    costFactors: [
      'Total commercial floor area, cellar/stilt parking, and number of levels',
      'Structural span and live-load specifications',
      'Electrical transformer/DG provisions and HVAC requirements',
      'Facade glazing, lift civil works, and common-area finishes',
    ],
    timelineNote:
      'Commercial project timelines are structured around excavation, RCC super-structure, MEP rough-ins, and finishing phases, reviewed after drawing finalisation.',
    materialNote:
      'Structural concrete grades, steel specifications, and commercial-grade finishes are documented clearly in the project scope.',
    relatedLinks: [
      { label: 'View Construction Packages (Starting at ₹1,699 / sq. ft.)', to: '/#construction-packages' },
      { label: 'Organise Commercial Scope in Cost Estimator', to: '/construction-cost-estimator' },
      { label: 'View All Construction Services', to: '/services' },
      { label: 'Read Construction FAQs', to: '/faqs' },
      { label: 'Request a Site Visit', to: '/contact#site-visit' },
    ],
  },
  '/home-renovation-in-hyderabad': {
    index: '04',
    label: 'HOME RENOVATION · HYDERABAD',
    title: 'Home Renovation & Remodelling',
    titleEmphasis: 'in Hyderabad.',
    description:
      'Structural remodelling, floor additions, waterproofing, and interior upgrades for existing homes in Hyderabad.',
    image: 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Renovation.png',
    imageAlt: 'Illustrative home renovation and interior architecture in Hyderabad',
    overviewHeading: 'Practical renovation planning for existing homes and apartments',
    overviewBody:
      'Renovating an existing home requires careful assessment of the current structure, plumbing lines, electrical wiring, and dampness issues before making layout or aesthetic changes. We help Hyderabad homeowners plan and execute renovations safely.',
    scopeItems: [
      { title: 'Site & Structural Assessment', detail: 'Inspecting existing walls, slabs, dampness, and structural feasibility before demolition.' },
      { title: 'Layout & Civil Modifications', detail: 'Wall alterations, room extensions, flooring replacement, and waterproofing.' },
      { title: 'Plumbing & Electrical Upgrades', detail: 'Replacing aging pipelines, concealed wiring, and distribution boards.' },
      { title: 'Interior & Finishing Works', detail: 'Kitchens, wardrobes, false ceilings, painting, and fixture installation.' },
    ],
    costFactors: [
      'Extent of structural or civil modification vs. cosmetic upgrades',
      'Condition of existing plumbing, electrical, and waterproofing',
      'Debris removal, site access, and occupied vs. vacant site conditions',
      'Selected tiles, sanitaryware, cabinetry, and paint systems',
    ],
    timelineNote:
      'Renovation timelines depend on whether the work involves structural changes, MEP replacement, or interior finishing. A phased schedule is shared after site inspection.',
    materialNote:
      'We recommend tested waterproofing, plumbing, and electrical materials suited to retrofit conditions to prevent recurring maintenance issues.',
    relatedLinks: [
      { label: 'View Construction Packages (Starting at ₹1,699 / sq. ft.)', to: '/#construction-packages' },
      { label: 'Explore House Construction in Hyderabad', to: '/house-construction-in-hyderabad' },
      { label: 'View Construction Packages (Starting at ₹1,699 / sq. ft.)', to: '/#construction-packages' },
      { label: 'Read the Construction Planning Guide', to: '/construction-guide' },
      { label: 'Read Construction FAQs', to: '/faqs' },
      { label: 'Request a Site Visit', to: '/contact#site-visit' },
    ],
  },
}

const telephoneHref = `tel:${seo.telephone.replace(/[^\d+]/g, '')}`
const whatsappHref = `https://wa.me/${seo.telephone.replace(/\D/g, '')}`

export function ServiceLandingPage({ routePath }: { routePath: ServiceLandingKey }) {
  const content = landingContent[routePath]

  return (
    <PageShell className="services-page">
      <PageIntro
        index={content.index}
        label={content.label}
        title={<>{content.title}<br /><em>{content.titleEmphasis}</em></>}
        description={content.description}
        image={content.image}
        imageAlt={content.imageAlt}
        imageCaption="Illustrative architectural photography · Not a Sky Rise project"
        action={<Link className="button button-dark" to="#service-enquiry">Request a site visit <ArrowIcon /></Link>}
      />

      <section className="section-pad">
        <div className="section-marker"><span>01</span> / OVERVIEW</div>
        <h2>{content.overviewHeading}</h2>
        <p>{content.overviewBody}</p>
      </section>

      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className="section-marker"><span>02</span> / SCOPE &amp; PROCESS</div>
        <h2>How we approach your project</h2>
        <div>
          {content.scopeItems.map((item, idx) => (
            <article className="catalog-row" key={item.title}>
              <span className="catalog-number">{String(idx + 1).padStart(2, '0')}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </div>
              <Link to="#service-enquiry" aria-label={`Enquire about ${item.title}`}><ArrowIcon /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="section-pad" style={{ paddingTop: 0 }}>
        <div className="section-marker"><span>03</span> / PLANNING, COST FACTORS &amp; MATERIALS</div>
        <h2>Key considerations before you build</h2>
        <div>
          <article className="catalog-row">
            <span className="catalog-number">01</span>
            <div>
              <h3>What influences project cost</h3>
              <p>{content.costFactors.join(' · ')}.</p>
            </div>
            <Link to="/construction-cost-estimator" aria-label="Open cost estimator"><ArrowIcon /></Link>
          </article>
          <article className="catalog-row">
            <span className="catalog-number">02</span>
            <div>
              <h3>Project timelines</h3>
              <p>{content.timelineNote}</p>
            </div>
            <Link to="/construction-guide" aria-label="Read construction guide"><ArrowIcon /></Link>
          </article>
          <article className="catalog-row">
            <span className="catalog-number">03</span>
            <div>
              <h3>Material &amp; quality standards</h3>
              <p>{content.materialNote}</p>
            </div>
            <Link to="/faqs" aria-label="Read construction FAQs"><ArrowIcon /></Link>
          </article>
        </div>
      </section>

      <section className="faq-related">
        <div>
          <p className="eyebrow eyebrow-light">HELPFUL RESOURCES</p>
          <h2>Plan your next<br /><em>decision clearer.</em></h2>
        </div>
        <div className="faq-related-links">
          {content.relatedLinks.map((item, idx) => (
            <Link key={item.to} to={item.to}>
              <span>{String(idx + 1).padStart(2, '0')}</span>{item.label} <ArrowIcon />
            </Link>
          ))}
        </div>
      </section>

      <section className="contact-layout section-pad" id="service-enquiry">
        <div className="contact-sidebar">
          <div className="section-marker"><span>04</span> / REQUEST A SITE VISIT</div>
          <div className="contact-card">
            <p className="eyebrow">CALL</p><a href={telephoneHref}>{seo.telephone}</a>
            <p className="eyebrow">WHATSAPP</p><a href={whatsappHref} target="_blank" rel="noreferrer">Message on WhatsApp <ArrowIcon /></a>
            <p className="eyebrow">OFFICE</p><address>{seo.address.streetAddress}, {seo.address.addressLocality}, {seo.address.addressRegion} {seo.address.postalCode}</address>
          </div>
        </div>
        <div className="contact-form-panel">
          <p className="eyebrow">PROJECT ENQUIRY · HYDERABAD</p>
          <h2>Discuss your project<br /><em>with our team.</em></h2>
          <p className="form-intro">Share your project type, name, and mobile number to request a site visit or consultation.</p>
          <EnquiryForm />
        </div>
      </section>
    </PageShell>
  )
}
