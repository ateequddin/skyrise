import { useState } from 'react'
import { Link } from '../router'
import { constructionCategories, constructionCategoryLabels, type ConstructionCategory } from '../data/constructionPricing'
import { services } from '../data'
import { faqs } from '../data/faqs'
import { ArchitecturalCarousel } from '../components/ArchitecturalCarousel'
import { EnquiryForm } from '../components/EnquiryForm'
import seo from '../data/seo.json'
import { FounderIntroduction } from '../components/FounderIntroduction'
import { HomePhotoGallery } from '../components/HomePhotoGallery'
import { ArrowIcon, PageShell } from '../components/SiteLayout'

const processSteps = [
  { number: '01', title: 'Raise a Request', description: 'Tell us what you are planning and where the project is located.' },
  { number: '02', title: 'Meet Our Expert', description: 'Discuss your brief, priorities and questions with our team.' },
  { number: '03', title: 'Book with Us', description: 'Confirm the proposed scope and next steps before proceeding.' },
  { number: '04', title: 'Review Design', description: 'Consider design decisions and project requirements together.' },
  { number: '05', title: 'Track & Transact', description: 'Stay informed through agreed project updates and transactions.' },
  { number: '06', title: 'Settle In', description: 'Review the agreed work and handover details as the project concludes.' },
]

const homeServiceExclusions = new Set(['Villa Construction', 'Civil Engineering', 'Structural Work'])
const homeServiceImages: Record<string, string> = {
  'Residential House Construction': 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Residential.png',
  'Commercial Construction': 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Commercial.png',
  'Renovation & Remodelling': 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Renovation.png',
  'Architectural Planning & Design': 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Architectural%20Design.png',
  'Interior Works': 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Interior%20Design.png',
  'Government & Institutional Projects': 'https://raw.githubusercontent.com/ateequddin/hello-world/refs/heads/master/Govt.png',
}
const homeServices = services
  .filter((service) => !homeServiceExclusions.has(service.title))
  .map((service, index) => ({
    ...service,
    displayNumber: String(index + 1).padStart(2, '0'),
    image: homeServiceImages[service.title],
  }))

const faqsToShow = new Set([
  'What should I prepare before discussing a new home?',
  'What happens after I prepare an enquiry?',
  'Does the cost estimator provide a construction quote?',
])
const faqPreview = faqs.filter((item) => faqsToShow.has(item.question))

const resources = [
  {
    index: '01',
    type: 'THE HOMEOWNER’S FIELD GUIDE',
    title: 'Planning a home construction project',
    description: 'A practical guide to plot information, design decisions, construction planning and handover.',
    to: '/construction-guide',
    link: 'Read the planning guide',
  },
  {
    index: '02',
    type: 'HOME REQUIREMENTS',
    title: 'Choosing the right home layout',
    description: 'Gather household needs and preferences before discussing a design with qualified professionals.',
    to: '/home-configurator',
    link: 'Build your home brief',
  },
]

function focusHomeEnquiry() {
  const form = document.getElementById('home-enquiry-form')
  if (!form) return

  form.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'center',
  })
  window.requestAnimationFrame(() => form.querySelector<HTMLElement>('.conversation-step h3')?.focus({ preventScroll: true }))
}

export function HomePage() {
  const [estimatorCategory, setEstimatorCategory] = useState<ConstructionCategory | ''>('')
  const estimatorPath = estimatorCategory
    ? `/construction-cost-estimator?category=${encodeURIComponent(estimatorCategory)}`
    : '/construction-cost-estimator'

  return (
    <PageShell className="home-page">
      <section className="home-hero" aria-labelledby="home-hero-heading">
        <div className="hero-copy">
          <p className="eyebrow">{seo.descriptor.toUpperCase()} <span>·</span> {seo.profile.location.toUpperCase()}</p>
          <h1 id="home-hero-heading">Build your <em>dream home</em> in Hyderabad</h1>
          <p className="hero-description">
            {seo.name} works with homeowners and landowners in Hyderabad on house construction, residential construction, villa construction and commercial construction. Planning and design discussions begin with the site, intended use and project requirements.
          </p>
          <div className="hero-trust-strip" aria-label="Experience and expertise">
            <div className="hero-trust-item">
              <div className="hero-trust-head">
                <svg className="hero-trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
                <strong className="hero-trust-value">14+</strong>
              </div>
              <span className="hero-trust-label">Years</span>
              <p className="hero-trust-desc">Construction experience</p>
            </div>
            <div className="hero-trust-item">
              <div className="hero-trust-head">
                <svg className="hero-trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M9.5 12.2l1.8 1.8 3.5-3.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <strong className="hero-trust-value hero-trust-value--text">Quality Assured</strong>
              </div>
              <p className="hero-trust-desc">Focus on quality checks and execution</p>
            </div>
            <div className="hero-trust-item">
              <div className="hero-trust-head">
                <svg className="hero-trust-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <strong className="hero-trust-value hero-trust-value--text">Residential &amp; Commercial</strong>
              </div>
              <p className="hero-trust-desc">Construction expertise</p>
            </div>
          </div>
          <p className="eyebrow" style={{ marginBottom: '12px' }}>CONSTRUCTION PACKAGES STARTING AT ₹1,699 / SQ. FT.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <button className="button button-dark hero-project-cta" onClick={focusHomeEnquiry} type="button">REQUEST A SITE VISIT <ArrowIcon /></button>
            <Link className="button button-outline-dark" to="/services">EXPLORE OUR WORK <ArrowIcon /></Link>
          </div>
          <p className="hero-detail"><span>{seo.profile.location}</span><span aria-hidden="true">·</span><span>Residential · Villa · Commercial</span></p>
        </div>
        <div className="home-hero-visual">
          <figure className="home-hero-image">
            <img
              alt="Illustrative scene of a family viewing a planned modern home; not a verified Sky Rise project"
              decoding="async"
              fetchPriority="high"
              src="https://github.com/ateequddin/hello-world/blob/master/Hopeful%20Family%20Home%20Blueprint%20Sunset.jpg?raw=true"
            />
            <figcaption>Illustrative image · Not a verified Sky Rise project</figcaption>
          </figure>
          <aside className="home-hero-enquiry" aria-labelledby="home-enquiry-heading">
            <div className="home-hero-enquiry-heading">
              <p className="eyebrow">A FIRST STEP</p>
              <h2 id="home-enquiry-heading">LET'S DISCUSS YOUR PROJECT</h2>
              <p>Tell us a little about what you're planning. We'll guide you through the next steps.</p>
            </div>
            <EnquiryForm id="home-enquiry-form" ariaLabelledBy="home-enquiry-heading" className="home-hero-enquiry-form" />
          </aside>
        </div>
      </section>

      <section className="section-pad" id="construction-packages" aria-labelledby="pricing-packages-heading">
        <div className="section-marker"><span>01</span> / CONSTRUCTION PACKAGES</div>
        <h2 id="pricing-packages-heading">BUILD YOUR HOME. <em>KNOW YOUR BUDGET.</em></h2>
        <p>
          Choose a construction package that matches your requirements. From essential construction to complete interiors and furnishing, explore our available packages.
        </p>
        <div className="pricing-editorial-grid">
          <article className="pricing-editorial-item">
            <div>
              <p className="eyebrow" style={{ marginBottom: '6px' }}>PACKAGE 01</p>
              <p className="pricing-rate">₹1,699 <span>/ sq. ft.</span></p>
              <h3>Construction with Materials</h3>
              <p>Complete civil and structural construction with materials, coordinated by experienced architects and structural engineers with clear legal agreement and material selection.</p>
            </div>
            <Link className="button button-outline-dark" to="/contact?project=Package%2001%20(%E2%82%B91%2C699%2Fsq.ft.)#site-visit">Request a Detailed Estimate <ArrowIcon /></Link>
          </article>
          <article className="pricing-editorial-item pricing-editorial-item--featured">
            <div>
              <p className="eyebrow" style={{ marginBottom: '6px' }}>PACKAGE 02</p>
              <p className="pricing-rate">₹2,199 <span>/ sq. ft.</span></p>
              <h3>Construction + Interior with Materials</h3>
              <p>End-to-end construction and interior works with materials, bringing structural execution and interior finishes together under one coordinated team.</p>
            </div>
            <Link className="button button-light" to="/contact?project=Package%2002%20(%E2%82%B92%2C199%2Fsq.ft.)#site-visit">Request a Detailed Estimate <ArrowIcon /></Link>
          </article>
          <article className="pricing-editorial-item">
            <div>
              <p className="eyebrow" style={{ marginBottom: '6px' }}>PACKAGE 03</p>
              <p className="pricing-rate">₹2,599 <span>/ sq. ft.</span></p>
              <h3>Construction + Interior + Furniture with Materials</h3>
              <p>Comprehensive turnkey construction, interior works, and furniture with materials, ready for handover.</p>
            </div>
            <Link className="button button-outline-dark" to="/contact?project=Package%2003%20(%E2%82%B92%2C599%2Fsq.ft.)#site-visit">Request a Detailed Estimate <ArrowIcon /></Link>
          </article>
        </div>
        <p style={{ marginTop: '24px', fontSize: '12px', color: 'var(--muted)' }}>
          Prices are indicative and subject to project specifications, site conditions, built-up area, material selections and final quotation.
        </p>
        <div style={{ marginTop: '20px' }}>
          <Link className="button button-dark" to="/contact#site-visit">Request a Detailed Estimate <ArrowIcon /></Link>
        </div>
      </section>

      <ArchitecturalCarousel onEnquiryClick={focusHomeEnquiry} />

      <FounderIntroduction
        ctaLabel="DISCUSS YOUR PROJECT"
        description={seo.profile.founder.shortBio}
        eyebrow="THE PEOPLE BEHIND SKY RISE"
        name={seo.profile.founder.name}
        onEnquiryClick={focusHomeEnquiry}
        title="A conversation built on understanding."
      />

      <section aria-label="Construction services" className="home-services">
        <div className="home-service-grid">
          {homeServices.map((service) => (
            <Link className="home-service-card" key={service.number} to={`/services?focus=${encodeURIComponent(service.title)}`}>
              <span className="service-symbol" aria-hidden="true">{service.displayNumber}</span>
              <span className="home-service-thumb">
                <HomeServiceImage
                  alt={`Illustrative reference image for ${service.title}; not a Sky Rise project`}
                  src={service.image}
                />
              </span>
              <span className="home-service-card-copy">
                <strong>{service.title}</strong>
                <span>Explore service <ArrowIcon /></span>
              </span>
            </Link>
          ))}
        </div>
        <p className="home-service-disclaimer">Illustrative reference images · Not verified Sky Rise projects</p>
      </section>

      <section aria-labelledby="home-estimator-heading" className="home-estimator section-pad">
        <div className="home-estimator-copy">
          <p className="eyebrow">03 / PROJECT PLANNING TOOL</p>
          <h2 id="home-estimator-heading">A clearer brief.<br /><em>A better conversation.</em></h2>
          <p>Organise the location, area, scope and preferences you already know. The existing tool creates a project summary for discussion, not a confirmed construction price.</p>
          <Link className="button button-dark" to={estimatorPath}>Estimate Your Project <ArrowIcon /></Link>
        </div>
        <div className="home-estimator-preview">
          <div className="home-estimator-preview-header">
            <span>PROJECT OUTLINE</span>
            <span>01—02</span>
          </div>
          <fieldset className="home-estimator-type-select">
            <legend>What kind of project are you planning?</legend>
            {constructionCategories.map((category) => (
              <label className={estimatorCategory === category ? 'is-selected' : ''} key={category}>
                <input
                  checked={estimatorCategory === category}
                  name="home-estimator-category"
                  onChange={() => setEstimatorCategory(category)}
                  type="radio"
                  value={category}
                />
                <span>{constructionCategoryLabels[category]}</span>
              </label>
            ))}
          </fieldset>
          <ol>
            <li><span>01</span><div><strong>Project context</strong><small>Location and plot area</small></div></li>
            <li><span>02</span><div><strong>Building scope</strong><small>Area and number of floors</small></div></li>
            <li><span>03</span><div><strong>Project type</strong><small>Construction and finishing needs</small></div></li>
            <li><span>04</span><div><strong>Review your brief</strong><small>Edit details before sharing</small></div></li>
          </ol>
          <p aria-live="polite" className="home-estimator-disclaimer">
            {estimatorCategory ? `${constructionCategoryLabels[estimatorCategory]} selected · NO VERIFIED RATES CONFIGURED` : 'NO VERIFIED RATES CONFIGURED · NO QUOTATION GENERATED'}
          </p>
        </div>
      </section>

      <section className="home-excellence" aria-labelledby="home-excellence-heading">
        <figure className="excellence-image">
          <img src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1500&q=85" alt="Architectural reference showing considered lines and natural materials" loading="lazy" decoding="async" />
          <figcaption>Illustrative architectural photography · Not a Sky Rise project</figcaption>
        </figure>
        <div className="excellence-intro">
          <p className="eyebrow eyebrow-light">04 / A THOUGHTFUL STANDARD</p>
          <h2 id="home-excellence-heading">Thoughtful decisions.<br /><em>Meaningful details.</em></h2>
          <p>Our approach is grounded in the project brief and the people behind it. Clear scope and careful coordination help keep the work purposeful.</p>
          <Link className="underlined-link light-link" to="/about">Our working approach <ArrowIcon /></Link>
        </div>
        <div className="excellence-themes">
          <article><span>01</span><div><h3>Thoughtful planning</h3><p>Begin with the site, the intended use and the needs of the people who will use the space.</p></div></article>
          <article><span>02</span><div><h3>Quality-focused execution</h3><p>Keep agreed scope and project decisions in view as the work progresses.</p></div></article>
          <article><span>03</span><div><h3>Clear communication</h3><p>Make room for questions, documented decisions and open conversations.</p></div></article>
          <article><span>04</span><div><h3>Design-led thinking</h3><p>Coordinate design input with practical project requirements and site context.</p></div></article>
          <Link className="excellence-project-link" to="/projects"><span>Verified work, shared with care</span><ArrowIcon /></Link>
        </div>
      </section>

      <section className="home-faq section-pad" aria-labelledby="home-faq-heading">
        <div className="home-faq-heading">
          <p className="eyebrow eyebrow-light">05 / QUESTIONS BEFORE YOU BUILD</p>
          <h2 id="home-faq-heading">A good plan<br />starts with <em>questions.</em></h2>
          <p>General guidance can help prepare the next conversation. Confirm project-specific matters with qualified professionals.</p>
          <Link className="underlined-link light-link" to="/faqs">Browse all construction FAQs <ArrowIcon /></Link>
        </div>
        <div className="home-faq-list">
          {faqPreview.map((item, index) => (
            <details key={item.question} className="home-faq-item">
              <summary><span>{String(index + 1).padStart(2, '0')}</span><strong>{item.question}</strong><span className="home-faq-mark" aria-hidden="true">+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="home-insights section-pad" aria-labelledby="home-insights-heading">
        <div className="insights-heading">
          <div>
            <p className="eyebrow">06 / THE RESOURCE DESK</p>
            <h2 id="home-insights-heading">Ideas for a more<br /><em>considered start.</em></h2>
          </div>
          <p>Practical resources from the Sky Rise planning library—no invented articles or publication claims.</p>
        </div>
        <div className="insights-grid">
          {resources.map((resource) => (
            <article className="insight-item" key={resource.index}>
              <span>{resource.index} <i /> {resource.type}</span>
              <h3>{resource.title}</h3>
              <p>{resource.description}</p>
              <Link className="underlined-link" to={resource.to}>{resource.link} <ArrowIcon /></Link>
            </article>
          ))}
        </div>
      </section>

      <section className="home-process section-pad" aria-labelledby="home-process-heading">
        <div className="home-process-heading">
          <p className="eyebrow">OUR APPROACH</p>
          <h2 id="home-process-heading">Our <em>Process</em></h2>
          <p>Every project has its own needs. These steps outline a considered starting point—not a fixed schedule or promise.</p>
        </div>
        <ol className="home-process-list">
          {processSteps.map((step, index) => (
            <li key={step.number}>
              <span aria-hidden="true" className="process-step-icon"><ProcessIcon index={index} /></span>
              <div className="process-step-copy">
                <span className="process-step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <button className="button button-dark" onClick={focusHomeEnquiry} type="button">Start a guided enquiry <ArrowIcon /></button>
      </section>

      <section className="section-pad" aria-labelledby="hyderabad-service-area-heading">
        <div className="section-marker"><span>07</span> / HYDERABAD SERVICE AREA</div>
        <h2 id="hyderabad-service-area-heading">Construction services across<br /><em>Hyderabad &amp; Telangana.</em></h2>
        <p>
          Based in Upperpally, Rajendra Nagar Road, Hyderabad, {seo.name} works with homeowners, landowners, and commercial property owners across Hyderabad on residential, villa, commercial, and renovation projects.
        </p>
        <div className="faq-related-links">
          <Link to="/house-construction-in-hyderabad"><span>01</span>House Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/villa-construction-in-hyderabad"><span>02</span>Villa Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/commercial-building-construction-in-hyderabad"><span>03</span>Commercial Building Construction in Hyderabad <ArrowIcon /></Link>
          <Link to="/home-renovation-in-hyderabad"><span>04</span>Home Renovation in Hyderabad <ArrowIcon /></Link>
        </div>
      </section>

      <HomePhotoGallery />
    </PageShell>
  )
}

function ProcessIcon({ index }: { index: number }) {
  const paths = [
    <><path d="M4.5 5.5h15v11h-8l-4.5 3v-3H4.5z" /><path d="M8 9h8M8 12.5h5" /></>,
    <><circle cx="12" cy="8" r="3" /><path d="M5 19c.8-3.1 3.2-4.8 7-4.8s6.2 1.7 7 4.8" /></>,
    <><rect x="4.5" y="6" width="15" height="14" rx="1" /><path d="M8 4v4M16 4v4M8 12h3m2 0h3m-8 4h3" /></>,
    <><path d="M7 4.5h7l4 4V20H7zM14 4.5V9h4M10 13h5m-5 3h5" /></>,
    <><path d="M12 20s6-5.8 6-10a6 6 0 1 0-12 0c0 4.2 6 10 6 10z" /><circle cx="12" cy="10" r="2" /></>,
    <><path d="m3 11 9-7 9 7M5.5 10v10h13V10M9 20v-6h6v6" /></>,
  ]

  return <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">{paths[index]}</svg>
}

function HomeServiceImage({ src, alt }: { src: string; alt: string }) {
  const [imageState, setImageState] = useState<'primary' | 'fallback' | 'unavailable'>('primary')

  if (imageState === 'unavailable') {
    return <span aria-label="Service image unavailable" className="home-service-image-unavailable" role="img">Image unavailable</span>
  }

  return (
    <img
      alt={imageState === 'primary' ? alt : 'Illustrative aerial construction view; not a Sky Rise project'}
      decoding="async"
      loading="lazy"
      onError={() => setImageState((state) => state === 'primary' ? 'fallback' : 'unavailable')}
      src={imageState === 'primary' ? src : '/assets/hero-aerial-poster-urban.jpg'}
    />
  )
}
